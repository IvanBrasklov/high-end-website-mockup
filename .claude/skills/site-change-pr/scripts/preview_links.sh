#!/usr/bin/env bash
# Print preview links for each page, pinned to the pushed HEAD commit:
# first the Cloudflare preview Worker, then a raw.githack.com backup.
# Usage: preview_links.sh <page.html> [more pages...]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
sha=$(git rev-parse HEAD)
branch=$(git branch --show-current)
if ! git branch -r --contains "$sha" | grep -q .; then
  echo "HEAD $sha isn't pushed yet; push the branch first ($branch)." >&2; exit 1
fi
repo=$(git remote get-url origin | sed -E 's#(https://github.com/|git@github.com:)##; s#\.git$##')
[ $# -eq 0 ] && set -- index.html
for page in "$@"; do
  [ -f "$page" ] || { echo "No such page: $page" >&2; exit 1; }
  echo "Cloudflare: https://iverflow-preview.iverny26.workers.dev/$sha/$page"
  echo "Backup:     https://raw.githack.com/$repo/$sha/$page"
done
