import type { Metadata, NextPage } from 'next';
import type { FC } from 'react';
import CTA from '@/components/molecules/CTA';
import Features from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import SectionHead from '@/components/molecules/SectionHead';
import {
  PiBrowser,
  PiEyeSlash,
  PiGithubLogo,
  PiListPlus,
  PiShieldCheck,
  PiVideoCamera,
} from 'react-icons/pi';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const GITHUB = 'https://github.com/hieudoanm/companion.youtube.com';
const EXTENSION = `${GITHUB}/tree/master/packages/extensions/browsers`;

const FEATURES = [
  {
    icon: PiEyeSlash,
    title: 'Hide Shorts everywhere',
    body: 'Shorts shelves, rail items, and guide entries are removed on every YouTube page. Opening a /shorts/ link shows a block notice instead — no more accidental doomscrolling.',
  },
  {
    icon: PiListPlus,
    title: 'Quick actions under the video',
    body: 'A Quick actions row appears under the watch-page player with Not interested and Save to Watch Later — one click instead of digging through menus.',
  },
  {
    icon: PiVideoCamera,
    title: 'Playlist params stripped',
    body: 'Watch URLs arrive clean: ?list= and ?index= params are removed the moment you open a video, so YouTube stops queuing the next autoplay item.',
  },
  {
    icon: PiShieldCheck,
    title: 'Local-only, minimal permissions',
    body: 'The extension only runs on youtube.com, works entirely in the page DOM, and asks for the minimum permissions. Open source — audit it yourself.',
  },
];

const STEPS = [
  {
    title: 'Install the extension',
    body: 'Grab the Chromium or Firefox build from the downloads page — or load the source build unpacked in developer mode.',
    snippet: 'youtube-companion → chrome://extensions → Load unpacked',
  },
  {
    title: 'Open youtube.com',
    body: 'The content script sweeps Shorts shelves and links on every page, and watches for SPA navigations so it keeps working as you browse.',
    snippet: 'content script → sweepShorts() → hidden',
  },
  {
    title: 'Watch a video',
    body: 'Playlist params are stripped from the URL and the Quick actions section appears under the player — Not interested and Save to Watch Later drive YouTube’s own menus.',
    snippet: '?list=…&index=… → stripped · quick actions → injected',
  },
];

const StepCard: FC<{ step: (typeof STEPS)[number]; index: number }> = ({
  step,
  index,
}) => (
  <article className="card border-base-300 bg-base-100 rounded-2xl border p-6">
    <span className="text-accent mb-2 block font-mono text-sm font-semibold">
      {String(index + 1).padStart(2, '0')}
    </span>
    <h3 className="text-base-content m-0 mb-2 text-lg font-bold">
      {step.title}
    </h3>
    <p className="text-base-content/60 text-sm">{step.body}</p>
    <code className="border-base-300 bg-base-200 text-base-content/60 mt-4 block overflow-x-auto rounded-lg border px-3 py-2 font-mono text-xs">
      {step.snippet}
    </code>
  </article>
);

const QuickActionsCard: FC = () => (
  <div className="border-base-300 bg-base-100 mx-auto w-full max-w-sm rounded-2xl border shadow-xl">
    <div className="border-base-300 flex items-center gap-4 border-b px-5 py-4">
      <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-lg">
        <PiEyeSlash className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <p className="text-base-content m-0 truncate text-base font-bold">
          YouTube Companion
        </p>
        <p className="text-base-content/50 m-0 truncate font-mono text-xs">
          quick actions · watch page
        </p>
      </div>
      <a
        href="/downloads/"
        className="text-primary ml-auto shrink-0 text-xs font-semibold">
        downloads ↗
      </a>
    </div>
    <div className="divide-base-300 divide-y">
      <div className="px-5 py-3">
        <p className="text-base-content/50 mt-0 mb-2 text-xs">
          youtube.com/watch?v=… — playlist params stripped
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="border-base-300 bg-base-200 text-base-content/80 rounded-full border px-3 py-1.5 text-xs font-medium">
            Not interested
          </span>
          <span className="border-base-300 bg-base-200 text-base-content/80 rounded-full border px-3 py-1.5 text-xs font-medium">
            Save to Watch Later
          </span>
        </div>
      </div>
      <div className="px-5 py-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-base-content/70 text-sm">Shorts shelf</span>
          <span className="text-success text-sm font-semibold">hidden</span>
        </div>
        <div className="bg-base-200 h-2 overflow-hidden rounded-full">
          <div className="bg-error h-full w-full rounded-full opacity-40" />
        </div>
        <p className="text-base-content/50 mt-1.5 mb-0 text-xs">
          removed on every page
        </p>
      </div>
      <div className="flex items-center gap-3 px-5 py-3">
        <PiBrowser className="text-base-content/40 h-4 w-4" />
        <span className="text-base-content/70 text-sm">
          Runs only on youtube.com
        </span>
        <span className="text-success ml-auto text-xs font-semibold">
          scoped
        </span>
      </div>
    </div>
  </div>
);

const HomePage: NextPage = () => (
  <main>
    <Hero
      title="YouTube, minus the Shorts."
      description="YouTube Companion is a free, open-source browser extension that hides Shorts everywhere and adds quick actions under every video — Not interested and Save to Watch Later, one click away."
      primary={{ label: 'Download the extension', href: '/downloads/' }}
      secondary={{ label: 'View source', href: GITHUB, external: true }}
      stats={[
        { value: 'MV2 + MV3', label: 'manifest builds' },
        { value: '2', label: 'browser families' },
        { value: 'MIT', label: 'open source' },
      ]}>
      <QuickActionsCard />
    </Hero>

    <section id="features" className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <Features
          title="What it does"
          description="Two jobs: keep Shorts out of your way, and put the actions you actually use one click under the video."
          features={FEATURES}
        />
      </div>
    </section>

    <section id="how-it-works" className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="How it works"
          description="A content script on youtube.com does the work — no accounts, no servers, no extra requests."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <StepCard key={step.title} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>

    <section className="py-20">
      <div className="mx-auto w-full max-w-3xl px-5">
        <div className="card border-base-300 bg-base-100 rounded-2xl border p-6 text-center">
          <div className="bg-accent/10 text-accent mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg">
            <PiGithubLogo className="h-6 w-6" />
          </div>
          <h3 className="text-base-content m-0 mb-2 text-lg font-bold">
            Open source, hackable
          </h3>
          <p className="text-base-content/60 mx-auto mb-4 max-w-md text-sm">
            TypeScript end to end — content script, DOM sweepers, and a
            shadow-DOM quick-actions panel. Issues and pull requests welcome.
          </p>
          <a
            href={EXTENSION}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline btn-sm">
            Browse the source
          </a>
        </div>
      </div>
    </section>

    <CTA
      title="Declutter YouTube."
      description="Install YouTube Companion and the next time you open youtube.com, Shorts are gone and the actions you want are already under the video."
      primary={{ label: 'Get the extension', href: '/downloads/' }}
      secondary={{ label: 'View source', href: GITHUB, external: true }}
    />
  </main>
);

export default HomePage;
