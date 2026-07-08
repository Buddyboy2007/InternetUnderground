# HAID Revamp Notes

## Purpose

Keep a running record of archive revamp work so changes to the modern shell,
asset structure, or typography can be reviewed and rolled back without touching
the preserved `iu/` snapshot.

## Original vs Modern Structure

- `iu/` remains the preserved archive snapshot.
- New documentation and rewrite experiments live outside `iu/`.
- Modernized image variants use a `-hd` suffix next to the original asset, such
  as `iu/navart/iuo.gif` -> `iu/navart/iuo-hd.png`.
- The repository root is treated as the published site entry point.
- Deployment helpers live under `deploy/iu-hd/` and `scripts/`.

## CSS Patterns

- Preserve the original archive content as much as possible.
- Prefer shared shell/layout CSS over page-specific rewrites.
- Keep typography and spacing changes isolated to the modern presentation layer.
- Avoid editing the historical archive files unless a restoration issue requires it.

## Experiments

- Static hosting checks should confirm that the repo root and `iu/` entry points
  resolve when served.
- Local deploy checks should validate the compose files and the Nginx/Traefik
  wiring before any live publish work.
- Any visual refresh should be treated as a reversible shell update, not a
  content rewrite.

## Rollback Anchors

- Restore the repo root and `iu/` snapshot as the canonical archive source.
- Revert `deploy/iu-hd/` or workflow changes if publish contracts drift.
- Keep a note of the last known-good local deploy command in `deploy/README.md`.

## Mobile Pilot Notes

- 2026-07-07: Completed a WebGuide culture mobile pilot on 12 detail pages under
  `iu/webguide/culture/` using the following shared pattern:
  viewport meta, `/iu/section.css`, `culture.css?v=20260707-mobile-pilot`,
  `wg-detail-body` and `wg-detail-panel section-panel` table/body classes.
- The pilot CSS additions are implemented in `iu/webguide/culture/culture.css` with
  scoped `.wg-detail-*` rules for mobile table collapse, image constraints, and
  wrapped image nav at the bottom.
- Validation for this pilot used the existing wrapper (`./scripts/validate.sh`),
  `git diff --check`, and the repo’s targeted hook check plus rendered checks at
  phone widths. A Chromium headless 390px screenshot validated readability and nav
  wrapping.
- 2026-07-07: Completed a second 12-page WebGuide culture mobile batch under the
  same scoped pattern and reused `iu/webguide/culture/culture.css` without any new
  CSS additions.
  The files are:
  `c_av.htm`, `c_awm.htm`, `c_bbo.htm`, `c_bfgotm.htm`, `c_bpf.htm`, `c_bt.htm`,
  `c_cazi.htm`, `c_ccw.htm`, `c_cdi.htm`, `c_cds.htm`, `c_cf.htm`, `c_cfwb.htm`.
- The combined 24-page batch validation used `git diff --check`, `./scripts/validate.sh`,
  a targeted hook check reporting 12 pages and 0 missing hooks for this batch, and a
  pre-pass missing viewport count of `1312`.
- 2026-07-07 link-check results for batch 2 and prior context are:
  `checked_references=30866`, `missing_references=31`,
  `unique_missing_references=30`.
- 2026-07-07: Completed the remaining WebGuide culture detail pages using the same
  responsive shell hooks, bringing the scope to all 134 `c_*.htm` detail pages.
  This removed all remaining `missing_hook_pages` (`0`), introduced no duplicate
  CSS references, and did not add any new CSS. Remaining target pages now include:
  viewport `<meta>`, `/iu/section.css`,
  `/iu/webguide/culture/culture.css?v=20260707-mobile-pilot`, `wg-detail-body`,
  and `wg-detail-panel` on every detail page under `iu/webguide/culture/`.
  Link-check validation for this completion pass remains:
  `checked_references=30866`, `missing_references=31`,
  `unique_missing_references=30`.
  Phone screenshots for `c_cn.htm` and `c_wwwaaas.htm` at `390x1400` confirmed
  readable article content and wrapped HOME/SEARCH/BACK image nav.
- This marks complete WebGuide culture detail responsive shell cleanup for the
  detail-page family only; other WebGuide families/areas are still pending responsive
  cleanup.
- 2026-07-07: Completed a mechanical viewport metadata pass across the remaining
  archive/repo HTML and HTM files. Archive check now reports
  `total=1363`, `missing_viewport=0`, `duplicate_viewport_files=0`;
  repo-wide check (excluding `.git` and `.pages-site`) reports
  `repo_html_files=1364`, `repo_missing_viewport=0`.
  `python3 scripts/check-archive-links.py --limit 0` remained at
  `checked_references=30866`, `missing_references=31`, `unique_missing_references=30`
  (known historical misses unchanged), and `./scripts/validate.sh` passed.
  The pass adds viewport `<meta>` tags only and does not claim complete responsive
  CSS/mobile layout polish.
- A Chromium headless phone screenshot at `390x1400` for `iu/webguide/culture/c_av.htm`
  confirmed readability, constrained WebGuide map behavior, and wrapped HOME/SEARCH/BACK
  image nav.
- Local Ollama/Qwen runs were slow and occasional runs timed out with partial output;
  model output is advisory only. Human/manual review and rendered validation are
  the gating criteria for future batches.

## Iteration Log

- 2026-06-23: Added deploy target contract checks and smoke coverage for the
  IU-HD path.
- 2026-06-23: Documented that the public hostname is still unresolved; live
  hosting remains a separate follow-up.
- 2026-06-23: Added the first archive image cleanup pass for `iuo` and
  documented the original-vs-modern asset structure.
- 2026-06-24: Corrected stale R620 static content so the live IU-HD endpoint
  serves `iuo-hd.png` and the current `iu/styles.css` path.
- 2026-06-24: Added the missing modern presentation shell to
  `iu/current/index.html` and verified the landing-page set through the live
  IU-HD endpoint.
- 2026-06-24: Verified shared nav/banner HD variants are present, referenced,
  and live for the WebGuide nav set, IMHO banner, and home navigation art.
- 2026-06-24: Added a representative detail-page presentation layer for the
  IMHO article family and rewired those pages to use `imho-hd.png`.

- 2026-07-07: Documented the completed WebGuide culture mobile pilot batch (12
  `iu/webguide/culture/c_*.htm` detail pages), scoped `culture.css` mobile behavior,
  and added validation + LLM-caveat review gates for subsequent batches.
- 2026-07-07: Added the second completed reference batch of 12
  `iu/webguide/culture/c_*.htm` detail pages (no new CSS), plus validation metrics
  (`checked_references=30646`, pre-pass missing viewport count `1312`) and screenshot evidence
  from `c_av.htm`.
- 2026-07-07: Completed the remaining 110 WebGuide culture detail pages for
  responsive shell hook coverage. Totals are now 134 pages with
  `culture_detail_pages=134`, `missing_hook_pages=0`, `duplicate_css_ref_pages=0`.
  Reused scoped existing `.wg-detail-*` rules; no new CSS added.
- 2026-07-07: Completed viewport metadata pass to clear remaining
  `missing_viewport` gaps across `iu/` and repo HTML/HTM scope (now 0 missing in both archive
  and repo-wide checks); no new CSS work beyond existing scoped mobile rules.

## Visual References

- Before: [`iu-index-before.png`](./iu-index-before.png)
- After: [`iu-index-after.png`](./iu-index-after.png)
