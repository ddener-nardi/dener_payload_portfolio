import type { MetadataRoute } from "next";
import { getPortfolio, getPublishedProjects } from "@/lib/content";
import { blogPosts } from "@/lib/blog";
import { absoluteURL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ page }, projects] = await Promise.all([
    getPortfolio(),
    getPublishedProjects(),
  ]);
  return [
    { url: absoluteURL("/"), lastModified: page.updatedAt },
    { url: absoluteURL("/projetos") },
    ...projects.map((project) => ({
      url: absoluteURL("/projetos/" + encodeURIComponent(project.slug)),
      lastModified: project.updatedAt,
    })),
    { url: absoluteURL("/blog") },
    ...blogPosts.map((post) => ({
      url: absoluteURL("/blog/" + post.slug),
      lastModified: post.dateModified,
    })),
  ];
}
