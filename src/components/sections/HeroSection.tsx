"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import type { HeroBlock, SiteSettings } from "@/lib/types";
import { resolveMedia, mediaURL } from "@/lib/types";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import type { PortraitWater as PortraitEffect } from "../motion/portraitWater";

const AmbientLight = dynamic(() => import("../motion/AmbientLight"), {
  ssr: false,
});
gsap.registerPlugin(useGSAP, SplitText);
export type HeroVariant = "v1" | "v3";

export function HeroSection({
  block,
  settings,
  variant = "v1",
}: {
  block: HeroBlock;
  settings: SiteSettings;
  variant?: HeroVariant;
}) {
  const root = useRef<HTMLElement>(null);
  const [entranceComplete, setEntranceComplete] = useState(false);
  const portrait = resolveMedia(block.portrait);
  const portraitURL = mediaURL(portrait);
  const { ready, reducedMotion } = usePortfolioMotion();
  useGSAP(
    (_context, contextSafe) => {
      if (reducedMotion || !root.current) return;
      const name = root.current.querySelector<HTMLElement>("[data-hero-name]");
      const portrait = root.current.querySelector<HTMLElement>(
        "[data-hero-portrait]",
      );
      const copy = gsap.utils.toArray<HTMLElement>(
        "[data-hero-copy]",
        root.current,
      );
      if (!name) return;
      const pending = [name, ...(portrait ? [portrait] : []), ...copy];

      // Prepare while the loader is still covering the page, including later phases.
      gsap.set(pending, { autoAlpha: 0 });
      if (!ready) return;

      let cancelled = false;
      let split: SplitText | undefined;
      let signal: PortraitEffect | undefined;
      const image = portrait?.querySelector("img");
      const hoverTarget = portrait?.querySelector<HTMLElement>(
        "[data-portrait-hover]",
      );
      type Ripple = NonNullable<Parameters<PortraitEffect["render"]>[2]>;

      const clearPortraitEffect = () => {
        portrait?.removeAttribute("data-signal-active");
        portrait?.style.removeProperty("--portrait-reveal-mask");
        portrait?.style.removeProperty("--portrait-hover-transform");
      };

      const drawSignal = (progress: number, ripple?: Ripple) => {
        if (!signal || !portrait) return false;
        if (signal.render(progress, performance.now() / 1000, ripple)) {
          if (!portrait.hasAttribute("data-signal-active")) {
            portrait.style.removeProperty("--portrait-reveal-mask");
            portrait.style.removeProperty("--portrait-hover-transform");
            portrait.setAttribute("data-signal-active", "");
          }
          return true;
        }
        signal.dispose();
        signal = undefined;
        clearPortraitEffect();
        return false;
      };

      if (portrait && image && settings.motion?.webglEnabled) {
        void Promise.all([import("../motion/portraitWater"), image.decode()])
          .then(([module]) => {
            if (!cancelled && image.naturalWidth) {
              signal = module.createPortraitSignal(portrait, image);
            }
          })
          .catch(() => {});
      }

      const cursor = { x: 0.5, y: 0.5 };
      const ripple = { ...cursor, strength: 0 };
      let hovering = false;
      let frame = 0;
      let lastFrame = 0;

      const resetHover = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        hovering = false;
        ripple.strength = 0;
        if (portrait?.hasAttribute("data-portrait-ready"))
          clearPortraitEffect();
      };

      const renderHover = (now: number) => {
        if (!portrait || document.hidden) {
          resetHover();
          return;
        }
        const elapsed = lastFrame ? Math.min(now - lastFrame, 48) : 16;
        lastFrame = now;
        const follow = 1 - Math.exp(-elapsed / 90);
        const fade = 1 - Math.exp(-elapsed / (hovering ? 105 : 145));
        ripple.x += (cursor.x - ripple.x) * follow;
        ripple.y += (cursor.y - ripple.y) * follow;
        ripple.strength += (Number(hovering) - ripple.strength) * fade;

        if (!hovering && ripple.strength < 0.012) {
          resetHover();
          return;
        }
        if (!drawSignal(1, ripple)) {
          const drift = 4 * ripple.strength;
          const x = (ripple.x - 0.5) * drift;
          const y = (0.5 - ripple.y) * drift;
          portrait.style.setProperty(
            "--portrait-hover-transform",
            "translate3d(" +
              x.toFixed(2) +
              "px, " +
              y.toFixed(2) +
              "px, 0) scale(" +
              (1 + 0.009 * ripple.strength).toFixed(4) +
              ")",
          );
        }
        frame = requestAnimationFrame(renderHover);
      };

      const trackHover = (event: PointerEvent) => {
        if (!portrait || event.pointerType === "touch" || document.hidden)
          return;
        const bounds = portrait.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        cursor.x = gsap.utils.clamp(
          0,
          1,
          (event.clientX - bounds.left) / bounds.width,
        );
        cursor.y = gsap.utils.clamp(
          0,
          1,
          1 - (event.clientY - bounds.top) / bounds.height,
        );
        hovering = true;
        if (!frame) {
          ripple.x = cursor.x;
          ripple.y = cursor.y;
          frame = requestAnimationFrame(renderHover);
        }
      };

      const releaseHover = () => {
        hovering = false;
      };

      hoverTarget?.addEventListener("pointerenter", trackHover);
      hoverTarget?.addEventListener("pointermove", trackHover);
      hoverTarget?.addEventListener("pointerleave", releaseHover);
      hoverTarget?.addEventListener("pointercancel", releaseHover);
      document.addEventListener("visibilitychange", resetHover);

      const buildEntrance = () => {
        if (cancelled) return;
        const duration = settings.motion?.entryDuration ?? 1.2;
        const stagger = settings.motion?.stagger ?? 0.12;
        // Split only after the real display font is ready, preserving the editorial spacing.
        gsap.set(name, { autoAlpha: 1 });
        split = SplitText.create(name, {
          type: "lines",
          mask: "lines",
          linesClass: "hero-name-line",
          reduceWhiteSpace: false,
          aria: "auto",
        });
        const timeline = gsap.timeline({
          id: "hero-entrance",
          defaults: { ease: "power3.out" },
          // Restore the clean heading and its kerning once every phase is complete.
          onComplete: () => {
            split?.revert();
            split = undefined;
            portrait?.setAttribute("data-portrait-ready", "");
            setEntranceComplete(true);
          },
        });

        timeline.fromTo(
          split.lines,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: duration * 0.75,
            stagger: Math.min(stagger, 0.09),
          },
          0,
        );

        if (portrait) {
          const progress = { value: 0 };
          const renderPortrait = () => {
            if (drawSignal(progress.value)) return;
            const edge = 101 - progress.value * 104;
            portrait.style.setProperty(
              "--portrait-reveal-mask",
              "linear-gradient(to bottom, transparent " +
                (edge - 1) +
                "%, #000 " +
                edge +
                "%)",
            );
          };

          timeline.set(portrait, { autoAlpha: 1 }, ">+=0.08").to(
            progress,
            {
              value: 1,
              duration: duration * 0.85,
              ease: "power1.inOut",
              onStart: renderPortrait,
              onUpdate: renderPortrait,
              onComplete: clearPortraitEffect,
            },
            "<",
          );
        }

        timeline.fromTo(
          copy,
          {
            y: 18,
            autoAlpha: 0,
            filter: "blur(6px)",
            willChange: "transform,filter,opacity",
          },
          {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: duration * 0.72,
            stagger,
            clearProps: "filter,transform,willChange",
          },
          ">+=0.08",
        );
      };
      // The font wait must also be context-safe when loading has been disabled in the CMS.
      const play = contextSafe ? contextSafe(buildEntrance) : buildEntrance;
      if (document.fonts.status === "loaded") play();
      else
        void document.fonts.ready.then(() => {
          if (!cancelled) play();
        });
      return () => {
        cancelled = true;
        split?.revert();
        resetHover();
        signal?.dispose();
        clearPortraitEffect();
        portrait?.removeAttribute("data-portrait-ready");
        hoverTarget?.removeEventListener("pointerenter", trackHover);
        hoverTarget?.removeEventListener("pointermove", trackHover);
        hoverTarget?.removeEventListener("pointerleave", releaseHover);
        hoverTarget?.removeEventListener("pointercancel", releaseHover);
        document.removeEventListener("visibilitychange", resetHover);
      };
    },
    {
      scope: root,
      dependencies: [
        ready,
        reducedMotion,
        settings.motion?.entryDuration,
        settings.motion?.stagger,
        settings.motion?.webglEnabled,
        portraitURL,
        block.name,
        variant,
      ],
      revertOnUpdate: true,
    },
  );
  return (
    <section
      id={block.anchor}
      ref={root}
      tabIndex={-1}
      className="hero-section"
      data-hero-variant={variant}
      aria-labelledby="hero-name"
    >
      <div className="hero-atmosphere" aria-hidden="true" />
      {variant === "v1" &&
        entranceComplete &&
        !reducedMotion &&
        settings.motion?.webglEnabled && (
          <AmbientLight
            intensity={settings.motion.lightIntensity ?? 0.28}
            color={settings.colors?.sand ?? "#D9C7AA"}
          />
        )}
      <div className="hero-stage">
        <p className="hero-eyebrow" data-hero-copy>
          {block.eyebrow}
        </p>
        <h1 id="hero-name" className="hero-name" data-hero-name>
          {variant === "v3"
            ? block.name.trim().replace(/\s+/g, " ")
            : block.name}
        </h1>
        {portraitURL && portrait && (
          <div className="hero-portrait" data-hero-portrait>
            <Image
              src={portraitURL}
              alt={portrait.alt}
              width={portrait.width ?? 1086}
              height={portrait.height ?? 1448}
              preload
              sizes="(max-width: 767px) 100vw, 55vw"
            />
            <span
              className="hero-portrait-hover"
              data-portrait-hover
              aria-hidden="true"
            />
          </div>
        )}
        <div className="hero-bottom-blend" aria-hidden="true" />
        <div className="hero-bottom" data-hero-copy>
          <span>{block.copyright}</span>
          <span>{block.explore}</span>
        </div>
      </div>
    </section>
  );
}
