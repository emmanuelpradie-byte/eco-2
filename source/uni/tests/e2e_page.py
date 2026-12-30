# fenêtre d’une recette du livre : blocs à déplacer et à fixer, appui long, polices, éléments, annuler, copier, Word
import re, sys, base64, io, zipfile, xml.dom.minidom
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
def im(c,bg=(238,238,238)):
    m=Image.new('RGB',(700,520),bg); d=ImageDraw.Draw(m); d.ellipse((170,120,530,400),fill=c); d.rectangle((560,60,640,120),fill=c); b=io.BytesIO(); m.save(b,'JPEG',quality=90); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
SEED="""I=>{ window.permOk=()=>true; LS.setItem('v4_bk_ok','1'); ingredients.length=0; recipes.length=0;
 ingredients.push({id:'far',name:'Farine T65',cat:'Farines',unit:'kg',price:1,allergens:[]},{id:'eau',name:'Eau',cat:'Liquides',unit:'kg',price:0,allergens:[]},{id:'sel',name:'Sel',cat:'Épicerie',unit:'kg',price:1,allergens:[]},{id:'inc',name:'Poudre mystère',cat:'Divers',unit:'kg',price:1});
 var R=(id,n,cat,im)=>recipes.push({id:id,name:n,cat:cat,image:im||'',items:[{type:'ingredient',refId:'far',qty:1,unit:'kg'},{type:'ingredient',refId:'eau',qty:.6,unit:'kg'},{type:'ingredient',refId:'inc',qty:.02,unit:'kg'}],notes:'Pétrissage : 10 min.\\nCuisson : 20 min à 230 °C.',createdAt:now(),updatedAt:now()});
 R('tra','Tradition','Boulangerie',I[0]);R('cam','Campagne','Boulangerie',I[1]);R('bri','Brioche','Viennoiserie',I[2]);R('cro','Croissant','Viennoiserie');persist();
 var b=bkNew('Livre du fournil',false);b.sub='Pains et viennoiseries';b.items=['tra','cam','bri','cro'].map(i=>({id:i,m:1}));b.style='nuit';b.show={fam:true,bon:true};b.index={ing:true};bkSave(b);goPage('livre');bkOpen(b.id); }"""
