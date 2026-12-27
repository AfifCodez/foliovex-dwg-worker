# foliovex-dwg-worker

The part of [Foliovex](https://foliovex.com) that reads AutoCAD DWG files. It is a Web Worker that runs [LibreDWG](https://www.gnu.org/software/libredwg/) (compiled to WebAssembly) in your browser: it receives the bytes of a DWG file and returns the bytes of a DXF file. Files never leave your device.

This repository is the complete source of the two files foliovex.com serves for this:

| File served | SHA-256 | Built from |
|---|---|---|
| `dwg-worker.js` | `b6c6fc1b5c0578fc76f86ab3c144698838bc00122e623c29925ccd2f189b8f48` | `src/dwg-worker.js` + LibreDWG's JavaScript glue, bundled by `build.sh` |
| `libredwg-web.wasm` | `c97614412e3cdf44e62f520fa877a50f2304e415c009a4567cdfb957efa0a9f9` | `@mlightcad/libredwg-web` 0.10.1 (source in `upstream/`) |

## Licence

GPL-3.0-or-later (see `COPYING`). LibreDWG is © the Free Software Foundation and contributors; the WebAssembly build is by the libredwg-web authors; `src/dwg-worker.js` is © 2026 Afif (afifcodez).

Only this worker is covered. The rest of Foliovex is a separate program: it starts the worker, sends it a DWG file and receives a standard DXF file back, and the two share no code or memory.

## Rebuild and check

Needs Node.js 18 or later.

```sh
sh build.sh
```

`build.sh` installs the exact pinned versions from `package-lock.json`, bundles the worker with esbuild and prints the SHA-256 of both files. They match the table above and the files on foliovex.com (`/cad/dwg-worker.js` and `/cad/libredwg-web.wasm`).

## Source of the WebAssembly module

`upstream/libredwg-web-0.10.1-source.tar.xz` is the complete source of `libredwg-web.wasm`: the [mlightcad/libredwg-web](https://github.com/mlightcad/libredwg-web) repository at tag `v0.10.1` (commit `47407cbc7dc489f58451c3b1acbbec8ad3966657`), with its `jsmn` submodule (commit `85695f3d5903b1cd5b4030efe50db3b4f5f3c928`). It contains LibreDWG's C source and the Emscripten build scripts (`bindings/javascript/package.json`: `build:prepare`, `build:obj`, `build:wasm`). The `libredwg-web.wasm` committed in that tag is byte-identical to the one published on npm and served by Foliovex.

To rebuild the WebAssembly module from source, install [Emscripten](https://emscripten.org/), unpack the archive, and in `bindings/javascript` run the `build:prepare`, `build:obj` and `build:wasm` scripts.

## Interface

```js
const worker = new Worker("dwg-worker.js", { type: "module" });
worker.postMessage({ id: 1, buf: dwgArrayBuffer }, [dwgArrayBuffer]);
worker.onmessage = (e) => {
  // { id, ok: true, code, dxf: ArrayBuffer }  or  { id, ok: false, error }
};
```

`code` is LibreDWG's result code; values below 128 are warnings and the DXF is still returned.

## Versions

| Foliovex worker | libredwg-web | esbuild |
|---|---|---|
| 1.0.0 | 0.10.1 | 0.27.2 |

Every change to the files foliovex.com serves is published here first, with a new version and new hashes.

---

AutoCAD is a registered trademark of Autodesk, Inc. Foliovex is not affiliated with or endorsed by Autodesk.
