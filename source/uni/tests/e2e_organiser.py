# organiseur : parties, numéros en direct, changement de catégorie, glisser (souris, doigt), clavier, annuler
import re, sys
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
from playwright.sync_api import sync_playwright
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
SEED="""()=>{ window.permOk=function(){ return true; }; LS.setItem('v4_bk_ok','1'); ingredients.length=0; recipes.length=0;
  ingredients.push({id:'far',name:'Farine T65',cat:'Farines',unit:'kg',price:1,allergens:[]},{id:'eau',name:'Eau',cat:'Liquides',unit:'kg',price:0,allergens:[]});
  function R(id,n,cat,sub,im){ recipes.push({id:id,name:n,cat:cat,image:im||'',items:[{type:'ingredient',refId:'far',qty:1,unit:'kg'},{type:'ingredient',refId:'eau',qty:.6,unit:'kg'}].concat(sub?[{type:'recipe',refId:sub,qty:1,unit:'x'}]:[]),notes:'Pétrissage : 10 min.\\nCuisson : 20 min à 230 °C.',createdAt:now(),updatedAt:now()}); }
  R('cre','Crème pâtissière','Crèmes','','⊛'); R('lev','Levain','Bases','','⊛');
  R('tra','Tradition','Boulangerie','lev'); R('cam','Pain de campagne','Boulangerie','lev'); R('sei','Pain de seigle','Boulangerie'); R('bri','Brioche','Viennoiserie'); R('cro','Croissant','Viennoiserie'); R('cho','Pain au chocolat','Viennoiserie'); R('rai','Pain aux raisins','Viennoiserie','cre'); R('ecl','Éclair au café','Pâtisserie','cre'); R('tar','Tarte aux pommes','Pâtisserie'); R('gal','Galette des Rois','Pâtisserie','cre');
  persist(); var b=bkNew('Livre du fournil',false); b.items=['tra','cam','sei','bri','cro','cho','rai','ecl','tar','gal'].map(i=>({id:i,m:1})); b.style='ble'; b.show={fam:true,bon:true}; bkSave(b); goPage('livre'); bkOpen(b.id); }"""
def openo(p,mob,seed=True):
    br=p.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844} if mob else {'width':1366,'height':900},has_touch=mob,is_mobile=mob,accept_downloads=True); pg=ctx.new_page(); pg.errs=[]; pg.on('pageerror',lambda e:pg.errs.append(str(e))); pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and pg.errs.append(m.text)); pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1200); pg.br=br
    pg.evaluate(SEED); pg.wait_for_timeout(1500); pg.evaluate("bkOrgOpen()"); pg.wait_for_selector('#m-bkorg.show',timeout=30000); pg.wait_for_timeout(4000); return pg
LAY="BO.secs.map(s=>s.name+': '+(s.page&&boHasRec(s)?'[p'+boNum(s.page.key)+'] ':'')+s.items.map(e=>boLabel(e)+' '+boNum(e.key)).join(', ')).join('\\n')"

