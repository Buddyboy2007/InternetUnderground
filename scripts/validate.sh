#!/usr/bin/env bash
set -euo pipefail

python3 scripts/generate-spottie-news.py
python3 scripts/validate-modern-reader.py
./scripts/test-cloudflare-pages-deploy.sh
