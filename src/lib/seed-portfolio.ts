import path from "node:path";
import type { Payload } from "payload";
import { atlasChapters } from "./atlas-data";
import {
  approachBody,
  approachTechnologies,
  approachTitle,
} from "./approach-data";

export async function seedPortfolio(
  payload: Payload,
  assetDirectory = path.resolve(process.cwd(), "seed-assets"),
) {
  const context = { skipPortfolioRevalidation: true };
  const upload = async (filename: string, alt: string) => {
    const found = await payload.find({
      collection: "media",
      where: { seedKey: { equals: filename } },
      limit: 1,
    });
    if (found.docs[0]) return found.docs[0].id;
    const media = await payload.create({
      collection: "media",
      filePath: path.resolve(assetDirectory, filename),
      context,
      data: { alt, seedKey: filename },
    });
    return media.id;
  };
  const [
    portrait,
    fullPortrait,
    logoLight,
    logoDark,
    nativa,
    orbit,
    forma,
    vanGogh,
  ] = await Promise.all([
    upload("dener-cutout-v2.png", "Dener Nardi, com óculos e jaqueta verde"),
    upload("dener-portrait.png", "Retrato de Dener Nardi em tons verdes"),
    upload("dn-monogram-cream.svg", "Monograma dn em creme"),
    upload("dn-monogram-forest.svg", "Monograma dn em verde profundo"),
    upload(
      "project-nativa.png",
      "Vaso verde com ramo de oliveira — projeto Nativa",
    ),
    upload("project-orbit.png", "Imagem conceitual do projeto Orbit"),
    upload("project-forma.png", "Imagem conceitual do projeto Forma"),
    // Public domain reproduction from the National Gallery of Art.
    // https://www.nga.gov/artworks/163323-green-wheat-fields-auvers
    upload(
      "project-van-gogh-gallery.jpg",
      "Campos de trigo verdes, Auvers, pintura de Vincent van Gogh — National Gallery of Art",
    ),
  ]);
  const settings = await payload.findGlobal({ slug: "site-settings" });
  if (!settings.siteName)
    await payload.updateGlobal({
      context,
      slug: "site-settings",
      data: {
        siteName: "Dener Nardi",
        logoLight,
        logoDark,
        navigation: [
          { label: "Sobre", target: "sobre" },
          { label: "Projetos", target: "projetos" },
          { label: "Contato", target: "contato" },
        ],
        loading: {
          enabled: true,
          label: "Preparando a experiência",
          continueLabel: "Continuar",
          minDuration: 0.6,
        },
        motion: {
          enabled: true,
          webglEnabled: true,
          entryDuration: 1.2,
          stagger: 0.12,
          navigationDuration: 0.5,
          lightIntensity: 0.28,
        },
      },
    });
  const projects: number[] = [];
  const vanGoghSlug = "van-gogh-gallery";
  let vanGoghProjectId: number | undefined;
  for (const item of [
    {
      title: "Nativa",
      slug: "nativa",
      headline: "Nativa\nObjetos com\npropósito.",
      category: "E-commerce",
      cover: nativa,
    },
    {
      title: "Orbit",
      slug: "orbit",
      headline: "Orbit\nSom em\nmovimento.",
      category: "Produto digital",
      cover: orbit,
    },
    {
      title: "Forma",
      slug: "forma",
      headline: "Forma\nPresença em\ncada linha.",
      category: "Website",
      cover: forma,
    },
    {
      title: "Van Gogh Gallery",
      slug: vanGoghSlug,
      headline: "Van Gogh\nGallery",
      category: "Galeria digital",
      cover: vanGogh,
    },
  ]) {
    const found = await payload.find({
      collection: "projects",
      where: { slug: { equals: item.slug } },
      limit: 1,
    });
    const project =
      found.docs[0] ??
      (await payload.create({
        context,
        collection: "projects",
        data: {
          ...item,
          services: [
            { name: "Direção visual" },
            { name: "Design de interface" },
            { name: "Desenvolvimento web" },
          ],
          conceptual: true,
          year: 2026,
          _status: "published",
        },
      }));
    projects.push(project.id);
    if (item.slug === vanGoghSlug && project._status === "published")
      vanGoghProjectId = project.id;
  }
  const home = await payload.find({
    collection: "pages",
    where: { slug: { equals: "home" } },
    limit: 1,
    depth: 0,
  });
  if (!home.docs[0])
    await payload.create({
      context,
      collection: "pages",
      data: {
        title: "Portfólio Dener Nardi",
        slug: "home",
        _status: "published",
        seo: {
          title: "Dener Nardi — Desenvolvedor Web e Front-end",
          description:
            "Portfólio de Dener Nardi, desenvolvedor web. Explore projetos de interfaces, direção visual e experiências digitais com React, Next.js e animações GSAP.",
        },
        layout: [
          {
            blockType: "hero",
            anchor: "inicio",
            eyebrow: "PORTFÓLIO / DESENVOLVIMENTO WEB",
            name: "Dener    Nardi",
            portrait,
            introLabel: "CÓDIGO. FORMA. INTENÇÃO.",
            headline: "Transformando\nideias em presença\ndigital.",
            descriptionLabel: "ESTÉTICA ENCONTRA TECNOLOGIA",
            description:
              "Desenvolvo experiências digitais\ncom clareza, personalidade\ne atenção a cada detalhe.",
            cta: { label: "VAMOS\nCONVERSAR", href: "#contato" },
            projectsLink: {
              label: "Ver projetos selecionados",
              href: "#projetos",
            },
            copyright: "DENER NARDI © 2026",
            explore: "EXPLORE ↓",
          },
          {
            blockType: "featuredProjects",
            anchor: "projetos",
            eyebrow: "02 / PROJETOS SELECIONADOS",
            projects,
            allProjects: { label: "VER TODOS OS PROJETOS", href: "/projetos" },
          },
          {
            blockType: "about",
            anchor: "sobre",
            eyebrow: "03 / QUEM EU SOU",
            introLabel: "PESSOAS ANTES DE PIXELS",
            chapters: atlasChapters(fullPortrait, nativa, forma),
            title: "Além do código,\num olhar curioso.",
            body: "Sou Dener Nardi, desenvolvedor. Gosto de conectar código e design para transformar ideias em experiências digitais com clareza, personalidade e atenção aos detalhes.",
            photos: [
              { image: fullPortrait, caption: "OLHAR" },
              { image: fullPortrait, caption: "DETALHES" },
              { image: fullPortrait, caption: "CURIOSIDADE" },
            ],
          },
          {
            blockType: "greenTakeover",
            anchor: "transicao",
            scrollScreens: 3,
            stages: {
              projectOut: 0.18,
              creamPause: 0.32,
              greenStart: 0.5,
              greenComplete: 0.82,
              photosStart: 0.9,
            },
          },
          {
            blockType: "approach",
            anchor: "abordagem",
            eyebrow: "Abordagem",
            portrait: fullPortrait,
            title: approachTitle,
            body: approachBody,
            technologies: approachTechnologies,
            cta: {
              label: "Saiba Mais",
              href: "https://www.linkedin.com/in/dener-nardi-7a2758262/",
            },
          },
          {
            blockType: "contact",
            anchor: "contato",
            masthead: "DENER",
            signature: "Nardi / Desenvolvimento web",
            emailPlaceholder: "Seu e-mail",
            timezone: "Local time: GMT-3",
            copyright: "© 2026 Dener Nardi",
            socials: [
              {
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/dener-nardi-7a2758262/",
              },
              { label: "GitHub", href: "https://github.com/ddener-nardi" },
              { label: "Email" },
              { label: "Resume" },
            ],
          },
        ],
      },
    });
  else if (vanGoghProjectId !== undefined) {
    const page = home.docs[0];
    const projectId = vanGoghProjectId;
    const block = page.layout.find(
      (section) =>
        section.blockType === "featuredProjects" &&
        section.anchor === "projetos",
    );
    if (
      block?.blockType === "featuredProjects" &&
      !block.projects.some(
        (project) =>
          (typeof project === "number" ? project : project.id) === projectId,
      )
    ) {
      const {
        docs: [draft],
      } = await payload.find({
        collection: "pages",
        where: { slug: { equals: "home" } },
        draft: true,
        depth: 0,
        limit: 1,
      });
      if (
        page._status !== "published" ||
        (draft?._status === "draft" && draft.updatedAt > page.updatedAt)
      )
        throw new Error(
          "A Home tem um rascunho pendente. Revise-o antes de atualizar os projetos em destaque.",
        );

      await payload.update({
        context,
        collection: "pages",
        id: page.id,
        data: {
          layout: page.layout.map((section) =>
            section === block
              ? { ...block, projects: [...block.projects, projectId] }
              : section,
          ),
        },
        depth: 0,
      });
    }
  }
  console.log(
    "Seed concluído. Conteúdo existente foi preservado. Abra /admin para criar o primeiro administrador.",
  );
}
