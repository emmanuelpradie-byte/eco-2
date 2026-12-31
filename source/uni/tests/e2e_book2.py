import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import docx
SETUP="""(()=>{ LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})();
  recipes.push({id:'r3',name:'Croissant',cat:'Viennoiseries',image:'',notes:'Façonner, pousser 2 h, cuire 180°C.',items:[{id:'y1',type:'recipe',refId:'r2',qty:0.5,unit:'u'},{id:'y2',type:'ingredient',refId:'i3',qty:50,unit:'g'}],createdAt:now()});
  recipes.push({id:'r4',name:'Brioche',cat:'Viennoiseries',image:'',notes:'',items:[{id:'y3',type:'ingredient',refId:'i1',qty:500,unit:'g'},{id:'y4',type:'ingredient',refId:'i3',qty:200,unit:'g'}],createdAt:now()});
  persist(); var b=bkNew('Stage Tours',false); b.items=[{id:'r1',m:1},{id:'r3',m:2},{id:'r4',m:1}]; bkSave(b); bkOpen(b.id); })()"""
PDFTXT="""(async()=>{ var res=await bkBuildBytes(); await loadScript(CDN_PDF); if(window.pdfjsLib&&CDN_PDFW) pdfjsLib.GlobalWorkerOptions.workerSrc=CDN_PDFW; var doc=await pdfjsLib.getDocument({data:res.bytes}).promise; var out=[]; for(var i=1;i<=doc.numPages;i++){ var p=await doc.getPage(i); var t=await p.getTextContent(); out.push(t.items.map(x=>x.str).join(' ')); } return out; })()"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','b2%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='b21@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag)
        pg.evaluate(SETUP); pg.wait_for_timeout(700)
        ok(all(pg.locator('#'+i).count()==1 for i in ['bk-chx','bk-txt','bk-plan','bk-idx','bk-chk','bk-ed']),'cartes : Chapitres, Pages de texte, Planning, Index, Contrôle, Édition')
        # ── chapitres ──
        pg.click('#bk-chx button:has-text("Chapitre")'); pg.wait_for_timeout(200)
        pg.fill('#bk-chx .bk2-in >> nth=0','Pains'); pg.locator('#bk-chx .bk2-in').nth(0).dispatch_event('change'); pg.wait_for_timeout(200)
        pg.click('#bk-chx button:has-text("Chapitre")'); pg.wait_for_timeout(200)
        pg.fill('#bk-chx .bk2-in >> nth=1','Viennoiserie'); pg.locator('#bk-chx .bk2-in').nth(1).dispatch_event('change'); pg.wait_for_timeout(200)
        ch=pg.evaluate("bkGet().chapters.map(c=>c.name)"); ok(ch==['Pains','Viennoiserie'],'deux chapitres créés '+str(ch))
        pg.locator('.bk-sel[data-id="r1"] .bk-place').click(); pg.wait_for_timeout(250)
        ok(pg.is_visible('#m-bkplace'),'bouton « Chapitre et jour » sur la ligne')
        pg.click('#bkp-b .bk2-o:has-text("Pains")'); pg.wait_for_timeout(200); pg.evaluate("closeMod('m-bkplace')")
        pg.evaluate("bkPlace('r3')"); pg.click('#bkp-b .bk2-o:has-text("Viennoiserie")'); pg.wait_for_timeout(150); pg.evaluate("closeMod('m-bkplace')")
        pg.evaluate("bkPlace('r4')"); pg.click('#bkp-b .bk2-o:has-text("Viennoiserie")'); pg.wait_for_timeout(150); pg.evaluate("closeMod('m-bkplace')")
        cats=pg.eval_on_selector_all('#bk-pane-items .bk-cat',"e=>e.map(x=>x.childNodes[x.childNodes.length-3]?x.textContent.replace(/\\d+$/,'').trim():x.textContent)")
        ok(cats[:2]==['Pains','Viennoiserie'],'liste du livre rangée par chapitre '+str(cats))
        ok('Pains' in pg.inner_text('.bk-sel[data-id="r1"]'),'la ligne affiche son chapitre')
        pg.click('#bk-chx .bk2-r >> nth=1 >> button[aria-label="Monter"]'); pg.wait_for_timeout(200)
        ok(pg.evaluate("bkGet().chapters[0].name")=='Viennoiserie','chapitre déplacé vers le haut')
        pg.click('#bk-chx .bk2-r >> nth=0 >> button[aria-label="Descendre"]'); pg.wait_for_timeout(200)
        # ── page de texte ──
        pg.evaluate("document.querySelector('#bk-txt').closest('details').open=true"); pg.click('#bk-txt button:has-text("Page de texte")'); pg.wait_for_timeout(250)
        pg.fill('#bkt-title','Consignes d’hygiène'); pg.fill('#bkt-body','Se laver les mains.\n\n## Tenue\n- Calot obligatoire\n- Tablier propre'); pg.click('#m-bktxt .btn-gold'); pg.wait_for_timeout(300)
        ok(pg.evaluate("(bkGet().texts||[]).length")==1 and 'Consignes' in pg.inner_text('#bk-txt'),'page de texte ajoutée')
        # ── planning ──
        pg.evaluate("document.querySelector('#bk-plan').closest('details').open=true"); pg.click('#bk-plan button:has-text("Jour")'); pg.wait_for_timeout(150); pg.click('#bk-plan button:has-text("Jour") >> nth=0'); pg.wait_for_timeout(200)
        ok(pg.evaluate("bkGet().days.map(d=>d.name)")==['Jour 1','Jour 2'] and pg.evaluate("bkGet().plan")==True,'deux jours, page planning activée')
        pg.evaluate("bkPlace('r1')"); pg.click('#bkp-b .bk2-o:has-text("Jour 1")'); pg.wait_for_timeout(150); pg.evaluate("closeMod('m-bkplace')")
        pg.evaluate("bkPlace('r3')"); pg.click('#bkp-b .bk2-o:has-text("Jour 2")'); pg.wait_for_timeout(150); pg.evaluate("closeMod('m-bkplace')")
        pg.evaluate("bkPlace('r4')"); pg.click('#bkp-b .bk2-o:has-text("Jour 2")'); pg.wait_for_timeout(150); pg.evaluate("closeMod('m-bkplace')")
        # ── index ──
        pg.evaluate("document.querySelector('#bk-idx').closest('details').open=true"); pg.check('#bk-idx input >> nth=0'); pg.check('#bk-idx input >> nth=1'); pg.wait_for_timeout(200)
        ok(pg.evaluate("bkGet().index.ing&&bkGet().index.alg"),'index ingrédients + allergènes activés')
        # ── PDF ──
        t=[x.replace('P A R T I E','PARTIE') for x in pg.evaluate(PDFTXT)]; full='\n'.join(t)
        toc=[x for x in t if 'Sommaire' in x][0]
        ok('PAINS' in toc and 'VIENNOISERIE' in toc and 'Consignes' in toc and 'Planning de fabrication' in toc and 'Index' in toc,'sommaire : chapitres, texte, planning, index')
        ok(any('PARTIE 1' in x and 'Pains' in x for x in t) and any('PARTIE 2' in x for x in t),'pages intercalaires « PARTIE 1 / 2 »')
        ok(any('Consignes' in x and 'Calot obligatoire' in x for x in t),'page de texte dans le PDF')
        ok(any('Planning de fabrication' in x and 'JOUR 1' in x and 'JOUR 2' in x and 'Pâte Croissant' in x for x in t),'page planning : jours + sous-recette à préparer')
        idx=[x for x in t if 'INGRÉDIENTS' in x]; ok(idx and 'Farine T65' in idx[0] and 'ALLERGÈNES' in ' '.join(t),'index : ingrédients et allergènes')
        cro=[x for x in t if 'Croissant' in x and 'FICHE' in x and 'voir p.' in x]; ok(len(cro)>=1,'fiche Croissant : « voir p. N » pour la Pâte Croissant')
        # ordre : intercalaire Pains avant la fiche Baguette
        ip=[i for i,x in enumerate(t) if 'PARTIE 1' in x][0]; ib=[i for i,x in enumerate(t) if 'Baguette Tradition' in x and 'FICHE' in x][0]
        ok(ip<ib,'intercalaire avant ses recettes')
        # ── contrôle avant PDF ──
        ok('à vérifier' in pg.inner_text('#bk-chk'),'contrôle : des points à vérifier (Brioche sans procédé)')
        pg.evaluate("bookBuild()"); pg.wait_for_timeout(400)
        ok(pg.is_visible('#m-bkchk') and 'Brioche' in pg.inner_text('#bkc-b') and 'pas de procédé' in pg.inner_text('#bkc-b'),'créer le PDF : la liste s’affiche avant')
        with pg.expect_download(timeout=60000) as d: pg.click('#bkc-f .btn-gold')
        ok(d.value.suggested_filename.endswith('.pdf'),'« Créer quand même » : PDF téléchargé')
        pg.wait_for_timeout(900)
        ok(pg.evaluate("!!bkGet().built"),'livre : recettes notées au moment du PDF')
        # ── recettes modifiées ──
        pg.evaluate("(()=>{ var r=recipes.find(x=>x.id==='r1'); r.items[0].qty=1200; persist(); renderLivre(true); })()"); pg.wait_for_timeout(300)
        ok(pg.locator('#bk-pane-items .bk2-ban').count()==1 and 'Baguette Tradition' in pg.inner_text('.bk2-ban'),'bandeau : Baguette modifiée depuis le dernier PDF')
        pg.click('.bk2-ban button'); pg.wait_for_timeout(300); ok(pg.locator('#bk-pane-items .bk2-ban').count()==0,'« C’est noté » : bandeau retiré')
        # ── édition figée ──
        pg.evaluate("document.querySelector('#bk-ed').closest('details').open=true"); pg.click('#bk-ed button:has-text("Figer")'); pg.wait_for_timeout(300)
        ok(pg.evaluate("!!bkGet().frozen") and 'Édition figée' in pg.inner_text('#bk-pane-items'),'édition figée + bandeau')
        pg.evaluate("(()=>{ var r=recipes.find(x=>x.id==='r1'); r.items[0].qty=3000; r.name='Baguette XXL'; persist(); })()")
        t2=pg.evaluate(PDFTXT); ok(any('Baguette Tradition' in x and 'FICHE' in x for x in t2) and not any('Baguette XXL' in x for x in t2),'figée : le PDF garde l’ancienne recette')
        pg.evaluate("bkToggle('r1')"); ok(pg.evaluate("bkGet().items.length")==3,'figée : impossible de retirer une recette')
        pg.click('#bk-ed button:has-text("Nouvelle édition")'); pg.wait_for_timeout(500)
        ok(not pg.evaluate("!!bkGet().frozen") and 'nouvelle édition' in pg.evaluate("bkGet().title") and pg.evaluate("bkGet().chapters.length")==2,'nouvelle édition modifiable (chapitres gardés)')
        t3=pg.evaluate(PDFTXT); ok(any('Baguette XXL' in x for x in t3),'nouvelle édition : suit la recette actuelle')
        # ── bons par jour ──
        n0=pg.evaluate("orders.length"); pg.evaluate("document.querySelector('#bk-plan').closest('details').open=true"); pg.click('#bk-plan button:has-text("Un bon par jour")'); pg.wait_for_timeout(600)
        names=pg.evaluate("orders.slice(0,2).map(o=>o.name)")
        ok(pg.evaluate("orders.length")==n0+2 and any('Jour 1' in x for x in names) and any('Jour 2' in x for x in names),'un bon par jour '+str(names))
        j2=pg.evaluate("orders.find(o=>/Jour 2/.test(o.name)).recs.map(r=>r.id).sort().join()"); ok(j2=='r3,r4','bon du Jour 2 : Croissant + Brioche')
        # ── organiser + changement de structure ──
        pg.evaluate("bkOpen(bkAll().find(x=>/nouvelle/.test(x.title)).id)"); pg.wait_for_timeout(400)
        pg.evaluate("bkOrgOpen()"); pg.wait_for_timeout(3500)
        labs=pg.evaluate("BO.lay.map(boLabel)"); ok(any(x.startswith('Intercalaire') for x in labs) and any(x.startswith('Texte') for x in labs) and 'Planning' in labs and 'Index' in labs,'organiser : intercalaires, texte, planning, index '+str(labs[:6]))
        pg.evaluate("boSave(false)"); pg.wait_for_timeout(400)
        ok(pg.evaluate("bkGet().layout.length>0 && (bkGet().layoutKnown||[]).length>0"),'ordre organisé enregistré')
        pg.evaluate("bk2ChAdd()"); pg.wait_for_timeout(300); pg.evaluate("bkPlace('r4')"); pg.click('#bkp-b .bk2-o:has-text("Chapitre 3")'); pg.wait_for_timeout(200); pg.evaluate("closeMod('m-bkplace')")
        t4=[x.replace('P A R T I E','PARTIE') for x in pg.evaluate(PDFTXT)]; ok(any('PARTIE 3' in x and 'Chapitre 3' in x for x in t4),'nouveau chapitre ajouté après l’organisation : bien placé dans le PDF')
        # ── recette ajoutée : dans le chapitre de sa catégorie ──
        q=pg.evaluate("""()=>{var o=bkGet(),k=BK.cur,r=recipes.find(x=>x.cat&&x.id==='r4'),x=bkNew('Auto',false),n=r.cat.toUpperCase().replace(/S$/,'');BK2.addCh='';x.chapters=[{id:'ca',name:'Autre chose'},{id:'cb',name:n}];
          var l=bkAll();l.find(z=>z.id===x.id).chapters=x.chapters;l.find(z=>z.id===x.id).items=[{id:'r4',m:1}];bkPutAll(l);var b=bkAll().find(z=>z.id===x.id),A=[bkGroupOf(b,'r4'),bkWith(b,()=>bkCatOf(bkR('r4')))===n];
          bkSave(b);b=bkAll().find(z=>z.id===x.id);A.push(b.items[0].ch);b.items[0].ch='';A.push(bkGroupOf(b,'r4'));delete b.items[0].ch;b.layoutKnown=['rec:r4'];A.push(bkGroupOf(b,'r4'));bkPutAll(bkAll().filter(z=>z.id!==x.id));bkOpen(k);return A}""")
        ok(q==['cb',True,'cb','__none','__none'],'recette ajoutée : chapitre de sa catégorie, sauf « Aucun » choisi ou livre organisé '+str(q))
        # ── Word suit les chapitres ──
        with pg.expect_download(timeout=60000) as d: pg.evaluate("exBook(BK.cur,'docx')")
        f='/home/claude/t/b2_%s.docx'%tag; d.value.save_as(f); dd=docx.Document(f); tx='\n'.join(x.text for x in dd.paragraphs)
        ok('Pains' in tx and 'Consignes' in tx and 'Calot obligatoire' in tx,'Word : chapitres et page de texte')
        if mob:
            pg.evaluate("bkOpen(BK.cur)"); pg.wait_for_timeout(300); w=pg.evaluate("document.documentElement.scrollWidth"); ok(w<=390,'390 px : pas de débordement ('+str(w)+')')
            pg.evaluate("bkTab('items'); document.getElementById('bk-chx').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'book2_390.png')
        else:
            pg.evaluate("bkTab('prev')"); pg.wait_for_timeout(800); ok(pg.locator('#bk-pane-prev .bkv-chap').count()>=2 and pg.locator('#bk-pane-prev .bkv-text').count()>=1,'aperçu : intercalaires et pages de texte')
            pg.screenshot(path=OUT+'book2_desk.png')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
