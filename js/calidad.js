// Calidad inicial según el equipo y ajuste automático mientras se juega. Sin librerías.
// Si el jugador eligió una calidad en el menú, manda esa y acá no se toca nada.

// Reglas por nombre de placa. Son un punto de partida: el ajuste automático corrige lo que falle.
const PROGRAMADA = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;
const FUERTE = /\bRTX\b|\bGTX (1[06]\d\d|9[78]0)|Radeon (RX|Pro) ?(5[5-9]|[67]\d|9\d)\d\d|\bArc\b.*[AB]\d{3}|Apple M\d/i;
const FLOJA = /Intel.*\b(HD|UHD|GMA)\b|Radeon (HD|R[2-5])|GeForce (GT|[2-8]\d\dM?)\b|Mali-(4|T|G3|G5[12]\b)|Adreno \D*[3-5]\d\d|PowerVR/i;
const MOVIL_FUERTE = /Adreno \D*(7[3-9]|8)\d|Mali-G7[1-9]\d|Immortalis|Xclipse 9/i;
export function elegirCalidad({ placa = '', memoria, nucleos, tactil, ancho = 1280, alto = 720, dpr = 1 } = {}) {
  if (PROGRAMADA.test(placa)) return 'baja';
  if (tactil) return MOVIL_FUERTE.test(placa) && (memoria ?? 8) >= 8 ? 'media' : 'baja';
  let n = FUERTE.test(placa) ? 2 : FLOJA.test(placa) ? 0 : 1;
  if (memoria && memoria <= 4 || nucleos && nucleos <= 2) n--; // se queda corto de procesador o de memoria
  if (n === 2 && memoria && memoria < 8) n = 1;
  if (n === 1 && !/apple/i.test(placa) && ancho * alto * Math.min(dpr, 1.15) ** 2 > 4.2e6) n = 0; // 4K con una placa común
  return ['baja', 'media', 'alta'][Math.max(0, n)];
}
export function leerEquipo() {
  let placa = ''; try { const c = document.createElement('canvas'), gl = c.getContext('webgl2'), e = gl?.getExtension('WEBGL_debug_renderer_info'); placa = String(gl?.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  return { placa, memoria: navigator.deviceMemory, nucleos: navigator.hardwareConcurrency, tactil: matchMedia('(pointer:coarse)').matches, ancho: innerWidth, alto: innerHeight, dpr: devicePixelRatio || 1 };
}

// Escalones de menor a mayor ahorro. Primero la nitidez, después la oclusión ambiental.
export const PASOS = [{ k: 1, ao: 1 }, { k: .85, ao: 1 }, { k: .72, ao: 1 }, { k: .72, ao: 0 }, { k: .6, ao: 0 }];
const BAJO = 40, ESPERA = 5, TOPE = 80; // cuadros por segundo; ventanas de 2 segundos
// Recibe el promedio de cada ventana de 2 segundos. Baja rápido, sube despacio, y cada subida que sale mal duplica la espera.
export class Ajuste {
  constructor(pasos, aplicar) { this.p = pasos; this.aplicar = aplicar; this.i = 0; this.mal = this.bien = 0; this.espera = ESPERA; this.prueba = 0; this.quieto = 0; this.techo = 0; this.cambios = 0; }
  pone(i) { this.i = i; this.mal = this.bien = 0; this.cambios++; this.aplicar(this.p[i], i); }
  ventana(f) {
    this.techo = Math.max(this.techo * .995, Math.min(f, 240)); if (this.quieto > 0) this.quieto--;
    if (this.prueba > 0) { // recién subió: ¿lo aguanta?
      this.prueba--; if (f < BAJO || f < this.antes * .85) { this.prueba = 0; this.espera = Math.min(TOPE, this.espera * 2); return this.pone(this.i + 1); } if (!this.prueba && this.espera > ESPERA) this.espera = Math.max(ESPERA, this.espera / 2); return;
    }
    if (this.bajo) { // recién bajó: si no sirvió, el límite es el procesador y no tiene sentido perder nitidez
      const a = this.bajo; this.bajo = 0; if (f < a * 1.06 && f < BAJO) { if (++this.inutil >= 2) { this.quieto = 60; this.inutil = 0; return this.pone(Math.max(0, this.i - 2)); } } else this.inutil = 0;
    }
    if (f < BAJO) { this.bien = 0; if (this.quieto || this.i >= this.p.length - 1) return; if (++this.mal >= 2) { this.bajo = f; this.inutil ||= 0; this.pone(this.i + 1); } return; }
    this.mal = 0; if (this.i > 0 && f > Math.max(BAJO * 1.25, this.techo * .9)) { if (++this.bien >= this.espera) { this.antes = f; this.pone(this.i - 1); this.prueba = 2; } } else this.bien = 0;
  }
}
// Conecta el ajuste con la escena. Devuelve null si la calidad la eligió el jugador.
export function ajustePara(S, elegida) { if (elegida) return null; const d = S.Q.dpr, con = !!S.Q.ao, l = PASOS.filter((p, i) => con || i !== 3); return new Ajuste(l, p => { S.Q.dpr = Math.max(.5, d * p.k); if (S.ao) S.ao.enabled = !!p.ao; S.resize(); }); }
