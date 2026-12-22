# Recherche commune Livre / bon, réalisations, bon généré depuis le Livre,
# fusion des sous-recettes par identifiant, lecteur PDF au premier plan.
import sys, json, base64
from playwright.sync_api import sync_playwright
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m):
    R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
PDF='data:application/pdf;base64,'+base64.b64encode(b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF").decode()
SEED="""()=>{
  window.permOk=function(){ return true; }; LS.setItem('v4_bk_ok','1');
  ingredients.length=0; recipes.length=0; orders.length=0;
  function G(id,n,cat,u,p){ ingredients.push({id:id,name:n,cat:cat,unit:u||'kg',price:p||1,allergens:[]}); }
  G('far','Farine T65','Farines'); G('far45','Farine de gruau T45','Farines'); G('lait','Lait entier','Crèmerie','L',1); G('suc','Sucre semoule','Sucres');
  G('oeuf','Œufs entiers','Œufs'); G('beu','Beurre doux','Crèmerie',null,8); G('sel','Sel fin','Épices'); G('cr','Crème liquide 35%','Crèmerie','L',4);
  function R(id,n,items,cat){ recipes.push({id:id,name:n,cat:cat||'Viennoiserie',items:items,notes:'',createdAt:now(),updatedAt:now()}); }
  function I(r,q,u){ return {type:'ingredient',refId:r,qty:q,unit:u||'kg'}; } function S(r,q){ return {type:'recipe',refId:r,qty:q,unit:'x'}; }
  R('cp','Crème pâtissière',[I('lait',0.6,'kg'),I('suc',0.15),I('oeuf',0.25)],'Crèmes');                  // 1 kg
  R('cp2','Crème pâtissière',[I('cr',0.5,'kg'),I('suc',0.5)],'Crèmes');                                    // homonyme, autre préparation
  R('nap','Nappage crème',[S('cp',0.2),I('beu',0.1)],'Crèmes');                                           // sous-sous-recette
  R('A','Tarte A',[I('far',1),S('cp',0.5)]);
  R('B','Tarte B',[I('far',2),S('cp',0.3),S('nap',1)]);
  R('C','Tarte C',[I('far',1),S('cp2',1)]);
  R('bri','Brioche',[I('far',1),I('beu',0.5),I('oeuf',0.3)]);
  R('cro','Croissants',[I('far',2),I('beu',0.6)]);
  R('pal','Pain au lait',[I('far',1),I('lait',0.5,'kg')]);
  persist(); }"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H,tag in [(1280,860,'bureau'),(390,844,'390px')]:
    print('=====',tag)
    pg=b.new_page(viewport={'width':W,'height':H}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1300); pg.evaluate(SEED)
    # ── 1. recherche identique ──
    pg.evaluate("openNewBon()"); pg.wait_for_timeout(200)
    for q in ['far','farines','creme pat','beurre','oeufs','creme','t45 gruau','sucres']:
      pg.evaluate("openMod('m-ing')"); pg.fill('#ing-s',q); pg.evaluate("filterIng()")
      bon=pg.evaluate("[...document.querySelectorAll('#ing-list .pi2 .pi2-n')].map(e=>e.textContent)")
      liv=pg.evaluate("q=>ecoFindIngs(q).map(g=>g.name)",q)
      ok(bon==liv,'ingrédients « %s » : bon %s = livre %s'%(q,bon,liv))
      pg.evaluate("closeMod('m-ing')")
      pg.evaluate("openMod('m-rec')"); pg.fill('#rec-mod-s',q); pg.evaluate("buildRecList()")
      bonr=pg.evaluate("[...document.querySelectorAll('#rec-list-m .rc-name')].map(e=>e.textContent)")
      livr=pg.evaluate("q=>ecoFindRecs(q).map(r=>r.name)",q)
      ok(bonr==livr,'recettes « %s » : bon %s = livre %s'%(q,bonr,livr))
      pg.evaluate("closeMod('m-rec')")
    # page Recettes (choix des recettes pour le livre et pour le bon) : même moteur
    pg.evaluate("goPage('recettes')"); pg.fill('#rec-srch','creme pat'); pg.evaluate("renderRec()")
    ok(pg.evaluate("recFiltered(true).map(r=>r.id).sort().join()")==pg.evaluate("ecoFindRecs('creme pat').map(r=>r.id).sort().join()"),'page Recettes : même résultat')
    pg.fill('#rec-srch',''); pg.evaluate("renderRec()")
    # suggestions du livre (DOM)
    pg.evaluate("bkNew('Test',true); bkAdd([{id:'A',m:1}]); goPage('livre'); bkOpen(BK.cur); BK.open['A']=true; renderLivre(true)"); pg.wait_for_timeout(200)
    pg.evaluate("bkiSug('A','creme')")
    sug=pg.evaluate("[...document.querySelectorAll('#bki-sug-A button span')].map(e=>e.textContent)")
    exp=pg.evaluate("ecoFindIngs('creme',8).map(g=>g.name).concat(ecoFindRecs('creme',5,'A').map(r=>r.name))")
    ok(sug==exp,'livre : suggestions = moteur commun '+str(sug))
    # livre : « Catalogue » ouvre la même fenêtre que le bon
    pg.click('#bki-A .eco-cat'); pg.wait_for_timeout(200)
    ok(pg.is_visible('#m-ing') and pg.is_visible('#bing-filters') ,'livre : fenêtre catalogue du bon (avec filtres)')
    pg.fill('#ing-s','sel'); pg.evaluate("filterIng()"); pg.click('#ing-list .pi2'); pg.fill('#ing-q','12'); pg.evaluate("document.getElementById('ing-u').value='g'"); pg.evaluate("confirmIng()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("bkiItems('A').some(x=>x.refId==='sel'&&x.qty===12&&x.unit==='g')"),'livre : ingrédient ajouté depuis le catalogue (12 g)')
    ok(pg.evaluate("recipes.find(r=>r.id==='A').items.length")==2,'recette d’origine intacte')
    ok(pg.evaluate("ECO_PICK")==None,'mode livre refermé')
    pg.evaluate("bkiReset('A')")
    # ── 2. réalisations 1,2,5,10 (ajout d'une recette au bon) ──
    for m in [1,2,5,10]:
      pg.evaluate("openNewBon()"); pg.evaluate("openMod('m-rec'); pickRec('B'); curMult=%d; refreshRecPrev(); confirmRec()"%m); pg.wait_for_timeout(100)
      it=pg.evaluate("Object.fromEntries(curBon.items.map(i=>[i.ingId,i.qty]))")
      # B : farine 2 ; crème = 0.3 + 0.2 (via nappage) = 0.5 → lait 0.3, sucre 0.075, œufs 0.125 ; beurre 0.1
      e={'far':2*m,'lait':0.3*m,'suc':0.075*m,'oeuf':0.125*m,'beu':0.1*m}
      ok(all(abs(it.get(k,0)-v)<1e-6 for k,v in e.items()),'×%d : %s'%(m,it))
      ok(pg.evaluate("(curBon.recs||[]).find(x=>x.id==='B').m")==m,'×%d retrouvé dans le bon'%m)
    pv=pg.evaluate("openNewBon(); openMod('m-rec'); pickRec('B'); curMult=1; refreshRecPrev(); document.querySelectorAll('#rec-prev-b .pbr').length")
    ok(pv==len(pg.evaluate("ecoFlat('B',1)")),'aperçu = mêmes lignes que l’ajout')
    pg.evaluate("closeMod('m-rec')")
    # ── 3. bon généré depuis le livre ──
    pg.evaluate("bkNew('Production samedi',true); bkAdd([{id:'bri',m:3},{id:'cro',m:2},{id:'pal',m:1}]); goPage('livre'); bkOpen(BK.cur)"); pg.wait_for_timeout(250)
    ok(pg.locator('#bk-side button:has-text("Générer le bon")').count()==1 or pg.evaluate("!!document.querySelector('#bk-side')")==False,'bouton « Générer le bon d’économat »')
    n0=pg.evaluate("orders.length")
    pg.evaluate("bkMakeBon()"); pg.wait_for_timeout(300)
    ok(pg.evaluate("orders.length")==n0+1 and pg.evaluate("CUR")=='edit','vrai bon créé dans BONS et ouvert')
    far=pg.evaluate("curBon.items.filter(i=>i.ingId==='far')")
    ok(len(far)==1 and abs(far[0]['qty']-8)<1e-9,'une seule ligne Farine = 8 kg ('+str([f['qty'] for f in far])+')')
    ok(abs(pg.evaluate("curBon.items.find(i=>i.ingId==='beu').qty")-2.7)<1e-9,'beurre 0,5×3 + 0,6×2 = 2,7 kg')
    ok(pg.evaluate("curBon.name")=='Bon – Production samedi','nom du bon')
    ok(pg.evaluate("JSON.stringify(curBon.recs)")=='[{"id":"bri","m":3},{"id":"cro","m":2},{"id":"pal","m":1}]','réalisations gardées dans le bon')
    # modifiable comme un bon manuel
    pg.evaluate("curBon.items.find(i=>i.ingId==='sel')||0"); pg.fill('#e-name','Bon samedi modifié'); pg.evaluate("saveBon()")
    ok(pg.evaluate("orders.find(o=>o.id===curBon.id).name")=='Bon samedi modifié','renommé et enregistré')
    pg.evaluate("validateBon()"); ok(pg.evaluate("orders.find(o=>o.id===curBon.id).status")=='validated','validé')
    pg.evaluate("goPage('bons')"); pg.wait_for_timeout(200)
    ok('Bon samedi modifié' in pg.inner_text('#p-bons'),'visible dans l’historique des bons')
    # ── 4/5/6/7. fusion des sous-recettes ──
    pg.evaluate("bkNew('Tartes',true); bkAdd([{id:'A',m:1},{id:'B',m:1},{id:'C',m:2}]); goPage('livre'); bkOpen(BK.cur); bkMakeBon()"); pg.wait_for_timeout(300)
    it=pg.evaluate("Object.fromEntries(curBon.items.map(i=>[i.ingId,i.qty]))")
    # crème cp : 0.5 (A) + 0.3 (B) + 0.2 (nappage de B) = 1.0 kg ; cp2 ×2 séparée
    ok(abs(it['lait']-0.6)<1e-9 and abs(it['oeuf']-0.25)<1e-9,'crème fusionnée : 1 kg → lait 0,6 / œufs 0,25 '+str(it))
    ok(abs(it['suc']-(0.15+1.0))<1e-9,'sucre = crème (0,15) + homonyme ×2 (1,0), pas mélangées')
    ok(abs(it['cr']-1.0)<1e-9,'homonyme « Crème pâtissière » (autre recette) gardée à part')
    ok(abs(it['far']-(1+2+2))<1e-9,'farine 5 kg')
    pr=pg.evaluate("curBon.preps")
    cp=[x for x in pr if x['id']=='cp']; cp2=[x for x in pr if x['id']=='cp2']
    ok(len(cp)==1 and abs(cp[0]['kg']-1.0)<1e-9 and sorted(cp[0]['users'])==['Nappage crème','Tarte A','Tarte B'],'préparation commune : Crème pâtissière 1 kg (A, B, nappage) '+str(cp))
    ok(len(cp2)==1 and abs(cp2[0]['kg']-2.0)<1e-9,'homonyme : préparation distincte 2 kg')
    # pas de double comptage : égal à la somme indépendante de flatten
    ind=pg.evaluate("""(()=>{ var o={}; [['A',1],['B',1],['C',2]].forEach(x=>flatten(x[0],x[1]).forEach(f=>{ o[f.ingId]=(o[f.ingId]||0)+f.qty; })); return o; })()""")
    ok(all(abs(ind[k]-it[k])<1e-6 for k in ind),'aucune double comptabilisation (= calcul ingrédient par ingrédient)')
    rc=pg.evaluate("document.getElementById('be-recap').textContent")
    ok('Préparations intermédiaires' in rc and 'Crème pâtissière' in rc,'récapitulatif : préparations affichées')
    # ── 8. PDF au premier plan ──
    pg.evaluate("""(id)=>{ attPut('pdf1',%s); CLOUD.shared=CLOUD.shared||{}; CLOUD.shared[id]={id:id,owner:'x',owner_name:'Ben',updated_at:new Date().toISOString(),data:{name:'Brioche partagée',items:[],attachments:[{id:'pdf1',name:'Fiche.pdf',mime:'application/pdf',size:300}]}}; openShared(id); }"""%json.dumps(PDF),'zz_1'); pg.wait_for_timeout(300)
    pg.evaluate("shrOpenAtt(0)"); pg.wait_for_timeout(700)
    top=pg.evaluate("(()=>{ var m=document.querySelector('#m-att .modal').getBoundingClientRect(); var e=document.elementFromPoint(m.left+m.width/2,m.top+30); return !!(e&&e.closest('#m-att')); })()")
    ok(top,'PDF devant la recette partagée')
    ok(pg.is_visible('#m-shr'),'la recette reste ouverte derrière')
    pg.evaluate("attClose()"); pg.wait_for_timeout(350)
    ok(pg.evaluate("(()=>{ var m=document.querySelector('#m-shr .modal').getBoundingClientRect(); var e=document.elementFromPoint(m.left+m.width/2,m.top+30); return !!(e&&e.closest('#m-shr')); })()"),'PDF fermé : on retrouve la recette')
    pg.evaluate("closeMod('m-shr')")
    # fiche technique ouverte puis document
    pg.evaluate("recipes.find(r=>r.id==='A').attachments=[{id:'pdf1',name:'A.pdf',mime:'application/pdf',size:300}]; openMod('m-fiche'); attOpen({id:'pdf1',name:'A.pdf',mime:'application/pdf',size:300})"); pg.wait_for_timeout(600)
    ok(pg.evaluate("(()=>{ var m=document.querySelector('#m-att .modal').getBoundingClientRect(); var e=document.elementFromPoint(m.left+m.width/2,m.top+30); return !!(e&&e.closest('#m-att')); })()"),'PDF devant la fiche technique')
    pg.screenshot(path='/home/claude/t/pdf_front_%s.png'%tag)
    pg.evaluate("attClose(); closeMod('m-fiche')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("[...document.querySelectorAll('.ov')].every(e=>!e.style.zIndex)"),'pile remise à zéro')
    pg.evaluate("goPage('livre')"); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'pas de débordement')
    ok(not errs,'aucune erreur JS '+str(errs[:2]))
    pg.close()
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
