import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { elegirCalidad, Ajuste, PASOS } from '../js/calidad.js';
const R = new URL('../', import.meta.url), lee = f => fs.readFileSync(new URL(f, R));

test('calidad inicial según el equipo', () => {
  const c = (placa, o) => elegirCalidad({ placa, memoria: 8, nucleos: 8, ...o });
  assert.equal(c('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))'), 'baja');
  assert.equal(c('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)'), 'baja'); assert.equal(c('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)'), 'media');
  assert.equal(c('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)'), 'alta'); assert.equal(c('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)', { memoria: 4 }), 'media'); assert.equal(c('ANGLE (Apple, ANGLE Metal Renderer: Apple M2)', { memoria: undefined }), 'alta');
  assert.equal(c('Adreno (TM) 610', { tactil: true }), 'baja'); assert.equal(c('Adreno (TM) 740', { tactil: true }), 'media'); assert.equal(c('Adreno (TM) 740', { tactil: true, memoria: 4 }), 'baja');
  assert.equal(elegirCalidad({}), 'media', 'sin datos queda como antes'); assert.equal(c('AMD Radeon Graphics', { ancho: 3840, alto: 2160 }), 'baja');
});
// Equipo simulado: tiempo fijo de procesador más tiempo de placa proporcional a los píxeles, con tope de pantalla.
const corre = (a, n, cpu, placa) => { for (let i = 0; i < n; i++) { const p = a.p[a.i], ms = cpu + placa(i) * p.k * p.k * (p.ao ? 1 : .8); a.ventana(Math.min(60, 1000 / Math.max(1, ms)) + Math.sin(i * 7) * .6); } };
test('el ajuste baja cuando hace falta, vuelve a subir y no oscila', () => {
  const nuevo = () => new Ajuste(PASOS, () => { });
  let a = nuevo(); corre(a, 200, 4, () => 8); assert.equal(a.cambios, 0, 'si anda bien no toca nada');
  a = nuevo(); corre(a, 30, 4, () => 34); assert.ok(a.i > 0, 'baja'); const i = a.i; corre(a, 400, 4, () => 8); assert.equal(a.i, 0, `vuelve de ${i} a 0`);
  a = nuevo(); corre(a, 900, 4, () => 27); const c = a.cambios; assert.ok(a.i > 0 && c <= 16, `media hora justo en el límite: ${c} cambios`);
  a = nuevo(); corre(a, 60, 40, () => 1); assert.ok(a.i <= 1, 'si el límite es el procesador no sacrifica nitidez');
});
test('modulepreload y archivos.json están al día (si falla: node tools/modulos.mjs)', async () => {
  const { bloque, actual, archivos, listaActual } = await import('../tools/modulos.mjs'); assert.equal(actual(), bloque()); assert.ok(listaActual() === archivos(), 'archivos.json quedó viejo'); JSON.parse(listaActual());
});
test('el manifest apunta a íconos reales y el ZIP lleva lo que hace falta sin conexión', () => {
  const m = JSON.parse(lee('manifest.webmanifest')); for (const i of m.icons) { const b = lee(i.src); assert.equal(b.toString('latin1', 1, 4), 'PNG'); assert.equal(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), i.sizes); }
  assert.ok(m.icons.some(i => i.purpose === 'maskable')); const z = String(lee('tools/build.py')); for (const f of ['sw.js', 'manifest.webmanifest', 'archivos.json']) assert.ok(z.includes(f), f);
});
