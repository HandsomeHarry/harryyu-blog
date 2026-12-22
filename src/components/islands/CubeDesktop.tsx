import { useEffect, useRef, useState } from "react";
import { CALENDAR, END, START, clock, decide, eventAt, type Kind } from "../../lib/cube";

const MINUTE = 1500; // real milliseconds per minute of the afternoon
const HOLD = 3000;
const SNOOZE = 5;

type App = "writer" | "browser" | "calendar" | "cube";
type Popup = "nudge" | "remind" | "snoozed" | null;
type Entry = { title: string; app: string; group: string; from: number; minutes: number };
type Saved = { title: string; at: number };

const APPS: { id: App; name: string }[] = [
  { id: "writer", name: "Essay" },
  { id: "browser", name: "Videos" },
  { id: "calendar", name: "Calendar" },
  { id: "cube", name: "Cube" },
];
const ESSAY =
  "The Korean War began on June 25, 1950, when North Korean forces crossed the 38th parallel. By September the defenders held only a corner of the peninsula around Pusan. The landing at Inchon turned the front around within weeks, and China’s entry that autumn turned it back again. The fighting stopped with an armistice on July 27, 1953. No peace treaty followed. ";
const OPENING = ESSAY.slice(0, 92);
const RESEARCH = "The Korean War in 12 minutes";
const KEYBOARDS = ["This keyboard sounds like rain", "I lubed 87 switches by hand", "Do you need a number row?", "A whole PC inside a keyboard"];
const HOURS = [120, 150, 180, 210];

