/*!
 * Foliovex DWG worker — reads a DWG file and returns a DXF file.
 * Copyright (C) 2026 Afif (afifcodez)
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version. It is distributed WITHOUT ANY WARRANTY; see the GNU
 * General Public License for more details: https://www.gnu.org/licenses/
 *
 * Built on LibreDWG (GPL-3.0-or-later) via @mlightcad/libredwg-web 0.10.1.
 * Source: https://github.com/afifcodez/foliovex-dwg-worker
 *
 * Interface: the page posts { id, buf } where buf is the DWG file's bytes.
 * The worker answers { id, ok: true, code, dxf } with the DXF file's bytes,
 * or { id, ok: false, error }. Nothing else is exchanged.
 */
import createModule from "../node_modules/@mlightcad/libredwg-web/wasm/libredwg-web.js" // the package does not export this path;

let mod = null;
const CRITICAL = 128; // LibreDWG: codes below this are warnings, not failures

function cleanup() {
  for (const f of ["in.dwg", "out.dxf"]) {
    try { if (mod && mod.FS.analyzePath(f, false).exists) mod.FS.unlink(f); } catch (e) { /* ignore */ }
  }
}

self.onmessage = async (e) => {
  const { id, buf } = e.data || {};
  try {
    if (!(buf instanceof ArrayBuffer)) throw new Error("expected an ArrayBuffer");
    if (!mod) mod = await createModule({ locateFile: (f) => new URL(f, self.location.href).href });
    mod.FS.writeFile("in.dwg", new Uint8Array(buf));
    const code = mod.dwg_write_dxf("in.dwg", "out.dxf");
    if (code >= CRITICAL || !mod.FS.analyzePath("out.dxf", false).exists) {
      throw new Error("LibreDWG could not read this file (code " + code + ")");
    }
    const out = mod.FS.readFile("out.dxf");
    cleanup();
    self.postMessage({ id, ok: true, code, dxf: out.buffer }, [out.buffer]);
  } catch (err) {
    cleanup();
    // After a crash inside the WebAssembly module, start fresh next time.
    if (/abort|memory|unreachable/i.test(String(err))) mod = null;
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
