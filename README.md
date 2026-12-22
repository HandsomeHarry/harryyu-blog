# harryyu.dev

Harry Yu's portfolio, aimed at game design and software engineering roles. Static Astro site with no
tracking and no third-party requests. React loads only for the interactive pieces. Every page reads fully without JavaScript.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm test
```

Vercel builds and deploys the site from the default branch.

## Where things live

| What | Where |
| ---- | ----- |
| Homepage copy | `src/pages/index.astro` |
| Case studies | `src/pages/work/*.astro`, images in `src/assets/` |
| Experience, awards, education, skills | `src/data/resume.ts` (keep in step with `public/HarryYu_Resume_*.pdf`) |
| Garage log | `src/data/garage.ts` |
| Colors, type and layout | `src/styles/global.css` |
| Interactive pieces (React) | `src/components/islands/`, library components in `src/components/lib/`, sources and licenses in `CREDITS.md` |
| The reading minigame | `src/components/Hero.astro` (homepage headline), `src/components/ReadingGame.astro`, its props in `Thoughts.astro`, `src/lib/reading-game.ts`, physics in `src/lib/pull.ts` |
| The dance-pad horse | `src/components/HorsePad.astro`, rules in `src/lib/horse.ts` |
| The Companion Cube desktop | `src/components/islands/CubeDesktop.tsx`, rules in `src/lib/cube.ts` |
| The nudge demo | `src/components/NudgeDemo.astro` |
| The 944 | `src/components/BackgroundCar.astro`, `src/lib/headlights.ts`, `src/lib/rain.ts`, `src/styles/car.css` |

## Design rules

- Amber (`--pull`) only marks something lit, or pulling at your attention.
- Headlines are Jost, text is Atkinson Hyperlegible. Colors stay warm and low in saturation.
- No glows, no scores, no percentages.
- Demos start only when the visitor asks.
- Placeholder copy does not ship. Leave a section out until it has real content.
- Use captured screenshots of the game, not AI-enhanced versions.

Old project and garage addresses redirect; see `astro.config.mjs`.
