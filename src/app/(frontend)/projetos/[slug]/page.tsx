import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProject, getPublishedProjects } from "@/lib/content";
import {
  caseStudy,
  projectDescription,
  projectHref,
  publicProjectURL,
  projectSocialImage,
} from "@/lib/project-editorial";
import { mediaURL, resolveMedia } from "@/lib/types";
import {
  absoluteURL,
  breadcrumbSchema,
  pageMetadata,
  personSchema,
  personID,
} from "@/lib/seo";
import { blogPosts } from "@/lib/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import { EditorialNavigation } from "@/components/layout/EditorialNavigation";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function findProject(params: Props["params"]) {
  const { slug } = await params;
  return (await getPublishedProject(slug)) ?? notFound();
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params);
  const image = resolveMedia(project.cover);
  const src = mediaURL(image);
  return pageMetadata({
    title: project.title + " — " + project.category + " | Dener Nardi",
    description: projectDescription(project),
    path: projectHref(project.slug),
    image: projectSocialImage(project, image, src),
  });
}

export default async function ProjectPage({ params }: Props) {
  const project = await findProject(params);
  const cover = resolveMedia(project.cover);
  const src = mediaURL(cover);
  const study = caseStudy(project);
  const relatedArticle = blogPosts.find(
    (post) => post.slug === study?.articleSlug,
  );
  const otherProjects = (await getPublishedProjects())
    .filter((item) => item.id !== project.id)
    .slice(0, 3);
  const external = publicProjectURL(project.url);
  const breadcrumbs = [
    { name: "Portfólio", path: "/" },
    { name: "Projetos", path: "/projetos" },
    { name: project.title, path: projectHref(project.slug) },
  ];
  return (
    <main id="main-content" tabIndex={-1} className="case-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            personSchema,
            breadcrumbSchema(breadcrumbs),
            {
              "@type": "CreativeWork",
              "@id": absoluteURL(projectHref(project.slug) + "#projeto"),
              name: project.title,
              description: projectDescription(project),
              url: absoluteURL(projectHref(project.slug)),
              creator: { "@id": personID },
              genre: project.category,
              inLanguage: "pt-BR",
              ...(src ? { image: absoluteURL(src) } : {}),
              dateModified: project.updatedAt,
            },
          ],
        }}
      />
      <div className="case-width">
        <EditorialNavigation current="projetos" />
        <nav aria-label="Localização da página" className="case-breadcrumb">
          <Link href="/">Portfólio</Link>
          <span aria-hidden="true">/</span>
          <Link href="/projetos">Projetos</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{project.title}</span>
        </nav>
        <article>
          <header className="case-heading">
            <div>
              <p className="case-caption">
                {project.category}
                {project.conceptual ? " / Projeto conceitual" : ""}
              </p>
              <h1>{project.title}</h1>
            </div>
            <div className="case-summary">
              <p>{projectDescription(project)}</p>
              <dl>
                {project.services?.length ? (
                  <>
                    <dt>Áreas</dt>
                    <dd>
                      {project.services
                        .map((service) => service.name)
                        .join(" · ")}
                    </dd>
                  </>
                ) : null}
                {project.year ? (
                  <>
                    <dt>Ano</dt>
                    <dd>{project.year}</dd>
                  </>
                ) : null}
              </dl>
              {external && (
                <a className="case-link" href={external}>
                  Acessar projeto <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </header>
          {src && cover && (
            <figure className="case-hero-image">
              <Image
                src={src}
                alt={cover.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 767px) 90vw, 84vw"
              />
              <figcaption>{cover.alt}</figcaption>
            </figure>
          )}
          {study && (
            <div className="case-story">
              {study.sections.map((section) => (
                <section key={section.title}>
                  <h2>{section.title}</h2>
                  <div>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
          {relatedArticle && (
            <aside className="case-related-article">
              <h2>Sobre o processo</h2>
              <Link href={"/blog/" + relatedArticle.slug}>
                {relatedArticle.title} <span aria-hidden="true">↗</span>
              </Link>
              <p>{relatedArticle.description}</p>
            </aside>
          )}
        </article>
        {otherProjects.length > 0 && (
          <section className="case-more">
            <h2>Mais projetos</h2>
            <ul>
              {otherProjects.map((item) => (
                <li key={item.id}>
                  <Link href={projectHref(item.slug)}>
                    {item.title} <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <footer className="case-footer">
          <Link href="/projetos">← Todos os projetos</Link>
          <Link href="/#contato">Entre em contato ↗</Link>
        </footer>
      </div>
    </main>
  );
}
