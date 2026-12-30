# Style « Coupe de France » : préparations sur la page, photo à gauche, deux fiches par page, réglages, Word.
import sys,base64
from playwright.sync_api import sync_playwright
APP=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/economat-pro/index.html'; BAD=[]
def ok(c,t,x=''): print(('PASS ' if c else 'FAIL ')+t+('' if c else ' '+str(x)[:300])); (c or BAD.append(t))
SEED="""()=>{ window.permOk=()=>true; LS.setItem('v4_bk_ok','1'); recipes.length=0; ingredients.length=0; var c=document.createElement('canvas'); c.width=900; c.height=1240; c.getContext('2d').fillRect(0,0,900,1240); var im=c.toDataURL('image/jpeg');
 [['f','Farine',1],['e','Eau',.01],['b','Beurre',9]].forEach(i=>ingredients.push({id:'x'+i[0],name:i[1],price:i[2],unit:'kg',allergens:[],allergensSet:true})); var q=(r,n)=>({type:'ingredient',refId:'x'+r,qty:n,unit:'g'});
 recipes.push({id:'cr',name:'Crème – Flan',cat:'Crème',items:[q('e',500),q('b',500)],notes:'Cuire 2 minutes. Refroidir.'},{id:'a',name:'Flan',cat:'Pain',image:im,items:[{type:'recipe',refId:'cr',qty:.5,unit:'x'},q('f',1000)],notes:'Cuisson : 20 minutes.\\nArgumentation commerciale : Très bon.\\nEt beau.'},{id:'c',name:'Levain un',cat:'Pain',items:[q('f',100)],notes:'Pointage : 1 h.\\nRepos : 2 h.'},{id:'d',name:'Levain deux',cat:'Pain',items:[q('f',100)],notes:'Pointage : 1 h.\\nRepos : 2 h.'}); persist();
 var b=bkNew('Essai',false); b.style='coupe'; b.items=[{id:'a',m:1},{id:'c',m:1,mg:1},{id:'d',m:1}]; bkSave(b); bkOpen(b.id); }"""
TXT="""async()=>{ var r=await bkBuildBytes(); await poLibs(); var d=await pdfjsLib.getDocument({data:r.bytes}).promise,o=[]; for(var i=1;i<=d.numPages;i++){ var t=await (await d.getPage(i)).getTextContent(); o.push(t.items.map(x=>x.str).join(' ').replace(/\\u00a0/g,' ')); } return {t:o,g:r.ranges.map(x=>[r.layout[x.e].k,x.from,x.to])}; }"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e))); pg.goto('file://'+APP); pg.wait_for_timeout(1500); pg.evaluate(SEED); pg.wait_for_timeout(1500)
    r=pg.evaluate(TXT); T=r['t']; i=next(n for n,t in enumerate(T) if 'Flan' in t and 'Farine' in t)
    ok(i%2==0 and T[i-1].strip()=='','photo à gauche, fiche à droite',[i,T]); ok('Crème' in T[i] and '250 g' in T[i],'préparation sur la page, à la quantité utile',T[i]); ok(not any(t.strip().startswith('Crème') for t in T),'pas de page à part pour la préparation')
    ok('Argumentation commerciale' in T[i] and 'Très bon.' in T[i],'cadre Argumentation commerciale',T[i]); ok('€' not in ' '.join(T) and 'Allergènes' not in T[i],'ni prix ni allergènes d’office')
    j=[t for t in T if 'Levain un' in t and 'Levain deux' in t and 'Sommaire' not in t]; ok(len(j)==1,'deux recettes courtes sur la même page',T); ok(all(a<=c for _,a,c in r['g']),'pages de chaque recette',r['g'])
    pg.evaluate("()=>{bksSet('cost',true);bksSet('alg',true)}"); T=pg.evaluate(TXT)['t']; ok('Coût' in T[i] and 'Allergènes' in T[i],'prix et allergènes si on les coche',T[i])
    w=pg.evaluate("async()=>{var o=await bkwCap(bkGet());return [o.fi.length,CP.off]}"); ok(w[0]>=3 and w[1]==0,'livre en Word',w)
    ok(not E,'aucune erreur',E); b.close()
print('ÉCHECS' if BAD else 'TOUT EST BON',BAD); sys.exit(bool(BAD))
