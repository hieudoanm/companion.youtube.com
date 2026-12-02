# assets/

Canonical branding and demo media for youtube.com tools.

## Layout

```text
assets/
├── branding/
│   ├── svg/           # canonical sources (logo.svg, og.svg)
│   └── png/           # generated output — never edit
├── demo/
│   ├── svg/           # demo.svg (SMIL-animated terminal), terminal.svg (static)
│   └── png/           # generated output — never edit
├── svg-to-png.sh      # svg/* -> png/* via rsvg-convert
└── sync-assets.sh     # branding -> packages/landing/public/
```

## Regenerating

```bash
assets/svg-to-png.sh     # requires rsvg-convert (brew install librsvg)
assets/sync-assets.sh    # copies logo.svg, renders og.png + favicon.ico
```

`sync-assets.sh` also renders `favicon.ico` when ImageMagick (`magick`) is
installed.

## Content rules

- `demo.svg`/`terminal.svg` show the real install flow: `install.sh` →
  `youtube-companion-v3.zip` → `chrome://extensions` → Shorts hidden +
  watch-page quick actions. Keep demo text matching actual behaviour.
- Palette: red YouTube accents (`#ff3b30`, `#e62117`, `#b31217`) on the dark
  terminal theme (`#0b0b0b` bg, `#141414` window, `#ff8a5c` prompt,
  `#7dd3a8` success).
- `og.svg` is 1280x640; `logo.svg` is a 420x420 rounded mark used as the
  site favicon/logo. The mark is a white play triangle on the red gradient.
- Extension icons (`packages/extensions/browsers/public/icons/`) render the
  same mark — regenerate PNGs from `icon.svg` with `rsvg-convert` when it
  changes.
