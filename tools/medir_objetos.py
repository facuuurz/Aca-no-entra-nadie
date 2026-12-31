"""Mide los modelos de js/objetos3d.js en Chromium y escribe js/propios.js.
Uso: CHROMIUM=/ruta/chrome python3 tools/medir_objetos.py"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json, os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = '''<!DOCTYPE html><script type="importmap">{"imports":{"three":"/vendor/three.module.js","three/addons/":"/vendor/jsm/"}}</script>
<script type="module">import {T} from '/js/kit.js'; import {OBJ,objeto} from '/js/objetos3d.js';
const o={}; for (const k in OBJ) { const b=new T.Box3().setFromObject(objeto(k),true); o[k]=[b.min.x,b.max.x,b.min.z,b.max.z,b.min.y,b.max.y].map(v=>+v.toFixed(3)+0); } window.medidas=o;</script>'''


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_GET(self):
        if self.path != '/medir': return super().do_GET()
        self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(HTML.encode())


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page(); p.on('pageerror', lambda e: print('ERROR', e))
    p.goto(f'http://127.0.0.1:{srv.server_port}/medir'); p.wait_for_function('window.medidas', timeout=60000)
    m = p.evaluate('medidas'); b.close(); srv.shutdown()
(ROOT / 'js/propios.js').write_text('// Generado por tools/medir_objetos.py: [x0, x1, z0, z1, y0, y1] en metros\nexport const OBJETOS = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in m.items()) + '};\n', encoding='utf-8')
print(len(m), 'modelos')
