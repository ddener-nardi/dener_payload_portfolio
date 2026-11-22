import type { Config } from "@/payload-types";
export type SiteSettings = Config["globals"]["site-settings"];
export type PortfolioPage = Config["collections"]["pages"];
export type HeroBlock = Extract<
  NonNullable<PortfolioPage["layout"]>[number],
  { blockType: "hero" }
>;
export type Media = Config["collections"]["media"];
export const resolveMedia = (
  value: number | Media | null | undefined,
): Media | undefined =>
  typeof value === "object" && value !== null ? value : undefined;
export function mediaURL(
  media: Pick<Media, "url"> | undefined,
): string | undefined {
  if (!media?.url) return undefined;
  const ownOrigin =
    process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";
  try {
    const url = new URL(media.url, ownOrigin);
    if (
      url.origin === new URL(ownOrigin).origin &&
      url.pathname.startsWith("/api/media/file/")
    )
      return `${url.pathname}${url.search}`;
  } catch {
    return undefined;
  }
  return media.url;
}
