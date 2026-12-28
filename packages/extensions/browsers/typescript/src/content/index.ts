import { createLogger } from '../shared/logger';
import {
  GET_STATE_ACTION,
  HIDE_SHORTS_KEY,
  WATCH_TOOLS_KEY,
} from '../shared/messages';
import type { CompanionState } from '../shared/messages';
import { isYouTubeUrl, pageKind, stripPlaylistParams } from '../shared/pages';
import { sweepShorts } from '../features/hide-shorts/shorts';
import { mountFloatingWidget } from '../features/floating-widget/widget';
import type { FloatingWidgetController } from '../features/floating-widget/widget';
import {
  injectFeedQuickActions,
  injectQuickActions,
} from '../features/watch-tools/watch';
import type { QuickActionsHandle } from '../features/watch-tools/watch';

const log = createLogger('Content:');

const GUARD = 'data-yt-companion';
const WIDGET_HOST_ID = 'yt-companion-floating-widget';

const PAGE_LABELS: Record<string, string> = {
  shorts: 'a Shorts page',
  watch: 'a watch page',
  feed: 'the feed',
  other: 'YouTube',
};
const STYLE_ID = 'ytc-styles';
const SHORTS_BLOCK_CLASS = 'ytc-shorts-blocked';
const NOTICE_ID = 'ytc-shorts-notice';

const BASE_CSS = `
  ytd-reel-shelf-renderer { display: none !important; }
  html.${SHORTS_BLOCK_CLASS} ytd-page-manager,
  html.${SHORTS_BLOCK_CLASS} ytd-browse,
  html.${SHORTS_BLOCK_CLASS} ytd-shorts { display: none !important; }
`;

interface FeatureState {
  hideShorts: boolean;
  watchTools: boolean;
}

let state: FeatureState = { hideShorts: true, watchTools: true };
let widget: FloatingWidgetController | null = null;
let quickActions: QuickActionsHandle | null = null;
let quickActionsKind: 'watch' | 'feed' | null = null;
let shortsNotice: HTMLElement | null = null;
let observer: MutationObserver | null = null;
let sweepTimer: ReturnType<typeof setTimeout> | null = null;
let lastPath = '';

const ensureStyles = (): void => {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = BASE_CSS;
  document.documentElement.appendChild(style);
};

const scheduleSweep = (): void => {
  if (sweepTimer !== null) clearTimeout(sweepTimer);
  sweepTimer = setTimeout(() => {
    sweepTimer = null;
    if (state.hideShorts) sweepShorts();
    maybeReinjectQuickActions();
  }, 250);
};

const wantedQuickActionsKind = (): 'watch' | 'feed' | null => {
  if (!state.watchTools) return null;
  const kind = pageKind(location.href);
  return kind === 'watch' || kind === 'feed' ? kind : null;
};

const injectQuickActionsFor = (
  kind: 'watch' | 'feed'
): QuickActionsHandle | null =>
  kind === 'watch'
    ? injectQuickActions(document)
    : injectFeedQuickActions(document);

const maybeReinjectQuickActions = (): void => {
  const wanted = wantedQuickActionsKind();
  if (
    quickActions &&
    (quickActionsKind !== wanted || !quickActions.element.isConnected)
  ) {
    quickActions.destroy();
    quickActions = null;
    quickActionsKind = null;
  }
  if (!quickActions && wanted) {
    quickActions = injectQuickActionsFor(wanted);
    quickActionsKind = quickActions ? wanted : null;
  } else if (quickActions?.refresh) {
    quickActions.refresh();
  }
};

const removeQuickActions = (): void => {
  quickActions?.destroy();
  quickActions = null;
  quickActionsKind = null;
};

const removeShortsNotice = (): void => {
  shortsNotice?.remove();
  shortsNotice = null;
  document.documentElement.classList.remove(SHORTS_BLOCK_CLASS);
};

const showShortsNotice = (): void => {
  document.documentElement.classList.add(SHORTS_BLOCK_CLASS);
  if (shortsNotice) return;

  const notice = document.createElement('div');
  notice.id = NOTICE_ID;
  notice.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;display:flex;' +
    'align-items:center;justify-content:center;background:rgba(0,0,0,0.72);';

  const card = document.createElement('div');
  card.style.cssText =
    'background:#0f0f0f;color:#f1f1f1;border-radius:16px;padding:28px 32px;' +
    'max-width:420px;text-align:center;font-family:Roboto,Arial,sans-serif;';
  card.innerHTML =
    '<div style="font-size:20px;font-weight:700;margin-bottom:8px;">' +
    'Shorts are blocked</div>' +
    '<div style="font-size:14px;color:#aaa;margin-bottom:18px;">' +
    'YouTube Companion hid this page. Shorts shelves and links are ' +
    'removed everywhere else too.</div>';

  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = 'Back to YouTube';
  back.style.cssText =
    'background:#f03;color:#fff;border:0;border-radius:18px;' +
    'font:500 14px/1 Roboto,Arial,sans-serif;padding:10px 22px;cursor:pointer;';
  back.addEventListener('click', () => {
    window.location.href = 'https://www.youtube.com/';
  });

  card.appendChild(back);
  notice.appendChild(card);
  document.body.appendChild(notice);
  shortsNotice = notice;
};

