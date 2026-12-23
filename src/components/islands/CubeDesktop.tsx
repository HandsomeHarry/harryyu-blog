import { useEffect, useRef, useState } from "react";
import { START, SURE, clock, nudge, type Kind } from "../../lib/cube";

const MINUTE = 1500; // real milliseconds per minute of the afternoon
const HOLD = 3000;
const SNOOZE = 5;
const RESTLESS = 40; // letters typed before attention starts to wander
const GLIDE = 900; // matches the transition on .pc-hand

type App = "writer" | "browser" | "cube";
type Entry = { title: string; app: string; group: string; from: number };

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
// What Cube calls the drift, worded as in the app: the nudge, the Vault, the history.
const SUMMARY = "Keyboard review videos";
const IDEA = "Keyboard Reviews";
const GROUP = "Drift: Mechanical Keyboards";

/** An afternoon at a PC with Companion Cube running. Type for a bit and the
    afternoon wanders off by itself, once. Scripted rules, no model. */
export default function CubeDesktop() {
  const [plays, setPlays] = useState(0);
  return (
    <div className="pc">
      <Afternoon key={plays} typesItself={plays > 0} />
      <button type="button" className="btn pc-replay" onClick={() => setPlays(plays + 1)}>Replay</button>
    </div>
  );
}

