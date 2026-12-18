"use client";
import { useEffect, useRef, useState } from "react";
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
      const copy = gsap.utils.toArray<HTMLElement>(
        "[data-hero-copy]",
        root.current,
      );
      if (!name) return;
      const pending = [name, ...copy];

      // Prepare while the loader is still covering the page, including later phases.
      gsap.set(pending, { autoAlpha: 0 });
      if (!ready) return;

      let cancelled = false;
      let split: SplitText | undefined;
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

        timeline.fromTo(
          copy,
          {
            y: 18,
            autoAlpha: 0,
            willChange: "transform,opacity",
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: duration * 0.72,
            stagger,
            clearProps: "transform,willChange",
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
      };
    },
    {
      scope: root,
      dependencies: [
        ready,
        reducedMotion,
        settings.motion?.entryDuration,
        settings.motion?.stagger,
        block.name,
        variant,
      ],
      revertOnUpdate: true,
    },
  );
  const webglEnabled = settings.motion?.webglEnabled;
  useEffect(() => {
    const section = root.current;
    if (!section || !ready || reducedMotion || !webglEnabled) return;

    const layers = Array.from(
      section.querySelectorAll<HTMLElement>("[data-hero-ripple]"),
    ).flatMap((host) => {
      const image = host.querySelector("img");
      return image
        ? [{ host, image, signal: undefined as PortraitEffect | undefined }]
        : [];
    });
    const cursor = { x: 0, y: 0 };
    const ripple = { ...cursor, strength: 0 };
    let frame = 0;
    let lastFrame = 0;
    let hovering = false;
    let prepared = false;
    let disposed = false;

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      hovering = false;
      ripple.strength = 0;
      section.style.removeProperty("--hero-depth-x");
      section.style.removeProperty("--hero-depth-y");
      section.style.removeProperty("--hero-depth-scale");
      for (const { host } of layers) host.removeAttribute("data-signal-active");
    };

    const render = (now: number) => {
      const elapsed = lastFrame ? Math.min(now - lastFrame, 48) : 16;
      lastFrame = now;
      const follow = 1 - Math.exp(-elapsed / 90);
      ripple.x += (cursor.x - ripple.x) * follow;
      ripple.y += (cursor.y - ripple.y) * follow;
      ripple.strength +=
        (Number(hovering) - ripple.strength) *
        (1 - Math.exp(-elapsed / (hovering ? 105 : 145)));
      if (!hovering && ripple.strength < 0.012) {
        reset();
        return;
      }

      const bounds = section.getBoundingClientRect();
      const samples = layers
        .filter(({ signal }) => signal)
        .map((layer) => ({
          layer,
          bounds: layer.host.getBoundingClientRect(),
        }));
      if (bounds.width && bounds.height) {
        const x = ((ripple.x - bounds.left) / bounds.width - 0.5) * 12;
        const y = ((ripple.y - bounds.top) / bounds.height - 0.5) * 8;
        section.style.setProperty(
          "--hero-depth-scale",
          (1 + 0.018 * ripple.strength).toFixed(4),
        );
        section.style.setProperty(
          "--hero-depth-x",
          (x * ripple.strength).toFixed(2) + "px",
        );
        section.style.setProperty(
          "--hero-depth-y",
          (y * ripple.strength).toFixed(2) + "px",
        );
      }
      for (const { layer, bounds: box } of samples) {
        if (!box.width || !box.height) continue;
        if (
          layer.signal?.render(1, now / 1000, {
            x: (ripple.x - box.left) / box.width,
            y: 1 - (ripple.y - box.top) / box.height,
            strength: ripple.strength,
          })
        ) {
          layer.host.setAttribute("data-signal-active", "");
        } else {
          layer.signal?.dispose();
          layer.signal = undefined;
          layer.host.removeAttribute("data-signal-active");
        }
      }
      frame = requestAnimationFrame(render);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || document.hidden) return;
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      hovering = true;
      if (!prepared) {
        prepared = true;
        const module = import("../motion/portraitWater");
        for (const layer of layers) {
          void Promise.all([module, layer.image.decode()])
            .then(([effects]) => {
              if (disposed || !layer.image.naturalWidth) return;
              const atmosphere =
                layer.host.classList.contains("hero-atmosphere");
              layer.signal = effects.createPortraitSignal(
                layer.host,
                layer.image,
                atmosphere,
              );
            })
            .catch(() => {});
        }
      }
      if (!frame) {
        ripple.x = cursor.x;
        ripple.y = cursor.y;
        frame = requestAnimationFrame(render);
      }
    };

    const leave = () => {
      hovering = false;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) reset();
    });
    observer.observe(section);
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointercancel", leave);
    document.addEventListener("visibilitychange", reset);
    return () => {
      disposed = true;
      reset();
      observer.disconnect();
      for (const { signal } of layers) signal?.dispose();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointercancel", leave);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [portraitURL, ready, reducedMotion, variant, webglEnabled]);

  return (
    <section
      id={block.anchor}
      ref={root}
      tabIndex={-1}
      className="hero-section"
      data-hero-variant={variant}
      aria-labelledby="hero-name"
    >
      <div className="hero-atmosphere" aria-hidden="true" data-hero-ripple>
        {variant === "v3" && (
          <Image
            src="/hero-v2-filme-verde.webp"
            alt=""
            fill
            sizes="100vw"
            loading="eager"
          />
        )}
      </div>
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
          <div className="hero-portrait" data-hero-ripple>
            <Image
              src={portraitURL}
              alt={portrait.alt}
              width={portrait.width ?? 1086}
              height={portrait.height ?? 1448}
              data-hero-portrait
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 767px) 100vw, 55vw"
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
