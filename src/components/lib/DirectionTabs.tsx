// Adapted from Cult UI's DirectionAwareTabs (cult-ui.com), MIT. See CREDITS.md.
// Changed here: real tab semantics with arrow keys, site styles, and no blur.
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

export interface TabItem {
  label: string;
  src: string;
  alt: string;
  caption: string;
}

export default function DirectionTabs({ items, label }: { items: TabItem[]; label: string }) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [[active, direction], setState] = useState<[number, number]>([0, 1]);
  const go = (next: number) => next !== active && setState([next, next > active ? 1 : -1]);

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + items.length) % items.length;
    go(next);
    list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next].focus();
  };
  const item = items[active];

  return (
    <MotionConfig transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} reducedMotion="user">
      <div className="tabs">
        <div className="tab-list" role="tablist" aria-label={label} ref={list} onKeyDown={onKeyDown}>
          {items.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => go(i)}
            >
              {i === active && <motion.span layoutId={`${id}-bubble`} className="tab-bubble" />}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="tab-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
          <p>{item.caption}</p>
          <div className="tab-stage">
            <AnimatePresence custom={direction} mode="popLayout" initial={false}>
              <motion.img
                key={item.label}
                src={item.src}
                alt={item.alt}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: `${d * 60}%`, opacity: 0 }),
                  rest: { x: 0, opacity: 1 },
                  leave: (d: number) => ({ x: `${d * -60}%`, opacity: 0 }),
                }}
                initial="enter"
                animate="rest"
                exit="leave"
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
