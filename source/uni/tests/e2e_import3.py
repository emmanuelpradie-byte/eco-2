import os
# import : documents réels envoyés par Emmanuel (PDF de concours, livres, Word, Excel)
import glob
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import shutil, re as _re
def f(k):
    p=glob.glob('/mnt/user-data/uploads/'+k)[0]; os.makedirs('/tmp/imp3',exist_ok=True); q='/tmp/imp3/'+_re.sub(r'^[0-9a-f]{8}-','',os.path.basename(p)); shutil.copyfile(p,q); return q
Q="__impT.state().q.map(d=>({n:d.name,ok:d.check?d.check.ok:null,pcs:d.pcs,m:d.lines.filter(l=>!l.subName).map(l=>(l.originalName||l.name)+'|'+l.qty+'|'+l.unit),s:d.subs.map(s=>s.name),all:d.lines.length,p:d.process.map(x=>x.text)}))"
REC="n=>{var r=recipes.find(x=>x.name===n); return r&&{w:Math.round(recWeight(r.id)*1e4)/1e4,pcs:r.pcs||0,notes:r.notes,items:r.items.map(i=>i.type==='recipe'?'>'+recipes.find(x=>x.id===i.refId).name:ingredients.find(x=>x.id===i.refId).name)}}"
with sync_playwright() as p:
    b=p.chromium.launch(); pg=newpage(b,False); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','im3b@test.fr'); ok(wait_sync(pg,15000),'connecté')
    def imp(k,sel='#ri-f-pdf'):
        pg.evaluate("goPage('rec-import')"); pg.set_input_files(sel,f(k)); pg.wait_for_function("(()=>{var e=document.getElementById('ri-lot');return e&&e.style.display==='block'})()",timeout=90000); pg.wait_for_timeout(300); return {x['n']:x for x in pg.evaluate(Q)}
    def save():
        pg.evaluate("RIMP.lotAll(true)"); pg.click('#lot-go'); pg.wait_for_function("CUR==='recettes'",timeout=90000); pg.wait_for_timeout(300)
    drop=lambda:(pg.evaluate("RIMP.abandon()"),pg.wait_for_timeout(200))
    q=imp('dfea*.pdf'); ok(len(q)>=21 and sum(x['ok'] is True for x in q.values())>=20,'Franche-Comté : %d recettes, %d totaux justes'%(len(q),sum(x['ok'] is True for x in q.values())))
    t=q['Pain de tradition française CRC']; ok('Farine de tradition|1000|g' in t['m'] and not any('|100|g' in x for x in t['m']),'% du boulanger ignorés '+str(t['m'])); ok(q['Galettes des Rois : La voie lactée']['s']==['Crème pâtissière','Frangipane','Pâte d’amande vanille','Pâte'],'galette sur trois pages '+str(q['Galettes des Rois : La voie lactée']['s']))
    pg.screenshot(path=OUT+'imp3_fc.png'); save(); R=lambda n:pg.evaluate(REC,n); r=R('Galettes des Rois : La voie lactée'); ok(r and abs(r['w']-(.188+1.04+.453+1.639+.006))<.004 and len(r['items'])==4 and all(i[0]=='>' for i in r['items']),'galette enregistrée en 4 préparations '+str(r and (r['w'],r['items']))); r=R('Ciabatta'); ok(r['pcs']==5 and abs(r['w']-2.118)<.002 and 'Pétrissage : 3 min en 1ère vitesse, 5 min en 2ème vitesse' in r['notes'],'Ciabatta : 5 pièces, « 1ère » bien écrit')
    q=imp('28e7*.pdf'); ok(len(q)>=26 and sum(x['ok'] is True for x in q.values())>=17,'Nouvelle-Aquitaine (texte espacé) : %d recettes'%len(q)); t=q['Pain de tradition française CRC']; ok('Farine de tradition française T65|1000|g' in t['m'] and 'Bassinage|35|g' in t['m'],'« 1000 g de farine » lu, fourchette 30 à 40 g '+str(t['m'])); ok('Rafraichi de levain dur de seigle' in q and not any('DEPOIVRE' in n for n in q),'levains séparés, CV ignorés'); drop()
    q=imp('78d7*.pdf'); ok(len(q)>=26 and 'La fusée' in q and q['La fusée']['s'][:3]==['Pâte à cigarette','Gelée framboise tourbillon','Crème framboise'] and any('Laminage' in s for s in q['La fusée']['p']),'Occitanie : %d recettes, suite de page rattachée'%len(q)); drop()
    q=imp('d1b7*.pdf'); ok(len(q)>=21 and 'Bassinage|65|g' in q['Tradition Française']['m'] and q['Sarrasin']['m'][1].startswith('Farine de sarrasin|200') and not any('ngrédients' in m for x in q.values() for m in x['m']),'Stage national : %d recettes, en-têtes écartés'%len(q)); drop()
    q=imp('16_*.pdf'); ok(len(q)>=28 and 'Le soleil coco-framboise' in q and len(q['Le soleil coco-framboise']['s'])==5,'Coupe de France : %d recettes'%len(q)); drop()
    q=imp('7f5b*.pdf'); ok(len(q)>=95 and 'Levain dur' in q,'livre de 246 pages : %d recettes'%len(q)); drop()
    q=imp('aaf9*.docx','#ri-f-doc'); ok(len(q)>=9 and 'Farine de tradition|900|g' in q['Pain party']['m'] and q['Pain party']['ok'],'Word Brioche et pain party : %d recettes '%len(q)+str(q['Pain party']['m'])); drop()
    q=imp('ef49*.docx','#ri-f-doc'); ok(len(q)>=12 and 'Roulés raisins revisités' in q and q['Tradition Français']['ok'],'Word Stage national : %d recettes'%len(q)); drop()
    q=imp('f6c8*.xlsx','#ri-f-xls'); ok(len(q)>=25 and sum(x['ok'] is True for x in q.values())>=22,'Excel Cahier : %d recettes, %d totaux justes'%(len(q),sum(x['ok'] is True for x in q.values()))); pg.screenshot(path=OUT+'imp3_xls.png'); save(); r=R('Coupiac'); ok(abs(r['w']-4.018)<.002 and len(r['items'])==7,'Coupiac en kilos '+str(r['w'])); r=R('Viennois'); ok(len(r['items'])==9,'recettes multipliées non dupliquées')
    ok(pg.evaluate("recipes.filter(r=>r._imp).length+ingredients.filter(r=>r._imp).length")==0 and not errs,'aucun brouillon, aucune erreur '+str(errs[:2])); b.close()
print('%d/%d PASS'%(res['p'],res['p']+res['f']) if 'p' in res else res)
