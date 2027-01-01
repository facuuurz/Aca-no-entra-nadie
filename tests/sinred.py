"""Modo sin conexión de punta a punta, con un servidor que se apaga y una copia del juego que cambia.

  CHROMIUM=/usr/bin/google-chrome python3 tests/sinred.py
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import tempfile
from threading import Thread

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]


class Manejador(SimpleHTTPRequestHandler):
    cortado = False

    def log_message(self, *a):
        pass

    def do_GET(self):
        if Manejador.cortado:
            self.close_connection = True
            self.connection.close()
            return
        super().do_GET()


with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
    copia = Path(d) / 'juego'
    shutil.copytree(RAIZ, copia, ignore=shutil.ignore_patterns('.git', 'docs', 'dist', 'tests'))
    s = ThreadingHTTPServer(('127.0.0.1', 0), partial(Manejador, directory=str(copia)))
    Thread(target=s.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{s.server_port}/?sw=1'
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 640, 'height': 400})
    pg.set_default_timeout(120000)
    fallas = []
    pg.on('pageerror', lambda e: fallas.append(str(e)))
    pg.add_init_script("window.__seed=7;localStorage.setItem('acanoentranadie1q','\"baja\"');localStorage.setItem('acanoentranadie1o','{\"tut\":{\"gral\":1,\"mej\":1},\"res\":0}');const ti=setInterval(()=>{if(window.G){G.stop=1;clearInterval(ti)}},5)")
    titulo = lambda: pg.wait_for_function("window.G?.ph === 'title'")
    pg.goto(url)
    titulo()
    pg.wait_for_function('window.sinRed?.listo > 100')
    print('guardado al entrar:', pg.evaluate('sinRed'))
    pg.evaluate('navigator.serviceWorker.ready.then(r => { sinRed = null; r.active.postMessage({ todo: 1 }); })')
    pg.wait_for_function('window.sinRed?.de > 250')
    r = pg.evaluate('sinRed')
    print('juego completo:', r)
    assert r['listo'] == r['de'], r

    pg.reload()
    titulo()
    # Sin servidor: recarga, entra a una casa que nunca se visitó y empieza la noche.
    Manejador.cortado = True
    pg.reload()
    titulo()
    pg.evaluate("async () => { G.save.stars[1] = G.save.stars[2] = 1; G.save.max = 3; await G.play(2); await G.startNight(); G.tick(3.5); G.tick(.1); }")
    assert pg.evaluate("G.ph === 'night' && G.V.people.every(p => p.mallas.length > 1)")
    print('sin red: casa 2 de noche')

    # Vuelve la red con código y un recurso cambiados: la primera carga ya trae lo nuevo.
    Manejador.cortado = False
    (copia / 'js/comun.js').write_text((copia / 'js/comun.js').read_text() + '\nwindow.version = 2;\n')
    shutil.copy(copia / 'assets/i/icono-512.png', copia / 'assets/i/icono-192.png')
    lista = (copia / 'archivos.json').read_text()
    i = lista.index('assets/i/icono-192.png') + len('assets/i/icono-192.png":"')
    (copia / 'archivos.json').write_text(lista[:i] + '0123456789' + lista[i + 10:])
    pg.reload()
    titulo()
    assert pg.evaluate('window.version') == 2, 'quedó el código viejo'
    n = pg.evaluate("fetch('assets/i/icono-192.png').then(r => r.arrayBuffer()).then(b => b.byteLength)")
    assert n == (copia / 'assets/i/icono-512.png').stat().st_size, 'quedó el recurso viejo'
    print('con red: versión nueva en la primera carga')
    assert not fallas, fallas
    b.close()
    s.shutdown()
print('bien')
