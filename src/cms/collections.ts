import path from "node:path";
import type { CollectionConfig } from "payload";
import { authenticated, publicRead, published } from "./access";
import { layoutBlocks } from "./blocks";
import { invalidateOnChange, invalidateOnDelete } from "./invalidate-content";
import { image, paragraph, text } from "./fields";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Administrador", plural: "Administradores" },
  auth: true,
  admin: { useAsTitle: "email", group: "Sistema" },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [text("name", "Nome", false)],
};
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Mídia", plural: "Mídias" },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  admin: { group: "Conteúdo" },
  hooks: {
    afterChange: [invalidateOnChange],
    afterDelete: [invalidateOnDelete],
  },
  upload: {
    staticDir: path.resolve(process.cwd(), "media"),
    mimeTypes: ["image/*"],
    imageSizes: [{ name: "thumbnail", width: 480, height: 480, fit: "inside" }],
  },
  fields: [
    text("alt", "Texto alternativo"),
    text("seedKey", "Identificador de importação", false),
  ],
};
export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Projeto", plural: "Projetos" },
  admin: { useAsTitle: "title", group: "Conteúdo" },
  access: {
    read: published,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [invalidateOnChange],
    afterDelete: [invalidateOnDelete],
  },
  versions: { drafts: true },
  fields: [
    text("title", "Nome"),
    { ...text("slug", "Slug"), unique: true },
    paragraph("headline", "Título editorial"),
    text("category", "Categoria"),
    image("cover", "Capa"),
    {
      name: "services",
      label: "Serviços",
      type: "array",
      fields: [text("name", "Nome")],
    },
    { name: "year", label: "Ano", type: "number" },
    {
      name: "conceptual",
      label: "Projeto conceitual",
      type: "checkbox",
      defaultValue: true,
    },
    text("url", "URL do projeto", false),
  ],
};
export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Página", plural: "Páginas" },
  admin: {
    useAsTitle: "title",
    group: "Conteúdo",
    defaultColumns: ["title", "slug", "_status"],
  },
  access: {
    read: published,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [invalidateOnChange],
    afterDelete: [invalidateOnDelete],
  },
  versions: { drafts: true },
  fields: [
    text("title", "Título"),
    { ...text("slug", "Slug"), unique: true },
    {
      name: "layout",
      label: "Seções em ordem",
      type: "blocks",
      blocks: layoutBlocks,
      required: true,
    },
    {
      name: "seo",
      label: "SEO",
      type: "group",
      fields: [
        text("title", "Título", false),
        { name: "description", label: "Descrição", type: "textarea" },
      ],
    },
  ],
};
