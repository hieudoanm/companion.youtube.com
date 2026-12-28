import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  GET_STATE_ACTION,
  HIDE_SHORTS_KEY,
  WATCH_TOOLS_KEY,
} from '@/shared/messages';

const updateSettings = vi.fn();
const setStatus = vi.fn();
const unmount = vi.fn();

vi.mock('@/features/floating-widget/widget', () => ({
  mountFloatingWidget: vi.fn(() => ({
    updateSettings,
    setStatus,
    unmount,
  })),
}));

vi.mock('@/features/hide-shorts/shorts', () => ({
  sweepShorts: vi.fn(),
}));

vi.mock('@/features/watch-tools/watch', () => ({
  injectQuickActions: vi.fn(() => null),
  injectFeedQuickActions: vi.fn(() => null),
}));

import { mountFloatingWidget } from '@/features/floating-widget/widget';
import { sweepShorts } from '@/features/hide-shorts/shorts';
import {
  injectFeedQuickActions,
  injectQuickActions,
} from '@/features/watch-tools/watch';

type SendResponse = (response?: unknown) => void;
type RuntimeMessageListener = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: SendResponse
) => void;
type StorageChangeListener = (
  changes: Record<string, { newValue?: unknown }>,
  area: string
) => void;

const createHarness = (storedValues: Record<string, unknown> = {}) => {
  const messageListeners: RuntimeMessageListener[] = [];
  const storageListeners: StorageChangeListener[] = [];
  const storageGet = vi.fn((keys: string[]) => {
    const result: Record<string, unknown> = {};
    for (const key of keys) {
      if (key in storedValues) result[key] = storedValues[key];
    }
    return Promise.resolve(result);
  });
  const storageSet = vi.fn(() => Promise.resolve());
  const api = {
    runtime: {
      onMessage: {
        addListener: vi.fn((listener: RuntimeMessageListener) => {
          messageListeners.push(listener);
        }),
      },
    },
    storage: {
      sync: { get: storageGet, set: storageSet },
      onChanged: {
        addListener: vi.fn((listener: StorageChangeListener) => {
          storageListeners.push(listener);
        }),
      },
    },
  };
  return { api, messageListeners, storageGet, storageListeners, storageSet };
};

const flush = async (rounds = 6): Promise<void> => {
  for (let i = 0; i < rounds; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  }
};

const load = async (
  harness: ReturnType<typeof createHarness>,
  url = 'https://www.youtube.com/'
): Promise<void> => {
  vi.resetModules();
  Object.defineProperty(window, 'location', {
    value: new URL(url),
    writable: true,
    configurable: true,
  });
  (globalThis as { chrome?: unknown }).chrome = harness.api;
  document.documentElement.removeAttribute('data-yt-companion');
  await import('@/content/index');
  await flush();
};

beforeEach(() => {
  document.body.innerHTML = '';
  vi.clearAllMocks();
});

afterEach(() => {
  delete (globalThis as { chrome?: unknown }).chrome;
});

