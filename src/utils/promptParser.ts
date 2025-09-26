export interface ParsedPrompt { context: string; platform: string; intentKeywords: string[]; }

const scenarios = ['Dashboard','Chat','Spreadsheet','Word Processing','Code Editor','Email Client','Kanban Board','Marketing Landing'];
const platforms = ['Web/Desktop','Tablet','Mobile'];

export function parsePrompt(prompt: string): ParsedPrompt {
  const lower = prompt.toLowerCase();
  let context = scenarios.find(s=> lower.includes(s.toLowerCase().split(' ')[0])) || '';
  if (!context) {
    if (lower.includes('hero')) context = 'Marketing Landing';
    else if (lower.includes('doc')) context = 'Word Processing';
    else if (lower.includes('inbox')|| lower.includes('mail') || lower.includes('email')) context = 'Email Client';
    else if (lower.includes('board')) context = 'Kanban Board';
  }
  let platform = platforms.find(p=> lower.includes(p.split('/')[0].toLowerCase())) || '';
  if (!platform) {
    if (lower.includes('phone')|| lower.includes('mobile')) platform = 'Mobile';
    else if (lower.includes('tablet')|| lower.includes('pad')) platform = 'Tablet';
    else if (lower.includes('desktop')|| lower.includes('web')|| lower.includes('browser')) platform = 'Web/Desktop';
  }
  const intentKeywords: string[] = [];
  if (lower.includes('expressive')) intentKeywords.push('expressive');
  if (lower.includes('compact')) intentKeywords.push('compact');
  if (lower.includes('dense')) intentKeywords.push('dense');
  if (lower.includes('legible')|| lower.includes('accessible')) intentKeywords.push('accessibility');
  if (lower.includes('high contrast')) intentKeywords.push('high-contrast');
  return { context, platform, intentKeywords };
}
