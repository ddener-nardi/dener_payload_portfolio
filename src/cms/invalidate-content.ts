import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";
import { portfolioCacheTag } from "./cache-tag";

async function invalidateContent(req: PayloadRequest) {
  // Local scripts can edit Payload without a running Next request.
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    req.context?.skipPortfolioRevalidation
  )
    return;
  const { revalidateTag } = await import("next/cache");
  revalidateTag(portfolioCacheTag, { expire: 0 });
}

export const invalidateOnChange: CollectionAfterChangeHook = async ({
  doc,
  req,
}) => {
  await invalidateContent(req);
  return doc;
};
export const invalidateOnDelete: CollectionAfterDeleteHook = async ({
  doc,
  req,
}) => {
  await invalidateContent(req);
  return doc;
};
export const invalidateGlobalOnChange: GlobalAfterChangeHook = async ({
  doc,
  req,
}) => {
  await invalidateContent(req);
  return doc;
};
