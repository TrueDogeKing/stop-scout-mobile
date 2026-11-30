/**
 * Formatuje czas z API (ISO-8601 UTC) do lokalnego "HH:MM".
 * Napis już w formacie "HH:MM" zwraca bez zmian.
 */
export function formatClockTime(value: string | null | undefined): string {
  if (!value) return '--:--';
  if (!value.includes('T')) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--:--';

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
