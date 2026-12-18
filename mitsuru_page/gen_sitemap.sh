#!/usr/bin/env bash
set -euo pipefail
BASE_URL="https://gc2223.com"
OUT_FILE="$(dirname "$0")/sitemap.xml"
{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for path in "/" "/privacy/" "/terms/"; do
    echo "  <url><loc>${BASE_URL}${path}</loc></url>"
  done
  echo '</urlset>'
} > "$OUT_FILE"
