"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tv } from "tailwind-variants";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import { ActionLink } from "../ui/ActionLink";
import { Arrow } from "../ui/Arrow";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type ProjectSlide = {
  id: number;
  slug: string;
  title: string;
  headline: string;
  category: string;
  cover: string;
  thumbnail: string;
  alt: string;
  services: string[];
  conceptual?: boolean | null;
  year?: number | null;
};

const control = tv({
  base: "project-control cursor-pointer",
  variants: { kind: { index: "project-index", thumb: "project-thumb" } },
});
const number = (index: number) => String(index + 1).padStart(2, "0");

function ProjectControls({
  kind,
  slides,
  active,
  select,
  panel,
}: {
  kind: "index" | "thumb";
  slides: ProjectSlide[];
  active: number;
  select: (index: number) => void;
  panel: string;
}) {
  if (slides.length < 2) return null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const last = slides.length - 1;
    const next = {
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + slides.length) % slides.length;
    select(target);
    buttons[target]?.focus({ preventScroll: true });
  };

  return (
    <div
      role="group"
      aria-label={
        kind === "index" ? "Índice de projetos" : "Miniaturas dos projetos"
      }
      className={`project-controls project-controls--${kind}`}
      onKeyDown={onKeyDown}
    >
      {slides.map((slide, index) => (
        <button
          key={slide.id}
          type="button"
          className={control({ kind })}
          aria-controls={panel}
          aria-label={`Projeto ${number(index)}: ${slide.title}`}
          aria-pressed={active === index}
          onClick={() => select(index)}
        >
          {kind === "index" ? (
            <>
              <span>{number(index)}</span>
              {active === index && (
                <span aria-hidden="true" className="project-index-label">
                  Em destaque
                </span>
              )}
            </>
          ) : (
            <Image
              src={slide.thumbnail}
              alt=""
              width={64}
              height={48}
              sizes="64px"
            />
          )}
        </button>
      ))}
    </div>
  );
}

