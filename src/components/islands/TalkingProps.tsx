import { useEffect, useState } from "react";

const PROPS = [
  { name: "Plant", line: "I watered it yesterday... or did I?" },
  { name: "PC", line: "What did I turn the PC on for again?" },
  { name: "Snacks", line: "Mmm... snacks." },
  { name: "Headphones", line: "Music... I wonder if that new album is released?" },
];
const STEPS = [
  { label: "Context", ms: 900 },
  { label: "Line", ms: 1100 },
  { label: "Speech", ms: 800 },
];
const BARS = 24;

/** Walks through the prop pipeline with lines from the game. No model is called. */
export default function TalkingProps() {
  const [prop, setProp] = useState<number | null>(null);
  const [step, setStep] = useState(-1);
  const [typed, setTyped] = useState("");
  const [level, setLevel] = useState(0);
  const speaking = step === STEPS.length;

  useEffect(() => {
    if (prop === null || step < 0) return;
    if (step < STEPS.length) {
      const id = setTimeout(() => setStep(step + 1), STEPS[step].ms);
      return () => clearTimeout(id);
    }
    const { line } = PROPS[prop];
    let n = 0;
    const id = setInterval(() => {
      n++;
      setTyped(line.slice(0, n));
      const done = n >= line.length;
      setLevel(done ? 0 : /[a-z]/i.test(line[n - 1]) ? 0.4 + Math.random() * 0.6 : 0.08);
      if (done) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [prop, step]);

  const approach = (i: number) => {
    setProp(i);
    setTyped("");
    setLevel(0);
    setStep(0);
  };

  return (
    <div className="props">
      <div className="props-row">
        {PROPS.map((p, i) => (
          <button key={p.name} type="button" className="btn" aria-pressed={i === prop} onClick={() => approach(i)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="props-stage">
        <ol className="lamps" aria-hidden="true">
          {STEPS.map((s, i) => (
            <li key={s.label} className={step === i ? "is-lit" : ""}>{s.label}</li>
          ))}
        </ol>
        <p className="props-line" aria-hidden="true">{speaking ? typed : prop === null ? "Walk up to something." : ""}</p>
        <div className="meter" aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => <span key={i} className={i < level * BARS ? "is-lit" : ""} />)}
        </div>
        <p className="sr-only" role="status">{speaking ? `${PROPS[prop!].name} says: ${PROPS[prop!].line}` : ""}</p>
      </div>
    </div>
  );
}
