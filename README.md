# NASA Explorer

A web application that explores NASA's amazing content using the NASA API — rebuilt with **Svelte 5** and Vite.

## Features

- Astronomy Picture of the Day (APOD) — browse previous/next days, watch videos, view full size
- Past Images Gallery — browse the APOD archive by date range (up to 30 days)
- Mars Rover Photos — Curiosity, Opportunity and Spirit by camera and date
- Near Earth Objects (NEO) tracker — asteroids passing close to Earth's orbit

## Setup

1. Get a free API key from https://api.nasa.gov/ (optional — a demo key works with lower rate limits)
2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open the URL shown in your terminal (default: http://localhost:5173)
5. Paste your API key in the bar at the top and click **Save** — it is stored only in your browser (localStorage).

## Production build

```bash
npm run build
npm run preview
```

The production build is output to `dist/` as a static site you can deploy anywhere (Vercel, Netlify, GitHub Pages, etc.).

## Project structure

```
src/
  App.svelte                  — shell, hash routing, API key state
  app.css                     — global design system (dark space theme)
  lib/
    api.js                    — NASA API client
    utils.js                  — date / number formatting helpers
    components/               — Header, ApiKeyBar, Starfield, states, Footer
    sections/                 — Apod, Gallery, Mars, NEO sections
```

## Navigation

- Sections are hash routes: `#/apod`, `#/gallery`, `#/mars`, `#/neo`
- On the APOD page, use `←` / `→` arrow keys to browse days
- Press `G` anywhere to jump to the gallery
