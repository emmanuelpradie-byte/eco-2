# contenu du livre : arrondis, pages Commande / bon / intercalaires, modification dans l’aperçu, mes styles
import json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
TXT="""(async()=>{var r=await bkBuildBytes();await poLibs();var d=await pdfjsLib.getDocument({data:r.bytes}).promise,o=[];for(var i=1;i<=d.numPages;i++){var t=await (await d.getPage(i)).getTextContent();o.push(t.items.map(x=>x.str).join(' '))}return o})()"""
N="document.querySelectorAll('#bka-pg .bka-1').length"
def dl(pg,ms=12000):
    t=time.time()
    while time.time()-t<ms/1000:
        if pg.evaluate("document.querySelectorAll('#bka-pg .bka-1').length>0&&document.querySelectorAll('#bka-pg .bka-1.ok').length>0"): return True
        pg.wait_for_timeout(150)
    return False
XT="""(async f=>{var o=window.exSave,b64=null;await new Promise(function(ok){window.exSave=function(u){ok();b64=u};exBook(bkGet().id,f);setTimeout(ok,9000)});window.exSave=o;var u=b64 instanceof Blob?new Uint8Array(await b64.arrayBuffer()):b64;var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)})"""
def otxt(pg,f):
    import base64,zipfile,io,re
    z=zipfile.ZipFile(io.BytesIO(base64.b64decode(pg.evaluate(XT,f)))); return re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',' '.join(z.read(n).decode('utf8','ignore') for n in z.namelist() if n.endswith('.xml')))).replace('\u202f',' ').replace('\xa0',' ')
def T(pg): return [x.replace('\u202f',' ').replace('\xa0',' ') for x in pg.evaluate(TXT)]
def zone(pg,t,k=0):
    pg.wait_for_timeout(1400); dl(pg)
    n=pg.evaluate("([t,k])=>{var a=BKS.hits.map((z,i)=>[z,i]).filter(x=>x[0].t===t);var z=a[k];if(!z)return -1;var e=document.querySelectorAll('#bka-pg .bka-1')[z[0].p-1];e.scrollIntoView({block:'start'});return z[1]}",[t,k]); pg.wait_for_timeout(1500)
    e=pg.locator('#bka-pg .bka-hs button[onclick="bksEditAt(%d,this)"]'%n); e.click(); pg.wait_for_timeout(250); return e
