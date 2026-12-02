import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  QUICK_ACTIONS_ID,
  injectQuickActions,
  triggerNotInterested,
  triggerSaveToWatchLater,
} from './watch';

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
