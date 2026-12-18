import {
  mediaURL,
  resolveMedia,
  type Media,
  type PortfolioPage,
  type SiteSettings,
} from "@/lib/types";
import { FeaturedProjects, type ProjectSlide } from "./FeaturedProjects";
import { EditorialHero } from "./EditorialHero";
import { HeroSection, type HeroVariant } from "./HeroSection";
import {
  AboutSection,
  type AboutBlock,
  type AtlasImage,
  type Chapter,
} from "./AboutSection";
import { normalizeAtlasLayout } from "@/lib/atlas-data";
import { ApproachSection } from "./ApproachSection";
import { ContactFooter } from "./ContactFooter";

type Block = PortfolioPage["layout"][number];
type ProjectsBlock = Extract<Block, { blockType: "featuredProjects" }>;

function slidesFor(block: ProjectsBlock): ProjectSlide[] {
  const seen = new Set<number>();
  return block.projects.flatMap((project) => {
    if (
      typeof project !== "object" ||
      !project ||
      project._status === "draft" ||
      seen.has(project.id)
    )
      return [];
    const cover = resolveMedia(project.cover);
    const url = mediaURL(cover);
    if (!cover || !url) return [];
    seen.add(project.id);
    return [
      {
        id: project.id,
        slug: project.slug,
        title: project.title,
        headline: project.headline,
        category: project.category,
        cover: url,
        thumbnail: mediaURL(cover.sizes?.thumbnail) ?? url,
        alt: cover.alt,
        services: project.services?.map(({ name }) => name) ?? [],
        conceptual: project.conceptual,
        year: project.year,
      },
    ];
  });
}

function atlasImage(value?: number | Media | null): AtlasImage | undefined {
  const media = resolveMedia(value);
  const src = mediaURL(media);
  return media && src ? { src, alt: media.alt } : undefined;
}

function chaptersFor(block: AboutBlock): [Chapter, ...Chapter[]] {
  const chapters =
    block.chapters?.map((chapter, index) => ({
      id: chapter.id ?? String(index),
      name: chapter.name,
      title: chapter.title,
      summary: chapter.summary,
      story: chapter.story,
      image: atlasImage(chapter.image),
    })) ?? [];
  const [first, ...rest] = chapters;
  if (first) return [first, ...rest];
  return [
    {
      id: block.id ?? block.anchor,
      name: block.photos?.[0]?.caption || "Olhar",
      title: block.title || "Quem Eu Sou",
      summary: block.body || "",
      image: atlasImage(block.photos?.[0]?.image),
    },
  ];
}

export function isImplementedBlock(block: Block) {
  return (
    block.blockType === "hero" ||
    block.blockType === "about" ||
    block.blockType === "approach" ||
    block.blockType === "contact" ||
    (block.blockType === "featuredProjects" && slidesFor(block).length > 0)
  );
}

export function SectionRenderer({
  page,
  settings,
  heroVariant = "v1",
}: {
  page: PortfolioPage;
  settings: SiteSettings;
  heroVariant?: HeroVariant | "v4";
}) {
  const layout = normalizeAtlasLayout(page.layout ?? []);
  const projects = layout.flatMap((block) =>
    block.blockType === "featuredProjects" ? block.projects : [],
  );
  const findProject = (slug: string) =>
    projects.find(
      (item) =>
        typeof item === "object" &&
        item._status !== "draft" &&
        item.slug === slug,
    );
  const cover = (slug: string) => {
    const project = findProject(slug);
    return typeof project === "object" ? atlasImage(project.cover) : undefined;
  };
  const edge = cover("orbit");
  const study = cover("forma");
  const gallery = findProject("van-gogh-gallery");
  const galleryCover =
    typeof gallery === "object" ? atlasImage(gallery.cover) : undefined;
  return layout.map((block, index) => {
    const key = block.id ?? index;
    if (block.blockType === "hero") {
      if (heroVariant === "v4")
        return <EditorialHero key={key} block={block} settings={settings} />;
      return (
        <HeroSection
          key={key}
          block={block}
          settings={settings}
          variant={heroVariant}
        />
      );
    }
    if (block.blockType === "featuredProjects") {
      const [first, ...rest] = slidesFor(block);
      return first ? (
        <FeaturedProjects
          key={key}
          anchor={block.anchor}
          eyebrow={block.eyebrow}
          allProjects={block.allProjects}
          slides={[first, ...rest]}
        />
      ) : null;
    }
    if (block.blockType === "about") {
      const transition = layout[index + 1];
      const approach = layout[index + 2];
      const paired =
        transition?.blockType === "greenTakeover" &&
        approach?.blockType === "approach";
      const chapters = chaptersFor(block);
      return (
        <AboutSection
          key={key}
          anchor={block.anchor}
          eyebrow={block.eyebrow}
          chapters={chapters}
          fragments={{
            edge,
            portrait: atlasImage(block.photos?.[0]?.image) ?? chapters[0].image,
            study,
          }}
          featuredProject={
            typeof gallery === "object" && galleryCover
              ? { title: gallery.title, image: galleryCover }
              : undefined
          }
          transition={paired ? transition : undefined}
          approachAnchor={paired ? approach.anchor : undefined}
          settings={{ motion: settings.motion, colors: settings.colors }}
        >
          {paired && <ApproachSection block={approach} managedAnchor />}
        </AboutSection>
      );
    }
    if (block.blockType === "approach") {
      if (
        layout[index - 1]?.blockType === "greenTakeover" &&
        layout[index - 2]?.blockType === "about"
      )
        return null;
      return <ApproachSection key={key} block={block} />;
    }
    if (block.blockType === "contact")
      return <ContactFooter key={key} block={block} />;
    return null;
  });
}
