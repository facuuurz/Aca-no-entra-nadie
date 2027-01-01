"""Completa el tutorial con acciones reales de mouse y teclado, y otra vez con gestos táctiles.
CHROMIUM=/ruta/a/chrome python tests/tutorial.py --shots dist/capturas
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from browser import Handler

KEY = 'acanoentranadie1'


class Juego:
    def __init__(self, page, url, shots=None, name='', touch=False):
        self.p, self.url, self.shots, self.name, self.touch, self.errors = page, url, shots, name, touch, []
        page.on('pageerror', lambda e: self.errors.append(str(e)))
        page.set_default_timeout(60000)
        page.add_init_script("""window.__seed = 7; localStorage.setItem('acanoentranadie1q', '"baja"');
            const timer = setInterval(() => { if (window.G) { G.stop = 1; clearInterval(timer); } }, 10);""")

    def e(self, code, arg=None):
        return self.p.evaluate(code, arg)

    def tick(self, s=.2, dt=.05):
        """Avanza el juego sin dibujar los cuadros intermedios."""
        self.e('([s, dt]) => { G.nor = 1; for (let t = 0; t < s; t += dt) G.tick(dt); G.nor = 0; }', [s, dt])

    def paso(self):
        return self.e('G.tutor ? G.tutor.E.i + 1 : 0')

    def espera(self, n, s=8):
        """Espera a que el tutorial llegue al paso n."""
        for _ in range(int(s / .25)):
            if self.paso() == n:
                return
            self.tick(.25)
        raise AssertionError(f'Se esperaba el paso {n} y está en el {self.paso()}: ' + self.p.locator('#tuto').inner_text())

    def quieto(self, n):
        """El paso no avanza solo ni por apretar cualquier cosa."""
        self.tick(4)
        assert self.paso() == n, f'El paso {n} avanzó sin la acción'

    def foto(self, n):
        if self.shots:
            self.e('G.tick(.016)')
            self.p.screenshot(path=self.shots / f'tutorial-{self.name}-{n}.jpg', quality=80)

    def abrir(self):
        self.p.goto(self.url, wait_until='domcontentloaded')
        self.p.wait_for_function("window.G?.ph === 'title'")
        self.p.locator('#load').wait_for(state='hidden')

    def toca(self, sel):
        el = self.p.locator(sel).first
        el.scroll_into_view_if_needed()
        el.tap() if self.touch else el.click()

    def punto(self, x, y):
        self.p.touchscreen.tap(x, y) if self.touch else self.p.mouse.click(x, y)

    def luz(self, i=0):
        """Punto de pantalla de un lugar que brilla y que no está tapado."""
        self.p.wait_for_function('G.V.dv.size >= G.save.devices.length')  # los modelos se bajan a pedido
        self.tick(.1)
        r = self.e("""() => { const t = G.V.G.children.find(o => o.f && o.m), out = [];
            for (const c of t?.children || []) { const v = c.position.clone().project(G.S.cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; if (document.elementFromPoint(x, y)?.id === 'c') out.push([x, y]); } return out; }""")
        assert r, 'Nada brilla a la vista'
        return r[i % len(r)]

    def dedos(self, a, b):
        """Dos dedos: de las posiciones a hasta las b."""
        c = self.p.context.new_cdp_session(self.p)
        pts = lambda l: [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(l)]
        c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': pts(a)})
        for k in range(1, 9):
            c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': pts([(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8) for p, q in zip(a, b)])})
            self.e('G.tick(.02)')
        c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        self.tick(.5)

    # ---- los quince pasos
    def vista(self):
        w, h = self.p.viewport_size['width'], self.p.viewport_size['height']
        cx, cy = w * .55, h * .55
        self.tick(2)
        if self.touch:
            self.dedos([(cx, cy)], [(cx - 110, cy)])
            self.dedos([(cx - 40, cy), (cx + 40, cy)], [(cx - 40, cy + 90), (cx + 40, cy + 90)])
            self.dedos([(cx - 25, cy), (cx + 25, cy)], [(cx - 95, cy), (cx + 95, cy)])
            return
        m = self.p.mouse
        for b in ('left', 'right'):
            m.move(cx, cy)
            m.down(button=b)
            for k in range(8):
                m.move(cx - 20 * k, cy + 6 * k)
                self.e('G.tick(.02)')
            m.up(button=b)
            self.tick(.4)
        m.wheel(0, -240)
        self.tick(.4)

    def camara(self):
        self.toca('#cards [data-t="cam_wifi"] .ent')
        if self.touch:
            self.toca('#insp [data-put="cam_wifi"]')
        self.punto(*self.luz())
        self.tick(.3)

    def apuntar(self):
        self.punto(*self.luz())
        self.tick(.2)
        assert self.e('!!G.sel'), 'No se eligió la cámara'
        if self.touch:
            for v in range(0, -76, -8):
                self.e("v => { const a = document.querySelector('#iAim'); a.value = v; a.oninput(); a.onchange(); }", v)
                self.tick(.1)
                if 'bien' in (self.p.locator('#tuto').get_attribute('class') or ''):
                    return
        else:
            for _ in range(8):
                self.p.keyboard.press(self.e('G.op.keys.e'))  # la cámara queda a la derecha de la puerta
                self.tick(.1)
                if 'bien' in (self.p.locator('#tuto').get_attribute('class') or ''):
                    return

    def sensor(self, k=0):
        if not self.p.locator('#cards [data-t="magnetico"]').count():
            self.toca('#tabs [data-c="sentir"]')
        self.toca('#cards [data-t="magnetico"] .ent')
        if self.touch:
            self.toca('#insp [data-put="magnetico"]')
        self.punto(*self.luz(k))
        self.tick(.3)

    def mover(self):
        self.punto(*self.luz())
        self.tick(.2)
        x, y = self.e("""() => { const w = [...G.V.dv.values()].find(w => w.d.uid === G.sel.uid), v = w.obj.position.clone(); v.x += 1.1; v.project(G.S.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }""")
        self.toca('#insp [data-mv]') if self.touch else self.p.keyboard.press(self.e('G.op.keys.x'))
        self.tick(.3)
        self.p.wait_for_function('!!G.gh')
        self.punto(x, y)
        self.tick(.3)
        assert self.e("G.tutor.E.hizo('mover')"), 'No se movió'
        self.toca('#bUndo') if self.touch else self.p.keyboard.press(self.e('G.op.keys.z'))
        self.tick(.2)

    def tecla(self, sel, k):
        self.toca(sel) if self.touch else self.p.keyboard.press(self.e('k => G.op.keys[k] || k', k))
        self.tick(.1)

    def dia(self, desde=1, foto=True, rapido=False):
        f = self.foto if foto else lambda n: None
        q = (lambda n: None) if rapido else self.quieto
        for n in range(desde, 11):
            self.espera(n)
            self.tick(.3)
            f(n)
            q(n)
            if n == 1:
                self.vista()
            elif n == 2:
                self.tecla('#vRoof', 'v')
                self.tick(.2)
                self.tecla('#vP0', 'v')
            elif n == 3:
                self.toca('#bInf')
            elif n == 4:
                self.camara()
            elif n == 5:
                self.apuntar()
            elif n == 6:
                self.sensor()
            elif n == 7:
                self.mover()
            elif n == 8:
                self.tecla('#vCov', 'g')
                self.tick(.2)
                self.toca('#vAcc')
            elif n == 9:
                self.sensor()
            elif n == 10:
                self.tecla('#bTal', 't')
                self.toca('#taller .modelo')
                self.toca('#taller .eq:not(.max) input')
                self.toca('#taller [data-pagar]')
            self.tick(.2)
        self.espera(11)

    def noche(self):
        self.foto(11)
        self.quieto(11)
        self.tecla('#bGo', 'n')
        self.p.locator('#rsGo').wait_for()
        t = self.p.locator('#repaso').inner_text()
        assert 'Te sobran' in t and 'Entradas regaladas' in t and 'solo acá' in t, t
        self.foto('11-repaso')
        self.toca('#rsGo')
        self.p.wait_for_function('!!G.go')
        self.tick(3.6)
        self.actuar()

    def actuar(self):
        self.espera(12, 6)
        for n, sel, k in ((12, '#aLuz', '2'), (13, '#nView', 'c'), (14, '#aSir', '1'), (15, '#a911', '4')):
            self.espera(n, 10)
            for _ in range(80):
                if self.e('G.tutor.freno'):
                    break
                self.tick(.25)
            assert self.e('G.tutor.freno') == 1, f'El tiempo no se frenó en el paso {n}'
            t0 = self.e('G.sim.t')
            self.foto(n)
            self.quieto(n)
            assert self.e('G.sim.t') == t0, 'La noche siguió corriendo durante la explicación'
            self.tecla(sel, k)
            if n == 13:
                assert self.e('!!G.S.cctv')
                self.tick(1)
                self.foto('13-camara')
                self.tecla('#kx', 'c')
        for _ in range(400):
            if self.p.locator('#tutoFin').count() or self.p.locator('[role=alertdialog]').count():
                break
            self.tick(.5)

    def arrancar(self):
        self.toca('#bPlay')
        self.p.locator('[role=alertdialog]').wait_for()
        assert self.e('G.save.stars[1]') is None
        self.foto(0)
        self.toca('[role=alertdialog] [data-r="1"]')
        self.p.wait_for_function('!!G.tutor && !G.tutor.E.pausa')

    def guardado(self):
        return self.e("k => JSON.parse(localStorage.getItem(k))", KEY)

    def fin(self):
        assert not self.errors, self.errors


def completo(j):
    """Jugador nuevo: los quince pasos, premio fijo y casa 2."""
    j.abrir()
    j.arrancar()
    j.dia()
    j.noche()
    j.p.locator('#tutoFin').wait_for()
    j.foto(16)
    t = j.p.locator('#tutoFin').inner_text()
    assert 'De noche' in t and 'De día' in t
    s = j.guardado()
    assert s['stars'] == {'1': 1} and s['money'] == 475 and s['devices'] == [], s
    j.toca('#tutoFin [data-f=sig]')
    j.p.wait_for_function("G.ph === 'plan' && G.L.id === 2")
    j.tick(1)
    assert j.e('!G.tutor') and j.p.locator('#solo').is_visible()
    j.foto('casa2')
    j.toca('#solo [data-ok]')
    j.fin()
    print(j.name, 'completo', flush=True)


def trabas(j):
    """Vender lo pedido, quedarse sin plata, recargar a mitad, abandonar, perder la noche y saltear."""
    j.abrir()
    j.arrancar()
    # Teclas cambiadas: el dibujo y la acción usan la nueva.
    j.e("() => { const k = G.op.keys; [k.v, k.u] = ['u', undefined]; delete k.u; }")
    j.vista()
    j.espera(2)
    j.tick(.2)
    assert j.p.locator('#tuto [data-k=u]').count() == 1, 'No dibuja la tecla reasignada'
    j.p.keyboard.press('u')
    j.tick(.2)
    j.p.keyboard.press('u')
    j.espera(3)
    # Acciones fuera de orden: se explican y no avanzan.
    j.p.keyboard.press(j.e('G.op.keys.n'))
    j.tick(.1)
    assert 'Todavía no' in j.p.locator('#tuto .tuP').inner_text() and not j.p.locator('#repaso').count()
    # Ocho segundos sin avanzar: aparece la pista.
    j.tick(9)
    assert 'Esta noche' in j.p.locator('#tuto .tuP').inner_text()
    j.p.click('#bInf')
    j.espera(4)
    j.tick(.2)
    assert j.p.locator('#intel').is_hidden()
    j.p.click('#cards [data-t="sirena_ext"] .ent') if j.p.locator('#cards [data-t="sirena_ext"]').count() else j.p.click('#cards [data-t="cam_falsa"] .ent')
    assert j.e('!G.pick'), 'Dejó comprar algo que no es del paso'
    j.camara()
    j.espera(5)
    j.apuntar()
    j.espera(6)
    j.sensor()
    j.espera(7)
    # Recargar a mitad: retoma el mismo paso sin duplicar plata.
    antes = j.e('[G.save.money, G.save.devices.length]')
    j.abrir()
    j.p.click('#bPlay')
    j.p.wait_for_function('G.tutor && G.ph === "plan"')
    j.tick(1)
    assert j.paso() == 7 and j.e('[G.save.money, G.save.devices.length]') == antes
    j.mover()
    j.espera(8)
    # Vender la cámara pedida: vuelve a pedirla y después sigue donde estaba.
    j.e("G.vender([G.save.devices.find(d => d.t === 'cam_wifi').uid])")
    j.tick(.3)
    assert j.paso() == 4
    # Sin plata: Nati gira lo que falta.
    j.e('G.save.money = 0')
    j.tick(.1)
    assert j.e('G.save.money') == 60
    j.camara()
    j.tick(2)
    assert j.paso() in (5, 8), j.paso()
    j.dia(j.paso(), foto=False, rapido=True)
    j.p.click('#tuto [data-u=rep]')
    j.tick(.3)
    assert j.paso() == 11
    j.p.set_viewport_size({'width': 900, 'height': 600})
    j.tick(.2)
    j.p.set_viewport_size({'width': 1366, 'height': 768})
    j.p.keyboard.press(j.e('G.op.keys.n'))
    j.p.click('#rsNo')
    j.tick(.5)
    assert j.e('G.ph') == 'plan' and j.paso() == 11
    j.p.keyboard.press(j.e('G.op.keys.n'))
    j.p.click('#rsGo')
    j.p.wait_for_function('!!G.go')
    j.tick(4)
    # Abandonar desde el menú vuelve al paso de empezar la noche.
    j.p.click('#bMenu')
    j.p.click('#mnOut')
    j.p.click('[role=alertdialog] [data-r="1"]')
    j.tick(.5)
    assert j.e('G.ph') == 'plan' and j.paso() == 11
    # Perder: explica y repite solo la noche.
    j.p.keyboard.press(j.e('G.op.keys.n'))
    j.p.click('#rsGo')
    j.p.wait_for_function('!!G.go')
    j.tick(4)
    n = j.e('G.save.devices.length')
    j.e("() => { const s = G.sim; s.stat.stolen = s.total; s.th[0].st = 'fin'; s.th[0].end = 'robo'; s.finish(); G.tick(.05); }")
    j.p.locator('[role=alertdialog]').wait_for()
    assert 'Cacho se llevó' in j.p.locator('[role=alertdialog]').inner_text()
    j.foto('perdida')
    j.p.click('[role=alertdialog] [data-r="1"]')
    j.p.wait_for_function('!!G.go')
    assert j.e('G.save.devices.length') == n
    j.tick(3.6)
    j.actuar()
    j.p.locator('#tutoFin').wait_for()
    assert j.guardado()['money'] == 475
    # Repetirlo desde el menú no toca la partida.
    j.p.click('#tutoFin [data-f=uno]')
    j.p.wait_for_function("G.ph === 'plan' && !G.tutor")
    s = j.guardado()
    j.p.click('#bMenu')
    j.p.click('#mnTut')
    j.p.locator('[role=alertdialog]').wait_for()
    j.p.click('[role=alertdialog] [data-r="1"]')
    j.tick(.3)
    j.p.click('#tuto [data-u=salir]')
    j.p.click('[role=alertdialog] [data-r="1"]')
    j.p.wait_for_function("G.ph === 'title' && !G.tutor")
    assert j.guardado() == s and j.e('G.save.money') == s['money']
    j.fin()
    print('sin trabas', flush=True)


def viejos(j):
    """Partida con avance: entra directo. El aviso de entradas sale solo en la casa 1."""
    j.p.add_init_script("""if (!localStorage.getItem('acanoentranadie1')) localStorage.setItem('acanoentranadie1', JSON.stringify({version:3, lv:2, max:8, money:777, devices:[], stars:{1:3,2:2,9:1,3:1,4:1,5:1,6:1,7:1,8:1}, adv:{1:1,2:1,9:1,3:1,4:1,5:1,6:1,7:1,8:1}}))""")
    j.abrir()
    j.p.click('#bPlay')
    j.p.wait_for_function("G.ph === 'plan'")
    assert j.e('!G.tutor') and j.e('G.save.money') == 777 and j.e('G.save.stars[1]') == 3
    j.p.click('#solo [data-ok]')
    for casa in (2, 9, 3, 4, 5, 6, 7, 8, 1):
        j.e('n => G.play(n)', casa)
        j.p.wait_for_function('n => G.ph === "plan" && G.L.id === n', arg=casa)
        assert not j.p.locator('#solo').count(), 'El recordatorio salió dos veces'
        j.p.click('#bGo')
        j.p.locator('#rsGo').wait_for()
        t = j.p.locator('#repaso').inner_text()
        for d in ('Te sobran', 'Cámaras', 'Sensores', 'Consumo', 'Si se corta la luz'):
            assert d in t, (casa, d)
        hay = [x in t for x in ('Entradas regaladas', 'quedaron regaladas', 'Ver las entradas', 'solo acá')]
        assert all(hay) if casa == 1 else not any(hay), (casa, t)
        assert casa == 1 or 'No veo nada suelto' not in t
        if casa in (1, 2):
            j.foto(f'repaso-casa{casa}')
        j.p.click('#rsNo')
    # Hoja de controles con la tecla de ayuda, en cualquier momento.
    j.p.keyboard.press('h')
    assert j.p.locator('#mnCon').is_visible() and 'Ver esta hoja' in j.p.locator('#mnAy').inner_text()
    j.p.wait_for_timeout(260)
    j.p.keyboard.press('h')
    assert j.p.locator('#menu').is_hidden()
    j.p.click('#bMenu')
    j.p.click('#mnOut')
    j.p.wait_for_function("G.ph === 'title'")
    j.p.click('#daily')
    j.p.wait_for_function("G.ph === 'plan' && !!G.daily")
    j.p.click('#bGo')
    t = j.p.locator('#repaso').inner_text()
    assert 'Te sobran' in t and 'regaladas' not in t and 'Ver las entradas' not in t, t
    j.fin()
    print('partida vieja y repaso', flush=True)


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--solo', default='')
    parser.add_argument('--size', default='1366x768')
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    w, h = map(int, args.size.split('x'))
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(args.root))) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            casos = {
                'mouse': lambda: completo(Juego(browser.new_page(viewport={'width': w, 'height': h}), url, args.shots, f'{w}x{h}')),
                'dedo': lambda: completo(Juego(browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True).new_page(), url, args.shots, '390x844', True)),
                'acostado': lambda: completo(Juego(browser.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True).new_page(), url, args.shots, '844x390', True)),
                'trabas': lambda: trabas(Juego(browser.new_page(viewport={'width': 1366, 'height': 768}), url, args.shots, 'raro')),
                'viejos': lambda: viejos(Juego(browser.new_page(viewport={'width': 1366, 'height': 768}), url, args.shots, 'vieja')),
            }
            for k, f in casos.items():
                if not args.solo or k in args.solo.split(','):
                    f()
        finally:
            browser.close()
            server.shutdown()
