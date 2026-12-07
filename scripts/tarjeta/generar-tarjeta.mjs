// Tarjeta de presentación de Martín Perea (dic 2026): Dial Medio, RED Quynza y Fototoma.
// Formato 9 × 5 cm (el de las tarjetas en Colombia), 10 por hoja carta (2 × 5), a tope con
// marcas de corte. Página 1 = frente, página 2 = reverso (imprimir a doble cara, voltear por
// el borde largo; como todas las tarjetas son iguales, el reverso cae bien sin espejar).
// El QR lleva a https://dialmedio.org/martin (src/pages/martin.astro).
//
// Uso: node scripts/tarjeta/generar-tarjeta.mjs [carpeta de salida]
//   Sale: tarjeta-martin-carta.pdf (fondo papel), tarjeta-martin-carta-sin-fondo.pdf (para
//   cartulina crema: el frente sin tinta de fondo) y las vistas frente.png / reverso.png.
import puppeteer from 'puppeteer-core';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';

const SALIDA = resolve(process.argv[2] || 'D:/AA Dialmedio/Tarjetas');
mkdirSync(SALIDA, { recursive: true });
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const mod = (p) => pathToFileURL(resolve('node_modules', p)).href;
const arch = (p) => pathToFileURL(resolve(p)).href;

const C = { tinta: '#1F1C19', papel: '#F4EEE5', luz: '#D4512E', teal: '#03BEC0', sol: '#E0A84E', gris: '#6F675D' };
const DATOS = {
  nombre: 'Martín Perea <em>Tobón</em>',
  oficio: 'Realizador audiovisual y músico',
  telefono: '+57 310 481 3624',
  correo: 'dialmediocol@gmail.com',
  ciudad: 'Bogotá, Colombia',
  url: 'dialmedio.org/martin',
};

// Logos en una sola tinta: los SVG se recolorean; el de la RED (PNG) se usa como máscara.
const tinta = (svg) => svg.replace(/fill="#(?!fff\b|000\b)[0-9a-fA-F]{3,6}"/g, `fill="${C.tinta}"`).replace(/stroke="#(?!fff"|000")[0-9a-fA-F]{3,6}"/g, `stroke="${C.tinta}"`);
const svgUrl = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const dial = svgUrl(tinta(readFileSync('public/martin/dial-medio.svg', 'utf8')));
const fototoma = svgUrl(tinta(readFileSync('public/martin/fototoma.svg', 'utf8')));
const quynza = arch('public/martin/red-quynza.png');
const qr = readFileSync('scripts/tarjeta/qr-martin.svg', 'utf8').replace(/stroke="#[0-9a-f]+"/i, `stroke="${C.tinta}"`).replace('<svg ', '<svg viewBox="0 0 29 29" shape-rendering="crispEdges" ');

// Medidas en mm.
const W = 90, H = 50, COLS = 2, FILAS = 5;
const HOJA = { w: 215.9, h: 279.4 };
const X0 = (HOJA.w - COLS * W) / 2, Y0 = (HOJA.h - FILAS * H) / 2;
const SANGRE = 2.5;

const frente = `<div class="tarjeta frente">
  <h1>${DATOS.nombre}</h1>
  <p class="oficio">${DATOS.oficio}</p>
  <p class="datos"><span>${DATOS.telefono}</span><span>${DATOS.correo}</span><span>${DATOS.ciudad}</span></p>
  <div class="sellos">
    <img class="s-dial" src="${dial}" alt="">
    <i></i>
    <span class="s-quynza"></span>
    <i></i>
    <img class="s-fototoma" src="${fototoma}" alt="">
  </div>
</div>`;

const reverso = `<div class="tarjeta reverso">
  <div class="qr">${qr}</div>
  <div class="lado">
    <p class="rotulo">Escanea y guarda<br>mi contacto</p>
    <ul>
      <li><i style="background:${C.luz}"></i><b>Dial Medio</b><span>Productora audiovisual</span></li>
      <li><i style="background:${C.teal}"></i><b>RED Quynza</b><span>Investigación para la paz</span></li>
      <li><i style="background:${C.sol}"></i><b>Fototoma</b><span>Música original</span></li>
    </ul>
    <p class="url">${DATOS.url}</p>
  </div>
</div>`;