function Afternoon({ typesItself }: { typesItself: boolean }) {
  const [app, setApp] = useState<App>("writer");
  const [minute, setMinute] = useState(START);
  const [started, setStarted] = useState(false);
  const [typed, setTyped] = useState(OPENING);
  const [fresh, setFresh] = useState(0); // letters since attention last wandered
  const [cursor, setCursor] = useState<{ x: number; y: number; down: boolean } | null>(null);
  const [tab, setTab] = useState<"research" | "keyboards">("research");
  const [opened, setOpened] = useState(0); // keyboard tabs opened so far
  const [video, setVideo] = useState(0);
  const [drifting, setDrifting] = useState(0);
  const [snoozedUntil, setSnoozedUntil] = useState(0);
  const [snoozes, setSnoozes] = useState(0);
  const [popup, setPopup] = useState<"nudge" | "snoozed" | null>(null);
  const [log, setLog] = useState<Entry[]>([]);
  const [vault, setVault] = useState<number | null>(null); // the minute the four tabs were saved
  const [view, setView] = useState<"history" | "vault">("history");
  const [holding, setHolding] = useState(false);
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false); // the drift is saved, so the story is over
  const [cover, setCover] = useState<"waiting" | "shown" | "closed">("waiting");
  const screen = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLButtonElement>(null);

  const watching = tab === "research" ? RESEARCH : KEYBOARDS[video];
  const kind: Kind = app === "writer" ? "work" : app === "cube" ? "cube" : tab === "research" ? "research" : "drift";
  const activity = { writer: "History Essay", browser: watching, cube: "Companion Cube" }[app];
  const speakUp = !done && nudge({ minute, kind, drifting, snoozedUntil });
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
      // The research video leads to a keyboard one, and that leads to the next.
      // Once all are open, attention flips between them.
      if (kind === "research" && opened === 0 && !done) setTab("keyboards");
      else if (kind !== "drift") return;
      if (opened < KEYBOARDS.length) {
        setOpened(opened + 1);
        setVideo(opened);
      } else if (!done && drifting + 1 !== SURE) setVideo((video + 1) % KEYBOARDS.length);
    }, MINUTE);
    return () => clearTimeout(id);
  }, [running, minute, kind, drifting, video, opened, done]);

  useEffect(() => {
    if (!started || kind === "cube") return;
    setLog((log) =>
      log.at(-1)?.title === activity
        ? log
        : [...log, { title: activity, app: app === "writer" ? "Essay" : "Videos", group: kind === "drift" ? GROUP : "Writing History Essay", from: minute }]
    );
  }, [started, activity]);

  useEffect(() => {
    if (running && speakUp) setPopup("nudge");
  }, [running, speakUp]);

  // After enough typing, the hand drifts to the videos on its own.
  const wandering = running && !done && app === "writer" && fresh >= RESTLESS;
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
        if (opened) watchKeyboards(video);
        else open("browser");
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

  // Let the ending sink in, or the reopened tabs finish opening, then sum it up.
  const reopening = app === "browser" && opened < KEYBOARDS.length;
  useEffect(() => {
    if (!done || !visible || reopening || cover !== "waiting") return;
    const id = setTimeout(() => setCover("shown"), app === "cube" ? 4000 : 1500);
    return () => clearTimeout(id);
  }, [done, visible, reopening, cover, app, view]);

  // On a replay the essay gets going without any help.
  const typing = typesItself && visible && !done && app === "writer" && fresh < RESTLESS;
  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => write(2), 70);
    return () => clearTimeout(id);
  }, [typing, fresh]);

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
    if (next === "browser") setStarted(true);
  };
  const watchKeyboards = (n: number) => {
    setOpened((n) => Math.max(n, 1));
    setTab("keyboards");
    setVideo(n);
    setDrifting(0);
    open("browser");
  };
  const save = () => {
    setVault(minute);
    setPopup(null);
    setDrifting(0);
    setTab("research");
    setOpened(0);
    setVideo(0);
    setView("vault");
    setDone(true);
    open("cube");
  };
  const backToEssay = () => {
    open("writer");
    page.current?.focus({ preventScroll: true });
  };

  const groups = log.reduce<{ name: string; from: number; items: Entry[] }[]>((all, e) => {
    const last = all.at(-1);
    if (last?.name !== e.group) all.push({ name: e.group, from: e.from, items: [e] });
    else if (!last.items.some((i) => i.title === e.title)) last.items.push(e);
    return all;
  }, []);

  const win = (id: App) => ({ className: `pc-win pc-${id}${app === id ? " is-front" : ""}`, onPointerDown: () => app !== id && open(id) });

  return (
    <>
      <div className="pc-screen" ref={screen} role="group" aria-label="A small desktop you can use">
        <div className="pc-bar">
          <span>{APPS.find((a) => a.id === app)!.name}</span>
          <span className="pc-clock">{clock(minute)} PM</span>
        </div>

        <section {...win("writer")} aria-label="Essay">
          <p className="pc-title">History Essay</p>
          <button type="button" ref={page} className="pc-page" onClick={() => write(8)} onKeyDown={onKey}>
            <span className="sr-only">Write the essay. Press any letter. </span>
            <span>
              {ESSAY.slice(0, typed)}
              <span className="pc-caret" />
              {typed >= ESSAY.length && <em>The rest is footnotes.</em>}
            </span>
          </button>
          {!started && <p className="pc-hint">Type anything, or tap the page. The essay writes itself.</p>}
        </section>

        <section {...win("browser")} aria-label="Videos">
          <div className="pc-tabs pc-sites">
            <button type="button" title={RESEARCH} aria-pressed={tab === "research"} onClick={() => setTab("research")}>
              <Icon id="browser" />
              <span>Korean War</span>
            </button>
            {KEYBOARDS.slice(0, opened).map((title, i) => (
              <button key={title} type="button" title={title} aria-pressed={tab === "keyboards" && video === i} onClick={() => watchKeyboards(i)}>
                <img src={`/keyboards/${i}.webp`} alt="" width="640" height="360" />
                <span>{title}</span>
              </button>
            ))}
          </div>
          <div className="pc-watch">
            {tab === "research" ? <MapScene /> : <KeyboardClip n={video} playing={app === "browser" && visible && !popup} />}
            <p className="pc-video">{watching}</p>
          </div>
        </section>

        <section {...win("cube")} aria-label="Companion Cube">
          <div className="pc-tabs">
            <button type="button" aria-pressed={view === "history"} onClick={() => setView("history")}>History</button>
            <button type="button" aria-pressed={view === "vault"} onClick={() => setView("vault")}>Vault{vault !== null && " (1)"}</button>
          </div>
          <div className="pc-list">
            {view === "history" ? (
              groups.length ? groups.map((g) => (
                <div key={g.from}>
                  <h3><time>{clock(g.from)}</time> {g.name}</h3>
                  <ul>{g.items.map((e, i) => <li key={i}>{e.app}: {e.title}</li>)}</ul>
                </div>
              )) : <p>Your afternoon fills this in by itself.</p>
            ) : vault !== null ? (
              <button type="button" className="pc-saved" onClick={() => watchKeyboards(0)}>
                <span className="pc-thumbs">
                  {KEYBOARDS.map((title, i) => <img key={title} src={`/keyboards/${i}.webp`} alt="" width="640" height="360" />)}
                </span>
                <span><strong>{IDEA}</strong> {KEYBOARDS.length} tabs, added today at {clock(vault)}</span>
              </button>
            ) : <p>Nothing saved yet. Get distracted first.</p>}
          </div>
          {vault !== null && (
            <p className="pc-foot">
              <button type="button" className="btn" onClick={backToEssay}>Back to the essay</button>
            </p>
          )}
        </section>

        {popup && (
          // Keyed so letting go of the hold can't land as a click on "Fine".
          <div key={popup} className="pc-popup nudge-card" role="dialog" aria-label="Companion Cube">
            {popup === "nudge" ? (
              <>
                <p>You were watching</p>
                <p className="nudge-title">“{SUMMARY}”</p>
                <p>Save that to the Vault and keep working on “History Essay”?</p>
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

        {cover === "shown" && (
          <div className="pc-cover" role="status">
            <p>Companion Cube ignores the Korean War video, because it’s for the essay. It only filters out the distractions.</p>
            <button type="button" className="btn" onClick={() => setCover("closed")}>Look around</button>
          </div>
        )}
      </div>

      <p className="sr-only" role="status">{popup === "nudge" ? `Companion Cube: you were watching ${SUMMARY}. Save that to the Vault?` : ""}</p>
    </>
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
