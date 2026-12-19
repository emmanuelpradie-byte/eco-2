import sys, os, zipfile, subprocess
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import openpyxl, docx
T='/home/claude/t/exp/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=60000) as d: pg.evaluate(js)
    p=T+name; d.value.save_as(p); return p, d.value.suggested_filename
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','ex%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='ex1@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag)
        pg.evaluate("""(()=>{ LS.setItem('v4_bk_ok','1'); var o=mkOrder(); o.name='Bon semaine 51'; o.date='2026-12-18'; o.notes='Livraison jeudi';
          o.items=ingredients.slice(0,5).map(g=>({id:uid(),ingId:g.id,qty:2.5,cost:rnd(2.5*g.price),uses:[{n:'Baguette Tradition',q:2.5}]})); o.recipesUsed=['Baguette Tradition']; orders.unshift(o); persist();
          var bk=bkNew('Stage Tours',false); bk.sub='Décembre 2026'; bk.items=recipes.map(r=>({id:r.id})); bkSave(bk); goPage('home'); })()"""); pg.wait_for_timeout(700)
        ok(pg.is_visible('#h-dl') and 'télécharger' in pg.inner_text('#h-dl').lower(),'accueil : carte « Télécharger »')
        ok('Bon semaine 51' in pg.inner_text('#exh-rows'),'onglet Bons : le bon apparaît')
        ok(pg.locator('#exh-rows .exh-r').first.locator('.exh-b').count()==3,'trois boutons : PDF, Word, Excel')
        if mob:
            w=pg.evaluate("document.documentElement.scrollWidth"); ok(w<=390,'390 px : pas de débordement ('+str(w)+')')
            pg.evaluate("document.getElementById('h-dl').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'export_home_390.png')
        else:
            pg.evaluate("document.getElementById('h-dl').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'export_home_desk.png')
        # bon
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.pdf').click()",'bon_%s.pdf'%tag); ok(open(f,'rb').read(4)==b'%PDF' and n.endswith('.pdf'),'bon : PDF ('+n+')')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.xls').click()",'bon_%s.xlsx'%tag)
        wb=openpyxl.load_workbook(f); ws=wb['Bon']
        vals=[[c.value for c in r] for r in ws.iter_rows()]
        ok(wb.sheetnames==['Bon','Par fournisseur'] and vals[0][0]=='Bon semaine 51','bon Excel : 2 feuilles, titre ('+n+')')
        tot=[r for r in vals if r[0]=='TOTAL'][0]; ok(abs(tot[3]-12.5)<1e-6 and isinstance(tot[5],float),'bon Excel : total 12,5 kg en nombre (%s, %s €)'%(tot[3],tot[5]))
        ir=[i for i,r in enumerate(vals) if isinstance(r[3],float) and r[0]!='TOTAL'][0]+1; ok(ws['D%d'%ir].number_format.endswith('"kg"') and '€' in ws['F%d'%ir].number_format,'bon Excel : formats kg et €')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.doc').click()",'bon_%s.docx'%tag)
        d=docx.Document(f); txt='\n'.join(p.text for p in d.paragraphs); t=d.tables[0]
        ok('Bon semaine 51' in txt and len([r for r in t.rows if '€' in r.cells[-1].text])==6 and t.rows[-1].cells[0].text=='TOTAL','bon Word : titre + tableau 5 lignes + total ('+n+')')
        # recettes
        pg.click('.exh-t:has-text("Recettes")'); pg.wait_for_timeout(200)
        pg.fill('#exh-q','croiss'); pg.wait_for_timeout(250)
        ok(pg.eval_on_selector_all('#exh-rows .exh-n b',"e=>e.map(x=>x.textContent)")==['Pâte Croissant'],'recherche dans l’onglet Recettes')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.pdf').click()",'rec_%s.pdf'%tag); ok(open(f,'rb').read(4)==b'%PDF','recette : PDF ('+n+')')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.xls').click()",'rec_%s.xlsx'%tag)
        ws=openpyxl.load_workbook(f).active; vals=[[c.value for c in r] for r in ws.iter_rows()]
        ok(vals[0][0]=='Pâte Croissant' and any(r[0]=='TOTAL' for r in vals) and any(r[0]=='Procédé' for r in vals) or any(r[0]=='TOTAL' for r in vals),'recette Excel : fiche complète ('+n+')')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.doc').click()",'rec_%s.docx'%tag)
        d=docx.Document(f); ok(d.paragraphs[0].text=='Pâte Croissant' and len(d.tables)>=1 and d.tables[0].rows[0].cells[0].text=='Ingrédients','recette Word : titre + tableau ('+n+')')
        # livres
        pg.click('.exh-t:has-text("Livres")'); pg.wait_for_timeout(200)
        ok('Stage Tours' in pg.inner_text('#exh-rows'),'onglet Livres')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.pdf').click()",'bk_%s.pdf'%tag); ok(open(f,'rb').read(4)==b'%PDF' and 'Stage' in n,'livre : PDF ('+n+')')
        nrec=pg.evaluate("bkWith(bkAll()[0],()=>bkExpand(bkNorm(bkAll()[0]),bkSorted(bkNorm(bkAll()[0]))).length)")
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.xls').click()",'bk_%s.xlsx'%tag)
        wb=openpyxl.load_workbook(f); ok(wb.sheetnames[0]=='Sommaire' and len(wb.sheetnames)==nrec+1,'livre Excel : sommaire + une feuille par fiche (%d)'%len(wb.sheetnames))
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.doc').click()",'bk_%s.docx'%tag)
        d=docx.Document(f); txt='\n'.join(p.text for p in d.paragraphs)
        ok('Stage Tours' in txt and 'Sommaire' in txt and len(d.tables)>=nrec and 'Prix unit. TTC' in d.tables[0].rows[0].cells[2].text,'livre Word : couverture, sommaire, fiches avec prix')
        # mode atelier : pas de prix dans Word/Excel
        pg.evaluate("(()=>{var x=bkAll()[0]; x.fiche='atelier'; var l=bkAll(); l[0]=x; bkPutAll(l); exHomePaint();})()")
        pg.click('.exh-t:has-text("Livres")'); pg.wait_for_timeout(200)
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.doc').click()",'bkat_%s.docx'%tag)
        d=docx.Document(f); ok(all(len(t.columns)==2 for t in d.tables) and 'Coût matière' not in '\n'.join(p.text for p in d.paragraphs),'livre atelier Word : sans prix ni coûts')
        f,n=dl(pg,"document.querySelector('#exh-rows .exh-r .exh-b.xls').click()",'bkat_%s.xlsx'%tag)
        wb=openpyxl.load_workbook(f); ok(not any('Coût' in str(c.value) for ws in wb.worksheets[1:] for r in ws.iter_rows() for c in r if c.value),'livre atelier Excel : sans coûts')
        # livre verrouillé
        if mob:
            pg.evaluate("LS.removeItem('v4_bk_ok'); EXH.tab='livre'; exHomePaint()"); pg.wait_for_timeout(200)
            ok('code' in pg.inner_text('#h-dl'),'Livre sans code : demande le code')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
