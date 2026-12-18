import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { blogPosts } from "@/lib/blog";
import {
  absoluteURL,
  breadcrumbSchema,
  pageMetadata,
  personID,
  personSchema,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { EditorialNavigation } from "@/components/layout/EditorialNavigation";

type ArticleProps = { params: Promise<{ slug: string }> };
async function findPost(params: ArticleProps["params"]) {
  const { slug } = await params;
  return blogPosts.find((post) => post.slug === slug) ?? notFound();
}
export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: ArticleProps): Promise<Metadata> {
  const post = await findPost(params);
  return pageMetadata({
    title: post.title + " — Dener Nardi",
    description: post.description,
    path: "/blog/" + post.slug,
    type: "article",
    modifiedTime: post.dateModified,
    image: {
      url: post.cover.social,
      alt: post.cover.alt,
      width: 1200,
      height: 630,
    },
  });
}

export default async function ArticlePage({ params }: ArticleProps) {
  const post = await findPost(params);
  const path = "/blog/" + post.slug;
  const related = blogPosts.filter((item) => item.slug !== post.slug);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(post.dateModified));
  return (
    <main id="main-content" tabIndex={-1} className="blog-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            personSchema,
            breadcrumbSchema([
              { name: "Portfólio", path: "/" },
              { name: "Blog", path: "/blog" },
              { name: post.title, path },
            ]),
            {
              "@type": "BlogPosting",
              "@id": absoluteURL(path + "#article"),
              headline: post.title,
              description: post.description,
              image: absoluteURL(post.cover.social),
              dateModified: post.dateModified,
              author: { "@id": personID },
              publisher: { "@id": personID },
              inLanguage: "pt-BR",
              mainEntityOfPage: absoluteURL(path),
              url: absoluteURL(path),
            },
          ],
        }}
      />
      <article className="blog-article">
        <EditorialNavigation current="blog" />
        <div className="blog-breadcrumb">
          <Link href="/blog">← Todos os artigos</Link>
        </div>
        <header>
          <p className="blog-kicker">{post.category}</p>
          <h1>{post.title}</h1>
          <p className="blog-article-summary">{post.description}</p>
          <p className="blog-byline">
            <Link href="/#sobre">Dener Nardi</Link>{" "}
            <span>
              · Atualizado em{" "}
              <time dateTime={post.dateModified}>{dateLabel}</time>
            </span>
          </p>
        </header>
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 767px) 90vw, 1056px"
        />
        <div className="blog-article-copy">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          <aside className="blog-context">
            <h2>Explore o projeto</h2>
            <p>
              Veja as decisões de direção visual e interface no{" "}
              <Link href={"/projetos/" + post.relatedProject}>
                estudo de caso
              </Link>
              .
            </p>
          </aside>
        </div>
        <section className="blog-related" aria-labelledby="related-title">
          <h2 id="related-title">Outras leituras</h2>
          <ul>
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={"/blog/" + item.slug}>
                  {item.title} <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
