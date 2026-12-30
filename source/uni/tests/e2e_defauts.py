# Livre : les 13 défauts trouvés le 30/12/2026 et les petits détails.
import base64,functools,http.server,json,os,subprocess,sys,tempfile,threading
from playwright.sync_api import sync_playwright
OUT='/mnt/user-data/outputs/economat-pro'; ENG=os.environ.get('ENG','chromium'); BAD=[]
def ok(c,t,x=''): print(('PASS ' if c else 'FAIL ')+t+('' if c else ' '+str(x)[:300])); (c or BAD.append(t))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=OUT)); threading.Thread(target=srv.serve_forever,daemon=True).start(); URL='http://localhost:%d/index.html'%srv.server_port
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
SEED=r"""()=>{ window.permOk=()=>true; LS.setItem('v4_bk_ok','1'); ingredients.length=0; recipes.length=0;
 var I=(id,n,p,u,w)=>ingredients.push({id,name:n,cat:'Test',unit:u||'kg',price:p,unitWeight:w||0,allergens:[]}); I('far','Farine T65',1); I('eau','Eau',0); I('sel','Sel de mer gris de Guérande non raffiné très longtemps séché au soleil du matin et au vent d’ouest',0); I('lev','Levure',4); I('van','Vanille gousse',0,'pièce');
 var R=(id,n,it,nt)=>recipes.push({id,name:n,cat:'Pains',image:'',items:it.map(x=>({type:x[3]||'ingredient',refId:x[0],qty:x[1],unit:x[2]})),notes:nt||'Pétrissage : 10 min.\nCuisson : 20 min à 230 °C.',createdAt:now(),updatedAt:now()});
 R('cre','Crème – Paris-Brest',[['lev',.1,'kg'],['van',2,'pièce'],['sel',.01,'kg']]); R('cho','Pâte à choux – Paris-Brest',[['far',.5,'kg'],['eau',.3,'kg']]);
 R('pb','Paris-Brest',[['far',.2,'kg'],['cre',1,'x','recipe'],['cho',1,'x','recipe'],['van',2,'pièce'],['lev',.02,'kg']],'Importée depuis Copie de recettes.docx\nProcédé :\n• Méthode :\nPétrissage : 10 min ≥ 24 °C → bassiner 🥖\nGraissage : ≈ 5 min');
 R('bag','Baguette',[['far',1,'kg'],['eau',.65,'kg'],['sel',.85,'kg'],['lev',.01,'kg']]);
 var c=document.createElement('canvas');c.width=900;c.height=600;var x=c.getContext('2d');x.fillStyle='#eee8dc';x.fillRect(0,0,900,600);x.fillStyle='#a05a1c';x.beginPath();x.ellipse(450,300,170,110,0,0,7);x.fill();window.IMG=c.toDataURL('image/jpeg',.9);recipes.find(r=>r.id==='bag').image=IMG;recipes.find(r=>r.id==='pb').image=IMG;
 persist(); var b=bkNew('Essai',false); b.items=[{id:'pb',m:1},{id:'bag',m:1}]; b.show={photo:'n'}; bkSave(b); goPage('livre'); bkOpen(b.id); }"""
TXT="""async p=>{var b=bkGet();Object.assign(b,p||{});bkSave(b);var z=bkNorm(bkGet()),e=await bkExtImages(z),r;window.BK_HITS=[];try{r=await bkWith(z,()=>bkPdf(z,bkExpand(z,bkSorted(z)),{ret:true,ext:e}))}finally{BK_HITS=null;BK_AUTO={}}
 var d=await pdfjsLib.getDocument({data:r.bytes.slice()}).promise,o=[];for(var i=1;i<=d.numPages;i++){var t=await(await d.getPage(i)).getTextContent();o.push(t.items.filter(x=>x.str.trim()).map(x=>[x.str,Math.round(x.transform[4]),Math.round(841.89-x.transform[5]),Math.round(x.width),x.fontName]))}
 return {pg:o,lay:r.ranges.map(g=>[r.layout[g.e].k,r.layout[g.e].id||'',g.from,g.to])}}"""
