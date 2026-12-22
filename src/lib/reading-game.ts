import { MAX_OFFSET, stepOffset, type Point } from "./pull";

const DWELL = 0.4; // seconds on a word to read it
const REACH = 12; // px of forgiveness around the current word
const DISTRACTION = 2.6; // seconds before attention jumps somewhere else

export function initReadingGame(board: HTMLElement) {
  const words = [...board.querySelectorAll<HTMLElement>("[data-word]")];
  const thoughts = [...board.querySelectorAll<HTMLElement>("[data-thought]")];
  const cursorEl = board.querySelector<HTMLElement>("[data-cursor]")!;
  const start = board.querySelector<HTMLButtonElement>("[data-start]")!;
  const pullBox = board.querySelector<HTMLInputElement>("[data-pull]")!;
  const status = board.querySelector<HTMLElement>("[data-status]")!;

  let playing = false;
  let frame = 0;
  let last = 0;
  let index = 0;
  let dwell = 0;
  let thought = -1;
  let thoughtAge = 0;
  let pointer: Point = { x: 0, y: 0 };
  let offset: Point = { x: 0, y: 0 };
  const held = new Set<string>();

  function local(el: HTMLElement) {
    const box = board.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top };
  }

  // Tells the line field behind the hero what to point at; null hands it back
  // to the visitor's own cursor.
  function steer(target: Point | null) {
    const box = board.getBoundingClientRect();
    const detail = target && { x: target.x + box.left, y: target.y + box.top };
    dispatchEvent(new CustomEvent("magnet:steer", { detail }));
  }

  function nextThought() {
    thoughts[thought]?.classList.remove("is-loud");
    // Never the same thought twice in a row.
    const step = 1 + Math.floor(Math.random() * (thoughts.length - 1));
    thought = (Math.max(0, thought) + step) % thoughts.length;
    thoughts[thought].classList.add("is-loud");
    thoughtAge = 0;
  }

  function hush() {
    thoughts[thought]?.classList.remove("is-loud");
    thought = -1;
    steer(null);
  }

  function begin() {
    playing = true;
    index = dwell = 0;
    offset = { x: 0, y: 0 };
    const first = local(words[0]);
    pointer = { x: first.left - 24, y: first.bottom + 40 };
    for (const w of words) {
      w.classList.remove("is-read", "is-current");
      w.style.removeProperty("--read");
    }
    words[0].classList.add("is-current");
    board.classList.add("is-playing");
    start.textContent = "Stop";
    status.textContent = "Hold the cursor on the underlined word until it fills. Arrow keys work too.";
    if (pullBox.checked) nextThought();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function end(message: string) {
    playing = false;
    cancelAnimationFrame(frame);
    hush();
    held.clear();
    board.classList.remove("is-playing");
    words[index]?.classList.remove("is-current");
    start.textContent = "Read it again";
    status.textContent = message;
  }

  // No time and no count of slips: Harry's projects do not keep score.
  function finish() {
    end(pullBox.checked ? `That was ${words.length} words. Try them again with the pull off.` : "The same words, with nothing pulling at you.");
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const speed = 280 * dt;
    if (held.has("ArrowLeft")) pointer.x -= speed;
    if (held.has("ArrowRight")) pointer.x += speed;
    if (held.has("ArrowUp")) pointer.y -= speed;
    if (held.has("ArrowDown")) pointer.y += speed;

    if (pullBox.checked) {
      thoughtAge += dt;
      if (thought < 0 || thoughtAge > DISTRACTION) nextThought();
    } else if (thought >= 0) hush();

    let cursor = { x: pointer.x + offset.x, y: pointer.y + offset.y };
    let target: Point | null = null;
    if (thought >= 0) {
      const t = local(thoughts[thought].querySelector<HTMLElement>("[data-prop]") ?? thoughts[thought]);
      target = { x: (t.left + t.right) / 2, y: (t.top + t.bottom) / 2 };
      steer(target);
    }
    // On a phone the finger cannot leave the screen to steer back, so the pull
    // must stay small enough that words at the edge can still be reached.
    const limit = Math.min(MAX_OFFSET, board.clientWidth * 0.1);
    offset = stepOffset(offset, cursor, target, dt, limit);
    cursor = { x: pointer.x + offset.x, y: pointer.y + offset.y };
    // The harder it is dragged, the more the cursor leans and lifts.
    cursorEl.style.transform = `translate(${cursor.x}px, ${cursor.y}px) rotate(${(offset.x / limit) * 16}deg)`;
    cursorEl.style.setProperty("--lift", String(Math.hypot(offset.x, offset.y) / limit));

    const w = local(words[index]);
    const inside =
      cursor.x > w.left - REACH && cursor.x < w.right + REACH &&
      cursor.y > w.top - REACH && cursor.y < w.bottom + REACH;
    dwell = Math.max(0, dwell + (inside ? dt : -dt * 0.5));
    words[index].style.setProperty("--read", String(Math.min(1, dwell / DWELL)));

    if (dwell >= DWELL) {
      words[index].classList.remove("is-current");
      words[index].classList.add("is-read");
      index++;
      dwell = 0;
        if (index === words.length) return finish();
      words[index].classList.add("is-current");
    }
    frame = requestAnimationFrame(tick);
  }

  start.addEventListener("click", () => (playing ? end("Stopped. The words are still yours to read.") : begin()));

  // The headline's links rest while the words are being read.
  board.addEventListener("click", (e) => {
    if (playing && (e.target as Element).closest(".passage a")) e.preventDefault();
  });

  addEventListener("pointermove", (e) => {
    if (!playing) return;
    const box = board.getBoundingClientRect();
    pointer = {
      x: e.clientX - box.left,
      // A finger hides what it touches, so the cursor rides above it.
      y: e.clientY - box.top - (e.pointerType === "touch" ? 56 : 0),
    };
  });

  addEventListener("keydown", (e) => {
    if (!playing) return;
    if (e.key === "Escape") return end("Stopped. The words are still yours to read.");
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      held.add(e.key);
    }
  });
  addEventListener("keyup", (e) => held.delete(e.key));
  addEventListener("blur", () => held.clear());
}
