/**
 * Public form of a customer's name for reviews: first name + initial of the last name.
 * "Jana Nováková" → "Jana N.", "jana" → "Jana". The full name stays in the database (admin only).
 */
export function publicName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const cap = (s: string) => s.charAt(0).toLocaleUpperCase('cs-CZ') + s.slice(1);
  const first = cap(parts[0]);
  if (parts.length === 1) return first;
  const last = parts[parts.length - 1];
  return `${first} ${last.charAt(0).toLocaleUpperCase('cs-CZ')}.`;
}
