# AGENTS.md

## Repo Purpose

InternetUnderground preserves the original Internet Underground static archive
and hosts the HAID rewrite/deploy work around that archive.

## Important Paths

- `README.md` - canonical project framing, live URLs, and preservation rules.
- `iu/` - preserved original site snapshot.
- `ARCHIVE_INVENTORY.md` and `BROKEN_LINKS.md` - archive inventory and link
  health notes.
- `docs/deploy/` - GitHub Pages, IU-HD, R620, and Cloudflare deployment notes.
- `deploy/iu-hd/` - local and R620 Nginx deployment contracts.
- `scripts/` - validation, deployment planning, and archive/link tooling.
- `00_agile/` - filesystem backlog for HAID and deployment work.

## Validation

Run the repo validation wrapper:

```bash
./scripts/validate.sh
```

The wrapper delegates to the IU-HD local Nginx smoke path. For deploy contract
changes, also run:

```bash
./scripts/test-iu-hd-deploy.sh
```

See `docs/validation.md` for the exact scope and non-mutating deployment
boundaries.

## Boundaries

- Preserve original archive files in `iu/` unless there is an explicit
  restoration reason.
- Do not apply Cloudflare DNS changes, R620 deploys, or GitHub Pages domain
  changes without explicit approval.
- Keep generated local event/output and runtime files out of source control.
- Keep HAID rewrite work separate from the preserved archive snapshot.
