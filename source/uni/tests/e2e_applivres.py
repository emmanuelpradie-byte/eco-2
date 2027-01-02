# Livres de l'appli (partage « book ») : ouverture, copie à soi, sous-recettes, bon, ordre d'origine.
import sys
from playwright.sync_api import sync_playwright
APP=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/economat-pro/index.html'; BAD=[]
def ok(c,t,x=''): print(('PASS ' if c else 'FAIL ')+t+('' if c else ' '+str(x)[:300])); (c or BAD.append(t))
SEED="""()=>{ window.permOk=()=>true; LS.setItem('v4_bk_ok','1'); recipes.length=0; ingredients.length=0; window.clActive=()=>true; window.clSync=()=>Promise.resolve(); window.clRpc=()=>Promise.resolve([]); CLOUD.sess={user:{id:'moi'},access_token:'x'}; CLOUD.me={status:'active'};
 var i=(n,q,p)=>({t:'i',n:n,qty:q,unit:'g',u:'kg',cat:'Test',price:p,allergens:[]}), lev={name:'Levain',cat:'Pain',items:[i('Farine',500,1),i('Eau',500,0)],notes:'Pointage : 2 h.'}, R=(id,d)=>({id:id,owner:'app',owner_name:'Économat Pro',base:true,updated_at:'2026-12-30T10:00:00Z',data:Object.assign({folder:'Livre test'},d)});
 var S={}; [R('a',lev),R('b',{name:'Zébré',cat:'Pain',items:[i('Farine',1000,1),{t:'r',qty:.2,unit:'x',sub:lev}],notes:'Source : livret, p. 2\\n\\nPointage : 1 h.\\nCuisson : 20 minutes.'}),R('c',{name:'Abricotine',cat:'Pain',items:[i('Farine',100,1),{t:'r',qty:1,unit:'x',sub:{name:'Garniture – Abricotine',items:[i('Beurre',50,8)]}}],notes:''}),
 R('l',{type:'book',name:'Livre test',book:{title:'Livre test',style:'coupe',natOrder:1,autoSubs:true,chapters:[{id:'p',name:'Pain'}],items:[{sid:'b',m:1,ch:'p'},{sid:'a',m:1,ch:'p'},{sid:'c',m:1,ch:'p'}]}})].forEach(x=>S[x.id]=x); CLOUD.shared=S; goPage('livre'); }"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e))); pg.goto('file://'+APP); pg.wait_for_timeout(1500); pg.evaluate(SEED); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.querySelectorAll('#bk-wrap .sh-book').length")==1,'livre de l’appli affiché dans Livres')
    pg.evaluate("abOpen('l')"); pg.evaluate("abOpen('l')"); ok(pg.evaluate("bkAll().length")==1,'un seul exemplaire, même ouvert deux fois')
    ok(pg.evaluate("[recipes.length,ingredients.length].join()")=='0,0','le carnet et le catalogue ne sont pas remplis')
    L=pg.evaluate("bkWith(bkGet(),()=>bkExpand(bkGet(),bkSorted(bkGet())).map(x=>bkR(x.id).name))"); ok(L==['Zébré','Levain','Abricotine','Garniture – Abricotine'],'ordre d’origine, sous-recette du livre non doublée',L)
    ok(pg.evaluate("Math.abs(bkWith(bkGet(),()=>recWeight('ab:b'))-1.2)")<1e-6,'poids avec sous-recette')
    M="bkWith(bkGet(),()=>bkExpand(bkGet(),bkSorted(bkGet())).find(x=>x.id==='ab:a').m)"; ok(pg.evaluate(M)==1,'quantités du livre d’origine'); m=pg.evaluate("()=>{var b=bkGet();b.items[0].m=2;bkSave(b);var m=%s;b.items[0].m=1;bkSave(b);return m}"%M); ok(abs(m-1.4)<1e-6,'recette doublée : les besoins s’additionnent',m)
    f=pg.evaluate("bkWith(bkGet(),()=>{var f=bkFiche(bkGet(),bkR('ab:b'),{id:'ab:b',m:1});return [f.cat,f.process.map(x=>x.text).join()]})"); ok(f[0]=='Pain' and 'Source' not in f[1] and 'Pointage' in f[1],'chapitre dans la bande, source retirée',f)
    o=pg.evaluate("()=>{var o=bkMakeBon();return [o.items.length,o.items.every(i=>ingredients.some(g=>g.id===i.ingId))]}"); ok(o==[3,True],'bon : ingrédients ajoutés au catalogue',o)
    u="()=>{var x=CLOUD.shared.l;x.updated_at='2026-12-31T10:00:00Z';x.data.book.sub='Neuf';bkOpen(bkAll()[0].id);return [bkAll().length,bkGet().sub||'']}"
    ok(pg.evaluate(u)==[1,''],'exemplaire modifié : gardé tel quel'); pg.evaluate("()=>{var l=bkAll();l[0].updatedAt=l[0].createdAt;bkPutAll(l)}"); ok(pg.evaluate(u)==[1,'Neuf'],'exemplaire non modifié : suit la mise à jour, sans doublon')
    pg.evaluate("()=>{CLOUD.shared={};AB.key=''}"); ok(pg.evaluate("bkGet().items.length")==3,'hors ligne : les recettes gardent leur place')
    # bon du livre d'origine (bonl) et 2e colonne (cx)
    pg.evaluate(SEED.replace("items:[{sid:'b',m:1,ch:'p'}","bonl:{b:1,a:.5,c:0},items:[{sid:'b',m:1,ch:'p',cx:[{b:'Base',h:'Mise en œuvre',k:3}]}")); pg.evaluate("()=>{bkPutAll([]);AB.key='';abOpen('l')}")
    B="()=>{var b=bkGet();return bkWith(b,()=>bkdBonNew(b).items.map(i=>i.name+':'+Math.round(i.kg*1000)).sort().join())}"; Q="()=>{var b=bkGet();return bkWith(b,()=>{var o=mkOrder();return abBonL(b,b.items.map(x=>({id:x.id,m:1}))).map(x=>x.id+'×'+x.m).join()})}"
    ok(pg.evaluate(Q)=='ab:b×1,ab:a×0.5','bon : seulement ce qui reste à faire',pg.evaluate(Q)); ok(pg.evaluate("()=>{var b=bkGet();b.items[0].m=2;bkSave(b);var r=abBonL(b,[{id:'ab:b',m:2},{id:'ab:a',m:1}]).length;b.items[0].m=1;bkSave(b);return r}")==2,'livre adapté : bon habituel')
    F="bkWith(bkGet(),()=>{var f=bkFiche(bkGet(),bkR('ab:b'),{id:'ab:b',m:%s});return (f.cols||[]).map(c=>c.h+c.k).join()})"; ok(pg.evaluate(F%1)=='Mise en œuvre3' and pg.evaluate(F%2)=='','colonne « Mise en œuvre » du livre d’origine')
    ok(not E,'aucune erreur',E); b.close()
print('ÉCHECS' if BAD else 'TOUT EST BON',BAD); sys.exit(bool(BAD))
