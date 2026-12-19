# anjieyang.com

Static personal site for Anjie Yang, served directly via GitHub Pages (`.nojekyll`, no build step).

- `index.html` — Main single-page site (self-hosted Inter variable font, print stylesheet, accessible navigation).
- `notes/routing-and-prompt-caching.html` — Engineering post-mortem on mid-trajectory model routing vs. prefix prompt caching.
- `llms.txt` — Plain-text machine-readable profile synchronized with `index.html`.
- `fonts/inter-var-latin.woff2` — Self-hosted Inter variable Latin subset (SIL OFL 1.1).
- `favicon.ico`, `favicon.svg`, `favicon.png`, `apple-touch-icon.png`, `images/` — Icons, portrait, and Open Graph cards (`og-image.png`, `og-note-routing.png`).

## Winter decorations

The homepage loads `winter/holiday.js` only from Dec 15 through Jan 7 in the visitor's time zone. The slim garland and two small winter scenes in the bottom corners are transparent SVG overlays above the page text that let clicks pass through. Both respect the reduced motion preference and the pause button.
