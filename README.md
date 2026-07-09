# Risk Categorization Tool

An interactive, browser-based companion to the **Coalition for Health AI (CHAI) Risk
Categorization Tool (v3)**. It helps health systems of any size evaluate the
**Life & Patient Safety** and **Technology & Data** risks of a health AI solution *before* it is
deployed.

> 🔗 **Live site:** https://anthonycdidonato.github.io/chai-risk-categorization-tool/

The tool guides a team through **19 risk modifiers** across two domains, scoring each as
**Low / Medium / High** (or *N/A* / *Need More Info*), capturing rationale and evidence, and
producing a summary that flags any high-risk dimensions for a deeper assessment.

---

## Features

- **Overview** — CHAI's four-phase risk-management model and how to score.
- **All Risk Modifiers** — a searchable snapshot of every modifier and its Low/Medium/High
  definitions, so a team can read them end-to-end before scoring.
- **Assessment** — score each modifier by selecting a definition; add rationale, optional
  multi-rater team tallies, and a final response.
- **Evidence uploads** — attach PDFs, spreadsheets, surveys, reports, and images to any modifier.
- **Summary** — an at-a-glance risk profile that surfaces High-risk modifiers and recommended
  actions, plus per-domain result tables.
- **Save for Later** — assessments are saved in your browser and listed under *Saved*.
- **Share with Colleagues** — generate a link that encodes the full assessment, or export/import
  a JSON file for full fidelity (including a colleague's copy).
- **Print / Save as PDF** — a clean printable summary.

## Privacy by design

There is **no backend**. Everything you enter — ratings, notes, and uploaded evidence — is stored
only in your browser (`localStorage` for the record, `IndexedDB` for files). Nothing is transmitted
to a server, so PHI-adjacent evidence never leaves your device. Sharing is explicit and
user-initiated (a link or an exported file).

## Tech stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) for build/dev
- Zero runtime dependencies beyond React — no analytics, no trackers
- Deployed to **GitHub Pages** via GitHub Actions

## Local development

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check and build to ./dist
npm run preview  # preview the production build
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and publishes
`./dist` to GitHub Pages. To enable it once: **Settings → Pages → Build and deployment → Source:
GitHub Actions**.

The Vite `base` is set to `/chai-risk-categorization-tool/` to match the repository name. If you
fork or rename, update `base` in [`vite.config.ts`](vite.config.ts) (or set the `VITE_BASE`
environment variable).

## Attribution

Content is adapted from the **CHAI Risk Categorization Tool** User Guide (June 2026), produced by
the Coalition for Health AI Risk Work Group. This application is an unofficial interactive
implementation intended to make the tool easier to use.

This tool supports early AI governance and does **not** produce a single risk score — it highlights
key dimensions of risk to guide further assessment, mitigation, and monitoring. If your AI solution
qualifies as Software as a Medical Device (SaMD), follow FDA regulations and guidance.

Coalition for Health AI · [chai.org](https://chai.org) · admin@chai.org
