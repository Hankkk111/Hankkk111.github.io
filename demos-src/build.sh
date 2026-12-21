#!/bin/sh
# Rebuilds the demos in ../demos from the real front ends.
# Needs the four project repos cloned side by side, each with "npm ci" run where its package.json is.
# Usage: REPOS=/path/to/repos ./build.sh
set -e
cd "$(dirname "$0")"
REPOS=$(cd "${REPOS:-../..}" && pwd)
OUT=${OUT:-$(cd .. && pwd)/demos}
WORK=$(mktemp -d)
cp -r . "$WORK"
for pair in inventory:inventory-management booking:appointment-booking assistant:ai-knowledge-assistant; do
  demo=${pair%%:*}; app=$REPOS/${pair#*:}/frontend
  cp -r "$app/src" "$WORK/$demo/src"
  cp "$app/package.json" "$WORK/$demo/"
  ln -s "$app/node_modules" "$WORK/$demo/node_modules"
  (cd "$WORK/$demo" && NODE_ENV=production node node_modules/vite/bin/vite.js build --outDir "$OUT/$demo" --logLevel warn)
  sed -i.bak 's/<script type="module" crossorigin src=/<script defer src=/' "$OUT/$demo/index.html" && rm "$OUT/$demo/index.html.bak"
done
ui=$REPOS/blog-platform/node_modules/swagger-ui-dist
mkdir -p "$OUT/blog"
cp blog/index.html blog/api.js blog/spec.js note.css "$OUT/blog/"
grep -v sourceMappingURL "$ui/swagger-ui.css" > "$OUT/blog/swagger-ui.css"
cp "$ui/swagger-ui-bundle.js" "$OUT/blog/"
cp "$ui/LICENSE" "$OUT/blog/swagger-ui-LICENSE.txt"
rm -rf "$WORK"
