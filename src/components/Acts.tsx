import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { goToAct, goToT, goToWorld } from "@/lib/journey";
import { POV_BY_ID, POV_WORLDS, type PovId } from "@/lib/pov";
import { SEARCH_OBJECTS, WORLDS, type SearchObject } from "@/lib/worlds";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  MouseIcon,
  SearchIcon,
} from "./Icons";

const accentStyle = (color: string) => ({ "--accent": color }) as CSSProperties;
const delayStyle = (seconds: number) =>
  ({ "--delay": `${seconds}s` }) as CSSProperties;

const worldTarget = (index: number) => () => goToWorld(index);

/** True on touch-first devices (phones/tablets) — used for copy + focus hints. */
const isCoarsePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches;

/* ===================================================================== hero */

export function HeroAct({
  active,
  onBegin,
  onSkip,
}: {
  active: boolean;
  onBegin: () => void;
  onSkip: () => void;
}) {
  return (
    <section
      id="hero"
      className="act act--hero"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="hero-title"
    >
      <div className="hero-copy">
        <div className="eyebrow fade-up" style={delayStyle(0.05)}>
          <span className="eyebrow-dot" aria-hidden="true" />
          Interactive 3D solar system
          <span className="sep" aria-hidden="true">
            /
          </span>
          for curious kids
        </div>

        <h1 id="hero-title" className="hero-title">
          <span className="line-mask">
            <span className="line fade-line" style={delayStyle(0.14)}>
              Small steps.
            </span>
          </span>
          <span className="line-mask line-mask--serif">
            <span className="line line--serif fade-line" style={delayStyle(0.24)}>
              Giant leaps.
            </span>
          </span>
        </h1>

        <p className="hero-lede fade-up" style={delayStyle(0.36)}>
          An immersive 3D solar system that turns “what’s out there?” into a
          universe kids can touch. Fly past Saturn, stand on the Moon and follow
          real spacecraft — right from a phone or browser.
        </p>

        <div className="hero-actions fade-up" style={delayStyle(0.46)}>
          <button type="button" className="btn btn--cream" onClick={onBegin}>
            Begin the journey
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn btn--text" onClick={onSkip}>
            Or skip to the worlds
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="hero-meta fade-up" style={delayStyle(0.56)}>
          <span>Ages 6+</span>
          <i aria-hidden="true" />
          <span>No ads</span>
          <i aria-hidden="true" />
          <span>No account needed</span>
        </div>
      </div>

      <div className="hero-focus fade-up" style={delayStyle(0.72)} aria-hidden="true">
        <span className="focus-rule" />
        <span className="focus-kicker">Focus 01</span>
        <span className="focus-name">Earth</span>
        <span className="focus-data">1.00 AU · 23.4° axial tilt · home</span>
      </div>

      <div className="hero-scroll" aria-hidden="true">
        <span>{isCoarsePointer() ? "Swipe up to explore" : "Scroll to explore"}</span>
        <span className="scroll-track">
          <i />
        </span>
      </div>

      <div className="hero-foot fade-up" style={delayStyle(0.66)}>
        <dl className="hero-stats">
          <div>
            <dd>28</dd>
            <dt>Objects to explore</dt>
          </div>
          <div>
            <dd>23</dd>
            <dt>Walkable worlds</dt>
          </div>
          <div>
            <dd>4</dd>
            <dt>Live spacecraft</dt>
          </div>
        </dl>
        <p className="hero-foot-note">
          Handcrafted for wandering.
          <br />
          Engineered for “whoa”.
        </p>
      </div>
    </section>
  );
}

/* ====================================================================== sun */

const SUN_FACTS = [
  "The Sun is so big that about 1.3 million Earths could fit inside it.",
  "It has been shining for 4.6 billion years — and has roughly 5 billion more to go.",
  "Sunlight takes 8 minutes and 20 seconds to travel from the Sun to Earth.",
];

