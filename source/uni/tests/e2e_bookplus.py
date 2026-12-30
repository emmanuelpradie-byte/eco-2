import sys, time
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
IMG='/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/uni/icons/icon-512.png'
def pdfinfo(pg,expr):
    return pg.evaluate("""(async()=>{ var res=await (%s); await loadScript(CDN_PDFLIB); var d=await PDFLib.PDFDocument.load(res.bytes); var ps=d.getPages(); return {n:ps.length, sizes:ps.map(p=>[Math.round(p.getWidth()),Math.round(p.getHeight())]), name:res.name}; })()"""%expr)
def pdftext(pg):
    return pg.evaluate("""(async()=>{ var res=await bkBuildBytes(); await loadScript(CDN_PDF); if(window.pdfjsLib&&CDN_PDFW) pdfjsLib.GlobalWorkerOptions.workerSrc=CDN_PDFW; var doc=await pdfjsLib.getDocument({data:res.bytes}).promise; var out=[]; for(var i=1;i<=doc.numPages;i++){ var p=await doc.getPage(i); var t=await p.getTextContent(); out.push(t.items.map(x=>x.str).join(' ')); } return out; })()""")
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','bk%d@test.fr'%mob)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='bk1@test.fr')"); pg.evaluate("clSync&&clMe&&clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
            if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+('390' if mob else 'bureau'))
        if not mob:
            pg.evaluate("(()=>{var p=loadProfile(); p.shop='Boulangerie Pradié'; LS.setItem('v4_profile',JSON.stringify(p));})()")
        pg.evaluate("LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})()")   # code 1811 déjà saisi
        pg.evaluate("(()=>{ for(var k=0;k<3;k++){ var r=JSON.parse(JSON.stringify(recipes[k%recipes.length])); r.id='rx'+k; r.name='Recette '+k; recipes.push(r);} persist(); var b=bkNew('Stage Tours',false); b.items=recipes.map(r=>({id:r.id})); bkSave(b); bkOpen(b.id); })()"); pg.wait_for_timeout(700)
        side=pg.inner_text('#bk-side'); top=pg.inner_text('.re-top')
        ok('PDF du livre' not in side and 'Aperçu' not in side,'Exporter : plus de doublons « PDF du livre » / « Aperçu »')
        ok(pg.locator('#bk-wrap .re-top .re-ib.dsk').count()==0 and pg.locator('#bk-wrap .re-dock button').count()==2,'un seul bouton PDF (en haut), barre : ajouter + aperçu')
        ok('Partager le livre' in side,'Exporter : « Partager le livre »')
        ok(pg.locator('#bk-cov .bkc-c').count()==7 and pg.locator('#bk-cov .bkc-th.on').count()==1 and pg.locator('#bk-fm .bkf-o').count()==2,'cartes Couverture et Mise en page des fiches')
        if mob: pg.screenshot(path=OUT+'bkplus_edit_390.png',full_page=False)
        # couverture
        pg.click('#bk-cov .bkc-c[title="Bordeaux"]'); pg.wait_for_timeout(200)
        ok(pg.evaluate("bkGet().cover.color")=='#7A1F2B','couleur choisie')
        pg.evaluate("BK_COVK='img'"); pg.set_input_files('#bk-cov-file',IMG); pg.wait_for_timeout(1200)
        ok(pg.evaluate("!!bkGet().cover.img && bkGet().cover.imgW>0"),'photo de couverture ajoutée')
        if not mob:
            pg.check('#bk-cov input[type=checkbox]'); pg.wait_for_timeout(200)
            ok(pg.evaluate("bkGet().cover.shop===true"),'nom de la boulangerie affiché')
        pg.evaluate("bkTab('prev')"); pg.wait_for_timeout(800)
        cov=pg.inner_text('#bk-pane-prev .bkv-cover')
        ok(pg.locator('#bk-pane-prev .bkv-img').count()==1 and 'Stage Tours' in cov,'aperçu : photo + titre sur la couverture')
        if not mob: ok('Boulangerie Pradié' in cov,'aperçu : nom de la boulangerie')
        pg.screenshot(path=OUT+'bkplus_prev_%s.png'%('390' if mob else 'desk'))
        t=pdftext(pg); ok('Stage Tours' in t[0] and (mob or 'Boulangerie Pradié' in t[0]),'PDF : couverture avec titre'+('' if mob else ' et boulangerie'))
        ok(any('Prix unit' in x for x in t),'fiches complètes : prix présents')
        # atelier
        pg.evaluate("bkTab('items')"); pg.wait_for_timeout(300); pg.evaluate("(()=>{var b=bkGet();b.fiche='atelier';bkSave(b);renderLivre(true)})()"); pg.wait_for_timeout(200)
        ok(pg.locator('#bk-fm .bkf-o.on').inner_text().startswith('Une par page'),'ancien livre « Atelier » : toujours sans prix, montré « Une par page »')
        t=pdftext(pg); fiches=[x for x in t[2:]]
        ok(not any('Prix unit' in x or 'Coût' in x for x in fiches),'atelier : aucun prix ni coût dans les fiches')
        ok(any('Quantité' in x for x in fiches),'atelier : quantités présentes')
        pg.evaluate("bkTab('prev')"); pg.wait_for_timeout(700)
        ok(pg.locator('#bk-pane-prev .bkv.bkv-np').count()==1,'aperçu atelier : colonnes de prix masquées')
        pg.evaluate("bkTab('items')"); pg.wait_for_timeout(200)
        # 2 par feuille
        pg.locator('#bk-fm .bkf-o').nth(1).click(); pg.wait_for_timeout(200); ok(pg.evaluate("bkGet().fiche")=='duo' and pg.evaluate("bkGet().show.cost") is False,'deux par feuille : les prix restent masqués')
        n0=pg.evaluate("bkWith(bkGet(),()=>bkLayout(bkGet(),bkExpand(bkGet(),bkSorted(bkGet()))).filter(e=>e.k==='rec').length)")
        inf=pdfinfo(pg,"bkBuildBytes()")
        land=[s for s in inf['sizes'] if s[0]>s[1]]
        ok(len(land)>=1 and len(land)<=(n0+1)//2+1 and inf['sizes'][0][1]>inf['sizes'][0][0],'2 par feuille : couverture en portrait, fiches par deux en paysage (%d feuilles, %s)'%(inf['n'],inf['sizes'][:4]))
        t=pdftext(pg); toc=' '.join(x for x in t if 'Sommaire' in x)
        ok('3' in toc,'2 par feuille : le sommaire renvoie aux numéros de feuille')
        pg.locator('#bk-fm .bkf-o').nth(0).click(); pg.wait_for_timeout(200)
        # partager
        pg.click('#bk-side button:has-text("Partager le livre")'); pg.wait_for_timeout(300)
        ok(pg.is_visible('#m-bkshare') and 'Dans Partage' in pg.inner_text('#bks-body') and 'Dans une conversation' in pg.inner_text('#bks-body'),'fenêtre « Partager le livre »')
        pg.click('#bks-body .bks-o:has-text("Dans Partage")'); pg.wait_for_timeout(3500)
        ok(pg.evaluate("CUR")=='partage' and pg.is_visible('#m-pick') and 'Stage_Tours' in pg.inner_text('#pk-body'),'Dans Partage : choix du dossier avec le PDF du livre')
        pg.click('#pk-foot .btn-gold'); pg.wait_for_timeout(300); ok(wait_sync(pg,15000),'synchro')
        ok(db("select count(*) from shared_recipes where not deleted and data->>'type'='doc' and data->>'name' like 'Stage_Tours%%'")!='0','livre publié dans Partage')
        pg.evaluate("bkOpen(bkAll()[0].id)"); pg.wait_for_timeout(500)
        pg.evaluate("bkShare()"); pg.wait_for_timeout(300); pg.click('#bks-body .bks-o:has-text("Dans une conversation")'); pg.wait_for_timeout(3500)
        ok(pg.evaluate("CUR")=='chat' and pg.evaluate("!!BK_CHAT_FILE"),'Dans une conversation : page Messages, livre en attente')
        pg.evaluate("chOpen('general')"); pg.wait_for_timeout(800)
        ok(pg.evaluate("CHAT.files.length")==1 and pg.evaluate("CHAT.files[0].name").endswith('.pdf'),'conversation ouverte : le livre est joint au message')
        # organiser les pages
        pg.evaluate("bkOpen(bkAll()[0].id); bkOrgOpen()"); pg.wait_for_timeout(3500)
        if mob:
            ok(pg.locator('#bo-grid .bo-more').first.is_visible() and pg.evaluate("getComputedStyle(document.querySelector('.bo-more')).opacity")=='1','téléphone : un bouton « ⋯ » par page')
            pg.locator('#bo-grid .bo-more').nth(2).click(); pg.wait_for_timeout(300)
            ok(pg.is_visible('#m-bopg') and 'Pivoter à gauche' in pg.inner_text('#bopg-b'),'menu de la page : actions')
            before=pg.evaluate("BO.lay.map(e=>e.key).join()")
            pg.click('#bopg-b .bks-o:has-text("Reculer")'); pg.wait_for_timeout(300)
            ok(pg.evaluate("BO.lay.map(e=>e.key).join()")!=before,'« Reculer d’une place » déplace la page')
            w=pg.evaluate("document.querySelector('#bo-bar').scrollWidth<=document.querySelector('#bo-bar').clientWidth+1")
            ok(w,'barre d’outils sans débordement')
            pg.screenshot(path=OUT+'bkplus_org_390.png')
        else:
            pg.locator('#bo-grid .po-pg').nth(2).hover(); pg.wait_for_timeout(100); ok(pg.locator('#bo-grid .bo-more').nth(2).is_visible() and pg.locator('#bo-bar .bo-t').count()>5,'ordinateur : barre d’outils et bouton de page au survol')
        pg.evaluate('boOut()')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
