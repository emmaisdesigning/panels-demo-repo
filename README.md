# Panels demo fixture

Local git fixture for the **Panels** app (`cursor-rooms`).

Each design direction lives on its own branch with a self-contained `index.html` at the branch root (inline CSS, no build step). Panels reads this repo via `git for-each-ref` / `git show <branch>:index.html` — no per-branch checkout or npm install.

## Branches

| Branch | Direction |
| --- | --- |
| `main` | README only (no renderable surface) |
| `direction/bold-hero` | Full-bleed brand hero |
| `direction/quiet-metrics` | Metrics dashboard |
| `direction/three-tier-pricing` | Pricing tiers |
| `direction/editorial-spread` | Editorial magazine spread |
| `direction/mobile-onboarding` | Mobile onboarding flow |

## Use with Panels

Point Panels at this path (default sibling of `cursor-rooms`):

```text
/Users/emmamccann/panels-demo-repo
```

Or set `PANELS_REPO_PATH` when starting the Next app.