export function SunAct({ active }: { active: boolean }) {
  const [factIndex, setFactIndex] = useState(0);

  return (
    <section
      className="act act--sun"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="sun-title"
    >
      <div className="sun-copy">
        <div className="eyebrow fade-up">
          <span className="eyebrow-index">02</span>
          Our neighbourhood star
        </div>

        <h2 id="sun-title" className="h2 fade-up" style={delayStyle(0.08)}>
          <span className="h2-line">The Sun keeps</span>
          <span className="h2-line h2-serif">
            <em>the lights on.</em>
          </span>
        </h2>

        <p className="lede fade-up" style={delayStyle(0.18)}>
          Every world in our solar system — including the one you’re standing on
          — is riding an orbit around this ordinary, extraordinary star.
        </p>

        <dl className="sun-stats fade-up" style={delayStyle(0.28)}>
          <div>
            <dt>Surface</dt>
            <dd>
              5,500<span>°C</span>
            </dd>
          </div>
          <div>
            <dt>Width</dt>
            <dd>
              109<span>× Earth</span>
            </dd>
          </div>
          <div>
            <dt>Age</dt>
            <dd>
              4.6<span>billion yrs</span>
            </dd>
          </div>
          <div>
            <dt>System mass</dt>
            <dd>
              99.8<span>%</span>
            </dd>
          </div>
        </dl>

        <div className="fact-card fade-up" style={delayStyle(0.4)}>
          <div className="fact-head">
            <span>
              <i className="live-dot" aria-hidden="true" />
              SOL-101
            </span>
            <span>
              Did you know · {String(factIndex + 1).padStart(2, "0")}/03
            </span>
          </div>
          <p key={factIndex} className="fact-text">
            {SUN_FACTS[factIndex]}
          </p>
          <div className="fact-controls">
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous fact"
              onClick={() =>
                setFactIndex((factIndex + SUN_FACTS.length - 1) % SUN_FACTS.length)
              }
            >
              <ChevronLeft size={13} />
            </button>
            <span className="fact-dots" aria-hidden="true">
              {SUN_FACTS.map((_, i) => (
                <i key={i} className={i === factIndex ? "is-on" : ""} />
              ))}
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next fact"
              onClick={() => setFactIndex((factIndex + 1) % SUN_FACTS.length)}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="sun-readout fade-up" style={delayStyle(0.52)} aria-hidden="true">
        <span className="readout-head">
          <i className="live-dot" />
          Live telemetry
        </span>
        <span>
          Corona <b>1,000,000°C</b>
        </span>
        <span>
          Rotation <b>27 Earth days</b>
        </span>
      </div>

      <div className="scroll-hint fade-up" style={delayStyle(0.6)} aria-hidden="true">
        <span>{isCoarsePointer() ? "Keep swiping" : "Keep scrolling"}</span>
        <i />
      </div>
    </section>
  );
}

/* =================================================================== worlds */

