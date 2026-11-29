import json
from playwright.sync_api import sync_playwright
res=[]
def ok(c,n): res.append(bool(c)); print(('PASS ' if c else 'FAIL ')+n, flush=True)
URL='http://localhost:8811/index.html'
STUB="""()=>{ document.getElementById('gate')&&document.getElementById('gate').remove(); document.documentElement.classList.remove('gated');
 CLOUD.sess={user:{id:'me'},access_token:'t'}; CLOUD.me={status:'active'}; window.clActive=()=>true; window.clUid=()=>'me'; window.__rpc=[];
 window.clRpc=function(f,a){ __rpc.push([f,a]); if(f==='chat_users') return Promise.resolve([{id:'u2',name:'Bob'}]); if(f==='chat_threads') return Promise.resolve([]); if(f==='chat_list') return Promise.resolve([]); return Promise.resolve(null); };
 return 0; }"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        ctx=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1300,'height':900}, has_touch=mob)
        ctx.grant_permissions(['notifications'],origin='http://localhost:8811')
        ctx.add_init_script("window.__perm='default'; Object.defineProperty(Notification,'permission',{get:()=>window.__perm}); Notification.requestPermission=()=>Promise.resolve(window.__perm='granted');")
        pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(1500)
        pg.evaluate("navigator.serviceWorker.ready.then(()=>0)"); pg.wait_for_timeout(500)
        pg.evaluate(STUB)
        # stub de l'abonnement (pas de service push dans ce navigateur de test)
        pg.evaluate("""()=>navigator.serviceWorker.ready.then(r=>{ var cur=null; r.pushManager.getSubscription=()=>Promise.resolve(cur);
          r.pushManager.subscribe=(o)=>{ window.__opts=o; cur={endpoint:'https://fcm.googleapis.com/fcm/send/abc',toJSON:()=>({endpoint:'https://fcm.googleapis.com/fcm/send/abc',keys:{p256dh:'PK',auth:'AU'}}),unsubscribe:()=>{cur=null;return Promise.resolve(true);}}; return Promise.resolve(cur); }; return 0; })""")
        pg.evaluate("()=>{goPage('chat');return 0}"); pg.wait_for_timeout(700)
        ok(pg.is_visible('#ch-bell'),'cloche dans l’en-tête des Messages')
        ok(pg.is_visible('#ch-pban') and 'notification' in pg.inner_text('#ch-pban'),'bandeau « Recevoir les messages en notification »')
        if mob: pg.screenshot(path='/mnt/user-data/outputs/apercu-notif-bandeau-mobile.png')
        pg.click('#ch-pban .btn-gold'); pg.wait_for_timeout(800)
        sub=[a for f,a in pg.evaluate("__rpc") if f=='push_subscribe']
        ok(sub and sub[0]['p_endpoint'].startswith('https://fcm') and sub[0]['p_p256dh']=='PK' and sub[0]['p_general'] is True,'activer → abonnement enregistré sur le serveur')
        ok(pg.evaluate("__opts.userVisibleOnly===true && __opts.applicationServerKey.length===65"),'clé publique VAPID valide (65 octets)')
        ok(pg.evaluate("PUSH.st")=='on' and 'on' in pg.get_attribute('#ch-bell','class') and not pg.is_visible('#ch-pban'),'cloche activée, bandeau masqué')
        lg=pg.inner_text('#push-log'); ok('autorisation' in lg and 'enregistré' in lg,'étapes affichées : '+lg.replace(chr(10),' / '))
        ok(any(f=='push_log' for f,a in pg.evaluate("__rpc")),'étapes envoyées au serveur (diagnostic)')
        pg.evaluate("closeMod('m-push')"); pg.wait_for_timeout(300)
        pg.click('#ch-bell'); pg.wait_for_timeout(500)
        ok('Salon général aussi' in pg.inner_text('#push-body'),'réglages : Salon général aussi')
        if mob: pg.screenshot(path='/mnt/user-data/outputs/apercu-notif-reglages-mobile.png')
        pg.click('#push-body .push-row:has-text("Salon général")'); pg.wait_for_timeout(400)
        sub=[a for f,a in pg.evaluate("__rpc") if f=='push_subscribe']; ok(sub[-1]['p_general'] is False,'salon général désactivé côté serveur')
        # réception d'une notification par le service worker (vrai événement push)
        ok(len(ctx.service_workers)>0,'service worker enregistré')
        pg.evaluate("()=>{ window.__sw=[]; navigator.serviceWorker.addEventListener('message',e=>__sw.push(e.data)); return 0; }")
        pg.evaluate("()=>{goPage('home');return 0}")
        # ouverture d'une conversation depuis la notification
        pg.evaluate("()=>{ closeMod('m-push'); pushGo('dm:me:u2'); return 0; }"); pg.wait_for_timeout(900)
        ok(pg.evaluate("CUR")=='chat' and pg.evaluate("CHAT.ch")=='dm:me:u2' and pg.evaluate("CHAT.open"),'toucher la notification → ouvre la conversation')
        # désactiver
        pg.evaluate("()=>{goPage('chat');return 0}"); pg.wait_for_timeout(500); pg.click('#ch-bell'); pg.wait_for_timeout(400)
        pg.click('#push-body .push-row:has-text("Notifications de messages")'); pg.wait_for_timeout(600)
        ok(any(f=='push_unsubscribe' for f,a in pg.evaluate("__rpc")) and pg.evaluate("PUSH.st")=='off','désactiver → désabonné du serveur')
        ok(not errs,'aucune erreur JS %s'%errs[:2])
        ctx.close()
    # iPhone hors écran d'accueil
    ctx=b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',has_touch=True)
    pg=ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(1200); pg.evaluate(STUB); pg.evaluate("()=>{goPage('chat');return 0}"); pg.wait_for_timeout(700)
    ok('écran d’accueil' in pg.inner_text('#ch-pban'),'iPhone dans Safari : explique d’ajouter à l’écran d’accueil')
    pg.click('#ch-pban .btn-gold'); pg.wait_for_timeout(400); ok('Sur l’écran d’accueil' in pg.inner_text('#push-body'),'étapes d’installation affichées')
    pg.screenshot(path='/mnt/user-data/outputs/apercu-notif-iphone.png')
    b.close()
print('ALL OK' if all(res) else 'ECHEC', sum(res),'/',len(res))
