export function getInitials(name?: string | null): string {
  if (!name) return '?';
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
  return letters || '?';
}
