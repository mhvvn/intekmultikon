// Ubah halaman canvas (*.dc.html) menjadi situs HTML statis untuk Vercel.
// Pakai: node build.mjs <folder canvas/project> <folder aset> <folder keluaran>
import fs from 'node:fs';
import path from 'node:path';

const [SRC, ASSETS, OUT] = process.argv.slice(2);
if (!SRC || !ASSETS || !OUT) throw new Error('pakai: node build.mjs SRC ASSETS OUT');

const SITE = 'https://intekmultikon.com'; // ganti bila domain berbeda

// Halaman publik: file canvas -> path keluaran -> URL bersih
const PAGES = {
  'Main.dc.html':             { out: 'index.html',                                 url: '/' },
  'UI-Layanan.dc.html':       { out: 'layanan.html',                               url: '/layanan' },
  'UI-LayananDetail.dc.html': { out: 'layanan/studi-kelayakan-energi.html',        url: '/layanan/studi-kelayakan-energi' },
  'UI-Tentang.dc.html':       { out: 'tentang.html',                               url: '/tentang' },
  'UI-Proyek.dc.html':        { out: 'proyek.html',                                url: '/proyek' },
  'UI-ProyekDetail.dc.html':  { out: 'proyek/wilayah-usaha-panbil.html',           url: '/proyek/wilayah-usaha-panbil' },
  'UI-Artikel.dc.html':       { out: 'artikel.html',                               url: '/artikel' },
  'UI-ArtikelDetail.dc.html': { out: 'artikel/tahapan-iuptlu-kawasan-industri.html', url: '/artikel/tahapan-iuptlu-kawasan-industri' },
  'UI-Kontak.dc.html':        { out: 'kontak.html',                                url: '/kontak' },
};
// Panel admin belum punya backend: tautan ke sana diarahkan ke Beranda
const LINK_FALLBACK = { 'UI-AdminArtikel.dc.html': '/', 'UI-AdminEditor.dc.html': '/' };

const BLOBS = {
  'c343f093e7d52fc7194069b6e403bb86': '/assets/img/tower.jpg',
  '9dfc7dbd91693cdf9da0523d9cf51104': '/assets/img/tower-tall.jpg',
  '9c52fa98bf92daa03c971a88336505b8': '/assets/img/solar.jpg',
  '90d1d071f248ea36972c1813c1183008': '/assets/img/switchgear.jpg',
  '73aa9840b9ad3f6b305948b42a20f282': '/assets/img/substation.jpg',
  'e5286ff0679bf45b626009592b76a3ec': '/assets/img/transformer.jpg',
  'f84b98fa98302394301e15e494bd3d21': '/assets/logo/logo-putih.png',
  '014e08257d1689e2c317f111ab3976b6': '/assets/logo/logo-warna.png',
};

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (v) => v.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function parse(file) {
  const raw = fs.readFileSync(path.join(SRC, file), 'utf8');
  const title = (raw.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const xdc = raw.match(/<x-dc>([\s\S]*?)<\/x-dc>/)[1];
  const helmet = (xdc.match(/<helmet>([\s\S]*?)<\/helmet>/) || [])[1] || '';
  const body = xdc.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
  const sm = raw.match(/<script type="text\/x-dc"[^>]*data-props='([^']*)'[^>]*>([\s\S]*?)<\/script>/);
  const propsMeta = sm ? JSON.parse(sm[1]) : {};
  const code = sm ? sm[2] : '';
  return { title, helmet, body, propsMeta, code };
}

function values(code, props) {
  if (!code.trim()) return {};
  const fn = new Function('props', `class DCLogic { constructor(p){ this.props = p; } }\n${code}\nreturn new Component(props).renderVals();`);
  return fn(props);
}

function lookup(expr, scope) {
  return expr.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
}

// Ganti {{a.b}} dengan nilai yang di-escape
const fill = (html, scope) => html.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, e) => {
  const v = lookup(e, scope);
  if (v === undefined) throw new Error(`nilai tidak ditemukan: ${e}`);
  return esc(v);
});

// Kembangkan <sc-for list="{{x}}" as="y">…</sc-for>, termasuk yang bersarang
function loops(html, scope) {
  const open = /<sc-for\b([^>]*)>/g;
  let out = '', pos = 0, m;
  while ((m = open.exec(html))) {
    // cari penutup yang seimbang
    let depth = 1, i = open.lastIndex;
    const tag = /<\/?sc-for\b[^>]*>/g; tag.lastIndex = i;
    let t;
    while (depth && (t = tag.exec(html))) depth += t[0].startsWith('</') ? -1 : 1;
    if (depth) throw new Error('sc-for tidak ditutup');
    const inner = html.slice(i, t.index);
    const listExpr = m[1].match(/list="\{\{\s*([\w.$]+)\s*\}\}"/)[1];
    const as = m[1].match(/as="(\w+)"/)[1];
    const list = lookup(listExpr, scope);
    if (!Array.isArray(list)) throw new Error(`bukan daftar: ${listExpr}`);
    out += html.slice(pos, m.index);
    for (const item of list) out += loops(inner, { ...scope, [as]: item });
    pos = tag.lastIndex; open.lastIndex = pos;
  }
  return fill(out + html.slice(pos), scope);
}

