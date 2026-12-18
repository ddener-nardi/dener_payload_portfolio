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

export function isLinkDestination(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (anchorFromHref(value) !== null) return true;
  if (/^\/(?![/\\])[^\s\\]*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      (["http:", "https:"].includes(url.protocol) && !!url.host) ||
      (url.protocol === "mailto:" && !!url.pathname)
    );
  } catch {
    return false;
  }
}
