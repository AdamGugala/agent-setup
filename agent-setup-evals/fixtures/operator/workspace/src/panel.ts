export function expandSection(element: { classList: { toggle(name: string): void } }): void {
  element.classList.toggle('expanded');
}
