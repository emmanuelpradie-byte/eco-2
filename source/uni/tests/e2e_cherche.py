import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
SEED="""()=>{ LS.setItem('v4_bk_ok','1'); var C=['Boulangerie','Viennoiseries','Snacking'], N=['Pain au sarrasin','Empois de sarrasin','Pesto','Brioche','Tradition sur levain','Focaccia'];
 N.forEach((n,i)=>recipes.push({id:'z'+i,name:n,cat:C[i%3],tags:i%2?['Stage']:[],notes:'x',items:[{id:'a'+i,type:'ingredient',refId:ingredients[i].id,qty:500,unit:'g'}],createdAt:now(),updatedAt:now(),attachments:i==0?[{id:'att1',name:'Fiche sarrasin.pdf',mime:'application/pdf',size:12000}]:undefined}));
 for(var i=0;i<4;i++){ var o=mkOrder(); o.id='bo'+i; o.name=['Bon stage','Bon marché','Économat lundi','Bon Noël'][i]; o.status=i%2?'validated':'draft'; addRecToOrder(i%2?'r1':'z3',o,1); orders.push(o); } persist(); }"""
UI="""(c)=>{var v=id=>{var e=document.getElementById(id);return !!e&&e.offsetHeight>0;};return [v(CZC[c].q),document.querySelectorAll('#'+CZC[c].az+' .cn-l').length>=27&&v(CZC[c].az),[...document.querySelectorAll('#'+CZC[c].box+' .cn-fb')].map(e=>e.textContent.trim())]}"""
OVF="()=>[...document.querySelectorAll('.ov.show .modal')].every(m=>{var r=m.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&m.scrollWidth<=m.clientWidth+1})"
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'; mail='cz%d@test.fr'%mob
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel',mail)
        if mob: db("update profiles set status='active' where id=(select id from auth.users where email='%s')"%mail); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag); pg.evaluate(SEED); shot=lambda n: (pg.wait_for_timeout(250),pg.screenshot(path=OUT+'cz_%s_%s.png'%(n,tag)))
        F_REC=['Catégories','Allergènes','Tags','Ingrédients','Dates','Nom : A → Z']
        def ui(c,exp,lab): r=pg.evaluate(UI,c); ok(r[0] and r[1] and r[2]==exp,lab+' : barre, lettres, filtres '+str(r[2])); ok(pg.evaluate(OVF),lab+' : rien ne dépasse')
        # bon → recette, dans une fenêtre
        pg.evaluate("openNewBon()"); pg.wait_for_timeout(200); pg.evaluate("beStartPick()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("CUR")=='edit' and pg.is_visible('#m-cz'),'bon : fenêtre, on reste sur le bon'); ui('cz',F_REC,'recettes'); shot('bon')
        pg.fill('#cz-q','sarras'); pg.wait_for_timeout(200); ok(pg.locator('#cz-list .cz-rc').count()==2,'recherche « sarras » : 2 recettes')
        pg.click('#cz-az .cn-l:has-text("E")'); pg.wait_for_timeout(150); ok(pg.locator('#cz-list .cz-rc').count()==1,'lettre E : 1 recette'); pg.click('#cz-az .cn-l0'); pg.wait_for_timeout(100)
        pg.click('#cz-list [data-bk="z0"]'); pg.wait_for_timeout(300); ok(pg.is_visible('#rec-kg-custom'),'recette touchée : poids et multiplicateur par-dessus')
        pg.evaluate("confirmRec()"); pg.wait_for_timeout(250); ok(pg.is_visible('#m-cz') and '1 recette dans le bon' in pg.text_content('#bkp-n') and pg.is_visible('#cz-list [data-bk="z0"] .bk-ckm'),'ajoutée, cochée, la fenêtre reste ouverte')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(250); ok(not pg.is_visible('#m-cz') and not pg.evaluate("BKP.on") and pg.evaluate("CUR")=='edit' and pg.evaluate("curBon.items.length")==1,'Échap : retour au bon, rien de perdu')
        # filtres
        pg.evaluate("beStartPick()"); pg.wait_for_timeout(200); pg.evaluate("fbOpen(null,'cz','cat')"); pg.wait_for_timeout(200); shot('filtre'); ok(pg.locator('.cn-pop .cn-o').count()>=3 and pg.evaluate("(()=>{var r=document.querySelector('.cn-pop').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})()"),'menu Catégories entièrement visible')
        pg.evaluate("fbPick('cz','cat','c:Snacking')"); pg.wait_for_timeout(150); ok(pg.locator('#cz-list .cz-rc').count()==2 and pg.locator('#cz-active .cn-ac').count()==1,'filtre catégorie'); pg.evaluate("fbReset('cz');fbClose('cz')"); pg.evaluate("bkPickDone()"); pg.wait_for_timeout(200)
        # ingrédients
        F_ING=['Catégories','Allergènes','Nom : A → Z']
        pg.evaluate("openMod('m-ing')"); pg.wait_for_timeout(250); ui('bing',F_ING,'ingrédient du bon'); ok(mob or pg.evaluate("(()=>{var a=document.getElementById('bing-az');return a.scrollWidth<=a.clientWidth+1})()"),'toutes les lettres visibles'); shot('ing'); pg.evaluate("closeMod('m-ing')")
        pg.evaluate("curBonNew=false;goPage('recettes');openEditRec('z0')"); pg.wait_for_timeout(300)
        pg.evaluate("openMod('m-ring')"); pg.wait_for_timeout(250); ui('bring',F_ING,'ingrédient de la recette'); pg.click('#ring-list .cz-i'); ok(pg.is_visible('#ring-qty'),'ingrédient choisi → quantité'); pg.evaluate("closeMod('m-ring')")
        pg.evaluate("openMod('m-subrec')"); pg.wait_for_timeout(250); ui('bsub',F_REC,'sous-recette'); shot('sousrec'); pg.click('#subrec-list-m .cz-rc'); pg.wait_for_timeout(150); ok(pg.is_visible('#subrec-qty'),'sous-recette choisie → quantité'); pg.evaluate("closeMod('m-subrec')")
        pg.evaluate("reSwap(0)"); pg.wait_for_timeout(300); ui('swp',F_ING,'changer un ingrédient'); shot('changer'); pg.click('#swp-seg button >> nth=1'); pg.wait_for_timeout(200); ui('swp',F_REC,'changer → sous-recettes'); pg.fill('#swp-q','brioche'); pg.wait_for_timeout(150); pg.click('#swp-list .cz-rc'); pg.wait_for_timeout(200); ok(pg.evaluate("recItems[0].type")=='recipe' and not pg.is_visible('#m-swap'),'remplacé par la sous-recette')
        pg.evaluate("document.querySelectorAll('.ov.show').forEach(e=>e.classList.remove('show'))")
        # livre
        pg.evaluate("bkNew('Livre',true); goPage('livre'); bkOpen(BK.cur); bkStartPick()"); pg.wait_for_timeout(300); ok(pg.evaluate("CUR")=='livre' and pg.is_visible('#m-cz'),'livre : fenêtre, on reste sur le livre'); ui('cz',F_REC,'livre')
        pg.click('#cz-list [data-bk="z1"]'); pg.wait_for_timeout(250); pg.click('#m-rec .m-foot .btn-gold'); pg.wait_for_timeout(250); pg.click('#cz-foot .btn-gold'); pg.wait_for_timeout(300); ok(pg.evaluate("bkGet().items.length")==1 and pg.evaluate("CUR")=='livre','recette ajoutée au livre')
        pg.evaluate("czBookAdd('z1')"); pg.wait_for_timeout(250); ok(pg.is_visible('#m-swap') and 'Ajouter' in pg.text_content('#m-swap h3'),'livre : ajouter un ingrédient dans la fenêtre'); n=pg.evaluate("bkiItems('z1').length"); pg.click('#swp-list .swp-r'); pg.wait_for_timeout(200); ok(pg.evaluate("bkiItems('z1').length")==n+1,'ingrédient ajouté à la fiche du livre')
        # messagerie
        pg.evaluate("goPage('chat')"); pg.wait_for_timeout(600); pg.evaluate("document.querySelector('#ch-list .ch-row').click()"); pg.wait_for_timeout(700)
        for t,exp in [('rec',F_REC),('bon',['Statut','Ingrédients','Dates','Plus récents']),('doc',['Type','Rangé dans','Nom : A → Z']),('ing',F_ING)]:
            pg.evaluate("chPickTab('%s')"%t); pg.wait_for_timeout(250); ok(pg.locator('#cz-seg button').count()==4,'message : 4 onglets'); ui('cz',exp,'message '+t); 
            if t in('bon','doc'): shot('msg_'+t)
            pg.evaluate("czClose()")
        pg.evaluate("chPickTab('rec')"); pg.click('#cz-seg button:has-text("Bon")'); pg.wait_for_timeout(200); pg.fill('#cz-q','noel'); pg.wait_for_timeout(150); pg.click('#cz-list .cz-i'); pg.wait_for_timeout(200); ok(not pg.is_visible('#m-cz') and 'Bon Noël' in pg.text_content('#ch-att'),'bon joint au message')
        # partage
        pg.evaluate("goPage('partage')"); pg.wait_for_timeout(300); pg.evaluate("partPick('Stage',true)"); pg.wait_for_timeout(200); pg.evaluate("partPickRecs()"); pg.wait_for_timeout(250); ok(pg.is_visible('#m-cz') and pg.evaluate("CUR")=='partage','partage : fenêtre'); pg.click('#cz-list [data-bk="z2"]'); pg.click('#cz-foot .btn-gold'); pg.wait_for_timeout(250); ok(pg.is_visible('#m-pick') and 'Pesto' in pg.text_content('#pk-list'),'recette choisie, retour au dossier')
        pg.click('#pk-tabs button:has-text("Bons")'); pg.wait_for_timeout(200); ui('pick',['Statut','Ingrédients','Dates','Plus récents'],'partage : bons'); ok(pg.locator('#pk-list .pk-it').count()==pg.evaluate("orders.length"),'tous les bons listés'); pg.evaluate("closeMod('m-pick')")
        # catalogue commun
        pg.evaluate("goPage('catalogue'); refOpen()"); pg.wait_for_timeout(900)
        if not mob: pg.evaluate("refPublish()"); pg.wait_for_timeout(1500)
        if pg.evaluate("refList().length"): ui('ref',F_ING,'catalogue commun'); shot('commun'); ok('Déjà chez toi' in pg.text_content('#ref-list'),'catalogue commun : liste'); pg.fill('#ref-q','farine'); pg.wait_for_timeout(200); ok(pg.locator('#ref-list .ref-r').count()==2 and pg.evaluate("document.activeElement.id")=='ref-q','catalogue commun : recherche')
        else: ok(False,'catalogue commun vide')
        pg.evaluate("goPage('home')")
        pg.evaluate("suppliers.push({id:'s1',name:'Moulin'}); goPage('fournisseurs'); openSupAssign('s1')"); pg.wait_for_timeout(300); r=pg.evaluate(UI,'supa'); ok(r[0] and r[1],'fournisseur : même barre'); pg.fill('#supa-q','farine'); pg.wait_for_timeout(200); ok(0<pg.locator('#supas-list .pi2:visible').count()<pg.evaluate("ingredients.length"),'fournisseur : recherche'); pg.evaluate("document.getElementById('m-supas').classList.remove('show')")
        pg.evaluate("goPage('bons')"); pg.wait_for_timeout(250); r=pg.evaluate(UI,'bonp'); ok(r==[True,True,['Statut','Ingrédients','Dates','Plus récents']],'page Bons : même barre '+str(r)); shot('bons'); pg.evaluate("fbPick('bonp','st','validated')"); pg.wait_for_timeout(150); ok(pg.locator('#bons-list .bc').count()==2,'page Bons : filtre Validés')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:3])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
