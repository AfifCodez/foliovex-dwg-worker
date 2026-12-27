#!/bin/sh
# Rebuilds exactly the two files Foliovex serves: dist/dwg-worker.js and dist/libredwg-web.wasm
set -e
npm ci
mkdir -p dist
npx esbuild src/dwg-worker.js --bundle --format=esm --minify --legal-comments=inline \
  --platform=browser --external:node:* --outfile=dist/dwg-worker.js
cp node_modules/@mlightcad/libredwg-web/wasm/libredwg-web.wasm dist/libredwg-web.wasm
( cd dist && sha256sum dwg-worker.js libredwg-web.wasm )