const helmets = new Set();
function render(file, attrs = {}) {
  const p = parse(file);
  const props = {};
  for (const [k, meta] of Object.entries(p.propsMeta)) if (!k.startsWith('$') && meta && 'default' in meta) props[k] = meta.default;
  Object.assign(props, attrs);
  const scope = values(p.code, props);
  helmets.add(p.helmet.trim());
  let html = loops(p.body, scope);
  // komponen <dc-import name="X" a="b"></dc-import>
  html = html.replace(/<dc-import\b([^>]*)>\s*<\/dc-import>/g, (_, a) => {
    const at = {};
    for (const [, k, v] of a.matchAll(/([\w-]+)="([^"]*)"/g)) if (!k.startsWith('hint-')) at[k] = unesc(v);
    const name = at.name; delete at.name;
    return render(`${name}.dc.html`, at);
  });
  return html;
}

function rewrite(html) {
  html = html.replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => {
    if (!BLOBS[id]) throw new Error(`blob tanpa file: ${id}`);
    return BLOBS[id];
  });
  html = html.replace(/href="([\w-]+\.dc\.html)"/g, (_, f) => {
    const url = PAGES[f]?.url ?? LINK_FALLBACK[f];
    if (!url) throw new Error(`tautan ke halaman tak dikenal: ${f}`);
    return `href="${url}"`;
  });
  return html;
}

// CSS bersama: gabungkan semua <style> dari helmet, tanpa duplikat aturan
function sharedCss() {
  const rules = [];
  for (const h of helmets) for (const [, css] of h.matchAll(/<style>([\s\S]*?)<\/style>/g))
    for (const line of css.split('\n').map((s) => s.trim()).filter(Boolean)) if (!rules.includes(line)) rules.push(line);
  return rules.join('\n') + '\n';
}

const DESCS = {
  '/': 'PT. Indoteknik Multi Konsultan (Intekmultikon), konsultan teknik ketenagalistrikan di Batam: studi kelayakan energi, perencanaan sistem tenaga listrik, mitigasi, dan pengawasan konstruksi.',
};

// hanya file halaman yang ditulis ulang; vercel.json, aset, 404 dll. tidak disentuh
for (const { out } of Object.values(PAGES)) fs.rmSync(path.join(OUT, out), { force: true });
const pages = [];
for (const [file, info] of Object.entries(PAGES)) {
  helmets.clear();
  const body = rewrite(render(file));
  const p = parse(file);
  pages.push({ file, info, body, title: p.title, css: sharedCss() });
}
// satu file CSS untuk semua halaman
const allRules = [];
for (const pg of pages) for (const l of pg.css.split('\n').filter(Boolean)) if (!allRules.includes(l)) allRules.push(l);

// Aturan yang hanya ada di halaman tertentu tetap aman digabung karena nama kelasnya berbeda per halaman;
// cek bentrok: kelas yang sama dengan isi berbeda
const bySelector = {};
for (const r of allRules) { const sel = r.split('{')[0]; (bySelector[sel] ||= []).push(r); }
const clashes = Object.entries(bySelector).filter(([s, rs]) => rs.length > 1 && !s.startsWith('@media'));

const perPageCss = clashes.length > 0;
if (!perPageCss) fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
if (!perPageCss) fs.writeFileSync(path.join(OUT, 'assets/css/site.css'), allRules.join('\n') + '\n');

for (const pg of pages) {
  const dest = path.join(OUT, pg.info.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const desc = DESCS[pg.info.url] || (pg.body.match(/<p[^>]*>([^<]{60,})<\/p>/) || [])[1] || DESCS['/'];
  const cssTag = perPageCss ? `<style>\n${pg.css}</style>` : '<link rel="stylesheet" href="/assets/css/site.css">';
  const doc = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pg.title}</title>
<meta name="description" content="${esc(desc.replace(/\s+/g, ' ').trim()).slice(0, 300)}">
<link rel="canonical" href="${SITE}${pg.info.url === '/' ? '/' : pg.info.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${pg.title}">
<meta property="og:image" content="${SITE}/assets/img/tower.jpg">
<meta name="theme-color" content="#21346E">
<link rel="icon" type="image/png" href="/assets/logo/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
${cssTag}
</head>
<body>
${pg.body.trim()}
</body>
</html>
`;
  fs.writeFileSync(dest, doc);
}
console.log(JSON.stringify({ pages: pages.map((p) => p.info.out), perPageCss, clashes: clashes.map(([s]) => s) }, null, 1));
