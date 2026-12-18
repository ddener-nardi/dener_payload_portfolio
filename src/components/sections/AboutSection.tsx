"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PortfolioPage, SiteSettings } from "@/lib/types";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import type { createAboutFront } from "../motion/about-front";
import { Arrow } from "../ui/Arrow";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Block = PortfolioPage["layout"][number];
export type AboutBlock = Extract<Block, { blockType: "about" }>;
export type TakeoverBlock = Extract<Block, { blockType: "greenTakeover" }>;
export type AtlasImage = { src: string; alt: string };
export type Chapter = {
  id: string;
  name: string;
  title: string;
  summary: string;
  story?: string | null;
  image?: AtlasImage;
};

const clamp = gsap.utils.clamp(0, 1);
const range = (p: number, start: number, end: number) =>
  end === start ? Number(p >= end) : clamp((p - start) / (end - start));
const number = (index: number) => String(index + 1).padStart(2, "0");

function AtlasPicture({
  image,
  sizes,
  decorative = false,
}: {
  image?: AtlasImage;
  sizes: string;
  decorative?: boolean;
}) {
  return (
    image && (
      <Image
        src={image.src}
        alt={decorative ? "" : image.alt}
        fill
        sizes={sizes}
      />
    )
  );
}

function StoryDialog({
  chapter,
  index,
  total,
  onClose,
}: {
  chapter: Chapter;
  index: number;
  total: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const title = useId();
  const { lockScroll } = usePortfolioMotion();

  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    const unlock = lockScroll();
    close.current?.focus({ preventScroll: true });
    return () => {
      if (panel.open) panel.close();
      unlock();
    };
  }, [lockScroll]);

  return (
    <dialog
      ref={dialog}
      className="atlas-dialog"
      aria-labelledby={title}
      data-lenis-prevent
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div
        className="atlas-dialog-layout"
        data-has-image={!!chapter.image || undefined}
      >
        {chapter.image && (
          <div className="atlas-dialog-photo">
            <AtlasPicture
              image={chapter.image}
              sizes="(max-width: 700px) 90vw, 360px"
            />
          </div>
        )}
        <div className="atlas-dialog-copy">
          <p className="atlas-kicker">
            História / {number(index)} de {String(total).padStart(2, "0")}
          </p>
          <h2 id={title}>{chapter.title}</h2>
          <div className="atlas-dialog-story">{chapter.story}</div>
        </div>
      </div>
      <button
        type="button"
        ref={close}
        className="atlas-dialog-close"
        aria-label="Fechar história"
        onClick={() => dialog.current?.close()}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m5 5 14 14M19 5 5 19" />
        </svg>
      </button>
    </dialog>
  );
}

