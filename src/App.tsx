import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  ACTS,
  SCROLL_UNITS,
  TRANSITION,
  actIndexAt,
  goToAct,
  journey,
  localProgressAt,
  nav,
  scrollRangePx,
  worldFocusAt,
} from "@/lib/journey";
import { clamp } from "@/lib/math";
import type { PovId } from "@/lib/pov";
import {
  FinaleAct,
  FeaturesAct,
  HeroAct,
  PovAct,
  SunAct,
  WorldsAct,
} from "./components/Acts";
import {
  JourneyRail,
  Loader,
  MobileChapterBar,
  SiteNav,
  TopProgress,
} from "./components/Chrome";
import { Scene } from "./three/Scene";

export default function App() {
  const [activeAct, setActiveAct] = useState(0);
  const [activeWorld, setActiveWorld] = useState(0);
  const [povWorld, setPovWorld] = useState<PovId>("mars");
  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const appRef = useRef<HTMLDivElement>(null);

  const handleReady = useCallback(() => setReady(true), []);

  // Never let a missing WebGL context trap anyone behind the loader.
  useEffect(() => {
    let supported = false;
    try {
      const probe = document.createElement("canvas");
      supported = Boolean(
        probe.getContext("webgl2") ||
          probe.getContext("webgl") ||
          probe.getContext("experimental-webgl")
      );
    } catch {
      supported = false;
    }
    setWebgl(supported);
    if (!supported) setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setShowLoader(false), 1050);
    return () => window.clearTimeout(timer);
  }, [ready]);

  // Backup: if the first rendered frames take too long, lift the curtain anyway.
  useEffect(() => {
    const guard = window.setTimeout(() => setReady(true), 9000);
    return () => window.clearTimeout(guard);
  }, []);

  useEffect(() => {
    const rootEl = appRef.current;
    if (!rootEl) return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    journey.px = 0;
    journey.py = 0;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
      gestureOrientation: "vertical",
    });
    nav.lenis = lenis;

    const pointerTarget = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onViewport = () => {
      rootEl.style.setProperty("--vh", `${window.innerHeight / 100}px`);
    };
    onViewport();
    window.addEventListener("resize", onViewport, { passive: true });
    window.addEventListener("orientationchange", onViewport, { passive: true });
    // iOS Safari fires visualViewport resize as the URL bar shows/hides —
    // tracking it keeps the 100vh acts from jumping.
    window.visualViewport?.addEventListener("resize", onViewport, {
      passive: true,
    });

    let activeIndex = actIndexAt(journey.t);
    let activeWorldIndex = activeWorld;
    let last = performance.now();
    let raf = 0;

    const sync = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const range = scrollRangePx();
      const scrolled = window.scrollY || window.pageYOffset || 0;
      const t = clamp(scrolled / range);

      journey.t = t;
      journey.range = range;

      const index = actIndexAt(t);
      const local = localProgressAt(t, index);
      journey.actIndex = index;
      journey.local = local;

      const pointerK = 1 - Math.exp(-4.5 * dt);
      journey.px += (pointerTarget.x - journey.px) * pointerK;
      journey.py += (pointerTarget.y - journey.py) * pointerK;

      rootEl.style.setProperty("--scroll-t", t.toFixed(4));
      const warp =
        index > 0 && local < TRANSITION
          ? Math.pow(Math.sin(Math.PI * (local / TRANSITION)), 1.25) * 0.72
          : 0;
      rootEl.style.setProperty("--warp", warp.toFixed(3));

      if (index !== activeIndex) {
        activeIndex = index;
        setActiveAct(index);
      }

      if (index === 2) {
        const nextWorld = worldFocusAt(local).active;
        if (nextWorld !== activeWorldIndex) {
          activeWorldIndex = nextWorld;
          setActiveWorld(nextWorld);
        }
      }

      raf = window.requestAnimationFrame(loop);
    };

    const loop = (now: number) => {
      lenis.raf(now);
      sync(now);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onViewport);
      lenis.destroy();
      if (nav.lenis === lenis) nav.lenis = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToPovWorld = useCallback((id: PovId) => {
    setPovWorld(id);
    goToAct("pov", 0.22);
  }, []);

  const beginJourney = useCallback(() => goToAct("sun", 0.17), []);
  const skipToWorlds = useCallback(() => goToAct("worlds", 0.04), []);

  return (
    <div
      ref={appRef}
      className="app"
      data-act={ACTS[activeAct].id}
      data-pov={povWorld}
    >
      <div className="backdrop" aria-hidden="true">
        <div className="bd-base" />
        <div className="bd-layer bd-hero" />
        <div className="bd-layer bd-sun" />
        <div className="bd-layer bd-worlds" />
        <div className="bd-layer bd-features" />
        <div className="bd-layer bd-finale" />
        <div className="bd-layer sky-pov sky-pov--moon" />
        <div className="bd-layer sky-pov sky-pov--mars" />
        <div className="bd-layer sky-pov sky-pov--titan" />
        <div className="bd-layer sky-pov sky-pov--europa" />
      </div>

      <div className="canvas-layer" aria-hidden="true">
        {webgl && <Scene povId={povWorld} onReady={handleReady} />}
      </div>

      <div className="cinema-shade" aria-hidden="true" />
      <div className="warp-flash" aria-hidden="true" />

      <TopProgress />
      <SiteNav activeAct={activeAct} />
      <JourneyRail activeAct={activeAct} />

      <div className="acts">
        <HeroAct
          active={activeAct === 0}
          onBegin={beginJourney}
          onSkip={skipToWorlds}
        />
        <SunAct active={activeAct === 1} />
        <WorldsAct active={activeAct === 2} activeWorld={activeWorld} />
        <PovAct
          active={activeAct === 3}
          povId={povWorld}
          onSelect={setPovWorld}
        />
        <FeaturesAct active={activeAct === 4} onGoPov={goToPovWorld} />
        <FinaleAct active={activeAct === 5} />
      </div>

      <div
        className="scroll-driver"
        aria-hidden="true"
        style={{ height: `calc(var(--vh, 1vh) * ${SCROLL_UNITS + 100})` }}
      />

      <Loader hidden={ready} mounted={showLoader} />
    </div>
  );
}
