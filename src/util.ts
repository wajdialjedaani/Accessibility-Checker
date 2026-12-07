import * as fs from "fs";
import * as path from "path";
import { AnyNode, Element } from "cheerio";
import * as vscode from "vscode";
import z from "zod";
import { readdirSync } from "fs";
import { join } from "path";
import { Summary } from "./types";

export function isElement(node: AnyNode): node is Element {
  //domhandler gives <!DOCTYPE> (a ProcessingInstruction) nodeType 1 as well, but it has no attributes.
  return node.nodeType === NodeType.ELEMENT_NODE && (node as Element).attribs !== undefined;
}

export enum NodeType {
  ELEMENT_NODE = 1,
  ATTRIBUTE_NODE = 2,
  TEXT_NODE = 3,
  PROCESSING_INSTRUCTION_NODE = 7,
  COMMENT_NODE = 9,
}

//Singleton class that allows for synchronized settings across the project with auto-updating
export class Configuration {
  static #_instance: any;
  #config!: ConfigType;

  constructor(context?: vscode.ExtensionContext) {
    if (!Configuration.#_instance) {
      if (context) {
        Configuration.#_instance = this;
        this.initialize(context);
      } else {
        throw new Error("Please initialize Configuration with a vscode context first.");
      }
    }
    return Configuration.#_instance;
  }

  static GetInstance(): Configuration {
    if (!Configuration.#_instance) {
      throw new Error("Please initialize Configuration with a vscode context first.");
    }
    return Configuration.#_instance;
  }

  //Called once upon creation of first instance
  initialize(context: vscode.ExtensionContext) {
    const config = vscode.workspace.getConfiguration("accessibilityChecker");
    this.#config = ConfigSchema.parse(config);
    if (!this.#config) {
      throw new Error("Error retrieving config");
    }
    context.subscriptions.push(
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("accessibilityChecker")) {
          const config = vscode.workspace.getConfiguration("accessibilityChecker");
          this.#config = ConfigSchema.parse(config);
        }
      })
    );
  }

  get(section?: string): ConfigType {
    return this.#config;
  }
}

export const ConfigSchema = z.object({
  operable: z.object({
    enoughTime: z.object({
      "Marquee element used": z.boolean(),
      "Meta refresh with a time-out is used": z.boolean(),
    }),
    keyboardAccessible: z.object({
      "onmousedown event missing onkeydown event": z.boolean(),
      "onmouseover event handler missing onfocus event handler": z.boolean(),
      "script not keyboard accessible - onmouse missing onblur": z.boolean(),
      "script not keyboard accessible - onmouseout missing onblur": z.boolean(),
      "click handler on an element that is not keyboard accessible.": z.boolean(),
      "interactive ARIA role on an element that cannot receive focus.": z.boolean(),
    }),
    inputModalities: z.object({
      "accessible name does not contain the visible label.": z.boolean(),
      "target smaller than 24 by 24 CSS pixels (inline styles).": z.boolean(),
    }),
    navigable: z.object({
      "page has no way to bypass repeated blocks.": z.boolean(),
      "tabindex greater than 0 used.": z.boolean(),
      "Anchor contains no text.": z.boolean(),
      "Document missing title element": z.boolean(),
      "Header nesting - header following h1 is incorrect.": z.boolean(),
      "Header nesting - header following h2 is incorrect.": z.boolean(),
      "Header nesting - header following h3 is incorrect.": z.boolean(),
      "Header nesting - header following h4 is incorrect.": z.boolean(),
      "Header nesting - header following h5 is incorrect.": z.boolean(),
      "Include an href attribute to make text a hyperlink": z.boolean(),
      "There should only be one <h1> per page": z.boolean(),
      "title element is empty": z.boolean(),
    }),
  }),
  understandable: z.object({
    inputAssistance: z.object({
      "input element has more than one associated label": z.boolean(),
      "label text is empty": z.boolean(),
      "paste blocked on password field.": z.boolean(),
    }),
    predictable: z.object({
      "onfocus handler changes context.": z.boolean(),
      "onchange handler changes context.": z.boolean(),
    }),
    readable: z.object({
      "document has invalid language code": z.boolean(),
      "document language not identified": z.boolean(),
      "element has invalid language code.": z.boolean(),
    }),
  }),
  robust: z.object({
    compatible: z.object({
      "id attribute is not unique": z.boolean(),
      "frame or iframe missing title.": z.boolean(),
      "aria-hidden element contains focusable content.": z.boolean(),
      "invalid ARIA role.": z.boolean(),
      "invalid ARIA attribute.": z.boolean(),
      "ARIA role missing required attributes.": z.boolean(),
      "interactive element nested inside another interactive element.": z.boolean(),
    }),
  }),
  perceivable: z.object({
    adaptable: z.object({
      "button has no text in label.": z.boolean(),
      "Empty Button": z.boolean(),
      "Include a caption for each table.": z.boolean(),
      "input element, type of 'checkbox', has no text in label.": z.boolean(),
      "input element, type of 'checkbox', missing an associated label.": z.boolean(),
      "input element, type of 'file', has no text in label.": z.boolean(),
      "input element, type of 'file', missing an associated label.": z.boolean(),
      "input element, type of 'password', has no text in label.": z.boolean(),
      "input element, type of 'password', missing an associated label.": z.boolean(),
      "input element, type of 'radio', has no text in label.": z.boolean(),
      "input element, type of 'radio', missing an associated label.": z.boolean(),
      "input element, type of 'text', missing an associated label.": z.boolean(),
      "input element, type of 'text', has no text in label.": z.boolean(),
      "Label text is empty for select statement.": z.boolean(),
      "select element missing an associated label.": z.boolean(),
      "Select elements should only have one associated label": z.boolean(),
      "textarea element missing an associated label.": z.boolean(),
      "Textarea elements should only have one associated label": z.boolean(),
      "list item not contained in a list.": z.boolean(),
      "autocomplete attribute has an invalid value.": z.boolean(),
    }),
    distinguishable: z.object({
      "b (bold) element used": z.boolean(),
      "bold element used": z.boolean(),
      "font used.": z.boolean(),
      "i (italic) element used": z.boolean(),
      "italic element used": z.boolean(),
      "Video and audio tags should have control attribute for pausing and volume": z.boolean(),
      "text contrast below minimum (inline styles).": z.boolean(),
      "viewport meta tag disables zooming.": z.boolean(),
    }),
    textAlternatives: z.object({
      "Image used as anchor is missing valid Alt text.": z.boolean(),
      "img element missing alt attribute": z.boolean(),
      "input element has alt attribute": z.boolean(),
      "image button, area, object or role='img' element missing a text alternative.": z.boolean(),
    }),
    timeBasedMedia: z.object({
      "video element missing a captions track.": z.boolean(),
    }),
  }),
  get: z.function(),
});

