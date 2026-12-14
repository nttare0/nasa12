# NASA Explorer

A web application that explores NASA's amazing content using the NASA API — built with **Svelte 5**, Vite, **Tailwind CSS v4**, and **shadcn-svelte** UI components.

## Features

- Astronomy Picture of the Day (APOD) — browse previous/next days, view full size, video days open on NASA's site
- Past Images Gallery — browse the APOD archive by date range (up to 30 days)
- Mars Rover Photos — retired by NASA in October 2025; the page shows a notice
- Near Earth Objects (NEO) tracker — asteroids passing close to Earth's orbit
- Settings — manage your NASA API key (stored only in your browser)
- Light & dark theme — toggle in the header, remembered per browser

## Setup

1. The app works out of the box with a built-in API key — you can add your own free key from https://api.nasa.gov/ in the **Settings** tab if you prefer (stored only in your browser)
2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open the URL shown in your terminal (default: http://localhost:5173)
5. To use your own key, open the **Settings** tab and save it — it is stored only in your browser (localStorage).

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
  app.css                     — Tailwind entry + shadcn-svelte theme tokens
  lib/
    api.js                    — NASA API client
    utils.js                  — cn() helper + date / number formatting
    components/               — Header, States
    components/ui/            — shadcn-svelte components (button, card, input, badge, …)
    sections/                 — Apod, Gallery, Mars, NEO, Settings sections
components.json               — shadcn-svelte configuration
```

The UI is styled with [shadcn-svelte](https://www.shadcn-svelte.com/) components on top of Tailwind CSS v4. Add more components with:

```bash
npx shadcn-svelte@latest add <component>
```

## Navigation

- Sections are hash routes: `#/apod`, `#/gallery`, `#/mars`, `#/neo`, `#/settings`
- On the APOD page, use `←` / `→` arrow keys to browse days
- Press `G` anywhere to jump to the gallery
