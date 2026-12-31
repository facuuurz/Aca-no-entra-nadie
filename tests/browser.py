"""python -m pip install playwright && python -m playwright install chromium
python tests/browser.py --shots ../capturas
"""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def treinta(page, capture):
    """Instalar treinta cámaras, mejorar dos desde el taller, recargar y comprobar niveles y plata."""
    page.evaluate("""() => {
        G.antes = JSON.stringify([G.save.devices, G.save.money]);
        G.save.money = 30 * G.DEV.cam_wifi.p + 200;
        for (let i = 0; i < 30; i++) G.comprar('cam_wifi', {x:-3.8 + (i % 15) * .5, z:i < 15 ? 3.12 : -5.12, r:i < 15 ? 0 : Math.PI, wr:i < 15 ? 0 : Math.PI});
        G.cancelar();
    }""")
    assert page.evaluate("G.save.money") == 200
    page.click('#bTal')
    page.click('[data-mo=cam_wifi]')
    boxes = page.locator('#taller .eq input')
    boxes.nth(4).check()
    boxes.nth(20).check()
    assert '$180' in page.locator('#taller .total').inner_text()
    capture('taller')
    page.click('[data-pagar]')
    page.wait_for_function('G.save.money === 20')
    chosen = page.evaluate("G.save.devices.filter(d => d.lv === 2).map(d => d.uid)")
    assert len(chosen) == 2, chosen
    # Sin plata para otra mejora: avisa y no cobra.
    page.locator('#taller .eq input').nth(0).check()
    page.click('[data-pagar]')
    assert 'Te faltan' in page.locator('#taller .error').inner_text()
    assert page.evaluate('G.save.money') == 20
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("window.G?.ph === 'title'")
    page.click('#bPlay')
    page.wait_for_function("window.G?.ph === 'plan'")
    levels = page.evaluate("G.save.devices.map(d => [d.uid, d.lv || 1])")
    assert sum(l == 2 for _, l in levels) == 2 and sum(l == 1 for _, l in levels) >= 28, levels
    assert sorted(u for u, l in levels if l == 2) == sorted(chosen)
    assert page.evaluate('G.save.money') == 20
    # De noche cada cámara usa el alcance de su propio nivel.
    ranges = page.evaluate("""() => {
        const s = new G.Sim(G.L, JSON.parse(JSON.stringify(G.save)), 3);
        return s.dev.filter(d => d.t === 'cam_wifi').map(d => [d.lv || 1, s.alcance ? s.alcance(d) : null]);
    }""")
    assert sum(l == 2 for l, _ in ranges) == 2
    if ranges[0][1] is not None:
        assert len({r for l, r in ranges if l == 1}) == 1 and {r for l, r in ranges if l == 2} != {r for l, r in ranges if l == 1}
    page.evaluate("() => { G.vender(G.save.devices.map(d => d.uid).slice(0, 1)); }")
    page.evaluate("() => { G.save.devices = [G.save.devices[0]]; G.save.devices[0] = {uid:1, t:'cam_wifi', ups:true, x:-1, z:3.12, r:0, wr:0}; G.save.money = 200; return G.refrescar(); }")
    page.evaluate("G.tick(1.7)")
    print('treinta cámaras', flush=True)


