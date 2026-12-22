import { useEffect, useRef, useState } from "react";
import { START, clock, decide, type Kind } from "../../lib/cube";

const MINUTE = 1500; // real milliseconds per minute of the afternoon
const HOLD = 3000;
const SNOOZE = 5;
const RESTLESS = 40; // letters typed before attention starts to wander
const GLIDE = 900; // matches the transition on .pc-hand

type App = "writer" | "browser" | "cube";
type Entry = { title: string; app: string; group: string; from: number };
type Saved = { title: string; at: number; video: number };

const APPS: { id: App; name: string }[] = [
  { id: "writer", name: "Essay" },
  { id: "browser", name: "Videos" },
  { id: "cube", name: "Cube" },
];
const ESSAY =
  "The Korean War began on June 25, 1950, when North Korean forces crossed the 38th parallel. By September the defenders held only a corner of the peninsula around Pusan. The landing at Inchon turned the front around within weeks, and China’s entry that autumn turned it back again. The fighting stopped with an armistice on July 27, 1953. No peace treaty followed. ";
const OPENING = 92;
const RESEARCH = "The Korean War in 12 minutes";
const KEYBOARDS = ["This keyboard sounds like rain", "I lubed 61 switches by hand", "Do you need a number row?", "A whole PC inside a keyboard"];

/** An afternoon at a PC with Companion Cube running. Type for a bit and the
    afternoon wanders off by itself. Scripted rules, no model. */
