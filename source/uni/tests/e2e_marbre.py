# style « Marbre » (coloris, produit posé sur le marbre) et partie « Annexe » (bon d'économat, index)
import json,re,sys
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
TXT="""(async()=>{var r=await bkBuildBytes();await poLibs();var d=await pdfjsLib.getDocument({data:r.bytes}).promise,o=[];for(var i=1;i<=d.numPages;i++){var t=await (await d.getPage(i)).getTextContent();o.push(t.items.map(x=>x.str).join(' '))}return o})()"""
def T(pg): return [x.replace('\u202f',' ').replace('\xa0',' ') for x in pg.evaluate(TXT)]
LAY="bkWith(bkGet(),()=>{var b=bkGet(),o=bkLayout(b,bkExpand(b,bkSorted(b))).map(e=>e.k==='rec'?e.id:'['+(e.k==='fam'||e.k==='chap'?(bkChaps(b).find(c=>c.id===e.id)||{name:e.id}).name:e.k)+']').join(' ');BK_AUTO={};return o})"
# page p dessinée : couleurs de points (en parts de la page) et écart-type de la page
PIX="""async([p,L])=>{await poLibs();var r=await bkBuildBytes(),d=await pdfjsLib.getDocument({data:r.bytes}).promise,g=await d.getPage(p),v=g.getViewport({scale:.6}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;var x=c.getContext('2d');await g.render({canvasContext:x,viewport:v}).promise;var a=x.getImageData(0,0,c.width,c.height).data,s=0,q=0,n=a.length/4;for(var i=0;i<a.length;i+=4){var l=a[i]*.3+a[i+1]*.59+a[i+2]*.11;s+=l;q+=l*l}return {px:L.map(z=>[].slice.call(x.getImageData(Math.floor(z[0]*c.width),Math.floor(z[1]*c.height),1,1).data,0,3)),sd:Math.sqrt(q/n-s*s/n/n)}}"""
near=lambda a,b,t:max(abs(x-y) for x,y in zip(a,b))<=t
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emma','mb%d@t.fr'%mob); db("update profiles set status='active'"); pg.reload(); pg.wait_for_timeout(2500); wait_sync(pg,15000); pg.evaluate("document.querySelectorAll('.ov.on').forEach(e=>e.classList.remove('on'))")
        pg.evaluate("""()=>{LS.setItem('v4_bk_ok','1');ingredients.push({id:'xf',name:'Farine T65',price:1.1,unit:'kg',cat:'Farines'});var c=document.createElement('canvas');c.width=600;c.height=800;var x=c.getContext('2d');x.fillStyle='#9a938c';x.fillRect(0,0,600,800);x.fillStyle='#b5652a';x.beginPath();x.ellipse(300,420,170,130,0,0,7);x.fill();window.PH=c.toDataURL('image/jpeg',.9);
          var R=(id,n,cat,im)=>recipes.push({id:id,name:n,cat:cat,image:im||'',items:[{id:uid(),type:'ingredient',refId:'xf',qty:900,unit:'g'}],notes:'Cuire.',createdAt:now()});R('pa','Pain','Boulangerie');R('br','Brioche','Viennoiserie',PH);persist();
          var z=bkNew('Test',false);z.items=[{id:'pa',m:1},{id:'br',m:1}];z.style='nuit';z.show={photo:'n'};bkSave(z);bkOpen(z.id);bksStep('sty')}"""); pg.wait_for_timeout(1500); L=lambda: pg.evaluate(LAY)
        # coloris
        ok(pg.locator('.mb-cs button').count()==7 and pg.inner_text('.mb-cs button.on')=='Pétrole','sept coloris, Pétrole par défaut'); ok(pg.locator('.bka-s:has-text("Marbre")').count()==1,'style renommé Marbre')
        P=[[.5,.75],[.4,.9]]; S={}
        for k,n in (('petrole','Pétrole'),('blanc','Blanc'),('noir','Noir'),('vert','Vert'),('bordeaux','Bordeaux'),('rose','Rose'),('sable','Sable')):
            pg.click('.mb-cs button:has-text("%s")'%n); pg.wait_for_timeout(150); r=pg.evaluate(PIX,[1,P]); z=pg.evaluate("k=>[mbCol(k).b,mbCol(k).c]",k); S[k]=r['sd']; ok(any(near(q,w,42) for q in r['px'] for w in z) and r['sd']>3,'coloris %s : fond et veines %s'%(n,r['px']))
            ok(pg.evaluate("k=>{var c=mbCol(k),l=a=>{a=a.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return a[0]*.2126+a[1]*.7152+a[2]*.0722},r=(a,b)=>{a=l(a);b=l(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};return Math.min(r(c.pal.ink,c.b),r(c.pal.ink,c.c.map((v,i)=>c.b[i]+(v-c.b[i])*.62)))}",k)>=4.5,'texte lisible sur le marbre '+n)
        ok(pg.evaluate("bkGet().show.mar")=='sable' and pg.inner_text('.mb-cs button.on')=='Sable','coloris gardé dans le livre'); pg.wait_for_timeout(300); ok(pg.evaluate("[...document.querySelectorAll('.mb-cs i')].every(e=>/^url/.test(e.style.backgroundImage))"),'pastilles en marbre')
        pg.click('.mb-cs button:has-text("Pétrole")'); ok(pg.evaluate("bkGet().show.mar===undefined"),'retour à Pétrole'); pg.evaluate("bksPrint('l')"); r=pg.evaluate(PIX,[1,P]); ok(near(r['px'][0],[255,255,255],3) and 'papier reste blanc' in pg.inner_text('#bka-sty'),'impression claire : papier blanc'); pg.evaluate("bksPrint('c')")
        # produit posé sur le marbre : pas de rectangle autour
        pg.evaluate("(()=>{var b=bkGet();b.show={photo:'p',mar:'blanc'};bkSave(b)})()"); L0=T(pg); r=pg.evaluate("""async()=>{await poLibs();var b=bkGet();await bkBuildBytes();var c=0,o=mbPose;mbPose=function(){var r=o.apply(this,arguments);if(r)c++;return r};await bkBuildBytes();mbPose=o;return c}"""); ok(r>=2,'photo posée sur le marbre (couverture et page photo) '+str(r))
        r=pg.evaluate(PIX,[1,[[.5,.62],[.2,.62],[.5,.9]]]); ok(r['px'][0][0]>r['px'][0][2]+60 and min(r['px'][1])>150 and min(r['px'][2])>150,'le fond gris de la photo a disparu '+str(r['px']))
        # annexe
        pg.evaluate("(()=>{var b=bkGet();b.show={photo:'n',bon:true};b.index={ing:true};bkSave(b)})()"); ok(L()=='[cover] [toc] pa br [bon] [index]','sans pages intercalaires : pas de page en plus '+L()); t=T(pg); toc=t[1]; ok(re.search(r'Annexe\s+Bon d’économat\s+5\s+Index\s+6',toc),'sommaire : Annexe, puis bon et index '+toc)
        for k in pg.evaluate("BKD_L.map(s=>s.k).concat([''])"):
            pg.evaluate("k=>{var b=bkGet();b.style=k;b.show.fam=true;bkSave(b)}",k); t=T(pg); ok(L().endswith('br [anx] [bon] [index]') and re.search('annexe',t[6],re.I) and ('Bon d’économat' in t[6] or k=='coupe') and re.search('annexe',t[1],re.I),'page « Annexe », style %s'%(k or 'Mon thème'))
        pg.evaluate("(()=>{var b=bkGet();b.style='ble';bkSave(b)})()"); t=T(pg); ok('ANNEXE' in t[7] and 'ANNEXE' in t[8],'bandeau « ANNEXE » sur le bon et l’index')
        pg.evaluate("(()=>{var b=bkGet();b.chapters=[{id:'c1',name:'Jour 1'}];b.items.forEach(x=>x.ch='c1');b.show.fam=false;bkSave(b)})()"); ok(L()=='[cover] [toc] [Jour 1] br pa [anx] [bon] [index]','avec des chapitres '+L()); pg.evaluate("(()=>{var b=bkGet();b.chapPages=false;bkSave(b)})()"); ok('[anx]' not in L(),'chapitres sans intercalaires')
        # ordre déjà organisé : l'annexe arrive à sa place ; retirée à la main, elle ne revient pas
        pg.evaluate("(()=>{var b=bkGet();b.chapters=[];delete b.chapPages;b.show.fam=true;b.layout=['cover','toc','fam:Viennoiserie','rec:br','fam:Boulangerie','rec:pa','bon','index'].map(x=>{var z=x.split(':');return z[1]?{k:z[0],id:z[1]}:{k:z[0]}});b.layoutKnown=b.layout.map(bkKey);bkSave(b);renderLivre(true);bkOrgOpen()})()"); pg.wait_for_selector('#m-bkorg.show',timeout=30000); pg.wait_for_timeout(1500)
        ok(L()=='[cover] [toc] [Viennoiserie] br [Boulangerie] pa [anx] [bon] [index]','livre déjà organisé '+L()); ok(pg.evaluate("BO.secs.map(s=>s.name).join()")=='Début du livre,Viennoiserie,Boulangerie,Fin du livre,Annexe' and not pg.locator('.bo-sec.end').is_visible(),'organiseur : partie Annexe')
        pg.evaluate("boRemove([BO.lay.find(e=>e.k==='anx').key])"); pg.evaluate("boSave(false)"); pg.wait_for_timeout(500); ok('[anx]' not in L() and L().endswith('pa [bon] [index]'),'intercalaire retiré à la main '+L()); pg.evaluate("bksSet('fam',false);bksSet('fam',true)"); ok('[anx] [bon]' in L(),'intercalaires remis : l’annexe revient '+L())
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'sans débord'); ok(not pg.errs,'aucune erreur JS '+str(pg.errs[:3])); pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