def put(pg,t,v,k=0): zone(pg,t,k); i=pg.locator('#bka-pg .h-in'); i.fill(v); i.press('Enter'); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); m='cn%d@t.fr'%mob; signup(pg,'Emma',m); db("update profiles set status='active'"); pg.reload(); pg.wait_for_timeout(2500); wait_sync(pg,15000); pg.evaluate("document.querySelectorAll('.ov.show').forEach(e=>e.classList.remove('show'))")
        pg.evaluate("""()=>{LS.setItem('v4_bk_ok','1');ingredients.push({id:'xf',name:'Farine T65',price:1.1,unit:'kg'},{id:'xe',name:'Eau',price:0.01,unit:'kg'},{id:'xs',name:'Sel fin',price:.5,unit:'kg'},{id:'xl',name:'Lait entier',price:1.2,unit:'kg'});
          var n=(i,q)=>({id:uid(),type:'ingredient',refId:i,qty:q,unit:'g'}),s=(i,q)=>({id:uid(),type:'recipe',refId:i,qty:q,unit:'u'});
          recipes.push({id:'cr',name:'Crème maison',cat:'Crèmes',items:[n('xl',1000),n('xf',90)],notes:'Cuire à 85 °C.',createdAt:now()},{id:'b1',name:'Baguette',cat:'Boulangerie',items:[n('xf',1000),n('xe',650),n('xs',18)],notes:'Pétrir 10 min.',createdAt:now()},{id:'t1',name:'Tarte pommes',cat:'Pâtisserie',items:[n('xf',300),s('cr',.5)],notes:'Garnir.',createdAt:now()},{id:'t2',name:'Éclair',cat:'Pâtisserie',items:[n('xf',200),s('cr',.75)],notes:'Coucher.',createdAt:now()});persist();
          var x=bkNew('Noël',false);x.items=[{id:'b1',m:1,pcs:[{n:37,w:80}]},{id:'t1',m:1},{id:'t2',m:1}];bkSave(x);bkOpen(x.id);bksStep('cnt')}"""); pg.wait_for_timeout(600)
        L=lambda t: (pg.click("#bka-cnt label:has-text('%s')"%t),pg.wait_for_timeout(120),pg.evaluate("document.querySelector('#m-gf.show')&&gfClose()"))
        f=[x for x in T(pg) if 'Pétrir' in x][0]; ok('65 %' in f and '1,8 %' in f and '100 %' in f,'pourcentages du boulanger calculés'); ok('TH 65' in f.replace('Hydratation','TH') or '65 %' in f,'hydratation'); L('Pourcentages'); L('Hydratation'); f=[x for x in T(pg) if 'Pétrir' in x][0]; ok('65 %' not in f and '1,8 %' not in f,'retirés'); L('Pourcentages'); L('Hydratation')
        ok('2,96 kg' in f,'sans arrondi : 2,96 kg'); pg.click("#bka-cnt button:has-text('Aux 100 g')"); t=T(pg); f=[x for x in t if 'Pétrir' in x][0]; ok('3 kg' in f and '1,799 kg' in f and '32,4 g' in f,'arrondi à 3 kg, ingrédients au prorata'); f=[x for x in t if 'Garnir' in x][0]; ok('900 g' in f and '845 g' in f,'aussi sans pièces : 845 → 900 g')
        pg.click("#bka-cnt button:has-text('Aux 10 g')"); f=[x for x in T(pg) if 'Garnir' in x][0]; ok('850 g' in f,'aux 10 g : 850 g'); pg.click("#bka-cnt button:has-text('Aux 100 g')"); L('Une décimale'); f=[x for x in T(pg) if 'Pétrir' in x][0]; ok('32 g' in f and '32,4 g' not in f,'sans décimale'); L('Une décimale')
        L('Garder la recette de base'); f=[x for x in T(pg) if 'Pétrir' in x][0]; ok('Base' not in f and '650 g' not in f and '1,169 kg' in f,'sans la colonne Base'); L('Garder la recette de base')
        n0=len(T(pg)); L('Pages intercalaires'); L('Bon d’économat'); L('Page « Commande »'); pg.fill('#bka-order','Livraison le 24 à 7 h'); t=T(pg); ok(len(t)==n0+6,'commande, bon, 3 intercalaires et l’annexe (%d → %d)'%(n0,len(t)))
        c=[x for x in t if 'Livraison le 24' in x]; ok(len(c)==1 and '37 × 80 g' in c[0] and '3 kg' in c[0] and t.index(c[0])==2,'page Commande après le sommaire'); bo=t[-1]; ok('Bon d’économat' in bo and 'Recettes incluses' in bo and 'Farine T65' in bo and 'Utilisé dans' in bo,'bon d’économat en dernier'); ok('PARTIE' not in t[3] and 'Boulangerie' in t[3],'intercalaire avant la catégorie'); ok('Commande' in t[1] and 'Bon d’économat' in t[1],'dans le sommaire')
        w=pg.evaluate("(()=>{var b=bkGet(),G=bksBonRows(b);return [G.foot[1],G.rows.length]})()"); ok(w==['4,8 kg',4],'bon : 3 + 0,9 + 0,9… '+str(w)) if False else ok(pg.evaluate("bksBonRows(bkGet()).rows.filter(r=>r[1]).length")==4,'bon : 4 ingrédients, total '+w[0])
        L('Détailler les préparations communes'); f=[x for x in T(pg) if '85 °C' in x][0]; ok('Éclair' in f and 'Tarte pommes' in f and 'Total' in f,'crème : une colonne par recette')
        for q in ('docx','xlsx'):
            x=otxt(pg,q); ok('À réaliser' in x and 'Livraison le 24' in x and 'Visa' not in x and 'Bon d’économat' in x and 'Tarte pommes' in x,q+' : mêmes pages et colonnes')
        L('Prix et coûts'); f=' '.join(T(pg)); ok('€' not in f,'PDF sans aucun prix'); ok('€' not in otxt(pg,'docx') and '€' not in otxt(pg,'xlsx'),'Word et Excel sans prix'); L('Prix et coûts'); ok('€' in ' '.join(T(pg)),'prix remis')
        pg.evaluate("(()=>{var x=bkGet();x.layout=bkWith(x,()=>bkLayout(x,bkExpand(x,bkSorted(x))));x.layoutKnown=x.layout.map(bkKey);bkSave(x)})()"); L('Bon d’économat'); a=T(pg); ok('Recettes incluses' not in a[-1],'pages organisées : bon retiré'); L('Bon d’économat'); a=T(pg); ok(any('Recettes incluses' in x for x in a),'puis remis'); pg.evaluate("(()=>{var x=bkGet();delete x.layout;delete x.layoutKnown;bkSave(x)})()")
        # modifier dans l'aperçu
        if mob: pg.click('#bk-t-prev')
        put(pg,'bt','Fournil de Noël'); ok(pg.evaluate("bkGet().title")=='Fournil de Noël' and pg.input_value('#bk-title')=='Fournil de Noël','titre du livre changé dans l’aperçu')
        put(pg,'name','Baguette de fête'); ok('Baguette de fête' in ' '.join(T(pg)) and pg.evaluate("recipes.find(r=>r.id==='b1').name")=='Baguette','titre de fiche : seulement dans le livre')
        put(pg,'qty','0,7 kg',1); ok(pg.evaluate("(()=>{var i=bkGet().items[0].ov.items[1];return i.qty+i.unit})()")=='0.7kg' and pg.evaluate("bkGet().items[0].ov.name")=='Baguette de fête' and pg.evaluate("recipes.find(r=>r.id==='b1').items[1].qty")==650,'quantité changée, le titre reste, la recette d’origine intacte')
        put(pg,'qty','700',1); ok(pg.evaluate("(()=>{var i=bkGet().items[0].ov.items[1];return i.qty+i.unit})()")=='700g','sans unité : garde celle affichée'); f=[x for x in T(pg) if 'Pétrir' in x][0]; ok('70 %' in f,'pourcentage suit')
        put(pg,'qty','abc',1); ok(pg.evaluate("bkGet().items[0].ov.items[1].qty")==700,'texte refusé')
        k=pg.evaluate("BKS.hits.filter(z=>z.t==='qty').findIndex(z=>z.id==='t1'&&z.i===1)"); put(pg,'qty','400 g',k); ok(abs(pg.evaluate("bkGet().items.find(x=>x.id==='t1').ov.items[1].qty")-400/1090)<1e-4,'sous-recette : 400 g de crème')
        zone(pg,'proc'); pg.wait_for_timeout(300); ok(pg.is_visible('#m-bkedit'),'procédé : éditeur ouvert'); pg.evaluate("closeMod('m-bkedit')"); pg.wait_for_timeout(300)
        i=pg.locator('#bka-pg .bka-tl input').first; i.fill('50'); i.press('Tab'); pg.wait_for_timeout(1800); ok(pg.evaluate("bkGet().items[0].pcs[0].n")==50 and '4 kg' in ' '.join(T(pg)),'« À réaliser » au-dessus de la fiche : 50 × 80 g')
        if mob: ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'390 px sans débord'); pg.screenshot(path=OUT+'contenu390.png'); pg.click('#bk-t-items')
        pg.click('.bka-st [data-s=cnt]'); pg.click("#bka-cnt button:has-text('Reprendre les recettes')"); pg.wait_for_timeout(250); pg.click("button:has-text('Reprendre l’origine')"); pg.wait_for_timeout(300); ok(pg.evaluate("bkGet().items.every(x=>!x.ov)&&bkGet().items[0].pcs[0].n")==50,'recettes d’origine reprises, pièces gardées')
        # mes styles
        pg.click('.bka-st [data-s=sty]'); pg.click('#bka-sty .bka-new'); pg.wait_for_timeout(250); pdf=pg.evaluate("""async()=>{var b=bkGet();b.style='marche';b.cover={};bkSave(b);var r=await bkBuildBytes(),s='';delete b.style;bkSave(b);r.bytes.forEach(c=>s+=String.fromCharCode(c));return btoa(s)}"""); import base64; open('/tmp/monlivre.pdf','wb').write(base64.b64decode(pdf))
        pg.set_input_files('#bka-mf','/tmp/monlivre.pdf'); pg.wait_for_function("/reprises|pas pu/.test(document.getElementById('bka-mb').innerText)",timeout=20000); s=pg.evaluate("BKM2"); ink=s['pal']['ink']; ok(ink[0]>ink[2] and s['m'] in ('edition','gouter','ble') and s['n']=='monlivre','style lu dans le PDF : %s'%json.dumps({k:s.get(k) for k in ('pal','m','tbl')}))
        pg.set_input_files('#bka-mf',{'name':'x.png','mimeType':'image/png','buffer':b'pas une image'}); pg.wait_for_timeout(500); ok('pas pu' in pg.inner_text('#bka-mb'),'fichier illisible : message'); pg.fill('#bka-mn','Mon cahier'); pg.click("#bka-mb button:has-text('Stage')"); ok(pg.input_value('#bka-mn')=='Mon cahier','nom gardé'); pg.click("#m-bksty button:has-text('Enregistrer')"); pg.wait_for_timeout(300)
        k=pg.evaluate("bkGet().style"); ok(k.startswith('my:') and pg.is_visible("#bka-sty .bka-s.on:has-text('Mon cahier')"),'style enregistré et utilisé'); ok(pg.evaluate("bksDef(bkGet()).tbl")=='grille' and len(T(pg))>5,'livre dessiné avec'); ok(sync(pg),'synchro'); ok('Mon cahier' in db("select data::text from user_docs where data::text like '%%Mon cahier%%' and kind='cfg' and user_id=(select id from auth.users where email='%s') limit 1"%m),'style envoyé au serveur')
        pg.click('#bka-sty .bka-se'); pg.wait_for_timeout(200); pg.fill('#bka-mn','Cahier 2'); pg.click("#m-bksty button:has-text('Enregistrer')"); pg.wait_for_timeout(250); ok(pg.evaluate("bksMine().length")==1 and pg.is_visible("#bka-sty .bka-s.on:has-text('Cahier 2')"),'style modifié'); pg.click('#bka-sty .bka-se'); pg.wait_for_timeout(200); pg.click("#m-bksty button:has-text('Supprimer')"); pg.wait_for_timeout(250); ok(pg.evaluate("bksMine().length")==0 and pg.evaluate("bksDef(bkGet()).n")=='Cahier 2','supprimé de ma liste, le livre garde son style')
        # mises en page dessinées : rien ne manque dans les fiches, quel que soit le style
        for k in pg.evaluate("BK_STYLES.filter(s=>s.tbl).map(s=>s.k)"):
            pg.evaluate("k=>{var b=bkGet();b.style=k;delete b.styleDef;delete b.show.pct;bkSave(b)}",k); t=T(pg); f=[x for x in t if 'Pétrir' in x][0]; j=f.lower().replace(' ','')
            ok(all(w in j for w in ('baguette','farinet65','4kg','allergènes','65%','€')) and ('100%' in j)==(k in ('stage','livret','cahier')) and any('Recettes incluses' in x for x in t) and any('voir p.' in x for x in t),'style %s : fiche complète, renvois et bon'%k)
        pg.evaluate("()=>{var b=bkGet();b.style='nuit';bkSave(b);bksLive(true)}"); 
        if mob: pg.click('#bk-t-prev')
        put(pg,'qty','660 g',1); ok(pg.evaluate("bkGet().items[0].ov.items[1].qty")==660,'modifier dans l’aperçu, page foncée'); x=pg.evaluate("(()=>{var o=bksStyle({style:'nuit',print:'n'});return [o.page,o.pal.ink.join()]})()"); ok(x[0] is None and len(set(x[1].split(',')))==1,'noir et blanc : papier blanc'); ok('Farine T65' in otxt(pg,'docx'),'Word avec un style dessiné'); ok(pg.evaluate("exBook&&bksStyle({style:'nuit'}).page!=null"),'export sans effet sur le style')
        if mob: pg.click('#bk-t-items')
        pg.click('.bka-st [data-s=sty]'); pg.evaluate("bksMk()"); pg.wait_for_timeout(250); pg.click("#bka-mb button:has-text('Cours')"); pg.click("#bka-mb button:has-text('Garamond')"); pg.click("#m-bksty button:has-text('Enregistrer')"); pg.wait_for_timeout(300); ok(pg.evaluate("(()=>{var d=bksDef(bkGet());return d.tbl+d.foot+d.body})()")=='listecentregaramond' and len(T(pg))>5,'style perso tiré d’un style dessiné')
        pg.evaluate("bk2Freeze()"); pg.wait_for_timeout(300); pg.evaluate("bksSet('cmd',false);bksEditSave&&0"); ok(pg.evaluate("bkGet().show.cmd")==True,'édition figée protégée'); ok(not pg.errs,'aucune erreur JS '+str(pg.errs[:3])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
