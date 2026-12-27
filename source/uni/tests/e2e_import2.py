# import amélioré : livres réels, liste des recettes trouvées, tout enregistrer, liens entre recettes, texte collé, Word
import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
U='/mnt/user-data/uploads/'; STAGE=U+'44cdb4b2-Recettes_corrigees.pdf'; EMP=U+'6926c027-Cours_empois_book.pdf'
T='/home/claude/t/imp2/'; os.makedirs(T,exist_ok=True)
def lot(pg,ms=40000): pg.wait_for_function("(()=>{var e=document.getElementById('ri-lot');return e&&e.style.display==='block'})()",timeout=ms); pg.wait_for_timeout(300)
Q="__impT.state().q.map(d=>[d.name,d.lines.filter(l=>!l.subName).map(l=>l.name+'|'+l.qty+'|'+l.unit),d.subs.map(s=>s.name),!!(d.check&&d.check.ok),d.pcs])"
REC="""n=>{var r=recipes.find(x=>x.name===n); return r&&{pcs:r.pcs||0,w:Math.round(recWeight(r.id)*1e4)/1e4,notes:r.notes,items:r.items.map(i=>i.type==='recipe'?'>'+recipes.find(x=>x.id===i.refId).name+'|'+Math.round(recWeight(i.refId)*i.qty*1000)/1000:ingredients.find(x=>x.id===i.refId).name+'|'+i.qty+'|'+i.unit)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=newpage(b,False); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)));
    pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','im2@test.fr'); ok(wait_sync(pg,15000),'connecté')
    pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-pdf',STAGE); lot(pg); q=pg.evaluate(Q); N=[x[0] for x in q]
    ok(len(q)==23,'livre de stage : 23 recettes '+str(len(q))); ok(all(x in N for x in ['Burger Morteau','Hot dog Mornay','Hot dog classique','Béchamel','Sauce Mornay','Mayonnaise tomates séchées','Pâte levée feuilletée','Ciabatta aux olives']),'noms exacts '+str(N))
    ok(all(x[3] for x in q),'totaux vérifiés %d'%sum(x[3] for x in q)); ok(N.index('Béchamel')<N.index('Sauce Mornay')<N.index('Hot dog Mornay') and N.index('Mayonnaise')<N.index('Mayonnaise tomates séchées')<N.index('Burger Morteau'),'les bases d’abord')
    bm=[x for x in q if x[0]=='Burger Morteau'][0]; ok(bm[4]==15 and any('1.5|kg' in l for l in bm[1]),'colonne × 15 pièces '+str(bm))
    ok('utilise Ciabatta et ciabatta aux olives' in pg.inner_text('.lot-r:has(input[aria-label="Choisir Ciabatta aux olives"])'),'pâte de ciabatta nature reliée à la bonne recette'); pg.screenshot(path=OUT+'imp2_liste.png'); ok(pg.locator('.lot-r').count()==23 and 'les 23 recettes' in pg.inner_text('#lot-go'),'liste à cocher')
    # ouvrir une recette qui dépend d'une autre
    i=N.index('Sauce Mornay'); pg.click('.lot-r:nth-child(%d) .lot-b'%(i+1)); pg.wait_for_timeout(300); t=pg.inner_text('#imp-bar'); ok('Béchamel' in t and 'tombe juste' in t and pg.input_value('#r-name')=='Sauce Mornay','éditeur : dépendance et total '+t[:300])
    pg.click('#imp-bar a:has-text("reli")'); pg.wait_for_timeout(700); it=pg.evaluate("recItems.map(i=>i.type)"); ok(it[0]=='recipe' and pg.evaluate("recipes.some(r=>r.name==='Béchamel'&&!r._imp)"),'Béchamel enregistrée et reliée '+str(it)); pg.screenshot(path=OUT+'imp2_edit.png')
    pg.click('#imp-bar button:has-text("Voir la liste")'); pg.wait_for_timeout(300); ok(pg.locator('.lot-r.done').count()==1,'retour à la liste, une enregistrée')
    pg.evaluate("goPage('catalogue')"); pg.evaluate("goPage('rec-import')"); pg.wait_for_timeout(200); pg.evaluate("RIMP.resumeDraft()"); lot(pg); ok(pg.locator('.lot-r').count()==23,'import repris sur la liste')
    pg.click('#lot-go'); pg.wait_for_function("CUR==='recettes'",timeout=60000); pg.wait_for_timeout(500)
    R=lambda n:pg.evaluate(REC,n); ok(pg.evaluate("recipes.filter(r=>r.source&&/corrig/i.test(r.source.fileName)).length")>=23,'tout enregistré'); ok(pg.evaluate("recipes.filter(r=>r._imp).length+ingredients.filter(r=>r._imp).length")==0,'aucun brouillon restant')
    r=R('Burger Morteau'); ok(r['pcs']==15 and abs(r['w']-2.4)<.002 and any(x.startswith('>Mayonnaise tomates séchées|0.3') for x in r['items']) and 'Couper le bun' in r['notes'],'Burger Morteau '+str(r))
    r=R('Hot dog Mornay'); ok(abs(r['w']-2.25)<.002 and '>Sauce Mornay|0.75' in r['items'] and 'Inciser' in r['notes'] and 'moutarde' not in r['notes'] and 'Composition' not in r['notes'],'Hot dog Mornay '+str(r))
    r=R('Béchamel'); ok(abs(r['w']-2.46)<.002 and len(r['items'])==6 and 'Réaliser le roux' in r['notes'] and 'TOTAL' not in r['notes'],'Béchamel '+str(r))
    r=pg.evaluate("recipes.find(r=>/^Tradition sur levain/.test(r.name)).name"); r=R(r); ok(abs(r['w']-1.825)<.002 and 'Pétrissage : 8 minutes en 1re vitesse puis 2 minutes en 2e vitesse.' in r['notes'],'Tradition, base 1 kg, procédé en étapes '+str(r))
    # deuxième passage : tout existe déjà
    pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-pdf',STAGE); lot(pg); ok(pg.locator('.lot-r .ri-badge:has-text("Existe déjà")').count()==23 and pg.evaluate("document.getElementById('lot-go').disabled"),'doublons signalés, non cochés'); pg.evaluate("RIMP.abandon()"); pg.wait_for_timeout(200)
    # empois
    pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-pdf',EMP); lot(pg); q=pg.evaluate(Q); ok(len(q)==14 and all(x[3] for x in q),'cours empois : 14 recettes, totaux justes'); pg.evaluate("RIMP.lotAll(true)")
    pg.click('#lot-go'); pg.wait_for_function("CUR==='recettes'",timeout=60000); r=R('Pain au maïs chorizo'); ok(abs(r['w']-4.01)<.003 and any(x.startswith('>Tradition sur levain') for x in r['items']) and any('Empois de maïs' in x and x.startswith('>') for x in r['items']),'Pain au maïs chorizo relié '+str(r)); ok(len(R('Pesto')['items'])==7,'Pesto complet')
    # texte collé
    def paste(t):
        pg.evaluate("goPage('rec-import')"); pg.click('#ri-txt'); pg.wait_for_timeout(200); pg.fill('#paste-t',t); pg.click('#m-paste .btn-gold'); pg.wait_for_timeout(1300)
    paste("Brioche du dimanche\n\nIngrédients :\nFarine T45 1 kg\n500 g d’œufs\nSel : 20 g\n120g de sucre\nBeurre - 500 g\nLevure 40 g\n\nPréparation :\n1. Pétrir 12 minutes en 2e vitesse.\n2. Ajouter 200 g de beurre à la fin.\nCuisson : 25 minutes à 170 °C")
    v=pg.evaluate("[document.getElementById('r-name').value,recItems.map(i=>ingredients.find(x=>x.id===i.refId).name+'|'+i.qty+'|'+i.unit),document.getElementById('r-notes').value]"); ok(v[0]=='Brioche du dimanche' and [x.split('|',1)[1] for x in v[1]]==['1|kg','500|g','20|g','120|g','500|g','40|g'] and 'Ajouter 200 g' in v[2] and 'Cuisson : 25' in v[2],'texte collé '+str(v)); pg.evaluate("RIMP.abandon()")
    paste("Pain de seigle\nFarine de seigle\t800 g\nEau\t700 g\nSel\t18 g\nPoolish :\nFarine T65\t200 g\nEau\t200 g\nLevure\t1 g\nMélanger puis cuire à 250 °C.\n\nCookies\nPour 12 pièces\nBeurre 200 g\nSucre 150 g\n2 œufs\nFarine 300 g\nTOTAL 650 g\nCuire 12 min.")
    lot(pg); q=pg.evaluate(Q); ok([x[0] for x in q]==['Pain de seigle','Cookies'] and q[0][2]==['Poolish'] and len(q[1][1])==4 and q[1][3] and q[1][4]==12,'deux recettes collées '+str(q)); pg.screenshot(path=OUT+'imp2_texte.png'); pg.evaluate("RIMP.abandon()")
    # Word : export de l'appli puis réimport
    for n in ('Burger Morteau','Pain au maïs chorizo'):
        with pg.expect_download(timeout=60000) as d: pg.evaluate("n=>exRec(recipes.find(r=>r.name===n),'docx')",n)
        f=T+n[:4]+'.docx'; d.value.save_as(f); pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-doc',f); pg.wait_for_timeout(2500); q=pg.evaluate("(__impT.state().q||[__impT.state().d]).map(d=>[d.name,d.lines.map(l=>l.name+'|'+l.qty+'|'+l.unit+'|'+l.subName),d.check])"); w=[x for x in q if x[0]==n]; print(q); ok(w and len([l for l in w[0][1] if l.endswith('|')])>=len(pg.evaluate(REC,n)['items'])-1,'Word réimporté : '+n); pg.evaluate("RIMP.abandon()")
    ok(not errs,'aucune erreur JS '+str(errs[:3]))
    m=newpage(b,True); m.goto(APP); m.wait_for_timeout(1200); gate_server(m); signup(m,'Mob','im3@test.fr'); db("update profiles set status='active'"); m.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); m.wait_for_timeout(2500); m.evaluate("goPage('rec-import')"); m.wait_for_timeout(200); m.screenshot(path=OUT+'imp2_m0.png'); m.set_input_files('#ri-f-pdf',STAGE); lot(m); m.screenshot(path=OUT+'imp2_m.png'); ok(m.evaluate("document.documentElement.scrollWidth")<=391,'390 px sans débord')
    b.close()
print('%d/%d PASS'%(res['p'],res['p']+res['f']) if 'p' in res else res)
