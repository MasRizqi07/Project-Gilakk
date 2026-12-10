import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: "DEVIL'S INCARNATE // LINXX_AVO: Reverend Insanity 3D Experience",
    template: '%s // LINXX_AVO',
  },
  description:
    'An interactive 3D WebGL dark editorial experience featuring depth-parallax displacement, cursor-driven dappled light, and interactive Gu relic geometry.',
  keywords: ['Reverend Insanity', 'Fang Yuan', 'LINXX', 'WebGL', 'Three.js', 'React Three Fiber'],
  applicationName: "DEVIL'S INCARNATE",
  authors: [{ name: 'LINXX_AVO' }],
  creator: 'LINXX_AVO',
  publisher: 'LINXX_AVO',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    title: "DEVIL'S INCARNATE // LINXX_AVO",
    description: 'An interactive 3D archival web experience inspired by Reverend Insanity.',
    images: [{ url: '/assets/character-hero.jpg', width: 736, height: 736, alt: 'Fang Yuan monochrome portrait over calligraphy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "DEVIL'S INCARNATE // LINXX_AVO",
    description: 'An interactive 3D archival web experience inspired by Reverend Insanity.',
    images: ['/assets/character-hero.jpg'],
  },
  icons: {
    icon: '/favicon.svg',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#08080A',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Use stylesheet link with display=swap so builds stay deterministic offline while loading web fonts online. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="bg-void text-parchment font-sans antialiased selection:bg-crimson selection:text-void">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
