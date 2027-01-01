"""Mide dibujo, código por cuadro, descarga y memoria del juego en Chrome.

  python3 tools/medir.py noche [--casa 7] [--calidad baja] [--desglose] [--foto archivo.png]
  python3 tools/medir.py plan  [--casa 7]
  python3 tools/medir.py red
  python3 tools/medir.py memoria

Todo corre sobre la misma escena: semilla fija, mismo instante y misma cámara. Sin placa de video los
milisegundos sirven solo para comparar dos versiones; los conteos son exactos en cualquier equipo.
CHROMIUM cambia el navegador. --raiz mide otra copia del juego.
"""
from argparse import ArgumentParser
from collections import defaultdict
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import gzip
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc']


class Manejador(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


INICIO = """window.__seed = 7;
{ let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
if (%s) localStorage.setItem('acanoentranadie1q', JSON.stringify(%s));
localStorage.setItem('acanoentranadie1o', '{"tut":{"gral":1,"mej":1},"res":0}');
const ti = setInterval(() => { if (window.G) { G.stop = 1; clearInterval(ti); } }, 5);"""

# Cuenta por pasada y por grupo envolviendo la única función por la que three dibuja.
CONTAR = """() => {
  const R = G.S.r, I = R.info, V = G.V, W = G.W, o0 = R.renderBufferDirect, quien = new Map(), pon = (o, n) => o?.traverse?.(m => quien.set(m, n));
  pon(G.S.scene, 'escenario'); pon(W.G, 'casa y lote'); (W.quietos || []).forEach(o => pon(o, 'muebles')); W.lootV.forEach(o => pon(o, 'botin')); V.dv.forEach(v => pon(v.obj, 'equipos'));
  V.people.forEach(p => p && pon(p.g, 'ladrones')); V.people.forEach(p => p?.xr?.forEach(m => quien.set(m, 'siluetas'))); V.cops.forEach(p => pon(p.g, 'policias')); (V.mobs || []).forEach(p => p.g && pon(p.g, 'guardianes')); if (V.pcar) pon(V.pcar, 'patrullero');
  W.G.children.forEach(o => { if (o.isInstancedMesh) quien.set(o, o.geometry.index?.count === 9 ? 'pasto' : 'lotes varios'); if (o.isGroup && o.children[0]?.children?.some?.(c => /leaf|bark|trunk/i.test(c.material?.name))) pon(o, 'plantas'); });
  const d = {}, suma = (k, t) => { const q = d[k] ||= [0, 0]; q[0]++; q[1] += t; };
  R.renderBufferDirect = function (cam, sc, geo, mat, ob, gr) { const a = I.render.triangles; o0.call(this, cam, sc, geo, mat, ob, gr); const t = I.render.triangles - a; suma((sc ? 'vista' : 'sombra') + ' / ' + (quien.get(ob) || 'posproceso'), t); suma(sc ? 'TOTAL vista' : 'TOTAL sombra', t); };
  I.autoReset = false; I.reset(); G.tick(1 / 60); R.renderBufferDirect = o0; I.autoReset = true; return d; }"""

CUADROS = """n => { const R = G.S.r, I = R.info, gl = R.getContext(), px = new Uint8Array(4), r = []; I.autoReset = false;
  for (let i = 0; i < n; i++) { I.reset(); const a = performance.now(); G.tick(1 / 60); const b = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); r.push([I.render.calls, I.render.triangles, b - a, performance.now() - a]); }
  I.autoReset = true; const m = k => r.map(x => x[k]).sort((a, b) => a - b)[r.length >> 1]; return { llamadas: r.at(-1)[0], triangulos: r.at(-1)[1], cpu_ms: +m(2).toFixed(1), cuadro_ms: +m(3).toFixed(0), geometrias: I.memory.geometries, texturas: I.memory.textures, programas: I.programs.length }; }"""


# Memoria de video estimada: ancho x alto x 4 bytes, más un tercio si lleva mipmaps. No cuenta sombras ni posproceso.
TEXTURAS = """() => { const v = new Set(); let b = 0; const mira = s => s.traverse(o => { for (const m of [o.material].flat()) for (const k in m || {}) { const t = m[k]; if (!t?.isTexture || !t.image || v.has(t.source)) continue; v.add(t.source); b += (t.image.width || 0) * (t.image.height || 0) * 4 * (t.generateMipmaps ? 1.333 : 1); } }); mira(G.S.scene); return +(b / 1048576).toFixed(0); }"""


def servidor(raiz):
    s = ThreadingHTTPServer(('127.0.0.1', 0), partial(Manejador, directory=str(raiz)))
    Thread(target=s.serve_forever, daemon=True).start()
    return s


def abrir(b, s, calidad, ancho=1280, alto=720, **o):
    pg = b.new_page(viewport={'width': ancho, 'height': alto}, **o)
    pg.set_default_timeout(100000)
    pg.fallas = []
    pg.on('pageerror', lambda e: pg.fallas.append(str(e)))
    q = json.dumps(calidad) if calidad else 'null'
    pg.add_init_script(INICIO % (q, q))
    pg.goto(f'http://127.0.0.1:{s.server_port}/')
    pg.wait_for_function("window.G?.ph === 'title'")
    return pg


def armado(pg, casa):
    pg.evaluate("async n => { for (let i = 1; i < 10; i++) G.save.stars[i] = 1; G.save.max = 8; await G.play(n); for (let i = 0; i < 14; i++) G.tick(.1); }", casa)


def noche(pg, casa, t):
    armado(pg, casa)
    pg.evaluate('async () => { await G.startNight(); }')
    pg.wait_for_function('!!G.go || G.ph === "night"')
    pg.evaluate('G.nor = 1; for (let i = 0; i < 40 && G.ph !== "night"; i++) G.tick(.1);')
    pg.wait_for_function('G.ph === "night"')
    # Peor caso: el instante pedido, cámara que abarca la casa entera y sin seguir a nadie.
    pg.evaluate("""t => { while (G.sim.t < t && G.ph === 'night') G.tick(.05); G.userCam = performance.now() + 1e9; G.fly = null; G.S.cam.position.copy(G.home.p); G.S.ctl.target.copy(G.home.t); G.S.ctl.update(); G.nor = 0; for (let i = 0; i < 12; i++) G.tick(1 / 60); }""", t)


CODIGO = """() => { G.nor = 1; const m = []; let vivos = 0; const t0 = G.sim.t; while (G.sim.t < t0 + 25 && G.ph === 'night') { const a = performance.now(); G.tick(1 / 60); m.push(performance.now() - a); } G.nor = 0; m.sort((a, b) => a - b); return { media: +(m.reduce((a, b) => a + b, 0) / m.length).toFixed(2), p99: +m[Math.floor(m.length * .99)].toFixed(2) }; }"""


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('modo', choices=['noche', 'plan', 'red', 'memoria'])
    p.add_argument('--raiz', type=Path, default=Path(__file__).resolve().parents[1])
    p.add_argument('--casa', type=int, default=7)
    p.add_argument('--calidad', default='baja')
    p.add_argument('--t', type=float, default=60)
    p.add_argument('--desglose', action='store_true')
    p.add_argument('--foto')
    p.add_argument('--lista', type=int, default=0, help='red: muestra los archivos más pesados')
    p.add_argument('--corto', action='store_true', help='red: solo título y casa 1')
    a = p.parse_args()
    s = servidor(a.raiz)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/google-chrome'), args=ARGS)
        try:
            if a.modo == 'red':
                red(b, s, a.lista, (2, 9, 3, 4, 5, 6, 7, 8) if not a.corto else ())
                return
            pg = abrir(b, s, a.calidad)
            if a.modo == 'memoria':
                memoria(pg)
            else:
                noche(pg, a.casa, a.t) if a.modo == 'noche' else armado(pg, a.casa)
                r = pg.evaluate(CUADROS, 5)
                if a.modo == 'noche':
                    r['en_escena'] = pg.evaluate('G.V.people.filter(p => p?.g.visible).length')
                r['texturas_mb'] = pg.evaluate(TEXTURAS)
                if a.desglose:
                    d = pg.evaluate(CONTAR)
                    for k, (c, t) in sorted(d.items(), key=lambda x: -x[1][1]):
                        print(f'{k:34}{c:6}{t:10.0f}')
                if a.foto:
                    pg.screenshot(path=a.foto)
                if a.modo == 'noche':
                    r['codigo_ms'] = pg.evaluate(CODIGO)
                print(json.dumps(r), flush=True)
            print('errores:', pg.fallas[:3])
        finally:
            b.close()
            s.shutdown()


def red(b, s, lista=0, casas=(2, 9, 3, 4, 5, 6, 7, 8)):
    """Bytes que viajan hasta el título, hasta la casa 1, al empezar su noche y al pasar por cada casa."""
    ctx = b.new_context(viewport={'width': 1280, 'height': 720}, service_workers='block')
    pg = ctx.new_page()
    pg.set_default_timeout(100000)
    pedidos = {}

    def anota(r):
        if not r.url.startswith('http'):
            return  # las texturas de adentro de un modelo se leen de memoria, no viajan
        u = r.url.split('/', 3)[-1].split('?')[0]
        try:
            c = r.body()
            pedidos.setdefault(u, (len(c), len(gzip.compress(c, 6)) if u.endswith(('.js', '.css', '.html', '')) and not u.startswith('assets') else len(c)))
        except Exception:
            pass
    pg.on('response', anota)
    pg.add_init_script(INICIO % ('null', 'null'))
    visto = set()

    def corte(n):
        pg.wait_for_load_state('networkidle')
        nuevos = [u for u in list(pedidos) if u not in visto]
        visto.update(nuevos)
        g = defaultdict(int)
        for u in nuevos:
            g['/'.join(u.split('/')[:2]) if u.startswith('assets') else (u.split('/')[0] or 'index.html')] += pedidos[u][0]
        tot = sum(g.values())
        gz = sum(pedidos[u][1] for u in nuevos)
        print(f'{n:28}{tot / 1024:7.0f} KB  con gzip {gz / 1024:7.0f} KB {len(nuevos):4} archivos  ' + '  '.join(f'{k} {v // 1024}' for k, v in sorted(g.items(), key=lambda x: -x[1])), flush=True)
    pg.goto(f'http://127.0.0.1:{s.server_port}/')
    pg.wait_for_function("window.G?.ph === 'title'")
    corte('hasta el título')
    pg.evaluate("async () => { for (let i = 1; i < 10; i++) G.save.stars[i] = 1; G.save.max = 8; await G.play(1); }")
    corte('empezar la casa 1')
    pg.evaluate("async () => { await G.startNight(); }")
    corte('noche de la casa 1')
    for i in casas:
        pg.evaluate("async i => { G.ph = 'plan'; await G.play(i); }", i)
        corte(f'entrar a la casa {i}')
        pg.evaluate("async () => { G.go = null; await G.startNight(); }")
        corte(f'noche de la casa {i}')
    print(f'total {sum(v[0] for v in pedidos.values()) / 1048576:.2f} MB')
    if lista:
        for u, v in sorted(pedidos.items(), key=lambda x: -x[1][0])[:lista]:
            print(f'{v[0] / 1024:8.0f} KB  {u}')
    ctx.close()


def memoria(pg):
    """Pasa dos veces por las nueve casas, día y noche, y compara lo que queda en la placa y en el heap."""
    filas = []
    for v in (1, 2):
        for i in (1, 2, 9, 3, 4, 5, 6, 7, 8):
            pg.evaluate("async n => { G.ph = 'plan'; await G.play(n); G.tick(.1); G.tick(.1); }", i)
            pg.evaluate("async () => { G.go = null; await G.startNight(); }")
            pg.evaluate("G.nor = 0; G.tick(3.5); G.tick(.05); G.tick(.05);")
            r = pg.evaluate("""() => { G.go = null; G.ph = 'plan'; G.plan(); G.tick(.05); window.gc?.(); const I = G.S.r.info; return [I.memory.geometries, I.memory.textures, I.programs.length, +(performance.memory.usedJSHeapSize / 1048576).toFixed(1)]; }""")
            filas.append((v, i, *r))
            print(f'vuelta {v} casa {i}: geometrías {r[0]:5} texturas {r[1]:4} programas {r[2]:3} heap {r[3]:6} MB', flush=True)
    n = len(filas) // 2
    print('diferencia entre vueltas:', [[y - x for x, y in zip(filas[i][2:], filas[i + n][2:])] for i in range(n)])


if __name__ == '__main__':
    main()
