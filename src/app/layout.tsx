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
  title: 'M87 Charters — Bus, Coaster & Van Hire in Nairobi',
  description:
    'Book vetted 14-seater executive vans, 33-seater Coasters, and 51-seater coaches in Nairobi. M87 Charters (by Messier 87) offers off-peak corporate shuttles, JKIA/SGR transfers, weddings, and event charters.',
  keywords: [
    'bus hire Nairobi',
    'coaster hire Nairobi',
    '33 seater coaster hire Kenya',
    '14 seater van hire Nairobi',
    'executive coach hire Kenya',
    'JKIA group transfer',
    'SGR Syokimau shuttle',
    'wedding bus hire Nairobi',
    'corporate shuttle Nairobi',
    'M87 Charters',
    'Messier 87',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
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
    title: 'M87 Charters — Executive Bus, Coaster & Van Hire in Nairobi',
    description:
      'Vetted 14-, 33-, and 51-seater buses on schedule across Nairobi, JKIA, SGR Syokimau, and neighboring counties. High-yield off-peak dispatch for fleet owners.',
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
  twitter: {
    card: 'summary_large_image',
    title: 'M87 Charters — Bus, Coaster & Van Hire in Nairobi',
    description:
      'Executive coaches on schedule. Zero idle off-peak hours. Private charters, JKIA/SGR transfers, and fleet dispatch in Nairobi, Kenya.',
    images: ['/assets/hero-coach.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE_URL}/#organization`,
  name: 'M87 Charters',
  legalName: 'Messier 87',
  url: SITE_URL,
  logo: `${SITE_URL}/assets/m87-logo.svg`,
  image: `${SITE_URL}/assets/hero-coach.jpg`,
  email: 'm87@bld.co.ke',
  priceRange: 'KES 7,500 - KES 48,000',
  alternateName: ['M87', 'Messier 87', 'Messier 87 Charters', 'M87 Charters Kenya'],
  description:
    'Nairobi B2B fleet utilization and private charter dispatch network connecting vetted 14-seater executive vans, 29–33 seater Coasters, and 45–51 seater coaches with corporate, institutional, airport, SGR, and event transport demand.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nairobi',
    addressRegion: 'Nairobi County',
    addressCountry: 'KE',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: -1.2921,
    longitude: 36.8219,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '06:00',
      closes: '21:00',
    },
  ],
  areaServed: [
    { '@type': 'City', name: 'Nairobi' },
    { '@type': 'AdministrativeArea', name: 'Kiambu County' },
    { '@type': 'AdministrativeArea', name: 'Machakos County' },
    { '@type': 'AdministrativeArea', name: 'Kajiado County' },
    { '@type': 'City', name: 'Naivasha' },
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'M87 Charters Fleet Tiers',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: '14-Seater Executive Van Hire (Nairobi & JKIA/SGR)',
          description: 'Air-conditioned 10–14 passenger executive vans for leadership teams, airport transfers, and city runs.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: '29–33 Seater Executive Coaster Hire (Nairobi)',
          description: 'Vetted Toyota Coasters for corporate staff shuttles, conferences, college trips, weddings, and real estate site visits.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: '45–51 Seater Highway Coach Hire (Kenya)',
          description: 'Full-size luxury coaches with luggage bays for delegations, SGR transfers, church camps, and county day-trips.',
        },
      },
    ],
  },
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
