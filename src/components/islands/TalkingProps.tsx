import { ThinkingOrb, type OrbState } from "thinking-orbs";
import { useEffect, useRef, useState } from "react";
import { VoiceBeam } from "voice-glow";

const PROPS = [
  { name: "Plant", line: "I watered it yesterday... or did I?" },
  { name: "PC", line: "What did I turn the PC on for again?" },
  { name: "Snacks", line: "Mmm... snacks." },
  { name: "Headphones", line: "Music... I wonder if that new album is released?" },
];
const STEPS: { orb: OrbState; label: string; ms: number }[] = [
  { orb: "searching", label: "Gathering context", ms: 900 },
  { orb: "composing", label: "Writing a line", ms: 1100 },
  { orb: "connecting", label: "Synthesizing speech", ms: 800 },
];

/** Walks through the prop pipeline with lines from the game. No model is called. */
export default function TalkingProps() {
  const [prop, setProp] = useState<number | null>(null);
  const [step, setStep] = useState(-1);
  const [typed, setTyped] = useState("");
  const level = useRef(0);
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
      level.current = /[a-z]/i.test(line[n - 1] ?? "") ? 0.45 + Math.random() * 0.5 : 0.08;
      if (n >= line.length) {
        clearInterval(id);
        level.current = 0;
      }
    }, 55);
    return () => {
      clearInterval(id);
      level.current = 0;
    };
  }, [prop, step]);

  const approach = (i: number) => {
    setProp(i);
    setTyped("");
    setStep(0);
  };
  const line = prop === null ? "" : PROPS[prop].line;

  return (
    <div className="props">
      <div className="props-row">
        {PROPS.map((p, i) => (
          <button key={p.name} type="button" className="btn" aria-pressed={i === prop} onClick={() => approach(i)}>
            {p.name}
          </button>
        ))}
      </div>
      <VoiceBeam level={() => level.current} idle={0} theme="dark" reach={1.5}>
        <div className="props-stage">
          {!speaking && (
            <>
              <ThinkingOrb state={step < 0 ? "breathing" : STEPS[step].orb} size={64} theme="dark" aria-hidden="true" />
              <p>{step < 0 ? "Walk up to something." : STEPS[step].label}</p>
            </>
          )}
          {speaking && <p className="props-line" aria-hidden="true">{typed}</p>}
          <p className="sr-only" role="status">{speaking ? `${PROPS[prop!].name} says: ${line}` : ""}</p>
        </div>
      </VoiceBeam>
    </div>
  );
}
