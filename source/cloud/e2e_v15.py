import json, subprocess, time, os
from playwright.sync_api import sync_playwright
APP='http://localhost:8800/index.html'
URL='http://localhost:8787'; KEY='test-anon-key-0123456789abcdef'
OUT='/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/uni/shots/'
D='/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/'
IMG='/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/uni/icons/icon-512.png'
res=[]
def ok(c,n): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n, flush=True)
def db(sql): return subprocess.run(['psql','-h','/tmp/pgtest','-p','54329','-U','postgres','-d','eco','-At','-c',sql],capture_output=True,text=True).stdout.strip()
def wait_sync(pg,ms=9000):
    pg.wait_for_timeout(700); t=time.time()
    while time.time()-t<ms/1000:
        st=pg.evaluate("({s:CLOUD.status,q:CLOUD.st?Object.keys(CLOUD.st.queue).length+Object.keys(CLOUD.st.attUp).length:0,b:CLOUD.busy,r:CLOUD.st&&CLOUD.st.ready})")
        if st['s']=='ok' and st['q']==0 and not st['b'] and st['r']: return True
        pg.wait_for_timeout(150)
    print('   sync state',pg.evaluate("({s:CLOUD.status,m:CLOUD.msg,q:CLOUD.st&&Object.keys(CLOUD.st.queue),a:CLOUD.st&&CLOUD.st.attUp,r:CLOUD.st&&CLOUD.st.ready})")); return False
def sync(pg): pg.evaluate("clSync()"); return wait_sync(pg)
def newpage(b,mobile=False):
    ctx=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':860}, has_touch=mobile, accept_downloads=True)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.errs=errs; pg.ctx=ctx
    pg.on('dialog',lambda d: d.accept())
    return pg
def gated(pg): return pg.evaluate("document.documentElement.classList.contains('gated')")
def ui_text(pg):
    # écran de connexion s'il est affiché, sinon la carte « Espace en ligne » des Réglages
    if gated(pg): return pg.inner_text('#gate')
    pg.evaluate("goPage('backup')"); pg.wait_for_timeout(300); return pg.inner_text('#cl-card')
def gate_server(pg):
    pg.click('#gate summary'); pg.fill('#g-url',URL); pg.fill('#g-key',KEY); pg.click("#gate button:has-text('Enregistrer le serveur')"); pg.wait_for_timeout(700)
def gate_auth(pg,mode,email,name=None,pw='motdepasse'):
    want='Créer mon compte' if mode=='signup' else 'Se connecter'
    if want not in pg.inner_text('#gate'): pg.click('#gate .gate-sw'); pg.wait_for_timeout(200)
    if name and pg.locator('#g-name').count(): pg.fill('#g-name',name)
    pg.fill('#g-email',email); pg.fill('#g-pw',pw); pg.click('#g-go'); pg.wait_for_timeout(2000)
def signup(pg,name,email,pw='motdepasse'): gate_auth(pg,'signup',email,name,pw)
def lowtxt(pg): return ui_text(pg).lower()


