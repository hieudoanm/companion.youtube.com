import { beforeEach, describe, expect, it } from 'vitest';

import {
  QUICK_ACTIONS_ID,
  injectFeedQuickActions,
  injectQuickActions,
  triggerCardSaveToWatchLater,
  triggerNotInterested,
  triggerSaveToWatchLater,
} from '../watch';

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('injectQuickActions anchor variants', () => {
  it('inserts before ytd-watch-metadata when player/below are absent', () => {
    document.body.innerHTML = `
      <ytd-watch-flexy>
        <ytd-watch-metadata></ytd-watch-metadata>
      </ytd-watch-flexy>`;

    injectQuickActions(document);
    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    expect(host.nextElementSibling?.tagName.toLowerCase()).toBe(
      'ytd-watch-metadata'
    );
  });

  it('appends to ytd-watch-flexy as the last resort', () => {
    document.body.innerHTML = '<ytd-watch-flexy></ytd-watch-flexy>';

    injectQuickActions(document);
    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    expect(host.parentElement?.tagName.toLowerCase()).toBe('ytd-watch-flexy');
    expect(host.previousElementSibling).toBeNull();
  });
});

describe('runAction via quick-action buttons', () => {
  const setup = (menuHtml = ''): void => {
    document.body.innerHTML = `
      <ytd-watch-flexy><div id="below"></div></ytd-watch-flexy>
      <div id="actions"><button aria-label="More actions">•••</button></div>
      ${menuHtml}`;
    const more = document.querySelector<HTMLButtonElement>('#actions button')!;
    more.addEventListener('click', () => {
      if (document.querySelector('ytd-menu-popup-renderer')) return;
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = `
        <ytd-menu-service-item-renderer>
          <yt-formatted-string>Not interested</yt-formatted-string>
        </ytd-menu-service-item-renderer>`;
      document.body.appendChild(menu);
    });
  };

  const shadowButton = (label: string): HTMLButtonElement => {
    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    return [...host.shadowRoot!.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label)
    )!;
  };

  const statusEl = (): HTMLElement =>
    document
      .getElementById(QUICK_ACTIONS_ID)!
      .shadowRoot!.querySelector('.status')!;

  it('reports success after clicking Not interested', async () => {
    setup();
    injectQuickActions(document);

    shadowButton('Not interested').click();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(statusEl().textContent).toContain('Feedback sent');
    expect(statusEl().hidden).toBe(false);
    expect(shadowButton('Not interested').disabled).toBe(false);
  });

  it('reports the fallback when the menu never appears', async () => {
    document.body.innerHTML = `
      <ytd-watch-flexy><div id="below"></div></ytd-watch-flexy>
      <div id="actions"><button aria-label="More actions">•••</button></div>`;
    injectQuickActions(document);

    shadowButton('Not interested').click();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(statusEl().textContent).toContain('Working');

    await new Promise((resolve) => setTimeout(resolve, 2600));
    expect(statusEl().textContent).toContain('Could not find the YouTube menu');
  }, 8000);

  it('reports saved after clicking Save to Watch Later', async () => {
    document.body.innerHTML = `
      <ytd-watch-flexy><div id="below"></div></ytd-watch-flexy>
      <div id="top-level-buttons-computed">
        <yt-button-renderer><button>Save</button></yt-button-renderer>
      </div>`;
    document.querySelector('button')!.addEventListener('click', () => {
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = `
        <ytd-menu-service-item-renderer>
          <yt-formatted-string>Watch later</yt-formatted-string>
        </ytd-menu-service-item-renderer>`;
      document.body.appendChild(menu);
    });
    injectQuickActions(document);

    shadowButton('Save to Watch Later').click();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(statusEl().textContent).toContain('Saved to Watch Later');
  });
});

describe('menu timeout failure paths', () => {
  it('triggerNotInterested returns false when the item never renders', async () => {
    document.body.innerHTML = `
      <div id="actions"><button aria-label="More actions">•••</button></div>`;
    await expect(triggerNotInterested(document)).resolves.toBe(false);
  }, 8000);

  it('triggerSaveToWatchLater returns false when the item never renders', async () => {
    document.body.innerHTML = `
      <div id="top-level-buttons-computed">
        <yt-button-renderer><button>Save</button></yt-button-renderer>
      </div>`;
    await expect(triggerSaveToWatchLater(document)).resolves.toBe(false);
  }, 8000);

  it('triggerCardSaveToWatchLater returns false without a menu button', async () => {
    const card = document.createElement('ytd-rich-item-renderer');
    document.body.appendChild(card);
    await expect(triggerCardSaveToWatchLater(card, document)).resolves.toBe(
      false
    );
  });
});

describe('feed injection edge cases', () => {
  it('handles items without recognizable titles', () => {
    document.body.innerHTML = `
      <ytd-browse><div id="contents">
        <ytd-rich-item-renderer>
          <div id="menu"><yt-icon-button><button aria-label="Action menu">⋯</button></yt-icon-button></div>
        </ytd-rich-item-renderer>
      </div></ytd-browse>`;

    const handle = injectFeedQuickActions(document);
    expect(handle).not.toBeNull();
    expect(handle!.element.shadowRoot!.textContent).toContain('Untitled video');
    handle?.destroy();
  });

  it('refresh is a no-op when the feed empties', () => {
    document.body.innerHTML = `
      <ytd-browse><div id="contents">
        <ytd-rich-item-renderer>
          <h3><a id="video-title" href="/watch?v=one">First video</a></h3>
          <div id="menu"><yt-icon-button><button aria-label="Action menu">⋯</button></yt-icon-button></div>
        </ytd-rich-item-renderer>
      </div></ytd-browse>`;

    const handle = injectFeedQuickActions(document);
    document.body.innerHTML =
      '<ytd-browse><div id="contents"></div></ytd-browse>';
    expect(() => handle?.refresh?.()).not.toThrow();
    handle?.destroy();
  });
});
