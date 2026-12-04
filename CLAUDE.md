# Birthday Itinerary

A one-page, mobile-first itinerary for a birthday weekend in downtown NYC. Friends open it on their phones, scroll once, and know where to be. It has to look like a person with taste designed it.

## Status
- **Subway is the pick.** The final site lives in `app/(site)/` and is served at `/`. That's the link friends get.
- The four prototypes stay frozen at `/tabloid`, `/matchbook`, `/subway` and `/programme`, with the chooser at `/themes`. **Do not delete them**, because they become templates (see Open tasks). New work goes in `app/(site)/`, not `app/subway/`.
- Live on Vercel (repo anusha0712/birthday-itinerary, auto-deploys from main). All four days are built: Fri, Sat, Sun and Mon. Still waiting on a Sunday photo and the cake pickup details.
- Subway accuracy rule: bullets use real MTA trunk colors (`app/(site)/mta.ts`), and station names and lines must be real. F is orange, S is shuttle gray. Station coordinates come from MTA GTFS. When Saturday is built, give it a line that actually serves its neighborhood (the S shuttles never go downtown). Ask the user which line.

## Open tasks
- [ ] **Save all four themes as reusable event templates** (Tabloid, Matchbook, Subway, Programme). The user loves all of them and wants to reuse them for future events. This must happen BEFORE any theme is deleted in Phase 2. Rough shape:
  - Make each theme render purely from a data file. Pull the theme-specific copy (headlines, classifieds, cast list, transit announcements, captions) out of `page.tsx` into a per-theme copy file.
  - Make the person's name, the hero photo(s), the dates and the venues inputs.
  - Package them as a starter: either a templates repo or a `templates/` folder with one README per theme covering palette, fonts, required photos and the copy slots to fill in.
  - Keep the shared engine (`CrawlMap`, `useDayProgress`, `HalftoneImage`, `scripts/geo.mjs`) theme-agnostic, as it is now.

- [x] **Editable template for live tweaking.** Done: `/edit` (dev only) edits `data/itinerary.json` and `data/copy.json` live, and has an "Update maps" button that runs the geo script. Original note: The user wants to edit the text and details in real time and fine-tune them without touching code. For example, an edit mode or an editable data source that the page reads, so copy changes show up instantly. Do this after the days are built.

- [x] **Day bullets now spell BEER** (B, E, E, R, all real lines). Original note: The F and L day letters are fairly arbitrary. The user leans toward varied real line colors instead of letters tied to the day. Wait for the user before changing anything.

## Stack
- Next.js App Router with TypeScript. Plain CSS Modules plus CSS custom properties.
- **No Tailwind, no shadcn, no component kits, no icon libraries (Lucide, Heroicons, etc.).** If a glyph is needed, draw it as inline SVG in the theme's own visual language.
- Maps: MapLibre GL JS on OpenFreeMap vector tiles (no key). Each theme recolors the base style in its own `mapStyle.ts`.
- Geo data is precomputed, never fetched at runtime. Run `node scripts/geo.mjs` after editing venues in `data/itinerary.ts`. It writes `data/geo.json` (Nominatim geocode plus Valhalla pedestrian routes). Respect Nominatim's 1 req/s limit.
- Fonts come from `next/font/google`, scoped per theme layout.
- Content lives in `data/itinerary.json` (types in `data/itinerary.ts`) and the page text in `data/copy.json`. Themes render those files and never hardcode venue names, times or addresses. Edit them through `/edit` when running locally.

## Anti-slop rules (non-negotiable)
Anything on this list makes the site look vibecoded, so it gets cut.

**Visual**
- No gradients of any kind, including "subtle" ones and gradient text.
- No rounded corners. `border-radius: 0` everywhere, including map controls and markers. A deliberate circle (a subway bullet, a coaster) is allowed only when the real-world object is round.
- No drop shadows, glows, glassmorphism, `backdrop-filter`, blur, radial orbs or dot-grid backgrounds.
- No bento grids, no three feature cards in a row, no colored left-stripe callouts, no checkmark bullets, no "card with icon on top".
- No sparkle icons, animated arrows, emoji, or Lucide/Heroicons.
- No pure white (`#fff`) backgrounds, no purple-and-black, no neon, no generic pastels, no rainbow palettes.
- Fonts banned: Inter, Geist, Space Grotesk, Roboto, Arial, Fredoka, Nunito, Poppins.
- No hover-only effects. It's a phone site, so motion is scroll-linked or tap-triggered and has a reason to exist.
- No skeleton-loader shimmer gimmicks. Reserve space so nothing jumps.

**Copy**
- No em dashes. Use commas, periods, colons or parentheses.
- No "It's not X, it's Y." No "Get ready for...", "Unforgettable", "Elevate" or "Experience".
- No emoji. No exclamation-mark pileups.
- Write like a friend texting the group: specific, dry, a bit funny. Name real things (the street, the drink, the time).
- Run new copy past the `humanizer` skill before shipping.
- **Less text.** Headings can be cute. Body text only goes in if a friend actually needs it (where, when, how to get there). No filler taglines, no transit puns as body copy, no venue descriptions unless asked.
- **Sound like Anusha:** warm, casual, relaxed. Never bossy ("be on time", "eat something before"). Say "we'll", not "you must".
- **No home addresses on the page.** Name the neighborhood only.

**Before committing**, grep for violations:
```
grep -rnE "border-radius:\s*[1-9]|gradient|box-shadow|backdrop-filter|—|lucide|Inter\b" app components --include=*.css --include=*.tsx --include=*.ts
```

## Theme conventions
- Each theme folder contains `layout.tsx` (fonts), `page.tsx`, `theme.module.css` and `mapStyle.ts`.
- Colors are tokens on the theme root (`--paper`, `--ink`, `--accent`, ...). No raw hex inside rules.
- Shared behavior lives in `components/`: `CrawlMap`, `useDayProgress`, `HalftoneImage`. Themes pass in render props or class names. They do not fork the logic.

## UX floor
- Mobile first. Design at 390px, and check at 375 and 430, plus one desktop width.
- Touch targets are at least 44×44px. Body text is at least 16px. Contrast is at least 4.5:1.
- The sticky nav respects `env(safe-area-inset-top)`. Anchor jumps account for the nav height (`scroll-margin-top`).
- Maps use cooperative gestures (two fingers to pan) so the page scroll never gets trapped. Every stop has an "Open in Maps" link.
- Respect `prefers-reduced-motion`.
- No horizontal overflow: `document.documentElement.scrollWidth === innerWidth`.

## Verification (required before saying anything is done)
0. **Every build round**, not just the first: invoke the `ui-ux-pro-max` and `frontend-design` skills before changing UI. Afterwards, check visually as well as functionally: screenshot every touched section, and measure that boxes share left and right edges, that spacing follows the rhythm, that nothing looks unfinished, and that no line or border trails past its end.
1. `npm run build` is clean.
2. Run `npm run dev`. In Chrome (claude-in-chrome), at 375, 390 and 430 widths, for each touched route:
   - Screenshot the hero, the nav mid-scroll and the maps.
   - Tap every nav item.
   - Tap every map marker.
   - Scroll past the maps with one finger.
   - Read the console: zero errors.
3. Run the anti-slop grep above.
