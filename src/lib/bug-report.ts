// The /report-bug form, as plain data: nothing here sends anything. It builds the text of an email draft and
// the Markdown a visitor can copy, from only what they typed.

export const CATEGORIES = [
  'Workspace',
  'Source ingestion',
  'Chat',
  'Citations',
  'Skill Intelligence',
  'Learning Path',
  'Payments',
  'Account',
  'UI / Visual',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface BugReport {
  category: Category;
  title: string;
  description: string;
  stepsToReproduce: string;
  expectedBehavior: string;
  actualBehavior: string;
  pageContext: string;
}

export const BLANK_REPORT: BugReport = {
  category: 'Workspace',
  title: '',
  description: '',
  stepsToReproduce: '',
  expectedBehavior: '',
  actualBehavior: '',
  pageContext: '',
};

export const FIELD_LIMITS = {
  title: 120,
  description: 2000,
  stepsToReproduce: 2000,
  expectedBehavior: 600,
  actualBehavior: 600,
  pageContext: 200,
} as const;

/** Some mail apps and operating systems cut off or refuse a mailto link much beyond this. */
export const MAILTO_SAFE_LENGTH = 1900;
export const LONG_REPORT_BODY = 'This report is too long for an email link. Paste the copied report here.';

export function reportErrors(report: BugReport): Partial<Record<'title' | 'description', string>> {
  const errors: Partial<Record<'title' | 'description', string>> = {};
  if (!report.title.trim()) errors.title = 'Add a short title.';
  if (!report.description.trim()) errors.description = 'Describe what happened.';
  return errors;
}

const SECTIONS = [
  ['Description', 'description'],
  ['Steps to reproduce', 'stepsToReproduce'],
  ['Expected behavior', 'expectedBehavior'],
  ['Actual behavior', 'actualBehavior'],
] as const;

export const reportSubject = (report: BugReport) => `[Bug] ${report.category}: ${report.title.trim()}`;

export function buildReportText(report: BugReport): string {
  const lines = [`Category: ${report.category}`, `Title: ${report.title.trim()}`];
  for (const [heading, key] of SECTIONS) lines.push('', `${heading}:`, report[key].trim() || '(none provided)');
  if (report.pageContext.trim()) lines.push('', `Page / feature: ${report.pageContext.trim()}`);
  return lines.join('\n');
}

export function buildMarkdownReport(report: BugReport): string {
  const lines = [`## Bug Report: ${report.title.trim() || '(untitled)'}`, '', `**Category:** ${report.category}`];
  for (const [heading, key] of SECTIONS) lines.push('', `### ${heading}`, report[key].trim() || '_(none provided)_');
  if (report.pageContext.trim()) lines.push('', `**Page / feature:** ${report.pageContext.trim()}`);
  return lines.join('\n');
}
