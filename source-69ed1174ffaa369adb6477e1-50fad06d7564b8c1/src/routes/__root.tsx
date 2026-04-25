import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Timezone Atlas — World Time Zone Converter' },
      {
        name: 'description',
        content:
          'Convert time between any time zones instantly. Free world clock, meeting planner, and time zone converter for remote teams and global travelers.',
      },
      { name: 'keywords', content: 'time zone converter, world clock, meeting planner, timezone, UTC, GMT, time conversion' },
      { property: 'og:title', content: 'Timezone Atlas — World Time Zone Converter' },
      {
        property: 'og:description',
        content: 'The most user-friendly time zone converter. Convert time, plan meetings, and track world clocks — all in one place.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Timezone Atlas — World Time Zone Converter' },
      {
        name: 'twitter:description',
        content: 'Convert time between any time zones instantly. Free world clock and meeting planner.',
      },
      { name: 'robots', content: 'index, follow' },
      { name: 'theme-color', content: '#FAF7F2' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.ico' },
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
    ],
    scripts: [
      // Structured data for SEO
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Timezone Atlas',
          description: 'Free time zone converter and world clock',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        }),
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
