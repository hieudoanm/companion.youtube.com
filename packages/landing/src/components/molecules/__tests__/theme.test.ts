import { describe, expect, it } from 'vitest';

import { DARK_THEME, LIGHT_THEME, THEME_STORAGE_KEY } from '../ThemeToggle';

describe('theme constants', () => {
  it('uses the youtube storage key and theme names', () => {
    // These must stay in sync with the init script and data-theme
    // attribute in src/app/layout.tsx.
    expect(THEME_STORAGE_KEY).toBe('youtube-theme');
    expect(LIGHT_THEME).toBe('youtube-light');
    expect(DARK_THEME).toBe('youtube-dark');
  });
});
