# page d'installation, lien dans Réglages et à la connexion, ponts des applis téléchargées
import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
R='/home/claude/eco-2/'; UA={'windows':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36','firefox':'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0','mac':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15','android':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36','iphone':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}
import http.server, threading, functools
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8899),type('H',(http.server.SimpleHTTPRequestHandler,),{'__init__':lambda s,*a,**k:http.server.SimpleHTTPRequestHandler.__init__(s,*a,directory=R,**k),'log_message':lambda *a:None})); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,ua in UA.items():
        mob=k in('android','iphone'); c=b.new_context(user_agent=ua,viewport={'width':390,'height':844} if mob else {'width':1280,'height':900}); pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://127.0.0.1:8899/installer.html'); pg.wait_for_timeout(500); t=pg.inner_text('#principal'); want={'windows':'Télécharger pour Windows','firefox':'Télécharger pour Windows','mac':'Télécharger pour Mac','android':'Télécharger pour Android','iphone':'écran d’accueil'}[k]
        ok(want in t and pg.locator('#autres details').count()==3 and not errs,k+' : bon appareil en premier, 3 autres dessous'); ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),k+' : pas de débordement')
        if k=='firefox': ok(pg.is_visible('#principal .edge'),'Firefox : « Ouvrir dans Edge »')
        if k=='windows':
            ok(not pg.is_visible('#principal .edge') and not pg.is_visible('#principal .pwa'),'Chrome sans proposition : consignes écrites')
            pg.evaluate("(()=>{var e=new Event('beforeinstallprompt');e.prompt=()=>{window.__p=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)})()"); ok(pg.is_visible('#principal .pwa'),'bouton « Installer avec ce navigateur »'); pg.click('#principal .pwa'); pg.wait_for_timeout(100); ok(pg.evaluate("window.__p===1") and 'Installée' in pg.inner_text('#principal'),'installation en un geste')
        pg.screenshot(path=OUT+'inst_%s.png'%k,full_page=True); c.close()
    # installable selon Chrome
    c=b.new_context(); pg=c.new_page(); pg.goto('http://127.0.0.1:8899/installer.html'); pg.wait_for_timeout(1500); s=c.new_cdp_session(pg); e=s.send('Page.getInstallabilityErrors')['installabilityErrors']; ok([x['errorId'] for x in e if x['errorId']!='in-incognito']==[],'Chrome juge le site installable '+str(e)); c.close()
    # appli : liens
    pg=newpage(b,False); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); ok(pg.locator('.gate-inst').count()==1,'écran de connexion : « Télécharger l’appli »'); pg.screenshot(path=OUT+'inst_gate.png')
    signup(pg,'Emmanuel','in@test.fr'); wait_sync(pg,15000); pg.evaluate("goPage('backup')"); pg.wait_for_timeout(300); ok(pg.is_visible('#inst-card'),'réglages : carte « Installer l’appli »'); ok(pg.is_visible('#tb-inst') and pg.evaluate("(()=>{var t=document.getElementById('topbar');return t.scrollWidth<=t.clientWidth})()"),'ordinateur : bouton en haut de l’écran'); pg.screenshot(path=OUT+'inst_reglages.png'); ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2])); pg.ctx.close()
    # dans l'appli Android (pont simulé)
    pg=newpage(b,True); pg.add_init_script("window.__m=[];window.EcoPont={msg:s=>__m.push(JSON.parse(s))}"); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); ok(pg.locator('.gate-inst').count()==0 and pg.evaluate("natBack()")==False,'appli Android : pas de lien d’installation, Retour quitte depuis la connexion')
    signup(pg,'Ben','in2@test.fr'); db("update profiles set status='active'"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500); wait_sync(pg,15000)
    pg.evaluate("ingredients.push({id:'e1',name:'Farine',cat:'T',price:1,unit:'kg'});recipes.push({id:'r1',name:'Pain d’épices',cat:'T',notes:'x',items:[{id:'1',type:'ingredient',refId:'e1',qty:1,unit:'kg'}],createdAt:now()});persist();__m.length=0;exRec(recipes.find(r=>r.id==='r1'),'pdf')"); pg.wait_for_timeout(3000)
    r=pg.evaluate("(()=>{var m=__m.filter(x=>x.a!=='couleur');return [m.map(x=>x.a),m[0],atob(m.filter(x=>x.a==='part').map(x=>x.b).join('')).slice(0,5)]})()"); ok(r[0][0]=='debut' and r[0][-1]=='fin' and r[1]['nom'].endswith('.pdf') and r[2]=='%PDF-','PDF envoyé à l’appli : '+str(r))
    pg.evaluate("natSaved(%d,true)"%r[1]['id']); pg.click('#toast .tu'); ok(pg.evaluate("__m[__m.length-1].a")=='ouvrir','message avec « Ouvrir »')
    big=pg.evaluate("(async()=>{var n=1500001,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=(i*7)%251;__m.length=0;await natSave(URL.createObjectURL(new Blob([u])),'g.bin');var s=__m.filter(x=>x.a==='part').map(x=>atob(x.b)).join('');if(s.length!==n)return s.length;for(var i=0;i<n;i++)if(s.charCodeAt(i)!==u[i])return -i;return 'ok'})()"); ok(big=='ok','gros fichier reconstitué à l’identique '+str(big))
    pg.evaluate("goPage('recettes');newsOpen(true)"); ok(pg.evaluate("natBack()") and not pg.is_visible('#m-news') and pg.evaluate("CUR")=='recettes','Retour : ferme la fenêtre'); ok(pg.evaluate("natBack()") and pg.evaluate("CUR")=='home' and pg.evaluate("natBack()")==False,'Retour : accueil, puis quitte')
    pg.evaluate("openEditRec('r1')"); ok(pg.evaluate("natBack()") and pg.evaluate("CUR")=='rec-edit','Retour dans une recette : prévient d’abord'); ok(pg.evaluate("natBack()") and pg.evaluate("CUR")=='recettes','puis revient à la liste')
    pg.evaluate("goPage('backup')"); ok(pg.is_visible('#inst-card') and 'déjà installée' in pg.inner_text('#inst-card'),'appli installée : le bouton reste dans Réglages')
    pg.evaluate("goPage('home')"); ok(not pg.is_visible('#tb-inst'),'téléphone : pas de bouton en plus en haut'); pg.evaluate("document.getElementById('toast').classList.remove('show')"); pg.click('#bn-plus'); pg.wait_for_timeout(300); ok(pg.is_visible('#m-more >> text=Télécharger l’appli'),'téléphone : bouton dans « Plus »'); pg.screenshot(path=OUT+'inst_plus.png')
    ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2])); pg.click('#m-more >> text=Télécharger l’appli'); pg.wait_for_timeout(600); ok('installer.html' in pg.url,'il ouvre la page')
    # page vue depuis l'appli installée
    c=b.new_context(user_agent=UA['iphone'],viewport={'width':390,'height':844}); pg=c.new_page(); pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})"); pg.goto('http://127.0.0.1:8899/installer.html'); pg.wait_for_timeout(400); ok(pg.is_visible('#deja') and pg.inner_text('#fin')=='Revenir à l’appli' and pg.is_visible('#lien'),'page depuis l’appli : déjà installée, envoyer le lien, retour'); pg.click('#autres summary >> nth=0'); ok(pg.is_visible('text=Télécharger pour Windows'),'fichier Windows accessible'); pg.screenshot(path=OUT+'inst_deja.png'); c.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
