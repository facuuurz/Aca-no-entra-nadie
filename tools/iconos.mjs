// Íconos de la aplicación: una casa que es un candado. Dibujo propio.
// Uso, desde la carpeta que tiene sharp: node --preserve-symlinks-main /ruta/tools/iconos.mjs <raíz del repo>
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const sharp = (await import(pathToFileURL(createRequire(process.cwd() + '/x.js').resolve('sharp')))).default, raiz = process.argv[2];
// e: escala del dibujo. El enmascarable deja margen porque el teléfono recorta los bordes.
const dibujo = (e, r) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="${r}" fill="#0c0c0b"/><g transform="translate(256 256) scale(${e}) translate(-256 -256)">
<path d="M330 128V96h44v72z" fill="#f4c400"/><path d="M256 62 62 226c-9 8-4 23 9 23h31v170c0 13 10 23 23 23h262c13 0 23-10 23-23V249h31c13 0 18-15 9-23z" fill="#f4c400"/>
<path d="M190 292v-34a66 66 0 0 1 132 0v34" fill="none" stroke="#0c0c0b" stroke-width="30"/><rect x="160" y="284" width="192" height="126" rx="16" fill="#0c0c0b"/><path d="M256 316a21 21 0 0 1 11 39l7 28h-36l7-28a21 21 0 0 1 11-39z" fill="#f4c400"/></g></svg>`;
for (const [n, t, e, r] of [['icono-192', 192, 1, 96], ['icono-512', 512, 1, 96], ['icono-recorte-512', 512, .74, 0], ['icono-apple-180', 180, .86, 0]]) await sharp(Buffer.from(dibujo(e, r))).resize(t, t).png({ compressionLevel: 9, palette: true }).toFile(`${raiz}/assets/i/${n}.png`);
