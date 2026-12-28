import { createLogger } from '../../shared/logger';
import { HIDDEN_ATTR } from '../hide-shorts/shorts';

const log = createLogger('Watch:');

export const QUICK_ACTIONS_ID = 'ytc-quick-actions';

const STYLES = `
  :host { display: block; }
  .ytc-qa {
    margin: 12px 0;
    padding: 12px 14px;
    border: 1px solid #e5e5e5;
    border-radius: 12px;
    background: #f9f9f9;
    font-family: Roboto, Arial, sans-serif;
  }
  .ytc-qa h3 {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
    color: #606060;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ytc-qa .row { display: flex; flex-wrap: wrap; gap: 8px; }
  .ytc-qa button {
    appearance: none;
    border: 1px solid #d3d3d3;
    border-radius: 18px;
    background: #fff;
    color: #0f0f0f;
    font: 500 13px/1 Roboto, Arial, sans-serif;
    padding: 8px 14px;
    cursor: pointer;
  }
  .ytc-qa button:hover { background: #f2f2f2; }
  .ytc-qa button:disabled { opacity: 0.5; cursor: default; }
  .ytc-qa .status {
    margin: 8px 0 0;
    font-size: 12px;
    color: #606060;
    min-height: 0;
  }
  .ytc-qa .feed { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
  .ytc-qa .feed .item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
  }
  .ytc-qa .feed .title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #0f0f0f;
  }
  .ytc-qa .feed button { padding: 5px 10px; font-size: 12px; }
  .ytc-qa .feed .status { margin: 0; flex-basis: 100%; }
`;

const el = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const norm = (value: string | null | undefined): string =>
  (value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

const clickElement = (target: Element): void => {
  const inner = target.querySelector('button');
  (inner ?? target).dispatchEvent(new MouseEvent('click', { bubbles: true }));
};

const MENU_ITEM_SELECTOR = [
  'ytd-menu-popup-renderer ytd-menu-service-item-renderer',
  'ytd-menu-popup-renderer yt-list-item-view-model',
].join(', ');

/** Poll for a YouTube overflow-menu item whose label contains `text`. */
const waitForMenuItem = (
  doc: Document,
  text: string,
  timeoutMs = 2500
): Promise<HTMLElement | null> => waitForMenuChoice(doc, [text], timeoutMs);

/**
 * Poll until the open menu popup contains an item matching one of
 * `choices` (in priority order), or the deadline passes. Items may render
 * staggered, so a non-empty popup without a match keeps polling.
 */
const waitForMenuChoice = (
  doc: Document,
  choices: string[],
  timeoutMs = 2500
): Promise<HTMLElement | null> => {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const tryFind = (): void => {
      const items = doc.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR);
      for (const choice of choices) {
        for (const item of items) {
          if (norm(item.textContent).includes(choice)) {
            resolve(item);
            return;
          }
        }
      }
      if (Date.now() >= deadline) {
        resolve(null);
        return;
      }
      setTimeout(tryFind, 100);
    };
    tryFind();
  });
};

const ACTION_BUTTON_SELECTOR = [
  '#actions button',
  '#actions yt-icon-button',
  '#actions yt-button-renderer',
  '#top-level-buttons-computed button',
  '#top-level-buttons-computed yt-button-renderer',
  'ytd-watch-metadata button',
  'ytd-watch-metadata yt-button-renderer',
].join(', ');

const findButtonByLabel = (
  root: ParentNode,
  selector: string,
  match: (label: string) => boolean
): HTMLElement | null => {
  for (const candidate of root.querySelectorAll<HTMLElement>(selector)) {
    const label = norm(
      candidate.getAttribute('aria-label') ??
        candidate.getAttribute('title') ??
        candidate.textContent
    );
    if (label && match(label)) return candidate;
  }
  return null;
};

const findMoreActionsButton = (doc: Document): HTMLElement | null =>
  findButtonByLabel(doc, ACTION_BUTTON_SELECTOR, (label) =>
    label.includes('more actions')
  );

const findSaveButton = (doc: Document): HTMLElement | null =>
  findButtonByLabel(doc, ACTION_BUTTON_SELECTOR, (label) =>
    label.startsWith('save')
  );

