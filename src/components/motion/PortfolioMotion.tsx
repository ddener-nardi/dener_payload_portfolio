"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { SiteSettings } from "@/lib/types";
import { anchorFromHref, clampScroll } from "@/lib/navigation";

gsap.registerPlugin(ScrollTrigger);
type MotionContext = {
  ready: boolean;
  reducedMotion: boolean;
  navigate: (href: string, label?: string) => void;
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
  initialCover = true,
}: {
  children: React.ReactNode;
  settings: SiteSettings;
  anchors: string[];
  logoURL: string;
  initialCover?: boolean;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(!settings.loading?.enabled);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [canContinue, setCanContinue] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pending, setPending] = useState(false);
  const loading = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const coverLabel = useRef<HTMLSpanElement>(null);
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
    const instance = new Lenis({ allowNestedScroll: true, lerp: 0.14 });
    const updateScroll = () => instance.raf(performance.now());
    lenis.current = instance;
    if (scrollLocks.current > 0) instance.stop();
    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(updateScroll, false, true);
    return () => {
      gsap.ticker.remove(updateScroll);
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
      duration: 0.45,
      ease: "power3.inOut",
      onComplete: () => setReady(true),
    });
  }, [reducedMotion]);

  useEffect(() => {
    if (ready) return;
    let disposed = false;
    const startedAt = performance.now();
    if (content.current && initialCover) content.current.inert = true;
    const timeout = setTimeout(() => {
      if (!disposed) setCanContinue(true);
    }, 2500);
    let completed = 0;
    const complete = () => {
      completed++;
      if (!disposed) setProgress(Math.round((completed / 2) * 100));
    };
    // Wait for the responsive image already selected by Next Image. Creating
    // a second Image with the CMS URL downloads the full PNG unnecessarily.
    const portrait = content.current?.querySelector<HTMLImageElement>(
      "[data-hero-portrait]",
    );
    const waitForPortrait =
      portrait?.decode().catch(() => {}) ?? Promise.resolve();
    const tasks = [document.fonts.ready, waitForPortrait].map((task) =>
      Promise.resolve(task).finally(complete),
    );
    const maximumTimer = setTimeout(
      () => !disposed && finishLoading(),
      Math.max(3000, (settings.loading?.minDuration ?? 0.6) * 1000),
    );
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
      clearTimeout(maximumTimer);
      clearTimeout(minimumTimer);
      if (content.current) content.current.inert = false;
      if (loading.current) gsap.killTweensOf(loading.current);
      entered.current = false;
    };
  }, [ready, settings.loading?.minDuration, finishLoading, initialCover]);

  const navigate = useCallback(
    (href: string, label?: string) => {
      const id = anchorFromHref(href);
      const target = id ? document.getElementById(id) : null;
      const isBlog = href === "/blog";
      if ((!target && !isBlog) || busy.current) return;

      const goToTarget = () => {
        if (isBlog) {
          router.push(href);
        } else if (target) {
          jumpTo(
            clampScroll(
              target.getBoundingClientRect().top + window.scrollY,
              document.documentElement.scrollHeight,
              window.innerHeight,
            ),
          );
        }
      };
      const arrived = () => {
        if (target) {
          if (window.location.hash !== href) history.pushState(null, "", href);
          target.focus({ preventScroll: true });
        }
        busy.current = false;
        activeTimeline.current = null;
      };

      const curtain = cover.current;
      const heading = coverLabel.current;
      if (reducedMotion || !curtain || !heading) {
        goToTarget();
        arrived();
        return;
      }

      const sectionName = settings.navigation?.find(
        (item) => item.target.replace(/^#/, "") === id,
      )?.label;
      heading.textContent =
        label ||
        sectionName ||
        target?.querySelector("h1, h2")?.textContent?.trim() ||
        id ||
        "Blog";
      busy.current = true;
      const duration = Math.max(
        0.22,
        settings.motion?.navigationDuration ?? 0.5,
      );
      const timeline = gsap.timeline({
        onComplete: () => {
          delete curtain.dataset.active;
          arrived();
        },
        onInterrupt: () => {
          busy.current = false;
          delete curtain.dataset.active;
          gsap.set(curtain, { yPercent: 100, autoAlpha: 0 });
        },
      });
      curtain.dataset.active = "true";
      activeTimeline.current = timeline;
      timeline
        .set(curtain, { y: 0, yPercent: 100, autoAlpha: 1 })
        .set(heading, { yPercent: 110 })
        .to(curtain, { yPercent: 0, duration, ease: "power3.inOut" })
        .to(
          heading,
          { yPercent: 0, duration: 0.36, ease: "power3.out" },
          duration * 0.55,
        )
        .call(goToTarget, [], Math.max(duration, duration * 0.55 + 0.3))
        .to(
          curtain,
          {
            yPercent: -100,
            duration,
            ease: "power3.inOut",
          },
          ">+=0.06",
        )
        .set(curtain, { autoAlpha: 0 });
    },
    [
      jumpTo,
      reducedMotion,
      router,
      settings.motion?.navigationDuration,
      settings.navigation,
    ],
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
          className={
            initialCover ? "site-loader" : "site-loader site-loader--progress"
          }
          ref={loading}
          role="status"
          aria-live="polite"
          aria-label={settings.loading?.label ?? "Carregando"}
        >
          {initialCover && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoURL} width={72} height={60} alt="" />
              <p>{settings.loading?.label}</p>
            </>
          )}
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
      <div ref={cover} className="navigation-cover" aria-hidden="true">
        <div className="navigation-cover-mask">
          <span ref={coverLabel} />
        </div>
      </div>
      <p role="status" className={pending ? "validation-notice" : "sr-only"}>
        {pending
          ? "Esta seção será implementada após a validação da hero."
          : ""}
      </p>
    </Context.Provider>
  );
}
