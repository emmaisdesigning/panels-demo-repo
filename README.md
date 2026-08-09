# Panels demo fixture

Local git fixture for the **Panels** app (`cursor-rooms`).

Each homepage variant lives on its own branch with a self-contained `index.html` at the branch root (inline CSS, no build step). Panels reads this repo via `git for-each-ref` / `git show <branch>:index.html` — no per-branch checkout or npm install.

All variant branches share the same **Vibe** vibecoding-tool homepage structure (nav + hero + CTA + feature line); only color palettes (and slight type accents) differ.

## Branches

| Branch | Variant |
| --- | --- |
| `main` | README only (no renderable surface) |
| `emmaisdesigning-homepage-bold` | Bold palette |
| `emmaisdesigning-homepage-quiet` | Quiet palette |
| `emmaisdesigning-homepage-warm` | Warm palette |
| `emmaisdesigning-homepage-cool` | Cool palette |
| `emmaisdesigning-homepage-minimal` | Minimal palette |

Naming pattern: `{username}-homepage-{quality}`.

## Use with Panels

Point Panels at this path (default sibling of `cursor-rooms`):

```text
/Users/emmamccann/panels-demo-repo
```

Or set `PANELS_REPO_PATH` when starting the Next app.

`origin` points at `https://github.com/emmaisdesigning/panels-demo-repo`. Panels uses that for detail-view **Open in GitHub** links (`…/tree/<branch>`). Override with `PANELS_REPO_REMOTE` or connect `{ remoteUrl }` if needed.
