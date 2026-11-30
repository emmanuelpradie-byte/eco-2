# Organiser les pages d'un PDF joint à une recette (comme PDFCraft)
import sys, base64, io, re
from playwright.sync_api import sync_playwright
import pypdf
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
D='/home/claude/t/po/'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
def pages_of(b):
    r=pypdf.PdfReader(io.BytesIO(b)); return [((p.extract_text() or '').strip() or 'BLANCHE')+'@'+str(p.get('/Rotate',0) or 0) for p in r.pages]
PDF='data:application/pdf;base64,'+base64.b64encode(open(D+'quatre.pdf','rb').read()).decode()
with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H,tag in [(1280,860,'bureau'),(390,844,'390px')]:
    print('=====',tag)
    ctx=b.new_context(viewport={'width':W,'height':H},accept_downloads=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept(d.default_value or '1'))
    pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1300)
    pg.evaluate("""d=>{ attPut('pdfA',d); recipes.push({id:'rx',name:'Brioche test',cat:'Viennoiserie',items:[],attachments:[{id:'pdfA',name:'Fiche brioche.pdf',mime:'application/pdf',size:2867}],createdAt:now(),updatedAt:now()}); persist(); }""",PDF)
    pg.evaluate("attOpen(recipes.find(r=>r.id==='rx').attachments[0])"); pg.wait_for_timeout(1500)
    ok(pg.locator('#att-foot .po-open').count()==1,'lecteur : bouton « Organiser les pages »')
    pg.click('#att-foot .po-open'); pg.wait_for_selector('#m-pdforg.show',timeout=20000); pg.wait_for_timeout(2500)
    ok(pg.locator('#po-grid .po-pg').count()==4,'4 pages affichées')
    ok(pg.locator('#po-grid .po-pg img').count()==4,'vignettes rendues')
    ok(pg.evaluate("(()=>{var m=document.querySelector('#m-pdforg .modal').getBoundingClientRect();var e=document.elementFromPoint(m.left+m.width/2,m.top+20);return !!(e&&e.closest('#m-pdforg'));})()"),'organiseur au premier plan')
    # sélection « 2 » + pivoter à droite
    pg.fill('#po-seltxt','2'); pg.dispatch_event('#po-seltxt','change'); pg.wait_for_timeout(200)
    ok(pg.locator('#po-grid .po-pg.on').count()==1,'sélection par « 2 »')
    pg.click('#po-side .po-icons button[aria-label="Pivoter à droite"]'); pg.wait_for_timeout(200)
    # supprimer la page 4 (bouton de la vignette)
    pg.click('#po-grid .po-pg >> nth=3 >> button[aria-label="Supprimer la page 4"]'); pg.wait_for_timeout(200)
    ok(pg.locator('#po-grid .po-pg').count()==3,'page 4 supprimée')
    # page 3 avancée deux fois → en tête
    pg.click('button[aria-label="Avancer la page 3"]'); pg.wait_for_timeout(150); pg.click('button[aria-label="Avancer la page 2"]'); pg.wait_for_timeout(150)
    # page blanche à la fin (+ final)
    pg.locator('#po-grid .po-gap').last.locator('.po-plus').click(); pg.wait_for_timeout(150); pg.click('#po-menu button:has-text("Page blanche")'); pg.wait_for_timeout(200)
    # insérer un autre PDF à la fin
    with pg.expect_file_chooser() as fc: pg.evaluate("poInsertPdf()")
    fc.value.set_files(D+'annexe.pdf'); pg.wait_for_timeout(2500)
    ok(pg.locator('#po-grid .po-pg').count()==6,'annexe (2 pages) insérée')
    # dupliquer puis annuler
    pg.fill('#po-seltxt','1'); pg.dispatch_event('#po-seltxt','change'); pg.click('#po-side .po-icons button[aria-label="Dupliquer les pages sélectionnées"]'); pg.wait_for_timeout(200)
    ok(pg.locator('#po-grid .po-pg').count()==7,'page dupliquée'); pg.keyboard.press('Control+z'); pg.wait_for_timeout(200)
    ok(pg.locator('#po-grid .po-pg').count()==6,'Ctrl+Z : annulé')
    # glisser-déposer (bureau) : annexe B avant la page 1
    if tag=='bureau':
      pg.evaluate("(()=>{ PO_DRAG=[4]; poDrop({preventDefault:function(){}},0); })()"); pg.wait_for_timeout(200)
      ok(pg.evaluate("PO.pages[0].s===1&&PO.pages[0].p===1"),'glisser-déposer : annexe B en tête')
      pg.keyboard.press('Control+z'); pg.wait_for_timeout(200)
    # extraire la sélection (page 1)
    with pg.expect_download() as dl: pg.evaluate("poExtract()")
    ex=open(dl.value.path(),'rb').read(); ok(pages_of(ex)==['PAGE 3@0'],'extraction de la page 1 : '+str(pages_of(ex)))
    pg.wait_for_timeout(600)
    # télécharger le tout avec numérotation
    pg.evaluate("poNumber()"); pg.wait_for_timeout(100)
    with pg.expect_download() as dl: pg.evaluate("poDownload()")
    full=open(dl.value.path(),'rb').read(); fp=pages_of(full)
    ok(len(fp)==6 and '1 / 6' in fp[0] and '6 / 6' in fp[5],'téléchargement numéroté (1 / 6 … 6 / 6)')
    pg.evaluate("poNumber()"); pg.wait_for_timeout(600)
    # enregistrer : remplace le document de la recette
    pg.click('#po-save'); pg.wait_for_timeout(2500)
    a=pg.evaluate("recipes.find(r=>r.id==='rx').attachments[0]")
    ok(a['id']!='pdfA' and a['name']=='Fiche brioche.pdf','recette : nouveau document, même nom')
    data=pg.evaluate("attLocal(recipes.find(r=>r.id==='rx').attachments[0].id)")
    got=pages_of(base64.b64decode(data.split(',')[1]))
    ok(got==['PAGE 3@0','PAGE 1@0','PAGE 2@90','ANNEXE A@0','ANNEXE B@0','BLANCHE@0'],'PDF enregistré : ordre, rotation, annexe insérée après la sélection, page blanche → '+str(got))
    ok(pg.evaluate("attLocal('pdfA')") is None,'ancien document supprimé')
    ok(pg.is_visible('#m-att') and not pg.is_visible('#m-pdforg'),'le nouveau PDF s’ouvre dans le lecteur')
    # document d'un autre (non modifiable chez moi) : pas d'enregistrement, téléchargement possible
    pg.evaluate("attClose()"); pg.wait_for_timeout(300)
    pg.evaluate("""d=>{ attPut('pdfX',d); }""",PDF)
    pg.evaluate("poOpen({id:'pdfX',name:'Autre.pdf',mime:'application/pdf',size:2867})"); pg.wait_for_selector('#m-pdforg.show'); pg.wait_for_timeout(1500)
    ok(pg.locator('#po-save').count()==0 and pg.locator('#po-foot button:has-text("Télécharger")').count()==1,'document non rattaché : « Télécharger » seulement')
    pg.screenshot(path='/home/claude/t/po_%s.png'%tag)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'pas de débordement')
    pg.evaluate("PO.hist=[]; poClose()")
    ok(not errs,'aucune erreur JS '+str(errs[:2]))
    ctx.close()
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