with sync_playwright() as p:
    br=getattr(p,ENG).launch(); ctx=br.new_context(service_workers='block',viewport={'width':1300,'height':860}); pg=ctx.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e))); pg.add_init_script(NOGATE); pg.goto(URL); pg.wait_for_timeout(1200); pg.evaluate(SEED); pg.wait_for_timeout(1200); pg.evaluate("(window.jspdf?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')).then(()=>poLibs()).then(()=>1)")
    def draw(o={}): return pg.evaluate(TXT,o)
    def page(r,i): f=[x for x in r['lay'] if x[1]==i][0]; return r['pg'][f[2]-1]
    J=lambda P:' '.join(t[0] for t in P)
    # 1 style Cours
    r=draw({'style':'gerbe'}); P=page(r,'bag'); ok('850 g' in J(P) and all(t[1]>=30 and t[1]+t[3]<=575 for t in P),'1. nom très long : quantité et prix dans la page',[t for t in P if t[1]+t[3]>575 or t[1]<30])
    # 2 photo au milieu
    for k in ['nuit','gouter','cosmos','edition','ble','stage','encres']:
        r=draw({'style':k,'show':{},'items':[{'id':'pb','m':1},{'id':'bag','m':1,'ph':{'t':'b','r':{'x':200,'y':298,'w':368,'h':245}}}]}); P=page(r,'bag'); q=[t for t in P if t[0].startswith('1 kg')]; ok(q and q[0][2]<298 and [x for x in r['lay'] if x[1]=='bag'][0][2]==[x for x in r['lay'] if x[1]=='bag'][0][3],'2. photo au milieu, %s : ingrédients au-dessus, une page'%k,P[:8])
    # 3 prix
    r=draw({'style':'nuit','show':{'photo':'n','bon':True},'items':[{'id':'pb','m':1},{'id':'bag','m':1}]}); T=J(page(r,'pb')); ok('*' in T and 'prix manquant' in T and 'Vanille' in T,'3. coût incomplet signalé, sous-recettes comprises',T)
    f=pg.evaluate("ficheData(recipes.find(r=>r.id==='pb'),1,true)"); ok(f['miss'] and 'Eau' not in f['miss'],'   l’eau n’est pas comptée comme un prix manquant',f['miss'])
    C=pg.evaluate("bk2Check(bkGet()).map(x=>x.txt)"); ok(any('Paris-Brest' in c and 'coût incomplet' in c for c in C),'   le contrôle avant PDF le dit',C)
    B=' '.join(J(x) for x in r['pg'][-2:]); ok('0,00 €' not in B and '—' in B and 'Total incomplet' in B,'   bon : « — » au lieu de 0,00 €',B[:300])
    ok('Crème – Paris-Brest' not in B and 'Paris-Brest (' in B,'6. « Utilisé dans » regroupe les sous-recettes sous leur recette',B[:300])
    # 9, 10, 11
    names=[x['name'] for x in f['sections'][0]['rows']]; ok('Crème' in names and 'Pâte à choux' in names,'9. nom du parent retiré des sous-recettes',names)
    r=draw({'items':[{'id':'pb','m':1,'pcs':[{'n':10,'w':60}]},{'id':'bag','m':1}]}); T=J(page(r,'pb')); ok(' pièce' in T and 'À réaliser' in T,'10. les pièces restent en pièces',T[:300])
    ok('≥' in T and '→' in T and '≈' in T and '🥖' not in T,'11. signes ≥ → ≈ dans le texte',T); L=[t for t in page(r,'pb') if '≥' in t[0]]; N=[t for t in page(r,'pb') if t[0].startswith('Farine')]; ok(L and N and L[0][4]==N[0][4],'    même police pour toute la ligne',[L,N])
    ok('Importée' not in T and 'Méthode :' not in T,'    « Importée depuis » et « Méthode : » vides non imprimés',T[:200])
    # 4 couverture claire
    for k in ['nuit','cosmos']:
        c=pg.evaluate("async k=>{var b=bkGet();b.style=k;b.cover={img:IMG,imgW:900,imgH:600,full:true,light:true};b.title='Titre';bkSave(b);var z=bkNorm(bkGet()),e=await bkExtImages(z),L=[],_t=jspdf.jsPDF.API;var o=BK_ST;BK_ST=bksStyle(z);try{var d=new jspdf.jsPDF({unit:'pt',format:'a4'}),F=bonPdfFonts(d),x=d.setTextColor;d.setTextColor=function(a,b2,c2){L.push([a,b2,c2]);return x.apply(d,arguments)};bksCover(d,F,z,'pied')}finally{BK_ST=o}return L}",k); s=[sum(x) for x in c if x[0] is not None]; ok(s and max(s)<120*3,'4. couverture claire %s : titre foncé'%k,c)
    # 5 cadre resserré
    t=pg.evaluate("bktTight({o:1,s:'x',t:[['l',0,400,400,600,400,600,600,400,600]]},null)"); ok(t and abs(t['c'][2]-.22)<.02 and t['au']==1 and pg.evaluate("bktTight({o:1,s:'x',t:[['l',0,400,400,600,600,400,600]]},{c:[.5,.5,1,1]}).au")is None,'5. photo détourée cadrée sur le produit, sauf recadrage à la main',t)
    # 7 index
    pg.evaluate("()=>{var b=bkGet();delete b.cover;b.index={ing:true};bkSave(b)}"); x=pg.evaluate("bkWith(bkGet(),()=>bk2Ext(bkGet(),[{k:'rec',id:'pb'}],[{id:'pb',m:1}])).index.lines.map(l=>l.n||l.h)"); ok('Eau' in x and any('Sel' in (v or '') for v in x),'7. index : ingrédients des sous-recettes',x); pg.evaluate("BK_AUTO={}")
    # 8 pourcentages
    for k in ['nuit','feuillete','gouter','cosmos','carnet']:
        r=draw({'style':k,'index':None,'show':{'photo':'n','pct':True},'items':[{'id':'bag','m':1}]}); T=J(page(r,'bag')); ok('100 %' in T.replace('\u00a0',' ').replace('\u202f',' ') and '65 %' in T.replace('\u00a0',' ').replace('\u202f',' '),'8. pourcentages affichés, %s'%k,T[:200])
    # 12 annuler
    u=pg.evaluate("()=>{var b=bkGet();b.items=[{id:'pb',m:1},{id:'bag',m:1}];b.title='A';b.show={};bkSave(b);bptSize('bag','p');b=bkGet();b.title='Changé après';bkGetItem(b,'pb').m=3;bkSave(b);document.querySelector('#toast button').click();b=bkGet();return [b.title,bkGetItem(b,'pb').m,JSON.stringify(bkGetItem(b,'bag').ph||0)]}"); ok(u==['Changé après',3,'0'],'12. « Annuler » ne remet que la photo',u)
    # 13 deux fenêtres
    B2=ctx.new_page(); B2.on('pageerror',lambda e:E.append(str(e))); B2.add_init_script(NOGATE); B2.goto(URL); B2.wait_for_timeout(1500); i=pg.evaluate("bkGet().id"); B2.evaluate("i=>{window.permOk=()=>true;goPage('livre');bkOpen(i)}",i); B2.wait_for_timeout(500)
    pg.evaluate("()=>{var b=bkGet();b.title='Titre de A';bkSave(b)}"); pg.wait_for_timeout(400); B2.evaluate("()=>{var b=bkGet();b.sub='Sous-titre de B';bkSave(b)}"); B2.wait_for_timeout(400); z=[q.evaluate("[bkGet().title,bkGet().sub]") for q in (pg,B2)]; ok(z==[['Titre de A','Sous-titre de B']]*2,'13. deux fenêtres : rien n’est perdu',z)
    pg.evaluate("()=>{recipes[0].name='Renommée dans A';persist()}"); pg.wait_for_timeout(400); B2.evaluate("()=>{recipes[1].name='Renommée dans B';persist()}"); B2.wait_for_timeout(400); z=[q.evaluate("recipes.slice(0,2).map(r=>r.name)") for q in (pg,B2)]; ok(z==[['Renommée dans A','Renommée dans B']]*2,'    pareil pour les recettes',z); B2.close()
    # détails
    n=pg.evaluate("()=>{bkClose();var n=bkAll().length;bkNew();bkClose();return bkAll().length-n}"); ok(n==0,'livre laissé tout vide : pas gardé',n)
    ok(pg.evaluate("()=>{bkOpen(bkAll()[0].id);var o=window.confirm,n=0;window.confirm=()=>{n++;return true};bkClear();window.confirm=o;var v=bkGet().items.length;document.querySelector('#toast button').click();return [n,v,bkGet().items.length]}")==[0,0,2],'vider le livre : annulable, sans fenêtre du navigateur')
    ok(not E,'aucune erreur',E); br.close()
print('BILAN : %d échec(s)'%len(BAD)); sys.exit(1 if BAD else 0)
