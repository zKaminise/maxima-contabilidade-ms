const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Campo_Grande' });
const numberFormatter = new Intl.NumberFormat('pt-BR');

export function formatDate(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
}

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function readingTime(minutes: number) {
  return `${minutes} min de leitura`;
}
