# fiches remplies, notes retirées, détourage au doigt, couverture libre, pages déplacées dans l'aperçu, bon à jour, Word dans le style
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
TXT="async b=>{await poLibs();var d=await pdfjsLib.getDocument({data:(await bkBuildBytes()).bytes}).promise,o=[];for(var i=1;i<=d.numPages;i++){var t=await (await d.getPage(i)).getTextContent();o.push(t.items.map(x=>[x.str,x.transform[5],Math.hypot(x.transform[0],x.transform[1])]))}return o}"
LAY="BKS.lay.map(e=>e.k==='rec'?e.id:e.k==='fam'?'['+e.id+']':'['+e.k+']').join(' ')"
STY=['edition','ble','nuit','feuillete','gouter','stage','livret','gerbe','cahier','cosmos','carnet','encres']
with sync_playwright() as p:
  for mob in (False,True):
    print('=====','téléphone' if mob else 'ordinateur'); br=p.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844} if mob else {'width':1366,'height':900},has_touch=mob,is_mobile=mob,accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and errs.append(m.text)); pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1200)
    pg.evaluate("("+SEED+")(%s)"%__import__('json').dumps([im((150,90,40)),im((190,120,50)),im((120,60,30))])); pg.evaluate("poLibs()")
    def setb(js): pg.evaluate("()=>{var b=bkGet();"+js+";bkSave(b)}")
    if not mob:
        # 1 et 2 : fiches
        for k in STY:
            setb("b.style='%s';b.show={fam:false,photo:'n'};b.index=null"%k); t=pg.evaluate(TXT); n=[(len(x),[y for y in x if 'Cuisson' in y[0]]) for x in t]; f=[x for x in t if any('Tradition' in y[0] or 'TRADITION' in y[0] for y in x) and any('230' in y[0] for y in x)][0]; low=min(y[1] for y in f if y[1]>70); body=max(y[2] for y in f if '230' in y[0]); z='\n'.join(y[0] for x in t for y in x)
            ok(len(t)==6+(0) or len(t)<=8,'%s : une page par fiche (%d)'%(k,len(t))); ok(body>=12.2,'%s : texte agrandi (%.1f pt)'%(k,body)); ok('non renseignés' not in z and 'déduits' not in z,'%s : pas de note technique'%k)
        c=pg.evaluate("bk2Check(bkGet()).map(x=>x.txt).join('|')"); ok('Poudre mystère' in c or 'non renseignés' in c,'avertissement gardé dans le contrôle : '+c[:140])
        # 6 : couverture, toutes les places
        for k in STY:
            r=pg.evaluate("""async k=>{var b=JSON.parse(JSON.stringify(bkGet())),o={};b.style=k;b.show={};b.cover={tag:'Stage',team:'Équipe'};for(const t of bkcTps(b)){b.cover.tp=t;var z=Object.assign({},b,{layout:null,items:b.items.slice(0,2)});await poLibs();var e=await bkExtImages(z),r=bkWith(z,()=>bkPdf(z,bkExpand(z,bkSorted(z)),{ret:true,ext:e}));BK_AUTO={};var c=await (await (await pdfjsLib.getDocument({data:r.bytes}).promise).getPage(1)).getTextContent(),y=c.items.filter(x=>/livre|fournil/i.test(x.str));o[t]=y.length?[y[0].transform[4],y[0].transform[5],Math.min(...c.items.map(x=>x.transform[5])),Math.max(...c.items.map(x=>x.transform[5]))]:null}return o}""",k)
            v=[r[t] for t in r]; ok(all(v) and all(10<x[2] and x[3]<835 for x in v),'%s : titre sur la page, à chaque place'%k)
            if 'h' in r and 'b' in r: ok(r['h'][1]>r['b'][1]+150,'%s : en haut (%d) puis en bas (%d)'%(k,r['h'][1],r['b'][1]))
            if 'g' in r: ok(r['g'][0]<120<r['d'][0],'%s : bandeau à gauche puis à droite'%k)
    setb("b.style='nuit';b.show={fam:true,bon:true};b.index={ing:true};delete b.cover")
    # 5 : détourage
    pg.evaluate("bkdPhAsk('tra')"); pg.wait_for_timeout(300); pg.locator('#m-bkph .bkt-b').click(); pg.wait_for_selector('#bkt-cv'); pg.wait_for_timeout(600); al="(()=>{var c=BKT.cur.M,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return [d[(Math.round(c.height*.17)*c.width+Math.round(c.width*.86))*4+3],d[(Math.round(c.height*.5)*c.width+Math.round(c.width*.5))*4+3]]})()"
    a=pg.evaluate(al); ok(a==[255,255],'produit et morceau en trop détourés '+str(a))
    def draw(P):
        b=pg.locator('#bkt-cv').bounding_box(); v=pg.evaluate("[BKT.cur.v.x,BKT.cur.v.y,BKT.cur.P.width*BKT.cur.v.s,BKT.cur.P.height*BKT.cur.v.s]"); Q=[(b['x']+v[0]+x*v[2],b['y']+v[1]+y*v[3]) for x,y in P]
        if mob:
            c=ctx.new_cdp_session(pg); T=lambda t,q:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':q[0],'y':q[1]}] if q else []}); T('touchStart',Q[0]); [T('touchMove',q) for q in Q[1:]]; T('touchEnd',None)
        else: pg.mouse.move(*Q[0]); pg.mouse.down(); [pg.mouse.move(q[0],q[1],steps=6) for q in Q[1:]]; pg.mouse.up()
        pg.wait_for_timeout(200)
    pg.evaluate("BKT.cur.r=130"); draw([(.79,.14),(.93,.14),(.93,.2),(.79,.2)]); a=pg.evaluate(al); ok(a==[0,255],'« Effacer » : le morceau en trop disparaît, le produit reste '+str(a))
    pg.click('#bkt-bar [title^="Annuler"]'); ok(pg.evaluate(al)[0]==255,'annuler le trait'); pg.click('#bkt-bar [title="Rétablir"]'); ok(pg.evaluate(al)[0]==0,'rétablir')
    pg.click('#bkt-bar button:has-text("Remettre")'); draw([(.86,.17),(.87,.17)]); ok(pg.evaluate(al)[0]==255,'« Remettre » : la partie revient'); pg.evaluate('bktUndo()')
    pg.click('#bkt-bar button:has-text("Entourer")'); draw([(.05,.8),(.2,.8),(.2,.95),(.05,.95),(.05,.8)]); ok(pg.evaluate("(()=>{var c=BKT.cur.M,d=c.getContext('2d').getImageData(Math.round(c.width*.12),Math.round(c.height*.88),1,1).data;return d[3]})()")==255,'« Entourer » : l’intérieur du tour est gardé'); pg.evaluate('bktUndo()')
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sans débord'); pg.locator('#m-bkcut .btn-gold').click(); pg.wait_for_timeout(300); ok(pg.evaluate("bkGetItem(bkGet(),'tra').ph.m.t.length")==1,'correction gardée dans le livre')
    r=pg.evaluate("async()=>{var b=bkGet();await bkExtImages(b);var r=bkR('tra'),e=BKD_IM[r.image],m=bkvMask(await bkvImg(e.s)),u=e.t[Object.keys(e.t)[0]],n=!!MB.al[u];return [m.man,m.x+m.w,m.ed,n]}"); ok(r[0]==1 and r[1]<.8 and r[3],'le livre utilise le détourage corrigé '+str(r))
    pg.evaluate("bktOpen('tra')"); pg.wait_for_selector('#bkt-cv'); pg.wait_for_timeout(500); ok(pg.evaluate("BKT.cur.T.length")==1,'réouverture : le trait est là'); pg.click('#bkt-bar .bk-ck'); pg.evaluate('bktClose()'); pg.wait_for_timeout(200); ok('Garder tes corrections' in pg.inner_text('#m-gf'),'question avant de quitter'); pg.click('#m-gf .btn-gold'); pg.wait_for_timeout(300)
    ok(pg.evaluate("bkGetItem(bkGet(),'tra').ph.m.no")==1 and pg.evaluate("(async()=>{await bkExtImages(bkGet());return bkvMask(await bkvImg(BKD_IM[bkR('tra').image].s))})()") is None,'« Garder la photo entière »'); pg.evaluate("bkdPhAll()"); ok(pg.evaluate("!!bkGetItem(bkGet(),'tra').ph.m"),'« Toutes les recettes » garde la correction')
    # 6 : fenêtre de réglage
    pg.evaluate("bkcOpen()"); pg.wait_for_function("(document.getElementById('bkc-i')||{}).naturalWidth>200",timeout=20000); s0=pg.get_attribute('#bkc-i','src'); b=pg.locator('#bkc-i').bounding_box(); x,y=b['x']+b['width']/2,b['y']+b['height']/2
    pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+24,y+16,steps=4); pg.mouse.up(); pg.evaluate("bkcZ(1.5)"); pg.click('#bkc-bar button:has-text("En bas")'); pg.wait_for_function("!BKC.cur.run&&!BKC.cur.more",timeout=20000); z=pg.evaluate("BKC.cur.z"); ok(z['x']>.02 and z['y']>.01 and z['s']==1.5 and pg.get_attribute('#bkc-i','src')!=s0,'photo déplacée et agrandie en direct '+str(z))
    pg.locator('#m-bkcov .btn-gold').click(); pg.wait_for_timeout(300); c=pg.evaluate("bkGet().cover"); ok(c['tp']=='b' and c['z']['s']==1.5,'couverture enregistrée '+str(c)); pg.evaluate("bkCovSet('auto','cam')"); ok(pg.evaluate("!bkGet().cover.z"),'autre photo : cadrage neuf')
    # 7 : aperçu
    if mob: pg.evaluate("bkTab('prev')")
    pg.evaluate("bksLive(true)"); pg.wait_for_function("BKS.pages>8&&BKS.lay&&document.querySelectorAll('.bmv').length>8",timeout=30000); pg.wait_for_timeout(1500); l0=pg.evaluate(LAY); i=pg.evaluate("BKS.lay.findIndex(e=>e.id==='cam')"); pg.locator('.bmv[data-e="%d"] [data-d="1"]'%i).click(); pg.wait_for_timeout(200); l1=pg.evaluate(LAY); ok(l1!=l0 and l1.index('tra')<l1.index('cam'),'page descendue tout de suite : '+l0+' → '+l1)
    pg.wait_for_timeout(2500); ok(pg.evaluate(LAY)==l1,'aperçu redessiné : même ordre'); pg.evaluate("document.querySelector('#toast .tu')&&document.querySelector('#toast .tu').click()"); pg.wait_for_timeout(1800); ok(pg.evaluate(LAY)==l0,'annuler')
    i=pg.evaluate("BKS.lay.findIndex(e=>e.id==='cam')"); pg.evaluate("i=>bmvAsk(i)",i); pg.wait_for_timeout(250); pg.click('.bmv-c button:has-text("Viennoiserie")'); pg.wait_for_timeout(300); ok(pg.evaluate("bkGet().recCat.cam")=='Viennoiserie' and pg.evaluate("recipes.find(r=>r.id==='cam').cat")=='Boulangerie','autre catégorie, dans ce livre seulement'); pg.wait_for_timeout(2200)
    # détourer depuis l'aperçu, dans tous les styles
    for k in (['stage','carnet'] if mob else STY):
        setb("b.style='%s';b.show={fam:true,bon:true};b.items.forEach(x=>delete x.ph)"%k); pg.evaluate("bksLive(true)"); pg.wait_for_function("k=>BKS.nh&&bksDef(bkGet()).k===k&&document.querySelectorAll('.bkt-g').length>2&&BKS.drawn===BKS.seq",arg=k,timeout=30000); pg.wait_for_timeout(500); n=pg.evaluate("[document.querySelectorAll('.bka-1:first-child .bkt-add').length,[...document.querySelectorAll('.bka-1:not(:first-child) .bkt-add')].filter(e=>e.textContent==='Détourer').length]"); ok(n==[2,3],'%s : « Détourer » sur la couverture et sur les 3 photos %s'%(k,n))
        pg.evaluate("[...document.querySelectorAll('.bkt-add[onclick*=bktOpen]')].find(e=>e.getAttribute('onclick').includes('tra')).click()"); pg.wait_for_selector('#bkt-cv'); pg.wait_for_timeout(400); pg.locator('#m-bkcut .btn-gold').click(); pg.wait_for_timeout(200)
        c=pg.evaluate("async()=>{var b=bkGet();await bkExtImages(b);var o=BK_ST;BK_ST=bksStyle(b);try{var u=bkdIm(bkR('tra').image)}finally{BK_ST=o}var i=await bkvImg(u),c=bkvCv(i.naturalWidth,i.naturalHeight),x=c.getContext('2d');x.drawImage(i,0,0);var d=x.getImageData(20,i.naturalHeight-20,1,1).data;return [[d[0],d[1],d[2]],bktUses(b)]}"); u=c[1]; ok(u or max(abs(v-238) for v in c[0])>8,'%s : fond de la photo enlevé %s'%(k,c))
    pg.evaluate("bksLive(true)"); pg.wait_for_timeout(1800); q=pg.locator('.bkt-add[onclick*="bktAdd"]'); ok(q.count()==1 and q.inner_text()=='Ajouter une photo','recette sans photo : « Ajouter une photo »')
    with pg.expect_file_chooser() as fc: pg.evaluate("document.querySelector('.bkt-add[onclick*=bktAdd]').click()")
    fc.value.set_files({'name':'p.jpg','mimeType':'image/jpeg','buffer':base64.b64decode(im((90,60,120)).split(',')[1])}); pg.wait_for_function("bkdHasPh(recipes.find(r=>r.id==='cro'))",timeout=15000); pg.wait_for_timeout(2500); ok(pg.locator('.bkt-add[onclick*="bktAdd"]').count()==0 and pg.evaluate("[...document.querySelectorAll('.bkt-add[onclick*=bktOpen]')].some(e=>e.getAttribute('onclick').includes('cro'))"),'photo ajoutée à la recette, « Détourer » apparaît')
    setb("b.style='nuit';b.show={fam:true,bon:true}"); pg.evaluate("bksLive(true)"); pg.wait_for_timeout(2500)
    # 8 : bon à jour
    pg.evaluate("bkdBonSave()"); pg.wait_for_timeout(1500); ok(pg.locator('#bbn').count()==0,'bon à jour : rien à signaler'); pg.evaluate("orders.find(o=>o.id===bkGet().bonId).items.push({id:'zz',ingId:'sel',qty:.5,cost:.5});persist()")
    setb("b.items.find(x=>x.id==='bri').m=3"); pg.wait_for_selector('#bbn',timeout=15000); ok('plus à jour' in pg.inner_text('#bbn') and 'ingrédients à une autre quantité' in pg.inner_text('#bbn'),'livre changé : signalé '+pg.inner_text('#bbn').replace('\n',' ')); pg.locator('#bbn .btn-gold').click(); pg.wait_for_timeout(400); q=pg.evaluate("(()=>{var o=orders.find(o=>o.id===bkGet().bonId);return [o.items.find(i=>i.ingId==='far').qty,!!o.items.find(i=>i.ingId==='sel')]})()"); ok(q==[6,True] and pg.locator('#bbn').count()==0,'bon mis à jour, ajout personnel gardé '+str(q))
    # 10 : mes styles à partir des nouveaux
    pg.evaluate("bksStep('sty')"); 
    for m,n,c in (('nuit','Marbre',{'b':'#14233f','d':'#e8ecf5','ink':'#eef1f8','a':'#c9ced8'}),('cosmos','Cosmos',{'b':'#2a0f2e','ink':'#ffe9dc','a':'#ff8f6b'}),('carnet','Carnet',{'ink':'#20302a','a':'#1d6b4f'}),('encres','Deux encres',{'ink':'#0f5a45','a':'#e2467c','b':'#fff6ee','d':'#ffc2d4'})):
        pg.evaluate("bksMk()"); pg.wait_for_timeout(150); pg.locator('#bka-mb [aria-label="Modèle"] button',has_text=n).click(); pg.fill('#bka-mn','Test '+n); [pg.evaluate("([k,v])=>mysCol(k,v)",[k,v]) for k,v in c.items()]; pg.wait_for_function("document.querySelectorAll('#mys-p img').length===2&&!MYSP.run",timeout=20000); pg.wait_for_timeout(400); pg.click('#m-bksty .btn-gold'); pg.wait_for_timeout(300)
        s=pg.evaluate("(()=>{var b=bkGet(),D=bksDef(b),S=bksStyle(b);return [D.k,D.my===b.style,b.style.slice(0,3),bonHex(S.pal.acc).toLowerCase(),S.page?bonHex(S.page).toLowerCase():'',D.n]})()"); ok(s[:4]==[m,True,'my:',c['a'][1:]] and (m=='carnet' or s[4]==c['b'][1:]) and s[5]=='Test '+n,'%s : dessin gardé, mes couleurs %s'%(n,s))
        px=pg.evaluate("async()=>{var d=await pdfjsLib.getDocument({data:(await bkBuildBytes()).bytes}).promise,g=await d.getPage(2),v=g.getViewport({scale:.3}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;var a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=[0,0,0];for(var i=0;i<a.length;i+=4)for(var j=0;j<3;j++)s[j]+=a[i+j];return s.map(x=>x/(a.length/4))}"); w=[int(c.get('b','#ffffff')[i:i+2],16) for i in (1,3,5)]; ok(sum(abs(a-b) for a,b in zip(px,w))<75,'%s : la page a la couleur choisie %s'%(n,[round(x) for x in px]))
    ok(pg.evaluate("bksMine().length")==4 and pg.evaluate("(()=>{bksMk(bkGet().style);return BKM2.v2+BKM2.n})()")=='encresTest Deux encres','style rouvert pour le modifier'); pg.evaluate("mysCol('b','#0f5a45')"); ok('se lit mal' in pg.inner_text('#mys-w'),'alerte : texte illisible sur ce fond'); pg.evaluate("closeMod('m-bksty')")
    pg.evaluate("bksPrint('l')"); ok(pg.evaluate("(()=>{var s=bksStyle(bkGet());return !s.page&&mysCt(s.pal.ink,[255,255,255])>4})()"),'impression claire : papier blanc, texte lisible'); pg.evaluate("bksPrint('c')"); pg.wait_for_timeout(300)
    # 11 : Word
    setb("b.texts=[{id:'t1',title:'Avant de commencer',body:'Bonjour.\\n## Le four\\nBien chaud.',pos:'start'}]")
    for k in (['nuit'] if mob else STY):
        setb("b.style='%s'"%k); u=pg.evaluate("async()=>{var n=(await bkBuildBytes()).ranges.slice(-1)[0].to,u=await bkwBook(bkNorm(bkGet())),s='',i;for(i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),n]}"); zf=zipfile.ZipFile(io.BytesIO(base64.b64decode(u[0]))); bad=zf.testzip(); d=zf.read('word/document.xml').decode(); [xml.dom.minidom.parseString(zf.read(n)) for n in zf.namelist() if n.endswith(('.xml','.rels'))]; t=' '.join(re.findall(r'<w:t[^>]*>([^<]*)',d))
        nb=len([n for n in zf.namelist() if 'media/' in n]); ok(not bad and d.count('<w:sectPr>')==u[1],'%s : Word, une section par page (%d)'%(k,d.count('<w:sectPr>'))); ok(all(re.search(w,t,re.I) for w in ('Livre','fournil','Tradition','Farine T65','1 kg','230','Bien chaud','Bon d’économat','Index')) and 'BkTitre' in d and nb>=2,'%s : vrais textes, polices du style, %d fonds'%(k,nb))
        rel=zf.read('word/_rels/document.xml.rels').decode(); ok(all('Id="%s"'%r in rel for r in set(re.findall(r'r:(?:embed|id)="(\w+)"',d))),'%s : liens internes complets'%k)
    with pg.expect_download(timeout=60000) as dl: pg.evaluate("exBook(BK.cur,'docx')")
    ok(dl.value.suggested_filename=='Livre_Livre_du_fournil.docx','téléchargement '+dl.value.suggested_filename)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sans débord'); ok(not errs,'aucune erreur JS '+str(errs[:3])); br.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
