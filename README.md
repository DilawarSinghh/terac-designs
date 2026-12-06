# Terac · Get paid for your expertise

An interactive Terac prototype for experts and research teams. The homepage pairs animated glass sculptures with sample paid opportunities.

## Run the project

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To build and preview the production version, run `npm run build` followed by `npm start`. Configure static hosting to serve `index.html` for client-side routes.

| Route | Try it |
| --- | --- |
| `/` | Switch fields, open a featured study, and explore both workspaces. |
| `/expert` | Browse and apply to studies, check payouts, and flip the expert ID. |
| `/researcher` | Launch a study, move it between stages, search experts, review results, or download an invoice. |
| `/join` | Complete the four onboarding steps and open your new expert workspace. |

Use the theme button on any route. The site follows your system setting until you select a theme. Reduced-motion users get immediate image and card changes. Dashboard charts load in a separate bundle.

All study listings and dashboard data are illustrative. Applications, profile setup, study changes, review decisions, invitations, and preferences are stored in the browser. The prototype does not send emails, verify identities, process payouts, or charge anyone. Use sample information when testing the forms. The field artwork was generated for the demo. The homepage uses Terac’s official wordmark from terac.com.

## Project structure

- `src/Home.jsx` and `src/home.css` contain the homepage layout and field transitions.
- `src/Expert.jsx`, `src/Researcher.jsx`, and `src/Join.jsx` contain the interactive flows.
- `src/shared.jsx`, `src/Charts.jsx`, and `src/styles.css` contain the theme, common UI, charts, and design tokens.
