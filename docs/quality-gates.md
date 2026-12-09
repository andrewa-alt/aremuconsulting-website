# Quality gates

The `quality-gates/` directory holds the full gate kit: HTML validation, link checking, accessibility scanning, Lighthouse CI, and visual regression. The `.github/workflows/quality.yml` workflow runs the same `run-quality-gates.sh` script locally and in CI so the two never diverge.

## Running locally

```bash
HTML_SCOPE=root SITE_DIR=$(pwd) OUTPUT_DIR=/tmp/qg-$(date +%s) \
  ./quality-gates/run-quality-gates.sh
```

All five gates must exit 0 before merging. CI enforces the same.

## Thresholds

| Gate | Threshold |
|---|---|
| HTML errors | 0 |
| Broken links | 0 |
| New axe violations | 0 |
| Lighthouse Performance | ≥ 0.80 |
| Lighthouse Accessibility | ≥ 0.90 |
| Lighthouse Best Practices | ≥ 0.90 |
| Lighthouse SEO | ≥ 0.90 |

Resource budgets: 200 KB script · 150 KB CSS · 1 MB image · 1.5 MB total.

## Baseline ownership rule

**The agent (or developer) making an intentional site change is responsible for refreshing any baselines that change as a direct consequence of that change — in the same commit or PR — and must show the before/after diff in their report.**

Baselines that exist:

| Baseline | File | What it records |
|---|---|---|
| Accessibility | `quality-gates/config/accessibility-baseline.json` | Known axe fingerprints that are accepted (should be empty; add only with an explicit decision) |
| Screenshot | `quality-gates/playwright/snapshots/{375,768,1280}px/*.png` | Visual appearance of home, how-it-works, contact at three widths |

### How to refresh

**Accessibility baseline** — re-run in BASELINE_MODE:

```bash
HTML_SCOPE=root BASELINE_MODE=1 SITE_DIR=$(pwd) \
  OUTPUT_DIR=/tmp/qg-baseline ./quality-gates/run-quality-gates.sh
```

**Screenshot baselines** — update snapshots:

```bash
cd quality-gates/playwright
VISUAL_BASE_URL=http://127.0.0.1:4173 \
  PLAYWRIGHT_BROWSERS_PATH=./node_modules/playwright-core/.local-browsers \
  npx playwright test --update-snapshots
```

Always serve the site locally on port 4173 when regenerating screenshot baselines.

## HTML_SCOPE

CI and local runs both set `HTML_SCOPE=root`. This validates only the root-level `.html` files (the deployed pages). The `parts/` directory contains source templates that are intentionally incomplete HTML fragments and would produce false positives.
