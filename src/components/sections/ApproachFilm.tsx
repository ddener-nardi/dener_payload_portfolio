"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
      let measureFrame = 0;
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
        viewportHeight = window.innerHeight;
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
        let index = requested;
        for (let distance = 0; distance < frameCount; distance++) {
          const previous = requested - distance;
          const next = requested + distance;
          if (available[previous] || available[next]) {
            index = available[previous] ? previous : next;
            break;
          }
        }
        if (!available[index] || index === drawn) return;
        context.drawImage(frames[index], 0, 0, drawing.width, drawing.height);
        drawn = index;
        drawing.dataset.frame = String(index + 1);
      };

      const preload = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          preload.disconnect();
          [
            0,
            frameCount - 1,
            ...Array.from({ length: frameCount - 2 }, (_, index) => index + 1),
          ].forEach((index) => {
            const frame = new window.Image();
            frames[index] = frame;
            frame.onload = () => {
              available[index] = true;
              draw();
            };
            frame.src = frameURL(index);
          });
        },
        { rootMargin: "135% 0px" },
      );
      preload.observe(root);

      const paint = ({ progress }: ScrollTrigger) => {
        const intro = clamp(progress / 0.16);
        const sequence = clamp((progress - 0.07) / 0.66);
        const split = easeReveal(clamp((progress - 0.73) / 0.27));
        const copy = clamp((split - 0.54) / 0.33);
        const complete = progress >= 0.999;
        const left = targetX * split;
        const top = targetY * split;
        const width = viewportWidth + (targetWidth - viewportWidth) * split;
        const height = viewportHeight + (targetHeight - viewportHeight) * split;
        const bottom = top + height;
        const shiftX = vertical ? 0 : Math.max(0, left + width + 30 - copyLeft);
        const shiftY = vertical ? Math.max(0, bottom + 26 - copyTop) : 0;
        const stackOpacity = clamp((stackTop - bottom - 16) / 72) * copy;

        requested = Math.round(sequence * (frameCount - 1));
        draw();
        panel.style.setProperty("--approach-intro", String(intro));
        panel.style.setProperty("--approach-blur", (1 - intro) * 38 + "px");
        panel.style.setProperty("--approach-cream", String(clamp(split * 2.5)));
        panel.style.setProperty("--approach-copy", String(copy));
        panel.style.setProperty("--approach-copy-x", shiftX + "px");
        panel.style.setProperty("--approach-copy-y", shiftY + "px");
        panel.style.setProperty(
          "--approach-stack",
          String(Math.max(stackOpacity, complete ? 1 : 0)),
        );
        overlay.style.left = left + "px";
        overlay.style.top = top + "px";
        overlay.style.width = width + "px";
        overlay.style.height = height + "px";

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
        cancelAnimationFrame(measureFrame);
        measureFrame = requestAnimationFrame(() => trigger.refresh());
      });
      observer.observe(slot);

      return () => {
        preload.disconnect();
        observer.disconnect();
        cancelAnimationFrame(measureFrame);
        frames.forEach((frame) => {
          frame.onload = null;
        });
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
          ref={destination}
          tabIndex={-1}
          aria-labelledby={anchor + "-title"}
        />
      )}
    </section>
  );
}
