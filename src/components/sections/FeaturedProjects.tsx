"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { tv } from "tailwind-variants";
import type { SiteSettings } from "@/lib/types";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import type { PortraitWater } from "../motion/portraitWater";
import { ActionLink } from "../ui/ActionLink";
import { Arrow } from "../ui/Arrow";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

export type ProjectSlide = {
  id: number;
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
  motion,
}: {
  anchor: string;
  eyebrow: string;
  allProjects: { label: string; href: string };
  slides: [ProjectSlide, ...ProjectSlide[]];
  motion: SiteSettings["motion"];
}) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const track = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const seen = useRef(false);
  const panel = useId();
  const label = useId();
  const current = slides[active] ?? slides[0];
  const { ready, reducedMotion, isAvailable, jumpTo } = usePortfolioMotion();
  const animated = ready && !reducedMotion;
  const scrollDriven = animated && slides.length > 1;

  useGSAP(
    () => {
      const section = root.current;
      const scene = stage.current;
      if (!scrollDriven || !section || !scene) return;

      const measureStage = () => {
        scene.style.setProperty(
          "--project-stage-height",
          `${scene.offsetHeight}px`,
        );
      };
      measureStage();
      const observer = new ResizeObserver(measureStage);
      observer.observe(scene);

      const update = ({ progress }: ScrollTrigger) => {
        setActive(
          Math.min(slides.length - 1, Math.floor(progress * slides.length)),
        );
      };
      track.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${section.offsetHeight - scene.offsetHeight}`,
        onUpdate: update,
        onRefresh: update,
      });
      return () => {
        observer.disconnect();
        scene.style.removeProperty("--project-stage-height");
        track.current = null;
      };
    },
    {
      scope: root,
      dependencies: [scrollDriven, slides.length],
      revertOnUpdate: true,
    },
  );
  const webgl = motion?.webglEnabled;
  const entryDuration = motion?.entryDuration ?? 1.2;
  const stagger = motion?.stagger ?? 0.12;

  useGSAP(
    (_context, contextSafe) => {
      if (!ready || reducedMotion || !root.current) return;
      const section = root.current;
      const cover = section.querySelector<HTMLElement>(".project-cover");
      const image = cover?.querySelector("img");
      const titles = Array.from(
        section.querySelectorAll<HTMLElement>("[data-project-title]"),
      );
      if (!cover || !image) return;

      let cancelled = false;
      let timeout: number | undefined;
      let water: PortraitWater | undefined;
      let splits: SplitText[] = [];
      const clearWater = () => {
        water?.dispose();
        water = undefined;
      };
      const animate = contextSafe!(
        (factory?: typeof import("../motion/portraitWater")) => {
          if (cancelled) return;
          gsap.set([...titles, image], { opacity: 0 });
          splits = titles.map((title) =>
            SplitText.create(title, { type: "words,chars", aria: "none" }),
          );
          if (factory && image.naturalWidth) {
            try {
              water = factory.createPortraitWater(cover, image, {
                fit: "cover",
                className: "project-water",
              });
            } catch {
              /* The image still reveals through the CSS fallback. */
            }
          }

          const clock = { value: 0 };
          const duration = gsap.utils.clamp(0.65, 1.4, entryDuration * 0.95);
          const reveal = () => {
            if (water?.render(clock.value)) return;
            clearWater();
            image.style.opacity = String(Math.min(1, clock.value * 2.8));
            image.style.clipPath = `inset(${100 * (1 - clock.value)}% 0 0)`;
          };
          const restoreImage = () => {
            clearWater();
            image.style.removeProperty("opacity");
            image.style.removeProperty("clip-path");
          };

          gsap.set(titles, { clearProps: "opacity" });
          const timeline = gsap.timeline({
            onComplete: () => splits.forEach((split) => split.revert()),
          });
          for (const split of splits) {
            timeline.fromTo(
              split.chars,
              { yPercent: 30, opacity: 0, filter: "blur(9px)" },
              {
                yPercent: 0,
                opacity: 1,
                filter: "blur(0px)",
                duration: duration * 0.6,
                stagger: { amount: Math.min(0.42, stagger * 3.5) },
                ease: "power3.out",
              },
              0,
            );
          }
          timeline.to(
            clock,
            {
              value: 1,
              duration,
              ease: "sine.inOut",
              onUpdate: reveal,
              onComplete: restoreImage,
            },
            0.12,
          );
        },
      );

      const start = () => {
        seen.current = true;
        const module = webgl
          ? import("../motion/portraitWater").catch(() => undefined)
          : Promise.resolve(undefined);
        const media = webgl
          ? image.decode().catch(() => undefined)
          : Promise.resolve();
        const prepared = Promise.all([
          module,
          media,
          document.fonts.ready,
        ]).then(([factory]) => factory);
        const deadline = new Promise<undefined>((resolve) => {
          timeout = window.setTimeout(resolve, 500);
        });
        void Promise.race([prepared, deadline]).then((factory) => {
          clearTimeout(timeout);
          animate(factory);
        });
      };

      let observer: IntersectionObserver | undefined;
      const bounds = section.getBoundingClientRect();
      if (
        seen.current ||
        !window.IntersectionObserver ||
        (bounds.bottom > 0 && bounds.top < window.innerHeight * 0.82)
      )
        start();
      else {
        observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting || cancelled) return;
            observer?.disconnect();
            start();
          },
          { rootMargin: "0px 0px -18% 0px" },
        );
        observer.observe(section);
      }
      return () => {
        cancelled = true;
        observer?.disconnect();
        clearTimeout(timeout);
        splits.forEach((split) => split.revert());
        clearWater();
        image.style.removeProperty("opacity");
        image.style.removeProperty("clip-path");
      };
    },
    {
      scope: root,
      dependencies: [
        current.id,
        current.cover,
        current.headline,
        ready,
        reducedMotion,
        webgl,
        entryDuration,
        stagger,
      ],
      revertOnUpdate: true,
    },
  );

  const headline = current.headline || current.title;
  const lines = headline
    .split(/\r?\n/)
    .map((line, i) => <span key={i}>{line}</span>);
  const destination =
    allProjects.href !== `#${anchor}` && isAvailable(allProjects.href);
  const select = (index: number) => {
    seen.current = true;
    setActive(index);
    const trigger = track.current;
    if (trigger && index !== active) {
      // Land inside the chosen segment, so the next scroll starts from this project.
      const progress = (index + 0.5) / slides.length;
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
      style={
        {
          "--project-scroll-distance": scrollDriven
            ? `${55 * slides.length}dvh`
            : undefined,
        } as CSSProperties
      }
    >
      <section
        ref={stage}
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
          <article key={current.id} className="project-slide">
            <div className="project-cover">
              <Image
                src={current.cover}
                alt={current.alt}
                fill
                loading="eager"
                sizes="(max-width: 767px) 90vw, (max-width: 1600px) 48vw, 690px"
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
              <p className="project-category">{current.category}</p>
              {current.services.length > 0 && (
                <ul>
                  {current.services.map((service, i) => (
                    <li key={i}>{service}</li>
                  ))}
                </ul>
              )}
              {(current.conceptual || current.year) && (
                <p className="project-note">
                  {current.conceptual && (
                    <>
                      Projeto conceitual
                      <br />
                    </>
                  )}
                  {current.year}
                </p>
              )}
            </div>
            <div className="project-caption" aria-hidden="true">
              <span>
                {number(active)} / {number(slides.length - 1)}
              </span>
              <span>{current.title}</span>
            </div>
          </article>
        </div>
        <div className="project-all">
          {destination ? (
            <ActionLink
              href={allProjects.href}
              className="project-all-link !text-deep"
            >
              {allProjects.label}
            </ActionLink>
          ) : (
            <button
              type="button"
              disabled
              className="project-all-link"
              title="Destino ainda não definido"
            >
              {allProjects.label}
              <Arrow diagonal className="h-3 w-3" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
