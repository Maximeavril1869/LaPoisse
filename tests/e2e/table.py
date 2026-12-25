"""Un seul appareil pour quatre joueurs, avec un malheur perso. Lancer : python3 tests/e2e/table.py [captures]"""
import http.server, pathlib, random, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; shots = sys.argv[1] if len(sys.argv) > 1 else None; random.seed(3)
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs = []
    for w, h in ((390, 760), (834, 1194)):
        pg = b.new_context(viewport={'width': w, 'height': h}, service_workers='block').new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://127.0.0.1:%d/index.html' % srv.server_address[1]); pg.click('#btnPerso')
        pg.fill('#pT', '<b>Ma tuile'); pg.fill('#pN', '500'); pg.click('#fP button'); assert pg.is_visible('#pE')
        pg.fill('#pN', '12,5'); pg.click('#fP button'); assert pg.locator('.perso').count() == 1 and '<b>Ma tuile' in pg.inner_text('#pL')
        if shots: pg.screenshot(path='%s_%d_perso.png' % (shots, w))
        pg.click('#dlgPerso [data-close]'); pg.click('#segMode [data-m=table]'); pg.click('[data-nt] [data-v="4"]')
        for i, n in enumerate(['Ana', 'Bob', 'Cléo']): pg.fill('[data-nom="%d"]' % i, n)
        if shots: pg.screenshot(path='%s_%d_accueil.png' % (shots, w), full_page=True)
        pg.click('#btnNew'); assert pg.evaluate("Noyau.etat().seats.map(s => s.name).join()") == 'Ana,Bob,Cléo,Joueur 4'; assert pg.evaluate("(R => R.pio.concat(R.carte, ...R.lignes).includes(1000))(Noyau.etat().R)")
        n = 0; vu = set()
        while not pg.is_visible('#fin') and n < 2000:
            n += 1; ph = pg.evaluate('Noyau.etat().R.phase'); r = pg.evaluate('Noyau.etat().R.lignes[Noyau.etat().R.turn].length')
            assert 'Toi' not in pg.inner_text('#opps') + pg.inner_text('#msg') + pg.inner_text('.titreMain')
            if ph == 'place':
                i = pg.evaluate("(() => { const G = Noyau.etat(), q = JSON.parse(JSON.stringify(G)); q.seats.forEach(s => s.bot = 2); return Jeu.bot(q, G.R.turn).i })()"); pg.locator('.ici').nth(i).click()
            cle = ph + str(r >= 7); 
            if shots and cle not in vu: vu.add(cle); pg.screenshot(path='%s_%d_%s.png' % (shots, w, cle))
            pg.click('#actions .btn')
        assert pg.evaluate('document.getElementById("scene").scrollWidth') <= w; assert 'Tu gagnes' not in pg.inner_text('#fin')
        if shots: pg.screenshot(path='%s_%d_fin.png' % (shots, w))
        pg.click('#fin [data-n=again]'); assert pg.evaluate('Noyau.etat().seats.length') == 4
        print(w, 'finie en', n, 'écrans')
    print('erreurs', errs); b.close(); sys.exit(1 if errs else 0)
