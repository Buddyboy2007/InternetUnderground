# Validation

## Command

Run the repo-native validation wrapper:

```bash
./scripts/validate.sh
```

The wrapper delegates to `scripts/validate-iu-hd.sh`, starts the local IU-HD
Nginx compose deployment, verifies the configured hostnames, and tears the stack
down on exit.

## Deployment Contract

For deployment contract changes, run:

```bash
./scripts/test-iu-hd-deploy.sh
```

This checks the local compose file, R620 Traefik compose file, Nginx server
block, and deployment README expectations without applying Cloudflare or R620
changes.

## Boundaries

- Do not apply Cloudflare DNS changes without explicit operator approval.
- Do not deploy to R620 without explicit operator approval.
- Keep the preserved `iu/` archive separate from HAID rewrite work.
- Archive link checks are available through `scripts/check-archive-links.py`,
  but known missing historical links are tracked separately from the IU-HD smoke
  gate.
