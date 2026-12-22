# Livre : même fenêtre « Ajouter une recette » que le bon, une recette après l'autre,
# et sous-recettes additionnées (Tradition seule + pain qui l'utilise)
import sys
from playwright.sync_api import sync_playwright
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
SEED="""()=>{ window.permOk=function(){ return true; }; LS.setItem('v4_bk_ok','1'); ingredients.length=0; recipes.length=0; orders.length=0;
  function G(id,n){ ingredients.push({id:id,name:n,cat:'Farines',unit:'kg',price:1,allergens:[]}); }
  G('far','Farine T65'); G('eau','Eau'); G('sel','Sel'); G('mais','Farine de maïs'); G('sar','Farine de sarrasin');
  function R(id,n,items){ recipes.push({id:id,name:n,cat:'Pain',items:items,notes:'',createdAt:now(),updatedAt:now()}); }
  function I(r,q){ return {type:'ingredient',refId:r,qty:q,unit:'kg'}; } function S(r,q){ return {type:'recipe',refId:r,qty:q,unit:'x'}; }
  R('tra','Tradition',[I('far',1),I('eau',0.7),I('sel',0.02)]);          // 1,72 kg
  R('mai','Pain au maïs',[S('tra',1),I('mais',0.3)]);                    // utilise 1,72 kg de Tradition
  R('sa','Pain au sarrasin',[S('tra',0.5),I('sar',0.4)]);
  persist(); }"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H,tag in [(1280,860,'bureau'),(390,844,'390px')]:
    print('=====',tag)
    pg=b.new_page(viewport={'width':W,'height':H}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1300); pg.evaluate(SEED)
    pg.evaluate("bkNew('Samedi',true); goPage('livre'); bkOpen(BK.cur); bkStartPick(); fbPick('cz','cat','c:Pain')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("CUR")=='livre' and pg.is_visible('#m-cz'),'choix des recettes dans une fenêtre, sans quitter le livre')
    # une recette touchée → même fenêtre que le bon
    pg.locator('[data-bk="tra"]').first.click(); pg.wait_for_timeout(300)
    ok(pg.is_visible('#m-rec') and pg.is_visible('#rec-kg-custom') and pg.is_visible('#mult-custom') and pg.locator('#m-rec .mgrid .mb').count()==5,'fenêtre du bon : poids, multiplicateur, ×1…×20')
    ok('Ajouter au livre' in pg.inner_text('#m-rec .m-hdr h3'),'titre « Ajouter au livre »')
    pg.locator('#m-rec .mb:has-text("×5")').click(); pg.wait_for_timeout(100)
    ok(abs(float(pg.input_value('#rec-kg-custom').replace(',','.'))-8.6)<1e-6,'×5 → 8,6 kg affiché')
    pg.locator('#m-rec .m-foot .btn-gold').click(); pg.wait_for_timeout(300)
    ok(pg.evaluate("bkItem(bkGet(),'tra').m")==5 and not pg.is_visible('#m-rec'),'Tradition ×5 dans le livre')
    ok(pg.evaluate("document.querySelector('[data-bk=\"tra\"]').classList.contains('bk-s')"),'coche mise à jour')
    # plusieurs recettes : une fenêtre pour chacune
    pg.evaluate("bkPickAll()"); pg.wait_for_timeout(300)
    t=pg.inner_text('#m-rec .m-hdr h3'); ok('recette 1 sur 2' in t,'tout sélectionner : '+t)
    ok(pg.evaluate("selRec.id")=='mai','1re : Pain au maïs')
    box=pg.inner_text('#eco-pbw') if pg.locator('#eco-pbw').count() else ''
    ok('Tradition' in box and 'ADDITIONN' in box.upper() and '10,32' in box.replace('.',','),'Tradition déjà dans le livre : +1,72 → 10,32 kg ('+box.replace('\n',' ')+')')
    pg.fill('#mult-custom','2'); pg.evaluate("setMultC('2')"); pg.wait_for_timeout(100)
    pg.locator('#m-rec .m-foot .btn-gold').click(); pg.wait_for_timeout(300)
    t=pg.inner_text('#m-rec .m-hdr h3'); ok('recette 2 sur 2' in t and pg.evaluate("selRec.id")=='sa','2e : Pain au sarrasin')
    pg.locator('#eco-skip').click(); pg.wait_for_timeout(300)
    ok(not pg.is_visible('#m-rec'),'« Passer » sur la dernière : fenêtre fermée')
    ok(pg.evaluate("JSON.stringify(bkGet().items.map(x=>[x.id,x.m]))")=='[["tra",5],["mai",2]]','livre : Tradition ×5, Pain au maïs ×2, sarrasin passé')
    # recette déjà dans le livre : on retrouve son multiplicateur, on peut la retirer
    pg.locator('[data-bk="mai"]').first.click(); pg.wait_for_timeout(300)
    ok(pg.input_value('#mult-custom')=='2','multiplicateur retrouvé (×2)')
    ok(pg.is_visible('#eco-rm'),'bouton « Retirer du livre »')
    pg.evaluate("closeMod('m-rec')"); pg.wait_for_timeout(200)
    ok(pg.evaluate("BKM")==None,'fenêtre fermée : mode livre terminé')
    # bon généré : Tradition additionnée
    pg.evaluate("bkPickDone()"); pg.wait_for_timeout(200); pg.evaluate("bkMakeBon()"); pg.wait_for_timeout(300)
    it=pg.evaluate("Object.fromEntries(curBon.items.map(i=>[i.ingId,i.qty]))")
    ok(abs(it['far']-(5+2))<1e-9 and abs(it['eau']-0.7*7)<1e-9,'bon : farine 7 kg (Tradition 5 + 2 via les pains) '+str(it))
    pr=[x for x in pg.evaluate("curBon.preps") if x['id']=='tra'][0]
    ok(abs(pr['kg']-1.72*7)<1e-6 and pr['direct'] and pr['users']==['Pain au maïs'],'préparation Tradition = 12,04 kg (recette + Pain au maïs)')
    # bon : ajout de Tradition puis d'un pain qui l'utilise → additionné
    pg.evaluate("openNewBon(); openMod('m-rec'); pickRec('tra'); curMult=1; refreshRecPrev(); confirmRec()"); pg.wait_for_timeout(200)
    pg.evaluate("openMod('m-rec'); pickRec('mai'); curMult=1; refreshRecPrev()"); pg.wait_for_timeout(200)
    box=pg.inner_text('#eco-pbw'); ok('ADDITIONN' in box.upper() and '3,44' in box.replace('.',','),'bon : fenêtre montre Tradition +1,72 → 3,44 kg')
    ok(pg.is_visible('#m-rec .pbr input'),'bon : cases à cocher toujours là')
    pg.evaluate("confirmRec()"); pg.wait_for_timeout(200)
    pr=[x for x in pg.evaluate("curBon.preps") if x['id']=='tra'][0]
    ok(abs(pr['kg']-3.44)<1e-6,'bon : Tradition 3,44 kg au total')
    ok(abs(pg.evaluate("curBon.items.find(i=>i.ingId==='far').qty")-2)<1e-9,'bon : farine 2 kg, une seule ligne')
    rc=pg.evaluate("document.getElementById('be-recap').textContent"); ok('Tradition' in rc and 'recette ajoutée' in rc,'récapitulatif : Tradition (recette ajoutée · Pain au maïs)')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'pas de débordement')
    ok(not errs,'aucune erreur JS '+str(errs[:2]))
    if tag=='390px':
      pg.evaluate("bkNew('Test',true); bkAdd([{id:'tra',m:5}]); goPage('livre'); bkOpen(BK.cur); bkStartPick(); fbPick('cz','cat','c:Pain')"); pg.wait_for_timeout(300)
      pg.locator('[data-bk="mai"]').first.click(); pg.wait_for_timeout(400); pg.screenshot(path='/home/claude/t/livre_ajout_390.png')
    pg.close()
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
