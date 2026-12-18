import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getPayload({ config });
    const { totalDocs } = await payload.count({
      collection: "pages",
      where: {
        and: [
          { slug: { equals: "home" } },
          { _status: { equals: "published" } },
        ],
      },
      overrideAccess: false,
    });
    if (totalDocs === 0)
      return Response.json({ status: "uninitialized" }, { status: 503 });
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
