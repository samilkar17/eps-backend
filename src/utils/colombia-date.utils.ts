const colombiaDateFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getTodayInColombia(): string {
  return colombiaDateFormatter.format(new Date());
}