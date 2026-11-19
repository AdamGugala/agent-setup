export function formatLabel(name: string, prefix = ''): string {
  return prefix ? `${prefix}: ${name}` : name;
}
