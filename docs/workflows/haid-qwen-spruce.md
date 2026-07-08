# HAID Qwen Spruce Workflow

Use a local coding model to draft or refine visual cleanup work before applying changes by hand.

## Current pilot state (2026-07-07)

The second WebGuide culture mobile batch is now complete.
Reference batch 1 (12 pages):

- `iu/webguide/culture/c_95a.htm`
- `iu/webguide/culture/c_aa.htm`
- `iu/webguide/culture/c_ab.htm`
- `iu/webguide/culture/c_ac.htm`
- `iu/webguide/culture/c_afa.htm`
- `iu/webguide/culture/c_afb2.htm`
- `iu/webguide/culture/c_ak.htm`
- `iu/webguide/culture/c_ali.htm`
- `iu/webguide/culture/c_alo.htm`
- `iu/webguide/culture/c_aoesofw.htm`
- `iu/webguide/culture/c_api.htm`
- `iu/webguide/culture/c_aptm.htm`

Second reference batch (12 pages):

- `iu/webguide/culture/c_av.htm`
- `iu/webguide/culture/c_awm.htm`
- `iu/webguide/culture/c_bbo.htm`
- `iu/webguide/culture/c_bfgotm.htm`
- `iu/webguide/culture/c_bpf.htm`
- `iu/webguide/culture/c_bt.htm`
- `iu/webguide/culture/c_cazi.htm`
- `iu/webguide/culture/c_ccw.htm`
- `iu/webguide/culture/c_cdi.htm`
- `iu/webguide/culture/c_cds.htm`
- `iu/webguide/culture/c_cf.htm`
- `iu/webguide/culture/c_cfwb.htm`

The second batch uses the same scoped mobile pattern as batch 1 (viewport `<meta>`, `/iu/section.css`, `/iu/webguide/culture/culture.css?v=20260707-mobile-pilot`, `BODY CLASS="wg-detail-body"`, `TABLE CLASS="wg-detail-panel section-panel"`) and did not add new CSS; it reused existing scoped `culture.css` rules.

Treat this as a finished reference batch, not the completion of all mobile work.

## Viewport metadata completion (2026-07-07)

This pass closed remaining viewport gaps in the archive/repo HTML and HTM content only:

- Before this pass: `missing_viewport=1312` in archive checks under `iu/`.
- After this pass: archive check `total=1363`, `missing_viewport=0`, `duplicate_viewport_files=0`.
- Repo-wide HTML/HTM check (excluding `.git` and `.pages-site`) reports
  `repo_html_files=1364`, `repo_missing_viewport=0`.
- `python3 scripts/check-archive-links.py --limit 0` returned
  `checked_references=30646`, `missing_references=31`, `unique_missing_references=30`
  (historical misses unchanged).
- `./scripts/validate.sh` passed with IU-HD smoke.

This change is metadata-only (`<meta name="viewport"...>`) and does not imply complete mobile CSS or layout polish across every page.

## Purpose

The goal is to offload repetitive page-spruce work while keeping human control over the final diff.

## Recommended model

- Use a local coding model such as Qwen Coder or a comparable code-focused model.
- Keep the model focused on one page or one asset family at a time.
- If `ollama` is not installed locally, the helper scripts can fall back to the
  Docker-based Ollama runtime.

## Suggested loop

1. Pick a narrow target page or asset family.
2. Ask the model for a read-only review of readability problems.
3. Ask for a minimal CSS or asset cleanup proposal.
4. Apply the change in the repo manually.
5. Run validation and review gates before moving on.

## Batch mode

For multiple pages, use `scripts/qwen-spruce-batch.sh` with a target list such as
`docs/workflows/haid-targets.txt`. Each target should be one repo-relative file
path per line.

Use comment lines (`# ...`) in the target list to separate completed and pending
sets so reruns stay intentional.

## Review gates for each batch

The model output is advisory only. For this workflow, keep the following gates
as the actual acceptance criteria:

1. Apply any suggested edits manually; do not rewrite preserved copy or replace
   original assets in place.
2. Run existing validation commands from `docs/validation.md` (at minimum `./scripts/validate.sh`,
   `git diff --check`, and the targeted hook check used in this repo).
3. Confirm link-check baselines remain aligned. The last known baseline is:
   `checked_references=30646`, `missing_references=31`, `unique_missing_references=30`.
4. Render a representative viewport check at approximately 390px wide and confirm the
   page is readable and the bottom image nav wraps cleanly.
5. Record any model-risk notes and manual decisions in the revamp notes for traceability.

## Good prompts

- "Review this page for readability issues on narrow/mobile layouts."
- "Suggest a minimal CSS pass that keeps the archive look while improving mobile table behavior, image sizing, and spacing."
- "Identify which images on this page are candidates for AI cleanup or upscaling."
- "Propose a safe original-vs-derived asset naming scheme for this folder."
- "Inspect this page and produce a minimal responsive CSS patch."

Use short diff-focused prompts for large batches so partial/timeout responses can still
be reviewed by humans quickly.

## Guardrails

- Do not let the model rewrite archive copy.
- Do not replace originals in place.
- Prefer one page, one asset family, or one folder per run.
- Treat the model output as a draft, not as source of truth.
- For this codebase, assume the model can be slow or incomplete; human/manual review and rendered validation are the primary gates.

## Notes

If a background runner is added later, this document should become its operating contract.