/** An afternoon at a PC, with Companion Cube running. Scripted rules, no model. */
export default function CubeDesktop() {
  const [phase, setPhase] = useState<"ready" | "on" | "over">("ready");
  const [app, setApp] = useState<App>("writer");
  const [minute, setMinute] = useState(START);
  const [typed, setTyped] = useState(OPENING.length);
  const [tab, setTab] = useState<"research" | "keyboards">("research");
  const [video, setVideo] = useState(0);
  const [calendar, setCalendar] = useState(true);
  const [drifting, setDrifting] = useState(0);
  const [snoozedUntil, setSnoozedUntil] = useState(0);
  const [snoozes, setSnoozes] = useState(0);
  const [reminded, setReminded] = useState(false);
  const [popup, setPopup] = useState<Popup>(null);
  const [log, setLog] = useState<Entry[]>([]);
  const [vault, setVault] = useState<Saved[]>([]);
  const [view, setView] = useState<"history" | "vault">("history");
  const [holding, setHolding] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLButtonElement>(null);

  const watching = tab === "research" ? RESEARCH : KEYBOARDS[video];
  const kind: Kind = app === "writer" ? "work" : app !== "browser" ? "plan" : tab === "research" ? "research" : "drift";
  const activity = { writer: "History essay", browser: watching, calendar: "Calendar", cube: "Companion Cube" }[app];
  const decision = decide({ minute, kind, drifting, snoozedUntil, calendar, reminded });
  const event = eventAt(minute);
  const running = phase === "on" && !popup && visible;

  useEffect(() => {
    if (phase === "on") page.current?.focus({ preventScroll: true });
  }, [phase]);

  // The afternoon waits when nobody is looking at it.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden), { threshold: 0.2 });
    seen.observe(root.current!);
    const hide = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", hide);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setMinute(minute + 1);
      setDrifting(kind === "drift" ? drifting + 1 : 0);
      if (kind === "drift" && (drifting + 1) % 4 === 0) setVideo((video + 1) % KEYBOARDS.length);
      if (kind !== "plan") {
        const group = kind === "drift" ? "Keyboards" : "Writing History Essay";
        setLog((log) => {
          const last = log.at(-1);
          if (last?.title === activity) return [...log.slice(0, -1), { ...last, minutes: last.minutes + 1 }];
          return [...log, { title: activity, app: app === "writer" ? "Essay" : "Videos", group, from: minute, minutes: 1 }];
        });
      }
      if (minute + 1 >= END) {
        setPhase("over");
        setView("history");
        setApp("cube");
      }
    }, MINUTE);
    return () => clearTimeout(id);
  });

  useEffect(() => {
    if (phase !== "on" || popup) return;
    if (decision.action === "nudge") setPopup("nudge");
    if (decision.action === "remind") setPopup("remind");
  });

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

  const start = () => {
    setPhase("on");
    setApp("writer");
    setMinute(START);
    setTyped(OPENING.length);
    setTab("research");
    setVideo(0);
    setDrifting(0);
    setSnoozedUntil(0);
    setSnoozes(0);
    setReminded(false);
    setPopup(null);
    setLog([]);
    setVault([]);
  };
  const backToWork = () => {
    setPopup(null);
    setDrifting(0);
    setApp("writer");
    page.current?.focus({ preventScroll: true });
  };
  const save = () => {
    if (!vault.some((v) => v.title === watching)) setVault([...vault, { title: watching, at: minute }]);
    setTab("research");
    backToWork();
  };
  const write = (n: number) => phase === "on" && setTyped((t) => Math.min(ESSAY.length, t + n));

  const groups = log.reduce<{ name: string; from: number; items: Entry[] }[]>((all, e) => {
    const last = all.at(-1);
    if (last?.name === e.group) last.items.push(e);
    else all.push({ name: e.group, from: e.from, items: [e] });
    return all;
  }, []);

  const win = (id: App) => ({ className: `pc-win pc-${id}${app === id ? " is-front" : ""}`, onPointerDown: () => setApp(id) });

  return (
    <div className="pc" ref={root} data-phase={phase}>
      <div className="pc-screen" role="group" aria-label="A small desktop you can use">
        <div className="pc-inner" inert={phase !== "on"}>
        <div className="pc-bar">
          <span>{APPS.find((a) => a.id === app)!.name}</span>
          <span className="pc-clock">{clock(minute)} PM</span>
        </div>

        <section {...win("writer")} aria-label="Essay">
          <p className="pc-title">History essay</p>
          <button
            type="button"
            ref={page}
            className="pc-page"
            aria-label="Write the essay. Press any key."
            onClick={() => write(9)}
            onFocus={() => phase === "on" && !popup && setApp("writer")}
            onKeyDown={(e) => {
              if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
              e.preventDefault();
              write(3);
            }}
          >
            <span>
              {ESSAY.slice(0, typed)}
              <span className="pc-caret" />
              {typed >= ESSAY.length && <em>The rest is footnotes.</em>}
            </span>
          </button>
          <p className="pc-hint">Type anything, or tap the page. The essay writes itself.</p>
        </section>

        <section {...win("browser")} aria-label="Videos">
          <div className="pc-tabs">
            <button type="button" aria-pressed={tab === "research"} onClick={() => setTab("research")}>Korean War</button>
            <button type="button" aria-pressed={tab === "keyboards"} onClick={() => setTab("keyboards")}>Keyboard reviews</button>
          </div>
          <div className="pc-watch">
            <div>
              {tab === "research" ? <MapScene /> : <KeyboardScene n={video} playing={running && app === "browser"} />}
              <p className="pc-video">{watching}</p>
            </div>
            <ul>
              {KEYBOARDS.map((title, i) => (
                <li key={title}>
                  <button type="button" onClick={() => { setTab("keyboards"); setVideo(i); }} aria-current={tab === "keyboards" && video === i}>{title}</button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section {...win("calendar")} aria-label="Calendar">
          <p className="pc-title">Today</p>
          <div className="pc-day">
            {HOURS.map((h) => <span key={h} style={{ top: `${((h - 120) / 105) * 100}%` }}>{clock(h)}</span>)}
            <ul>
              {CALENDAR.map((e) => (
                <li key={e.title} data-type={e.type} style={{ top: `${((e.from - 120) / 105) * 100}%`, height: `${((e.to - e.from) / 105) * 100}%` }}>{e.title}</li>
              ))}
            </ul>
            <i style={{ top: `${((minute - 120) / 105) * 100}%` }} />
          </div>
          <label className="pc-switch">
            <input type="checkbox" checked={calendar} onChange={(e) => setCalendar(e.target.checked)} />
            Let Cube read this calendar
          </label>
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
                  <ul>{g.items.map((e) => <li key={e.from}>{e.app}: {e.title}</li>)}</ul>
                </div>
              )) : <p>Your afternoon fills this in by itself.</p>
            ) : vault.length ? (
              <ul>{vault.map((v) => <li key={v.title}><strong>{v.title}</strong> saved at {clock(v.at)}</li>)}</ul>
            ) : <p>Nothing saved yet. Get distracted first.</p>}
          </div>
        </section>

        {popup && (
          <div className="pc-popup nudge-card" role="dialog" aria-label="Companion Cube">
            {popup === "nudge" && (
              <>
                <p>You’re watching</p>
                <p className="nudge-title">“{watching}”</p>
                <p>{calendar && event ? `Your calendar has “${event.title}” until ${clock(event.to)}. ` : ""}Save the video to the Vault and go back to the essay?</p>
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
            )}
            {popup === "remind" && (
              <>
                <p>In five minutes</p>
                <p className="nudge-title">Study group</p>
                <p>Your essay is where you left it.</p>
                <div className="nudge-actions">
                  <button type="button" className="save" onClick={() => { setReminded(true); backToWork(); }}>Get my essay</button>
                </div>
              </>
            )}
            {popup === "snoozed" && (
              <>
                <p>That’s two snoozes</p>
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
            <button key={a.id} type="button" aria-pressed={app === a.id} onClick={() => setApp(a.id)}>
              <Icon id={a.id} />
              {a.name}
            </button>
          ))}
        </nav>
        </div>

        {phase !== "on" && (
          <div className="pc-start">
            {phase === "over" && (
              <p>{calendar ? "It’s 3:00 and you’re at study group. You knew it was coming." : "It’s 3:00. Study group has started, and nobody told you."}</p>
            )}
            {phase === "ready" && <p>It’s 2:20 PM. The essay is open. So are the keyboard videos.</p>}
            <button type="button" className="btn" onClick={start}>{phase === "ready" ? "Start the afternoon" : "Do it again"}</button>
          </div>
        )}
      </div>

      <dl className="pc-mind">
        <div><dt>Cube sees</dt><dd>{activity}</dd></div>
        <div><dt>Calendar</dt><dd>{calendar ? event?.title ?? "Nothing" : "Not connected"}</dd></div>
        <div className={popup ? "is-lit" : ""}>
          <dt>{popup ? "Speaking up" : "Staying quiet"}</dt>
          <dd>{phase === "over" ? "The afternoon is over." : popup === "snoozed" ? "Snoozed twice. A break might help more." : decision.reason}</dd>
        </div>
      </dl>
      <p className="sr-only" role="status">{popup === "nudge" ? `Companion Cube: you’re watching ${watching}. Save it to the Vault?` : popup === "remind" ? "Companion Cube: study group in five minutes." : ""}</p>
    </div>
  );
}

