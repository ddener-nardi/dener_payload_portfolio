"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { filmScale, nearestFrame } from "@/lib/film";
import { usePortfolioMotion } from "../motion/PortfolioMotion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const frameCount = 50;
const frameURL = (index: number) =>
  "/approach/frame_" + String(index + 1).padStart(3, "0") + ".jpg";
const clamp = gsap.utils.clamp(0, 1);
const easeReveal = gsap.parseEase("power2.inOut");

export function ApproachFilm({
  anchor,
  managedAnchor,
  children,
}: {
  anchor: string;
  managedAnchor: boolean;
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const filmWindow = useRef<HTMLDivElement>(null);
  const destination = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const [settled, setSettled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { ready, reducedMotion } = usePortfolioMotion();
  const motion = ready && !reducedMotion;

  useGSAP(
    () => {
      const root = section.current;
      const panel = scene.current;
      const inner = content.current;
      const slot = media.current;
      const overlay = filmWindow.current;
      const drawing = canvas.current;
      const copyBlock = inner?.querySelector<HTMLElement>(".approach-copy");
      const stack = inner?.querySelector<HTMLElement>(".approach-stack");
      if (
        !motion ||
        !root ||
        !panel ||
        !inner ||
        !slot ||
        !overlay ||
        !drawing ||
        !copyBlock
      )
        return;

      const track = root.closest(".takeover-track");
      const start = managedAnchor
        ? track?.querySelector(".takeover-film-start")
        : root;
      const end = managedAnchor
        ? track?.querySelector(".takeover-destination")
        : destination.current;
      if (!start || !end) return;

      const context = drawing.getContext("2d");
      const frames: HTMLImageElement[] = [];
      const available: boolean[] = [];
      let requested = 0;
      let drawn = -1;
      let isSettled = false;
      let disposed = false;
      let loading = 0;
      let queuedDraw = 0;
      let lastSplit = -1;
      let lastIntro = -1;
      let viewportWidth = 0;
      let viewportHeight = 0;
      let targetX = 0;
      let targetY = 0;
      let targetWidth = 0;
      let targetHeight = 0;
      let copyLeft = 0;
      let copyTop = 0;
      let stackTop = 0;
      let vertical = false;

      const measure = () => {
        const viewport = panel.getBoundingClientRect();
        const target = slot.getBoundingClientRect();
        viewportWidth = viewport.width;
        viewportHeight = overlay.offsetHeight;
        lastSplit = -1;
        lastIntro = -1;
        targetX = target.left - viewport.left;
        targetY = target.top - viewport.top;
        targetWidth = target.width;
        targetHeight = target.height;
        copyLeft = copyBlock.offsetLeft;
        copyTop = copyBlock.offsetTop;
        stackTop = stack?.offsetTop ?? 0;
        vertical = copyTop >= targetY + targetHeight;
      };

      const draw = () => {
        if (!context) return;
        const index = nearestFrame(requested, frameCount, (i) => available[i]);
        if (index < 0 || index === drawn) return;
        context.drawImage(frames[index], 0, 0, drawing.width, drawing.height);
        drawn = index;
        drawing.dataset.frame = String(index + 1);
      };

      // Keep the decode queue short and follow changes in scroll direction.
      const fillQueue = () => {
        while (!disposed && loading < 3) {
          const index = nearestFrame(requested, frameCount, (i) => !frames[i]);
          if (index < 0) return;
          const frame = new window.Image();
          frames[index] = frame;
          loading++;
          frame.src = frameURL(index);
          frame
            .decode()
            .then(() => {
              if (disposed) return;
              available[index] = true;
              if (!queuedDraw && requested !== drawn) {
                queuedDraw = requestAnimationFrame(() => {
                  queuedDraw = 0;
                  draw();
                });
              }
            })
            .catch(() => {})
            .finally(() => {
              loading--;
              fillQueue();
            });
        }
      };
      const preload = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          preload.disconnect();
          fillQueue();
        },
        { rootMargin: "125% 0px" },
      );
      preload.observe(root);

      const paint = ({ progress }: ScrollTrigger) => {
        const intro = clamp(progress / 0.16);
        const sequence = clamp((progress - 0.04) / 0.66);
        const split = easeReveal(clamp((progress - 0.66) / 0.34));
        const complete = progress >= 0.999;
        const frame = Math.round(sequence * (frameCount - 1));
        if (frame !== requested) {
          requested = frame;
          draw();
        }
        if (intro !== lastIntro) {
          lastIntro = intro;
          overlay.style.setProperty("--approach-intro", String(intro));
        }

        if (
          split !== lastSplit &&
          viewportWidth &&
          viewportHeight &&
          targetWidth &&
          targetHeight
        ) {
          lastSplit = split;
          const left = targetX * split;
          const top = targetY * split;
          const width = viewportWidth + (targetWidth - viewportWidth) * split;
          const height =
            viewportHeight + (targetHeight - viewportHeight) * split;
          const bottom = top + height;
          const scale = filmScale(viewportWidth, viewportHeight, width, height);
          overlay.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale.x}, ${scale.y})`;
          drawing.style.transform = `scale(${scale.imageX}, ${scale.imageY})`;
          const copy = clamp((split - 0.45) / 0.5);
          const shiftX = vertical
            ? 0
            : Math.max(0, left + width + 30 - copyLeft);
          const shiftY = vertical ? Math.max(0, bottom + 26 - copyTop) : 0;
          panel.style.setProperty(
            "--approach-cream",
            String(clamp(split * 2.5)),
          );
          copyBlock.style.opacity = String(copy);
          copyBlock.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
          if (stack) {
            const clearance = clamp((stackTop - bottom - 16) / 72);
            stack.style.opacity = String(
              Math.max(clearance * copy, clamp((split - 0.88) / 0.12)),
            );
          }
        }

        if (inner.inert !== !complete) inner.inert = !complete;
        root.toggleAttribute("data-settled", complete);
        panel.toggleAttribute(
          "data-scrolling-film",
          intro > 0.65 && sequence < 0.62,
        );
        if (complete !== isSettled) {
          isSettled = complete;
          setSettled(complete);
        }
      };

      measure();
      const trigger = ScrollTrigger.create({
        trigger: start,
        start: "top top",
        endTrigger: end,
        end: "top top",
        onRefresh: (self) => {
          measure();
          paint(self);
        },
        onUpdate: paint,
      });
      paint(trigger);

      const observer = new ResizeObserver(() => {
        measure();
        paint(trigger);
      });
      observer.observe(slot);
      observer.observe(overlay);

      return () => {
        disposed = true;
        preload.disconnect();
        observer.disconnect();
        cancelAnimationFrame(queuedDraw);
        panel.style.removeProperty("--approach-cream");
        copyBlock.style.removeProperty("opacity");
        copyBlock.style.removeProperty("transform");
        stack?.style.removeProperty("opacity");
        drawing.removeAttribute("data-frame");
        context?.clearRect(0, 0, drawing.width, drawing.height);
        inner.inert = false;
        root.removeAttribute("data-settled");
        panel.removeAttribute("data-scrolling-film");
        setSettled(false);
      };
    },
    {
      scope: section,
      dependencies: [motion, managedAnchor],
      revertOnUpdate: true,
    },
  );

  useEffect(() => {
    const player = video.current;
    const slot = media.current;
    if (!player || !slot) return;
    if (!motion || !settled) {
      player.pause();
      return;
    }

    let visible = false;
    const syncPlayback = () => {
      if (visible && !document.hidden && !manuallyPaused.current) {
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.15 },
    );
    observer.observe(slot);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      player.pause();
    };
  }, [motion, settled]);

  const toggleVideo = () => {
    const player = video.current;
    if (!player) return;
    manuallyPaused.current = !player.paused;
    if (player.paused) void player.play().catch(() => {});
    else player.pause();
  };

  return (
    <section
      ref={section}
      className="approach-section"
      data-motion={motion || undefined}
      data-managed={managedAnchor || undefined}
      aria-labelledby={anchor + "-title"}
    >
      <div className="approach-scene" ref={scene}>
        <div className="approach-inner" ref={content}>
          <div className="approach-media">
            <div className="approach-media-slot" ref={media}>
              <video
                ref={video}
                src="/approach/monitor.mp4"
                poster={frameURL(frameCount - 1)}
                preload="none"
                muted
                loop
                playsInline
                aria-hidden="true"
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            </div>
            <button
              className="approach-playback"
              type="button"
              onClick={toggleVideo}
            >
              <span data-playing={playing || undefined} aria-hidden="true" />
              {playing ? "Pausar vídeo" : "Reproduzir vídeo"}
            </button>
          </div>
          {children}
        </div>
        {motion && (
          <div
            className="approach-film-window"
            ref={filmWindow}
            aria-hidden="true"
          >
            <canvas ref={canvas} width={1280} height={720} />
            <div className="approach-film-tint" />
            <p className="approach-scroll-cue">Role para avançar</p>
          </div>
        )}
      </div>
      {!managedAnchor && (
        <div
          id={anchor}
          className="approach-destination"
          role="region"
          ref={destination}
          tabIndex={-1}
          aria-labelledby={anchor + "-title"}
        />
      )}
    </section>
  );
}
