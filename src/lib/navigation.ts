export function anchorFromHref(href: string): string | null {
  if (!/^#[a-z][a-z0-9-]*$/.test(href)) return null;
  return href.slice(1);
}
export function clampScroll(
  top: number,
  documentHeight: number,
  viewportHeight: number,
) {
  return Math.max(
    0,
    Math.min(top, Math.max(0, documentHeight - viewportHeight)),
  );
}
