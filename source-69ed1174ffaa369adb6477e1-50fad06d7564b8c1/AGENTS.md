# AGENTS.md

Project architecture overview for AI agents and developers.

## Project Overview

**Timezone Atlas** — A premium time zone converter web app with world clock, meeting planner, and monetization zones. Built with TanStack Start on Netlify.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 + custom CSS variables |
| Language | TypeScript 5.7 (strict mode) |
| Deployment | Netlify |

## Directory Structure

```
src/
  components/
    TimeConverter.tsx    # Entire app UI: converter, world clock, meeting planner, ads, newsletter
  routes/
    __root.tsx           # HTML shell, SEO meta tags, structured data (ld+json)
    index.tsx            # Home route — renders TimeConverterApp
  styles.css             # Design tokens (CSS vars), glass card styles, animations, fonts
  router.tsx             # TanStack Router setup with scroll restoration
public/
  favicon.ico
netlify.toml             # Build config: vite build → dist/client
```

## File-Based Routing (TanStack Router)

Routes are defined by files in `src/routes/`:
- `__root.tsx` - Root layout wrapping all pages
- `index.tsx` - Route for `/`
- `api.*.ts` - Server API endpoints

## Key Architecture Decisions

### Single Component File
All UI lives in `TimeConverter.tsx` for simplicity. If the app grows, split into separate files:
- `components/WorldClock.tsx`
- `components/MeetingPlanner.tsx`
- `components/AdBanner.tsx`

### Timezone Conversion Logic
Uses the `Intl.DateTimeFormat` / `Date.toLocaleString` API exclusively — no external timezone libraries. Keeps bundle lean. The `getOffsetMinutes()` function computes offset deltas at a reference date.

### Styling Approach
- **CSS custom properties** in `:root` for all design tokens (never hardcode color hex in components)
- **Tailwind v4** for utility classes
- **Custom CSS classes** (`.glass-card`, `.btn-gold`, `.tz-select`, `.ad-zone`) for reusable styled patterns
- **Google Fonts** (Cormorant Garamond + DM Sans) loaded via `@import` in `styles.css`

### Monetization Zones
`<AdBanner>` is a placeholder component with `role="complementary"` and dashed-border styling. Active in three locations:
1. Top of page (before header)
2. World Clock tab (below city grid)
3. Bottom of main content

To activate Google AdSense, replace the inner `<div>` in `AdBanner` with `<ins class="adsbygoogle">` tags.

### SEO
Structured data, Open Graph, and Twitter Card meta are set in `src/routes/__root.tsx` via TanStack Router's `head()` config.

## Conventions

- **TypeScript strict mode** — all types explicit, no `any`
- **`var(--token)`** for colors — never raw hex in JSX style props
- **Animation delays** — use `${index * 60}ms` pattern for staggered entrance
- **`detectLocalZone()`** wraps `Intl.DateTimeFormat().resolvedOptions().timeZone` with try/catch fallback to `'UTC'`
- **No external date libraries** — keep bundle lean, use native Intl API
- Components: PascalCase; Utilities/hooks: camelCase; Routes: kebab-case files

## Adding a New Feature

1. Add a new tab entry to the `TABS` array in `TimeConverterApp`
2. Render the new component conditionally: `{currentTab === 'new' && <NewFeature />}`
3. Build the component in `TimeConverter.tsx` or a new file in `src/components/`

## Development Commands

```bash
npm run dev      # Start dev server (port 3000)
netlify dev      # Netlify CLI dev (port 8888, recommended)
npm run build    # Production build
```
