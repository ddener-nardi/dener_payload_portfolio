import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { portfolioCacheTag } from "@/cms/cache-tag";

async function readPortfolio() {
  const payload = await getPayload({ config });
  const [settings, result] = await Promise.all([
    payload.findGlobal({
      slug: "site-settings",
      depth: 2,
      overrideAccess: false,
    }),
    payload.find({
      collection: "pages",
      where: {
        and: [
          { slug: { equals: "home" } },
          { _status: { equals: "published" } },
        ],
      },
      depth: 3,
      limit: 1,
      overrideAccess: false,
    }),
  ]);
  if (!result.docs[0])
    throw new Error(
      "Página inicial não cadastrada. Execute npm run seed antes de abrir o site.",
    );
  return { settings, page: result.docs[0] };
}

async function readProjects() {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "projects",
    where: { _status: { equals: "published" } },
    overrideAccess: false,
    depth: 1,
    pagination: false,
    sort: "id",
  });
  return result.docs;
}

const cacheOptions = { tags: [portfolioCacheTag], revalidate: 60 };
const cachedPortfolio = unstable_cache(
  readPortfolio,
  ["portfolio-public-v1"],
  cacheOptions,
);
const cachedProjects = unstable_cache(
  readProjects,
  ["portfolio-projects-v1"],
  cacheOptions,
);
export const getPortfolio = cache(
  process.env.NODE_ENV === "production" ? cachedPortfolio : readPortfolio,
);
export const getPublishedProjects = cache(
  process.env.NODE_ENV === "production" ? cachedProjects : readProjects,
);

export const getPublishedProject = cache(async (slug: string) =>
  (await getPublishedProjects()).find((project) => project.slug === slug),
);