/**
 * Drive YouTube's own UI: open the "More actions" menu and click
 * "Not interested". Returns false when the expected controls are absent
 * (page layout change or restricted embed).
 */
export const triggerNotInterested = async (
  doc: Document = document
): Promise<boolean> => {
  const more = findMoreActionsButton(doc);
  if (!more) {
    log.warn('more-actions button not found');
    return false;
  }
  clickElement(more);
  const item = await waitForMenuItem(doc, 'not interested');
  if (!item) {
    log.warn('"Not interested" menu item not found');
    return false;
  }
  clickElement(item);
  return true;
};

/**
 * Click YouTube's own "Save" button, then "Watch later" in the menu that
 * opens. Returns false when the controls are absent.
 */
export const triggerSaveToWatchLater = async (
  doc: Document = document
): Promise<boolean> => {
  const save = findSaveButton(doc);
  if (!save) {
    log.warn('Save button not found');
    return false;
  }
  clickElement(save);
  const item = await waitForMenuItem(doc, 'watch later');
  if (!item) {
    log.warn('"Watch later" menu item not found');
    return false;
  }
  clickElement(item);
  return true;
};

const CARD_MENU_SELECTOR = [
  '#menu yt-icon-button button',
  '#menu ytd-button-renderer button',
  '#menu button',
  'ytd-menu-navigation-renderer button',
].join(', ');

/** The ⋯ "Action menu" button on a feed video card. */
const findCardMenuButton = (card: Element): HTMLElement | null => {
  const candidates = card.querySelectorAll<HTMLElement>(
    `${CARD_MENU_SELECTOR}, button`
  );
  for (const candidate of candidates) {
    const label = norm(
      candidate.getAttribute('aria-label') ??
        candidate.getAttribute('title') ??
        candidate.textContent
    );
    if (label.includes('action menu') || label.includes('more actions')) {
      return candidate;
    }
  }
  return null;
};

const openCardMenu = (card: Element): boolean => {
  const button = findCardMenuButton(card);
  if (!button) {
    log.warn('card action-menu button not found');
    return false;
  }
  clickElement(button);
  return true;
};

/**
 * Feed-card variant of {@link triggerNotInterested}: opens the card's ⋯
 * menu and clicks "Not interested". Menus render at document level, so the
 * item lookup stays document-scoped.
 */
export const triggerCardNotInterested = async (
  card: Element,
  doc: Document = document
): Promise<boolean> => {
  if (!openCardMenu(card)) return false;
  const item = await waitForMenuItem(doc, 'not interested');
  if (!item) {
    log.warn('"Not interested" menu item not found');
    return false;
  }
  clickElement(item);
  return true;
};

/**
 * Feed-card variant of {@link triggerSaveToWatchLater}: opens the ⋯ menu,
 * then either clicks a direct "Watch later" item or goes through
 * "Save to playlist" → "Watch later".
 */
export const triggerCardSaveToWatchLater = async (
  card: Element,
  doc: Document = document
): Promise<boolean> => {
  if (!openCardMenu(card)) return false;

  let item = await waitForMenuChoice(doc, ['watch later'], 1500);
  if (!item) {
    item = await waitForMenuChoice(doc, ['save to playlist', 'save'], 1000);
    if (!item) {
      log.warn('save menu item not found');
      return false;
    }
    clickElement(item);
    item = await waitForMenuChoice(doc, ['watch later'], 2000);
    if (!item) {
      log.warn('"Watch later" submenu item not found');
      return false;
    }
  }
  clickElement(item);
  return true;
};

export interface QuickActionsHandle {
  element: HTMLElement;
  destroy(): void;
  /** Re-sync dynamic content (feed rows) without rebuilding the panel. */
  refresh?(): void;
}

const findInsertAnchor = (
  doc: Document
): { node: Element; position: 'before' | 'after' | 'append' } | null => {
  const below = doc.querySelector('ytd-watch-flexy #below');
  if (below) return { node: below, position: 'before' };
  const player = doc.querySelector('ytd-watch-flexy #player');
  if (player) return { node: player, position: 'after' };
  const metadata = doc.querySelector('ytd-watch-flexy ytd-watch-metadata');
  if (metadata) return { node: metadata, position: 'before' };
  const flexy = doc.querySelector('ytd-watch-flexy');
  if (flexy) return { node: flexy, position: 'append' };
  return null;
};

