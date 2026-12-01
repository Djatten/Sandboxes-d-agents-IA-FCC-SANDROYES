// Construit la version de production dans dist/ — aucune dépendance, Node 18 ou plus.
//   node tools/build.mjs --url https://ton-site.netlify.app
// L'adresse publique sert aux balises de partage (Open Graph) : les réseaux sociaux exigent des liens absolus.
// - regroupe les CSS en un fichier, les scripts en deux (moteur du personnage + application)
// - nomme chaque fichier d'après son contenu (app.3f9a1c2b7d.js) : cache d'un an sans risque de version périmée
// - ajoute la politique de sécurité (CSP), la page 404, robots.txt et les en-têtes d'hébergement
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// dossier de sortie : dist/ par défaut, ou --out docs pour GitHub Pages (publication depuis main /docs)
const OUT_ARG = (() => { const i = process.argv.indexOf('--out'); return i > -1 ? process.argv[i + 1] : 'dist'; })();
if (!/^[A-Za-z0-9_-]+$/.test(OUT_ARG)) throw new Error('--out attend un simple nom de dossier, par exemple docs');
const DIST = join(ROOT, OUT_ARG);
const read = p => readFileSync(join(ROOT, p), 'utf8');
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 10);

let html = read('index.html');

// ---- adresse publique du site : --url https://… ou variable d'environnement SITE_URL ----
const argUrl = (() => { const i = process.argv.indexOf('--url'); return i > -1 ? process.argv[i + 1] : process.env.SITE_URL; })();
let SITE = null;
if (argUrl){
  try { const u = new URL(argUrl); if (!/^https?:$/.test(u.protocol)) throw 0; SITE = u.origin + u.pathname.replace(/\/?$/, '/'); }
  catch(e) { throw new Error(`Adresse invalide pour --url : « ${argUrl} » (exemple : https://ton-site.netlify.app)`); }
}
// Image de partage : assets/og-image.jpg, à la même adresse dans les sources et dans la version de production.
// (JPEG : plus léger et mieux accepté par WhatsApp que le PNG.)
const OG_FILE = 'assets/og-image.jpg';
if (!existsSync(join(ROOT, OG_FILE))) throw new Error(`${OG_FILE} manquant : lance d'abord  python tools/og-image.py`);
if (SITE){
  // les balises de la page source sont déjà absolues ; on les réécrit pour l'adresse donnée avec --url
  const OG_IMAGE = SITE + OG_FILE;
  html = html
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${OG_IMAGE}">`)
    .replace(/<meta property="og:image:secure_url" content="[^"]*">/, `<meta property="og:image:secure_url" content="${OG_IMAGE}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${OG_IMAGE}">`);
}
const OG_IMAGE = (html.match(/<meta property="og:image" content="([^"]*)">/) || [])[1] || '';

// ---- fichiers utilisés par la page, dans l'ordre ----
const cssFiles = [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"?]+)(?:\?[^"]*)?">/g)].map(m => m[1]);
const jsFiles = [...html.matchAll(/<script src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)].map(m => m[1]);
const vendorFiles = jsFiles.filter(f => f.startsWith('avatar/'));
const appFiles = jsFiles.filter(f => !f.startsWith('avatar/'));
if (!cssFiles.length || !appFiles.length) throw new Error('Feuilles de style ou scripts introuvables dans index.html');

// ---- CSS : commentaires retirés, espaces resserrés (prudemment, sans toucher au sens) ----
const minCss = css => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n')
  .replace(/[ \t]{2,}/g, ' ')
  .trim();
const css = cssFiles.map(f => `/* ${f} */\n` + minCss(read(f))).join('\n');

// ---- JS : simple regroupement (chaque fichier est déjà isolé dans sa propre fonction) ----
const banner = f => `\n/* ---- ${f} ---- */\n`;
const vendor = vendorFiles.map(f => banner(f) + read(f)).join('\n');
const app = '"use strict";' + appFiles.map(f => banner(f) + read(f) + '\n;').join('\n');

