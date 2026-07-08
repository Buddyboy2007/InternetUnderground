# Internet Underground Cloudflare Pages Deployment

Status: prepared for issue #41. Do not cut production DNS until the Pages lane
has live proof and operator approval.

## Deployment lanes

Current lanes:

- GitHub Pages archive:
  `https://lancer1977.github.io/InternetUnderground/`
- R620 IU-HD lane:
  `https://iu-hd.polyhydragames.com/`
- R620 compare tool:
  `https://iu-hd.polyhydragames.com/compare/`

Dedicated Cloudflare Pages lane:

- Cloudflare Pages project name: `internetunderground`
- Preferred custom hostname: `internetunderground.thingsiloved.com`
- Initial proof URL: the `*.pages.dev` preview/production URL assigned by
  Cloudflare Pages.
- Long-term plan: keep `iu-hd.polyhydragames.com` live until the dedicated
  Pages hostname proves all smoke paths. Move or alias user-facing traffic only
  after explicit operator approval.

## Cloudflare Pages settings

Use a no-build static deployment.

Recommended Git integration settings:

- Production branch: `master`
- Framework preset: `None`
- Build command: empty
- Build output directory: `/` for the repository root; use `.` if the
  Cloudflare UI rejects `/`
- Root directory: repository root
- Environment variables: none required

The Pages source is the repository root. This keeps the preserved archive,
`.nojekyll`, `index.html`, `/iu/`, `/compare/`, `reader/`, `content/`, and
generated static assets in one published tree. Do not use a generated static
export for this lane unless a future issue splits preserved archive content from
publishing artifacts.

## Required published paths

The Pages deployment must return `200` for:

- `/`
- `/iu/`
- `/iu/search/`
- `/compare/`
- `/iu/archive/issue4/subgen/`

The compare tool must also load an archive path with:

```text
/compare/?path=/iu/archive/issue4/subgen/
```

The archive intentionally keeps absolute `/iu/...` references. The dedicated
Pages hostname must serve the site from the domain root so those references keep
working. Do not deploy this lane under a subpath.

## DNS and cutover guardrails

The preferred hostname from issue #41 is:

```text
internetunderground.thingsiloved.com
```

Before adding it as a Pages custom domain:

1. Verify whether `thingsiloved.com` is managed in Cloudflare.
2. If it is not managed in Cloudflare, decide whether to delegate DNS hosting or
   create the required CNAME at the current DNS provider.
3. Add the custom domain to the `internetunderground` Pages project.
4. Confirm Cloudflare marks the domain active.
5. Run the smoke checklist below against the custom hostname.

No production DNS cutover is authorized by this document. Keep the R620
`iu-hd.polyhydragames.com` lane available until the Pages deployment has live
proof and an operator explicitly approves DNS changes.

## Smoke checklist

Repo-local checks:

```bash
./scripts/validate.sh
./scripts/test-iu-hd-deploy.sh
python3 scripts/check-archive-links.py --limit 0
```

Cloudflare Pages preview/live checks:

```bash
IU_PAGES_BASE_URL=https://internetunderground.pages.dev ./scripts/test-cloudflare-pages-deploy.sh
IU_PAGES_BASE_URL=https://internetunderground.thingsiloved.com ./scripts/test-cloudflare-pages-deploy.sh
```

Use the real `*.pages.dev` URL Cloudflare assigns if it differs from the example
above.

Manual browser checks:

- Open `/` and verify the landing page renders.
- Open `/iu/` and verify the preserved archive entry point renders.
- Open `/iu/search/` and verify absolute `/iu/...` navigation works.
- Open `/compare/?path=/iu/archive/issue4/subgen/` and verify the raw archive
  page loads in the compare frame.
- Open `/iu/archive/issue4/subgen/` and verify article images load.

## Issue #41 completion packet

This repo now defines the dedicated Pages lane, the target hostname plan, the
source/output settings, smoke-test tooling, and the no-cutover guardrail. The
external Cloudflare project creation and custom-domain activation still require
operator access to Cloudflare.
