#!/bin/sh
set -eu

browser_executable=$(node --input-type=module -e "import puppeteer from 'puppeteer'; process.stdout.write(await puppeteer.executablePath({headless: 'shell'}))")
if [ -n "${PUPPETEER_EXECUTABLE_PATH:-}" ]; then
  test -x "$browser_executable"
  exit
fi

# Puppeteer's Linux cache contains one directory per pinned Chrome build.
browser_directory=${browser_executable%/chrome-headless-shell-linux64/chrome-headless-shell}
browser_revision=${browser_directory##*/linux-}
case "$browser_revision" in
  ''|*[!0-9.]*) echo "Unexpected Chrome Headless Shell path: $browser_executable" >&2; exit 1 ;;
esac

if [ ! -x "$browser_executable" ]; then
  browser_archive="/tmp/chrome-headless-shell-${browser_revision}.zip"
  curl -fsSL "https://storage.googleapis.com/chrome-for-testing-public/${browser_revision}/linux64/chrome-headless-shell-linux64.zip" -o "$browser_archive"
  mkdir -p "$browser_directory"
  unzip -q -o "$browser_archive" -d "$browser_directory"
fi

test -x "$browser_executable"
