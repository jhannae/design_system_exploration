export function localeFromLanguage(language: string): string {
  switch (language) {
    case 'Japanese': return 'ja';
    case 'Arabic': return 'ar';
    case 'Chinese': return 'zh';
    case 'Korean': return 'ko';
    default: return 'en';
  }
}