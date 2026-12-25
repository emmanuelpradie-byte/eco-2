# réimporter dans l'appli ses propres fiches PDF / Excel : quantités et unités exactes, avec ou sans % boulanger
import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
T='/home/claude/t/ri/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=60000) as d: pg.evaluate(js)
    d.value.save_as(T+name); return T+name
PJ="""async u=>{ var b=Uint8Array.from(atob(u),c=>c.charCodeAt(0)); await loadScript(CDN_PDF); try{pdfjsLib.GlobalWorkerOptions.workerSrc=CDN_PDFW}catch(e){}
  var pdf=await pdfjsLib.getDocument({data:b}).promise, P=[]; for(var i=1;i<=pdf.numPages;i++){ var g=await pdf.getPage(i), tc=await g.getTextContent(); var w=__impT.pdfItemsToWords(tc.items,g.getViewport({scale:1}).height); P.push(w.length?__impT.pageLinesFromWords(w).join('\\n'):''); }
  return __impT.bestLocalDocs({pageTexts:P,text:P.join('\\n')}).map(d=>[d.name,d.parsed.main.map(i=>i.detectedName+'|'+i.quantity+'|'+i.unit),d.parsed.subRecipes.map(s=>[s.name,s.items.map(i=>i.detectedName+'|'+i.quantity+'|'+i.unit)])]); }"""
import base64
def docs(pg,f): return pg.evaluate(PJ,base64.b64encode(open(f,'rb').read()).decode())
def imp(pg,sel,f):
    pg.evaluate("goPage('rec-import')"); pg.set_input_files(sel,f); pg.wait_for_timeout(5000); return docs(pg,f)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=newpage(b,False); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','ri@test.fr'); ok(wait_sync(pg,15000),'connecté')
    pg.evaluate("""(()=>{ [['e1','Farine de sarrasin',2.5],['e2','Eau',0],['e3','Sel fin',0.6],['e4','Beurre 82 %',9],['e5','Farine T65',1]].forEach(x=>ingredients.push({id:x[0],name:x[1],cat:'Test',price:x[2],unit:'kg'}));
      var I=(a)=>a.map((x,i)=>({id:'i'+i,type:x[3]||'ingredient',refId:x[0],qty:x[1],unit:x[2]}));
      recipes.push({id:'em',name:'Empois de sarrasin',cat:'Test',notes:'Faire chauffer 10 min.',items:I([['e1',3.9,'kg'],['e2',4.8,'kg'],['e3',50,'g']]),createdAt:now()});
      recipes.push({id:'br',name:'Pain au beurre',cat:'Test',notes:'Pétrir.',items:I([['e5',1.25,'kg'],['e2',650,'g'],['e4',125.5,'g'],['e3',0,'g'],['em',0.5,'u','recipe']]),createdAt:now()}); persist(); })()""")
    E="recipes.find(r=>r.id==='%s')"
    W=['Farine de sarrasin|3.9|kg','Eau|4.8|kg','Sel fin|50|g']
    for pct in (True,False):
        pg.evaluate("LS.setItem(BP_KEY,'%s')"%('1' if pct else '0')); t='avec %' if pct else 'sans %'
        r=imp(pg,'#ri-f-pdf',dl(pg,"exRec(%s,'pdf')"%(E%'em'),'em%d.pdf'%pct)); ok(len(r)==1 and r[0][1]==W and r[0][0]=='Empois de sarrasin','PDF '+t+' : '+str(r))
        if pct:
            q=pg.evaluate("[...document.querySelectorAll('.re-full .iq')].map(e=>e.value)"); pg.screenshot(path=OUT+'reimport.png'); ok(q==['3.9','4.8','50'] ,'éditeur d’import : bonnes quantités '+str(q))
        r=imp(pg,'#ri-f-pdf',dl(pg,"exRec(%s,'pdf')"%(E%'br'),'br%d.pdf'%pct)); ok(r and r[0][1][:4]==['Farine T65|1.25|kg','Eau|650|g','Beurre 82 %|125.5|g','Sel fin|0|g'] and r[0][1][4].startswith('Empois de sarrasin|4.375|kg') and [x[0] for x in r]==['Pain au beurre','Empois de sarrasin'],'PDF '+t+', « Beurre 82 % » gardé, Q.S. et sous-recette : '+str(r))
    pg.evaluate("recipes.find(r=>r.id==='em').name='Empois de sarrasin torréfié à la bière brune et au miel'; persist()"); r=docs(pg,dl(pg,"exRec(%s,'pdf')"%(E%'em'),'long.pdf')); ok(r[0][0]=='Empois de sarrasin torréfié à la bière brune et au miel','nom sur deux lignes : '+r[0][0])
    pg.evaluate("ingredients.find(x=>x.id==='e1').name='Farine de sarrasin bio écrasée à la meule de pierre du Moulin de la Vallée Label Rouge T130'; persist()"); pg.evaluate("LS.setItem(BP_KEY,'1')"); r=docs(pg,dl(pg,"exRec(%s,'pdf')"%(E%'em'),'longi.pdf')); ok(r[0][1]==['Farine de sarrasin bio écrasée à la meule de pierre du Moulin de la Vallée Label Rouge T130|3.9|kg','Eau|4.8|kg','Sel fin|50|g'],'ingrédient sur plusieurs lignes : '+str(r))
    f=dl(pg,"exRec(%s,'xlsx')"%(E%'em'),'em.xlsx'); pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-xls',f); pg.wait_for_timeout(4000); ok(pg.evaluate("[...document.querySelectorAll('.re-full .iq')].map(e=>e.value)")==['3.9','4.8','50'],'Excel : toujours bon')
    # lignes de documents externes : règle d'avant conservée
    J=lambda txt: pg.evaluate("t=>__impT.bestLocalDocs({pageTexts:[t],text:t}).map(d=>d.parsed.main.map(i=>i.detectedName+'|'+i.quantity+'|'+i.unit))",txt)
    ok(J('Pain\nIngrédients Recette de base en grammes Quantité mise en œuvre\nFarine T65 1000 12,5 kg\nEau 650 8 kg\nTOTAL 1650')==[['Farine T65|1000|g','Eau|650|g']],'tableau en grammes : première colonne, comme avant')
    ok(J('Pain\nIngrédients Quantité\nFarine 0,500\nEau 0,325\nTOTAL 0,825')==[['Farine|0.5|kg','Eau|0.325|kg']],'sans unité, petites valeurs : kg, comme avant')
    ok(J('Croissant\nIngrédients Quantité\nFarine 1 kg\nBeurre 82 % 500 g\nEau 480 g\nSel 20 g')==[['Farine|1|kg','Beurre 82 %|500|g','Eau|480|g','Sel|20|g']],'pourcentage isolé dans un nom')
    ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2])); b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