PDF=D+'fiche-test.pdf'
open(PDF,'wb').write(b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n")
def docs(pg): return pg.evaluate("shDocs().map(d=>d.name).sort().join(',')")
def pubdocs(): return db("select coalesce(string_agg(data->>'name',',' order by data->>'name'),'') from shared_recipes where not deleted and data->>'type'='doc'")
with sync_playwright() as p:
    b=p.chromium.launch()
    A=newpage(b); A.goto(APP); A.wait_for_timeout(1200)
    gate_server(A); signup(A,'Emmanuel','emmanuel@test.fr')
    if 'sont-elles' in A.inner_text('#gate').lower(): A.click("text=Oui, ce sont les miennes")
    ok(wait_sync(A),'Emmanuel connecté')
    # ── document partagé dans un dossier ──
    A.evaluate("PART.tab='mine';goPage('partage')"); A.wait_for_timeout(300)
    A.set_input_files('#part-doc-file',PDF); A.wait_for_timeout(700)
    A.evaluate("(()=>{var s=document.getElementById('pk-fold'); var o=document.createElement('option'); o.textContent=o.value='Cours empois'; s.appendChild(o); s.value='Cours empois';})()")
    A.click('#pk-foot .btn-gold'); A.wait_for_timeout(300); ok(wait_sync(A,15000),'document partagé + synchro')
    aid=A.evaluate("shDocs()[0].att.id"); uid=A.evaluate("clUid()")
    ok(pubdocs()=='fiche-test','serveur : document publié')
    ok(db("select count(*) from user_docs where kind='shd' and not deleted")=='1','liste : un élément « shd » par document (plus un seul bloc)')
    ok(db("select count(*) from user_docs where kind='cfg' and id='v4_shdocs'")=='0','plus d’ancienne liste en un bloc envoyée')
    ok(db("select (data is null)::text||'|'||coalesce(path,'') from attachments where id='%s'"%aid)=='true|%s/%s'%(uid,aid),'fichier : fiche en base sans contenu, chemin dans le stockage')
    ok(db("select count(*) from storage.objects where bucket_id='att' and name='%s/%s'"%(uid,aid))=='1','fichier rangé dans le stockage (dossier du compte)')
    # ── téléphone, même compte ──
    T=newpage(b,True); T.goto(APP); T.wait_for_timeout(1200); gate_server(T); gate_auth(T,'login','emmanuel@test.fr')
    if 'sont-elles' in T.inner_text('#gate').lower(): T.click("text=Non")
    ok(wait_sync(T,15000),'téléphone connecté')
    ok(docs(T)=='fiche-test','téléphone : le document partagé est dans sa liste')
    r=T.evaluate("(()=>{LS.removeItem(attKey('%s')); return attGet('%s').then(d=>d.slice(0,28),e=>'ERR '+e.message);})()"%(aid,aid))
    ok(r.startswith('data:application/pdf;base64,'),'téléphone : PDF téléchargé depuis le stockage ('+r[:40]+')')
    # ── appareil qui ne l'a pas (copie ancienne) : il ne retire RIEN ──
    T.evaluate("CLOUD.applying=true; LS.setItem('v4_shdocs','[]'); CLOUD.applying=false;")
    T.evaluate("clPublish()"); T.wait_for_timeout(1200)
    ok(pubdocs()=='fiche-test','liste vide sur un appareil : le partage reste en ligne')
    ok(sync(T) and docs(T)=='fiche-test','et le document revient tout seul dans la liste du téléphone')
    # ── ancienne version de l'appli qui renvoie une liste vide en un bloc ──
    db("insert into user_docs(user_id,kind,id,data,deleted,updated_at) values ('%s','cfg','v4_shdocs','[]',false,clock_timestamp()) on conflict (user_id,kind,id) do update set data='[]',updated_at=clock_timestamp()"%uid)
    ok(sync(A) and docs(A)=='fiche-test' and pubdocs()=='fiche-test','ancienne liste vide reçue : rien n’est retiré')
    # ── retrait volontaire depuis le téléphone ──
    T.evaluate("partUnshareDoc(shDocs()[0].id)"); T.wait_for_timeout(300)
    ok(sync(T) and pubdocs()=='','retrait volontaire : plus en ligne')
    ok(db("select count(*) from shared_trash where data->>'name'='fiche-test'")=='1','corbeille du serveur : une copie du partage retiré est gardée')
    ok(sync(A) and sync(A) and docs(A)=='' and pubdocs()=='','ordinateur : document retiré aussi, et pas republié')
    # ── livres ──
    A.evaluate("(()=>{var b=bkNew('Livre de stage',false); b.items=[{id:recipes[0].id}]; bkSave(b);})()")
    ok(sync(A) and db("select data->>'title' from user_docs where kind='bk' and not deleted")=='Livre de stage','livre enregistré sur le compte')
    ok(sync(T) and T.evaluate("bkAll().map(b=>b.title).join(',')")=='Livre de stage','téléphone : le livre arrive')
    T.evaluate("(()=>{var b=bkAll()[0]; b.title='Livre de stage 2027'; bkSave(b);})()")
    ok(sync(T) and sync(A) and A.evaluate("bkAll().map(b=>b.title).join(',')")=='Livre de stage 2027','modif sur le téléphone → ordinateur à jour')
    # un livre jamais synchronisé n'est pas effacé par un chargement complet
    n=A.evaluate("(()=>{var l=bkAll(); l.push({id:'bkloc1',title:'Livre local',items:[],createdAt:now(),updatedAt:now()}); CLOUD.applying=true; bkPutAll(l); CLOUD.applying=false; return clPullTable('user_docs','kind,id,data,deleted,updated_at','user_id=eq.'+clUid(),null).then(rows=>{ clApply(rows,CL_KINDS); return bkAll().map(b=>b.title).sort().join(','); });})()")
    ok(n=='Livre de stage 2027,Livre local','chargement complet : livre local jamais envoyé gardé ('+n+')')
    A.evaluate("(()=>{var l=bkAll().filter(b=>b.id!=='bkloc1'); bkPutAll(l);})()"); sync(A)
    # suppression d'un livre
    A.evaluate("bkPutAll([])"); ok(sync(A) and sync(T) and T.evaluate("bkAll().length")==0,'livre supprimé → supprimé sur le téléphone')
    # pages PDF ajoutées à un livre : envoyées dans le stockage
    A.evaluate("(()=>{var b=bkNew('Livre PDF',false); attPut('bkextpdf1','data:application/pdf;base64,JVBERi0xLjQK'); b.layout=[{k:'cover'},{k:'ext',att:{id:'bkextpdf1',name:'annexe.pdf'},p:0}]; bkSave(b);})()")
    ok(sync(A) and sync(A) and db("select count(*) from storage.objects where name='%s/bkextpdf1'"%uid)=='1','livre : PDF ajouté envoyé dans le stockage')
    ok(sync(T) and T.evaluate("(()=>{LS.removeItem(attKey('bkextpdf1')); return attGet('bkextpdf1').then(d=>d.slice(0,20),e=>'ERR');})()").startswith('data:application/pdf'),'téléphone : PDF du livre retrouvé')
    # ── fichiers déjà en ligne dans la base : renvoyés dans le stockage une fois ──
    db("update attachments set data='data:application/pdf;base64,JVBERi0xLjQK', path=null where id='bkextpdf1'")
    A.evaluate("CLOUD.st.v15s=0; clSaveState()")
    ok(sync(A) and db("select (data is null)::text||'|'||coalesce(path,'') from attachments where id='bkextpdf1'")=='true|%s/bkextpdf1'%uid,'ancien fichier de l’appareil déplacé dans le stockage')
    # ── un autre compte ──
    link=A.evaluate("clInviteLink()")
    B=newpage(b); B.goto(APP); B.wait_for_timeout(900); B.goto(link); B.wait_for_timeout(1400); signup(B,'Paul','paul@test.fr')
    if 'sont-elles' in B.inner_text('#gate').lower(): B.click("text=Oui, ce sont les miennes")
    ok(wait_sync(B),'Paul connecté')
    # Emmanuel repartage un PDF ; une fiche privée jointe à une recette non partagée
    A.evaluate("PART.tab='mine';goPage('partage')"); A.wait_for_timeout(200)
    A.set_input_files('#part-doc-file',PDF); A.wait_for_timeout(700); A.click('#pk-foot .btn-gold'); A.wait_for_timeout(300)
    A.evaluate("(()=>{attPut('privatt1','data:application/pdf;base64,JVBERi0xLjQK'); var r=recipes[0]; r.attachments=[{id:'privatt1',name:'prive.pdf',mime:'application/pdf',size:9}]; r.updatedAt=now(); persist(); clQueueAttUp('privatt1');})()")
    ok(sync(A) and sync(A),'synchro Emmanuel')
    sid=A.evaluate("shDocs()[0].att.id")
    sync(B)
    r=B.evaluate("(()=>{LS.removeItem(attKey('%s')); return attGet('%s').then(d=>d.slice(0,20),e=>'ERR '+e.message);})()"%(sid,sid))
    ok(r.startswith('data:application/pdf'),'Paul : ouvre le PDF partagé (stockage) '+r[:30])
    r=B.evaluate("stDownload('%s/privatt1').then(()=>'lu',e=>'refus')"%uid)
    ok(r=='refus','Paul ne peut pas lire une fiche privée d’Emmanuel')
    r=B.evaluate("stUpload('%s/pirate','data:text/plain;base64,QQ==').then(()=>'écrit',e=>'refus')"%uid)
    ok(r=='refus','Paul ne peut pas écrire dans le dossier d’Emmanuel')
    r=B.evaluate("stUpload(clUid()+'/x1','data:text/plain;base64,QQ==').then(()=>'ok',e=>'refus '+e.message)")
    ok(r=='ok','Paul peut écrire dans son propre dossier')
    r=B.evaluate("fetch(stUrl('object/att/'+clUid()+'/x1'),{method:'DELETE',headers:stHeaders()}).then(()=>stDownload(clUid()+'/x1')).then(()=>'toujours là',e=>'effacé')")
    ok(r=='toujours là','un appareil ne peut pas effacer un fichier du stockage')
    # ── ancien document rangé dans la base : toujours lisible ──
    db("insert into attachments(id,owner,name,mime,size,data) values ('oldatt1','%s','vieux.pdf','application/pdf',9,'data:application/pdf;base64,JVBERi0xLjQK')"%uid)
    r=A.evaluate("attGet('oldatt1').then(d=>d.slice(0,20),e=>'ERR '+e.message)"); ok(r.startswith('data:application/pdf'),'ancien fichier (dans la base) : toujours lisible')
    # ── serveur sans stockage : on revient à l'ancienne méthode ──
    db("update storage.buckets set id=id where false")
    r=A.evaluate("(()=>{var u=ST_BUCKET; ST_BUCKET='absent'; attPut('fallb1','data:application/pdf;base64,JVBERi0xLjQK'); var r=recipes[0]; r.attachments=(r.attachments||[]).concat([{id:'fallb1',name:'f.pdf',mime:'application/pdf',size:9}]); r.updatedAt=now(); persist(); clQueueAttUp('fallb1'); return clSync().then(()=>{ST_BUCKET=u; return CLOUD.noStorage?'repli':'?';});})()")
    A.wait_for_timeout(500)
    ok(r=='repli' and db("select (data is not null)::text from attachments where id='fallb1'")=='true','pas de stockage : fichier envoyé à l’ancienne')
    A.evaluate("CLOUD.noStorage=0")
    # ── Quoi de neuf + bandeau notifications ──
    A.evaluate("window.NEWS_FORCE=true; LS.removeItem('v4_news_seen'); goPage('home'); newsAuto()"); A.wait_for_timeout(400)
    ok(A.is_visible('#m-news') and A.evaluate('NEWS[0].items[0][1]') in A.inner_text('#m-news'),'« Quoi de neuf » s’ouvre après la mise à jour')
    A.screenshot(path=OUT+'news_desktop.png')
    A.click('#m-news .m-foot .btn-gold'); A.wait_for_timeout(300)
    ok(not A.is_visible('#m-news') and A.evaluate("LS.getItem('v4_news_seen')")==A.evaluate("NEWS[0].id"),'fermé : ne revient plus')
    ok('Messagerie' not in A.inner_text('#news-body'),'à l’ouverture automatique : seulement la dernière mise à jour')
    A.evaluate("newsAuto()"); A.wait_for_timeout(200); ok(not A.is_visible('#m-news'),'pas réaffiché')
    A.evaluate("openNotifs()"); A.wait_for_timeout(200); ok('Quoi de neuf' in A.inner_text('#ntf-body'),'cloche : lien « Quoi de neuf »')
    A.click('.nw-lnk'); A.wait_for_timeout(300); ok(A.is_visible('#m-news') and 'Messagerie' in A.inner_text('#news-body'),'cloche → toutes les nouveautés'); A.evaluate("newsClose()")
    T.evaluate("PUSH.st='ios-install'; goPage('home')"); T.wait_for_timeout(500)
    ok(T.is_visible('#h-pban') and 'Comment' in T.inner_text('#h-pban'),'accueil (iPhone) : bandeau « Active les notifications » + « Comment ? »')
    T.screenshot(path=OUT+'home_pban_390.png')
    T.click('#h-pban .btn-gold'); T.wait_for_timeout(300); ok(T.is_visible('#m-push'),'« Comment ? » : ouvre la fenêtre des notifications'); T.evaluate("closeMod('m-push'); PUSH.st='off'; hpBanPaint()")
    T.click('#h-pban .ch-pb-x'); T.wait_for_timeout(200); ok(not T.is_visible('#h-pban'),'bandeau masquable')
    T.evaluate("renderHome()"); T.wait_for_timeout(200); ok(not T.is_visible('#h-pban'),'reste masqué')
    T.evaluate("LS.removeItem('v4_push_hban'); PUSH.st='on'; renderHome()"); T.wait_for_timeout(200); ok(not T.is_visible('#h-pban'),'notifications déjà actives : pas de bandeau')
    w=T.evaluate("document.documentElement.scrollWidth"); ok(w<=390,'390 px : pas de débordement ('+str(w)+')')
    ok(not A.errs and not T.errs and not B.errs,'pas d’erreur JS '+str((A.errs+T.errs+B.errs)[:3]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