export function WorldsAct({
  active,
  activeWorld,
}: {
  active: boolean;
  activeWorld: number;
}) {
  const planet = WORLDS[activeWorld];
  const goPrevWorld = () => goToWorld((activeWorld + WORLDS.length - 1) % WORLDS.length);
  const goNextWorld = () => goToWorld((activeWorld + 1) % WORLDS.length);

  // Horizontal swipe on the card moves between worlds (touch-first).
  const swipeStartX = useRef<number | null>(null);
  const onCardTouchStart = (event: React.TouchEvent) => {
    swipeStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onCardTouchEnd = (event: React.TouchEvent) => {
    const startX = swipeStartX.current;
    swipeStartX.current = null;
    if (startX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? startX;
    const dx = endX - startX;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) goNextWorld();
    else goPrevWorld();
  };

  return (
    <section
      className="act act--worlds"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="worlds-title"
      style={accentStyle(planet.accent)}
    >
      <div className="worlds-rail">
        <div className="eyebrow fade-up">
          <span className="eyebrow-index">03</span>
          The grand tour
        </div>

        <h2 id="worlds-title" className="h2 fade-up" style={delayStyle(0.08)}>
          <span className="h2-line">Eight worlds.</span>
          <span className="h2-line h2-serif">
            <em>One scroll.</em>
          </span>
        </h2>

        <p className="lede worlds-lede fade-up" style={delayStyle(0.16)}>
          From sun-scorched Mercury to windswept Neptune — get close enough to
          count the storms.
        </p>

        <ul className="world-list fade-up" style={delayStyle(0.24)} aria-label="Planets">
          {WORLDS.map((world, index) => (
            <li key={world.id}>
              <button
                type="button"
                className={`world-item ${index === activeWorld ? "is-active" : ""}`}
                onClick={worldTarget(index)}
                aria-current={index === activeWorld ? "true" : undefined}
              >
                <span className="world-item-num">0{index + 1}</span>
                <span className="world-item-name">{world.name}</span>
                <span className="world-item-au">{world.au} AU</span>
                <span
                  className="world-item-dot"
                  style={{ background: world.accent }}
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>

        <article
          key={planet.id}
          className="world-card"
          aria-live="polite"
          onTouchStart={onCardTouchStart}
          onTouchEnd={onCardTouchEnd}
        >
          <div className="world-card-top">
            <span className="world-card-index">0{activeWorld + 1}</span>
            <span className="world-tag">{planet.tag}</span>
            <span className="world-card-of">/ 08</span>
          </div>
          <h3 className="world-name">{planet.name}</h3>
          <p className="world-blurb">{planet.blurb}</p>
          <dl className="world-stats">
            {planet.stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="world-chips" aria-label="Jump to a world">
            {WORLDS.map((world, index) => (
              <button
                key={world.id}
                type="button"
                className={`world-chip ${index === activeWorld ? "is-active" : ""}`}
                onClick={worldTarget(index)}
                aria-label={`Jump to ${world.name}`}
              >
                {world.name}
              </button>
            ))}
          </div>
          <div className="world-nav">
            <button
              type="button"
              className="world-nav-btn"
              onClick={goPrevWorld}
              aria-label={`Previous world: ${WORLDS[(activeWorld + WORLDS.length - 1) % WORLDS.length].name}`}
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>
            <span className="world-nav-count" aria-hidden="true">
              0{activeWorld + 1} / 08
            </span>
            <button
              type="button"
              className="world-nav-btn"
              onClick={goNextWorld}
              aria-label={`Next world: ${WORLDS[(activeWorld + 1) % WORLDS.length].name}`}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </article>
      </div>

      <div className="worlds-hud" aria-hidden="true">
        <span className="worlds-hud-label">Now passing</span>
        <span className="worlds-hud-count">
          0{activeWorld + 1} <i>/ 08</i>
        </span>
        <span className="worlds-hud-track">
          <i
            style={{
              width: `${((activeWorld + 1) / WORLDS.length) * 100}%`,
              background: planet.accent,
            }}
          />
        </span>
      </div>

      <div className="worlds-hint fade-up" style={delayStyle(0.5)} aria-hidden="true">
        <MouseIcon size={14} />
        Move your cursor — the camera follows
      </div>

      <div className="worlds-ghost" aria-hidden="true">
        0{activeWorld + 1}
      </div>
    </section>
  );
}

/* ====================================================================== pov */

export function PovAct({
  active,
  povId,
  onSelect,
}: {
  active: boolean;
  povId: PovId;
  onSelect: (id: PovId) => void;
}) {
  const world = POV_BY_ID[povId];

  return (
    <section
      className="act act--pov"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="pov-title"
      style={accentStyle(world.accent)}
    >
      <div className="pov-scrim" aria-hidden="true" />

      <div className="pov-topline">
        <div className="eyebrow fade-up">
          <span className="eyebrow-index">04</span>
          Surface POV · 23 walkable worlds
        </div>
        <div className="pov-eva fade-up" style={delayStyle(0.1)} aria-hidden="true">
          <span>
            <i className="live-dot" />
            EVA-04
          </span>
          <span>LOCAL 16:42</span>
          <span className="pov-eva-hide">SUIT 100%</span>
        </div>
      </div>

      <div className="pov-copy">
        <h2 id="pov-title" className="h2 fade-up" style={delayStyle(0.08)}>
          <span className="h2-line">Open the hatch.</span>
          <span className="h2-line h2-serif">
            <em>Step onto</em>
          </span>
          <span className="h2-line h2-serif">
            <em>another world.</em>
          </span>
        </h2>

        <p className="lede fade-up" style={delayStyle(0.18)}>
          Walk the ridges of Mars, drift through Titan’s orange haze, or watch
          Jupiter rise from Europa’s ice. Every landing is a first-person view,
          built from real planetary science.
        </p>

        <p key={world.id} className="pov-line fade-up" style={delayStyle(0.26)}>
          <span aria-hidden="true">✦</span>
          {world.line}
        </p>
      </div>

      <div
        className="pov-tabs fade-up"
        style={delayStyle(0.3)}
        role="group"
        aria-label="Choose a world to stand on"
      >
        {POV_WORLDS.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            className={`pov-tab ${candidate.id === povId ? "is-active" : ""}`}
            onClick={() => onSelect(candidate.id)}
            aria-pressed={candidate.id === povId}
            style={{ "--tab": candidate.accent } as CSSProperties}
          >
            <span className="pov-tab-dot" aria-hidden="true" />
            {candidate.tab}
          </button>
        ))}
      </div>

      <div className="pov-hud fade-up" style={delayStyle(0.38)}>
        <div className="pov-hud-cell pov-hud-cell--world">
          <span className="hud-label">World</span>
          <strong>{world.name}</strong>
        </div>
        <div className="pov-hud-cell">
          <span className="hud-label">Temperature</span>
          <strong>{world.temp}</strong>
        </div>
        <div className="pov-hud-cell">
          <span className="hud-label">Gravity</span>
          <strong>{world.gravity}</strong>
        </div>
        <div className="pov-hud-cell">
          <span className="hud-label">Day length</span>
          <strong>{world.sol}</strong>
        </div>
        <div className="pov-compass" aria-hidden="true">
          <span>W</span>
          <span>NW</span>
          <i>N</i>
          <span>NE</span>
          <span>E</span>
          <b />
        </div>
      </div>

      <div className="pov-reticle" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </section>
  );
}

/* ================================================================= features */

const SCALE_LABELS: { max: number; label: string; sub: string }[] = [
  { max: 20, label: "Sightseeing", sub: "Planets are larger than life. Distances are squeezed." },
  { max: 55, label: "Gallery view", sub: "Planets are a little larger than life. The gaps open up." },
  { max: 85, label: "Nearly real", sub: "The gaps between worlds feel truly enormous." },
  { max: 101, label: "True to scale", sub: "1000 units = 1 AU. Space is mostly space." },
];

export function FeaturesAct({
  active,
  onGoPov,
}: {
  active: boolean;
  onGoPov: (id: PovId) => void;
}) {
  const [scale, setScale] = useState(32);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      const isSlash = event.key === "/" && !typing;
      const isCommandK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isSlash || isCommandK) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  const q = query.trim().toLowerCase();
  const suggestions = SEARCH_OBJECTS.filter((obj) =>
    ["saturn", "jwst", "europa"].includes(obj.label.toLowerCase())
  );
  const results = (q
    ? SEARCH_OBJECTS.filter(
        (obj) =>
          obj.label.toLowerCase().includes(q) || obj.kind.includes(q)
      )
    : suggestions
  ).slice(0, 5);

  const goToObject = (obj: SearchObject) => {
    const target = obj.target;
    if (target.type === "world") goToWorld(target.index);
    else if (target.type === "act")
      goToAct(target.id, target.id === "sun" ? 0.16 : 0.18);
    else onGoPov(target.id);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (results[0]) goToObject(results[0]);
  };

  const scaleInfo =
    SCALE_LABELS.find((entry) => scale < entry.max) ??
    SCALE_LABELS[SCALE_LABELS.length - 1];

  const cardDelay = (seconds: number) => delayStyle(seconds);

  return (
    <section
      className="act act--features"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="features-title"
    >
      <div className="features-head">
        <div className="eyebrow fade-up">
          <span className="eyebrow-index">05</span>
          Built for wonder
        </div>
        <h2 id="features-title" className="h2 fade-up" style={delayStyle(0.08)}>
          <span className="h2-line">Room to wander.</span>
          <span className="h2-line h2-serif">
            <em>Tools to wonder.</em>
          </span>
        </h2>
      </div>

      <div className="features-grid">
        <article
          className="feature-card feature-card--wide fade-up"
          style={cardDelay(0.14)}
        >
          <div className="fc-orbit" aria-hidden="true">
            <svg viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="7" fill="#ffb15c" />
              <g className="orbit-spin">
                <ellipse cx="60" cy="60" rx="52" ry="19" stroke="currentColor" strokeOpacity=".3" />
                <ellipse cx="60" cy="60" rx="38" ry="13" stroke="currentColor" strokeOpacity=".24" />
                <circle cx="60" cy="8" r="3.4" fill="#8fc7ff" />
              </g>
              <g className="orbit-spin orbit-spin--reverse">
                <ellipse cx="60" cy="60" rx="26" ry="9" stroke="currentColor" strokeOpacity=".22" />
                <circle cx="60" cy="86" r="2.6" fill="#f3eee4" />
              </g>
              <circle cx="60" cy="60" r="57" stroke="currentColor" strokeOpacity=".09" strokeDasharray="2 5" />
            </svg>
          </div>
          <div className="fc-content">
            <div className="fc-top">
              <span>01</span>
              <span className="fc-kicker">One connected universe</span>
            </div>
            <h3 className="fc-title">28 objects. Zero dead ends.</h3>
            <p className="fc-body">
              The Sun, eight planets, five dwarf planets, ten moons and four
              real spacecraft — all in one place, all one tap away.
            </p>
            <div className="fc-tags">
              <span>23 walkable worlds</span>
              <span>28 objects</span>
            </div>
          </div>
        </article>

        <article
          className="feature-card feature-card--search fade-up"
          style={cardDelay(0.2)}
        >
          <div className="fc-top">
            <span>02</span>
            <span className="fc-kicker">Instant search</span>
          </div>
          <h3 className="fc-title">Jump to anything.</h3>
          <form className="search-form" role="search" onSubmit={submitSearch}>
            <label className="sr-only" htmlFor="omni-search">
              Search the solar system
            </label>
            <SearchIcon size={15} />
            <input
              id="omni-search"
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              /* No autofocus on touch: it pops the on-screen keyboard and
                 covers the 3D view the user came to see. */
              autoFocus={active && !isCoarsePointer()}
              onBlur={() => window.setTimeout(() => setOpen(false), 140)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setOpen(false);
                  inputRef.current?.blur();
                }
              }}
              placeholder="Try ‘Saturn’ or ‘JWST’…"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd>/</kbd>
          </form>
          {open && results.length > 0 && (
            <div className="search-results" role="listbox" aria-label="Search results">
              {results.map((obj) => (
                <button
                  key={`${obj.kind}-${obj.label}`}
                  type="button"
                  role="option"
                  aria-selected="false"
                  className="search-result"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => goToObject(obj)}
                >
                  <span className="search-result-title">
                    <i>{obj.kind}</i>
                    {obj.label}
                  </span>
                  <span className="search-result-hint">{obj.hint}</span>
                  <ArrowUpRight size={13} />
                </button>
              ))}
            </div>
          )}
          {open && q && results.length === 0 && (
            <div className="search-results search-results--empty">
              Nothing by that name… yet. Try “Mars” or “JWST”.
            </div>
          )}
          <p className="fc-footnote">Planets, moons, spacecraft and labs.</p>
        </article>

        <article className="feature-card fade-up" style={cardDelay(0.26)}>
          <div className="fc-top">
            <span>03</span>
            <span className="fc-kicker">
              <i className="live-dot" aria-hidden="true" />
              Live sky
            </span>
          </div>
          <h3 className="fc-title">Real data, not make-believe.</h3>
          <p className="fc-body">
            NASA ephemerides and live orbital tracking keep the ISS, Hubble,
            JWST and Kepler exactly where they should be.
          </p>
          <div className="fc-tags">
            <span>JPL horizons</span>
            <span>SGP4 tracking</span>
            <span>NASA 3D</span>
          </div>
        </article>

        <article className="feature-card fade-up" style={cardDelay(0.32)}>
          <div className="fc-top">
            <span>04</span>
            <span className="fc-kicker">True to scale</span>
          </div>
          <h3 className="fc-title">The scale slider.</h3>
          <p className="fc-body">
            Storybook size to real span. Drag it and feel how vast space really
            is.
          </p>
          <div className="scale-control">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={scale}
              className="scale-range"
              aria-label="Planet scale, from sightseeing to true scale"
              onChange={(event) => setScale(Number(event.target.value))}
              style={{ "--fill": `${scale}%` } as CSSProperties}
            />
            <div className="scale-ends" aria-hidden="true">
              <span>Sightseeing</span>
              <span>True scale</span>
            </div>
            <div className="scale-readout" aria-live="polite">
              <strong>{scaleInfo.label}</strong>
              <span>{scaleInfo.sub}</span>
            </div>
          </div>
        </article>

        <article className="feature-card fade-up" style={cardDelay(0.38)}>
          <div className="fc-top">
            <span>05</span>
            <span className="fc-kicker">For small hands</span>
          </div>
          <h3 className="fc-title">Made for ages 6–12.</h3>
          <p className="fc-body">
            Big touch targets, read-along facts and gentle pacing. No ads, no
            chat, no surprise purchases — just space.
          </p>
          <div className="fc-tags">
            <span>No ads</span>
            <span>Offline ready</span>
            <span>Parent-friendly</span>
          </div>
        </article>
      </div>

      <div className="features-foot fade-up" style={cardDelay(0.46)}>
        <span>Tap a planet. Turn it. Get curious.</span>
        <span>
          For grown-ups:{" "}
          <a
            href="https://github.com/owaiskhan-ash/Solar-System-for-Kids"
            target="_blank"
            rel="noreferrer"
          >
            open-source notes ↗
          </a>
        </span>
      </div>
    </section>
  );
}

