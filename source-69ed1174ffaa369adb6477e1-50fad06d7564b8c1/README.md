# Timezone Atlas

A production-grade, beautifully designed time zone converter web application built with TanStack Start and deployed on Netlify.

## Features

- **Time Zone Converter** — Convert any date/time between 34+ popular time zones instantly, with support for multiple destination zones simultaneously
- **World Clock** — Live, auto-updating clocks for 8 major global cities
- **Meeting Planner** — Visual business-hours overlap grid to find the best meeting window across multiple time zones
- **12h / 24h toggle** — Switch display formats globally
- **Monetization-ready** — Pre-wired Google AdSense placement zones (leaderboard 728×90) and newsletter signup

## Design

Luxury spa/frosted-glass aesthetic using:
- **Cormorant Garamond** display font (elegant serif)
- **DM Sans** body font (clean geometric sans)
- Warm ivory + gold palette (`#FAF7F2`, `#B8975A`)
- CSS `backdrop-filter: blur()` glass cards
- Marble-texture gradient backgrounds
- Smooth CSS animations with staggered entrance

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start (SSR) |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 + custom CSS |
| Language | TypeScript 5.7 (strict) |
| Deployment | Netlify |

## Running Locally

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:3000` (or `8888` via Netlify CLI).

```bash
# With Netlify CLI (recommended for full feature emulation)
netlify dev
```

## Monetization Setup

### Google AdSense
The `<AdBanner>` component renders placeholder zones in three locations:
1. **Top leaderboard** — above the header
2. **World Clock tab** — below the city grid
3. **Bottom leaderboard** — above the footer

To activate AdSense, replace the placeholder `<div>` inside each `AdBanner` with your `<ins class="adsbygoogle" ...>` tag and the AdSense init script.

### Newsletter
The newsletter form is pre-built with email validation. Wire it to your email provider (Mailchimp, ConvertKit, Netlify Forms, etc.) by updating the `handleSubmit` function in `TimeConverter.tsx`.

### Future Monetization Ideas
- **Pro tier** — Remove ads, unlock additional time zones, API access
- **Affiliate links** — Travel/VPN/remote work tools
- **Display ads** — Sidebar rectangle (300×250) on larger screens

## SEO

The `__root.tsx` includes:
- Full Open Graph and Twitter Card meta tags
- `application/ld+json` structured data (WebApplication schema)
- Descriptive `<title>` and `<meta name="description">`
- `robots: index, follow`
