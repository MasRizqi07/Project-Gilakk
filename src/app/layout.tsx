import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: "DEVIL'S INCARNATE // LINXX_AVO — Reverend Insanity 3D Experience",
    template: '%s // LINXX_AVO',
  },
  description:
    'An interactive 3D WebGL dark editorial experience featuring 2.5D depth-parallax displacement, dynamic gobo dappled lighting, and kinetic brutalist typography.',
  keywords: ['Reverend Insanity', 'Fang Yuan', 'LINXX', 'WebGL', 'Three.js', 'React Three Fiber', 'Awwwards'],
  applicationName: 'DEVIL’S INCARNATE',
  authors: [{ name: 'LINXX_AVO' }],
  creator: 'LINXX_AVO',
  publisher: 'LINXX_AVO',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    title: "DEVIL'S INCARNATE // LINXX_AVO",
    description: 'A dark interactive 3D editorial experience inspired by Reverend Insanity.',
    images: [{ url: '/assets/character-hero.jpg', width: 1600, height: 1200, alt: 'Fang Yuan cinematic portrait' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "DEVIL'S INCARNATE // LINXX_AVO",
    description: 'A dark interactive 3D editorial experience inspired by Reverend Insanity.',
    images: ['/assets/character-hero.jpg'],
  },
  icons: {
    icon: '/assets/noise-texture.png',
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
      <body className="bg-void text-parchment antialiased selection:bg-crimson selection:text-black">
        {children}
      </body>
    </html>
  );
}