export function FeaturedProjects({
  anchor,
  eyebrow,
  allProjects,
  slides,
}: {
  anchor: string;
  eyebrow: string;
  allProjects: { label: string; href: string };
  slides: [ProjectSlide, ...ProjectSlide[]];
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const panel = useId();
  const label = useId();
  const current = slides[active] ?? slides[0];
  const { ready, reducedMotion, isAvailable, jumpTo } = usePortfolioMotion();
  const animated = ready && !reducedMotion;
  const [canPin, setCanPin] = useState(false);
  const scrollDriven = animated && canPin && slides.length > 1;

  useEffect(() => {
    const viewport = window.matchMedia(
      "(min-width: 768px) and (min-height: 550px)",
    );
    const update = () => setCanPin(viewport.matches);
    update();
    viewport.addEventListener("change", update);
    return () => viewport.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      const section = root.current;
      if (scrollDriven && section) {
        const scene = section.querySelector<HTMLElement>(".project-stage");
        const last = slides.length - 1;
        const covers = section.querySelectorAll(".project-cover img");
        // Each project is centered on a stop. Keep the cover moving between stops
        // without leaving two headlines half-visible if scrolling pauses.
        const movement = gsap.timeline({
          paused: true,
          defaults: { ease: "none" },
        });
        covers.forEach((cover, index) => {
          const start = Math.max(0, index - 1);
          const end = Math.min(last, index + 1);
          movement.fromTo(
            cover,
            { scale: index === 0 ? 1.045 : 1.09 },
            { scale: index === last ? 1.045 : 1, duration: end - start },
            start,
          );
        });
        movement.fromTo(
          ".project-progress",
          { scaleX: 0 },
          { scaleX: 1, duration: last },
          0,
        );
        let previous = -1;
        const update = ({ progress }: ScrollTrigger) => {
          const index = Math.round(progress * last);
          if (index === previous) return;
          previous = index;
          setActive(index);
        };
        track.current = ScrollTrigger.create({
          animation: movement,
          scrub: true,
          trigger: section,
          start: "top top",
          end: () =>
            "+=" +
            Math.max(
              1,
              section.offsetHeight -
                (scene?.offsetHeight ?? window.innerHeight),
            ),
          onUpdate: update,
          onRefresh: update,
        });
      }

      // Adding or removing the sticky runway moves all following sections.
      if (!ready) return;
      const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(frame);
        track.current = null;
      };
    },
    {
      scope: root,
      dependencies: [ready, scrollDriven, slides.length],
      revertOnUpdate: true,
    },
  );

  const destination =
    allProjects.href !== "#" + anchor && isAvailable(allProjects.href)
      ? allProjects.href
      : "/projetos";
  const select = (index: number) => {
    setActive(index);
    const trigger = track.current;
    if (trigger && index !== active) {
      const progress = index / (slides.length - 1);
      jumpTo(trigger.start + (trigger.end - trigger.start) * progress);
    }
  };

  return (
    <div
      ref={root}
      id={anchor}
      tabIndex={-1}
      className="featured-projects"
      data-scroll-driven={scrollDriven || undefined}
      data-animated={animated || undefined}
      style={
        {
          "--project-scroll-distance": scrollDriven
            ? `${32 * (slides.length - 1)}svh`
            : undefined,
        } as CSSProperties
      }
    >
      <section
        className="project-stage"
        aria-labelledby={label}
        aria-roledescription="carrossel"
      >
        <p className="project-eyebrow" id={label}>
          {eyebrow}
        </p>
        {current.year && (
          <p className="project-edition">Portfólio dev / {current.year}</p>
        )}
        <ProjectControls
          kind="index"
          slides={slides}
          active={active}
          select={select}
          panel={panel}
        />
        <ProjectControls
          kind="thumb"
          slides={slides}
          active={active}
          select={select}
          panel={panel}
        />
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {current.title}, projeto {active + 1} de {slides.length}
        </p>
        <div id={panel} className="project-panel">
          {slides.map((slide, index) => {
            const selected = index === active;
            const headline = slide.headline || slide.title;
            const lines = headline
              .split(/\r?\n/)
              .map((line, i) => <span key={i}>{line}</span>);

            return (
              <article
                key={slide.id}
                className="project-slide"
                data-active={selected || undefined}
                inert={!selected}
                aria-hidden={selected ? undefined : true}
              >
                <div className="project-cover">
                  <Image
                    src={slide.cover}
                    alt={slide.alt}
                    fill
                    loading={
                      index === 0 || selected || scrollDriven ? "eager" : "lazy"
                    }
                    sizes="(max-width: 767px) 90vw, (max-width: 1600px) 43vw, 690px"
                  />
                </div>
                <h2
                  className="project-headline"
                  data-project-title
                  aria-label={headline.replace(/\s+/g, " ")}
                >
                  {lines}
                </h2>
                <div className="project-title-overlay" aria-hidden="true">
                  <div className="project-headline" data-project-title>
                    {lines}
                  </div>
                </div>
                <div className="project-info">
                  <p className="project-category">{slide.category}</p>
                  {slide.services.length > 0 && (
                    <ul>
                      {slide.services.map((service, i) => (
                        <li key={i}>{service}</li>
                      ))}
                    </ul>
                  )}
                  {(slide.conceptual || slide.year) && (
                    <p className="project-note">
                      {slide.conceptual && (
                        <>
                          Projeto conceitual
                          <br />
                        </>
                      )}
                      {slide.year}
                    </p>
                  )}
                  <Link
                    className="project-case-link"
                    href={"/projetos/" + encodeURIComponent(slide.slug)}
                  >
                    Ver projeto <Arrow diagonal className="h-3 w-3" />
                  </Link>
                </div>
                <div className="project-caption" aria-hidden="true">
                  <span>
                    {number(index)} / {number(slides.length - 1)}
                  </span>
                  <span>{slide.title}</span>
                </div>
              </article>
            );
          })}
        </div>
        {scrollDriven && (
          <span aria-hidden="true" className="project-progress" />
        )}
        <div className="project-all">
          <ActionLink
            href={destination}
            className="project-all-link !text-deep"
          >
            {allProjects.label}
          </ActionLink>
        </div>
      </section>
    </div>
  );
}
