"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { SiteSettings } from "@/lib/types";
import { anchorFromHref, clampScroll } from "@/lib/navigation";

gsap.registerPlugin(ScrollTrigger);
type MotionContext = {
  ready: boolean;
  reducedMotion: boolean;
  navigate: (href: string) => void;
  jumpTo: (top: number, smooth?: boolean) => void;
  lockScroll: () => () => void;
  isAvailable: (href: string) => boolean;
};
const Context = createContext<MotionContext>({
  ready: false,
  reducedMotion: true,
  navigate: () => {},
  jumpTo: () => {},
  lockScroll: () => () => {},
  isAvailable: () => false,
});
export const usePortfolioMotion = () => useContext(Context);

export function PortfolioMotion({
  children,
  settings,
  anchors,
  logoURL,
  portraitURL,
}: {
  children: React.ReactNode;
  settings: SiteSettings;
  anchors: string[];
  logoURL: string;
  portraitURL: string;
}) {
  const [ready, setReady] = useState(!settings.loading?.enabled);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [canContinue, setCanContinue] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pending, setPending] = useState(false);
  const loading = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const activeTimeline = useRef<gsap.core.Timeline | null>(null);
  const busy = useRef(false);
  const lenis = useRef<Lenis | null>(null);
  const scrollLocks = useRef(0);
  const restoreScroll = useRef<(() => void) | null>(null);
  const entered = useRef(false);
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAvailable = useCallback(
    (href: string) => {
      const id = anchorFromHref(href);
      return id === null ? !href.startsWith("#") : anchors.includes(id);
    },
    [anchors],
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setReducedMotion(query.matches || !settings.motion?.enabled);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [settings.motion?.enabled]);

  useEffect(() => {
    if (!ready || reducedMotion) return;
    const instance = new Lenis({ autoRaf: true, allowNestedScroll: true });
    lenis.current = instance;
    if (scrollLocks.current > 0) instance.stop();
    instance.on("scroll", ScrollTrigger.update);
    return () => {
      instance.destroy();
      lenis.current = null;
    };
  }, [ready, reducedMotion]);

  const jumpTo = useCallback((top: number, smooth = false) => {
    if (scrollLocks.current > 0) return;
    if (lenis.current) {
      lenis.current.resize();
      lenis.current.scrollTo(top, {
        immediate: !smooth,
        duration: smooth ? 0.65 : undefined,
      });
    } else {
      window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
    }
    ScrollTrigger.update();
  }, []);

  const lockScroll = useCallback(() => {
    const html = document.documentElement;
    if (scrollLocks.current++ === 0) {
      const overflow = html.style.overflow;
      const gutter = html.style.scrollbarGutter;
      html.style.scrollbarGutter = "stable";
      html.style.overflow = "hidden";
      lenis.current?.stop();
      restoreScroll.current = () => {
        html.style.overflow = overflow;
        html.style.scrollbarGutter = gutter;
        lenis.current?.start();
      };
    }
    let unlocked = false;
    return () => {
      if (unlocked) return;
      unlocked = true;
      if (--scrollLocks.current === 0) {
        restoreScroll.current?.();
        restoreScroll.current = null;
      }
    };
  }, []);

  const finishLoading = useCallback(() => {
    if (entered.current) return;
    entered.current = true;
    if (content.current) content.current.inert = false;
    if (reducedMotion || !loading.current) {
      setReady(true);
      return;
    }
    gsap.to(loading.current, {
      yPercent: -100,
      duration: 0.75,
      ease: "power3.inOut",
      onComplete: () => setReady(true),
    });
  }, [reducedMotion]);

  useEffect(() => {
    if (ready) return;
    let disposed = false;
    const startedAt = performance.now();
    if (content.current) content.current.inert = true;
    const timeout = setTimeout(() => !disposed && setCanContinue(true), 8000);
    let completed = 0;
    const complete = () => {
      completed++;
      if (!disposed) setProgress(Math.round((completed / 3) * 100));
    };
    const loadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
        if (img.complete) resolve();
      });
    const tasks = [
      document.fonts.ready,
      loadImage(portraitURL),
      loadImage(logoURL),
    ].map((task) => Promise.resolve(task).finally(complete));
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    Promise.allSettled(tasks).then(() => {
      if (disposed) return;
      const remaining = Math.max(
        0,
        (settings.loading?.minDuration ?? 0.6) * 1000 -
          (performance.now() - startedAt),
      );
      minimumTimer = setTimeout(() => !disposed && finishLoading(), remaining);
    });
    return () => {
      disposed = true;
      clearTimeout(timeout);
      clearTimeout(minimumTimer);
      if (content.current) content.current.inert = false;
      if (loading.current) gsap.killTweensOf(loading.current);
    };
  }, [
    ready,
    portraitURL,
    logoURL,
    settings.loading?.minDuration,
    finishLoading,
  ]);

  const navigate = useCallback(
    (href: string) => {
      const id = anchorFromHref(href);
      const target = id ? document.getElementById(id) : null;
      if (!target || busy.current) return;
      const goToTarget = () =>
        jumpTo(
          clampScroll(
            target.getBoundingClientRect().top + window.scrollY,
            document.documentElement.scrollHeight,
            window.innerHeight,
          ),
        );
      const arrived = () => {
        history.pushState(null, "", href);
        target.focus({ preventScroll: true });
        busy.current = false;
      };
      if (reducedMotion) {
        goToTarget();
        arrived();
        return;
      }
      busy.current = true;
      const duration = settings.motion?.navigationDuration ?? 0.5;
      const timeline = gsap.timeline({
        onComplete: arrived,
        onInterrupt: () => {
          busy.current = false;
          gsap.set(cover.current, { yPercent: 100 });
        },
      });
      activeTimeline.current = timeline;
      timeline
        .set(cover.current, { yPercent: 100, visibility: "visible" })
        .to(cover.current, { yPercent: 0, duration, ease: "power3.inOut" })
        .call(goToTarget)
        .to(cover.current, { yPercent: -100, duration, ease: "power3.inOut" })
        .set(cover.current, { visibility: "hidden" });
    },
    [jumpTo, reducedMotion, settings.motion?.navigationDuration],
  );

  useEffect(() => {
    const hash = window.location.hash;
    const id = anchorFromHref(hash);
    const target =
      ready && id && isAvailable(hash) ? document.getElementById(id) : null;
    if (target) jumpTo(target.getBoundingClientRect().top + window.scrollY);
    const pendingSection = () => {
      setPending(true);
      if (pendingTimer.current) clearTimeout(pendingTimer.current);
      pendingTimer.current = setTimeout(() => setPending(false), 3500);
    };
    window.addEventListener("portfolio:pending-section", pendingSection);
    return () => {
      window.removeEventListener("portfolio:pending-section", pendingSection);
      if (pendingTimer.current) clearTimeout(pendingTimer.current);
      activeTimeline.current?.kill();
    };
  }, [ready, isAvailable, jumpTo]);

  return (
    <Context.Provider
      value={{
        ready,
        reducedMotion,
        navigate,
        isAvailable,
        jumpTo,
        lockScroll,
      }}
    >
      <div ref={content}>{children}</div>
      {!ready && (
        <div
          className="site-loader"
          ref={loading}
          role="status"
          aria-live="polite"
          aria-label={settings.loading?.label ?? "Carregando"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoURL} width={72} height={60} alt="" />
          <p>{settings.loading?.label}</p>
          <div className="loader-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          {canContinue && (
            <button type="button" onClick={finishLoading}>
              {settings.loading?.continueLabel}
            </button>
          )}
        </div>
      )}
      <div ref={cover} className="navigation-cover" aria-hidden="true" />
      <p role="status" className={pending ? "validation-notice" : "sr-only"}>
        {pending
          ? "Esta seção será implementada após a validação da hero."
          : ""}
      </p>
    </Context.Provider>
  );
}
