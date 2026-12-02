import { createLogger } from '../utils/log';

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
): Promise<HTMLElement | null> => {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const tryFind = (): void => {
      for (const item of doc.querySelectorAll<HTMLElement>(
        MENU_ITEM_SELECTOR
      )) {
        if (norm(item.textContent).includes(text)) {
          resolve(item);
          return;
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
  doc: Document,
  match: (label: string) => boolean
): HTMLElement | null => {
  for (const candidate of doc.querySelectorAll<HTMLElement>(
    ACTION_BUTTON_SELECTOR
  )) {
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
  findButtonByLabel(doc, (label) => label.includes('more actions'));

const findSaveButton = (doc: Document): HTMLElement | null =>
  findButtonByLabel(doc, (label) => label.startsWith('save'));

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

export interface QuickActionsHandle {
  element: HTMLElement;
  destroy(): void;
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
