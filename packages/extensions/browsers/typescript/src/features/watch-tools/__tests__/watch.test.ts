import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  QUICK_ACTIONS_ID,
  injectFeedQuickActions,
  injectQuickActions,
  triggerCardNotInterested,
  triggerCardSaveToWatchLater,
  triggerNotInterested,
  triggerSaveToWatchLater,
} from '../watch';

describe('injectQuickActions', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('returns null when no watch-page anchor exists', () => {
    document.body.innerHTML = '<div>nothing</div>';
    expect(injectQuickActions(document)).toBeNull();
  });

  it('inserts the section before #below on a watch page', () => {
    document.body.innerHTML = `
      <ytd-watch-flexy>
        <div id="player"></div>
        <div id="below"><h1>title</h1></div>
      </ytd-watch-flexy>`;

    const handle = injectQuickActions(document);
    expect(handle).not.toBeNull();
    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    expect(host).not.toBeNull();
    expect(host.nextElementSibling?.id).toBe('below');

    const shadow = host.shadowRoot!;
    expect(shadow.textContent).toContain('Quick actions');
    expect(shadow.textContent).toContain('Not interested');
    expect(shadow.textContent).toContain('Save to Watch Later');

    handle?.destroy();
    expect(document.getElementById(QUICK_ACTIONS_ID)).toBeNull();
  });

  it('falls back to inserting after #player', () => {
    document.body.innerHTML = `
      <ytd-watch-flexy>
        <div id="player"></div>
      </ytd-watch-flexy>`;

    injectQuickActions(document);
    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    expect(host.previousElementSibling?.id).toBe('player');
  });

  it('returns the existing section on double injection', () => {
    document.body.innerHTML =
      '<ytd-watch-flexy><div id="below"></div></ytd-watch-flexy>';
    const first = injectQuickActions(document);
    const second = injectQuickActions(document);
    expect(second?.element).toBe(first?.element);
    expect(document.querySelectorAll(`#${QUICK_ACTIONS_ID}`)).toHaveLength(1);
  });
});

describe('triggerNotInterested', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('returns false when the more-actions button is missing', async () => {
    await expect(triggerNotInterested(document)).resolves.toBe(false);
  });

  it('clicks through the YouTube menu when present', async () => {
    document.body.innerHTML = `
      <div id="actions">
        <button aria-label="More actions">•••</button>
      </div>`;
    const more = document.querySelector('button')!;
    more.addEventListener('click', () => {
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = `
        <ytd-menu-service-item-renderer>
          <yt-formatted-string>Not interested</yt-formatted-string>
        </ytd-menu-service-item-renderer>`;
      document.body.appendChild(menu);
    });

    const item = document.querySelector('ytd-menu-service-item-renderer');
    void item;
    await expect(triggerNotInterested(document)).resolves.toBe(true);
  });
});

describe('triggerSaveToWatchLater', () => {
  it('returns false when the Save button is missing', async () => {
    document.body.innerHTML = '<div></div>';
    await expect(triggerSaveToWatchLater(document)).resolves.toBe(false);
  });

  it('clicks Save then the Watch later item', async () => {
    document.body.innerHTML = `
      <div id="top-level-buttons-computed">
        <yt-button-renderer><button>Save</button></yt-button-renderer>
      </div>`;
    const save = document.querySelector('button')!;
    save.addEventListener('click', () => {
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = `
        <ytd-menu-service-item-renderer>
          <yt-formatted-string>Watch later</yt-formatted-string>
        </ytd-menu-service-item-renderer>`;
      document.body.appendChild(menu);
    });

    await expect(triggerSaveToWatchLater(document)).resolves.toBe(true);
  });
});

