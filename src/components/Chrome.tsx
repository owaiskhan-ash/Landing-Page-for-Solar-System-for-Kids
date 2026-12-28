import { ACTS, goToAct, goToT, type ActId } from "@/lib/journey";
import { ArrowUpRight } from "./Icons";

const NAV_LINKS: { id: ActId; label: string }[] = [
  { id: "sun", label: "The Sun" },
  { id: "worlds", label: "Worlds" },
  { id: "pov", label: "Surface POV" },
  { id: "features", label: "Why SOL" },
];

export function TopProgress() {
  return (
    <div className="top-progress" aria-hidden="true">
      <span />
    </div>
  );
}

export function SiteNav({ activeAct }: { activeAct: number }) {
  const current = ACTS[activeAct]?.id;
  const onWorlds = activeAct === 2;
  return (
    <header className={`site-nav ${onWorlds ? "is-on-worlds" : ""}`}>
      <button
        type="button"
        className="brand"
        onClick={() => goToT(0)}
        aria-label="SOL — back to the beginning"
      >
        <span className="brand-glyph" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="5.2" fill="currentColor" />
            <ellipse
              cx="16"
              cy="16"
              rx="13"
              ry="5"
              stroke="currentColor"
              strokeOpacity="0.5"
              strokeWidth="1.1"
              transform="rotate(-24 16 16)"
            />
            <circle cx="26.7" cy="10.5" r="1.9" fill="#ffb15c" />
          </svg>
        </span>
        <span className="brand-words">
          <span className="brand-name">SOL</span>
          <span className="brand-sub">Solar System for Kids</span>
        </span>
      </button>

      <nav className="nav-links" aria-label="Primary">
        {NAV_LINKS.map((link) => (
          <button
            key={link.id}
            type="button"
            className={`nav-link ${current === link.id ? "is-active" : ""}`}
            onClick={() => goToAct(link.id)}
            aria-current={current === link.id ? "true" : undefined}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="nav-right">
        <span className="nav-status">
          <i aria-hidden="true" />
          NASA OPEN DATA · 28 OBJECTS
        </span>
        <button
          type="button"
          className="btn btn--cream btn--sm"
          onClick={() => goToAct("finale", 0.16)}
        >
          Get early access
          <ArrowUpRight size={13} />
        </button>
      </div>
    </header>
  );
}

export function JourneyRail({ activeAct }: { activeAct: number }) {
  return (
    <nav className="journey-rail" aria-label="Chapters">
      <span className="rail-caption" aria-hidden="true">
        Chapter
      </span>
      {ACTS.map((act, index) => (
        <button
          key={act.id}
          type="button"
          className={`rail-item ${index === activeAct ? "is-active" : ""}`}
          onClick={() => goToAct(act.id)}
          aria-current={index === activeAct ? "step" : undefined}
          aria-label={`Chapter ${index + 1}: ${act.label}`}
        >
          <span className="rail-num">0{index + 1}</span>
          <span className="rail-line" aria-hidden="true" />
          <span className="rail-label">{act.short}</span>
        </button>
      ))}
    </nav>
  );
}

export function Loader({
  hidden,
  mounted,
}: {
  hidden: boolean;
  mounted: boolean;
}) {
  if (!mounted) return null;
  return (
    <div
      className={`loader ${hidden ? "is-hidden" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading the solar system"
    >
      <div className="loader-inner">
        <div className="loader-orbit" aria-hidden="true">
          <svg viewBox="0 0 220 220" fill="none">
            <circle className="loader-ring loader-ring--a" cx="110" cy="110" r="96" />
            <circle className="loader-ring loader-ring--b" cx="110" cy="110" r="66" />
            <circle className="loader-ring loader-ring--c" cx="110" cy="110" r="38" />
            <circle cx="110" cy="110" r="17" className="loader-sun" />
            <g className="loader-planet loader-planet--a">
              <circle cx="110" cy="14" r="4.2" className="loader-dot" />
            </g>
            <g className="loader-planet loader-planet--b">
              <circle cx="110" cy="44" r="3.1" className="loader-dot loader-dot--blue" />
            </g>
            <g className="loader-planet loader-planet--c">
              <circle cx="110" cy="72" r="2.4" className="loader-dot loader-dot--cream" />
            </g>
          </svg>
        </div>
        <div className="loader-brand">SOL</div>
        <div className="loader-title">Calibrating the solar system</div>
        <div className="loader-bar" aria-hidden="true">
          <i />
        </div>
        <div className="loader-micro">
          NASA open data · 28 objects · 23 walkable worlds
        </div>
      </div>
    </div>
  );
}

