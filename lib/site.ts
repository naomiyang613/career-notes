export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const repository = 'https://github.com/naomiyang613/career-notes';
export const asset = (path: string) => `${basePath}${path}`;
export function formattedDate(date: string) {
  if (!date) return 'Undated';
  if (date.length < 10) return date;
  return new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(`${date}T12:00:00Z`));
}
export const sections = [['career','Career path'],['turning-points','Turning points'],['stories','Stories worth knowing'],['interviews','Talks & interviews'],['publications','Publications'],['quick-facts','Quick facts'],['sources','Sources']] as const;
