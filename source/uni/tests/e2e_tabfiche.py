# tableaux de recette identiques (appli, PDF, Word, Excel), sans nom ni poids en haut ; index en tableau partout
import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import openpyxl, docx, subprocess, zipfile, re
T='/home/claude/t/tf/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=60000) as d: pg.evaluate(js)
    p=T+name; d.value.save_as(p); return p
def pdftext(path): return subprocess.run(['pdftotext','-layout',path,'-'],capture_output=True,text=True).stdout.split('\f')
def topdf(path): subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',T,path],capture_output=True); return path.rsplit('.',1)[0]+'.pdf'
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','tf%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='tf1@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag); pg.evaluate("setThemeAccent('ocean')")
        pg.evaluate("""(()=>{ var L=[['e1','Farine de sarrasin',2.5],['e2','Eau',0],['e3','Sel fin',0.6],['e4','Basilic frais',18],['e5','Huile olive',9],['e6','Pignons de pin',42]];
          L.forEach(x=>ingredients.push({id:x[0],name:x[1],cat:'Test',price:x[2],unit:'kg'}));
          var P='Source : Cours empois d’amidon (version corrigée, octobre 2026)\\nRéalisation de l’empois\\nFaire chauffer dans une casserole l’eau pour l’empois. À part, dans un batteur, mélanger la farine et le sel. Une fois l’eau à ébullition, la verser sur le mélange puis mélanger à la feuille énergiquement pendant 3 minutes. Filmer et réserver au froid à 4 °C.';
          recipes.push({id:'em',name:'Copie — Empois de sarrasin',cat:'Test',notes:P,items:[{id:'1',type:'ingredient',refId:'e1',qty:3.9,unit:'kg'},{id:'2',type:'ingredient',refId:'e2',qty:4.8,unit:'kg'},{id:'3',type:'ingredient',refId:'e3',qty:50,unit:'g'}],createdAt:now()});
          recipes.push({id:'pe',name:'Pesto',cat:'Test',notes:'Mixer.',items:[{id:'1',type:'ingredient',refId:'e4',qty:200,unit:'g'},{id:'2',type:'ingredient',refId:'e5',qty:1.25,unit:'kg'},{id:'3',type:'ingredient',refId:'e6',qty:80,unit:'g'},{id:'4',type:'ingredient',refId:'e3',qty:0,unit:'g'}],createdAt:now()});
          recipes.push({id:'pa',name:'Pain sarrasin au pesto',cat:'Test',notes:Array(30).fill('Pétrir en première vitesse pendant dix minutes puis en deuxième vitesse, laisser pointer et façonner sans serrer les pâtons avant la cuisson.').join(' '),items:[{id:'1',type:'ingredient',refId:'e2',qty:1.5,unit:'kg'},{id:'2',type:'recipe',refId:'em',qty:0.5,unit:'u'},{id:'3',type:'recipe',refId:'pe',qty:1,unit:'u'}],createdAt:now()});
          persist(); LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})(); var b=bkNew('Stage',false); b.fiche='atelier'; b.items=[{id:'em',m:1},{id:'pa',m:1}]; b.index={ing:true,alg:true}; bkSave(b); BK_CHK_OK=true; })()""")
        bid=pg.evaluate("bkAll()[0].id"); E="recipes.find(r=>r.id==='%s')"
        # appli
        pg.evaluate("ficheFromCard('em')"); pg.wait_for_timeout(300); tb=pg.inner_text('#fiche-body .bx-tb')
        ok('empois' not in tb.lower() and tb.count('8,75')==1 and 'TOTAL' in tb,'appli : ni nom ni poids en haut du tableau, total en bas'); pg.screenshot(path=OUT+'tf_fiche_%s.png'%tag); pg.evaluate("closeMod('m-fiche')")
        # recette seule
        pt=pdftext(dl(pg,"exRec(%s,'pdf')"%(E%'em'),'pr_%s.pdf'%tag))[0]; ok(pt.count('Empois de sarrasin')==1 and 'COPIE' not in pt and pt.count('8,75')==2,'PDF : idem (poids dans le sous-titre et le total)')
        f=dl(pg,"exRec(%s,'docx')"%(E%'pa'),'r_%s.docx'%tag); d=docx.Document(f); rows=[[c.text for c in r.cells] for r in d.tables[0].rows]
        ok(rows[0][0]=='Ingrédients' and rows[1][0]=='Eau' and rows[-1][0]=='TOTAL' and 'voir sa fiche' in rows[2][2],'Word : tableau comme le PDF '+str(rows[2]))
        z=zipfile.ZipFile(f); ok('word/fonts/font1.odttf' in z.namelist() and 'embedTrueTypeFonts' in z.read('word/settings.xml').decode(),'Word : police du PDF incluse')
        f=dl(pg,"exRec(%s,'xlsx')"%(E%'em'),'r_%s.xlsx'%tag); ws=openpyxl.load_workbook(f).active; v=[[c.value for c in r[:4]] for r in ws.iter_rows()]
        ok(v[4][0]=='Farine de sarrasin' and v[4][1]==3.9 and ws['B5'].number_format=='#,##0.0" kg"' and v[6][1]==50 and ws['B7'].number_format=='#,##0" g"','Excel : quantités en nombres, affichées comme le PDF')
        ok(sum('empois de sarrasin' in str(r[0]).lower() for r in v)==1,'Excel : nom une seule fois')
        i=[k for k,r in enumerate(v) if str(r[0]).startswith('Faire chauffer')][0]+1; ok('A%d:E%d'%(i,i) in [str(m) for m in ws.merged_cells.ranges] and ws['A%d'%i].alignment.wrap_text and ws.row_dimensions[i].height>=45,'Excel : procédé à la ligne sur la largeur du tableau (haut. %s)'%ws.row_dimensions[i].height)
        ok(len([x for x in pdftext(topdf(f)) if x.strip()])==1 and ws.page_setup.fitToHeight==1,'Excel : la fiche tient sur une page')
        # livre atelier + index
        pg.evaluate("bkOpen('%s')"%bid); pg.wait_for_timeout(300); pg.evaluate("bkTab('prev')"); pg.wait_for_timeout(400); ix=pg.locator('.bkv-idx'); ok(ix.locator('table').count()==2 and 'Recettes' in ix.inner_text(),'aperçu du livre : index en tableaux')
        ix.scroll_into_view_if_needed(); ix.screenshot(path=OUT+'tf_ix_%s.png'%tag)
        pp=[x for x in pdftext(dl(pg,"exBook('%s','pdf')"%bid,'pb_%s.pdf'%tag)) if 'INGRÉDIENTS' in x]; line=[l for l in pp[0].split('\n') if l.strip().startswith('Sel fin')][0]
        ok(len(pp)==1 and re.search(r'Ingrédients\s+Recettes',pp[0]) and 'Copie — Empois de sarrasin, Pain sarrasin au pesto, Pesto' in line,'PDF : index « Ingrédients | Recettes » avec les noms : '+line.strip())
        f=dl(pg,"exBook('%s','docx')"%bid,'b_%s.docx'%tag); d=docx.Document(f); t=[t for t in d.tables if t.rows[0].cells[1].text=='Recettes']; ok([x.rows[0].cells[0].text for x in t]==['Ingrédients','Allergènes'],'Word : index avec le même en-tête'); wi=[r.cells[1].text for r in t[0].rows]; ok(any('dont 8,75 kg pour la recette' in x.text for x in d.paragraphs),'Word : détail « dont … » comme le PDF')
        f=dl(pg,"exBook('%s','xlsx')"%bid,'b_%s.xlsx'%tag); wb=openpyxl.load_workbook(f); xi=[r[1].value for r in wb['Index'].iter_rows() if r[1].value]; ok(xi[:len(wi)]==wi,'Excel et Word : même index')
        n=[x for x in pdftext(topdf(f)) if x.strip()]; ok(len(n)==len(wb.sheetnames)==5,'Excel : une page par feuille, procédé très long compris (%d pages, %d feuilles)'%(len(n),len(wb.sheetnames)))
        ok(all(ws.max_column<=5 for ws in wb.worksheets[1:-1]),'Excel atelier : quantité et % farine, pas de colonnes vides')
        # gros index : plusieurs pages
        if not mob:
            pg.evaluate("(()=>{ for(var i=0;i<90;i++){ ingredients.push({id:'z'+i,name:'Ingrédient au nom assez long pour passer à la ligne '+i,cat:'Test',price:1,unit:'kg'}); recipes[recipes.length-1].items.push({id:'z'+i,type:'ingredient',refId:'z'+i,qty:10,unit:'g'}); } persist(); BK_CHK_OK=true; })()")
            pp=[x for x in pdftext(dl(pg,"exBook('%s','pdf')"%bid,'big.pdf')) if 'Recettes' in x and 'Index' in x]; ok(len(pp)>=3 and all('Recettes' in x for x in pp) and all('Ingrédient au nom' in x for x in pp[:-1]) and '89' in ''.join(pp),'gros index : %d pages, en-tête répété'%len(pp))
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
