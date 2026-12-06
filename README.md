# agionline.de

Personal site disguised as a product announcement that never arrives.

The domain reads two ways. *AGI online* is artificial general intelligence, live. *Agi online* is Florian, reachable. The page plays the first reading straight for as long as it can: a launch countdown that counts up and keeps getting revised, seven screens of corporate vagueness, a Matrix-style character wall that occasionally resolves a blog tag out of the noise. Only near the bottom does it admit the second reading.

## Structure

Everything is one file. `index.html` contains all markup, CSS, and JS. There is no build step, no framework, and no external request: system font stacks, an inline SVG favicon, canvas-drawn backgrounds. Nothing to consent to, so no banner.

- German and English, auto-detected from the browser, toggle top right, persisted in `localStorage`.
- Dark and light theme, following `prefers-color-scheme`, same treatment.
- `prefers-reduced-motion` disables the walls, reveals, and pulses.

`werberaeumer/`, `adsweeper/` and `buscanuncios/` are a separate static game in German, English and Spanish, one folder per language (part 2 in `teil2/`, `part2/`, `parte2/`). Script and styles exist once in `werberaeumer/`; the other two folders only hold `index.html` shells. The three folders are a copy of the `werberaeumer` repo: change it there and copy them over. When a script or stylesheet changes, bump `?v=` in the six `index.html` files, otherwise returning visitors get the new page with the old cached script for up to ten minutes.

## Development

Open `index.html` in a browser. That is the whole loop.

Before committing script changes, run:

```
node test-runtime.mjs
```

It executes the page script against a DOM shim, pumps eight seconds of fake animation frames, and fails on the class of runtime error `node --check` cannot see (it exists because a temporal-dead-zone bug once froze the entire page while the syntax check stayed green).

## Deployment

GitHub Pages from `main`, custom domain via `CNAME`. DNS at IONOS: apex `A`/`AAAA` records to the GitHub Pages IPs, `www` CNAME to `scriptease.github.io`, HTTPS from GitHub's certificate.
