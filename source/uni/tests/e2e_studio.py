# atelier du livre : étapes, aperçu en direct, styles, impression, contenu, pièces à réaliser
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
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); m='st%d@t.fr'%mob; signup(pg,'Emma',m); db("update profiles set status='active'"); pg.reload(); pg.wait_for_timeout(2500); wait_sync(pg,15000); pg.evaluate("document.querySelectorAll('.ov.show').forEach(e=>e.classList.remove('show'))")
        pg.evaluate("""()=>{LS.setItem('v4_bk_ok','1');recipes.push({id:'r3',name:'Croissant',cat:'Viennoiseries',image:'',notes:'Façonner, cuire 180°C.',items:[{id:'y1',type:'recipe',refId:recipes[1].id,qty:0.5,unit:'u'},{id:'y2',type:'ingredient',refId:ingredients[2].id,qty:50,unit:'g'}],createdAt:now()});persist();var x=bkNew('Stage Tours',false);bkOpen(x.id)}"""); pg.wait_for_timeout(600)
        if mob: ok(not pg.is_visible('#bka-pv') and pg.is_visible('#bk-t-prev'),'téléphone : aperçu dans son onglet')
        else: ok('apparaîtra ici' in pg.inner_text('#bka-pg'),'livre vide : message dans l’aperçu')
        pg.evaluate("(()=>{var x=bkGet();x.items=[{id:recipes[0].id,m:1},{id:'r3',m:1}];bkSave(x);renderLivre(true)})()"); pg.wait_for_timeout(300)
        if mob: pg.click('#bk-t-prev')
        ok(dl(pg),'aperçu : vraies pages dessinées'); n0=pg.evaluate(N); ok(n0==5,'5 pages : couverture, sommaire, 2 fiches, sous-recette (%d)'%n0)
        if mob: pg.screenshot(path=OUT+'studio_prev390.png'); ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'390 px sans débord'); pg.click('#bk-t-items')
        # étapes
        ok(pg.locator('.bka-st [role=tab]').count()==5,'5 étapes'); pg.click('.bka-st [data-s=cnt]'); ok(pg.is_visible('#bka-cnt') and not pg.is_visible('#bk-pane-items'),'étape Contenu'); pg.click('.bka-p[data-s=cnt] .bka-nx .btn-beige'); ok(pg.is_visible('#bka-sty'),'bouton suivant : Style')
        # contenu
        pg.click('.bka-st [data-s=cnt]'); pg.click("#bka-cnt label:has-text('Sommaire')"); pg.click("#bka-cnt label:has-text('Procédé')"); pg.click("#bka-cnt label:has-text('Allergènes')"); t=pg.evaluate(TXT); f=' '.join(t)
        ok(len(t)==4 and 'Sommaire' not in f and 'Procédé' not in f and 'Allergènes' not in f,'sommaire, procédé et allergènes retirés'); pg.click("#bka-cnt label:has-text('Sommaire')"); pg.click("#bka-cnt label:has-text('Procédé')"); pg.click("#bka-cnt label:has-text('Allergènes')"); f=' '.join(pg.evaluate(TXT)); ok('Sommaire' in f and 'Procédé' in f and 'Allergènes' in f,'remis')
        pg.evaluate("(()=>{var x=bkGet();x.layout=bkWith(x,()=>bkLayout(x,bkExpand(x,bkSorted(x))));x.layoutKnown=x.layout.map(bkKey);bkSave(x)})()"); pg.evaluate("bksSet('toc',false)"); a=len(pg.evaluate(TXT)); pg.evaluate("bksSet('toc',true)"); ok(a==4 and 'Sommaire' in pg.evaluate(TXT)[1],'sommaire remis à sa place même avec des pages organisées'); pg.evaluate("(()=>{var x=bkGet();delete x.layout;bkSave(x)})()")
        # styles
        pg.click('.bka-st [data-s=sty]'); ok(pg.locator('#bka-sty .bka-s').count()==15,'14 styles et « Nouveau style »')
        for k in pg.evaluate("BK_STYLES.map(s=>s.k)"):
            for pr in 'cln':
                x=pg.evaluate("async([k,p])=>{var b=bkGet();b.style=k;b.print=p;bkSave(b);try{var r=await bkBuildBytes();return r.bytes.length}catch(e){return 'ERR '+e.message}}",[k,pr])
                if not isinstance(x,int): ok(False,'style %s %s : %s'%(k,pr,x))
        ok(pg.evaluate("bonPal().ink.join()")==pg.evaluate("(()=>{BK_ST=null;return bonPal().ink.join()})()"),'le style du livre ne touche pas les bons'); pg.click("#bka-sty .bka-s:has-text('Beau livre')"); pg.click("#bka-sty button:has-text('Noir et blanc')"); ok(pg.evaluate("bkGet().style+bkGet().print")=='goutern','style et impression gardés'); f=pg.evaluate(TXT); ok('FICHE TECHNIQUE' not in ' '.join(f) and len(f)>3,'sans bandeau « FICHE TECHNIQUE »')
        pg.click("#bka-sty button:has-text('Couleur')"); pg.click("#bka-sty .bka-s:has-text('Mon thème')"); ok(pg.evaluate("!bkGet().style&&!bkGet().print") and 'FICHE TECHNIQUE' in ' '.join(pg.evaluate(TXT)),'retour à mon thème')
        # couverture
        pg.click('.bka-st [data-s=cov]'); pg.fill('#bka-tag','Concours'); pg.fill('#bka-team','Équipe Quercy'); pg.fill('#bka-year','2026'); f=pg.evaluate(TXT)[0]; ok('CONCOURS' in f and 'Équipe Quercy' in f and '2026' in f,'couverture : mention, équipe, année')
        pg.evaluate("bksPick('moulin')"); ok(pg.evaluate("bksDef(bkGet()).k")=='livret','ancien style remplacé par le plus proche'); ok('CONCOURS' in pg.evaluate(TXT)[0].upper(),'aussi avec un autre style'); pg.evaluate("bksPick('')")
        # pièces à réaliser
        pg.click('.bka-st [data-s=rec]'); pg.click('.bka-pc[data-pc="r3"] .bka-pa'); pg.wait_for_timeout(100); i=pg.locator('.bka-pc[data-pc="r3"] input'); i.nth(0).fill('40'); i.nth(0).dispatch_event('change'); i=pg.locator('.bka-pc[data-pc="r3"] input'); i.nth(1).fill('80'); i.nth(1).dispatch_event('change'); pg.wait_for_timeout(150)
        ok('3,2 kg' in pg.inner_text('.bka-pc[data-pc="r3"]'),'40 × 80 g = 3,2 kg'); w=pg.evaluate("recWeight('r3')"); t=pg.evaluate(TXT); c=[x for x in t if 'Croissant' in x and 'À réaliser' in x and 'Base' in x]; ok(len(c)==1 and '40 × 80 g' in c[0],'fiche : colonnes Base et À réaliser'); s=[x for x in t if 'Pâte Croissant' in x and 'FICHE' in x and 'Base' not in x]
        need=pg.evaluate("recWeight(recipes[1].id)")*.5*3.2/w; ok(any(('%.3f'%need).rstrip('0').rstrip('.').replace('.',',')[:4] in x for x in s),'sous-recette : quantité des pièces à réaliser (%.3f kg)'%need)
        n=pg.evaluate("(()=>{var o=bkMakeBon();var r=o.recs.find(x=>x.id==='r3');return r.m})()"); ok(abs(n-3.2/w)<.01,'bon d’économat : quantités des pièces à réaliser ×%.2f'%n); pg.evaluate("goPage('livre');bkOpen(bkAll()[0].id)"); pg.wait_for_timeout(500)
        ok(pg.evaluate("bkGet().items.find(x=>x.id==='r3').pcs[0].n")==40,'gardé après réouverture')
        # aperçu suit les changements, touche une page
        if mob: pg.click('#bk-t-prev')
        dl(pg); q=pg.evaluate(N); pg.evaluate("bksSet('toc',false)"); pg.wait_for_timeout(2500); ok(pg.evaluate(N)==q-1,'aperçu mis à jour tout seul'); pg.evaluate("bksSet('toc',true)"); pg.wait_for_timeout(2500)
        pg.locator('#bka-pg .bka-1 .bka-go').first.click(); pg.wait_for_function("BPE.on&&!BPE.run&&BPE.R",timeout=20000); ok('Couverture' in pg.inner_text('#bpe-n'),'toucher la couverture : elle s’ouvre en blocs'); pg.evaluate("bpeClose()"); pg.wait_for_timeout(600)
        pg.evaluate("bksOpen(BKS.ranges.find(x=>BKS.lay[x.e].k==='rec').from)"); pg.wait_for_function("BPE.on&&!BPE.run&&BPE.R",timeout=20000); pg.locator('.bpe-t button',has_text='Recette').click(); pg.wait_for_timeout(300); ok(pg.is_visible('#m-bkedit'),'toucher une fiche, puis « Recette » : la modifier'); pg.evaluate("closeMod('m-bkedit');bpeClose()"); pg.wait_for_timeout(600)
        if not mob:
            w0=pg.evaluate("document.getElementById('bka-pv').offsetWidth"); pg.focus('#bka-dv'); [pg.keyboard.press('ArrowLeft') for _ in range(3)]; ok(pg.evaluate("document.getElementById('bka-pv').offsetWidth")>w0,'séparation déplacée au clavier'); bx=pg.locator('#bka-dv').bounding_box(); pg.mouse.move(bx['x']+6,bx['y']+300); pg.mouse.down(); pg.mouse.move(bx['x']+200,bx['y']+300,steps=5); pg.mouse.up(); ok(pg.evaluate("document.getElementById('bka-pv').offsetWidth")<w0,'et à la souris'); z=pg.evaluate("document.querySelector('.bka-1').offsetWidth"); pg.evaluate("document.getElementById('bka-z').value=60;bksZoom(60)"); pg.wait_for_timeout(400); ok(pg.evaluate("document.querySelector('.bka-1').offsetWidth")<z,'zoom')
        pg.evaluate("bk2Freeze()"); pg.wait_for_timeout(300); pg.evaluate("bksPc('r3',0,'n','99')"); ok(pg.evaluate("bkGet().items.find(x=>x.id==='r3').pcs[0].n")==40,'édition figée : pièces protégées'); ok(sync(pg),'livre synchronisé'); ok(db("select data->'cover'->>'team' from user_docs where kind='bk' and not deleted and user_id=(select id from auth.users where email='%s')"%m)=='Équipe Quercy','réglages envoyés au serveur')
        # hors connexion : message, pas d'erreur
        pg.evaluate("BK.cur=null;renderLivre()"); pg.wait_for_timeout(200); ok(pg.locator('.bka-mini').count()==1,'liste : petite couverture'); ok(not pg.errs,'aucune erreur JS '+str(pg.errs[:3])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