/* =================================================================== finale */

export function FinaleAct({ active }: { active: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (!valid) {
      setStatus("error");
      inputRef.current?.focus();
      return;
    }
    setStatus("done");
  };

  return (
    <section
      className="act act--finale"
      data-active={active}
      aria-hidden={!active}
      aria-labelledby="finale-title"
    >
      <div className="finale-copy">
        <div className="eyebrow fade-up">
          <span className="eyebrow-index">06</span>
          Your turn to explore
        </div>

        <h2 id="finale-title" className="h2 h2--finale fade-up" style={delayStyle(0.08)}>
          <span className="h2-line">The universe</span>
          <span className="h2-line">is waiting.</span>
          <span className="h2-line h2-serif">
            <em>Go say hello.</em>
          </span>
        </h2>

        <p className="lede fade-up" style={delayStyle(0.18)}>
          Give your explorer a universe to grow into. Start free with the Sun,
          Earth and Moon — then unlock all 28 objects and 23 worlds with SOL+.
        </p>

        {status === "done" ? (
          <div className="access-done fade-up" role="status">
            <span className="access-check" aria-hidden="true">
              <Check size={18} />
            </span>
            <div>
              <strong>You’re on the list.</strong>
              <span>
                We’ll send word when SOL opens its doors. See you in orbit,
                explorer.
              </span>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setStatus("idle");
                  setEmail("");
                }}
              >
                Use another email
              </button>
            </div>
          </div>
        ) : (
          <form
            className="access-form fade-up"
            style={delayStyle(0.26)}
            onSubmit={submit}
            noValidate
          >
            <label className="sr-only" htmlFor="access-email">
              Parent’s email for early access
            </label>
            <div className={`access-field ${status === "error" ? "has-error" : ""}`}>
              <span className="access-prompt" aria-hidden="true">
                →
              </span>
              <input
                id="access-email"
                ref={inputRef}
                type="email"
                name="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Parent’s email for early access"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status === "error") setStatus("idle");
                }}
                aria-invalid={status === "error"}
                aria-describedby="access-note"
              />
              <button type="submit" className="btn btn--cream">
                Get early access
                <ArrowUpRight size={14} />
              </button>
            </div>
            <p
              id="access-note"
              className={`form-note ${status === "error" ? "is-error" : ""}`}
              aria-live="polite"
            >
              {status === "error"
                ? "That address looks a little lost in space. Try again?"
                : "Free to start · iOS, Android & web · No spam, ever."}
            </p>
          </form>
        )}

        <div className="finale-badges fade-up" style={delayStyle(0.36)}>
          <span className="badge">
            iOS <i>coming soon</i>
          </span>
          <span className="badge">
            Android <i>coming soon</i>
          </span>
          <span className="badge">
            Web <i>in beta</i>
          </span>
        </div>

        <div className="finale-stats fade-up" style={delayStyle(0.42)}>
          <div>
            <strong>28</strong>
            <span>Objects</span>
          </div>
          <div>
            <strong>23</strong>
            <span>Walkable worlds</span>
          </div>
          <div>
            <strong>4</strong>
            <span>Live spacecraft</span>
          </div>
          <div>
            <strong>4K</strong>
            <span>Real textures</span>
          </div>
        </div>

        <div className="finale-planets fade-up" style={delayStyle(0.5)}>
          <span className="finale-planets-label">Meet the planets — tap to visit</span>
          <div className="finale-chips">
            {WORLDS.map((world, index) => (
              <button
                key={world.id}
                type="button"
                className="finale-chip"
                onClick={() => goToWorld(index)}
              >
                <i style={{ background: world.accent }} aria-hidden="true" />
                {world.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="finale-orbylabel fade-up" style={delayStyle(0.5)} aria-hidden="true">
        <span>Sol · live orrery</span>
        <span>28 objects in motion</span>
      </div>

      <footer className="finale-foot">
        <span>© 2026 SOL · Solar System for Kids</span>
        <nav aria-label="Footer">
          <a
            href="https://github.com/owaiskhan-ash/Solar-System-for-Kids"
            target="_blank"
            rel="noreferrer"
          >
            Open-source heart ↗
          </a>
          <button type="button" onClick={() => goToT(0)}>
            Back to the launch pad ↑
          </button>
        </nav>
      </footer>
    </section>
  );
}
