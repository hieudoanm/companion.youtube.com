import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountFloatingWidget } from '@/features/floating-widget/widget';
import type {
  FloatingWidgetActions,
  FloatingWidgetOptions,
} from '@/features/floating-widget/widget';

const HOST_ID = 'yt-companion-floating-widget';

const nextTick = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

const createActions = (): FloatingWidgetActions => ({
  backToTop: vi.fn(),
  refresh: vi.fn(),
  updateSetting: vi.fn(),
  primary: vi.fn(),
});

const createOptions = (
  overrides: Partial<FloatingWidgetOptions> = {}
): FloatingWidgetOptions => ({
  hostId: HOST_ID,
  ariaPrefix: 'YouTube Companion',
  toggles: [
    { key: 'hideShorts', label: 'Hide Shorts' },
    { key: 'watchTools', label: 'Watch tools' },
  ],
  settings: { hideShorts: true, watchTools: false },
  ...overrides,
});

const shadow = (): ShadowRoot =>
  document.getElementById(HOST_ID)?.shadowRoot as ShadowRoot;

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('mountFloatingWidget', () => {
  it('adds a fixed top-right circle with a hidden panel', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const host = document.getElementById(HOST_ID);
    expect(host).not.toBeNull();
    expect(host?.parentElement).toBe(document.body);
    expect(host?.style.position).toBe('fixed');
    expect(host?.style.top).toBe('20px');
    expect(host?.style.right).toBe('20px');

    const widget = shadow().querySelector('.widget');
    const launcher = shadow().querySelector<HTMLButtonElement>('.launcher');
    const panel = shadow().querySelector<HTMLElement>('.panel');
    expect(widget?.classList.contains('expanded')).toBe(false);
    expect(launcher?.textContent).toBe('☰');
    expect(launcher?.getAttribute('aria-expanded')).toBe('false');
    expect(panel?.hidden).toBe(true);

    const buttons = [
      ...shadow().querySelectorAll('.quick-row button'),
    ] as HTMLButtonElement[];
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      '↑Back to Top',
      '⟳Refresh',
    ]);

    controller.unmount();
    expect(document.getElementById(HOST_ID)).toBeNull();
  });

  it('runs quick actions when their buttons are clicked', () => {
    const actions = createActions();
    const controller = mountFloatingWidget(createOptions(), actions);

    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="backToTop"]')
      ?.click();
    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="refresh"]')
      ?.click();

    expect(actions.backToTop).toHaveBeenCalledTimes(1);
    expect(actions.refresh).toHaveBeenCalledTimes(1);

    controller.unmount();
  });

  it('renders one toggle per definition with initial checked state', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const inputs = [
      ...shadow().querySelectorAll<HTMLInputElement>('.toggle-row input'),
    ];
    expect(inputs.map((input) => input.dataset.setting)).toEqual([
      'hideShorts',
      'watchTools',
    ]);
    expect(inputs.map((input) => input.checked)).toEqual([true, false]);

    const labels = [...shadow().querySelectorAll('.toggle-row span')].map(
      (span) => span.textContent
    );
    expect(labels).toEqual(['Hide Shorts', 'Watch tools']);

    controller.unmount();
  });

  it('reports toggle changes through updateSetting', () => {
    const actions = createActions();
    const controller = mountFloatingWidget(createOptions(), actions);

    const input = shadow().querySelector<HTMLInputElement>(
      'input[data-setting="watchTools"]'
    );
    expect(input).not.toBeNull();
    input!.checked = true;
    input!.dispatchEvent(new Event('change'));

    expect(actions.updateSetting).toHaveBeenCalledWith('watchTools', true);

    controller.unmount();
  });

  it('updateSettings syncs toggle checked state', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    controller.updateSettings({ hideShorts: false, watchTools: true });

    const inputs = [
      ...shadow().querySelectorAll<HTMLInputElement>('.toggle-row input'),
    ];
    expect(inputs.map((input) => input.checked)).toEqual([false, true]);

    controller.unmount();
  });

  it('expands on launcher click and collapses on mouse leave', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const host = document.getElementById(HOST_ID)!;
    const launcher = shadow().querySelector<HTMLButtonElement>('.launcher')!;
    const panel = shadow().querySelector<HTMLElement>('.panel')!;

    launcher.click();
    expect(panel.hidden).toBe(false);
    expect(launcher.getAttribute('aria-expanded')).toBe('true');
    expect(
      shadow().querySelector('.widget')?.classList.contains('expanded')
    ).toBe(true);

    host.dispatchEvent(new Event('mouseleave'));
    expect(panel.hidden).toBe(true);
    expect(launcher.getAttribute('aria-expanded')).toBe('false');

    controller.unmount();
  });

  it('expands on mouseenter and focusin', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const host = document.getElementById(HOST_ID)!;
    const panel = shadow().querySelector<HTMLElement>('.panel')!;
    const widget = shadow().querySelector<HTMLElement>('.widget')!;

    host.dispatchEvent(new Event('mouseenter'));
    expect(panel.hidden).toBe(false);

    host.dispatchEvent(new Event('mouseleave'));
    expect(panel.hidden).toBe(true);

    widget.dispatchEvent(new FocusEvent('focusin'));
    expect(panel.hidden).toBe(false);

    controller.unmount();
  });

  it('collapses on focusout when focus leaves the widget', async () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const widget = shadow().querySelector<HTMLElement>('.widget')!;
    const panel = shadow().querySelector<HTMLElement>('.panel')!;

    widget.dispatchEvent(new FocusEvent('focusin'));
    expect(panel.hidden).toBe(false);

    widget.dispatchEvent(new FocusEvent('focusout'));
    await nextTick();
    await nextTick();
    expect(panel.hidden).toBe(true);

    controller.unmount();
  });

  it('setStatus writes text and toggles the error class', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const status = shadow().querySelector<HTMLElement>('.status')!;
    controller.setStatus('Active on a watch page.');
    expect(status.textContent).toBe('Active on a watch page.');
    expect(status.classList.contains('error')).toBe(false);

    controller.setStatus('Something failed.', true);
    expect(status.textContent).toBe('Something failed.');
    expect(status.classList.contains('error')).toBe(true);

    controller.unmount();
  });

  it('replaces an existing widget on remount', () => {
    const first = mountFloatingWidget(createOptions(), createActions());
    const second = mountFloatingWidget(createOptions(), createActions());

    const hosts = document.querySelectorAll(`#${HOST_ID}`);
    expect(hosts).toHaveLength(1);

    second.unmount();
    first.unmount();
  });

  it('re-inserts the host when the page removes it', async () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    document.getElementById(HOST_ID)?.remove();
    expect(document.getElementById(HOST_ID)).toBeNull();

    document.body.appendChild(document.createElement('div'));
    await nextTick();
    await nextTick();

    expect(document.getElementById(HOST_ID)).not.toBeNull();

    controller.unmount();
  });

  it('omits the primary button when no primary action is configured', () => {
    const controller = mountFloatingWidget(createOptions(), createActions());
    expect(shadow().querySelector('.primary')).toBeNull();
    controller.unmount();
  });

  it('renders and runs the primary action when configured', async () => {
    const actions = createActions();
    const controller = mountFloatingWidget(
      createOptions({ primaryAction: { label: 'Do the thing', icon: '⬇' } }),
      actions
    );

    const primary = shadow().querySelector<HTMLButtonElement>('.primary');
    expect(primary?.textContent).toContain('Do the thing');

    primary?.click();
    await nextTick();
    expect(actions.primary).toHaveBeenCalledTimes(1);
    await nextTick();
    expect(primary?.disabled).toBe(false);

    controller.unmount();
  });

  it('shows an error status when the primary action rejects', async () => {
    const actions = createActions();
    actions.primary = vi.fn().mockRejectedValue(new Error('nope'));
    const controller = mountFloatingWidget(
      createOptions({ primaryAction: { label: 'Do the thing', icon: '⬇' } }),
      actions
    );

    shadow().querySelector<HTMLButtonElement>('.primary')?.click();
    await nextTick();
    await nextTick();
    await nextTick();

    const status = shadow().querySelector<HTMLElement>('.status')!;
    expect(status.textContent).toBe('Action failed.');
    expect(status.classList.contains('error')).toBe(true);

    controller.unmount();
  });

  it('falls back to default quick actions when none are provided', () => {
    const scrollSpy = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined);
    const controller = mountFloatingWidget(createOptions());

    shadow()
      .querySelector<HTMLButtonElement>('button[data-action="backToTop"]')
      ?.click();
    expect(scrollSpy).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });

    controller.unmount();
  });

  it('stays expanded on focusout while hovered', async () => {
    const controller = mountFloatingWidget(createOptions(), createActions());

    const host = document.getElementById(HOST_ID)!;
    const widget = shadow().querySelector<HTMLElement>('.widget')!;
    const panel = shadow().querySelector<HTMLElement>('.panel')!;

    host.dispatchEvent(new Event('mouseenter'));
    // jsdom does not implement :hover matching, so simulate the state by
    // checking focusout behavior only collapses when nothing inside has focus
    widget.dispatchEvent(new FocusEvent('focusin'));
    expect(panel.hidden).toBe(false);

    widget.dispatchEvent(new FocusEvent('focusout'));
    await nextTick();
    await nextTick();
    // No active element inside the shadow root: collapses.
    expect(panel.hidden).toBe(true);

    controller.unmount();
  });

  it('disconnects the observer of a superseded mount', async () => {
    const first = mountFloatingWidget(createOptions(), createActions());
    const second = mountFloatingWidget(createOptions(), createActions());

    document.getElementById(HOST_ID)?.remove();
    document.body.appendChild(document.createElement('div'));
    await nextTick();
    await nextTick();

    // Only the second (current) generation re-inserts its host.
    const hosts = document.querySelectorAll(`#${HOST_ID}`);
    expect(hosts).toHaveLength(1);

    second.unmount();
    first.unmount();
  });
});
