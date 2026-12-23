import { useEffect, useRef, useState } from "react";

export interface Chapter {
  title: string;
  text: string;
  src: string;
  alt: string;
}

// The sticky scroll reveal pattern from Aceternity UI, written for this site.
export default function Chapters({ items }: { items: Chapter[] }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    root.current?.querySelectorAll("[data-index]").forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, []);

  return (
    <div className="chapters" ref={root}>
      <div className="chapters-stage" aria-hidden="true">
        {items.map((c, i) => <img key={c.title} src={c.src} alt="" className={i === active ? "is-active" : ""} />)}
      </div>
      <ol>
        {items.map((c, i) => (
          <li key={c.title} data-index={i} className={i === active ? "is-active" : ""}>
            <img src={c.src} alt={c.alt} loading="lazy" />
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
