export interface FloatingWidgetToggle {
  key: string;
  label: string;
}

export interface FloatingWidgetActions {
  backToTop: () => void;
  refresh: () => void;
  updateSetting: (key: string, value: boolean) => void;
  primary?: () => void | Promise<void>;
}

export interface FloatingWidgetController {
  unmount: () => void;
  updateSettings: (settings: Record<string, boolean>) => void;
  setStatus: (message: string, isError?: boolean) => void;
}

export interface FloatingWidgetOptions {
  hostId: string;
  ariaPrefix: string;
  toggles: FloatingWidgetToggle[];
  settings?: Record<string, boolean>;
  primaryAction?: { label: string; icon: string };
}

const defaultActions: FloatingWidgetActions = {
  backToTop: () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  },
  refresh: () => {
    window.location.reload();
  },
  updateSetting: () => undefined,
};

let mountGeneration = 0;

const createButton = (
  action: string,
  label: string,
  icon: string
): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.dataset.action = action;
  button.setAttribute('aria-label', label);
  button.title = label;

  const iconElement = document.createElement('span');
  iconElement.className = 'icon';
  iconElement.setAttribute('aria-hidden', 'true');
  iconElement.textContent = icon;

  const labelElement = document.createElement('span');
  labelElement.textContent = label;

  button.append(iconElement, labelElement);
  return button;
};

const createToggle = (
  key: string,
  label: string,
  checked: boolean
): HTMLLabelElement => {
  const row = document.createElement('label');
  row.className = 'toggle-row';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.dataset.setting = key;

  const text = document.createElement('span');
  text.textContent = label;

  row.append(input, text);
  return row;
};