STY=['edition','ble','coupe','nuit','feuillete','gouter','stage','livret','gerbe','cahier','cosmos','carnet','encres']
import json, os
with sync_playwright() as p:
  for mob in ((False,True) if not os.environ.get("MOB") else (os.environ["MOB"]=="1",)):
    print('=====','téléphone' if mob else 'ordinateur'); W=os.environ.get('ENG')=='webkit'; br=(p.webkit if W else p.chromium).launch(); ctx=br.new_context(viewport={'width':390,'height':844} if mob else {'width':1366,'height':900},has_touch=mob,is_mobile=mob,accept_downloads=True); NET=[0]; ctx.route('**/modeles/detourage.onnx',lambda r:r.fulfill(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../modeles/detourage.onnx'),headers={'access-control-allow-origin':'*','content-type':'application/octet-stream'}) if NET[0] else r.abort()); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and 'willReadFrequently' not in m.text and 'modeles' not in m.text and 'access control' not in m.text.lower() and 'access-control' not in m.text.lower() and errs.append(m.text)); pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1200)
    pg.evaluate("("+SEED+")(%s)"%json.dumps([im((150,90,40)),im((190,120,50)),im((120,60,30))])); pg.evaluate("poLibs()"); pg.evaluate("bkBuildBytes().then(()=>1)")
    def setb(js): pg.evaluate("()=>{var b=bkGet();"+js+";bkSave(b)}")
    def ready(): pg.evaluate("bksLive(true)"); pg.wait_for_timeout(300); pg.wait_for_function("BKS.drawn===BKS.seq&&document.querySelectorAll('.bka-1').length>2",timeout=30000); pg.wait_for_timeout(700)
    ph=lambda: pg.evaluate("(bkGetItem(bkGet(),'tra')||{}).ph||null")
    cdp=ctx.new_cdp_session(pg) if mob and not W else None; sy="([t,x,y])=>{if(t==='pointerdown')window.TGT=document.elementFromPoint(x,y);TGT.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y}))}"; at=[0,0]
    def down(x,y): at[:]=[x,y]; pg.evaluate(sy,['pointerdown',x,y]) if mob and W else cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]}) if mob else (pg.mouse.move(x,y),pg.mouse.down())
    def move(x,y): at[:]=[x,y]; pg.evaluate(sy,['pointermove',x,y]) if mob and W else cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]}) if mob else pg.mouse.move(x,y); pg.wait_for_timeout(35)
    def up(): pg.evaluate(sy,['pointerup',*at]) if mob and W else cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}) if mob else pg.mouse.up()
    S='.bpe-b.ph'
    # plus de boutons en double
    pg.evaluate("BKS.off=false;bkTab('items')"); t=pg.evaluate("document.getElementById('bk-side').textContent"); ok(t.count('Page intercalaire')+t.count('Pages intercalaires')<=1 and 'Générer le bon' not in t and 'Organiser les pages' not in t and 'Télécharger (PDF' not in t,'boutons en double retirés')
    ok(pg.evaluate("BK_FMS.length")==2 and 'Atelier' not in pg.evaluate("BK_FMS.join()"),'fiches : une par page ou deux par feuille')
    # polices dans Style
    pg.evaluate("bksStep('sty')"); pg.wait_for_timeout(300); ok(pg.locator('.bkp-r').count()==2,'Style : police des titres et du texte'); pg.locator('.bkp-r').first.click(); pg.wait_for_selector('#m-bkpol.show'); n=pg.locator('#m-bkpol .bkp-o').count(); ok(n>=15,'%d polices avec aperçu'%n); pg.locator('#m-bkpol .bkp-o',has_text='Pacifico').click(); pg.wait_for_timeout(400); ok(pg.evaluate("bkGet().font.t")=='pacifico','police des titres choisie')
    bad=pg.evaluate("async()=>{var o=[];for(var k in BKP_L){var f=BKP_L[k];var id=Array.isArray(f)?f[0]:f.k||k;var b=bkNorm(bkGet());b.font={t:id,x:id};try{var u=await bkwCap(b)}catch(e){o.push(id+' '+e)}}return o}") if not mob else []; ok(not bad,'chaque police passe en PDF et Word %s'%bad[:3])
    setb("b.style='nuit';b.show={fam:false,photo:'b'};b.index=null;b.items.forEach(x=>{delete x.ph;delete x.ly})"); pg.evaluate("bkTab('prev')") if mob else None
    def idle(): pg.wait_for_timeout(150); pg.wait_for_function("()=>BPE.on&&!BPE.run&&!BPE.G&&BPE.B&&BPE.R",timeout=30000); pg.wait_for_timeout(200)
    it=lambda: pg.evaluate("bkGetItem(bkGet(),'tra')"); K=lambda k:'.bpe-b[data-k="%s"]'%k; B=lambda: pg.evaluate("Object.fromEntries(Object.entries(BPE.B).map(([k,r])=>[k,[r.x,r.y,r.w,r.h]]))"); C=lambda k:(lambda b:(b['x']+b['width']/2,b['y']+b['height']/2))(pg.locator(K(k)).bounding_box())
    def drag(k,dx,dy,c=None):
        x,y=C(k)
        if c: r=pg.locator(K(k)+' .'+c).bounding_box(); x,y=r['x']+r['width']/2,r['y']+r['height']/2
        down(x,y); [move(x+dx*i/8,y+dy*i/8) for i in range(1,9)]; up(); idle()
    def hold(k):
        x,y=C(k)
        if mob: down(x,y); pg.wait_for_timeout(650); up(); pg.wait_for_timeout(200)
        else: pg.mouse.click(x,y,button='right'); pg.wait_for_timeout(200)
    mn=lambda t: pg.locator('.bpt-mn button',has_text=t).first.click(); tb=lambda t: pg.locator('.bpe-t button',has_text=t).first.click()
    def over(b,skip=()): L=[k for k in b if k not in skip]; return [(p,q) for i,p in enumerate(L) for q in L[i+1:] if b[p][0]<b[q][0]+b[q][2]-2 and b[q][0]<b[p][0]+b[p][2]-2 and b[p][1]<b[q][1]+b[q][3]-2 and b[q][1]<b[p][1]+b[p][3]-2]
    pg.evaluate("bpeOpen('tra')"); idle(); b0=B(); ok(set(b0)=={'ph','t','i','m','a'} and 'ly' not in it(),'cinq blocs : photo, titre, ingrédients, méthode, allergènes')
    pg.locator(K('m')).click(); drag('m',-30,60); b1=B(); ok(abs(b1['m'][1]-b0['m'][1])>20 and it()['ly']['b']['m']['y'],'méthode déplacée au doigt'); ok(not over(b1),'rien ne se chevauche %s'%over(b1))
    pg.evaluate("bpeSel('m')"); w0=B()['m'][2]; drag('m',-40,0,'se'); ok(B()['m'][2]<w0-20,'coin tiré : le texte se resserre')
    # cadenas
    pg.evaluate("bpeSel('i')"); tb('Fixer'); idle(); f=B()['i']; ok(it()['ly']['b']['i']['k']==1 and pg.locator(K('i')+' em').count()==1,'cadenas fermé'); x,y=C('i'); down(x,y); [move(x+i*6,y+i*6) for i in range(1,7)]; up(); pg.wait_for_timeout(400); ok(B()['i']==f and 'cadenas' in pg.inner_text('#toast'),'bloc fixé : ne bouge pas, message clair')
    drag('m',-120,-20); b=B(); ok(b['i']==f,'on pose un texte dessus : le bloc fixé reste en place'); ok(not over(b),'le reste se range autour %s'%over(b)); pg.evaluate("bpeSel('i')"); tb('Fixé'); idle(); ok('k' not in it()['ly']['b']['i'],'cadenas ouvert')
    # appui long sur un texte
    pg.screenshot(path='/tmp/h1.png'); hold('t'); pg.screenshot(path='/tmp/h2.png'); t=pg.inner_text('.bpt-mn'); ok(all(w in t for w in ('Modifier','Réduire','Agrandir','Police','Gauche','Centre','Droite','Fixer')),'appui long sur le titre : options'); mn('Modifier'); pg.wait_for_selector('#bptx-v'); pg.fill('#bptx-v','Tradition du fournil'); pg.locator('#m-bkptx .btn-gold').click(); idle(); ok(pg.evaluate("bkWith(bkGet(),()=>bkR('tra').name)")=='Tradition du fournil' and pg.evaluate("recipes.find(r=>r.id==='tra').name")=='Tradition','titre changé dans le livre seulement')
    h0=B()['i'][3]; hold('i'); mn('Agrandir'); idle(); ok(it()['ly']['b']['i']['sz']>1 and B()['i'][3]>h0,'texte agrandi'); hold('i'); mn('Police'); pg.wait_for_selector('#m-bkpol.show'); pg.locator('#m-bkpol .bkp-o',has_text='Caveat').click(); idle(); ok(it()['ly']['b']['i']['f']=='caveat','police d’un seul bloc'); hold('m'); mn('Centre'); idle(); ok(it()['ly']['b']['m']['al']=='center','méthode centrée'); hold('m'); mn('Remettre comme avant'); idle(); ok('al' not in it()['ly']['b']['m'],'remettre comme avant')
    hold('m'); mn('Modifier'); pg.wait_for_selector('#m-bkedit.show'); ok(True,'modifier la méthode : la fiche s’ouvre'); pg.evaluate("closeMod('m-bkedit')")
    # éléments
    pg.evaluate("bpeSel(null)"); tb('Ajouter'); pg.wait_for_timeout(150); mn('Note'); pg.wait_for_selector('#m-bkptx.show'); pg.fill('#bptx-v','Four du bas : 5 min de moins'); pg.locator('#m-bkptx .btn-gold').click(); idle(); e=it()['ly']['el']; ok(len(e)==1 and e[0]['s'].startswith('Four'),'note ajoutée'); ok(not over(B()),'posée à une place libre %s %s'%(over(B()),B())); q=e[0]['id']; drag(q,-20,-30); ok(it()['ly']['el'][0]['y']<e[0]['y']-10,'note déplacée')
    for z,c in (('Trait','line'),('Cadre','box')): pg.evaluate("bpeSel(null)"); tb('Ajouter'); pg.wait_for_timeout(150); mn(z); idle(); ok(it()['ly']['el'][-1]['t']==c,z.lower()+' ajouté')
    tb('Supprimer'); idle(); ok(len(it()['ly']['el'])==2,'cadre supprimé')
    # annuler, rétablir, liste
    a=it()['ly']; pg.click('#bpe-u'); idle(); ok(len(it()['ly']['el'])==3,'annuler'); pg.click('#bpe-r'); idle(); ok(it()['ly']==a,'rétablir'); pg.click('#bpe-hi'); pg.wait_for_timeout(200); t=pg.inner_text('.bpt-mn'); ok('Au départ' in t and 'Titre modifié' in t and 'Fixé : Ingrédients' in t,'liste de mes changements'); mn('Au départ'); idle(); ok('ly' not in it() and pg.evaluate("bkWith(bkGet(),()=>bkR('tra').name)")=='Tradition','retour au départ'); pg.evaluate("bpeTo(BPE.H.L.length-1)"); idle(); ok(it()['ly']==a,'et retour à la fin')
    # même mise en page ailleurs
    pg.evaluate("bpeSel(null)"); tb('Copier'); pg.wait_for_timeout(200); pg.locator('#m-gf button',has_text='Seulement').click(); pg.wait_for_timeout(300); c=pg.evaluate("bkGet().items.map(x=>[x.id,!!x.ly,((x.ly||{}).el||[]).length])"); ok(c[1]==['cam',True,0] and c[2][1] is False,'copiée sur la même catégorie, sans les zones %s'%c)
    # appui long directement dans l'aperçu ; faire défiler n'ouvre rien ; ajouter une photo sur la page
    pg.evaluate('bpeClose()'); pg.wait_for_timeout(300); pg.evaluate("bksLive(true)"); pg.wait_for_timeout(400); pg.wait_for_function("BKS.drawn===BKS.seq",timeout=30000); pg.wait_for_timeout(700); PT=lambda i,x,y:pg.evaluate("([i,x,y])=>{var g=BKS.ranges.find(r=>BKS.lay[r.e].id===i),n=document.querySelectorAll('#bka-pg .bka-1')[g.to-1];n.scrollIntoView({block:'center'});var q=n.querySelector('.bka-go').getBoundingClientRect();return [q.left+q.width*x,q.top+q.height*y]}",[i,x,y])
    PT('bri',.5,.3); pg.wait_for_timeout(700); x,y=PT('bri',.5,.25); down(x,y); pg.wait_for_timeout(100); [move(x,y-i*6) for i in range(1,5)]; pg.wait_for_timeout(600); up(); pg.wait_for_timeout(300); mob and ok(not pg.evaluate('!!BPE.on'),'défiler dans l’aperçu n’ouvre rien'); pg.evaluate('bptMenuX();bpeClose()'); pg.wait_for_timeout(1500)
    PT('bri',.5,.3); pg.wait_for_timeout(700); x,y=PT('bri',.5,.25); down(x,y); pg.wait_for_timeout(650); up(); pg.wait_for_function("BPE.on&&BPT.mn",timeout=20000); pg.wait_for_timeout(300); ok(pg.evaluate("BPE.id")=='bri' and pg.evaluate("BPE.sel")=='ph' and 'Recadrer' in pg.inner_text('.bpt-mn'),'appui long sur une photo de l’aperçu : ses options tout de suite'); pg.evaluate("bptMenuX();bpeClose()"); pg.wait_for_timeout(2000); pg.wait_for_function("BKS.drawn===BKS.seq",timeout=30000); pg.wait_for_timeout(600)
    PT('cro',.5,.5); pg.wait_for_timeout(700); q=pg.locator('#bka-pg .bpt-add')
    with pg.expect_file_chooser() as fc: q.first.click()
    fc.value.set_files({'name':'p.jpg','mimeType':'image/jpeg','buffer':base64.b64decode(im((90,60,120)).split(',')[1])}); pg.wait_for_function("bkdHasPh(recipes.find(r=>r.id==='cro'))",timeout=15000); pg.wait_for_timeout(3000); ok(pg.locator('#bka-pg .bpt-add').count()==0 and not pg.evaluate('!!BPE.on'),'photo ajoutée directement sur la page'); pg.evaluate("bpeOpen('tra')"); idle()
    # ouvert puis refermé : l'aperçu suit ; textes complets dans le PDF et dans Word
    pg.click('#bpe-q'); pg.wait_for_timeout(300); ok(pg.locator('#m-bkpe.show').count()==0,'la croix ferme la fenêtre')
    d=pg.evaluate("async()=>{var u=await bkwBook(bkNorm(bkGet())),s='',i;for(i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"); zf=zipfile.ZipFile(io.BytesIO(base64.b64decode(d))); d=zf.read('word/document.xml').decode(); xml.dom.minidom.parseString(d); t=' '.join(re.findall(r'<w:t[^>]*>([^<]*)',d)); ok('Four du bas' in t and '230' in t and 'Farine' in t and 'caveat' in zf.read('word/fontTable.xml').decode()+d,'Word : textes libres, note et police')
    setb("b.fiche='duo';b.layout=null;b.style='nuit'"); pg.evaluate("bksLive(true)"); pg.wait_for_timeout(400); pg.wait_for_function("BKS.fm==='duo'&&BKS.drawn===BKS.seq",timeout=30000); pg.wait_for_timeout(600); n=pg.evaluate("[...Array(9).keys()].find(i=>{var e=bpeDuo(i+1,null);return e&&e.id==='cam'})"); g=pg.locator('#bka-pg .bka-1').nth(n).locator('.bka-go'); g.scroll_into_view_if_needed(); pg.wait_for_timeout(300); q=g.bounding_box(); g.click(position={'x':q['width']*.75,'y':q['height']*.5}); idle(); ok(pg.evaluate('BPE.id')=='tra','deux par feuille : la moitié touchée ouvre sa recette'); pg.evaluate('bpeClose()'); setb('delete b.fiche')
    for k in STY if not mob else ['gouter','cosmos']:   # figer la mise en page du style ne change pas la recette, dans tous les styles
        setb("b.style='%s';b.font=null;b.items.forEach(x=>{delete x.ph;delete x.ly})"%k); pg.evaluate("bpeOpen('bri')"); idle(); b0=B(); IM="document.querySelector('#bpe-pg canvas').toDataURL()"; p0=pg.evaluate(IM); fx=[]
        for q in list(b0): pg.evaluate("k=>{bpeSel(k);bpeLock()}",q); idle(); fx.append(B()==b0 and pg.evaluate(IM)==p0)
        ok(all(fx) and pg.evaluate("Object.values(BPE.B).every(r=>r.k)"),'%s : tout fixer ne change pas un pixel %s'%(k,fx)); pg.evaluate("bpeSel('t');bpeLock();bpePut('x',function(it){bpeFree(it)})"); idle(); b1=B(); ok(set(b0)==set(b1) and all(abs(b0[i][j]-b1[i][j])<4 for i in b0 for j in (0,1,2)),'%s : passer en mode libre ne bouge rien'%k); ok(not over(b1,('ph',) if k=='cosmos' else ()),'%s : pas de chevauchement'%k); pg.evaluate("bpeBack()"); idle(); ok('ly' not in pg.evaluate("bkGetItem(bkGet(),'bri')"),'%s : remettre'%k)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sans débord'); ok(not errs,'aucune erreur JS '+str(errs[:3])); br.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
