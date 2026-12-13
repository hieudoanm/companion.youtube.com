import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('youtube-theme');if(!t){t='youtube-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/companion.youtube.com';
const BASE =
  process.env.NODE_ENV === 'production' ? '/companion.youtube.com' : '';
// next/image with unoptimized does not apply basePath — mirror next.config.ts.
const LOGO =
  process.env.NODE_ENV === 'production'
    ? '/companion.youtube.com/logo.svg'
    : '/logo.svg';

const NAV_LINKS = [
  { label: 'Docs', href: '/docs/' },
  { label: 'Downloads', href: '/downloads/' },
];

const DESCRIPTION =
  'YouTube Companion — a free, open-source browser extension that hides YouTube Shorts everywhere and adds watch-page quick actions (Not interested, Save to Watch Later) plus playlist-param cleanup. Manifest V2 and V3 builds for Chromium and Firefox.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/companion.youtube.com/'),
  title: {
    default: 'YouTube Companion',
    template: '%s — YouTube Companion',
  },
  description: DESCRIPTION,
  keywords: [
    'Youtube',
    'youtube.com',
    'Youtube Shorts blocker',
    'hide Youtube Shorts',
    'browser extension',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'personal',
  openGraph: {
    siteName: 'YouTube Companion',
    type: 'website',
    title: 'YouTube Companion',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/companion.youtube.com/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'YouTube Companion',
      url: 'https://hieudoanm.github.io/companion.youtube.com/',
      description: DESCRIPTION,
    },
    {
      '@type': 'WebApplication',
      name: 'YouTube Companion',
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Chrome, Edge, Firefox',
      description:
        'Open-source browser extension that hides YouTube Shorts everywhere and adds watch-page quick actions — Not interested, Save to Watch Later — plus playlist-param cleanup.',
      codeRepository: 'https://github.com/hieudoanm/companion.youtube.com',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="youtube-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
    <body className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="YouTube Companion"
        logoSrc={LOGO}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="YouTube Companion"
        tagline="YouTube Companion · MIT licensed"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
