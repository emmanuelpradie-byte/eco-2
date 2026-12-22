import sys, os, json, zipfile, subprocess
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import openpyxl, docx
T='/home/claude/t/dec22/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=90000) as d: pg.evaluate(js)
    f=T+name; d.value.save_as(f); return f
def login(pg,mail,new=False):
    pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel',mail)
def act(pg,mail):
    db("update profiles set status='active' where id=(select id from auth.users where email='%s')"%mail); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
def mine(pg):
    if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
REC="""(()=>{ ingredients.push({id:'z1',name:'Levure fraîche',cat:'Levures',unit:'kg',price:3},{id:'z2',name:'Œufs entiers',cat:'Œufs & Laitages',unit:'kg',price:4},{id:'z3',name:"Eau de fleur d'oranger",cat:'Arômes',unit:'kg',price:9},{id:'z4',name:'Sel fin',cat:'Sel & Épices',unit:'kg',price:1},{id:'z5',name:'Eau',cat:'Autre',unit:'kg',price:0},{id:'z6',name:'Farine T65',cat:'Autre',unit:'kg',price:1});
 recipes.push({id:'pool',name:'Poolish',cat:'Bases',items:[{id:'p1',type:'ingredient',refId:'z6',qty:200,unit:'g'},{id:'p2',type:'ingredient',refId:'z5',qty:200,unit:'g'}],createdAt:now()});
 recipes.push({id:'pain',name:'Pain test',cat:'Boulangerie',notes:'Pétrir',items:[{id:'q1',type:'ingredient',refId:'z6',qty:1000,unit:'g'},{id:'q2',type:'ingredient',refId:'z5',qty:650,unit:'g'},{id:'q3',type:'ingredient',refId:'z4',qty:18,unit:'g'},{id:'q4',type:'ingredient',refId:'z1',qty:8,unit:'g'},{id:'q5',type:'recipe',refId:'pool',qty:1,unit:'u'}],createdAt:now()});
 recipes.push({id:'creme',name:'Creme',cat:'Bases',items:[{id:'c1',type:'ingredient',refId:'z6',qty:50,unit:'g'},{id:'c2',type:'ingredient',refId:'z5',qty:1000,unit:'g'}],createdAt:now()}); persist(); })()"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in ([False,True] if len(sys.argv)<2 else [sys.argv[1]=='m']):
        tag='390' if mob else 'bureau'; mail='d22%d@test.fr'%mob
        pg=newpage(b,mob); login(pg,mail)
        if mob: act(pg,mail)
        mine(pg); ok(wait_sync(pg,15000),'connecté '+tag)
        # 1 pourcentages
        K=pg.evaluate("""[['Farine de seigle T130','farine'],['Farine T55','farine'],['T65 tradition','farine'],['blé de population','farine'],["Farine de malt d'orge",''],['blanc de poulet',''],['Sucre semoule',''],["Eau de fleur d'oranger",''],['Eau (bassinage)','eau'],['Bassinage','eau'],['Fleur de sel','sel'],['Beurre demi-sel',''],['Levure chimique',''],['Levure fraîche','levure'],['Lait concentré sucré',''],['Lait entier','lait'],["Jaunes d’œufs",'jaune'],["Blancs d'oeufs",'blanc'],['Œufs calibre M','oeuf'],['Graine de sarrasin',''],['Moule T65mm','']].filter(x=>bpKind(x[0])!==x[1]).map(x=>x[0]+'→'+bpKind(x[0]))""")
        ok(K==[],'ingrédients reconnus '+str(K))
        pg.evaluate(REC); pg.evaluate("goPage('recettes');openEditRec('pain')"); pg.wait_for_timeout(500)
        t=pg.text_content('#bp-card'); ok('65 %' in t and '1,8 %' in t and '70,8 %' in t and '0,8 %' in t,'TH 65 %, sel 1,8 %, levure 0,8 %, TH avec poolish 70,8 % : '+t)
        L=pg.eval_on_selector_all('#r-items .ir-pct','e=>e.map(x=>x.textContent)'); ok(L==['100 %','65 %','1,8 %','0,8 %','40 %'],'% sur chaque ligne '+str(L))
        pg.locator('#r-items .iq').nth(1).fill('700'); pg.locator('#r-items .iq').nth(1).dispatch_event('change'); pg.wait_for_timeout(200)
        ok('70 %' in pg.text_content('#bp-card'),'quantité modifiée : TH mis à jour tout de suite')
        if mob: pg.locator('#bp-card').scroll_into_view_if_needed()
        pg.screenshot(path=OUT+'d22_pct_%s.png'%tag)
        pg.evaluate("bpToggle()"); ok('Afficher' in pg.text_content('#bp-card') and pg.locator('.ir-pct').count()==0,'« Masquer » cache les %'); pg.evaluate("LS.removeItem('v4_bkpct')")
        pg.evaluate("openEditRec('creme')"); pg.wait_for_timeout(300); ok('Afficher' in pg.text_content('#bp-card'),'crème (peu de farine) : % cachés d’office, à afficher au choix')
        pg.evaluate("goPage('recettes')"); pg.evaluate("document.querySelectorAll('.ov.show').forEach(e=>e.classList.remove('show'))")
        pg.evaluate("ficheFromCard('pain')"); pg.wait_for_timeout(300); t=pg.text_content('#fiche-body'); ok('TH 65 %' in t and 'Sel 1,8 %' in t and pg.locator('#fiche-body .fi-pct').count()==7,'fiche : TH, sel et % par ligne'); pg.evaluate("closeMod('m-fiche')")
        f=dl(pg,"exRec(recipes.find(r=>r.id==='pain'),'pdf')",'p.pdf'); x=subprocess.run(['pdftotext','-layout',f,'-'],capture_output=True,text=True).stdout; ok('TH 65 %' in x and '65 %' in x.split('Ingrédients')[1],'PDF : TH et %')
        f=dl(pg,"exRec(recipes.find(r=>r.id==='pain'),'xlsx')",'p.xlsx'); ws=openpyxl.load_workbook(f).worksheets[0]; ok('% farine' in [c.value for r in ws.iter_rows() for c in r] and '65 %' in [c.value for r in ws.iter_rows() for c in r],'Excel : colonne « % farine »')
        f=dl(pg,"exRec(recipes.find(r=>r.id==='pain'),'docx')",'p.docx'); ok(any('65 %' in c.text for t_ in docx.Document(f).tables for r in t_.rows for c in r.cells),'Word : %')
        ok(pg.evaluate("!ficheData(recipes.find(r=>r.id==='pain')).bp"),'livre : fiches inchangées')
        # 7 bons types
        pg.evaluate("(()=>{var o=mkOrder(); o.id='b1'; o.name='Stage traiteur du 01/12/2026'; addRecToOrder('pain',o,2); orders.push(o); persist(); goPage('bons')})()"); pg.wait_for_timeout(300)
        ok(pg.is_visible('#bt-strip') and 'comme modèle' in pg.text_content('#bt-strip'),'page Bons : proposer un bon type')
        pg.click('#bt-strip .bt-new'); pg.click('#m-bt .bks-o'); pg.wait_for_timeout(250); ok(pg.input_value('#ask-input')=='Stage traiteur','nom proposé sans la date : '+pg.input_value('#ask-input')); pg.click('#m-ask .btn-gold'); pg.wait_for_timeout(300)
        ok(pg.evaluate("btAll().length")==1 and pg.evaluate("btAll()[0].items.length")==4,'bon type enregistré')
        pg.evaluate("ingredients.find(i=>i.id==='z6').price=2; persist(); openNewBon()"); pg.wait_for_timeout(300); t=pg.text_content('#m-bt'); ok('Bon vide' in t and 'Stage traiteur' in t,'Nouveau bon : vide ou bon type')
        if mob: pg.screenshot(path=OUT+'d22_nouveaubon_390.png')
        pg.locator('#m-bt .bks-o').nth(1).click(); pg.wait_for_timeout(400)
        ok(pg.evaluate("CUR")=='edit' and pg.evaluate("curBon.items.length")==4 and pg.input_value('#e-name').startswith('Stage traiteur — '),'bon créé depuis le modèle, daté du jour')
        ok(pg.evaluate("Math.abs(curBon.items.find(i=>i.ingId==='z6').cost-curBon.items.find(i=>i.ingId==='z6').qty*2)<0.01"),'prix du jour repris')
        n=pg.evaluate("orders.length"); pg.evaluate("saveBon()"); ok(pg.evaluate("orders.length")==n+1,'bon enregistré à part')
        pg.evaluate("curBon.items.pop(); btFromEditor()"); pg.wait_for_timeout(200); pg.fill('#ask-input','stage traiteur'); pg.click('#m-ask .btn-gold'); pg.wait_for_timeout(200); ok(pg.evaluate("btAll().length")==1 and pg.evaluate("btAll()[0].items.length")==3,'même nom : le modèle est mis à jour')
        pg.click('#toast .tu'); pg.wait_for_timeout(200); ok(pg.evaluate("btAll()[0].items.length")==4,'« Annuler » la mise à jour')
        pg.evaluate("goPage('bons')"); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'d22_bons_%s.png'%tag); pg.click('#bt-strip .bt-m'); pg.locator('#m-bt .bks-o').nth(2).click(); pg.wait_for_timeout(200); ok(pg.evaluate("btAll().length")==0,'bon type supprimé'); pg.click('#toast .tu'); pg.wait_for_timeout(200); ok(pg.evaluate("btAll().length")==1,'« Annuler » la suppression')
        pg.evaluate("goPage('home')"); pg.wait_for_timeout(300)
        # 9 menu
        if mob:
            v=pg.eval_on_selector_all('#bnav .bni','e=>e.filter(x=>x.offsetWidth).map(x=>[x.innerText.trim().split("\\n")[0],x.querySelector(".bni-lb").scrollWidth<=x.querySelector(".bni-lb").clientWidth+1])'); ok([x[0] for x in v]==['Accueil','Bons','Recettes','Catalogue','Plus'] and all(x[1] for x in v),'menu : 5 boutons, noms entiers '+str(v))
            pg.click('#bn-plus'); pg.wait_for_timeout(300); t=pg.text_content('#m-more'); ok(all(x in t for x in ['Messages','Partage','Fournisseurs','Réglages']),'« Plus » : le reste'); pg.screenshot(path=OUT+'d22_plus_390.png')
            pg.click('#m-more .mo-b:has-text("Partage")'); pg.wait_for_timeout(300); ok(pg.evaluate("CUR")=='partage' and 'on' in pg.get_attribute('#bn-plus','class').split() and not pg.is_visible('#m-more'),'ouvre Partage, « Plus » allumé')
            pg.evaluate("window.chUnread=()=>3; chBadge()"); ok(pg.is_visible('#bnd-plus') and pg.text_content('#bnd-plus')=='3','« Plus » : nombre de messages non lus')
            pg.evaluate("goPage('home')"); pg.wait_for_timeout(200)
        # 11 accueil
        O="[...document.querySelectorAll('#h-grid>*')].filter(e=>e.offsetHeight).map(e=>e.id)"
        o=pg.evaluate(O); ok(o[:3]==['h-gsb','h-today','h-qa'] and o[-1]=='h-last','accueil : ordre d’origine '+str(o)); pg.screenshot(path=OUT+'d22_home_%s.png'%tag)
        pg.click('#h-perso'); pg.wait_for_timeout(200); pg.click('#hm-u-h-cur'); pg.click('#hm-u-h-cur'); pg.locator('.hm-r:has-text("Coût de la semaine") input').click(); pg.wait_for_timeout(200)
        if mob: pg.screenshot(path=OUT+'d22_perso_390.png')
        o=pg.evaluate(O); ok(o.index('h-cur')==1 and 'h-week' not in o,'bloc monté, bloc caché'); pg.click('#m-home .btn-gold'); pg.evaluate("goPage('bons');goPage('home')"); ok(pg.evaluate(O)==o,'réglage gardé')
        # 12 historique
        pg.evaluate("openEditRec('pain')"); pg.wait_for_timeout(300); pg.fill('#r-name','Pain V2'); pg.evaluate("saveRecipe()"); pg.wait_for_timeout(500); ok(len(pg.evaluate("rhList('pain')"))==1,'version gardée')
        pg.evaluate("clSync()"); pg.wait_for_timeout(2500); wait_sync(pg,15000)
        q="select count(*) from user_docs d join auth.users u on u.id=d.user_id where u.email='%s' and not d.deleted and kind='%s'"
        ok(db(q%(mail,'rh')).strip()=='1' and db(q%(mail,'tpl')).strip()=='1' and db(q%(mail,"cfg")).strip()=='1','serveur : version, bon type et accueil envoyés '+str([db(q%(mail,x)) for x in ('rh','tpl','cfg')])+str(pg.evaluate('[CLOUD.status,CLOUD.msg,Object.keys(CLOUD.st.queue)]')))
        # second appareil
        p2=newpage(b,not mob); p2.goto(APP); p2.wait_for_timeout(1200); gate_server(p2)
        gate_auth(p2,'signin',mail); p2.wait_for_timeout(3500); wait_sync(p2,15000)
        ok(len(p2.evaluate("rhList('pain')"))==1 and p2.evaluate("btAll().length")==1 and p2.evaluate("hmCfg().h")==['h-week'],'autre appareil : historique, bon type et accueil retrouvés')
        # chacun ajoute une version sans voir l'autre
        E="(n)=>{var r=recipes.find(x=>x.id==='pain'); rhPush(r,'x'); r.name=n; r.updatedAt=now(); persist();}"
        pg.evaluate(E,'A1'); p2.evaluate(E,'B1'); pg.wait_for_timeout(600)
        for z in (pg,p2,pg): z.evaluate("clSync()"); z.wait_for_timeout(2500)
        a,c=pg.evaluate("rhList('pain').map(v=>v.id)"),p2.evaluate("rhList('pain').map(v=>v.id)"); ok(len(a)==3 and a==c,'deux appareils en même temps : aucune version perdue %d/%d'%(len(a),len(c)))
        pg.evaluate("for(var i=0;i<12;i++){var r=recipes.find(x=>x.id==='pain');rhPush(r,'x');r.name='N'+i;} persist()"); pg.wait_for_timeout(500); pg.evaluate("clSync()"); pg.wait_for_timeout(2500); ok(len(pg.evaluate("rhList('pain')"))==10 and db(q%(mail,'rh')).strip()=='10','10 versions au maximum, serveur compris')
        ok(p2.evaluate("(()=>{openEditRec('pain');return 1})()")==1 and p2.is_visible('#rh-card'),'carte Historique sur l’autre appareil'); ok(not p2.errs,'pas d’erreur JS (2e appareil) '+str(p2.errs[:2])); p2.ctx.close()
        d=pg.evaluate("collectData()"); ok('v4_bontpl' in d['extra'] and 'v4_home' in d['extra'],'sauvegarde complète : bons types et accueil')
        # 10 présentation
        db("update profiles set created_at='2026-12-23' where id=(select id from auth.users where email='%s')"%mail)
        pg.evaluate("goPage('home'); window.ONB_FORCE=true; ONB.wait=true; ONB.n=0; clAuthed(clMe).then(onbAuto)"); pg.wait_for_timeout(1500)
        ok(pg.is_visible('#m-onb') and 'Bienvenue' in pg.text_content('#onb-b'),'nouveau compte : présentation ouverte'); pg.screenshot(path=OUT+'d22_onb_%s.png'%tag)
        for i in range(3): pg.click('#onb-f .btn-gold')
        ok('Avec les autres' in pg.text_content('#onb-b') and 'Commencer' in pg.text_content('#onb-f'),'4 écrans'); pg.click('#onb-f .btn-gold'); ok(not pg.is_visible('#m-onb'),'fermée')
        pg.evaluate("ONB.wait=true;ONB.n=0;onbAuto()"); pg.wait_for_timeout(300); ok(not pg.is_visible('#m-onb'),'ne revient pas')
        db("update profiles set created_at='2026-11-01' where id=(select id from auth.users where email='%s')"%mail); pg.evaluate("LS.removeItem('v4_onb');ONB.wait=true;ONB.n=0;clAuthed(clMe).then(onbAuto)"); pg.wait_for_timeout(1000); ok(not pg.is_visible('#m-onb') and not pg.evaluate("onbPending()"),'compte déjà existant : pas dérangé')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:3])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