const ensureWidget = (): void => {
  if (widget) return;
  widget = mountFloatingWidget(
    {
      hostId: WIDGET_HOST_ID,
      ariaPrefix: 'YouTube Companion',
      toggles: [
        { key: HIDE_SHORTS_KEY, label: 'Hide Shorts' },
        { key: WATCH_TOOLS_KEY, label: 'Watch tools' },
      ],
      settings: {
        [HIDE_SHORTS_KEY]: state.hideShorts,
        [WATCH_TOOLS_KEY]: state.watchTools,
      },
    },
    {
      updateSetting: (key, value) => {
        void chrome.storage.sync.set({ [key]: value });
      },
    }
  );
};

const syncWidget = (): void => {
  ensureWidget();
  widget?.updateSettings({
    [HIDE_SHORTS_KEY]: state.hideShorts,
    [WATCH_TOOLS_KEY]: state.watchTools,
  });
  const kind = pageKind(location.href);
  widget?.setStatus(`Active on ${PAGE_LABELS[kind] ?? 'YouTube'}.`);
};

const applyForPage = (): void => {
  const kind = pageKind(location.href);

  if (kind === 'shorts') {
    removeQuickActions();
    if (state.hideShorts) {
      showShortsNotice();
    } else {
      removeShortsNotice();
    }
  } else {
    removeShortsNotice();
    if (kind === 'watch' && state.watchTools) {
      const cleaned = stripPlaylistParams(location.href);
      if (cleaned) {
        window.history.replaceState(null, '', cleaned);
        log.info('stripped playlist params from watch URL');
      }
    }
    maybeReinjectQuickActions();
  }

  if (state.hideShorts) sweepShorts();
};

const onNavigate = (): void => {
  const path = `${location.pathname}${location.search}`;
  if (path === lastPath) return;
  lastPath = path;
  applyForPage();
  if (widget) {
    const kind = pageKind(location.href);
    widget.setStatus(`Active on ${PAGE_LABELS[kind] ?? 'YouTube'}.`);
  }
};

const loadState = async (): Promise<void> => {
  const stored = await chrome.storage.sync.get([
    HIDE_SHORTS_KEY,
    WATCH_TOOLS_KEY,
  ]);
  state = {
    hideShorts: stored[HIDE_SHORTS_KEY] !== false,
    watchTools: stored[WATCH_TOOLS_KEY] !== false,
  };
  applyForPage();
  syncWidget();
};

const onStorageChanged = (
  changes: Record<string, chrome.storage.StorageChange>,
  area: string
): void => {
  if (
    area === 'sync' &&
    (changes[HIDE_SHORTS_KEY] !== undefined ||
      changes[WATCH_TOOLS_KEY] !== undefined)
  ) {
    void loadState();
  }
};

const onMessage = (
  message: unknown,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response?: CompanionState) => void
): boolean => {
  if (
    typeof message === 'object' &&
    message !== null &&
    (message as { action?: string }).action === GET_STATE_ACTION
  ) {
    sendResponse({
      hideShorts: state.hideShorts,
      watchTools: state.watchTools,
      page:
        pageKind(location.href) === 'other' ? null : pageKind(location.href),
    });
    return false;
  }
  return false;
};

const init = (): void => {
  if (document.documentElement.hasAttribute(GUARD)) return;
  document.documentElement.setAttribute(GUARD, '1');
  if (!isYouTubeUrl(location.href)) return;

  ensureStyles();

  observer = new MutationObserver(scheduleSweep);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  document.addEventListener('yt-navigate-finish', onNavigate);
  window.addEventListener('popstate', onNavigate);
  // YouTube is an SPA; the interval is a fallback for navigations that do
  // not fire yt-navigate-finish (rare embed/consent flows).
  setInterval(onNavigate, 1500);

  chrome.storage.onChanged.addListener(onStorageChanged);
  chrome.runtime.onMessage.addListener(onMessage);

  void loadState();
};

if (typeof chrome !== 'undefined' && chrome?.storage?.sync) {
  init();
}