function Icon({ id }: { id: App }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      {id === "writer" && <><path d="M6 3h20v26H6z" fill="#f1eadb" /><path d="M10 9h12v2H10zm0 5h12v2H10zm0 5h8v2h-8z" fill="#6a4a35" /></>}
      {id === "browser" && <><path d="M3 6h26v20H3z" fill="#b0603f" /><path d="m13 11 8 5-8 5z" fill="#f1eadb" /></>}
      {id === "calendar" && <><path d="M4 5h24v23H4z" fill="#f1eadb" /><path d="M4 5h24v7H4z" fill="#66734a" /><path d="M9 16h5v5H9zm9 0h5v5h-5z" fill="#a7ab91" /></>}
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

function KeyboardScene({ n, playing }: { n: number; playing: boolean }) {
  const caps = ["#f1eadb", "#a7ab91", "#cb9d62", "#93a9ad"][n];
  return (
    <svg className={`pc-scene${playing ? " is-playing" : ""}`} viewBox="0 0 320 180" aria-hidden="true">
      <path d="M0 0h320v180H0z" fill="#6a4a35" />
      <path d="M0 128h320v52H0z" fill="#54392a" />
      <path d="M36 62h248l14 72H22z" fill="#14110e" />
      <path d="M36 56h248l14 70H22z" fill="#39332c" />
      {[0, 1, 2, 3].map((row) =>
        Array.from({ length: 11 }, (_, i) => (
          <rect key={`${row}-${i}`} className="cap" style={{ animationDelay: `${((i * 7 + row * 5) % 11) * 130}ms` }} x={46 - row * 3 + i * (21 + row * 0.6)} y={62 + row * 15} width={17 + row * 0.6} height="11" fill={(i + row * 3) % 7 === 0 ? "#b0603f" : caps} />
        ))
      )}
    </svg>
  );
}
