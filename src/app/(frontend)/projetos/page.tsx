import Image from "next/image";
import Link from "next/link";
import { getPublishedProjects } from "@/lib/content";
import { mediaURL, resolveMedia } from "@/lib/types";
import { projectDescription, projectHref } from "@/lib/project-editorial";
import { absoluteURL, breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { EditorialNavigation } from "@/components/layout/EditorialNavigation";

export const dynamic = "force-dynamic";
const description =
  "Projetos de design de interface, direção visual e desenvolvimento web de Dener Nardi. Explore os estudos e decisões de cada projeto.";
export const metadata = pageMetadata({
  title: "Projetos de Design e Desenvolvimento Web — Dener Nardi",
  description,
  path: "/projetos",
});

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return (
    <main id="main-content" tabIndex={-1} className="case-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbSchema([
              { name: "Portfólio", path: "/" },
              { name: "Projetos", path: "/projetos" },
            ]),
            {
              "@type": "CollectionPage",
              name: "Projetos de Dener Nardi",
              url: absoluteURL("/projetos"),
              mainEntity: {
                "@type": "ItemList",
                itemListElement: projects.map((project, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  url: absoluteURL(projectHref(project.slug)),
                  name: project.title,
                })),
              },
            },
          ],
        }}
      />
      <div className="case-width">
        <EditorialNavigation current="projetos" />
        <header className="case-index-heading">
          <h1>Projetos</h1>
          <p>Direção visual, interfaces e desenvolvimento web.</p>
        </header>
        <section aria-label="Projetos publicados" className="case-index">
          {projects.map((project) => {
            const cover = resolveMedia(project.cover);
            const src = mediaURL(cover);
            return (
              <article className="case-index-item" key={project.id}>
                <Link
                  href={projectHref(project.slug)}
                  className="case-index-image"
                  aria-label={"Ver projeto " + project.title}
                >
                  {src && cover && (
                    <Image
                      src={src}
                      alt={cover.alt}
                      fill
                      sizes="(max-width: 767px) 90vw, 47vw"
                    />
                  )}
                </Link>
                <div className="case-index-copy">
                  <p className="case-caption">
                    {project.category}
                    {project.year ? " / " + project.year : ""}
                    {project.conceptual ? " / Projeto conceitual" : ""}
                  </p>
                  <h2>
                    <Link href={projectHref(project.slug)}>
                      {project.title}
                    </Link>
                  </h2>
                  <p>{projectDescription(project)}</p>
                  <Link className="case-link" href={projectHref(project.slug)}>
                    Ver estudo <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            );
          })}
          {projects.length === 0 && (
            <p>Os projetos serão disponibilizados em breve.</p>
          )}
        </section>
        <footer className="case-footer">
          <Link href="/">Dener Nardi</Link>
          <Link href="/#contato">Entre em contato ↗</Link>
        </footer>
      </div>
    </main>
  );
}
