# Livre : organiser les pages avant de créer le livre (comme PDFCraft)
import sys, io, re
from playwright.sync_api import sync_playwright
import pypdf
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
def info(path):
    r=pypdf.PdfReader(path); out=[]
    for p in r.pages:
        t=re.sub(r'\s+',' ',(p.extract_text() or '')).strip()
        out.append((t[:400], int(p.get('/Rotate',0) or 0)))
    return out
SEED="""()=>{ window.permOk=function(){ return true; }; LS.setItem('v4_bk_ok','1'); ingredients.length=0; recipes.length=0;
  function G(id,n){ ingredients.push({id:id,name:n,cat:'Farines',unit:'kg',price:1,allergens:[]}); }
  G('far','Farine T65'); G('eau','Eau'); G('beu','Beurre');
  function R(id,n,cat,items){ recipes.push({id:id,name:n,cat:cat,items:items,notes:'',createdAt:now(),updatedAt:now()}); }
  function I(r,q){ return {type:'ingredient',refId:r,qty:q,unit:'kg'}; } function S(r,q){ return {type:'recipe',refId:r,qty:q,unit:'x'}; }
  R('tra','Tradition','Pain',[I('far',1),I('eau',0.7)]);
  R('bri','Brioche','Viennoiserie',[I('far',1),I('beu',0.5)]);
  R('cro','Croissant','Viennoiserie',[I('far',1),I('beu',0.6)]);
  R('pm','Pain au maïs','Pain',[S('tra',1),I('far',0.3)]);
  persist(); bkNew('Mon livre',true); bkAdd([{id:'bri',m:1},{id:'cro',m:1},{id:'pm',m:1}]); }"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H,tag in [(1280,860,'bureau'),(390,844,'390px')]:
    print('=====',tag)
    ctx=b.new_context(viewport={'width':W,'height':H},accept_downloads=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1300); pg.evaluate(SEED)
    pg.evaluate("goPage('livre'); bkOpen(BK.cur)"); pg.wait_for_timeout(400)
    ok(pg.evaluate("document.querySelectorAll('.bka-ph button[onclick=\"bkOrgOpen()\"]').length")==1 and not pg.evaluate("!!document.querySelector('#bk-side button[onclick=\"bkOrgOpen()\"]')"),'Livre : « Organiser » dans l’aperçu, une seule fois')
    pg.evaluate("bkOrgOpen()"); pg.wait_for_selector('#m-bkorg.show',timeout=30000)
    for _ in range(40):
      if pg.locator('#bo-grid .po-pg img').count()>=3: break
      pg.wait_for_timeout(300)
    labs=pg.evaluate("[...document.querySelectorAll('#bo-grid .bo-l')].map(e=>e.textContent)")
    ok(labs==['Couverture','Sommaire','Pain au maïs','Brioche','Croissant','Tradition (sous-recette)'],'éléments du livre : '+str(labs))
    pg.evaluate("document.getElementById('bo-grid').scrollTop=1e5"); pg.wait_for_timeout(900)   # dessinées en arrivant à l'écran
    ok(pg.locator('#bo-grid .po-pg img').count()==6,'vignettes des vraies pages')
    pg.evaluate("document.getElementById('bo-grid').scrollTop=0")
    # Croissant avant Brioche (flèche), Tradition retirée (sous-recette), page blanche après la couverture
    def act(lab,label,txt):
      # le bouton « ⋯ » de la page, au survol sur ordinateur
      i=pg.evaluate("BO.lay.findIndex(e=>boLabel(e)===%r)"%lab); pg.locator('#bo-grid .po-pg').nth(i).hover(); pg.locator('#bo-grid .bo-more').nth(i).click(); pg.wait_for_timeout(150); pg.click('#bopg-b .bks-o:has-text("%s")'%txt); pg.wait_for_timeout(150)
    act('Croissant','Avancer « Croissant »','Avancer')
    act('Tradition','Retirer « Tradition »','Retirer')
    (pg.locator('#bo-grid .po-gap').nth(1).hover(), pg.locator('#bo-grid .po-gap').nth(1).locator('.po-plus').click(), pg.wait_for_timeout(150), pg.click('#po-menu button:has-text("Page blanche")')) if tag=='bureau' else act('Sommaire','','Page blanche avant'); pg.wait_for_timeout(150)
    # PDF externe à la fin + pivoter la page Pain au maïs
    with pg.expect_file_chooser() as fc: pg.evaluate("boInsertPdf()")
    fc.value.set_files('/home/claude/t/po/annexe.pdf'); pg.wait_for_timeout(2500)
    act('Pain au maïs','Pivoter « Pain au maïs » à droite','Pivoter à droite')
    labs=pg.evaluate("[...document.querySelectorAll('#bo-grid .bo-l')].map(e=>e.textContent)")
    ok(labs==['Couverture','Page blanche','Sommaire','Pain au maïs','Croissant','Brioche','annexe.pdf · p. 1','annexe.pdf · p. 2'],'nouvel ordre : '+str(labs))
    # glisser-déposer (bureau) : Brioche avant Pain au maïs, puis annuler
    if tag=='bureau':
      pg.evaluate("(()=>{ boMoveTo([BO.lay[5].key],1,0); })()"); pg.wait_for_timeout(150)
      ok(pg.evaluate("boLabel(BO.lay[3])")=='Brioche','glisser-déposer')
      pg.keyboard.press('Control+z'); pg.wait_for_timeout(150)
      ok(pg.evaluate("boLabel(BO.lay[3])")=='Pain au maïs','Ctrl+Z')
    # créer le livre
    pg.evaluate('BK_CHK_OK=true')   # contrôle avant PDF passé
    with pg.expect_download(timeout=60000) as dl: pg.click('#bo-foot .btn-gold')
    path='/home/claude/t/bkorg_%s.pdf'%tag; dl.value.save_as(path)
    inf=info(path); txt=[t for t,_ in inf]
    ok(len(inf)==8,'livre : 8 pages ('+str(len(inf))+')')
    ok('Mon livre' in txt[0] and txt[1]=='' and 'Sommaire' in txt[2],'couverture, page blanche, sommaire')
    ok('Pain au maïs' in txt[3] and inf[3][1]==90,'Pain au maïs pivotée')
    ok('Croissant' in txt[4] and 'Brioche' in txt[5],'Croissant avant Brioche')
    ok('ANNEXE A' in txt[6] or len(txt[6])==0,'page de l’annexe insérée (image)')
    toc=txt[2]
    ok(re.search(r'Pain au maïs\s*4',toc) and re.search(r'Croissant\s*5',toc) and re.search(r'Brioche\s*6',toc),'sommaire : bons numéros (4, 5, 6) → '+toc[:120])
    ok(not any(t.startswith('Tradition') for t in txt),'Tradition (sous-recette) retirée : aucune fiche Tradition')
    # le plan est gardé : rouvrir montre le même ordre
    pg.wait_for_timeout(500)
    ok(pg.evaluate("JSON.stringify(bkGet().layout.map(e=>e.k))")=='["cover","blank","toc","rec","rec","rec","ext","ext"]','plan enregistré dans le livre')
    pg.evaluate("bkOrgOpen()"); pg.wait_for_selector('#m-bkorg.show',timeout=30000); pg.wait_for_timeout(2500)
    labs=pg.evaluate("[...document.querySelectorAll('#bo-grid .bo-l')].map(e=>e.textContent)")
    ok(labs[3:6]==['Pain au maïs','Croissant','Brioche'],'réouverture : ordre conservé')
    pg.screenshot(path='/home/claude/t/bkorg_%s.png'%tag)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'pas de débordement')
    pg.evaluate("BO.hist=[]; boClose()")
    # recette ajoutée ensuite : arrive à sa place (dans l'ordre du livre), sans défaire l'ordre organisé
    before=pg.evaluate("bkWith(bkGet(),()=>bkLayout(bkGet(),bkExpand(bkGet(),bkSorted(bkGet()))).map(e=>e.k==='rec'?e.id:e.k))")
    pg.evaluate("bkAdd([{id:'tra',m:2}])"); 
    after=pg.evaluate("bkWith(bkGet(),()=>bkLayout(bkGet(),bkExpand(bkGet(),bkSorted(bkGet()))).map(e=>e.k==='rec'?e.id:e.k))")
    ok('tra' in after and [x for x in after if x!='tra']==before,'nouvelle recette ajoutée au plan, l’ordre organisé est gardé')
    ok(not errs,'aucune erreur JS '+str(errs[:2]))
    ctx.close()
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
