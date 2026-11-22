import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { getPayload } from "payload";
import config from "../src/payload.config";

const payload = await getPayload({ config });
const origin = "http://127.0.0.1:3000";
const marker = `CMS_VERIFIED_${Date.now()}`;
const withoutRowIDs = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(withoutRowIDs)
    : value !== null && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value)
            .filter(([key]) => key !== "id")
            .map(([key, child]) => [key, withoutRowIDs(child)]),
        )
      : value;
let userId: number | undefined;
let pageId: number | undefined;
let restore: (() => Promise<unknown>) | undefined;
try {
  const result = await payload.find({
    collection: "pages",
    where: { slug: { equals: "home" } },
    depth: 0,
    limit: 1,
  });
  const home = result.docs[0];
  assert.ok(home);
  assert.equal(home.layout?.length, 6);
  const draft = await payload.create({
    collection: "pages",
    data: {
      title: marker,
      slug: marker.toLowerCase(),
      layout: withoutRowIDs(home.layout) as typeof home.layout,
      _status: "draft",
    },
  });
  pageId = draft.id;
  const query = `/api/pages?where[slug][equals]=${encodeURIComponent(draft.slug)}`;
  const publicDraft = await fetch(origin + query).then((r) => r.json());
  assert.equal(publicDraft.totalDocs, 0);
  const denied = await fetch(`${origin}/api/pages/${home.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: marker }),
  });
  assert.ok(
    [401, 403].includes(denied.status),
    `Escrita anônima retornou ${denied.status}`,
  );
  const email = `${marker.toLowerCase()}@example.invalid`;
  const password = randomBytes(32).toString("hex");
  const user = await payload.create({
    collection: "users",
    data: { email, password, name: "Verificação automatizada temporária" },
  });
  userId = user.id;
  const login = await fetch(`${origin}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }).then((r) => r.json());
  assert.ok(login.token);
  const headers = {
    "Content-Type": "application/json",
    Authorization: `JWT ${login.token}`,
  };
  restore = () =>
    payload.update({
      collection: "pages",
      id: home.id,
      data: { layout: home.layout, _status: "published" },
    });
  const patch = await fetch(`${origin}/api/pages/${home.id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({
      layout: home.layout?.map((b) =>
        b.blockType === "hero" ? { ...b, eyebrow: marker } : b,
      ),
      _status: "published",
    }),
  });
  assert.equal(patch.status, 200, await patch.text());
  const rendered = await fetch(origin).then((r) => r.text());
  assert.ok(
    rendered.includes(marker),
    "A edição publicada no CMS deve aparecer no HTML da home",
  );
  await restore();
  restore = undefined;
  assert.ok(
    !(await fetch(origin).then((r) => r.text())).includes(marker),
    "Conteúdo original deve ser restaurado",
  );
  const logo = await fetch(`${origin}/api/media/file/dn-monogram-cream.svg`);
  assert.equal(logo.status, 200);
  assert.ok(logo.headers.get("content-type")?.includes("image/svg+xml"));
  console.log(
    "PASS: seis blocos persistidos; draft privado; escrita anônima negada; login; edição REST refletida na home; restauração; mídia do Payload servida.",
  );
} finally {
  if (restore) await restore();
  if (pageId) await payload.delete({ collection: "pages", id: pageId });
  if (userId) await payload.delete({ collection: "users", id: userId });
  await payload.destroy();
}
// Exit only after successful verification and cleanup; thrown errors remain non-zero.
process.exit(0);
