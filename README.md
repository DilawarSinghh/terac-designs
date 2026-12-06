# Terac · Verified. Matched. Paid.

An interactive Terac prototype for experts and research teams. The homepage follows expertise from verification to matching and payout through a procedural 3D particle scene.

## Run the project

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To build and preview the production version, run `npm run build` followed by `npm start`. Configure static hosting to serve `index.html` for client-side routes.

| Route | Try it |
| --- | --- |
| `/` | Scroll through the particle sequence, choose a field, and explore both workspaces. |
| `/expert` | Browse and apply to studies, check payouts, and flip the expert ID. |
| `/researcher` | Launch a study, move it between stages, search experts, review results, or download an invoice. |
| `/join` | Complete the four onboarding steps and open your new expert workspace. |

Use the theme button on any route. The site follows your system setting until you select a theme. Reduced-motion users get static particle artwork and immediate transitions. The 3D scene and dashboard charts load in separate bundles.

All dashboard data, quotes, and testimonials are illustrative. Applications, profile setup, study changes, review decisions, invitations, and preferences are stored in the browser. The prototype does not send emails, verify identities, process payouts, or charge anyone. Use sample information when testing the forms. The headline figures and availability message follow the design brief. The portraits were generated for the demo, and the particle shapes are generated in code.

## Project structure

- `src/Home.jsx` contains the homepage chapters and annotated ScrollTrigger timeline.
- `src/ParticleScene.jsx`, `src/ParticleFallback.jsx`, and `src/particle-geometry.js` render the shared procedural shapes in WebGL and 2D.
- `src/Expert.jsx`, `src/Researcher.jsx`, and `src/Join.jsx` contain the interactive flows.
- `src/shared.jsx`, `src/Charts.jsx`, and `src/styles.css` contain the theme, common UI, charts, and design tokens.
