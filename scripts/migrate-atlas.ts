import { getPayload } from "payload";
import config from "../src/payload.config";
import { atlasChapters, normalizeAtlasLayout } from "../src/lib/atlas-data";

const payload = await getPayload({ config });
try {
  const where = { slug: { equals: "home" } };
  const {
    docs: [page],
  } = await payload.find({ collection: "pages", where, depth: 0, limit: 1 });
  if (!page || page._status !== "published")
    throw new Error(
      "Home publicada não encontrada. Use npm run seed para criar a página inicial.",
    );
  const {
    docs: [draft],
  } = await payload.find({
    collection: "pages",
    where,
    depth: 0,
    limit: 1,
    draft: true,
  });
  if (draft?._status === "draft" && draft.updatedAt > page.updatedAt) {
    throw new Error(
      "A Home tem um rascunho mais recente. Publique ou revise o rascunho antes de migrar o conteúdo.",
    );
  }

  const layout = normalizeAtlasLayout(page.layout);
  const aboutIndex = layout.findIndex(
    (block) => block.blockType === "about" && block.anchor === "sobre",
  );
  const about = layout[aboutIndex];
  if (!about || about.blockType !== "about")
    throw new Error("Bloco Quem Eu Sou não encontrado na Home.");
  let changed = layout.some((block, index) => block !== page.layout[index]);
  if (!about.chapters?.length) {
    const keys = [
      "dener-portrait.png",
      "project-nativa.png",
      "project-forma.png",
    ];
    const { docs: media } = await payload.find({
      collection: "media",
      where: { seedKey: { in: keys } },
      depth: 0,
      limit: keys.length,
    });
    const [defaultPortrait, nativa, forma] = keys.map(
      (key) => media.find((item) => item.seedKey === key)?.id,
    );
    const portrait = about.photos?.[0]?.image ?? defaultPortrait;
    const portraitId = typeof portrait === "object" ? portrait.id : portrait;
    if (!portraitId || !nativa || !forma)
      throw new Error(
        "O retrato ou as capas provisórias do atlas ainda não estão cadastrados no Payload.",
      );
    layout[aboutIndex] = {
      ...about,
      chapters: atlasChapters(portraitId, nativa, forma),
    };
    changed = true;
  }
  if (changed)
    await payload.update({
      collection: "pages",
      id: page.id,
      data: { layout },
      depth: 0,
    });
  console.log(
    changed
      ? "Atlas atualizado na Home. IDs dos blocos e campos existentes preservados."
      : "Atlas já atualizado na Home.",
  );
} finally {
  await payload.destroy();
}
process.exit(0);
