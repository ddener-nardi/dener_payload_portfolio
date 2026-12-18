import type { CSSProperties } from "react";
import { getPortfolio } from "@/lib/content";
import { resolveMedia, mediaURL } from "@/lib/types";
import {
  homeSEO,
  pageMetadata,
  absoluteURL,
  personSchema,
  websiteSchema,
  personID,
  websiteID,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PortfolioMotion } from "@/components/motion/PortfolioMotion";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  isImplementedBlock,
  SectionRenderer,
} from "@/components/sections/SectionRenderer";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { page } = await getPortfolio();
  return pageMetadata({ ...homeSEO(page.seo), path: "/" });
}
export default async function Home({ searchParams }: PageProps<"/">) {
  const requested = (await searchParams).hero;
  const heroVariant =
    requested === "v1" || requested === "v3" ? requested : "v4";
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
    <div style={theme} className="portfolio-root" data-hero={heroVariant}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              ...personSchema,
              ...(portraitURL ? { image: absoluteURL(portraitURL) } : {}),
            },
            websiteSchema,
            {
              "@type": "ProfilePage",
              "@id": absoluteURL("/#profile"),
              url: absoluteURL("/"),
              name: homeSEO(page.seo).title,
              description: homeSEO(page.seo).description,
              inLanguage: "pt-BR",
              mainEntity: { "@id": personID },
              isPartOf: { "@id": websiteID },
            },
          ],
        }}
      />
      <PortfolioMotion
        settings={settings}
        anchors={anchors}
        logoURL={logoURL}
        initialCover={heroVariant !== "v4"}
      >
        <SiteHeader
          settings={settings}
          logoURL={
            heroVariant === "v4"
              ? (mediaURL(resolveMedia(settings.logoDark)) ?? logoURL)
              : logoURL
          }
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
