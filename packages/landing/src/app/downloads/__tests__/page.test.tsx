import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import Downloads from '../page';

const html = renderToStaticMarkup(<Downloads />);

describe('downloads page', () => {
  it('links the MV3 Chromium artifacts', () => {
    expect(html).toContain(
      'href="https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v3.crx"'
    );
    expect(html).toContain(
      'href="https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v3.zip"'
    );
  });

  it('links the MV2 Firefox artifacts', () => {
    expect(html).toContain(
      'href="https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v2.xpi"'
    );
    expect(html).toContain(
      'href="https://github.com/hieudoanm/companion.youtube.com/releases/latest/download/youtube-companion-v2.zip"'
    );
  });

  it('links the latest release', () => {
    expect(html).toContain(
      'https://github.com/hieudoanm/companion.youtube.com/releases/latest'
    );
  });
});
