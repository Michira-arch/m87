import type { Metadata } from 'next';
import { Instrument_Serif, Manrope, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const SITE_URL = 'https://m87.bld.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'M87 Charters (by Messier 87) — Nairobi Fleet Dispatch & Executive Bus Charters',
  description:
    'M87 Charters by Messier 87 connects vetted Nairobi coaches, coasters, and executive vans with corporate, institutional, and event demand—unlocking off-peak yield for fleet owners.',
  keywords: [
    'M87 Charters',
    'Messier 87',
    'Nairobi bus charter',
    'corporate shuttle Nairobi',
    'off-peak fleet utilization Kenya',
    'coaster hire Nairobi',
    'executive coach hire Kenya',
  ],
  icons: {
    icon: '/assets/favicon.svg',
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'M87 Charters',
    title: 'M87 Charters (by Messier 87) — Nairobi Executive Bus Charters & Fleet Dispatch',
    description:
      "Executive buses on schedule. Zero idle off-peak hours. Nairobi's B2B fleet utilization and private charter network.",
    locale: 'en_KE',
    images: [
      {
        url: '/assets/hero-coach.jpg',
        width: 1376,
        height: 768,
        alt: 'M87 Charters executive coach on the Nairobi expressway at dusk',
      },
    ],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'M87 Charters',
  legalName: 'Messier 87',
  url: SITE_URL,
  logo: `${SITE_URL}/assets/m87-logo.svg`,
  email: 'm87@bld.co.ke',
  alternateName: ['M87', 'Messier 87 Charters', 'M87 Charters Kenya'],
  description:
    'Nairobi B2B fleet utilization and private charter dispatch network connecting vetted coaches, coasters, and executive vans with corporate, institutional, and event demand.',
  areaServed: {
    '@type': 'City',
    name: 'Nairobi',
    addressCountry: 'KE',
  },
  serviceType: [
    'Corporate Bus Charters',
    'Off-Peak Fleet Dispatch',
    'Institutional & Event Coach Hire',
    'Airport and SGR Group Transfers',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