export function AboutSection({
  anchor,
  eyebrow,
  chapters,
  fragments,
  featuredProject,
  transition,
  approachAnchor,
  settings,
  children,
}: {
  anchor: string;
  eyebrow: string;
  chapters: [Chapter, ...Chapter[]];
  fragments: { edge?: AtlasImage; portrait?: AtlasImage; study?: AtlasImage };
  featuredProject?: { title: string; image: AtlasImage };
  transition?: TakeoverBlock;
  approachAnchor?: string;
  settings: Pick<SiteSettings, "motion" | "colors">;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const atlas = useRef<HTMLElement>(null);
  const nextTrack = useRef<HTMLDivElement>(null);
  const nextScene = useRef<HTMLDivElement>(null);
  const filmStart = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const [story, setStory] = useState<number | null>(null);
  const { ready, reducedMotion } = usePortfolioMotion();
  const motion =
    ready && !reducedMotion && (chapters.length > 1 || !!transition);
  const linked = motion && !!transition;
  const webgl = !!settings.motion?.webglEnabled;
  const cream = settings.colors?.cream ?? "#F2EFE5";
  const title = useId();

  useGSAP(
    () => {
      const sequence = root.current;
      const atlasScene = atlas.current;
      if (!motion || !sequence || !atlasScene) return;

      const track = nextTrack.current;
      const scene = nextScene.current;
      const shaderHost = mask.current;
      const frontEnd = filmStart.current;
      let lead = 0;
      let chapterRun = 0;
      const measure = () => {
        const height = window.innerHeight;
        lead = Math.max(0, atlasScene.offsetHeight - height);
        const stride = Math.min(atlasScene.clientWidth, height * 1.08);
        chapterRun = Math.round((chapters.length - 1) * stride);
        sequence.style.setProperty("--atlas-lead", lead + "px");
        sequence.style.setProperty("--atlas-run", chapterRun + "px");
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);
      // ScrollTrigger already refreshes after a resize. Only schedule an extra
      // measurement if late content changes the scene's natural height.
      let refreshTimer: ReturnType<typeof setTimeout> | undefined;
      const observer = new ResizeObserver(() => {
        clearTimeout(refreshTimer);
        if (
          Math.max(0, atlasScene.offsetHeight - window.innerHeight) !== lead
        ) {
          refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 230);
        }
      });
      observer.observe(atlasScene);
      const panorama = atlasScene.querySelector<HTMLElement>(".atlas-panorama");
      if (chapters.length > 1 && panorama) {
        const last = chapters.length - 1;
        let previous = -1;
        const syncChapter = ({ progress }: ScrollTrigger) => {
          const index = Math.round(progress * last);
          if (index !== previous) {
            previous = index;
            setActive(index);
          }
        };
        gsap.to(panorama, {
          xPercent: -100 * last,
          ease: "none",
          scrollTrigger: {
            trigger: sequence,
            start: () => "top top-=" + lead,
            end: () => "+=" + chapterRun,
            scrub: true,
            onUpdate: syncChapter,
            onRefresh: syncChapter,
          },
        });
      }

      let disposed = false;
      let last = 0;
      let shader: ReturnType<typeof createAboutFront>;
      let nearby: IntersectionObserver | undefined;

      if (linked && transition && track && scene && shaderHost && frontEnd) {
        const stages = transition.stages;
        const exitEnd = clamp(stages?.projectOut ?? 0.18);
        const pauseEnd = Math.max(exitEnd, clamp(stages?.creamPause ?? 0.32));
        const accelerate = Math.max(pauseEnd, clamp(stages?.greenStart ?? 0.5));
        const greenEnd = Math.max(
          accelerate,
          clamp(stages?.greenComplete ?? 0.82),
        );
        const entryStart = Math.max(
          greenEnd,
          clamp(stages?.photosStart ?? 0.9),
        );
        const paint = (p: number) => {
          last = p;
          // Overlap the wash with the last chapter, so the canvas never
          // stops on a blank page between the CMS milestones.
          const exit =
            0.35 * range(p, 0, exitEnd) + 0.65 * range(p, exitEnd, accelerate);
          const green =
            0.32 * range(p, 0, pauseEnd) +
            0.24 * range(p, pauseEnd, accelerate) +
            0.44 * range(p, accelerate, greenEnd);
          const reveal =
            0.55 * range(p, accelerate, entryStart) +
            0.45 * range(p, entryStart, 1);
          const mixing = green > 0 && green < 1;
          const exited = exit >= 1;
          if (atlasScene.inert !== exited) atlasScene.inert = exited;
          scene.style.opacity = String(exit);
          scene.toggleAttribute("data-entered", exit > 0);
          scene.toggleAttribute("data-mixing", mixing);
          scene.toggleAttribute("data-green", green >= 1);
          scene.toggleAttribute("data-reveal", green >= 1 && reveal > 0);
          scene.style.setProperty("--approach-prelude", String(reveal * 0.45));
          const rendered = mixing && !!shader?.render(green);
          scene.toggleAttribute("data-shader", rendered);
          if (mixing && !rendered) {
            shaderHost.style.setProperty(
              "--takeover-front-y",
              -100 * green + "%",
            );
          }
        };
        if (webgl) {
          // Compile once as the transition approaches and reuse on reverse.
          nearby = new IntersectionObserver(
            ([entry]) => {
              if (!entry.isIntersecting) return;
              nearby?.disconnect();
              void import("../motion/about-front")
                .then(({ createAboutFront }) => {
                  if (disposed) return;
                  shader = createAboutFront(shaderHost, cream);
                  paint(last);
                })
                .catch(() => {});
            },
            { rootMargin: "100% 0px" },
          );
          nearby.observe(track);
        }
        const takeover = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          endTrigger: frontEnd,
          end: "top top",
          onUpdate: ({ progress }) => paint(progress),
          onRefresh: ({ progress }) => paint(progress),
        });
        paint(takeover.progress);
      }

      return () => {
        disposed = true;
        clearTimeout(refreshTimer);
        ScrollTrigger.removeEventListener("refreshInit", measure);
        observer.disconnect();
        nearby?.disconnect();
        sequence.style.removeProperty("--atlas-lead");
        sequence.style.removeProperty("--atlas-run");
        scene?.style.removeProperty("opacity");
        shaderHost?.style.removeProperty("--takeover-front-y");
        shader?.dispose();
        atlasScene.inert = false;
        scene?.style.removeProperty("--approach-prelude");
        for (const flag of ["entered", "mixing", "green", "reveal", "shader"])
          scene?.removeAttribute(`data-${flag}`);
      };
    },
    {
      scope: root,
      dependencies: [motion, linked, chapters.length, transition, webgl, cream],
      revertOnUpdate: true,
    },
  );

  const openStory = (button: HTMLButtonElement, index: number) => {
    if (!chapters[index]?.story) return;
    opener.current = button;
    setStory(index);
  };
  const closeStory = () => {
    setStory(null);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  };

  return (
    <div
      ref={root}
      id={anchor}
      tabIndex={-1}
      className="atlas-sequence"
      data-motion={motion || undefined}
      data-linked={linked || undefined}
      style={
        linked
          ? ({
              "--takeover-run": `${100 * gsap.utils.clamp(1, 8, transition?.scrollScreens ?? 3)}svh`,
            } as CSSProperties)
          : undefined
      }
    >
      <div className="atlas-layer">
        <section ref={atlas} className="atlas-scene" aria-labelledby={title}>
          <div className="atlas-light" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="atlas-layout">
            <header className="atlas-header atlas-kicker">
              <p id={title}>{eyebrow}</p>
              {chapters.length > 1 && (
                <p>Atlas pessoal / 01–{number(chapters.length - 1)}</p>
              )}
            </header>
            <div className="atlas-panorama">
              {chapters.map((item, index) => (
                <article
                  key={item.id}
                  className="atlas-panel"
                  aria-label={number(index) + " / " + item.name}
                  inert={motion && index !== active}
                >
                  <div className="atlas-fragments" aria-hidden="true">
                    {fragments.edge && (
                      <div className="atlas-fragment atlas-fragment--edge">
                        <AtlasPicture
                          image={fragments.edge}
                          sizes="15vw"
                          decorative
                        />
                      </div>
                    )}
                    {fragments.portrait && (
                      <div className="atlas-fragment atlas-fragment--portrait">
                        <span className="atlas-kicker">Recorte / Retrato</span>
                        <AtlasPicture
                          image={fragments.portrait}
                          sizes="(max-width: 767px) 20vw, 200px"
                          decorative
                        />
                      </div>
                    )}
                    {!featuredProject && fragments.study && (
                      <div className="atlas-fragment atlas-fragment--study">
                        <AtlasPicture
                          image={fragments.study}
                          sizes="18vw"
                          decorative
                        />
                      </div>
                    )}
                    {[1, 2].map((offset, slot) => {
                      const satellite =
                        chapters[(index + offset) % chapters.length];
                      if (chapters.length < 2 || !satellite.image) return null;
                      return (
                        <div
                          key={slot}
                          className={
                            "atlas-fragment atlas-fragment--satellite atlas-fragment--satellite-" +
                            (slot + 1)
                          }
                        >
                          <span className="atlas-kicker">{satellite.name}</span>
                          <AtlasPicture
                            image={satellite.image}
                            sizes="(max-width: 767px) 24vw, 200px"
                            decorative
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="atlas-content">
                    {item.image && (
                      <div className="atlas-main">
                        <p className="atlas-kicker">
                          {number(index)} / {item.name}
                        </p>
                        <div className="atlas-image-window">
                          <AtlasPicture
                            image={item.image}
                            sizes="(max-width: 767px) 74vw, (max-width: 1600px) 32vw, 500px"
                          />
                          {item.story && (
                            <button
                              type="button"
                              className="atlas-image-link"
                              aria-label={"Ler história: " + item.name}
                              aria-haspopup="dialog"
                              onClick={(event) =>
                                openStory(event.currentTarget, index)
                              }
                            >
                              <span>
                                <Arrow diagonal className="h-5 w-5" />
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="atlas-copy">
                      <div className="atlas-copy-panel">
                        <h2>{item.title}</h2>
                        <p>{item.summary}</p>
                      </div>
                    </div>
                    {item.story && (
                      <button
                        type="button"
                        className="atlas-read"
                        aria-haspopup="dialog"
                        onClick={(event) =>
                          openStory(event.currentTarget, index)
                        }
                      >
                        Ler história <Arrow diagonal className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {featuredProject && (
                    <figure className="atlas-featured-project">
                      <div className="atlas-featured-project-cover">
                        <AtlasPicture
                          image={featuredProject.image}
                          sizes="(max-width: 767px) 64px, 18vw"
                        />
                      </div>
                      <figcaption className="atlas-kicker">
                        {featuredProject.title}
                      </figcaption>
                    </figure>
                  )}
                </article>
              ))}
            </div>
            {motion && (
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {number(active)} / {chapters[active].name}
              </p>
            )}
          </div>
        </section>
      </div>
      <div className="atlas-spacer" aria-hidden="true" />
      {transition && (
        <div className="takeover-track" id={transition.anchor} ref={nextTrack}>
          <div className="takeover-scene" ref={nextScene}>
            {children}
            <div className="takeover-mask" ref={mask} aria-hidden="true">
              <div className="takeover-fallback" />
            </div>
          </div>
          <div
            className="takeover-film-start"
            ref={filmStart}
            aria-hidden="true"
          />
          <div
            id={approachAnchor}
            className="takeover-destination"
            role="region"
            tabIndex={-1}
            aria-labelledby={
              approachAnchor ? `${approachAnchor}-title` : undefined
            }
          />
          <div className="takeover-spacer" aria-hidden="true" />
        </div>
      )}
      {story !== null && chapters[story] && (
        <StoryDialog
          chapter={chapters[story]}
          index={story}
          total={chapters.length}
          onClose={closeStory}
        />
      )}
    </div>
  );
}
