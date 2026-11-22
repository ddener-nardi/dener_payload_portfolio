import type { Block } from "payload";
import { anchor, image, link, paragraph, text } from "./fields";

export const Hero: Block = {
  slug: "hero",
  labels: { singular: "Hero", plural: "Heroes" },
  fields: [
    anchor,
    text("eyebrow", "Etiqueta superior"),
    text("name", "Nome em destaque"),
    image("portrait", "Retrato recortado transparente"),
    text("introLabel", "Etiqueta de apresentação"),
    paragraph("headline", "Título principal"),
    text("descriptionLabel", "Etiqueta da descrição"),
    paragraph("description", "Descrição"),
    link("cta", "CTA circular"),
    link("projectsLink", "Link para projetos"),
    text("copyright", "Assinatura inferior"),
    text("explore", "Indicação de scroll"),
  ],
};
export const FeaturedProjects: Block = {
  slug: "featuredProjects",
  labels: {
    singular: "Projetos selecionados",
    plural: "Projetos selecionados",
  },
  fields: [
    anchor,
    text("eyebrow", "Etiqueta"),
    {
      name: "projects",
      label: "Projetos em ordem",
      type: "relationship",
      relationTo: "projects",
      hasMany: true,
      required: true,
    },
    link("allProjects", "Ver todos os projetos"),
  ],
};
export const GreenTakeover: Block = {
  slug: "greenTakeover",
  labels: { singular: "Tomada verde", plural: "Tomadas verdes" },
  fields: [
    anchor,
    {
      name: "scrollScreens",
      label: "Telas de deslocamento útil",
      type: "number",
      min: 1,
      max: 8,
      defaultValue: 3,
    },
    {
      name: "stages",
      label: "Marcos normalizados do scroll",
      type: "group",
      fields: [
        "projectOut",
        "creamPause",
        "greenStart",
        "greenComplete",
        "photosStart",
      ].map((name, i) => ({
        name,
        type: "number",
        required: true,
        min: 0,
        max: 1,
        defaultValue: [0.18, 0.32, 0.5, 0.82, 0.9][i],
      })),
    },
  ],
};
export const About: Block = {
  slug: "about",
  labels: { singular: "Quem Eu Sou", plural: "Quem Eu Sou" },
  fields: [
    anchor,
    text("eyebrow", "Etiqueta"),
    {
      name: "chapters",
      label: "Capítulos do atlas",
      type: "array",
      fields: [
        text("name", "Nome curto"),
        paragraph("title", "Título"),
        paragraph("summary", "Resumo"),
        { name: "story", label: "História", type: "textarea" },
        image("image", "Imagem do capítulo"),
      ],
    },
    text("introLabel", "Etiqueta anterior", false),
    { name: "title", label: "Título anterior", type: "textarea" },
    { name: "body", label: "Texto anterior", type: "textarea" },
    {
      name: "photos",
      label: "Fotos da versão anterior",
      type: "array",
      fields: [image("image", "Foto"), text("caption", "Legenda", false)],
    },
  ],
};
export const Approach: Block = {
  slug: "approach",
  labels: { singular: "Abordagem", plural: "Abordagem" },
  fields: [
    anchor,
    text("eyebrow", "Etiqueta"),
    image("portrait", "Retrato"),
    paragraph("title", "Título"),
    paragraph("body", "Texto"),
    {
      name: "technologies",
      label: "Tecnologias",
      type: "array",
      fields: [text("name", "Nome")],
    },
    link("cta", "Saiba Mais"),
  ],
};
export const Contact: Block = {
  slug: "contact",
  labels: { singular: "Contato e footer", plural: "Contato e footer" },
  fields: [
    anchor,
    text("masthead", "Nome monumental"),
    text("signature", "Assinatura"),
    text("emailPlaceholder", "Placeholder do e-mail"),
    text("timezone", "Fuso horário"),
    text("copyright", "Copyright"),
    {
      name: "socials",
      label: "Redes e currículo",
      type: "array",
      fields: [text("label", "Nome"), text("href", "Destino", false)],
    },
  ],
};
export const layoutBlocks = [
  Hero,
  FeaturedProjects,
  GreenTakeover,
  About,
  Approach,
  Contact,
];
