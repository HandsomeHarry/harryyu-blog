# harryyu.dev

Harry Yu's portfolio, aimed at game design and software engineering roles. Static Astro site with no
tracking, no third-party requests and no client framework. Every page reads fully without JavaScript.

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
| The reading minigame | `src/components/ReadingGame.astro`, `src/lib/reading-game.ts`, physics in `src/lib/pull.ts` |
| The nudge demo | `src/components/NudgeDemo.astro` |
| The 944 | `src/components/BackgroundCar.astro`, `src/lib/headlights.ts`, `src/lib/rain.ts`, `src/styles/car.css` |

## Design rules

- Pink (`--pull`) only marks something that is pulling at your attention.
- Blackboard green marks anything playable, and the system diagrams.
- Demos start only when the visitor asks.
- Placeholder copy does not ship. Leave a section out until it has real content.
- Use captured screenshots of the game, not AI-enhanced versions.

Old project and garage addresses redirect; see `astro.config.mjs`.
