# Tangle Pond

A minimalist generative Zentangle playground.

Drop simple geometric shapes onto a paper-like canvas. Each impact creates a ripple, while flowing patterns grow around the shapes as negative space.

## Product direction

- **Experience:** Drop → Impact → Ripple → Tangle → Customize → Replay
- **Visual style:** Minimal, warm paper-inspired workspace
- **Shape treatment:** Shapes become negative-space holes
- **Regeneration:** Continuous global regeneration with hybrid preservation of unaffected paths
- **Devices:** Responsive desktop, tablet, and mobile
- **Rendering:** SVG-first
- **Sharing:** Deterministic, event-based replay

## Planned stack

- React
- TypeScript
- Vite
- SVG rendering
- CSS animations
- Vitest (planned for engine tests)

## Development milestones

1. Foundation: responsive workspace, SVG canvas, shape placement, basic history
2. Impact experience: falling, impact, and ripple animations
3. Generator: negative-space masks, Waves pattern, hybrid path regeneration
4. Customization: patterns, colour, line settings, undo/redo
5. Export and replay: SVG/PNG export and deterministic event playback
6. Polish and deployment: responsive QA, accessibility, performance, sharing

## Getting started

```bash
npm install
npm run dev
```

## Project status

Initial project foundation. See the repository issues and commit history for implementation progress.
