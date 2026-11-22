import type { CSSProperties } from "react";
import type { PortfolioPage } from "@/lib/types";
import { anchorFromHref } from "@/lib/navigation";
import { Arrow } from "../ui/Arrow";
import { ActionLink } from "../ui/ActionLink";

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
  const titleId = `${block.anchor}-title`;
  const masthead = block.masthead.trim();
  const measure = {
    "--masthead-chars": Math.max(5, Array.from(masthead).length),
  } as CSSProperties;

  return (
    <footer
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
          <div className="contact-email" title="Envio de e-mail indisponível">
            <label className="sr-only" htmlFor={`${block.anchor}-email`}>
              {block.emailPlaceholder}
            </label>
            <input
              id={`${block.anchor}-email`}
              type="email"
              placeholder={block.emailPlaceholder}
              autoComplete="email"
              disabled
            />
            <button type="button" disabled aria-label="Enviar e-mail">
              <Arrow className="h-6 w-6" />
            </button>
          </div>
        </div>
        <div className="contact-details">
          {!!block.socials?.length && (
            <nav aria-label="Redes e contato">
              <ul className="contact-socials" role="list">
                {block.socials.map(({ id, label, href: value }, index) => {
                  const href = socialHref(value);
                  return (
                    <li key={id ?? index}>
                      {href ? (
                        <ActionLink
                          href={href}
                          variant="plain"
                          className="contact-social-link"
                        >
                          {label}
                        </ActionLink>
                      ) : (
                        <span
                          className="contact-social-pending"
                          aria-disabled="true"
                        >
                          {label}
                        </span>
                      )}
                    </li>
                  );
                })}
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
