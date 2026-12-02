import {
  GET_STATE_ACTION,
  HIDE_SHORTS_KEY,
  WATCH_TOOLS_KEY,
} from '../shared/messages';
import type { CompanionState } from '../shared/messages';
import { isYouTubeUrl, pageKind } from '../shared/pages';

const hideShortsToggle = document.getElementById(
  'hideShortsToggle'
) as HTMLInputElement;
const watchToolsToggle = document.getElementById(
  'watchToolsToggle'
) as HTMLInputElement;
const statusEl = document.getElementById('status') as HTMLParagraphElement;
const pageEl = document.getElementById('pageKind') as HTMLSpanElement;

const PAGE_LABELS: Record<string, string> = {
  shorts: 'a Shorts page',
  watch: 'a watch page',
  feed: 'the feed',
  other: 'YouTube',
};

const setStatus = (text: string, isError = false): void => {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
};

const sendToActiveTab = <T>(message: unknown): Promise<T | null> =>
  new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      const tabUrl = tabs[0]?.url;
      if (tabId === undefined || !tabUrl || !isYouTubeUrl(tabUrl)) {
        resolve(null);
        return;
      }
      chrome.tabs.sendMessage(tabId, message, (result) => {
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve((result as T) ?? null);
      });
    });
  });

const renderPage = (state: CompanionState | null, tabUrl: string | null) => {
  if (!tabUrl || !isYouTubeUrl(tabUrl)) {
    pageEl.textContent = 'Open youtube.com to activate.';
    return;
  }
  if (!state) {
    pageEl.textContent = 'Extension is not running on this tab.';
    return;
  }
  const kind = pageKind(tabUrl);
  pageEl.textContent = `Active on ${PAGE_LABELS[kind] ?? 'YouTube'}.`;
};

const loadState = async (): Promise<void> => {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  const tabUrl = tab?.url ?? null;
  const state = await sendToActiveTab<CompanionState>({
    action: GET_STATE_ACTION,
  });
  renderPage(state, tabUrl);
};

const init = async (): Promise<void> => {
  const stored = await chrome.storage.sync.get([
    HIDE_SHORTS_KEY,
    WATCH_TOOLS_KEY,
  ]);
  hideShortsToggle.checked = stored[HIDE_SHORTS_KEY] !== false;
  watchToolsToggle.checked = stored[WATCH_TOOLS_KEY] !== false;

  hideShortsToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({
      [HIDE_SHORTS_KEY]: hideShortsToggle.checked,
    });
  });
  watchToolsToggle.addEventListener('change', () => {
    void chrome.storage.sync.set({
      [WATCH_TOOLS_KEY]: watchToolsToggle.checked,
    });
  });

  await loadState();
  setStatus('');
};

void init();