const css = (conFondo) => `
@font-face { font-family: ISerif; src: url(${mod('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: ISerif; font-style: italic; src: url(${mod('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')}) format('woff2'); }
@font-face { font-family: Bric; src: url(${mod('@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
@page { size: ${HOJA.w}mm ${HOJA.h}mm; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Bric; color: ${C.tinta}; -webkit-font-smoothing: antialiased; }
.hoja { position: relative; width: ${HOJA.w}mm; height: ${HOJA.h}mm; overflow: hidden; page-break-after: always; }
.fondo { position: absolute; left: ${X0 - SANGRE}mm; top: ${Y0 - SANGRE}mm; width: ${COLS * W + 2 * SANGRE}mm; height: ${FILAS * H + 2 * SANGRE}mm; }
.hoja.f .fondo { background: ${conFondo ? C.papel : 'transparent'}; }
.hoja.r .fondo { background: ${C.tinta}; }
.celda { position: absolute; width: ${W}mm; height: ${H}mm; }
.marca { position: absolute; background: ${C.tinta}; }
.vista { width: ${W}mm; height: ${H}mm; position: relative; }
.vista.f { background: ${conFondo ? C.papel : '#fff'}; }
.vista.r { background: ${C.tinta}; }

.tarjeta { position: absolute; inset: 0; }
/* Frente: nombre arriba, datos, y los tres sellos al pie. Margen de seguridad 5 mm. */
.frente { padding: 5.6mm 6mm 0; }
.frente h1 { font: 400 21pt/1 ISerif; letter-spacing: -.01em; white-space: nowrap; }
.frente h1 em { font-style: italic; }
.frente .oficio { margin-top: 1.6mm; font: 500 7.4pt/1.2 Bric; font-stretch: 94%; letter-spacing: .01em; }
.frente .datos { margin-top: 3.2mm; font: 400 6.9pt/1.45 Bric; font-stretch: 94%; color: ${C.tinta}; display: flex; flex-direction: column; }
.frente .datos span:last-child { color: ${C.gris}; }
.sellos { position: absolute; left: 6mm; right: 6mm; bottom: 4.6mm; height: 8mm; border-top: .2mm solid ${C.tinta}; padding-top: 2.6mm; display: flex; align-items: center; justify-content: space-between; }
.sellos i { width: .2mm; align-self: stretch; margin-top: -.6mm; background: rgba(31,28,25,.35); }
.s-dial { height: 3.9mm; }
.s-quynza { display: block; height: 5.6mm; aspect-ratio: 760 / 203; background: ${C.tinta}; -webkit-mask: url(${quynza}) center / contain no-repeat; mask: url(${quynza}) center / contain no-repeat; }
.s-fototoma { height: 3.7mm; }

/* Reverso: QR sobre una placa de papel y las tres casas. */
.reverso { color: ${C.papel}; display: flex; align-items: center; gap: 5mm; padding: 0 6mm 0 6mm; }
.qr { flex: none; width: 31mm; height: 31mm; background: ${C.papel}; padding: 3.35mm; }
.qr svg { width: 100%; height: 100%; display: block; }
.lado { flex: 1; display: flex; flex-direction: column; }
.rotulo { font: 400 11.5pt/1.02 ISerif; font-style: italic; }
.reverso ul { list-style: none; margin-top: 3mm; display: grid; gap: 1.5mm; }
.reverso li { display: grid; grid-template-columns: 2.2mm 1fr; column-gap: 1.6mm; align-items: baseline; }
.reverso li i { width: 1.6mm; height: 1.6mm; border-radius: 50%; transform: translateY(-.1mm); }
.reverso li b { font: 600 6.8pt/1.1 Bric; font-stretch: 94%; }
.reverso li span { grid-column: 2; font: 400 6pt/1.15 Bric; font-stretch: 94%; opacity: .72; }
.url { margin-top: 3mm; font: 600 6.6pt/1 Bric; letter-spacing: .02em; border-top: .2mm solid rgba(244,238,229,.4); padding-top: 1.8mm; }
`;

function marcas() {
  const L = 5, D = SANGRE + 1, G = 0.15; // largo, separación del borde, grosor
  let s = '';
  for (let c = 0; c <= COLS; c++) {
    const x = X0 + c * W - G / 2;
    s += `<div class="marca" style="left:${x}mm;top:${Y0 - D - L}mm;width:${G}mm;height:${L}mm"></div>`;
    s += `<div class="marca" style="left:${x}mm;top:${Y0 + FILAS * H + D}mm;width:${G}mm;height:${L}mm"></div>`;
  }
  for (let f = 0; f <= FILAS; f++) {
    const y = Y0 + f * H - G / 2;
    s += `<div class="marca" style="top:${y}mm;left:${X0 - D - L}mm;height:${G}mm;width:${L}mm"></div>`;
    s += `<div class="marca" style="top:${y}mm;left:${X0 + COLS * W + D}mm;height:${G}mm;width:${L}mm"></div>`;
  }
  return s;
}

function hoja(tipo, contenido) {
  let celdas = '';
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) celdas += `<div class="celda" style="left:${X0 + c * W}mm;top:${Y0 + f * H}mm">${contenido}</div>`;
  return `<section class="hoja ${tipo}"><div class="fondo"></div>${celdas}${marcas()}</section>`;
}

const doc = (conFondo, cuerpo) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${css(conFondo)}</style></head><body>${cuerpo}</body></html>`;

const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
const tmp = resolve('scripts/tarjeta/.tmp.html');
const { writeFileSync, rmSync } = await import('node:fs');
async function cargar(html) {
  writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
}

for (const [conFondo, nombre] of [[true, 'tarjeta-martin-carta.pdf'], [false, 'tarjeta-martin-carta-sin-fondo.pdf']]) {
  await cargar(doc(conFondo, hoja('f', frente) + hoja('r', reverso)));
  await page.pdf({ path: join(SALIDA, nombre), width: `${HOJA.w}mm`, height: `${HOJA.h}mm`, printBackground: true, preferCSSPageSize: true });
  console.log('PDF', join(SALIDA, nombre));
}

// Vistas de una tarjeta a 600 ppp.
const px = (mm) => Math.round((mm / 25.4) * 96);
await page.setViewport({ width: px(W), height: px(H), deviceScaleFactor: 600 / 96 });
for (const [tipo, contenido, nombre] of [['f', frente, 'frente.png'], ['r', reverso, 'reverso.png']]) {
  await cargar(doc(true, `<div class="vista ${tipo}">${contenido}</div>`));
  await page.screenshot({ path: join(SALIDA, nombre), clip: { x: 0, y: 0, width: px(W), height: px(H) } });
  console.log('PNG', join(SALIDA, nombre));
}
rmSync(tmp);
await browser.close();
