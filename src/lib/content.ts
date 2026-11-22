import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";

export const getPortfolio = cache(async () => {
  const payload = await getPayload({ config });
  const [settings, result] = await Promise.all([
    payload.findGlobal({
      slug: "site-settings",
      depth: 2,
      overrideAccess: false,
    }),
    payload.find({
      collection: "pages",
      where: { slug: { equals: "home" } },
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
});