export const mountFloatingWidget = (
  options: FloatingWidgetOptions,
  actions: Partial<FloatingWidgetActions> = {}
): FloatingWidgetController => {
  const resolvedActions: FloatingWidgetActions = {
    ...defaultActions,
    ...actions,
  };
  const generation = ++mountGeneration;
  document.getElementById(options.hostId)?.remove();

  const host = document.createElement('div');
  host.id = options.hostId;
  host.style.cssText = [
    'all: initial',
    'display: block',
    'position: fixed',
    'top: 20px',
    'right: 20px',
    'z-index: 2147483647',
  ].join(';');

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    .widget {
      box-sizing: border-box;
      display: flex;
      align-items: flex-end;
      flex-direction: column;
      width: 44px;
      height: 44px;
      padding: 5px;
      border: 1px solid rgba(22, 223, 255, 0.35);
      border-radius: 999px;
      background: rgba(2, 8, 19, 0.92);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(14px);
      color: #ededed;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }

    .widget.expanded {
      width: max-content;
      min-width: 260px;
      max-width: min(320px, calc(100vw - 40px));
      height: auto;
      padding: 6px;
      border-radius: 18px;
    }

    .launcher {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 999px;
      background: rgba(22, 223, 255, 0.1);
      color: #16dfff;
      font: 700 15px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      cursor: pointer;
    }

    .launcher:focus-visible {
      outline: 2px solid #16dfff;
      outline-offset: 2px;
    }

    .widget.expanded .launcher {
      background: rgba(22, 223, 255, 0.18);
      color: #8afaff;
    }

    .quick-row,
    .panel {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .panel {
      align-items: stretch;
      align-self: stretch;
      flex-direction: column;
      margin-top: 6px;
      padding-top: 10px;
      border-top: 1px solid rgba(22, 223, 255, 0.18);
    }

    .panel[hidden] {
      display: none;
    }

    .action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 32px;
      padding: 7px 10px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: #ededed;
      font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.01em;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background 150ms ease,
        color 150ms ease,
        transform 150ms ease;
    }

    .action:hover:not(:disabled) {
      background: rgba(22, 223, 255, 0.14);
      color: #8afaff;
      transform: translateY(-1px);
    }

    .action:active:not(:disabled) {
      transform: translateY(0);
    }

    .action:focus-visible,
    .toggle-row input:focus-visible {
      outline: 2px solid #16dfff;
      outline-offset: 2px;
    }

    .action:disabled {
      cursor: wait;
      opacity: 0.55;
    }

    .primary {
      width: 100%;
      justify-content: center;
      border-radius: 10px;
      background: #008cff;
      color: #fff;
    }

    .primary:hover:not(:disabled) {
      background: #16dfff;
      color: #020813;
    }

    .toggle-row {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 24px;
      color: #ededed;
      font-size: 11px;
      cursor: pointer;
      user-select: none;
    }

    .toggle-row input {
      width: 14px;
      height: 14px;
      margin: 0;
      accent-color: #008cff;
      cursor: pointer;
    }

    .status {
      min-height: 14px;
      margin: 0;
      color: #7d93ad;
      font-size: 10px;
      line-height: 1.4;
    }

    .status.error {
      color: #ff5d6c;
    }

    .icon {
      color: #16dfff;
      font-size: 13px;
      line-height: 1;
    }

    .primary .icon {
      color: currentColor;
    }
  `;

  const widget = document.createElement('div');
  widget.className = 'widget';

  const launcherButton = document.createElement('button');
  launcherButton.type = 'button';
  launcherButton.className = 'launcher';
  launcherButton.textContent = '☰';
  launcherButton.setAttribute('aria-label', `${options.ariaPrefix} actions`);
  launcherButton.setAttribute('aria-expanded', 'false');
  launcherButton.title = `${options.ariaPrefix} actions`;

  const quickRow = document.createElement('div');
  quickRow.className = 'quick-row';
  quickRow.setAttribute('role', 'group');
  quickRow.setAttribute('aria-label', `${options.ariaPrefix} quick actions`);

  const backToTopButton = createButton('backToTop', 'Back to Top', '↑');
  const refreshButton = createButton('refresh', 'Refresh', '⟳');
  quickRow.append(backToTopButton, refreshButton);

  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.hidden = true;

  let primaryButton: HTMLButtonElement | null = null;
  if (options.primaryAction && resolvedActions.primary) {
    primaryButton = createButton(
      'primary',
      options.primaryAction.label,
      options.primaryAction.icon
    );
    primaryButton.classList.add('primary');
  }

  const toggleRows = options.toggles.map((toggle) =>
    createToggle(
      toggle.key,
      toggle.label,
      options.settings?.[toggle.key] !== false
    )
  );

  const status = document.createElement('p');
  status.className = 'status';
  status.setAttribute('role', 'status');

  panel.append(quickRow);
  if (primaryButton) panel.append(primaryButton);
  panel.append(...toggleRows, status);
  widget.append(launcherButton, panel);
  shadow.append(style, widget);

  const handlePrimaryClick = (): void => {
    if (!primaryButton || !resolvedActions.primary) return;
    const run = resolvedActions.primary;
    primaryButton.disabled = true;
    void (async () => {
      try {
        await run();
      } catch {
        status.textContent = 'Action failed.';
        status.classList.add('error');
      } finally {
        primaryButton.disabled = false;
      }
    })();
  };
  const setExpanded = (expanded: boolean): void => {
    widget.classList.toggle('expanded', expanded);
    panel.hidden = !expanded;
    launcherButton.setAttribute('aria-expanded', String(expanded));
  };
  const handleLauncherClick = (): void => {
    setExpanded(panel.hidden !== false);
  };
  const handleMouseEnter = (): void => {
    setExpanded(true);
  };
  const handleMouseLeave = (): void => {
    setExpanded(false);
  };
  const handleFocusIn = (): void => {
    setExpanded(true);
  };
  const handleFocusOut = (): void => {
    setTimeout(() => {
      if (!shadow.activeElement && !host.matches(':hover')) setExpanded(false);
    }, 0);
  };

  backToTopButton.addEventListener('click', resolvedActions.backToTop);
  refreshButton.addEventListener('click', resolvedActions.refresh);
  primaryButton?.addEventListener('click', handlePrimaryClick);
  launcherButton.addEventListener('click', handleLauncherClick);
  host.addEventListener('mouseenter', handleMouseEnter);
  host.addEventListener('mouseleave', handleMouseLeave);
  widget.addEventListener('focusin', handleFocusIn);
  widget.addEventListener('focusout', handleFocusOut);

  const settingInputs = toggleRows
    .map((row) => row.querySelector('input'))
    .filter((input): input is HTMLInputElement => input !== null);
  for (const input of settingInputs) {
    input.addEventListener('change', () => {
      resolvedActions.updateSetting(input.dataset.setting ?? '', input.checked);
    });
  }

  let observedBody: HTMLElement | null = null;
  const ensureMounted = (): void => {
    const parent = document.body ?? document.documentElement;
    if (!host.isConnected) parent.appendChild(host);
  };
  const observer = new MutationObserver(() => {
    if (generation !== mountGeneration) {
      observer.disconnect();
      return;
    }
    ensureMounted();
    if (document.body && observedBody !== document.body) {
      observedBody = document.body;
      observer.observe(document.body, { childList: true });
    }
  });

  ensureMounted();
  observer.observe(document.documentElement, { childList: true });
  if (document.body) {
    observedBody = document.body;
    observer.observe(document.body, { childList: true });
  }

  return {
    unmount: () => {
      observer.disconnect();
      backToTopButton.removeEventListener('click', resolvedActions.backToTop);
      refreshButton.removeEventListener('click', resolvedActions.refresh);
      primaryButton?.removeEventListener('click', handlePrimaryClick);
      launcherButton.removeEventListener('click', handleLauncherClick);
      host.removeEventListener('mouseenter', handleMouseEnter);
      host.removeEventListener('mouseleave', handleMouseLeave);
      widget.removeEventListener('focusin', handleFocusIn);
      widget.removeEventListener('focusout', handleFocusOut);
      host.remove();
    },
    updateSettings: (settings) => {
      for (const input of settingInputs) {
        const key = input.dataset.setting ?? '';
        if (settings[key] !== undefined) input.checked = settings[key];
      }
    },
    setStatus: (message, isError = false) => {
      status.textContent = message;
      status.classList.toggle('error', isError);
    },
  };
};