def manos(page, capture):
    """Puntero y teclado reales: elegir con Ctrl y con recuadro, mover arrastrando, deshacer y rehacer, plegar."""
    base = page.evaluate("""() => {
        G.antes = JSON.stringify([G.save.devices, G.save.money]); G.save.devices = []; G.save.money = 600; G.piso(2);
        for (let i = 0; i < 4; i++) G.comprar('cam_wifi', {x:-1 + i * 1.3, z:3.12, r:0, wr:0});
        G.cancelar(); G.tick(1.7); G.tick(.1);
        return G.save.money;
    }""")
    page.wait_for_timeout(400)
    page.evaluate('G.tick(.05)')
    def spot(i):
        return page.evaluate("""i => { const w = [...G.V.dv.values()].find(w => w.d.uid === G.save.devices[i].uid), v = w.obj.position.clone().project(G.S.cam);
            return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }""", i)
    pts = [spot(i) for i in range(4)]
    page.mouse.click(*pts[0])
    assert page.evaluate('G.elegidos.size') == 1
    page.keyboard.down('Control')
    page.mouse.click(*pts[1])
    page.keyboard.up('Control')
    assert page.evaluate('G.elegidos.size') == 2
    assert '2 elegidos' in page.locator('#selb').inner_text()
    capture('seleccion')
    page.keyboard.press('Escape')
    assert page.evaluate('G.elegidos.size') == 0
    x0, x1 = min(p[0] for p in pts) - 45, max(p[0] for p in pts) + 45
    y0, y1 = min(p[1] for p in pts) - 45, max(p[1] for p in pts) + 45
    page.keyboard.down('Shift')
    page.mouse.move(x0, y0)
    page.mouse.down()
    page.mouse.move(x1, y1, steps=4)
    page.mouse.up()
    page.keyboard.up('Shift')
    assert page.evaluate('G.elegidos.size') == 4, 'recuadro'
    page.locator('#selb [data-a=up]').click()
    page.locator('[role=alertdialog] [data-r="1"]').click()
    page.wait_for_function('G.save.devices.every(d => d.lv === 2)')
    assert page.evaluate('G.save.money') == base - 360
    page.keyboard.press('z')
    assert page.evaluate('G.save.money') == base and page.evaluate('G.save.devices.every(d => !d.lv)')
    page.keyboard.press('y')
    assert page.evaluate('G.save.devices.every(d => d.lv === 2)')
    # Mover conserva identidad, nivel e inversión.
    page.wait_for_timeout(300)
    page.keyboard.press('Escape')
    page.evaluate('G.tick(.05)')
    page.mouse.click(*pts[0])
    old = page.evaluate('[G.sel.uid, G.sel.x, G.sel.lv, G.sel.paid]')
    page.mouse.move(*pts[0])
    page.mouse.down()
    page.mouse.move(pts[0][0] - 12, pts[0][1] + 4)
    page.wait_for_timeout(250)
    page.mouse.move(pts[0][0] - 22, pts[0][1] + 6, steps=3)
    page.mouse.up()
    new = page.evaluate('[G.sel?.uid, G.sel?.x, G.sel?.lv, G.sel?.paid]')
    assert new[0] == old[0] and new[1] != old[1] and new[2:] == old[2:], (old, new)
    page.keyboard.press('Escape')
    page.evaluate('document.activeElement?.blur()')
    tall = page.locator('#pie').bounding_box()['height']
    page.keyboard.press('k')
    assert page.locator('#cuerpo').is_hidden() and page.locator('#bGo').is_visible()
    assert page.locator('#pie').bounding_box()['height'] < tall / 2
    capture('plegado')
    page.keyboard.press('k')
    page.keyboard.press('m')
    assert page.evaluate('G.op.mudo') == 1
    page.keyboard.press('m')
    page.evaluate("() => { [G.save.devices, G.save.money] = JSON.parse(G.antes); return G.refrescar(); }")
    page.evaluate('G.piso(0); G.tick(1.7)')
    print('selección, recuadro, mover y deshacer', flush=True)


def carteles(page, capture):
    """El miedo y la acción se leen a la vez, y nadie aparece antes de ser descubierto."""
    r = page.evaluate("""() => {
        G.nor = 1;
        const ver = i => { const e = document.querySelectorAll('.tag')[i]; return e && !e.hidden ? e.innerText : ''; };
        let oculto = true, ambos = '';
        for (let i = 0; i < 700 && G.ph === 'night' && !ambos; i++) {
            G.tick(.1);
            if (G.s1.th.every(t => !t.known) && document.querySelector('.tag:not([hidden])')) oculto = false;
            const k = G.s1.th.findIndex(t => t.visto && !t.stun && !t.fall && t.prog > .05 && t.st === 'fuerza');
            if (k >= 0) ambos = [...document.querySelectorAll('.tag:not([hidden])')].map(e => e.innerText).join('|');
        }
        G.nor = 0;
        return [oculto, ambos];
    }""")
    assert r[0], 'se reveló un ladrón sin descubrir'
    if r[1]:
        assert 'Miedo' in r[1] and '%' in r[1] and 'Forzando' in r[1], r
        capture('miedo')
    print('carteles', repr(r[1]), flush=True)


