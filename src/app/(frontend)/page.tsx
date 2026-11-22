import type { CSSProperties } from "react";
import { getPortfolio } from "@/lib/content";
import { resolveMedia, mediaURL } from "@/lib/types";
import { PortfolioMotion } from "@/components/motion/PortfolioMotion";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  isImplementedBlock,
  SectionRenderer,
} from "@/components/sections/SectionRenderer";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { page } = await getPortfolio();
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description,
  };
}
export default async function Home({ searchParams }: PageProps<"/">) {
  const heroVariant = (await searchParams).hero === "v1" ? "v1" : "v3";
  const { page, settings } = await getPortfolio();
  const hero = page.layout?.find((b) => b.blockType === "hero");
  const portrait =
    hero?.blockType === "hero" ? resolveMedia(hero.portrait) : undefined;
  const logo = resolveMedia(settings.logoLight);
  const logoURL = mediaURL(logo);
  const portraitURL = mediaURL(portrait);
  const anchors =
    page.layout?.filter(isImplementedBlock).map((b) => b.anchor) ?? [];
  const theme = Object.fromEntries(
    Object.entries(settings.colors ?? {})
      .filter(
        ([, value]) =>
          typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value),
      )
      .map(([name, value]) => [`--brand-${name}`, value]),
  ) as CSSProperties;
  if (!logoURL || !portraitURL)
    throw new Error(
      "Cadastre a marca e o retrato no Payload antes de abrir a página.",
    );
  return (
    <div style={theme} className="portfolio-root">
      <PortfolioMotion
        settings={settings}
        anchors={anchors}
        logoURL={logoURL}
        portraitURL={portraitURL}
      >
        <SiteHeader
          settings={settings}
          logoURL={logoURL}
          homeHref={`#${hero?.anchor ?? "inicio"}`}
        />
        <main id="main-content" tabIndex={-1}>
          <SectionRenderer
            page={page}
            settings={settings}
            heroVariant={heroVariant}
          />
        </main>
      </PortfolioMotion>
    </div>
  );
}
