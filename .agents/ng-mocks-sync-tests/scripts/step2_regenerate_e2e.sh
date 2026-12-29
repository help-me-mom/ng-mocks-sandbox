#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
ROOT_DIR=$(CDPATH= cd -- "$SCRIPT_DIR/../../.." && pwd)
SRC_DIR="$ROOT_DIR/src"
OUT_FILE="$SRC_DIR/e2e.ts"
TMP_FILE="$(mktemp)"
trap 'rm -f "$TMP_FILE"' EXIT

{
  printf "import './test.spec';\n\n"
  find "$SRC_DIR/examples" -type f -name '*.spec.ts' \
    | LC_ALL=C sort \
    | while IFS= read -r file; do
        rel="${file#$SRC_DIR/}"
        printf "import './%s';\n" "${rel%.ts}"
      done
} >"$TMP_FILE"

mv "$TMP_FILE" "$OUT_FILE"

echo "Regenerated $OUT_FILE"
