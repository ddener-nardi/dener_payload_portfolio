"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import {
  mediaURL,
  resolveMedia,
  type HeroBlock,
  type SiteSettings,
} from "@/lib/types";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import { Arrow } from "../ui/Arrow";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export function EditorialHero({
  block,
  settings,
}: {
  block: HeroBlock;
  settings: SiteSettings;
}) {
  const root = useRef<HTMLElement>(null);
  const { ready, reducedMotion, navigate, isAvailable } = usePortfolioMotion();
  const portrait = resolveMedia(block.portrait);
  const src = mediaURL(portrait);
  const [first, ...rest] = block.name.trim().split(/\s+/);
  const last = rest.join(" ");
  const { href, label } = block.projectsLink;
  const duration = gsap.utils.clamp(
    0.55,
    1.6,
    settings.motion?.entryDuration ?? 1.1,
  );
  const stagger = gsap.utils.clamp(
    0.015,
    0.065,
    (settings.motion?.stagger ?? 0.12) / 3,
  );

  useGSAP(
    () => {
      const section = root.current;
      if (!section || reducedMotion) return;
      const select = gsap.utils.selector(section);
      const names = select(".editorial-word");
      const details = select(".editorial-role, .editorial-foot");
      const disc = section.querySelector<HTMLElement>(".editorial-disc");
      const photo = section.querySelector<HTMLElement>(".editorial-photo");
      if (!disc || !photo) return;
      if (!ready) {
        gsap.set([...names, disc], { autoAlpha: 0 });
        return;
      }

      // Keep the portrait in view while the two halves of the signature meet.
      const splits = names.map((word) =>
        SplitText.create(word, {
          type: "chars",
          aria: "none",
          smartWrap: true,
        }),
      );
      const entrance = gsap.timeline({
        defaults: { ease: "power4.out" },
        onComplete: () => splits.forEach((split) => split.revert()),
      });
      splits.forEach((split, index) => {
        entrance.from(
          split.chars,
          {
            yPercent: index ? -115 : 115,
            rotation: index ? -5 : 5,
            duration: duration * 0.86,
            stagger: { each: stagger, from: index ? "end" : "start" },
          },
          index * 0.14,
        );
      });
      entrance
        .from(
          disc,
          {
            scale: 0.12,
            xPercent: -50,
            yPercent: 50,
            duration: duration * 0.85,
            ease: "power3.inOut",
          },
          0,
        )
        .from(
          details,
          { y: 12, duration: 0.55, stagger: 0.09 },
          duration * 0.35,
        );

      const exit = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        defaults: { duration: 1, ease: "none" },
      });
      exit
        .to(".editorial-first", { xPercent: -14 }, 0)
        .to(".editorial-last", { xPercent: 15 }, 0)
        .to(".editorial-figure", { yPercent: 11 }, 0)
        .to(".editorial-photo img", { scale: 1.09 }, 0);

      const media = gsap.matchMedia();
      media.add("(hover: hover) and (pointer: fine)", () => {
        const follow = { duration: 0.65, ease: "power3.out" };
        const yaw = gsap.quickTo(photo, "rotationY", follow);
        const pitch = gsap.quickTo(photo, "rotationX", follow);
        const dx = gsap.quickTo(disc, "x", follow);
        const dy = gsap.quickTo(disc, "y", follow);
        const range = gsap.utils.clamp(-1, 1);
        const move = (x: number, y: number) => {
          yaw(x * 5);
          pitch(-y * 4);
          dx(-x * 16);
          dy(-y * 12);
        };
        const track = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          const box = section.getBoundingClientRect();
          move(
            range((2 * (event.clientX - box.left)) / box.width - 1),
            range((2 * (event.clientY - box.top)) / box.height - 1),
          );
        };
        const reset = () => move(0, 0);
        section.addEventListener("pointermove", track);
        section.addEventListener("pointerleave", reset);
        section.addEventListener("pointercancel", reset);
        window.addEventListener("blur", reset);
        return () => {
          section.removeEventListener("pointermove", track);
          section.removeEventListener("pointerleave", reset);
          section.removeEventListener("pointercancel", reset);
          window.removeEventListener("blur", reset);
        };
      });
      return () => {
        media.revert();
        splits.forEach((split) => split.revert());
      };
    },
    {
      scope: root,
      dependencies: [ready, reducedMotion, block.name, duration, stagger],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={root}
      className="editorial-hero"
      id={block.anchor}
      tabIndex={-1}
      aria-labelledby="hero-name"
    >
      <div className="editorial-stage">
        <h1 id="hero-name" aria-label={block.name.trim().replace(/\s+/g, " ")}>
          <span className="editorial-first" aria-hidden="true">
            <span className="editorial-word">{first}</span>
          </span>
          {last && (
            <span className="editorial-last" aria-hidden="true">
              <span className="editorial-word">{last}</span>
            </span>
          )}
        </h1>
        <p className="editorial-role">
          {block.eyebrow === "PORTFÓLIO / DESENVOLVIMENTO WEB"
            ? "Desenvolvedor web"
            : block.eyebrow}
        </p>
        <div className="editorial-figure">
          <div className="editorial-disc" aria-hidden="true" />
          <div className="editorial-photo">
            {src && portrait && (
              <Image
                src={src}
                alt={portrait.alt}
                fill
                data-hero-portrait
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 767px) 56vw, (max-width: 1600px) 29vw, 460px"
              />
            )}
          </div>
        </div>
        <div className="editorial-foot">
          {isAvailable(href) && (
            <a
              href={href}
              className="editorial-projects"
              onClick={(event) => {
                if (
                  !href.startsWith("#") ||
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                navigate(href, "Projetos");
              }}
            >
              {label === "Ver projetos selecionados" ? "Ver projetos" : label}
              <Arrow />
            </a>
          )}
          <small>{block.copyright}</small>
        </div>
      </div>
    </section>
  );
}
