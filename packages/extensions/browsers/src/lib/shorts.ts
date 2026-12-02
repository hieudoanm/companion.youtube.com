import { createLogger } from '../utils/log';

const log = createLogger('Shorts:');

export const HIDDEN_ATTR = 'data-ytc-hidden';

/**
 * Anchors that lead to Shorts — relative and absolute hrefs across the
 * youtube.com hosts the content script runs on.
 */
const SHORTS_LINK_SELECTOR = [
  'a[href^="/shorts"]',
  'a[href^="https://www.youtube.com/shorts"]',
  'a[href^="https://youtube.com/shorts"]',
  'a[href^="https://m.youtube.com/shorts"]',
].join(', ');

/**
 * YouTube custom elements that wrap a single feed/grid item or a whole
 * Shorts shelf. `closest()` picks the nearest ancestor, so a Shorts link
 * inside a normal shelf hides only its own item renderer — never the shelf.
 */
const ITEM_SELECTOR = [
  'ytd-rich-item-renderer',
  'ytd-grid-video-renderer',
  'ytd-reel-item-renderer',
  'ytd-playlist-video-renderer',
  'ytd-compact-video-renderer',
  'ytd-video-renderer',
  'ytd-reel-shelf-renderer',
  'ytd-rich-shelf-renderer',
  'ytd-guide-entry-renderer',
  'ytd-mini-guide-entry-renderer',
  'ytd-chip-cloud-chip-renderer',
].join(', ');

const YOUTUBE_HOST = /(^|\.)(youtube\.com|youtu\.be)$/;

export const isShortsHref = (href: string | null): boolean => {
  if (!href) return false;
  if (href.startsWith('/shorts')) return true;
  try {
    const url = new URL(href, 'https://www.youtube.com');
    return (
      YOUTUBE_HOST.test(url.hostname) && url.pathname.startsWith('/shorts')
    );
  } catch {
    return false;
  }
};

export const hideElement = (el: Element): void => {
  if (el.hasAttribute(HIDDEN_ATTR)) return;
  el.setAttribute(HIDDEN_ATTR, '');
  (el as HTMLElement).style.setProperty('display', 'none', 'important');
};

/**
 * Hide every feed item that links to a Short, plus standalone Shorts
 * shelves. Returns the number of newly hidden elements. Safe to call
 * repeatedly — already-hidden elements are skipped via HIDDEN_ATTR.
 */
export const sweepShorts = (root: ParentNode = document): number => {
  let hidden = 0;

  const links = root.querySelectorAll<HTMLAnchorElement>(
    SHORTS_LINK_SELECTOR
  );
  for (const link of links) {
    if (!isShortsHref(link.getAttribute('href'))) continue;
    const item = link.closest(ITEM_SELECTOR);
    if (item && !item.hasAttribute(HIDDEN_ATTR)) {
      hideElement(item);
      hidden += 1;
    }
  }

  // Shelves render their own markup; catch any that slipped through.
  for (const shelf of root.querySelectorAll('ytd-reel-shelf-renderer')) {
    if (!shelf.hasAttribute(HIDDEN_ATTR)) {
      hideElement(shelf);
      hidden += 1;
    }
  }

  if (hidden > 0) {
    log.info(`hid ${hidden} Shorts element(s)`);
  }
  return hidden;
};
