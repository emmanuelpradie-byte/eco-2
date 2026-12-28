import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
PDFTXT="""(async()=>{ var res=await bkBuildBytes(); await loadScript(CDN_PDF); if(window.pdfjsLib&&CDN_PDFW) pdfjsLib.GlobalWorkerOptions.workerSrc=CDN_PDFW; var doc=await pdfjsLib.getDocument({data:res.bytes}).promise; var out=[]; for(var i=1;i<=doc.numPages;i++){ var p=await doc.getPage(i); var t=await p.getTextContent(); out.push(t.items.map(x=>x.str).join(' ')); } return out.join('\\n'); })()"""
def book(pg,title): return pg.evaluate("(()=>{ var b=bkAll().find(x=>x.title===%r); return b?bkNorm(JSON.parse(JSON.stringify(b))):null; })()"%title)
with sync_playwright() as p:
    b=p.chromium.launch()
    A=newpage(b); A.goto(APP); A.wait_for_timeout(1200); gate_server(A); signup(A,'Emmanuel','own@test.fr')
    if 'sont-elles' in A.inner_text('#gate').lower(): A.click("text=Oui, ce sont les miennes")
    ok(wait_sync(A),'Emmanuel connecté')
    link=A.evaluate("clInviteLink()")
    B=newpage(b,True); B.goto(APP); B.wait_for_timeout(900); B.goto(link); B.wait_for_timeout(1400); signup(B,'Paul','paul@test.fr')
    if 'sont-elles' in B.inner_text('#gate').lower(): B.click("text=Oui, ce sont les miennes")
    ok(wait_sync(B),'Paul connecté (téléphone)')
    # Emmanuel : une recette à lui que Paul n'a pas
    A.evaluate("""(()=>{ LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})(); ingredients.push({id:'iz',name:'Farine de seigle',cat:'Farines & Céréales',unit:'kg',price:1.5}); recipes.push({id:'rz',name:'Pain de seigle Emmanuel',cat:'Boulangerie',notes:'Cuire 45 min.',items:[{id:'z1',type:'ingredient',refId:'iz',qty:1000,unit:'g'},{id:'z2',type:'ingredient',refId:'i11',qty:800,unit:'g'}],createdAt:now()}); persist();
      var bk=bkNew('Stage à deux',false); bk.items=[{id:'rz',m:1}]; bkSave(bk); bkOpen(bk.id); })()"""); A.wait_for_timeout(600)
    A.evaluate("document.querySelector('#bk-bs').closest('details').open=true")
    ok(A.locator('#bk-bs').count()==1 and 'Inviter' in A.inner_text('#bk-bs'),'carte « À plusieurs »')
    A.click('#bk-bs button:has-text("Inviter")'); A.wait_for_timeout(800)
    ok(A.is_visible('#m-bsinv') and 'Paul' in A.inner_text('#bsi-l'),'liste des collègues : Paul')
    A.check('#bsi-l .bsi-u:has-text("Paul") input'); A.click('#m-bsinv .btn-gold'); A.wait_for_timeout(1500)
    ok(db("select array_length(editors,1)||'|'||(data->>'title') from shared_books")=='1|Stage à deux','serveur : livre partagé avec 1 participant')
    ok('Paul' in A.inner_text('#bk-bs') and 'propriétaire' in A.inner_text('#bk-bs'),'participants affichés')
    # Paul reçoit le livre
    B.evaluate("LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})(); goPage('livre')"); B.wait_for_timeout(1800)
    bp=book(B,'Stage à deux'); ok(bp is not None and bp['owner']==A.evaluate("clUid()"),'Paul : le livre arrive dans son Livre')
    ok('avec Emmanuel' in B.inner_text('#bk-wrap'),'Paul : badge « avec Emmanuel » sur la carte')
    B.evaluate("bkOpen(bkAll().find(x=>x.title==='Stage à deux').id)"); B.wait_for_timeout(700)
    ok('Pain de seigle Emmanuel' in B.inner_text('#bk-pane-items') and 'supprimée du carnet' not in B.inner_text('#bk-pane-items'),'Paul : voit la recette d’Emmanuel (pas dans son carnet)')
    t=B.evaluate(PDFTXT); ok('Pain de seigle Emmanuel' in t and 'Farine de seigle' in t and 'Cuire 45 min' in t,'Paul : PDF avec la fiche complète d’Emmanuel')
    # Paul ajoute sa recette + un chapitre
    B.evaluate("""(()=>{ recipes.push({id:'rp',name:'Brioche de Paul',cat:'Viennoiseries',notes:'Pétrir 15 min.',items:[{id:'p1',type:'ingredient',refId:'i1',qty:500,unit:'g'}],createdAt:now()}); persist();
      var b=bkGet(); b.items.push({id:'rp',m:2}); bkSave(b); bk2ChAdd(); })()"""); B.wait_for_timeout(2500)
    ok(db("select jsonb_array_length(data->'items')||'|'||jsonb_array_length(data->'chapters') from shared_books")=='2|1','serveur : recette + chapitre de Paul enregistrés')
    # pendant ce temps Emmanuel change le titre (conflit) puis récupère
    A.evaluate("(()=>{ var b=bkGet(); b.sub='Décembre 2026'; bkSave(b); })()"); A.wait_for_timeout(2600)
    A.evaluate("bsPull()"); A.wait_for_timeout(1500)
    ba=book(A,'Stage à deux'); ok(ba and len(ba['items'])==2 and ba.get('sub')=='Décembre 2026' and len(ba.get('chapters',[]))==1,'fusion : la recette et le chapitre de Paul + le sous-titre d’Emmanuel')
    A.evaluate("bkOpen(bkAll().find(x=>x.title==='Stage à deux').id)"); A.wait_for_timeout(600)
    ok('Brioche de Paul' in A.inner_text('#bk-pane-items'),'Emmanuel : voit la recette de Paul')
    t=A.evaluate(PDFTXT); ok('Brioche de Paul' in t and 'Pétrir 15 min' in t,'Emmanuel : PDF avec la fiche de Paul')
    # Paul retire la recette d'Emmanuel ? il peut ; on vérifie la suppression qui se propage
    B.evaluate("bsPull()"); B.wait_for_timeout(1200)
    B.evaluate("(()=>{ var b=bkGet(); b.items=b.items.filter(x=>x.id!=='rp'); bkSave(b); })()"); B.wait_for_timeout(2600)
    A.evaluate("bsPull()"); A.wait_for_timeout(1500)
    ok(len(book(A,'Stage à deux')['items'])==1,'recette retirée par Paul : retirée chez Emmanuel')
    # droits : Paul ne peut pas inviter, un inconnu ne voit rien
    B.evaluate("bkOpen(bkAll().find(x=>x.title==='Stage à deux').id)"); B.wait_for_timeout(500)
    ok('Quitter' in B.inner_text('#bk-bs') and 'Inviter' not in B.inner_text('#bk-bs'),'Paul : « Quitter », pas « Inviter »')
    r=B.evaluate("clRpc('book_share',{p_id:bkGet().id,p_data:{},p_editors:[]}).then(()=>'ok',e=>'refus')"); ok(r=='refus','serveur : Paul ne peut pas changer les participants')
    # Emmanuel retire Paul
    A.evaluate("bsRemove(bkGet().editors[0])"); A.wait_for_timeout(1500)
    B.evaluate("bsPull()"); B.wait_for_timeout(1500)
    ok(book(B,'Stage à deux') is None,'Paul retiré : le livre disparaît chez lui')
    r=B.evaluate("clRpc('book_save',{p_id:%r,p_data:{},p_base:null}).then(()=>'ok',e=>'refus')"%A.evaluate("bkGet().id")); ok(r=='refus','serveur : Paul ne peut plus l’enregistrer')
    # arrêter le partage
    A.evaluate("bsStop()"); A.wait_for_timeout(1200)
    ok(not A.evaluate("!!bkGet().sid") and db("select deleted::text from shared_books")=='true','arrêter le partage : le livre redevient privé')
    B.screenshot(path=OUT+'bookshare_390.png')
    ok(not A.errs and not B.errs,'pas d’erreur JS '+str((A.errs+B.errs)[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
