import type { Metadata } from "next";

export const siteName = "Dener Nardi";
export const githubURL = "https://github.com/ddener-nardi";
export const linkedinURL = "https://www.linkedin.com/in/dener-nardi-7a2758262/";
export const homeTitle = "Dener Nardi — Desenvolvedor Web e Front-end";
export const homeDescription =
  "Portfólio de Dener Nardi, desenvolvedor web. Explore projetos de interfaces, direção visual e experiências digitais com React, Next.js e animações GSAP.";

function canonicalOrigin() {
  const configured =
    process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";
  const url = new URL(configured);
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error(
      "NEXT_PUBLIC_SERVER_URL deve ser uma origem HTTP ou HTTPS.",
    );
  return url.origin;
}

export const siteURL = canonicalOrigin();
export const absoluteURL = (path: string) => new URL(path, siteURL).href;
export const isPreview = process.env.VERCEL_ENV === "preview";
export const defaultSocialImage = {
  url: "/social/portfolio.jpg",
  width: 1200,
  height: 630,
  alt: "Portfólio de Dener Nardi, desenvolvedor web",
};

type SocialImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};
type PageSEO = {
  title: string;
  description: string;
  path: string;
  image?: SocialImage;
  type?: "website" | "article";
  modifiedTime?: string;
};

export function pageMetadata({
  title,
  description,
  path,
  image = defaultSocialImage,
  type = "website",
  modifiedTime,
}: PageSEO): Metadata {
  const url = absoluteURL(path);
  const socialImage = { ...image, url: absoluteURL(image.url) };
  const common = {
    title,
    description,
    url,
    siteName,
    locale: "pt_BR",
    images: [socialImage],
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: isPreview
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph:
      type === "article"
        ? { ...common, type, authors: [siteName], modifiedTime }
        : { ...common, type },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: socialImage.url, alt: socialImage.alt }],
    },
  };
}

export function homeSEO(
  seo:
    { title?: string | null; description?: string | null } | null | undefined,
) {
  const title = seo?.title?.trim();
  const description = seo?.description?.trim();
  return {
    title:
      !title || title === "Dener Nardi — Desenvolvimento web"
        ? homeTitle
        : title,
    description:
      !description ||
      description ===
        "Transformando ideias em presença digital. Portfólio de Dener Nardi."
        ? homeDescription
        : description,
  };
}

export const personID = absoluteURL("/#dener-nardi");
export const websiteID = absoluteURL("/#website");
export const personSchema = {
  "@type": "Person",
  "@id": personID,
  name: siteName,
  url: absoluteURL("/"),
  jobTitle: "Desenvolvedor web",
  sameAs: [githubURL, linkedinURL],
  knowsAbout: [
    "React",
    "Next.js",
    "Payload CMS",
    "GSAP",
    "Design de interfaces",
  ],
};
export const websiteSchema = {
  "@type": "WebSite",
  "@id": websiteID,
  url: absoluteURL("/"),
  name: siteName,
  inLanguage: "pt-BR",
  publisher: { "@id": personID },
};

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteURL(item.path),
    })),
  };
}
