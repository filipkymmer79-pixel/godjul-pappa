#!/usr/bin/env node
/* Fotar spelet i ett ögonblick som du väljer.

     node verktyg/bild.mjs --tid 6 --plats is --level 0 --ut is.png

   --tid    sekunder från start (6)
   --plats  gard, kanon, stuga, brasa, skog, eld, is, bastu, show, flyg eller x,y,vridning,lutning. Utan --plats: starten som man ser den
   --level  0 till 9 (0). Flera går bra: --level 0,3,9 ger is-0.png, is-3.png och is-9.png
   --storlek 390x844 och --skarpa 2 är en iPhone
   --mot    en äldre bild att jämföra med, bildpunkt för bildpunkt
   --adress en färdig adress i stället för mappen ovanför den här filen

   Första gången: npm i playwright && npx playwright install chromium */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const tid = arg('tid', '6'), plats = arg('plats', ''), levels = String(arg('level', '0')).split(','), ut = arg('ut', 'bild.png'), [w, h] = arg('storlek', '390x844').split('x').map(Number);
const rot = join(dirname(fileURLToPath(import.meta.url)), '..'), typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg' };
const srv = createServer(async (q, r) => { try { const f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\]?\.\.)+/, ''), b = await readFile(join(rot, f.endsWith('/') ? f + 'index.html' : f)); r.writeHead(200, { 'content-type': typ[extname(f)] || 'application/octet-stream' }); r.end(b); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise((ok) => srv.listen(0, ok));
const bas = arg('adress', `http://localhost:${srv.address().port}/index.html`), web = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const sida = await web.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(arg('skarpa', '1')) }); sida.on('pageerror', (e) => console.error('Fel i spelet:', e.message));
  await sida.goto(`${bas}?ren&frys=${tid}&level=${levels[0]}${plats ? '&plats=' + plats : ''}`); while (!(await sida.evaluate('window.FRYST === true'))) await new Promise((ok) => setTimeout(ok, 300));      // the page's own clock stands still, so the waiting is done here
  for (const l of levels) {
    if (l !== levels[0]) await sida.keyboard.press(l); while (await sida.evaluate('!!window.VANTAR')) await new Promise((ok) => setTimeout(ok, 300));      // some levels fetch pictures of their own
    const namn = levels.length > 1 ? ut.replace(/(\.\w+)?$/, `-${l}$1`) : ut, bild = await sida.screenshot({ timeout: 120000 }); await writeFile(namn, bild); console.log(`LEVEL ${l}, ${tid} s${plats ? ', ' + plats : ''}: ${namn}`);
    if (arg('mot')) console.log(await sida.evaluate(async ([a, b]) => { const px = async (u) => { const i = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); }, A = await px(a), B = await px(b); if (A.width !== B.width || A.height !== B.height) return 'Bilderna har olika storlek.'; let n = 0, m = 0; for (let i = 0; i < A.data.length; i += 4) { const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])); if (d) n++; if (d > m) m = d; } return n ? `${n} av ${A.width * A.height} bildpunkter skiljer, som mest ${m} steg av 255.` : 'Exakt samma bild.'; }, [bild, await readFile(arg('mot'))].map((b) => 'data:image/png;base64,' + b.toString('base64'))));
  }
} finally { await web.close(); srv.close(); }
