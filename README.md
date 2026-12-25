# Kazi Hospital website

The website and staff desk of Khatoonbi Kazi Multispeciality Hospital, Bhiwandi.
Next.js 16, React 19, Tailwind 4. No animation or UI library.

The API is in [kk_backend](https://github.com/mdfakih/kk_backend), with the
[architecture](https://github.com/mdfakih/kk_backend/blob/main/docs/ARCHITECTURE.md),
[API contract](https://github.com/mdfakih/kk_backend/blob/main/docs/API.md) and
[deployment guide](https://github.com/mdfakih/kk_backend/blob/main/docs/DEPLOYMENT.md).

## Start

    npm install
    cp .env.example .env.local
    npm run dev                 # http://localhost:3000, needs the backend on port 4000

Node 24. Without the backend the pages still work from the bundled doctor list; booking asks visitors
to phone. `npm run dev` is slower than the real thing: to judge speed and animation use
`npm run build` and `npm start`.

## Checks

| Command | What it covers |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm test` | Types, rules, helpers, translations |
| `npm run build`, then `npm run test:e2e` | Whole journeys in a browser, accessibility, phone layout. Needs the API next to this folder, as `backend` or `kk_backend`, with `npm install` done |
| `npm start`, then `npm run perf` | Frame rate and loading |

The browser tests start their own servers with a database in memory and never touch your local data.

## The staff desk, `/staff`

| Role | Can do |
|---|---|
| Administrator | Everything below, and accounts |
| Front desk | Book for callers and walk-ins, confirm, move, correct, cancel, print the day list and slips, write to patients on WhatsApp, doctors' hours and leave, messages, QR posters |
| Doctor | Own patients: seen or missed. Own leave |

QR posters are made under `/staff/posters`: A3, A4, A5 or cards, in four languages, for booking any
doctor, one doctor or one speciality, the symptom guide, changing a booking, or feedback.

## Where things are

| Path | Holds |
|---|---|
| `src/app/(site)` | Public pages |
| `src/app/staff` | Staff desk |
| `src/app/api/[...path]` | The only way from the browser to the backend; allowed paths are in `src/lib/api/gateway.ts` |
| `src/components` | Grouped by feature: `home`, `booking`, `doctors`, `forms`, `staff`, `chrome` (header, footer), `ui` |
| `src/content` | Texts: specialities, symptom guide, patient guide, `i18n` for booking in English, Hindi, Marathi, Urdu |
| `src/lib/site.ts` | Name, address, phone numbers, menus |
| `public/brand`, `src/assets/photos` | Logo and photos |

## Things worth knowing

- **Doctors** come from the backend. `src/content/directory.json` is only the fallback; copy
  `backend/data/directory.json` over it after changing that file.
- **Visited pages stay alive.** Next hides a page you leave instead of removing it, so React state
  survives. Anything that must not be seen again uses `useLeave` (`src/hooks/useLeave.ts`).
- **Speed rules.** Animate only `transform` and `opacity`. Scroll effects are CSS scroll timelines, never
  scroll listeners. The woven heart lowers its own quality on slow devices, becomes a still picture if
  that is not enough, stops off screen, and respects "reduce motion".
- **The heart.** The logo on it is drawn from `src/assets/heart-mark.webp`, made by
  `scripts/heart-mark.mjs`. After a change to the hero, `scripts/artwork.mjs` photographs it again for
  shared links and posters.
- **Printing.** `PrintSheet` replaces the whole page on paper while it is mounted.
- **Colour.** Amber and charcoal come from the logo. Red means emergency and nothing else.