def test(page, url, shots):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}')
            if r.url.startswith(url) and r.status >= 400 and not r.url.endswith('favicon.ico') else None)
    page.set_default_timeout(90000)
    page.add_init_script("""window.__seed = 7;
        localStorage.setItem('acanoentranadie1q', '"baja"');
        // El tutorial inicial y los pasos del taller se prueban aparte.
        if (!localStorage.getItem('acanoentranadie1o')) localStorage.setItem('acanoentranadie1o', '{"tut":{"gral":1,"mej":1}}');
        const timer = setInterval(() => {
            if (window.G) { G.stop = 1; clearInterval(timer); }
        }, 10);
    """)

    def phase(name, selector):
        page.wait_for_function("ph => window.G?.ph === ph", arg=name)
        page.locator(selector).first.wait_for()
        print(name, flush=True)
        assert not errors, errors

    def capture(name):
        page.evaluate("G.tick(.016)")
        if shots:
            page.screenshot(path=shots / f'{name}.jpg', quality=86)

    page.goto(url, wait_until='domcontentloaded')
    phase('title', '#bPlay')
    page.locator('#load').wait_for(state='hidden')
    capture('titulo')
    page.click('#bPlay')
    phase('plan', '#bGo')
    page.evaluate("G.tick(1.7)")
    capture('plan')
    if os.environ.get('WARM_PROFILE'):
        page.evaluate('window.warmProfile=true')
    print('Perfil plan',page.evaluate('''() => {
        const renderer=G.S.r, info=renderer.info;
        const auto=info.autoReset;
        info.autoReset=false;
        const rows=[];
        // Al medir cuadros estables se dejan pasar los cambios de sombras.
        if (window.warmProfile) for(let j=0;j<9;j++) G.tick(.016);
        for(let i=0;i<4;i++) {
            info.reset();
            const start=performance.now();
            G.tick(.016);
            const gl=renderer.getContext();
            gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
            rows.push([info.render.calls,info.render.triangles,Math.round(performance.now()-start)]);
        }
        info.autoReset=auto;
        return rows;
    }'''),flush=True)
    budget = page.evaluate('G.save.money')
    page.click('.ent[data-t="cam_wifi"]')
    point = page.evaluate("""() => {
        for (let y=200; y<480; y+=15) for (let x=550; x<800; x+=15) {
            if (document.elementFromPoint(x,y)?.id !== 'c') continue;
            const spot = G.locate({clientX:x, clientY:y}, 'cam_wifi');
            if (spot && !spot.bad) return [x,y];
        }
    }""")
    assert point, 'No hay pared visible'
    page.mouse.click(*point)
    page.wait_for_function('G.save.devices.length === 1')
    assert page.evaluate('G.save.money + G.DEV.cam_wifi.p') == budget
    enhanced = True
    locked = page.evaluate("document.querySelector('#lvls').innerHTML")
    for leak in ('pisos', 'Chalet', 'chalet', 'title=', 'data-l'):
        assert leak not in locked, leak
    manos(page, capture)
    treinta(page, capture)
    if enhanced:
        if page.locator('#intel').is_hidden():
            page.click('#bInf')
        page.select_option('#protocol','luces')
        page.click('#bMenu')
        page.click('#mnTabs [data-t=con]')
        page.click('#mnCon summary')
        page.select_option('#bind-n','b')
        page.click('#mnTabs [data-t=op]')
        page.locator('#mnOp input[type=range]').nth(1).fill('35')
        assert page.evaluate("G.op.music===35")
        capture('opciones')
        page.click('#mnGo')
        page.evaluate('document.activeElement?.blur()')
        page.keyboard.press('b')
        page.locator('#rsGo').wait_for()
        capture('repaso')
        page.click('#rsGo')
    else:
        page.click('#bGo')
    page.wait_for_function('!!G.go')
    page.evaluate('G.tick(3.5)')
    phase('night', '#scr')
    page.evaluate('G.tick(.05)')
    if enhanced:
        assert page.evaluate("G.sim.protocol==='luces'")
    capture('noche')
    carteles(page, capture)
    page.click('#scr')
    phase('night', '#kx')
    capture('camara')
    page.click('#kx')
    # Pasos reales y eventos del HUD. Omitimos el dibujo de los cuadros intermedios.
    page.evaluate("""() => {
        G.nor = 1;
        try {
            for (let i=0; i<10000 && G.ph==='night'; i++) G.tick(.1);
        } finally { G.nor = 0; }
    }""")
    phase('res', '#res h2')
    capture('resultado')
    if enhanced:
        page.locator('.parte select').select_option(index=1)
        page.click('.parte button')
        assert page.evaluate('G.rep.ev === G.incidents[1]')
        capture('parte')
        assert page.locator('#warning').count()==0
    save = page.evaluate('G.save')
    assert save['money'] == budget + page.evaluate('G.sim.result.pay - G.DEV.cam_wifi.p')
    print(page.evaluate('G.sim.result'), flush=True)
    page.reload(wait_until='domcontentloaded')
    phase('title', '#bPlay')
    page.click('#bPlay')
    phase('plan', '#bGo')
    if enhanced:
        assert page.evaluate("G.op.music===35 && G.op.keys.n==='b' && G.save.protocol==='luces'")
    for key in ('money', 'lv', 'max', 'stars', 'devices'):
        assert page.evaluate('key => G.save[key]', key) == save[key], key
    if enhanced:
        page.click('#bMenu')
        page.click('#mnOut')
        phase('title','#daily')
        original = page.evaluate("localStorage.getItem('acanoentranadie1')")
        page.click('#daily')
        phase('plan','#bGo')
        page.evaluate('G.tick(1.7)')
        capture('diaria')
        page.click('#bGo')
        page.click('#rsGo')
        page.wait_for_function('!!G.go')
        page.evaluate('G.nor=1; G.tick(3.5)')
        page.evaluate("for(let i=0;i<10000 && G.ph==='night';i++) G.tick(.1); G.nor=0")
        phase('res','[data-a=home]')
        assert page.evaluate("localStorage.getItem('acanoentranadie1')")==original
        assert 'Puntos del día' in page.locator('#res table').first.inner_text()
        page.click('[data-a=again]')
        phase('plan','#bGo')
        assert page.evaluate('G.save.money===G.daily.budget && !G.save.devices.length')
    assert not errors, errors


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    handler = partial(Handler, directory=str(args.root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
            args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        print(browser.version, flush=True)
        try:
            test(browser.new_page(viewport={'width': 1280, 'height': 720}),
                 f'http://127.0.0.1:{server.server_port}/', args.shots)
        finally:
            browser.close()
            server.shutdown()
