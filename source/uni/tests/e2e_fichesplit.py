import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import openpyxl, docx, subprocess
T='/home/claude/t/fs/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=60000) as d: pg.evaluate(js)
    p=T+name; d.value.save_as(p); return p
def pdftext(path):
    return subprocess.run(['pdftotext','-layout',path,'-'],capture_output=True,text=True).stdout.split('\f')
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','fs%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='fs1@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag)
        pg.evaluate("""(()=>{ var pc=recipes.find(r=>r.id==='r2'); pc.notes='Détrempe, tourage 3 tours simples.'; pc.notesHtml='';
          recipes.push({id:'rb',name:'Beurre noisette',cat:'Bases',notes:'Cuire le beurre jusqu’à couleur noisette.',items:[{id:'b1',type:'ingredient',refId:'i3',qty:100,unit:'g'}],createdAt:now()});
          recipes.push({id:'r3',name:'Croissant',cat:'Viennoiseries',notes:'Façonner, pousser 2 h, cuire 180°C.',items:[{id:'y1',type:'recipe',refId:'r2',qty:0.5,unit:'u'},{id:'y2',type:'ingredient',refId:'i3',qty:50,unit:'g'},{id:'y3',type:'recipe',refId:'rb',qty:2,unit:'u'}],createdAt:now()});
          persist(); })()""")
        # ── visualiser ──
        pg.evaluate("ficheFromCard('r3')"); pg.wait_for_timeout(400)
        ok(pg.locator('#fiche-body .bx').count()==3,'aperçu : la recette + 2 sous-recettes, chacune dans son cadre')
        tx=pg.inner_text('#fiche-body')
        ok('fiche plus bas' in tx and 'Sous-recette pour « Croissant »' in tx,'aperçu : renvoi « fiche plus bas » + « Sous-recette pour « Croissant » »')
        main=pg.inner_text('#fiche-body .bx >> nth=0')
        ok('Détrempe' not in main and 'Façonner' in main,'la fiche de la recette n’a que son propre procédé')
        ok('Détrempe' in pg.inner_text('#fiche-body .bx >> nth=1'),'la sous-recette a son procédé')
        if mob: pg.screenshot(path=OUT+'fichesplit_390.png')
        pg.evaluate("closeMod('m-fiche')")
        # ── PDF ──
        f=dl(pg,"ficheDownload()",'rec_%s.pdf'%tag) if False else None
        pg.evaluate("FICHE_CUR=ficheSplit(recipes.find(r=>r.id==='r3'))")
        f=dl(pg,"ficheDownload()",'rec_%s.pdf'%tag); pages=[x for x in pdftext(f) if x.strip()]
        ok(len(pages)==3,'PDF : 3 pages (recette + 2 sous-recettes) : %d'%len(pages))
        ok('voir p. 2' in pages[0] and 'voir p. 3' in pages[0],'PDF : « voir p. 2 / p. 3 » dans la recette')
        ok('Pâte Croissant' in pages[1] and 'Sous-recette pour' in pages[1] and 'Détrempe' in pages[1],'PDF : page de la Pâte Croissant avec son procédé')
        ok('Détrempe' not in pages[0],'PDF : la recette ne répète pas le procédé de la sous-recette')
        # quantités de la sous-recette = celles utilisées (0,5 fois la pâte)
        w=pg.evaluate("fQtyNice(recWeight('r2')*0.5)"); ok(w.replace('\u202f',' ') in pages[1].replace('\u202f',' '),'PDF : la sous-recette pour la quantité utilisée ('+w+')')
        # ── depuis l'éditeur (modif non enregistrée) ──
        pg.evaluate("openEditRec('r3')"); pg.wait_for_timeout(500); pg.fill('#r-name','Croissant modifié')
        pg.evaluate("ficheFromEditor('show')"); pg.wait_for_timeout(300)
        ok(pg.locator('#fiche-body .bx').count()==3 and 'Croissant modifié' in pg.inner_text('#fiche-body .bx >> nth=0'),'éditeur → fiche : recette modifiée + sous-recettes à part')
        pg.evaluate("closeMod('m-fiche')")
        f=dl(pg,"ficheFromEditor('pdf')",'ed_%s.pdf'%tag); ok(len([x for x in pdftext(f) if x.strip()])==3,'éditeur → PDF : 3 pages')
        pg.evaluate("goPage('recettes')"); pg.wait_for_timeout(300)
        if pg.is_visible('#m-confirm'): pg.evaluate("closeMod('m-confirm')")
        # ── Word / Excel ──
        f=dl(pg,"exRec(recipes.find(r=>r.id==='r3'),'docx')",'rec_%s.docx'%tag); d=docx.Document(f)
        heads=[x.text for x in d.paragraphs if x.style.name.startswith('Heading 1') or x.style.name=='heading 1']
        ok(len(heads)==3 and heads[0]=='Croissant' and 'Pâte Croissant' in heads,'Word : 3 fiches (titres) '+str(heads))
        f=dl(pg,"exRec(recipes.find(r=>r.id==='r3'),'xlsx')",'rec_%s.xlsx'%tag); wb=openpyxl.load_workbook(f)
        ok(wb.sheetnames==['Croissant','Pâte Croissant','Beurre noisette'],'Excel : une feuille par fiche '+str(wb.sheetnames))
        # recette sans sous-recette : inchangée
        pg.evaluate("ficheFromCard('r1')"); pg.wait_for_timeout(300); ok(pg.locator('#fiche-body .bx').count()==1,'recette sans sous-recette : une seule fiche'); pg.evaluate("closeMod('m-fiche')")
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
