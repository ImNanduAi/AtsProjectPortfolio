// Reads content/projects/* and prepares everything the website needs (runs automatically before dev and build).
//   content/projects/<NN>-<name>/project.json   text
//   content/projects/<NN>-<name>/images/*       photos (first one is the cover)
//   content/projects/<NN>-<name>/videos/*       video files (mp4/webm/mov)
//   content/projects/<NN>-<name>/*.pdf          brochure
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'content', 'projects');
const OUT = path.join(ROOT, 'public', 'projects');
const JSON_OUT = path.join(ROOT, 'lib', 'projects.generated.json');

const IMG = /\.(jpe?g|png|webp|gif|avif|tiff?)$/i;
const VID = /\.(mp4|webm|mov)$/i;
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
const warn = (m) => console.warn(`  ! ${m}`);
const str = (v, max) => String(v ?? '').trim().slice(0, max);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });

const folders = fs.existsSync(SRC)
  ? fs.readdirSync(SRC, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !/^[_.]/.test(d.name))
      .map((d) => d.name).sort(natural)
  : [];

const projects = [];
const used = new Set();

for (const folder of folders) {
  const dir = path.join(SRC, folder);
  let id = slug(folder.replace(/^\d+[-_ ]*/, ''));
  if (used.has(id)) id += '-' + (used.size + 1);
  used.add(id);

  let meta = {};
  const pj = path.join(dir, 'project.json');
  if (fs.existsSync(pj)) {
    try { meta = JSON.parse(fs.readFileSync(pj, 'utf8')); }
    catch (e) { throw new Error(`content/projects/${folder}/project.json is not valid JSON: ${e.message}`); }
  } else warn(`${folder}: no project.json (the folder name will be used as the title)`);

  // long details can live in details.md / details.txt instead of project.json
  let details = meta.details;
  for (const f of ['details.md', 'details.txt']) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) { details = fs.readFileSync(p, 'utf8'); break; }
  }

  const out = path.join(OUT, id);
  fs.mkdirSync(out, { recursive: true });
  const base = `/projects/${id}`;

  // photos
  const images = [];
  const imgDir = path.join(dir, 'images');
  const imgFiles = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => IMG.test(f)).sort(natural) : [];
  const names = new Set();
  for (const f of imgFiles) {
    let n = slug(path.parse(f).name);
    while (names.has(n)) n += '-x';
    names.add(n);
    try {
      const input = sharp(path.join(imgDir, f), { failOn: 'none' }).rotate();
      const big = await input.clone().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      fs.writeFileSync(path.join(out, `${n}.webp`), big.data);
      await input.clone().resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(out, `${n}_t.webp`));
      const px = await input.clone().resize(1, 1, { fit: 'cover' }).removeAlpha().raw().toBuffer();
      const color = '#' + [...px.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
      images.push({ id: n, file: `${base}/${n}.webp`, name: f, w: big.info.width, h: big.info.height, color });
    } catch (e) { warn(`${folder}/images/${f}: could not be read as a picture (${e.message})`); }
  }

  // video files
  const videos = [];
  const vidDir = path.join(dir, 'videos');
  if (fs.existsSync(vidDir)) {
    fs.mkdirSync(path.join(out, 'videos'), { recursive: true });
    for (const f of fs.readdirSync(vidDir).filter((x) => VID.test(x)).sort(natural)) {
      const n = slug(path.parse(f).name) + path.extname(f).toLowerCase();
      fs.copyFileSync(path.join(vidDir, f), path.join(out, 'videos', n));
      videos.push({ id: n, file: `${base}/videos/${n}`, name: f });
    }
  }

  // video links
  const links = (Array.isArray(meta.videoLinks) ? meta.videoLinks : []).map((u) => String(u).trim()).filter(Boolean).map((url, i) => {
    if (!/^https?:\/\/\S+$/i.test(url)) warn(`${folder}: video link ${i + 1} is not a full web address`);
    return { id: `link-${i + 1}`, url };
  }).filter((l) => /^https?:\/\//i.test(l.url));

  // brochure (first PDF in the project folder)
  let brochure = null;
  const pdf = fs.readdirSync(dir).filter((f) => /\.pdf$/i.test(f)).sort(natural)[0];
  if (pdf) {
    const n = slug(path.parse(pdf).name) + '.pdf';
    fs.copyFileSync(path.join(dir, pdf), path.join(out, n));
    brochure = { id: n, file: `${base}/${n}`, name: pdf };
  }

  const features = (Array.isArray(meta.features) ? meta.features : [])
    .map((f) => (typeof f === 'string' ? { t: f, d: '' } : { t: str(f.title ?? f.t, 80), d: str(f.description ?? f.d, 400) }))
    .filter((f) => f.t);

  const date = meta.date ? Date.parse(meta.date) : NaN;
  projects.push({
    id,
    created_at: Number.isFinite(date) ? date : fs.statSync(dir).mtimeMs,
    updated_at: Number.isFinite(date) ? date : fs.statSync(dir).mtimeMs,
    name: str(meta.name, 120) || folder.replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' '),
    details: str(details, 20000),
    tagline: str(meta.headline ?? meta.tagline, 160),
    client: str(meta.client, 120),
    category: str(meta.category, 80),
    delivered: str(meta.delivered, 40),
    features, images, videos, links, brochure,
    cover: images[0] || null,
    isNew: meta.new === true,
  });
  console.log(`  ✓ ${folder} → ${images.length} photo(s), ${videos.length + links.length} video(s)${brochure ? ', brochure' : ''}`);
}

fs.writeFileSync(JSON_OUT, JSON.stringify(projects));
console.log(`Prepared ${projects.length} project(s).`);