describe('content script', () => {
  it('mounts the floating widget with stored toggle state', async () => {
    const harness = createHarness({
      [HIDE_SHORTS_KEY]: false,
      [WATCH_TOOLS_KEY]: true,
    });
    await load(harness);

    expect(mountFloatingWidget).toHaveBeenCalledTimes(1);
    const [options, actions] = (
      mountFloatingWidget as unknown as ReturnType<typeof vi.fn>
    ).mock.calls[0];
    expect(options.hostId).toBe('yt-companion-floating-widget');
    expect(options.toggles.map((t: { key: string }) => t.key)).toEqual([
      HIDE_SHORTS_KEY,
      WATCH_TOOLS_KEY,
    ]);
    expect(updateSettings).toHaveBeenCalledWith({
      [HIDE_SHORTS_KEY]: false,
      [WATCH_TOOLS_KEY]: true,
    });
    expect(typeof actions.updateSetting).toBe('function');
  });

  it('writes storage when a widget toggle changes', async () => {
    const harness = createHarness();
    await load(harness);

    const [, actions] = (
      mountFloatingWidget as unknown as ReturnType<typeof vi.fn>
    ).mock.calls[0];
    actions.updateSetting(HIDE_SHORTS_KEY, false);
    await flush();

    expect(harness.storageSet).toHaveBeenCalledWith({
      [HIDE_SHORTS_KEY]: false,
    });
  });

  it('reports page status through the widget', async () => {
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/watch?v=abc');

    expect(setStatus).toHaveBeenCalledWith('Active on a watch page.');
  });

  it('answers state queries', async () => {
    const harness = createHarness({ [WATCH_TOOLS_KEY]: false });
    await load(harness, 'https://www.youtube.com/watch?v=abc');

    expect(harness.messageListeners).toHaveLength(1);
    const sendResponse = vi.fn();
    harness.messageListeners[0](
      { action: GET_STATE_ACTION },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );

    expect(sendResponse).toHaveBeenCalledWith({
      hideShorts: true,
      watchTools: false,
      page: 'watch',
    });
  });

  it('ignores unrelated messages', async () => {
    const harness = createHarness();
    await load(harness);

    const sendResponse = vi.fn();
    harness.messageListeners[0](
      { action: 'UNRELATED' },
      {} as chrome.runtime.MessageSender,
      sendResponse
    );
    expect(sendResponse).not.toHaveBeenCalled();
  });

  it('reloads state when sync storage changes', async () => {
    const harness = createHarness();
    await load(harness);
    const initialCalls = harness.storageGet.mock.calls.length;

    harness.storageListeners[0](
      { [HIDE_SHORTS_KEY]: { newValue: false } },
      'sync'
    );
    await flush();

    expect(harness.storageGet.mock.calls.length).toBeGreaterThan(initialCalls);
  });

  it('ignores storage changes in other areas or keys', async () => {
    const harness = createHarness();
    await load(harness);
    const initialCalls = harness.storageGet.mock.calls.length;

    harness.storageListeners[0]({ unrelated: { newValue: 1 } }, 'sync');
    harness.storageListeners[0](
      { [HIDE_SHORTS_KEY]: { newValue: false } },
      'local'
    );
    await flush();

    expect(harness.storageGet.mock.calls.length).toBe(initialCalls);
  });

  it('sweeps shorts when the feature is enabled', async () => {
    const harness = createHarness();
    await load(harness);

    expect(sweepShorts).toHaveBeenCalled();
  });

  it('does not sweep shorts when disabled', async () => {
    const harness = createHarness({ [HIDE_SHORTS_KEY]: false });
    await load(harness);

    expect(sweepShorts).not.toHaveBeenCalled();
  });

  it('does not initialize outside youtube', async () => {
    const harness = createHarness();
    await load(harness, 'https://example.com/');

    expect(mountFloatingWidget).not.toHaveBeenCalled();
  });

  it('shows the shorts block notice on shorts pages when enabled', async () => {
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/shorts/xyz');

    expect(document.getElementById('ytc-shorts-notice')).not.toBeNull();
    expect(
      document.documentElement.classList.contains('ytc-shorts-blocked')
    ).toBe(true);
    expect(document.body.textContent).toContain('Shorts are blocked');
  });

  it('does not show the notice on shorts pages when disabled', async () => {
    const harness = createHarness({ [HIDE_SHORTS_KEY]: false });
    await load(harness, 'https://www.youtube.com/shorts/xyz');

    expect(document.getElementById('ytc-shorts-notice')).toBeNull();
  });

  it('the notice back button navigates home', async () => {
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/shorts/xyz');

    const button = document.querySelector<HTMLButtonElement>(
      '#ytc-shorts-notice button'
    );
    expect(button).not.toBeNull();
    button!.click();
    expect(window.location.href).toContain('youtube.com');
  });

  it('strips playlist params on watch pages when watch tools are on', async () => {
    const harness = createHarness();
    const replaceState = vi
      .spyOn(window.history, 'replaceState')
      .mockImplementation(() => undefined);
    await load(
      harness,
      'https://www.youtube.com/watch?v=abc&list=PL123&index=4'
    );

    expect(replaceState).toHaveBeenCalled();
    const cleaned = replaceState.mock.calls[0][2] as string;
    expect(cleaned).not.toContain('list=');
  });

  it('re-applies on yt-navigate-finish events', async () => {
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/watch?v=abc');
    vi.clearAllMocks();

    Object.defineProperty(window, 'location', {
      value: new URL('https://www.youtube.com/watch?v=def'),
      writable: true,
      configurable: true,
    });
    document.dispatchEvent(new Event('yt-navigate-finish'));
    await flush(2);

    expect(setStatus).toHaveBeenCalledWith('Active on a watch page.');
  });

  it('ignores duplicate navigation events for the same path', async () => {
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/watch?v=abc');

    document.dispatchEvent(new Event('yt-navigate-finish'));
    await flush(2);
    vi.clearAllMocks();

    document.dispatchEvent(new Event('yt-navigate-finish'));
    await flush(2);

    expect(setStatus).not.toHaveBeenCalled();
  });

  it('does not initialize twice with the guard attribute', async () => {
    const harness = createHarness();
    await load(harness);
    document.documentElement.setAttribute('data-yt-companion', '1');
    vi.clearAllMocks();

    await import('@/content/index');
    await flush(2);

    expect(mountFloatingWidget).not.toHaveBeenCalled();
  });

  it('injects quick actions on watch pages when watch tools are on', async () => {
    const element = document.createElement('div');
    document.body.appendChild(element);
    (injectQuickActions as ReturnType<typeof vi.fn>).mockReturnValue({
      element,
      destroy: vi.fn(),
    });
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/watch?v=abc');
    await flush(2);

    expect(injectQuickActions).toHaveBeenCalled();
  });

  it('injects feed quick actions on the feed', async () => {
    const element = document.createElement('div');
    document.body.appendChild(element);
    (injectFeedQuickActions as ReturnType<typeof vi.fn>).mockReturnValue({
      element,
      destroy: vi.fn(),
      refresh: vi.fn(),
    });
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/');
    await flush(2);

    expect(injectFeedQuickActions).toHaveBeenCalled();
  });

  it('skips quick actions when watch tools are off', async () => {
    const harness = createHarness({ [WATCH_TOOLS_KEY]: false });
    await load(harness, 'https://www.youtube.com/watch?v=abc');
    await flush(2);

    expect(injectQuickActions).not.toHaveBeenCalled();
  });

  it('destroys and re-injects quick actions when the page kind changes', async () => {
    const destroy = vi.fn();
    const element = document.createElement('div');
    document.body.appendChild(element);
    (injectQuickActions as ReturnType<typeof vi.fn>).mockReturnValue({
      element,
      destroy,
    });
    (injectFeedQuickActions as ReturnType<typeof vi.fn>).mockReturnValue({
      element,
      destroy: vi.fn(),
      refresh: vi.fn(),
    });
    const harness = createHarness();
    await load(harness, 'https://www.youtube.com/watch?v=abc');
    await flush(2);

    Object.defineProperty(window, 'location', {
      value: new URL('https://www.youtube.com/'),
      writable: true,
      configurable: true,
    });
    document.dispatchEvent(new Event('yt-navigate-finish'));
    await flush(3);

    expect(destroy).toHaveBeenCalled();
    expect(injectFeedQuickActions).toHaveBeenCalled();
  });
});
