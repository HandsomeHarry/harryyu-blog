import { useState } from "react";
import { TextScramble } from "../lib/TextScramble";

// Real tasks, and what they read as when they are not the one you are on.
const TASKS = [
  ["Talk to P. Bear", "Talk to... someone?"],
  ["Collect the ice shards", "What crystals?"],
  ["Find the key", "What key?"],
  ["Put on your mittens", "Christmas...?"],
];

/** The fuzzy task list: only the task you are holding stays readable. */
export default function FuzzyList() {
  const [current, setCurrent] = useState(0);
  return (
    <div className="tryit">
      <ul className="fuzzy">
        {TASKS.map(([task, fog], i) => (
          <li key={task}>
            <button type="button" aria-pressed={i === current} onPointerEnter={() => setCurrent(i)} onFocus={() => setCurrent(i)} onClick={() => setCurrent(i)}>
              <span className="sr-only">{task}</span>
              <span aria-hidden="true"><TextScramble>{i === current ? task : fog}</TextScramble></span>
            </button>
          </li>
        ))}
      </ul>
      <div className="tryit-text">
        <h3>Fuzzy task list</h3>
        <p>Focus on one task and you lose the others. Try to remember all four.</p>
      </div>
    </div>
  );
}
