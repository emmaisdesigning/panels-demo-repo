# Panels demo fixture

Local git fixture for the **Panels** app (`cursor-rooms`).

Each homepage variant branch has:

1. **Linked multi-page HTML** — `index.html`, `product.html`, `docs.html`, `pricing.html` with real `<a href>` links (same vibecoding layout; palette/type differ only)
2. **Pre-captured navigable screenshots** — `panels-capture/manifest.json` + PNGs + hotspot maps

Panels v1 serves captures via `git show <branch>:panels-capture/…` — no Playwright at view time.

## Branches

| Branch | Variant |
| --- | --- |
| `main` | README + capture script (not a grid peer) |
| `emmaisdesigning-homepage-bold` | Bold palette |
| `emmaisdesigning-homepage-quiet` | Quiet palette |
| `emmaisdesigning-homepage-warm` | Warm palette |
| `emmaisdesigning-homepage-cool` | Cool palette |
| `emmaisdesigning-homepage-minimal` | Minimal palette |

## Capture layout

```text
panels-capture/
  manifest.json
  home.png
  product.png
  docs.png
  pricing.png
```

Hotspots are normalized 0–1 rects (`x,y,w,h` + `targetPageId`) for a 1280×800 viewport.

## Regenerate screenshots

```bash
mkdir -p /tmp/panels-capture-tools && cd /tmp/panels-capture-tools
pnpm init && pnpm add playwright && pnpm exec playwright install chromium

cd /Users/emmamccann/panels-demo-repo
PLAYWRIGHT_MODULE=/tmp/panels-capture-tools/node_modules/playwright \
  node scripts/build-and-capture.mjs
```

Optional: `ONLY_BRANCHES=emmaisdesigning-homepage-bold`

## Graduate demo

Panels **Graduate** points local `main` at a chosen tip and renames other candidates under `archive/…`. Restore the five-panel board:

```bash
git fetch origin
git checkout main
for b in bold quiet warm cool minimal; do
  git branch -f emmaisdesigning-homepage-$b origin/emmaisdesigning-homepage-$b
done
git branch | grep 'archive/' | xargs -n1 git branch -D
```

## Use with Panels

Default sibling path: `/Users/emmamccann/panels-demo-repo`  
`origin` → `https://github.com/emmaisdesigning/panels-demo-repo`
