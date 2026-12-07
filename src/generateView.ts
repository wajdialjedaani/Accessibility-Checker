import * as fs from "fs";
import { Uri } from "vscode";

type Props =
  | {
      type: "webview";
      stylesPath: Uri;
      scriptsPath: Uri;
      viewPath: string;
    }
  | {
      type: "file";
      stylesPaths: Uri[];
      scriptsPaths: Uri[];
      viewPath: string;
      data: string;
    };

export default function GenerateReportContent(props: Props): string {
  if (props.type === "webview") {
    //Plain placeholder substitution. (Previously the file was eval'd as a template literal, which executes any
    //${...} expression in the HTML.) Function replacers avoid String.replace's special `$&`/`$'` patterns.
    const html = fs.readFileSync(props.viewPath).toString();
    return html
      .replace(/\$\{stylesPath\}/g, () => props.stylesPath.toString())
      .replace(/\$\{scriptsPath\}/g, () => props.scriptsPath.toString());
  } else {
    const scriptPattern = /<script.*src="\${scriptsPath}".*<\/script>/m;
    const linkPattern = /<link.*href="\${stylesPath}".*>/m;
    //Escape "<" so data containing "</script>" (e.g. in a file path) cannot terminate the inline script early.
    const safeData = props.data.replace(/</g, "\\u003c");
    const bundledJS = props.scriptsPaths.reduce((jsString, path) => {
      return jsString + `<script>${fs.readFileSync(path.fsPath).toString()}</script>\n`;
    }, `<script>const data=${safeData}</script>\n`);

    //Append each css file to a single string
    const bundledCSS = props.stylesPaths.reduce((cssString, path) => {
      return cssString + fs.readFileSync(path.fsPath).toString();
    }, "");

    let html = fs.readFileSync(props.viewPath).toString();
    html = html.replace(linkPattern, () => `<style>${bundledCSS}</style>`);
    html = html.replace(scriptPattern, () => bundledJS);
    return html;
  }
}
