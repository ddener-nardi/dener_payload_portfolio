"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import type { CSSProperties } from "react";
import type { PortfolioPage } from "@/lib/types";
import { anchorFromHref } from "@/lib/navigation";
import { Arrow } from "../ui/Arrow";
import { githubURL, linkedinURL } from "@/lib/seo";
import { ActionLink } from "../ui/ActionLink";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type ContactBlock = Extract<
  PortfolioPage["layout"][number],
  { blockType: "contact" }
>;

function socialHref(value?: string | null) {
  const href = value?.trim();
  if (!href) return;
  if (anchorFromHref(href) || /^\/(?![/\\])/.test(href)) return href;
  try {
    const url = new URL(href);
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return href;
  } catch {
    return;
  }
}

export function ContactFooter({ block }: { block: ContactBlock }) {
  const footer = useRef<HTMLElement>(null);
  const { ready, reducedMotion } = usePortfolioMotion();
  useGSAP(
    () => {
      if (!ready || reducedMotion || !footer.current) return;
      gsap.from(
        ".contact-masthead, .contact-main, .contact-details, .contact-copyright",
        {
          y: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footer.current,
            start: "clamp(top 96%)",
            once: true,
          },
        },
      );
    },
    {
      scope: footer,
      dependencies: [ready, reducedMotion],
      revertOnUpdate: true,
    },
  );
  const socials = (block.socials ?? []).flatMap((item) => {
    const key = item.label.trim().toLowerCase();
    const href =
      socialHref(item.href) ??
      (key === "github"
        ? githubURL
        : key === "linkedin"
          ? linkedinURL
          : undefined);
    return href ? [{ ...item, href }] : [];
  });
  const email = socials.find((item) => item.href.startsWith("mailto:"));
  const contact = socials.find(
    (item) => item.label.trim().toLowerCase() === "linkedin",
  );
  const titleId = `${block.anchor}-title`;
  const masthead = block.masthead.trim();
  const measure = {
    "--masthead-chars": Math.max(5, Array.from(masthead).length),
  } as CSSProperties;

  return (
    <footer
      ref={footer}
      id={block.anchor}
      className="contact-footer"
      role="contentinfo"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div className="contact-inner">
        <h2 id={titleId} className="contact-masthead" style={measure}>
          {masthead}
        </h2>
        <div className="contact-main">
          <p className="contact-signature">{block.signature}</p>
          <a
            className="contact-email contact-direct"
            href={email?.href ?? contact?.href ?? linkedinURL}
          >
            <span>{email ? "Enviar e-mail" : "Vamos conversar"}</span>
            <Arrow className="h-6 w-6" />
          </a>
        </div>
        <div className="contact-details">
          {socials.length > 0 && (
            <nav aria-label="Redes e contato">
              <ul className="contact-socials" role="list">
                {socials.map(({ id, label, href }, index) => (
                  <li key={id ?? index}>
                    <ActionLink
                      href={href}
                      variant="plain"
                      className="contact-social-link"
                    >
                      {label}
                    </ActionLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <p className="contact-timezone">{block.timezone}</p>
        </div>
        <p className="contact-copyright">{block.copyright}</p>
      </div>
    </footer>
  );
}
