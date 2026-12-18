import Link from "next/link";

export function EditorialNavigation({
  current,
}: {
  current: "projetos" | "blog";
}) {
  return (
    <nav className="editorial-nav" aria-label="Navegação principal">
      <Link
        className="editorial-nav-brand"
        href="/"
        aria-label="dn — Portfólio de Dener Nardi"
      >
        dn
      </Link>
      <div>
        <Link href="/">Portfólio</Link>
        <Link
          href="/projetos"
          aria-current={current === "projetos" ? "page" : undefined}
        >
          Projetos
        </Link>
        <Link
          href="/blog"
          aria-current={current === "blog" ? "page" : undefined}
        >
          Blog
        </Link>
        <Link href="/#contato">Contato</Link>
      </div>
    </nav>
  );
}