const out = {
  [`assets/app.${hash(css)}.css`]: css,
  [`assets/vendor.${hash(vendor)}.js`]: vendor,
  [`assets/app.${hash(app)}.js`]: app
};
const [cssName, vendorName, appName] = Object.keys(out);

// ---- page : un lien CSS, deux scripts, politique de sécurité ----
html = html
  .replace(/<link rel="stylesheet" href="css\/[^"]+">\n?/g, '')
  .replace('</title>', `</title>\n<link rel="stylesheet" href="${cssName}">`)
  .replace(/<script src="[^"]+"><\/script>\n?/g, '')
  .replace('</body>', `<script src="${vendorName}"></script>\n<script src="${appName}"></script>\n</body>`);
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com", "img-src 'self' data:", "connect-src 'self'",
  "base-uri 'self'", "form-action 'none'", "object-src 'none'"
].join('; ');
html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`);
if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) throw new Error('Script en ligne trouvé : il serait bloqué par la CSP');

// ---- écriture ----
if (existsSync(DIST)) rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });
for (const [name, body] of Object.entries(out)) writeFileSync(join(DIST, name), body);
copyFileSync(join(ROOT, OG_FILE), join(DIST, OG_FILE)); // image de partage
// images utilisées par la page (logo partenaire, etc.) : copiées telles quelles
for (const m of html.matchAll(/src="(assets\/[^"]+\.(?:png|svg|jpe?g|webp|gif))"/g)) {
  mkdirSync(dirname(join(DIST, m[1])), { recursive: true });
  copyFileSync(join(ROOT, m[1]), join(DIST, m[1]));
}
writeFileSync(join(DIST, 'index.html'), html);

writeFileSync(join(DIST, '404.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page introuvable · Sandboxes d'agents IA</title><meta name="robots" content="noindex">
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#FFFDFA;color:#101010;padding:24px}
@media (prefers-color-scheme:dark){body{background:#101010;color:#FFFDFA}}main{max-width:460px;text-align:center}h1{font-weight:500;letter-spacing:-.03em;font-size:2.2rem;margin:0 0 8px}
p{opacity:.75;margin:0 0 22px}a{display:inline-block;background:#475BFF;color:#FFFDFA;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:10px;box-shadow:0 5px 0 #0214A5}a:hover{transform:translateY(3px);box-shadow:0 2px 0 #0214A5}</style></head>
<body><main><h1>Page introuvable</h1><p>Cette adresse n'existe pas. La présentation, elle, t'attend sur la page d'accueil.</p><a href="${SITE ? new URL(SITE).pathname : '/'}">Retour à l'accueil</a></main></body></html>
`);
writeFileSync(join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\n');
writeFileSync(join(DIST, '.nojekyll'), ''); // GitHub Pages : servir les fichiers tels quels, sans traitement Jekyll
// en-têtes pour Netlify et Cloudflare Pages (les autres hébergeurs : voir DEPLOIEMENT.md)
writeFileSync(join(DIST, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: DENY
  Content-Security-Policy: ${CSP}; frame-ancestors 'none'
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/assets/og-image.jpg
  Cache-Control: public, max-age=86400
`);

// ---- bilan ----
const kb = n => (n / 1024).toFixed(1).padStart(6) + ' Ko';
console.log(`${OUT_ARG}/ prêt :`);
if (SITE) console.log(`  aperçu de partage : ${SITE}  ·  image ${OG_IMAGE}`);
else console.log('  ATTENTION : pas d\'adresse publique. Relance avec  --url https://ton-site  pour que l\'image de partage s\'affiche sur les réseaux sociaux.');
for (const [name, body] of [['index.html', html], ...Object.entries(out)]) {
  const b = Buffer.from(body);
  console.log(`  ${name.padEnd(30)} ${kb(b.length)}   gzip ${kb(gzipSync(b, { level: 9 }).length)}   brotli ${kb(brotliCompressSync(b).length)}`);
}
