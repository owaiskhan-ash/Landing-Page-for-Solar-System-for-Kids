import { ACTS, goToAct, goToT, type ActId } from "@/lib/journey";
import { ArrowUpRight } from "./Icons";
import { SolLogo } from "./Logo";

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
        aria-label="SOL, back to the beginning"
      >
        <SolLogo className="brand-logo" decorative />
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
          NASA OPEN DATA · 43 OBJECTS
        </span>
        <a className="btn btn--cream btn--sm" href="https://sol.justsimpleapps.online/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          Open app
          <ArrowUpRight size={13} />
        </a>
      </div>
    </header>
  );
}

/** Short labels for the mobile chapter bar (ACTS short labels are too long). */
const MOBILE_CHAPTER_LABELS = ["Launch", "Sun", "Worlds", "POV", "Why SOL", "Blast off"];

/**
 * Mobile-only bottom chapter bar (≤820px, see landing.css).
 * The top nav links and the side journey rail are hidden on phones, so this
 * bar is the only way to jump between chapters — and it doubles as a
 * progress indicator for the 6-act journey. Thumb-reachable, 44px targets.
 */
export function MobileChapterBar({ activeAct }: { activeAct: number }) {
  return (
    <nav className="chapter-bar" aria-label="Chapters">
      {ACTS.map((act, index) => (
        <button
          key={act.id}
          type="button"
          className={`chapter-item ${index === activeAct ? "is-active" : ""}`}
          onClick={() => goToAct(act.id)}
          aria-current={index === activeAct ? "step" : undefined}
          aria-label={`Chapter ${index + 1}: ${act.label}`}
        >
          <span className="chapter-num">0{index + 1}</span>
          <span className="chapter-label">
            {MOBILE_CHAPTER_LABELS[index] ?? act.short}
          </span>
          <span className="chapter-dot" aria-hidden="true" />
        </button>
      ))}
    </nav>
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
        <div className="loader-stage">
          <svg className="loader-halo" viewBox="0 0 220 220" fill="none" aria-hidden="true">
            <circle className="loader-ring loader-ring--a" cx="110" cy="110" r="96" />
            <circle className="loader-ring loader-ring--b" cx="110" cy="110" r="66" />
            <circle className="loader-ring loader-ring--c" cx="110" cy="110" r="38" />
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
          <SolLogo className="loader-word" decorative />
        </div>
        <div className="loader-title">Calibrating the solar system</div>
        <div className="loader-bar" aria-hidden="true">
          <i />
        </div>
        <div className="loader-micro">
          NASA open data · 43 objects · 23 walkable worlds
        </div>
      </div>
    </div>
  );
}

