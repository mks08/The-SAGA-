/**
 * Which characters the page fonts can draw.
 *
 * A character that is in none of the bundled fonts is drawn by a system font that the browser has to search for while it lays out the page, which cost about
 * 100 ms of blocking time on a phone-class CPU (see src/fonts/README.md). scripts/build-seo.js uses this to fail the build when a page's text needs such a search.
 *
 * It reads the cmap table of the WOFF2 files in src/fonts directly (WOFF2 = a brotli stream holding the font tables; cmap is never transformed), so it needs no packages.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Table tags a WOFF2 directory can refer to by index (WOFF2 spec, 5.1).
const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

function readBase128(buf, pos) {
  let value = 0;
  for (let i = 0; i < 5; i++) {
    const byte = buf[pos.p++];
    value = value * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) return value;
  }
  throw new Error('bad UIntBase128');
}

/** The cmap table (as a Buffer) of a WOFF2 file. */
function cmapOf(file) {
  const buf = fs.readFileSync(file);
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${file}: not a WOFF2 file`);
  const numTables = buf.readUInt16BE(12);
  const compressedSize = buf.readUInt32BE(20);
  const pos = { p: 48 };
  const dir = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[pos.p++];
    const idx = flags & 0x3f;
    const tag = idx === 63 ? buf.toString('latin1', pos.p, (pos.p += 4)) : KNOWN_TAGS[idx];
    const transformVersion = flags >> 6;
    const origLength = readBase128(buf, pos);
    // glyf and loca are stored transformed unless the transform version is 3; every other table is stored as it is unless the version is non-zero.
    const transformed = tag === 'glyf' || tag === 'loca' ? transformVersion !== 3 : transformVersion !== 0;
    const length = transformed ? readBase128(buf, pos) : origLength;
    dir.push({ tag, length });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(pos.p, pos.p + compressedSize));
  let off = 0;
  for (const t of dir) {
    if (t.tag === 'cmap') return data.subarray(off, off + t.length);
    off += t.length;
  }
  throw new Error(`${file}: no cmap table`);
}

/** Set of the code points a cmap table maps to a real glyph (formats 4 and 12, Unicode subtables). */
function codePointsOf(cmap) {
  const out = new Set();
  const n = cmap.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const platform = cmap.readUInt16BE(4 + i * 8), encoding = cmap.readUInt16BE(6 + i * 8), off = cmap.readUInt32BE(8 + i * 8);
    if (!(platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10)))) continue;
    const format = cmap.readUInt16BE(off);
    if (format === 4) {
      const segs = cmap.readUInt16BE(off + 6) / 2;
      const endAt = off + 14, startAt = endAt + segs * 2 + 2, deltaAt = startAt + segs * 2, rangeAt = deltaAt + segs * 2;
      for (let s = 0; s < segs; s++) {
        const end = cmap.readUInt16BE(endAt + s * 2), start = cmap.readUInt16BE(startAt + s * 2);
        const delta = cmap.readUInt16BE(deltaAt + s * 2), range = cmap.readUInt16BE(rangeAt + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let gid;
          if (range === 0) gid = (c + delta) & 0xffff;
          else {
            const at = rangeAt + s * 2 + range + (c - start) * 2;
            gid = at + 2 <= cmap.length ? cmap.readUInt16BE(at) : 0;
            if (gid) gid = (gid + delta) & 0xffff;
          }
          if (gid) out.add(c);
        }
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(off + 12);
      for (let g = 0; g < groups; g++) {
        const start = cmap.readUInt32BE(off + 16 + g * 12), end = cmap.readUInt32BE(off + 20 + g * 12), gid = cmap.readUInt32BE(off + 24 + g * 12);
        for (let c = start; c <= end; c++) if (gid + (c - start)) out.add(c);
      }
    }
  }
  return out;
}

/** Union of the code points of the bundled brand faces and SV Symbols (src/fonts/*.woff2). */
function bundledCodePoints(fontsDir) {
  const all = new Set();
  for (const f of fs.readdirSync(fontsDir).filter((n) => n.endsWith('.woff2'))) {
    for (const c of codePointsOf(cmapOf(path.join(fontsDir, f)))) all.add(c);
  }
  return all;
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ngsp: ' ', shy: '­', hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', middot: '·', times: '×', rarr: '→', larr: '←', copy: '©', reg: '®', trade: '™', euro: '€', rupee: '₹' };
const decodeEntities = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => (NAMED[n.toLowerCase()] !== undefined ? NAMED[n.toLowerCase()] : m));

/**
 * Characters a page draws that no bundled font has. `html` is a rendered page. Visible text only: scripts, styles, comments and tags are dropped; the text of
 * placeholder attributes is added. Devanagari (the Hindi link in the header) is drawn by the system font on purpose and is allowed.
 * Returns [{ ch, code, count }] sorted by count.
 */
function uncoveredIn(html, covered) {
  const body = html.slice(Math.max(0, html.indexOf('<body')));
  const placeholders = [...body.matchAll(/\bplaceholder="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const text = decodeEntities(body.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ') + ' ' + placeholders);
  const counts = new Map();
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if (c < 0x21 || covered.has(c)) continue;                                  // control characters and spaces never need a glyph
    if (c >= 0x0900 && c <= 0x097f) continue;                                  // Devanagari: system font by design
    if (/^[\p{Default_Ignorable_Code_Point}\p{Zs}\p{Cc}]$/u.test(ch)) continue;  // zero-width and other invisible characters
    counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  return [...counts].map(([ch, count]) => ({ ch, code: 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), count })).sort((a, b) => b.count - a.count);
}

module.exports = { bundledCodePoints, uncoveredIn, codePointsOf, cmapOf };
