import { Diagnostic } from "vscode";

export type FileDiagnostics = {
  title: string;
  path: string;
  relativePath: string;
  diagnostics: Diagnostic[];
};

export type FileStats = {
  title: string;
  path: string;
  statistics: Results;
  diagnostics: Diagnostic[];
};

export type Results = {
  guidelines: string[];
  tallies: number[];
  amount: string[];
  messages: string[];
  codeMap: Record<string, string>;
  summary: Summary;
};

/** Headline totals shown in the status bar, the report summary, and the JSON export. */
export type Summary = {
  total: number;
  errors: number;
  warnings: number;
  /** Diagnostics with a WCAG success-criterion code. */
  wcag: number;
  /** Diagnostics with no WCAG code (obsolete tags, <b>/<i>, multiple <h1>, ...). */
  bestPractice: number;
  /** WCAG diagnostics per principle: [Perceivable, Operable, Understandable, Robust]. */
  byPrinciple: number[];
  files: number;
  filesWithIssues: number;
};