const runAction = async (
  action: 'not-interested' | 'save',
  status: HTMLElement,
  buttons: NodeListOf<HTMLButtonElement>
): Promise<void> => {
  for (const b of buttons) b.disabled = true;
  status.textContent = 'Working…';
  status.hidden = false;
  const ok =
    action === 'not-interested'
      ? await triggerNotInterested()
      : await triggerSaveToWatchLater();
  status.textContent = ok
    ? action === 'not-interested'
      ? 'Feedback sent — YouTube will show fewer videos like this.'
      : 'Saved to Watch Later.'
    : 'Could not find the YouTube menu — use the ••• menu under the video instead.';
  for (const b of buttons) b.disabled = false;
};

/**
 * Inject the "Quick actions" section under the watch-page player.
 * Rendered inside a shadow root so page styles cannot leak in.
 */
export const injectQuickActions = (
  doc: Document = document
): QuickActionsHandle | null => {
  const existing = doc.getElementById(QUICK_ACTIONS_ID);
  if (existing) {
    return { element: existing, destroy: () => existing.remove() };
  }

  const anchor = findInsertAnchor(doc);
  if (!anchor) {
    log.warn('no watch-page anchor found for quick actions');
    return null;
  }

  const host = el(doc, 'div');
  host.id = QUICK_ACTIONS_ID;

  const shadow = host.attachShadow({ mode: 'open' });
  const style = doc.createElement('style');
  style.textContent = STYLES;
  const section = el(doc, 'section', 'ytc-qa');
  section.appendChild(el(doc, 'h3', undefined, 'Quick actions'));

  const row = el(doc, 'div', 'row');
  const notInterestedBtn = el(doc, 'button', undefined, 'Not interested');
  const saveBtn = el(doc, 'button', undefined, 'Save to Watch Later');
  notInterestedBtn.type = 'button';
  saveBtn.type = 'button';
  row.append(notInterestedBtn, saveBtn);

  const status = el(doc, 'p', 'status');
  status.hidden = true;

  section.append(row, status);
  shadow.append(style, section);

  const buttons = section.querySelectorAll<HTMLButtonElement>('button');
  notInterestedBtn.addEventListener('click', () => {
    void runAction('not-interested', status, buttons);
  });
  saveBtn.addEventListener('click', () => {
    void runAction('save', status, buttons);
  });

  if (anchor.position === 'before') {
    anchor.node.before(host);
  } else if (anchor.position === 'after') {
    anchor.node.after(host);
  } else {
    anchor.node.appendChild(host);
  }

  log.info('quick actions injected');
  return {
    element: host,
    destroy: () => host.remove(),
  };
};

export const FEED_ACTIONS_LIMIT = 10;
const FEED_ITEM_SELECTOR = 'ytd-rich-item-renderer';

const FEED_TITLE_SELECTORS = [
  '#video-title',
  '#video-title-link',
  'h3 a',
  'a#thumbnail',
];

const feedItemTitle = (item: Element): string => {
  for (const selector of FEED_TITLE_SELECTORS) {
    const titleEl = item.querySelector<HTMLElement>(selector);
    if (!titleEl) continue;
    const text = (
      titleEl.getAttribute('aria-label') ??
      titleEl.getAttribute('title') ??
      titleEl.textContent ??
      ''
    )
      .replace(/\s+/g, ' ')
      .trim();
    if (text) return text;
  }
  return 'Untitled video';
};

const feedItems = (doc: Document): HTMLElement[] =>
  Array.from(doc.querySelectorAll<HTMLElement>(FEED_ITEM_SELECTOR))
    .filter(
      (item) =>
        !item.hasAttribute(HIDDEN_ATTR) && !item.closest(`[${HIDDEN_ATTR}]`)
    )
    .slice(0, FEED_ACTIONS_LIMIT);

const findFeedAnchor = (
  doc: Document
): { node: Element; position: 'before' | 'prepend' } | null => {
  const first = doc.querySelector(FEED_ITEM_SELECTOR);
  if (first && !first.hasAttribute(HIDDEN_ATTR)) {
    return { node: first, position: 'before' };
  }
  const contents = doc.querySelector('ytd-browse #contents');
  if (contents) return { node: contents, position: 'prepend' };
  return null;
};

