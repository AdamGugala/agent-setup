export function formatLabel(name, prefix = '') {
  return prefix ? `${prefix}: ${name}` : name;
}
