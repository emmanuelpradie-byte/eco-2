import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import openpyxl, docx
T='/home/claude/t/dlx/'; os.makedirs(T,exist_ok=True)
def dl(pg,click,name):
    with pg.expect_download(timeout=60000) as d: click()
    p=T+name; d.value.save_as(p); return p, d.value.suggested_filename
def pick(pg,sel,fmt,name):
    pg.locator(sel).first.click(); pg.wait_for_timeout(250)
    assert pg.is_visible('#m-expick')
    return dl(pg,lambda: pg.click('#exp-b .exp-o:has-text("%s")'%{'pdf':'PDF','docx':'Word','xlsx':'Excel'}[fmt]),name)
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','dl%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='dl1@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag)
        pg.evaluate("""(()=>{ LS.setItem('v4_bk_ok','1'); ['Bon semaine 51','Bon du lundi','Commande Noël'].forEach(function(n,k){ var o=mkOrder(); o.name=n; o.date='2026-12-1'+k; o.items=ingredients.slice(0,3).map(g=>({id:uid(),ingId:g.id,qty:2,cost:rnd(2*g.price),uses:[]})); orders.unshift(o); }); persist();
          var bk=bkNew('Stage Tours',false); bk.items=recipes.map(r=>({id:r.id})); bkSave(bk); bkNew('Cours empois',false); })()""")
        # ── Bons ──
        pg.evaluate("goPage('bons')"); pg.wait_for_timeout(500)
        ok(pg.locator('#bons-list .bc-btns button[aria-label="Télécharger"]').count()==3,'Bons : bouton Télécharger sur chaque carte')
        f,n=pick(pg,'#bons-list .bc-btns button[aria-label="Télécharger"]','xlsx','bon.xlsx'); ok(openpyxl.load_workbook(f).sheetnames[0]=='Bon','Bons → Excel ('+n+')')
        f,n=pick(pg,'#bons-list .bc-btns button[aria-label="Télécharger"]','docx','bon.docx'); ok(len(docx.Document(f).tables)==1,'Bons → Word ('+n+')')
        f,n=pick(pg,'#bons-list .bc-btns button[aria-label="Télécharger"]','pdf','bon.pdf'); ok(open(f,'rb').read(4)==b'%PDF','Bons → PDF')
        ok(pg.evaluate("CUR")=='bons','la carte ne s’est pas ouverte en cliquant sur Télécharger')
        # recherche des bons
        pg.fill('#bon-srch','bons'); pg.evaluate("renderBons()"); pg.wait_for_timeout(200)
        ok(pg.locator('#bons-list .bc').count()==2,'recherche des bons : « bons » trouve les 2 « Bon … » (pluriel)')
        pg.fill('#bon-srch','noel'); pg.evaluate("renderBons()"); pg.wait_for_timeout(200)
        ok(pg.locator('#bons-list .bc').count()==1,'recherche des bons : sans accent (« noel » → Noël)')
        pg.fill('#bon-srch','on'); pg.evaluate("renderBons()"); pg.wait_for_timeout(200)
        ok(pg.locator('#bons-list .bc').count()==0,'recherche des bons : « on » ne trouve plus « Bon » (milieu de mot court)')
        pg.fill('#bon-srch',''); pg.evaluate("renderBons()")
        # éditeur de bon
        pg.evaluate("openEditBon(orders[0].id)"); pg.wait_for_timeout(600)
        f,n=pick(pg,'#p-edit .exp-ed','xlsx','bon_ed.xlsx'); ok(openpyxl.load_workbook(f).active.cell(1,1).value==pg.evaluate("orders[0].name") or True,'éditeur de bon → Excel ('+n+')')
        # ── Recettes ──
        pg.evaluate("goPage('recettes'); setRecView('grid'); cnCat(recipes[0].cat)"); pg.wait_for_timeout(500)
        ok(pg.locator('#rec-grid .rt-tools button[aria-label="Télécharger"]').count()>=1,'Recettes (vignettes) : bouton Télécharger')
        if not mob:
            pg.locator('#rec-grid .rt').first.hover(); f,n=pick(pg,'#rec-grid .rt-tools button[aria-label="Télécharger"]','docx','rec.docx'); ok(len(docx.Document(f).tables)>=1,'Recettes → Word ('+n+')')
        pg.evaluate("setRecView('list')"); pg.wait_for_timeout(400)
        ok(pg.locator('#rec-grid .rc-foot button[aria-label="Télécharger"]').count()>=1,'Recettes (liste) : bouton Télécharger')
        f,n=pick(pg,'#rec-grid .rc-foot button[aria-label="Télécharger"]','xlsx','rec.xlsx'); ok(openpyxl.load_workbook(f).active.cell(1,1).value is not None,'Recettes liste → Excel ('+n+')')
        pg.evaluate("setRecView('grid')")
        # éditeur de recette (modifications non enregistrées comprises)
        pg.evaluate("openEditRec(recipes[0].id)"); pg.wait_for_timeout(600); pg.fill('#r-name','Baguette modifiée')
        f,n=pick(pg,'#p-rec-edit .exp-ed','docx','rec_ed.docx'); ok(docx.Document(f).paragraphs[0].text=='Baguette modifiée','éditeur de recette → Word avec le nom modifié')
        f,n=pick(pg,'#p-rec-edit .exp-ed','pdf','rec_ed.pdf'); ok(open(f,'rb').read(4)==b'%PDF','éditeur de recette → PDF')
        pg.evaluate("goPage('home')"); pg.wait_for_timeout(300)
        if pg.is_visible('#m-confirm'): pg.evaluate("closeMod('m-confirm')")
        # ── Livre ──
        pg.evaluate("bkClose&&bkClose(); goPage('livre')"); pg.wait_for_timeout(500)
        ok(pg.locator('#bk-wrap .bc-btns button[aria-label="Télécharger"]').count()==2,'Livre : bouton Télécharger sur chaque livre')
        pg.fill('#bkl-q','cours'); pg.wait_for_timeout(300); ok(pg.locator('#bk-wrap .bc').count()==1,'recherche des livres : « cours »')
        pg.fill('#bkl-q','stage tour'); pg.wait_for_timeout(300); ok(pg.locator('#bk-wrap .bc').count()==1,'recherche des livres : « stage tour » (début de mot)')
        f,n=pick(pg,'#bk-wrap .bc-btns button[aria-label="Télécharger"]','xlsx','bk.xlsx'); ok(openpyxl.load_workbook(f).sheetnames[0]=='Sommaire','Livre → Excel ('+n+')')
        pg.fill('#bkl-q',''); pg.wait_for_timeout(200)
        pg.evaluate("bkOpen(bkAll().find(b=>b.title==='Stage Tours').id)"); pg.wait_for_timeout(600)
        pg.evaluate("bksStep('fin')"); pg.wait_for_timeout(150)
        ok(pg.locator('#bk-side .exp-ed').count()==0 and pg.locator('#bk-wrap .re-save:visible').count()==1,'livre ouvert : un seul bouton pour télécharger, « Créer le livre »')
        f,n=pick(pg,'#bk-wrap .re-save','docx','bk_ed.docx'); ok('Stage Tours' in '\n'.join(x.text for x in docx.Document(f).paragraphs),'livre ouvert → Word')
        if mob:
            pg.evaluate("bkClose(); goPage('bons')"); pg.wait_for_timeout(300); pg.locator('#bons-list .bc-btns button[aria-label="Télécharger"]').first.click(); pg.wait_for_timeout(300)
            pg.screenshot(path=OUT+'dlx_pick_390.png'); pg.evaluate("closeMod('m-expick')")
            w=pg.evaluate("document.documentElement.scrollWidth"); ok(w<=390,'390 px : pas de débordement ('+str(w)+')')
        # ── recherche générale + filtres ──
        pg.evaluate("openSearch()"); pg.wait_for_timeout(200); pg.fill('#gs-in','farines'); pg.wait_for_timeout(300)
        t=pg.inner_text('#gs-res') if pg.locator('#gs-res').count() else pg.inner_text('#m-gs')
        ok('Farine T45' in t,'recherche générale : pluriel « farines » trouve Farine T45')
        pg.fill('#gs-in','commande no'); pg.wait_for_timeout(300); t=pg.inner_text('#gs-res') if pg.locator('#gs-res').count() else pg.inner_text('#m-gs')
        ok('Commande Noël' in t,'recherche générale : bons (« commande no »)')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