export default function CubeDesktop() {
  const [app, setApp] = useState<App>("writer");
  const [minute, setMinute] = useState(START);
  const [started, setStarted] = useState(false);
  const [typed, setTyped] = useState(OPENING);
  const [fresh, setFresh] = useState(0); // letters since attention last wandered
  const [cursor, setCursor] = useState<{ x: number; y: number; down: boolean } | null>(null);
  const [tab, setTab] = useState<"research" | "keyboards">("research");
  const [video, setVideo] = useState(0);
  const [drifting, setDrifting] = useState(0);
  const [snoozedUntil, setSnoozedUntil] = useState(0);
  const [snoozes, setSnoozes] = useState(0);
  const [popup, setPopup] = useState<"nudge" | "snoozed" | null>(null);
  const [log, setLog] = useState<Entry[]>([]);
  const [vault, setVault] = useState<Saved[]>([]);
  const [view, setView] = useState<"history" | "vault">("history");
  const [holding, setHolding] = useState(false);
  const [visible, setVisible] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLButtonElement>(null);

  const watching = tab === "research" ? RESEARCH : KEYBOARDS[video];
  const kind: Kind = app === "writer" ? "work" : app === "cube" ? "cube" : tab === "research" ? "research" : "drift";
  const activity = { writer: "History essay", browser: watching, cube: "Companion Cube" }[app];
  const decision = decide({ minute, kind, drifting, snoozedUntil });
  const running = started && !popup && visible;

  // The afternoon waits when nobody is looking at it.
  useEffect(() => {
    let onScreen = false;
    const sync = () => setVisible(onScreen && !document.hidden);
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.35 });
    seen.observe(screen.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Time passes, and the history fills itself in.
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setMinute(minute + 1);
      setDrifting(kind === "drift" ? drifting + 1 : 0);
      // One video leads to the next.
      if (kind === "drift" && (drifting + 1) % 3 === 0) setVideo((video + 1) % KEYBOARDS.length);
    }, MINUTE);
    return () => clearTimeout(id);
  }, [running, minute, kind, drifting, video]);

  useEffect(() => {
    if (!started || kind === "cube") return;
    setLog((log) =>
      log.at(-1)?.title === activity
        ? log
        : [...log, { title: activity, app: app === "writer" ? "Essay" : "Videos", group: kind === "drift" ? "Keyboards" : "Writing History Essay", from: minute }]
    );
  }, [started, activity]);

  useEffect(() => {
    if (running && decision.nudge) setPopup("nudge");
  }, [running, decision.nudge]);

  // After enough typing, the hand drifts to the videos on its own.
  const wandering = running && app === "writer" && fresh >= RESTLESS;
  useEffect(() => {
    if (!wandering) return;
    const at = (el: Element) => {
      const box = screen.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    };
    const target = at(screen.current!.querySelector('[data-dock="browser"]')!);
    setCursor({ ...at(page.current!), down: false });
    const timers = [
      setTimeout(() => setCursor({ ...target, down: false }), 60),
      setTimeout(() => setCursor({ ...target, down: true }), GLIDE + 100),
      setTimeout(() => {
        setCursor(null);
        setFresh(0);
        setTab("keyboards");
        setApp("browser");
      }, GLIDE + 350),
    ];
    return () => {
      timers.forEach(clearTimeout);
      setCursor(null);
    };
  }, [wandering]);

  useEffect(() => {
    if (!holding) return;
    const id = setTimeout(() => {
      setHolding(false);
      setSnoozes(snoozes + 1);
      setSnoozedUntil(minute + SNOOZE);
      setPopup(snoozes > 0 ? "snoozed" : null);
    }, HOLD);
    return () => clearTimeout(id);
  }, [holding]);

  const write = (n: number) => {
    setStarted(true);
    setTyped((t) => (t >= ESSAY.length ? OPENING : Math.min(ESSAY.length, t + n)));
    setFresh((f) => f + n);
  };
  const onKey = (e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; preventDefault(): void }) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    write(2);
  };
  // Typing counts even before the page is clicked, as long as nothing else has focus.
  useEffect(() => {
    if (!visible || app !== "writer" || popup) return;
    const listen = (e: KeyboardEvent) => {
      if (document.activeElement === document.body && e.key !== " ") onKey(e);
    };
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, [visible, app, popup]);

  const open = (next: App) => {
    setApp(next);
    setFresh(0);
  };
  const save = () => {
    setVault([{ title: watching, at: minute, video }, ...vault.filter((v) => v.title !== watching)]);
    setPopup(null);
    setDrifting(0);
    setTab("research");
    setVideo((video + 1) % KEYBOARDS.length);
    setView("vault");
    open("cube");
  };
  const backToEssay = () => {
    open("writer");
    page.current?.focus({ preventScroll: true });
  };

  const groups = log.reduce<{ name: string; from: number; items: Entry[] }[]>((all, e) => {
    const last = all.at(-1);
    if (last?.name === e.group) last.items.push(e);
    else all.push({ name: e.group, from: e.from, items: [e] });
    return all;
  }, []);

  const win = (id: App) => ({ className: `pc-win pc-${id}${app === id ? " is-front" : ""}`, onPointerDown: () => app !== id && open(id) });

  return (
    <div className="pc">
      <div className="pc-screen" ref={screen} role="group" aria-label="A small desktop you can use">
        <div className="pc-bar">
          <span>{APPS.find((a) => a.id === app)!.name}</span>
          <span className="pc-clock">{clock(minute)} PM</span>
        </div>

        <section {...win("writer")} aria-label="Essay">
          <p className="pc-title">History essay</p>
          <button type="button" ref={page} className="pc-page" onClick={() => write(8)} onKeyDown={onKey}>
            <span className="sr-only">Write the essay. Press any letter. </span>
            <span>
              {ESSAY.slice(0, typed)}
              <span className="pc-caret" />
              {typed >= ESSAY.length && <em>The rest is footnotes.</em>}
            </span>
          </button>
          <p className="pc-hint">{started ? "Keep going. You’re doing great." : "Type anything, or tap the page. The essay writes itself."}</p>
        </section>

        <section {...win("browser")} aria-label="Videos">
          <div className="pc-tabs">
            <button type="button" aria-pressed={tab === "research"} onClick={() => setTab("research")}>Korean War</button>
            <button type="button" aria-pressed={tab === "keyboards"} onClick={() => setTab("keyboards")}>Keyboard reviews</button>
          </div>
          <div className="pc-watch">
            <div>
              {tab === "research" ? <MapScene /> : <KeyboardClip n={video} playing={app === "browser" && visible && !popup} />}
              <p className="pc-video">{watching}</p>
            </div>
            <ul>
              {KEYBOARDS.map((title, i) => (
                <li key={title}>
                  <button type="button" onClick={() => { setStarted(true); setTab("keyboards"); setVideo(i); }} aria-current={tab === "keyboards" && video === i}>
                    <img src={`/keyboards/${i}.webp`} alt="" width="640" height="360" loading="lazy" />
                    {title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section {...win("cube")} aria-label="Companion Cube">
          <div className="pc-tabs">
            <button type="button" aria-pressed={view === "history"} onClick={() => setView("history")}>History</button>
            <button type="button" aria-pressed={view === "vault"} onClick={() => setView("vault")}>Vault{vault.length > 0 && ` (${vault.length})`}</button>
          </div>
          <div className="pc-list">
            {view === "history" ? (
              groups.length ? groups.map((g) => (
                <div key={g.from}>
                  <h3><time>{clock(g.from)}</time> {g.name}</h3>
                  <ul>{g.items.map((e, i) => <li key={i}>{e.app}: {e.title}</li>)}</ul>
                </div>
              )) : <p>Your afternoon fills this in by itself.</p>
            ) : vault.length ? (
              <ul className="pc-vault">
                {vault.map((v) => (
                  <li key={v.title}>
                    <img src={`/keyboards/${v.video}.webp`} alt="" width="640" height="360" />
                    <div><strong>{v.title}</strong><span>Video, saved at {clock(v.at)}</span></div>
                  </li>
                ))}
              </ul>
            ) : <p>Nothing saved yet. Get distracted first.</p>}
          </div>
          {vault.length > 0 && (
            <p className="pc-foot">
              <span>It’ll be here after work.</span>
              <button type="button" className="btn" onClick={backToEssay}>Back to the essay</button>
            </p>
          )}
        </section>

        {popup && (
          // Keyed so letting go of the hold can't land as a click on "Fine".
          <div key={popup} className="pc-popup nudge-card" role="dialog" aria-label="Companion Cube">
            {popup === "nudge" ? (
              <>
                <p>You’re watching</p>
                <p className="nudge-title">“{watching}”</p>
                <p>Save that to the Vault and keep working on “History essay”?</p>
                <div className="nudge-actions">
                  <button
                    type="button"
                    className={`hold${holding ? " is-held" : ""}`}
                    onPointerDown={() => setHolding(true)}
                    onPointerUp={() => setHolding(false)}
                    onPointerLeave={() => setHolding(false)}
                    onPointerCancel={() => setHolding(false)}
                    onContextMenu={(e) => e.preventDefault()}
                    onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && setHolding(true)}
                    onKeyUp={() => setHolding(false)}
                    onBlur={() => setHolding(false)}
                  >
                    <span>Hold to snooze</span>
                  </button>
                  <button type="button" className="save" onClick={save}>Save to Vault</button>
                </div>
              </>
            ) : (
              <>
                <p>You snoozed again</p>
                <p className="nudge-title">Stand up. Walk. Hydrate.</p>
                <p>The keyboards will still be there.</p>
                <div className="nudge-actions">
                  <button type="button" className="save" onClick={() => setPopup(null)}>Fine</button>
                </div>
              </>
            )}
          </div>
        )}

        <nav className="pc-dock" aria-label="Apps on the small desktop">
          {APPS.map((a) => (
            <button key={a.id} type="button" data-dock={a.id} aria-pressed={app === a.id} onClick={() => open(a.id)}>
              <Icon id={a.id} />
              {a.name}
            </button>
          ))}
        </nav>

        {cursor && (
          <svg className={`pc-hand${cursor.down ? " is-down" : ""}`} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }} viewBox="0 0 28 39" aria-hidden="true">
            <path d="M1 1v32l8.500-7.500 5.700 13.300 6.800-3-5.700-13H28Z" fill="#14110e" stroke="#f1eadb" strokeWidth="1.5" />
          </svg>
        )}
      </div>

      <dl className="pc-mind">
        <div><dt>Cube sees</dt><dd>{activity}</dd></div>
        <div className={popup ? "is-lit" : ""}>
          <dt>{popup ? "Speaking up" : "Staying quiet"}</dt>
          <dd>{popup === "snoozed" ? "Snoozed again. A break might help more." : decision.reason}</dd>
        </div>
      </dl>
      <p className="sr-only" role="status">{popup === "nudge" ? `Companion Cube: you’re watching ${watching}. Save it to the Vault?` : ""}</p>
    </div>
  );
}

function Icon({ id }: { id: App }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      {id === "writer" && <><path d="M6 3h20v26H6z" fill="#f1eadb" /><path d="M10 9h12v2H10zm0 5h12v2H10zm0 5h8v2h-8z" fill="#6a4a35" /></>}
      {id === "browser" && <><path d="M3 6h26v20H3z" fill="#b0603f" /><path d="m13 11 8 5-8 5z" fill="#f1eadb" /></>}
      {id === "cube" && <><path d="m16 3 12 6v14l-12 6-12-6V9z" fill="#cb7a1f" /><path d="m16 15 12-6v14l-12 6z" fill="#9c5a12" /><path d="m16 3 12 6-12 6L4 9z" fill="#eba14b" /></>}
    </svg>
  );
}

function MapScene() {
  return (
    <svg className="pc-scene" viewBox="0 0 320 180" aria-hidden="true">
      <path d="M0 0h320v180H0z" fill="#8fa6a6" />
      <path d="M120 0h110l-22 34 14 26-16 22 26 30-6 40-34 14-22-12 4-34-18-24 10-30-28-26z" fill="#d9cca6" />
      <path d="m176 0 54 0-22 34 14 26-16 22 26 30-6 40-34 14z" fill="#c2b58d" />
      <path d="M150 88h74" stroke="#6a4a35" strokeWidth="3" strokeDasharray="8 6" />
    </svg>
  );
}

/** Clips rendered from the keycaps credited in CREDITS.md. */
function KeyboardClip({ n, playing }: { n: number; playing: boolean }) {
  const clip = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (playing && !still) clip.current!.play().catch(() => {});
    else clip.current!.pause();
  }, [n, playing]);
  return <video ref={clip} key={n} className="pc-scene" src={`/keyboards/${n}.mp4`} poster={`/keyboards/${n}.webp`} width="640" height="360" muted loop playsInline preload="none" aria-hidden="true" />;
}
