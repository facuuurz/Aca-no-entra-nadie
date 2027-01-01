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


def test(page, url, shots):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}')
            if r.url.startswith(url) and r.status >= 400 and not r.url.endswith('favicon.ico') else None)
    page.set_default_timeout(90000)
    page.add_init_script("""window.__seed = 7;
        localStorage.setItem('acanoentranadie1q', '"baja"');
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
    page.click('[data-t="cam_wifi"]')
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
    enhanced = page.locator('#protocol').count() > 0
    if enhanced:
        page.select_option('#protocol','luces')
        page.click('#bMenu')
        page.click('#mnOp summary')
        page.select_option('#bind-n','b')
        page.locator('#mnOp input[type=range]').nth(1).fill('35')
        assert page.evaluate("G.op.music===35")
        capture('opciones')
        page.click('#mnGo')
        page.keyboard.press('b')
    else:
        page.click('#bGo')
    page.wait_for_function('!!G.go')
    page.evaluate('G.tick(3.5)')
    phase('night', '#scr')
    page.evaluate('G.tick(.05)')
    if enhanced:
        assert page.evaluate("G.sim.protocol==='luces'")
    capture('noche')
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
        page.wait_for_function('!!G.go')
        page.evaluate('G.nor=1; G.tick(3.5)')
        page.evaluate("for(let i=0;i<10000 && G.ph==='night';i++) G.tick(.1); G.nor=0")
        phase('res','[data-a=home]')
        assert page.evaluate("localStorage.getItem('acanoentranadie1')")==original
        assert page.locator('#res table tr:last-child td').first.inner_text()=='Puntos del día'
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
