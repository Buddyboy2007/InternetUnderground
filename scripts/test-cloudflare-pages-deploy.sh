#!/usr/bin/env bash
set -euo pipefail

site_root="${IU_PAGES_SITE_ROOT:-$(pwd)}"
base_url="${IU_PAGES_BASE_URL:-}"

fail() {
  echo "test-cloudflare-pages-deploy: $*" >&2
  exit 1
}

assert_file() {
  local path="$1"
  if [[ ! -f "${site_root}/${path}" ]]; then
    fail "missing ${path}"
  fi
}

assert_dir() {
  local path="$1"
  if [[ ! -d "${site_root}/${path}" ]]; then
    fail "missing ${path}/"
  fi
}

assert_file_contains() {
  local file="$1"
  local pattern="$2"
  if ! grep -Eq "$pattern" "${site_root}/${file}"; then
    fail "expected pattern '${pattern}' in ${file}"
  fi
}

check_url() {
  local path="$1"
  local url="${base_url%/}${path}"
  local status

  status="$(curl -fsSIL -o /dev/null -w '%{http_code}' "${url}")"
  if [[ "${status}" != "200" ]]; then
    fail "expected 200 for ${url}, got ${status}"
  fi
  echo "${url} OK"
}

assert_file ".nojekyll"
assert_file "index.html"
assert_dir "iu"
assert_file "iu/index.html"
assert_dir "iu/search"
assert_file "iu/search/index.html"
assert_dir "compare"
assert_file "compare/index.html"
assert_dir "iu/archive/issue4/subgen"
assert_file "iu/archive/issue4/subgen/index.html"

assert_file_contains "compare/index.html" 'path=/iu/'
assert_file_contains "compare/index.html" '/iu/archive/issue4/subgen/'
assert_file_contains "docs/deploy/cloudflare-pages.md" 'internetunderground.thingsiloved.com'
assert_file_contains "docs/deploy/cloudflare-pages.md" 'No production DNS cutover'
assert_file_contains "docs/deploy/cloudflare-pages.md" 'Build output directory'

if [[ -z "${base_url}" ]]; then
  echo "Cloudflare Pages static contract checks passed."
  echo "Set IU_PAGES_BASE_URL to run live HTTP smoke checks."
  exit 0
fi

check_url "/"
check_url "/iu/"
check_url "/iu/search/"
check_url "/compare/"
check_url "/compare/?path=/iu/archive/issue4/subgen/"
check_url "/iu/archive/issue4/subgen/"

echo "Cloudflare Pages live smoke checks passed."
