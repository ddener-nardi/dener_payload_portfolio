import { pageMetadata, absoluteURL, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import Image from "next/image";
import {
  featuredCover,
  featuredPost,
  recentPosts,
  blogPosts,
} from "@/lib/blog";
import { EditorialNavigation } from "@/components/layout/EditorialNavigation";

export const metadata = pageMetadata({
  title: "Blog de Design, Front-end e Animação — Dener Nardi",
  description:
    "Artigos e notas sobre design de interfaces, desenvolvimento web, Next.js, GSAP e movimento na web.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <main id="main-content" tabIndex={-1} className="blog-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbSchema([
              { name: "Portfólio", path: "/" },
              { name: "Blog", path: "/blog" },
            ]),
            {
              "@type": "Blog",
              name: "Blog de Dener Nardi",
              url: absoluteURL("/blog"),
              blogPost: blogPosts.map((post) => ({
                "@type": "BlogPosting",
                headline: post.title,
                url: absoluteURL("/blog/" + post.slug),
              })),
            },
          ],
        }}
      />
      <header className="blog-masthead">
        <div className="blog-width">
          <EditorialNavigation current="blog" />
          <h1>Blog</h1>
          <p>Notas sobre design, código e movimento.</p>
        </div>
      </header>
      <div className="blog-width blog-index">
        <section aria-labelledby="blog-featured-heading">
          <h2 id="blog-featured-heading" className="blog-kicker">
            Em destaque
          </h2>
          <article className="blog-featured">
            <Image
              src={featuredCover.src}
              alt={featuredCover.alt}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 767px) 90vw, 52vw"
            />
            <div>
              <p className="blog-kicker">{featuredPost.category}</p>
              <h3>
                <Link href={"/blog/" + featuredPost.slug}>
                  {featuredPost.title}
                </Link>
              </h3>
              <p>{featuredPost.description}</p>
              <Link className="blog-read" href={`/blog/${featuredPost.slug}`}>
                Ler artigo <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
        </section>
        <section className="blog-recent" aria-labelledby="blog-recent-heading">
          <h2 id="blog-recent-heading">Últimos artigos</h2>
          <ul>
            {recentPosts.map((post) => (
              <li key={post.slug}>
                <p className="blog-kicker">{post.category}</p>
                <div>
                  <h3>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p>{post.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <footer className="blog-footer">
        <div className="blog-width">
          <Link href="/">Dener Nardi</Link>
          <p>Design e desenvolvimento web</p>
          <Link className="blog-footer-projects" href="/projetos">
            Conheça os projetos
          </Link>
        </div>
      </footer>
    </main>
  );
}
