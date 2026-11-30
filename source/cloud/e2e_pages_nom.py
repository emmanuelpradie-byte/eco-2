# Pages des livres jointes par NOM de recette (fichier « Pages_Stage_Tours_et_Cours_empois.json »)
import json, sys, time
sys.path.insert(0,'/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud')
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_multidev.py').read().split('def live()')[0])
FILE=sys.argv[1] if len(sys.argv)>1 else '/home/claude/pages/Pages_Stage_Tours_et_Cours_empois.json'
SEED="""(()=>{ function R(id,name,tags,items){ recipes.push({id:id,name:name,cat:'Boulangerie',tags:tags,items:items||[],notes:'',createdAt:now(),updatedAt:now()}); }
  R('t1','Tradition sur levain liquide',['Stage Tours']);
  R('t2','Tradition sur levain liquide – pointage retardé',['Cours empois']);
  R('s1','Détrempe noire – Bun feuilleté à l’effiloché de porc',[]);
  R('b1','Bun feuilleté à l’effiloché de porc',['Stage Tours'],[{type:'recipe',refId:'s1',qty:1,unit:'x'}]);
  R('f1','Feuilletés Cabecou',['Stage Tours']);
  R('m1','Mayonnaise',[]);
  R('m2','Mayonnaise',['Stage Tours']);
  R('h1','Houmous',['Cours empois']);
  R('x1','Recette inconnue du livre',['Stage Tours']);
  persist(); })()"""
def imp(pg,path):
    pg.evaluate("goPage('backup')"); pg.wait_for_timeout(300)
    pg.evaluate("(()=>{var f=document.getElementById('bk-file'); f.onchange=function(){ importBackupFile(f,'merge'); };})()")
    pg.set_input_files('#bk-file',path)
def att(pg,rid): return pg.evaluate("(recipes.find(r=>r.id==='%s').attachments||[]).map(a=>a.name)"%rid)
with sync_playwright() as p:
    b=p.chromium.launch()
    A=newpage(b); A.goto(APP); A.wait_for_timeout(1200)
    gate_server(A); signup(A,'Ben','ben@test.fr')
    if 'sont-elles' in A.inner_text('#gate').lower(): A.click("text=Oui, ce sont les miennes")
    ok(wait_sync(A),'connecté')
    A.evaluate(SEED); ok(sync(A),'recettes envoyées')
    n0=A.evaluate("recipes.length"); imp(A,FILE)
    for _ in range(30):
        A.wait_for_timeout(500)
        if A.evaluate("recipes.filter(r=>r.attachments).length")>=6: break
    A.wait_for_timeout(1500)
    ok(A.evaluate("recipes.length")==n0,'aucune recette ajoutée')
    ok(att(A,'t1')==['Stage national Tours – p. 6.pdf'],'Tradition (Stage Tours) → p. 6 du Stage : '+str(att(A,'t1')))
    ok(att(A,'t2')==['Cours empois d’amidon – p. 4.pdf'],'Tradition homonyme (Cours empois) → p. 4 du cours : '+str(att(A,'t2')))
    ok(att(A,'b1')==['Stage national Tours – p. 13.pdf'],'Bun → p. 13')
    ok(att(A,'s1')==['Stage national Tours – p. 13.pdf'],'sous-recette sans tag du Bun → p. 13')
    ok(att(A,'f1')==['Stage national Tours – p. 12.pdf'],'ancien nom « Cabecou » → p. 12')
    ok(att(A,'m2')==['Stage national Tours – p. 21.pdf'] and att(A,'m1')==[],'Mayonnaise du livre jointe, Mayonnaise perso intacte')
    ok(att(A,'h1')==['Cours empois d’amidon – p. 15.pdf'],'Houmous → p. 15')
    ok(att(A,'x1')==[],'recette inconnue : rien')
    t=A.inner_text('#toast'); ok('jointe' in t and '1 recette du livre sans page' in t,'message : '+t)
    ok(wait_sync(A,60000),'pages envoyées en ligne')
    ok(int(db("select count(*) from attachments"))>=6,'documents en ligne : '+db("select count(*) from attachments"))
    imp(A,FILE); A.wait_for_timeout(3500)
    ok(len(att(A,'t1'))==1,'ré-import : pas de doublon')
    T=newpage(b,True); T.goto(APP); T.wait_for_timeout(1200); gate_server(T); gate_auth(T,'login','ben@test.fr')
    if 'sont-elles' in T.inner_text('#gate').lower(): T.click("text=Non")
    ok(wait_sync(T,20000),'téléphone connecté')
    ok(att(T,'b1')==['Stage national Tours – p. 13.pdf'],'téléphone : page visible')
    T.evaluate("attOpen(recipes.find(r=>r.id==='b1').attachments[0])"); T.wait_for_timeout(3000)
    ok('Télécharger' in T.inner_text('#m-att'),'téléphone : le PDF s’ouvre depuis le serveur')
    T.screenshot(path='/home/claude/pages/apercu_tel.png')
    ok(T.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'téléphone : pas de débordement')
    ok(not A.errs and not T.errs,'pas d’erreur JS '+str((A.errs+T.errs)[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