const feedRow = (doc: Document, item: Element): HTMLElement => {
  const row = el(doc, 'div', 'item');
  const title = feedItemTitle(item);
  const titleEl = el(doc, 'span', 'title', title);
  titleEl.title = title;

  const notInterestedBtn = el(doc, 'button', undefined, 'Not interested');
  const saveBtn = el(doc, 'button', undefined, 'Save');
  notInterestedBtn.type = 'button';
  saveBtn.type = 'button';

  const status = el(doc, 'span', 'status');
  status.hidden = true;

  const run = async (
    action: 'not-interested' | 'save',
    trigger: (card: Element, doc: Document) => Promise<boolean>
  ): Promise<void> => {
    notInterestedBtn.disabled = true;
    saveBtn.disabled = true;
    status.hidden = false;
    status.textContent = 'Working…';
    const ok = await trigger(item, doc);
    status.textContent = ok
      ? action === 'not-interested'
        ? 'Feedback sent.'
        : 'Saved to Watch Later.'
      : 'Menu not found — use the ⋯ menu on the video instead.';
    notInterestedBtn.disabled = false;
    saveBtn.disabled = false;
  };

  notInterestedBtn.addEventListener('click', () => {
    void run('not-interested', triggerCardNotInterested);
  });
  saveBtn.addEventListener('click', () => {
    void run('save', triggerCardSaveToWatchLater);
  });

  row.append(titleEl, notInterestedBtn, saveBtn, status);
  return row;
};

const feedRowItems = new WeakMap<HTMLElement, Element[]>();

/** Rebuild the feed rows only when the visible item set changes. */
const syncFeedRows = (
  doc: Document,
  list: HTMLElement,
  items: Element[]
): void => {
  const prev = feedRowItems.get(list) ?? [];
  if (
    prev.length === items.length &&
    prev.every((item, i) => item === items[i])
  ) {
    return;
  }
  feedRowItems.set(list, items);
  list.replaceChildren(...items.map((item) => feedRow(doc, item)));
};

/**
 * Inject the "Quick actions" section at the top of the feed: one row per
 * visible video with per-card Not interested / Save buttons that drive
 * that card's ⋯ menu. Rows re-sync via `refresh()` as the feed lazy-loads.
 */
export const injectFeedQuickActions = (
  doc: Document = document
): QuickActionsHandle | null => {
  const items = feedItems(doc);
  const existing = doc.getElementById(QUICK_ACTIONS_ID);

  if (existing) {
    const list = existing.shadowRoot?.querySelector('.feed');
    if (list) {
      if (items.length > 0) syncFeedRows(doc, list as HTMLElement, items);
      return {
        element: existing,
        destroy: () => existing.remove(),
        refresh: () => {
          const current = feedItems(doc);
          if (current.length > 0)
            syncFeedRows(doc, list as HTMLElement, current);
        },
      };
    }
    return { element: existing, destroy: () => existing.remove() };
  }

  if (items.length === 0) {
    log.warn('no feed items for quick actions');
    return null;
  }

  const anchor = findFeedAnchor(doc);
  if (!anchor) {
    log.warn('no feed anchor found for quick actions');
    return null;
  }

  const host = el(doc, 'div');
  host.id = QUICK_ACTIONS_ID;

  const shadow = host.attachShadow({ mode: 'open' });
  const style = doc.createElement('style');
  style.textContent = STYLES;
  const section = el(doc, 'section', 'ytc-qa');
  section.appendChild(el(doc, 'h3', undefined, 'Quick actions'));

  const list = el(doc, 'div', 'feed');
  syncFeedRows(doc, list, items);
  section.appendChild(list);

  shadow.append(style, section);

  if (anchor.position === 'before') {
    anchor.node.before(host);
  } else {
    (anchor.node as HTMLElement).insertBefore(host, anchor.node.firstChild);
  }

  log.info('feed quick actions injected');
  return {
    element: host,
    destroy: () => host.remove(),
    refresh: () => {
      const current = feedItems(doc);
      if (current.length > 0) syncFeedRows(doc, list, current);
    },
  };
};
