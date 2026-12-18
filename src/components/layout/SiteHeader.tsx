"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { tv } from "tailwind-variants";
import type { SiteSettings } from "@/lib/types";
import { usePortfolioMotion } from "../motion/PortfolioMotion";

const navigationItem = tv({
  base: "header-link focus-visible:outline-2 focus-visible:outline-offset-8",
  variants: {
    available: { true: "cursor-pointer", false: "cursor-not-allowed" },
  },
  defaultVariants: { available: true },
});
export function SiteHeader({
  settings,
  logoURL,
  homeHref,
}: {
  settings: SiteSettings;
  logoURL: string;
  homeHref: string;
}) {
  const [open, setOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const { navigate, isAvailable } = usePortfolioMotion();
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <a
        href={homeHref}
        aria-label={`${settings.siteName} — início`}
        className="brand-link"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          navigate(homeHref, "Início");
        }}
      >
        <Image src={logoURL} alt="" width={52} height={43} unoptimized />
      </a>
      <button
        ref={menuToggle}
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="main-navigation"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
      </button>
      <nav
        id="main-navigation"
        aria-label="Navegação principal"
        className={`header-navigation ${open ? "is-open" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        {settings.navigation?.map((item, i) => {
          const href = `#${item.target.replace(/^#/, "")}`;
          const available = isAvailable(href);
          return available ? (
            <a
              key={item.id ?? i}
              href={href}
              className={navigationItem({ available })}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  setOpen(false);
                  navigate(href, item.label);
                }
              }}
            >
              {item.label}
            </a>
          ) : (
            <button
              key={item.id ?? i}
              type="button"
              aria-disabled="true"
              className={navigationItem({ available })}
              title="Aguardando implementação da próxima seção"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(
                  new CustomEvent("portfolio:pending-section"),
                );
              }}
            >
              {item.label}
            </button>
          );
        })}
        <Link
          href="/blog"
          className={navigationItem()}
          onNavigate={(event) => {
            event.preventDefault();
            setOpen(false);
            navigate("/blog", "Blog");
          }}
        >
          Blog
        </Link>
      </nav>
    </header>
  );
}