TXT="""(async()=>{await poLibs();var d=await pdfjsLib.getDocument({data:(await bkBuildBytes()).bytes}).promise,o=[];for(var i=1;i<=d.numPages;i++){var t=await (await d.getPage(i)).getTextContent();o.push(t.items.map(x=>x.str).join(' '))}return o})()"""
SAV="bkWith(bkGet(),()=>{var b=bkGet(),o=bkLayout(b,bkExpand(b,bkSorted(b))).map(e=>e.k==='rec'?e.id:'['+(e.k==='fam'||e.k==='chap'?(bkChaps(b).find(c=>c.id===e.id)||{name:e.id}).name:e.k)+']').join(' ');BK_AUTO={};return o})"
FL="BO.lay.map(e=>e.k==='rec'?e.id:'['+(e.k==='fam'?e.id:e.k)+']').join(' ')"
NUM="[...document.querySelectorAll('#bo-grid .po-pg')].map(c=>c.querySelector('.bo-p').textContent).join(' ')"
def card(pg,i): return pg.locator('#bo-grid .po-pg').nth(pg.evaluate("i=>BO.lay.findIndex(e=>e.id===i)",i))
def drag(pg,mob,a,b,right=False):
    pg.evaluate("i=>{var c=document.querySelectorAll('#bo-grid .po-pg')[BO.lay.findIndex(e=>e.id===i)];document.getElementById('bo-grid').scrollTop=c.offsetTop-120}",a); pg.wait_for_timeout(350); s=card(pg,a).bounding_box(); g=pg.locator('#bo-grid').bounding_box(); x,y=s['x']+s['width']/2,s['y']+50
    if mob: cdp=pg.context.new_cdp_session(pg); T=lambda ty,x,y:cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[] if ty=='touchEnd' else [{'x':x,'y':y}]})
    mv=(lambda x,y:T('touchMove',x,y)) if mob else (lambda x,y:pg.mouse.move(x,y))
    if mob: T('touchStart',x,y); pg.wait_for_timeout(400)
    else: pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+4,y+10,steps=4)
    mv(x+12,y+12); pg.wait_for_timeout(60)
    for _ in range(200):   # défile tout seul près du bord
        t=card(pg,b).bounding_box()
        if t['y']+60>g['y']+g['height']-80: mv(x,g['y']+g['height']-20)
        elif t['y']+60<g['y']+80: mv(x,g['y']+15)
        else: break
        pg.wait_for_timeout(40)
    mv(g['x']+20,g['y']+g['height']/2); pg.wait_for_timeout(120); t=card(pg,b).bounding_box(); mv(t['x']+(t['width']-12 if right else 12),t['y']+60); pg.wait_for_timeout(150); lab=pg.inner_text('.bo-gh span')
    if mob: T('touchEnd',0,0)
    else: pg.mouse.up()
    pg.wait_for_timeout(350); return lab
