# Birthday Ride

A one-page, mobile-first itinerary for Anusha's birthday weekend, styled as an NYC subway line.

## Run it locally

```bash
npm install      # also copies the MapLibre map worker into public/maplibre
npm run dev -- -p 3123
```

- Site: http://localhost:3123/
- Editor: http://localhost:3123/edit. Edit any text, the hero photo framing and the bars. Changes save to `data/*.json` as you type. The editor only works locally; it does not exist on the deployed site.

## Content

| File | What it holds |
| --- | --- |
| `data/itinerary.json` | Days, events, venues, bars, train directions |
| `data/copy.json` | Page text and the hero photo |
| `data/geo.json` | Precomputed map pins and walking routes. Regenerate with `npm run geo` (or the editor's Update maps button) after changing an address. |

## Deploy (Vercel)

Import the GitHub repo into Vercel. There's nothing to configure: the framework preset is Next.js, and the build command is `npm run build`.

- The site is set to `noindex`, so search engines won't list it. Share the link directly.
- The four theme prototypes (`/tabloid`, `/matchbook`, `/subway`, `/programme`, `/themes`) stay in the repo as templates. They return 404 in production unless you set the env var `SHOW_THEMES=1`.
