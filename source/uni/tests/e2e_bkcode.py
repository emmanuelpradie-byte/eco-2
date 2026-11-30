# Livre ouvert à tous avec le code 1811 ; bouton « Organiser » retiré du lecteur de documents
import sys, base64
from playwright.sync_api import sync_playwright
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
PDF='data:application/pdf;base64,'+base64.b64encode(open('/home/claude/t/po/quatre.pdf','rb').read()).decode()
with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H,tag in [(1280,860,'bureau'),(390,844,'390px')]:
    print('=====',tag)
    ctx=b.new_context(viewport={'width':W,'height':H}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1500)
    ok(pg.evaluate("permOk('book')")==False,'compte ordinaire (pas de droit « Livres »)')
    nav='#nav-livre' if tag=='bureau' else '#bk-m-btn'
    vis=pg.evaluate("['nav-livre','bk-m-btn','bn-livre'].some(id=>{var e=document.getElementById(id);return e&&e.style.display!=='none';})")
    ok(vis,'bouton Livre visible pour tout le monde')
    pg.evaluate("goPage('livre')"); pg.wait_for_timeout(400)
    ok(pg.is_visible('#m-bkcode') and pg.evaluate("CUR")!='livre','code demandé avant d’ouvrir')
    pg.fill('#bkc-in','1234'); pg.press('#bkc-in','Enter'); pg.wait_for_timeout(200)
    ok('incorrect' in pg.inner_text('#bkc-err') and pg.evaluate("CUR")!='livre','mauvais code refusé')
    pg.fill('#bkc-in','1811'); pg.press('#bkc-in','Enter'); pg.wait_for_timeout(500)
    ok(pg.evaluate("CUR")=='livre' and not pg.is_visible('#m-bkcode'),'1811 : Livre ouvert')
    pg.screenshot(path='/home/claude/t/bkcode_%s.png'%tag)
    pg.reload(); pg.wait_for_timeout(1500); pg.evaluate("goPage('livre')"); pg.wait_for_timeout(400)
    ok(pg.evaluate("CUR")=='livre' and not pg.is_visible('#m-bkcode'),'code retenu sur l’appareil')
    # administrateur : pas de code
    pg.evaluate("localStorage.clear(); LS.removeItem('v4_bk_ok')"); pg.evaluate("goPage('home')")
    pg.evaluate("window.clIsAdmin=function(){return true}; goPage('livre')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("CUR")=='livre' and not pg.is_visible('#m-bkcode'),'administrateur : sans code')
    # admin : plus d'option « Livres »
    ok(pg.evaluate("ADM_PERMS.map(x=>x[0]).indexOf('book')")==-1,'Administration : option « Livres » retirée')
    # lecteur de documents : plus de bouton « Organiser les pages »
    pg.evaluate("d=>{ attPut('pdfA',d); attOpen({id:'pdfA',name:'x.pdf',mime:'application/pdf',size:10}); }",PDF); pg.wait_for_timeout(1500)
    ok(pg.locator('#att-foot .po-open').count()==0 and pg.locator('#att-foot a[download]').count()==1,'lecteur : bouton « Organiser » retiré')
    ok(not errs,'aucune erreur JS '+str(errs[:2]))
    ctx.close()
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