export type ConfigType = z.infer<typeof ConfigSchema>;

export function Writeable(filepath: string, options: { append: boolean } = { append: false }) {
  const rootdir = path.dirname(__filename).replace(`${path.sep}dist`, "");
  filepath = `${rootdir}${path.sep}${filepath}`;
  if (!options.append && fs.existsSync(filepath)) fs.unlinkSync(filepath);
  const stream = fs.createWriteStream(filepath, { flags: "a" });
  return function pipe(data: string) {
    return new Promise((res, rej) => {
      stream.write(data, (error) => {
        error ? rej("error writing") : res("Success");
      });
    });
  };
}

//Directories that never contain the user's own HTML; scanning them is slow and reports on third-party code.
const IGNORED_DIRECTORIES = new Set(["node_modules", ".git", ".vscode-test", "dist", "out", "bower_components"]);

export function walk(dir: string): string[] {
  let entries: fs.Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return []; //Unreadable directory (permissions, broken symlink): skip rather than abort the whole report
  }
  return entries
    .flatMap((file) => {
      if (file.isDirectory()) {
        return IGNORED_DIRECTORIES.has(file.name) ? [] : walk(join(dir, file.name));
      }
      return join(dir, file.name);
    })
    .filter((file) => path.extname(file).toLowerCase() === ".html");
}

export const WebviewMessageSchema = z.object({
  command: z.string(),
  range: z
    .object({
      line: z.number(),
      character: z.number(),
    })
    .array()
    .length(2),
  path: z.string(),
});

export type WebviewMessageType = z.infer<typeof WebviewMessageSchema>;

/** Totals for one file's diagnostics. Used by the status bar, the report summary and the JSON export. */
export function SummarizeDiagnostics(diagnostics: readonly vscode.Diagnostic[]): Summary {
  const summary = EmptySummary();
  summary.files = 1;
  summary.filesWithIssues = diagnostics.length > 0 ? 1 : 0;
  for (const diagnostic of diagnostics) {
    summary.total++;
    if (diagnostic.severity === vscode.DiagnosticSeverity.Error) summary.errors++;
    else if (diagnostic.severity === vscode.DiagnosticSeverity.Warning) summary.warnings++;
    const principle = Number(String(diagnostic.code ?? "").charAt(0));
    if (principle >= 1 && principle <= 4) {
      summary.wcag++;
      summary.byPrinciple[principle - 1]++;
    } else {
      summary.bestPractice++;
    }
  }
  return summary;
}

export function EmptySummary(): Summary {
  return { total: 0, errors: 0, warnings: 0, wcag: 0, bestPractice: 0, byPrinciple: [0, 0, 0, 0], files: 0, filesWithIssues: 0 };
}

/** Adds b's totals into a (for combining per-file summaries into a workspace summary). */
export function AddSummaries(a: Summary, b: Summary): Summary {
  return {
    total: a.total + b.total,
    errors: a.errors + b.errors,
    warnings: a.warnings + b.warnings,
    wcag: a.wcag + b.wcag,
    bestPractice: a.bestPractice + b.bestPractice,
    byPrinciple: a.byPrinciple.map((n, i) => n + b.byPrinciple[i]),
    files: a.files + b.files,
    filesWithIssues: a.filesWithIssues + b.filesWithIssues,
  };
}