describe('injectFeedQuickActions', () => {
  const FEED_HTML = `
    <ytd-browse>
      <div id="contents">
        <ytd-rich-item-renderer>
          <a id="thumbnail" href="/watch?v=one"></a>
          <h3><a id="video-title" href="/watch?v=one">First video</a></h3>
          <div id="menu"><yt-icon-button><button aria-label="Action menu">⋯</button></yt-icon-button></div>
        </ytd-rich-item-renderer>
        <ytd-rich-item-renderer>
          <a id="thumbnail" href="/watch?v=two"></a>
          <h3><a id="video-title" href="/watch?v=two">Second video</a></h3>
          <div id="menu"><yt-icon-button><button aria-label="Action menu">⋯</button></yt-icon-button></div>
        </ytd-rich-item-renderer>
      </div>
    </ytd-browse>`;

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('returns null when the feed has no items', () => {
    document.body.innerHTML =
      '<ytd-browse><div id="contents"></div></ytd-browse>';
    expect(injectFeedQuickActions(document)).toBeNull();
  });

  it('lists feed videos with per-row actions before the first item', () => {
    document.body.innerHTML = FEED_HTML;
    const handle = injectFeedQuickActions(document);
    expect(handle).not.toBeNull();

    const host = document.getElementById(QUICK_ACTIONS_ID)!;
    const firstItem = document.querySelector('ytd-rich-item-renderer')!;
    expect(host.nextElementSibling).toBe(firstItem);

    const shadow = host.shadowRoot!;
    expect(shadow.textContent).toContain('Quick actions');
    expect(shadow.textContent).toContain('First video');
    expect(shadow.textContent).toContain('Second video');
    expect(shadow.querySelectorAll('.feed .item button')).toHaveLength(4);

    handle?.destroy();
    expect(document.getElementById(QUICK_ACTIONS_ID)).toBeNull();
  });

  it('reuses the existing panel and skips hidden items on refresh', () => {
    document.body.innerHTML = FEED_HTML;
    injectFeedQuickActions(document);
    const host = document.getElementById(QUICK_ACTIONS_ID)!;

    // Hide the first item like the Shorts sweep would, then re-inject.
    document
      .querySelector('ytd-rich-item-renderer')!
      .setAttribute('data-ytc-hidden', '');
    const second = injectFeedQuickActions(document);
    expect(second?.element).toBe(host);
    expect(host.shadowRoot!.textContent).toContain('Second video');
    expect(host.shadowRoot!.textContent).not.toContain('First video');
  });
});

describe('triggerCardNotInterested', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('returns false when the card has no menu button', async () => {
    const card = document.createElement('div');
    document.body.appendChild(card);
    await expect(triggerCardNotInterested(card)).resolves.toBe(false);
  });

  it('clicks through the card menu when present', async () => {
    document.body.innerHTML = `
      <ytd-rich-item-renderer>
        <div id="menu"><button aria-label="Action menu">⋯</button></div>
      </ytd-rich-item-renderer>`;
    const card = document.querySelector('ytd-rich-item-renderer')!;
    card.querySelector('button')!.addEventListener('click', () => {
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = `
        <ytd-menu-service-item-renderer>
          <yt-formatted-string>Not interested</yt-formatted-string>
        </ytd-menu-service-item-renderer>`;
      document.body.appendChild(menu);
    });

    await expect(triggerCardNotInterested(card)).resolves.toBe(true);
  });
});

describe('triggerCardSaveToWatchLater', () => {
  const cardWithMenu = (menuHtml: string): Element => {
    document.body.innerHTML = `
      <ytd-rich-item-renderer>
        <div id="menu"><button aria-label="Action menu">⋯</button></div>
      </ytd-rich-item-renderer>`;
    const card = document.querySelector('ytd-rich-item-renderer')!;
    card.querySelector('button')!.addEventListener('click', () => {
      const menu = document.createElement('ytd-menu-popup-renderer');
      menu.innerHTML = menuHtml;
      document.body.appendChild(menu);
    });
    return card;
  };

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('clicks a direct Watch later item', async () => {
    const card = cardWithMenu(`
      <ytd-menu-service-item-renderer>
        <yt-formatted-string>Watch later</yt-formatted-string>
      </ytd-menu-service-item-renderer>`);
    await expect(triggerCardSaveToWatchLater(card)).resolves.toBe(true);
  });

  it('goes through Save to playlist into the Watch later submenu', async () => {
    const card = cardWithMenu(`
      <ytd-menu-service-item-renderer>
        <yt-formatted-string>Save to playlist</yt-formatted-string>
      </ytd-menu-service-item-renderer>`);
    document.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).textContent?.includes('Save to playlist')) {
        const sub = document.createElement('ytd-menu-popup-renderer');
        sub.innerHTML = `
          <ytd-menu-service-item-renderer>
            <yt-formatted-string>Watch later</yt-formatted-string>
          </ytd-menu-service-item-renderer>`;
        document.body.appendChild(sub);
      }
    });
    await expect(triggerCardSaveToWatchLater(card)).resolves.toBe(true);
  });
});
