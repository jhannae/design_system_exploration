// Default semantic role mappings per scenario.
// Logical IDs follow pattern: scenario.section.element
// These can be overridden at runtime by drag/drop reassignment.
export type ScenarioSemanticMapping = Record<string, string>;

const dashboardMapping: ScenarioSemanticMapping = {
  'dashboard.header': 'display',
  'dashboard.updated': 'caption',
  'dashboard.card.metricLabel': 'caption',
  'dashboard.card.metricValue': 'h2',
  // Use subtitle for secondary numeric annotation (delta) to distinguish from primary body text
  'dashboard.card.delta': 'subtitle',
  'dashboard.card.window': 'caption'
};

// Additional scenario default mappings (kept intentionally focused—can be expanded later)
const emailMapping: ScenarioSemanticMapping = {
  'email.sidebar.title': 'h2',
  'email.folder.name': 'body',
  'email.list.subject': 'h3',
  'email.list.preview': 'caption',
  'email.list.meta': 'caption',
  'email.read.subject': 'h2',
  'email.read.meta': 'caption',
  'email.read.body.primary': 'body',
  'email.read.body.secondary': 'body',
  'email.read.tags': 'caption'
};

const chatMapping: ScenarioSemanticMapping = {
  'chat.title': 'h1',
  'chat.message.body': 'body', // representative mapping (all messages share)
  'chat.message.meta': 'caption',
  'chat.sample.mixed': 'body'
};

const marketingMapping: ScenarioSemanticMapping = {
  'marketing.heroLead': 'display',
  'marketing.tagline': 'h2',
  'marketing.ctaPrimary': 'body',
  'marketing.ctaSecondary': 'body',
  'marketing.footer': 'caption'
};

const codeEditorMapping: ScenarioSemanticMapping = {
  'code.explorer.title': 'h2',
  'code.explorer.folder': 'body',
  'code.file.title': 'h2',
  'code.file.line': 'body',
  'code.status.bar': 'caption'
};

const documentMapping: ScenarioSemanticMapping = {
  'document.title': 'display',
  'document.confidential': 'caption',
  'document.vision': 'h2',
  'document.paragraph1': 'body',
  'document.guiding': 'h3',
  'document.list': 'body',
  'document.figure.label': 'caption',
  'document.figure.caption': 'caption',
  'document.paragraph2': 'body'
};

const kanbanMapping: ScenarioSemanticMapping = {
  'kanban.lane.title': 'h2',
  'kanban.card.title': 'body',
  'kanban.card.meta': 'caption'
};

const spreadsheetMapping: ScenarioSemanticMapping = {
  'spreadsheet.title': 'h2',
  'spreadsheet.fx.label': 'caption',
  'spreadsheet.fx.input': 'body',
  'spreadsheet.table.head': 'caption',
  'spreadsheet.table.cell': 'body',
  'spreadsheet.table.note': 'caption'
};

const genericMappings: Record<string, ScenarioSemanticMapping> = {
  Dashboard: dashboardMapping,
  Email: emailMapping,
  Chat: chatMapping,
  Marketing: marketingMapping,
  CodeEditor: codeEditorMapping,
  Document: documentMapping,
  Kanban: kanbanMapping,
  Spreadsheet: spreadsheetMapping,
};

export function getDefaultScenarioMapping(scenario: string): ScenarioSemanticMapping {
  return { ...(genericMappings[scenario] || {}) };
}
