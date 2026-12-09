import type { Metadata } from 'next';
import type { FC } from 'react';
import { PiBrowser, PiGoogleChromeLogo } from 'react-icons/pi';
import { FaFirefox, FaSafari } from 'react-icons/fa';
import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download YouTube Companion — the free, open-source browser extension that hides YouTube Shorts and adds watch-page quick actions — for Chromium and Firefox.',
  alternates: { canonical: '/downloads/' },
};

const REPO = 'https://github.com/hieudoanm/companion.youtube.com';
const RELEASES = `${REPO}/releases/latest/download`;
const CELLS: DownloadCell[] = [
  {
    name: 'Chromium',
    icon: PiGoogleChromeLogo,
    desc: 'Chrome, Edge, Brave, Arc — Manifest V3 build.',
    assets: [
      { label: '.crx', href: `${RELEASES}/youtube-companion-v3.crx` },
      { label: '.zip', href: `${RELEASES}/youtube-companion-v3.zip` },
    ],
  },
  {
    name: 'Firefox',
    icon: FaFirefox,
    desc: 'Firefox and other WebExtensions-compatible browsers — Manifest V2 build.',
    assets: [
      { label: '.xpi', href: `${RELEASES}/youtube-companion-v2.xpi` },
      { label: '.zip', href: `${RELEASES}/youtube-companion-v2.zip` },
    ],
  },
  {
    name: 'Safari',
    icon: FaSafari,
    desc: 'Safari — WebExtension build for macOS.',
    assets: [
      {
        label: '.zip',
        href: `${RELEASES}/youtube-companion-safari.zip`,
      },
    ],
  },
];

const Downloads: FC = () => (
  <DownloadsTemplate
    title="Download YouTube Companion"
    tagline="A free, open-source browser extension that hides YouTube Shorts everywhere and adds quick actions under every video — Not interested and Save to Watch Later, one click away."
    releaseUrl={`${REPO}/releases/latest`}
    sections={[
      {
        icon: PiBrowser,
        title: 'Browsers Extensions',
        cells: CELLS,
        dropdown: true,
      },
    ]}
  />
);

export default Downloads;
