# SkyCast — by Irfan Tanvir 91

![SkyCast — weather dashboard by Irfan Tanvir 91](screenshot.png)

A dark, glassy weather dashboard built with **React + Vite**. Search any city, use your
current location, and see current conditions, the next 24 hours and a 7-day forecast.

> **Heavy restyle by Irfan Tanvir 91** — rebuilt the original React 16 / CRA weather app
> from scratch: new UI, new data layer, new features. Based on
> [`gauravghai/weatherApp-Reactjs`](https://github.com/gauravghai/weatherApp-Reactjs) (MIT).
> See [Credits & licence](#credits--licence).

---

## What it does

- **Search with live suggestions** — type 2+ letters, pick from matching places (Open-Meteo geocoding, no key).
- **Use my location** — one click, via the browser's geolocation API.
- **Current conditions** — temperature, feels-like, condition, humidity, wind + direction, pressure, UV index, rain chance, sunrise/sunset.
- **Next 24 hours** — scrollable hourly strip with temperatures and rain probability.
- **7-day forecast** — daily high/low with a range bar scaled to the week.
- **°C / °F toggle** — remembered in `localStorage`.
- **Recent places** — your last 5 cities are saved locally.
- **Keyboard friendly** — arrow keys + Enter in the search box, visible focus states.
- **No API key** — data comes from [Open-Meteo](https://open-meteo.com), free for non-commercial use.

## Tech

| | |
|---|---|
| Framework | React 18 |
| Build tool | Vite 5 |
| Styling | Hand-written CSS (no UI kit) |
| Icons | Custom inline SVG components |
| Data | Open-Meteo forecast + geocoding API |
| State | React hooks + `localStorage` |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # preview the production build
```

No environment variables or API keys are needed.

## Project structure

```
src/
  App.jsx       # UI: search, hero, hourly strip, 7-day list
  weather.js    # Open-Meteo client, WMO code mapping, formatting helpers
  icons.jsx     # brand mark + weather + UI icons (inline SVG)
  styles.css    # full design system (dark glass theme, responsive)
  main.jsx
index.html
vite.config.js  # base: "./" so the build works from any sub-folder (GitHub Pages etc.)
```

## Deploy

The build is static and relative-pathed, so `dist/` can be dropped on GitHub Pages,
Netlify, Vercel or Cloudflare Pages as-is.

---

## Credits & licence

- **Original app:** [gauravghai/weatherApp-Reactjs](https://github.com/gauravghai/weatherApp-Reactjs) © 2020 Gaurav Ghai, MIT licence.
- **This version:** rewritten and redesigned by **Irfan Tanvir 91** (2026) — new React 18 + Vite codebase, new interface, Open-Meteo data layer, hourly and 7-day forecasts, geolocation, unit toggle, recent places, custom SVG icons.
- **Licence:** MIT — see [`LICENSE`](LICENSE). The original copyright notice is kept alongside the modifications notice, as the MIT licence requires.