with sync_playwright() as p:
  for mob in (False,True):
    print('=====','téléphone' if mob else 'ordinateur'); pg=openo(p,mob); L=lambda: pg.evaluate(FL)
    ok(L()=='[cover] [toc] [Boulangerie] cam sei tra [Pâtisserie] ecl gal tar [Viennoiserie] bri cro cho rai [Sous-recettes] cre lev [anx] [bon]','parties du livre '+L()); ok(pg.evaluate(NUM)==' '.join(map(str,range(1,21))),'un numéro sous chaque page')
    ok(pg.evaluate("[...document.querySelectorAll('.bo-sh b')].map(e=>e.textContent).join()")=='Début du livre,Boulangerie,Pâtisserie,Viennoiserie,Sous-recettes,Fin du livre,Annexe','titres des parties')
    lab=drag(pg,mob,'tra','gal'); ok(lab=='Page 8 · Pâtisserie','pendant le glisser : futur numéro et catégorie ('+lab+')')
    ok('[Pâtisserie] ecl tra gal tar' in L() and pg.evaluate("boNum(BO.lay.find(e=>e.id==='tra').key)")=='8','recette déposée dans une autre catégorie '+L()); ok(pg.evaluate(NUM)==' '.join(map(str,range(1,21))),'numéros recalculés tout de suite'); ok('Pâtisserie' in pg.inner_text('#toast') and '8' in pg.inner_text('#toast'),'message : '+pg.inner_text('#toast')); ok(pg.evaluate("Object.keys(BO.sel).length")==0,'glisser ne sélectionne pas')
    ok(pg.evaluate("recipes.find(r=>r.id==='tra').cat")=='Boulangerie','la recette du carnet ne change pas')
    pg.wait_for_timeout(2500); ok(pg.evaluate("(async()=>{var k=BO.lay.find(e=>e.id==='tra').key;var t=await (await BO.doc.getPage(BO.src[k])).getTextContent();return BO.src[k]===8&&/P.TISSERIE/.test(t.items.map(x=>x.str).join(''))&&!!BO.th[k]})()"),'vraie page redessinée : numéro 8, Pâtisserie')
    pg.evaluate('boUndo()'); pg.wait_for_timeout(300); ok('cam sei tra [Pâtisserie]' in L(),'annuler'); pg.evaluate('boRedo()'); pg.wait_for_timeout(300); ok('ecl tra gal' in L(),'rétablir')
    drag(pg,mob,'cam','sei',True); ok('[Boulangerie] sei cam [Pâtisserie]' in L(),'même partie : ordre changé, catégorie gardée '+L())
    drag(pg,mob,'cre','cro'); ok('bri cre cro' in L() and L().endswith('[Sous-recettes] lev [anx] [bon]'),'sous-recette posée dans une catégorie '+L())
    # recette vers le début ou la fin du livre : reste dans une catégorie
    pg.evaluate("boMoveTo([BO.lay.find(e=>e.id==='tar').key],0,1)"); ok('[Boulangerie] tar sei cam' in L(),'recette vers « Début du livre » : première catégorie '+L()); pg.evaluate('boUndo()')
    # menu : page précise, catégorie, nouvelle catégorie
    k=lambda i: pg.evaluate("i=>BO.lay.find(e=>e.id===i).key",i)
    def menu(i): pg.evaluate("k=>boMenu(k)",k(i)); pg.wait_for_timeout(200)
    menu('sei'); pg.fill('#bo-go','9'); pg.click('.bo-go button'); pg.wait_for_timeout(300); ok(pg.evaluate("boNum(BO.lay.find(e=>e.id==='sei').key)")=='9','« Mettre à la page 9 » '+L())
    menu('gal'); pg.click('.bo-to button:has-text("Viennoiserie")'); pg.wait_for_timeout(300); ok(pg.evaluate("boSecOf(BO.lay.find(e=>e.id==='gal').key).name")=='Viennoiserie','menu : changer de catégorie')
    menu('gal'); pg.click('.bo-to button:has-text("Nouvelle")'); pg.wait_for_timeout(200); pg.fill('#bo-nm','Fêtes'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); ok('[Fêtes] gal [anx] [bon]' in L(),'nouvelle catégorie avec son intercalaire '+L())
    pg.locator('.bo-sec:has(.bo-sh b:text-is("Fêtes")) button[aria-label^="Monter"]').click(); pg.wait_for_timeout(300); ok('[Fêtes] gal [Sous-recettes] lev' in L(),'partie entière déplacée '+L())
    pg.evaluate("boRenSec(BO.secs.find(s=>s.name==='Boulangerie').id)"); pg.wait_for_timeout(150); pg.fill('#bo-nm','Pains'); pg.click('#m-gf .btn-gold'); pg.wait_for_timeout(300); ok('[Pains] cam' in L(),'catégorie renommée dans le livre '+L())
    # sélection : plage de pages, plusieurs à la fois
    pg.fill('#bo-r','1-2, 4'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); ok(pg.evaluate("BO.lay.filter(e=>BO.sel[e.key]).map(e=>boNum(e.key)).join()")=='1,2,4' and '3 sélectionnées' in pg.inner_text('#bo-bar'),'sélection par numéros'); pg.evaluate('boSelAll(false)')
    pg.evaluate("['bri','cro'].forEach(i=>boToggle(BO.lay.find(e=>e.id===i).key))"); pg.evaluate("boMenu()"); pg.wait_for_timeout(150); pg.click('.bo-to button:has-text("Fêtes")'); pg.wait_for_timeout(300); ok('[Fêtes] gal bri cro' in L() and '2 recettes' in pg.inner_text('#toast'),'deux recettes ensemble '+L()); pg.evaluate('boSelAll(false)')
    if not mob:
        pg.evaluate("boFocus(BO.lay.find(e=>e.id==='gal').key)"); pg.keyboard.press('Alt+ArrowRight'); pg.wait_for_timeout(250); ok('[Fêtes] bri gal cro' in L() and pg.evaluate("document.activeElement.dataset.k===BO.lay.find(e=>e.id==='gal').key"),'clavier : Alt + flèche'); pg.keyboard.press('Control+z'); pg.wait_for_timeout(250); ok('gal bri cro' in L(),'Ctrl+Z'); pg.keyboard.press('Control+y'); pg.wait_for_timeout(250); ok('bri gal cro' in L(),'Ctrl+Y')
    else: pg.evaluate("boMoveOne(BO.lay.findIndex(e=>e.id==='gal'),1)")
    # quitter : question, puis enregistrer
    pg.evaluate('boClose()'); pg.wait_for_timeout(200); ok('Garder tes changements' in pg.inner_text('#m-gf'),'question avant de quitter'); want=L(); pg.click('#m-gf .btn-gold'); pg.wait_for_timeout(900)
    ok(pg.evaluate(SAV)==want,'ordre enregistré : '+pg.evaluate(SAV)+' / '+want);
    ok('FÊTES' in pg.inner_text('#bk-pane-items').upper(),'liste des recettes : nouvelles catégories')
    t=pg.evaluate(TXT); ids=want.split(); nm=lambda i:pg.evaluate("i=>recipes.find(r=>r.id===i).name",i); bad=[i for n,i in enumerate(ids) if i[0]!='[' and nm(i) not in t[n]]; ok(len(t)==len(ids) and not bad,'PDF : chaque fiche à sa page '+str(bad))
    toc=t[1]; bad=[i for n,i in enumerate(ids) if i[0]!='[' and not re.search(re.escape(nm(i))+r'\s*'+str(n+1)+r'(?!\d)',toc)]; ok(not bad,'sommaire : bons numéros '+str(bad)); ok(toc.upper().index('PAINS')<toc.upper().index('PÂTISSERIE')<toc.upper().index('FÊTES')<toc.upper().index('SOUS-RECETTES'),'sommaire : catégories dans l’ordre choisi'); ok('BOULANGERIE' not in ' '.join(t).upper(),'ancienne catégorie disparue du livre')
    # rouvrir, puis ajouter une recette : elle rejoint sa catégorie, le reste ne bouge pas
    pg.evaluate("bkOrgOpen()"); pg.wait_for_timeout(1500); ok(L()==want,'réouverture identique'); pg.evaluate('boClose()'); ok(pg.evaluate('BO===null'),'fermeture directe sans changement')
    pg.evaluate("(()=>{recipes.push({id:'new',name:'Abricotine',cat:'Fêtes',items:[{type:'ingredient',refId:'far',qty:1,unit:'kg'}],notes:'',createdAt:now()});persist();bkAdd([{id:'new',m:1}])})()"); z=pg.evaluate(SAV); ok(z.replace(' new','')==want and re.search(r'\[Fêtes\][^\[]*new',z),'recette ajoutée : dans sa catégorie '+z)
    # chapitres
    pg.evaluate("(()=>{var b=bkGet();delete b.layout;delete b.recCat;delete b.subCat;b.items=b.items.filter(x=>x.id!=='new');b.chapters=[{id:'c1',name:'Jour 1'},{id:'c2',name:'Jour 2'}];b.items.forEach(x=>x.ch=['tra','cam','sei'].includes(x.id)?'c1':'c2');b.show={};bkSave(b);renderLivre(true);bkOrgOpen()})()"); pg.wait_for_timeout(1800)
    pg.evaluate("boMoveTo([BO.lay.find(e=>e.id==='tra').key],BO.secs.findIndex(s=>s.name==='Jour 2'),0)"); pg.evaluate("boMoveTo([BO.lay.find(e=>e.id==='lev').key],BO.secs.findIndex(s=>s.name==='Jour 1'),0)"); pg.evaluate("boSecMove(BO.secs.find(s=>s.name==='Jour 2').id,-1)"); pg.evaluate("boSave(false)"); pg.wait_for_timeout(500)
    ok(pg.evaluate("bkItem(bkGet(),'tra').ch+bkChaps(bkGet()).map(c=>c.id).join()")=='c2c2,c1' and re.search(r'\[Jour 2\] tra .*\[Jour 1\] lev cam sei',pg.evaluate(SAV)),'chapitres : recette, sous-recette et ordre des chapitres '+pg.evaluate(SAV))
    s1=pg.evaluate(SAV); pg.evaluate("bk2Set('plan',false)"); pg.wait_for_timeout(200); ok(pg.evaluate(SAV)==s1,'un autre réglage du livre garde l’ordre choisi '+pg.evaluate(SAV))
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sans débord'); ok(not pg.errs,'aucune erreur JS '+str(pg.errs[:3])); pg.br.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
