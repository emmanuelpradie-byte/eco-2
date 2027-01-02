// ══ NOTIFICATIONS DE MESSAGES (comme une vraie appli) ═════════
// Web Push : le téléphone / l’ordinateur reçoit une notification à chaque
// message (conversations privées, et le salon général si on le veut),
// même appli fermée. Sur iPhone : iOS 16.4 ou plus, appli ajoutée à
// l’écran d’accueil. L’envoi est fait par Supabase (fonction push-send).
var PUSH_PUB='BGL8BSZ_aBDkYoXbCIH2Re0dt5j504RHX6QCehElrTXC6r_oKt-eEIQFeh_PHHtfFZ_UVegtguSZpbgLaODByo8';
var PUSH={st:null,sub:null,busy:false};
function pushIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); }
function pushStandalone(){ try{ return !!(window.navigator.standalone||matchMedia('(display-mode: standalone)').matches); }catch(e){ return false; } }
function pushOk(){ return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window; }
function pushGen(){ try{ return LS.getItem('v4_push_gen')!=='0'; }catch(e){ return true; } }
function pushKey(){ var s=PUSH_PUB.replace(/-/g,'+').replace(/_/g,'/'); s+='===='.slice(0,(4-s.length%4)%4); var r=atob(s), a=new Uint8Array(r.length); for(var i=0;i<r.length;i++) a[i]=r.charCodeAt(i); return a; }
function pushB64(buf){ var b=new Uint8Array(buf), s=''; for(var i=0;i<b.length;i++) s+=String.fromCharCode(b[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function pushReg(){ return navigator.serviceWorker.getRegistration().then(function(r){ return r||navigator.serviceWorker.ready; }); }
// état : 'ios-install' | 'unsupported' | 'denied' | 'on' | 'off'
function pushState(){
  if(pushIOS()&&!pushStandalone()) return Promise.resolve('ios-install');
  if(!pushOk()) return Promise.resolve('unsupported');
  if(Notification.permission==='denied') return Promise.resolve('denied');
  return pushReg().then(function(r){ return r&&r.pushManager?r.pushManager.getSubscription():null; }).then(function(s){
    PUSH.sub=s; return s&&Notification.permission==='granted'?'on':'off';
  }).catch(function(){ return 'off'; });
}
function pushSave(s){
  var j=s.toJSON?s.toJSON():{endpoint:s.endpoint,keys:{p256dh:pushB64(s.getKey('p256dh')),auth:pushB64(s.getKey('auth'))}};
  try{ LS.setItem('v4_push_ep',j.endpoint); }catch(e){}
  return clRpc('push_subscribe',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_general:pushGen(),p_ua:navigator.userAgent.slice(0,200)});
}
// étapes visibles + journal envoyé au serveur (pour comprendre un blocage sur un téléphone)
function pushLog(step,msg){ try{ PUSH.log=(PUSH.log||[]).concat([[step,msg]]); var e=document.getElementById('push-log'); if(e) e.innerHTML=pushLogHTML(); clRpc('push_log',{p_step:step,p_msg:String(msg||'').slice(0,500),p_ua:(navigator.userAgent+' | standalone='+pushStandalone()+' | perm='+(window.Notification?Notification.permission:'none')).slice(0,200)}).catch(function(){}); }catch(e){} }
function pushLogHTML(){ return (PUSH.log||[]).map(function(x){ var bad=/^(erreur|refus|délai)/i.test(x[0]); return '<div class="push-lg'+(bad?' bad':'')+'"><b>'+esc(x[0])+'</b> '+esc(x[1]||'')+'</div>'; }).join(''); }
function pushWait(p,ms,what){ return new Promise(function(ok,ko){ var t=setTimeout(function(){ ko(new Error('délai dépassé : '+what)); },ms); Promise.resolve(p).then(function(v){ clearTimeout(t); ok(v); },function(e){ clearTimeout(t); ko(e); }); }); }
function pushEnable(){
  if(PUSH.busy) return; if(!chReady()){ toast('Connecte-toi à ton compte d’abord','err'); return; }
  if(!pushOk()){ pushLog('erreur','Ce navigateur ne gère pas les notifications (Notification='+('Notification' in window)+', PushManager='+('PushManager' in window)+')'); toast('Notifications impossibles ici : ouvre l’appli depuis son icône (iOS 16.4 ou plus)','err'); return; }
  PUSH.busy=true; PUSH.log=[];
  if(!document.getElementById('m-push')||!document.getElementById('m-push').classList.contains('show')) pushSheet(true);
  pushLog('début','iOS='+pushIOS()+' écran d’accueil='+pushStandalone()+' push='+('PushManager' in window)+' autorisation='+(window.Notification?Notification.permission:'aucune'));
  var perm;
  try{
    // la demande d’autorisation doit partir directement du toucher (iPhone)
    perm=Notification.permission==='granted'?Promise.resolve('granted'):new Promise(function(ok){ var r=Notification.requestPermission(function(x){ ok(x); }); if(r&&r.then) r.then(ok); });
  }catch(e){ perm=Promise.reject(e); }
  pushWait(perm,60000,'autorisation').then(function(p){
    pushLog('autorisation',p);
    if(p!=='granted') throw new Error(p==='denied'?'denied':'Autorisation non accordée ('+p+')');
    return pushWait(pushReg(),15000,'service worker');
  }).then(function(r){
    if(!r||!r.pushManager) throw new Error('service worker absent : rouvre l’appli puis réessaie');
    pushLog('service worker','ok ('+(r.active?'actif':'en attente')+')');
    return pushWait(r.pushManager.getSubscription().then(function(s){ return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKey()}); }),30000,'abonnement Apple/Google');
  }).then(function(s){ PUSH.sub=s; pushLog('abonnement',String(s.endpoint).split('/')[2]); return pushWait(pushSave(s),20000,'enregistrement serveur'); }).then(function(){
    pushLog('enregistré','ok'); toast('Notifications activées','ok'); PUSH.st='on'; pushPaint();
  }).catch(function(e){
    var m=(e&&(e.message||e.name))||String(e);
    pushLog('erreur',m);
    toast(m==='denied'?'Notifications bloquées : autorise-les dans les réglages du téléphone':'Impossible d’activer : '+m,'err');
    pushRefresh();
  }).then(function(){ PUSH.busy=false; });
}
function pushDisable(){
  var s=PUSH.sub; PUSH.busy=true;
  Promise.resolve(s?clRpc('push_unsubscribe',{p_endpoint:s.endpoint}).catch(function(){}):null).then(function(){ return s?s.unsubscribe():null; })
    .then(function(){ try{ LS.removeItem('v4_push_ep'); }catch(e){} PUSH.sub=null; PUSH.st='off'; toast('Notifications désactivées','ok'); pushPaint(); })
    .catch(function(){ pushRefresh(); }).then(function(){ PUSH.busy=false; });
}
function pushSetGen(on){
  try{ LS.setItem('v4_push_gen',on?'1':'0'); }catch(e){}
  if(PUSH.sub) pushSave(PUSH.sub).then(function(){ toast(on?'Salon général : notifications activées':'Salon général : plus de notifications','ok'); },function(e){ toast(chErr(e),'err'); });
  pushPaint();
}
function pushRefresh(){ return pushState().then(function(st){ PUSH.st=st; pushPaint(); return st; }); }

// ── affichage : cloche dans l’en-tête des Messages + bandeau d’invitation + fenêtre ──
function pushPaint(){
  var st=PUSH.st, b=document.getElementById('ch-bell');
  if(b){ b.classList.toggle('on',st==='on'); b.innerHTML=ic(st==='on'?'bell':'bell-off'); b.title=b.ariaLabel=st==='on'?'Notifications activées':'Activer les notifications'; }
  var ban=document.getElementById('ch-pban'), hide=false; try{ hide=LS.getItem('v4_push_ban')==='0'; }catch(e){}
  if(ban){
    var show=!hide&&(st==='off'||st==='ios-install');
    ban.style.display=show?'':'none';
    if(show) ban.innerHTML='<span class="ch-pb-i">'+ic('bell')+'</span><span class="ch-pb-t"><b>Recevoir les messages en notification</b><small>'+(st==='ios-install'?'Sur iPhone : ajoute d’abord l’appli à l’écran d’accueil':'Même quand l’appli est fermée')+'</small></span>'+
      '<button type="button" class="btn btn-gold btn-sm" onclick="'+(st==='ios-install'?'pushSheet()':'pushEnable()')+'">'+(st==='ios-install'?'Comment ?':'Activer')+'</button><button type="button" class="ch-pb-x" aria-label="Masquer" onclick="try{LS.setItem(\'v4_push_ban\',\'0\')}catch(e){};pushPaint()">'+ic('x')+'</button>';
  }
  var sh=document.getElementById('push-body'); if(sh) sh.innerHTML=pushSheetHTML();
}
function pushSheetHTML(){
  var st=PUSH.st, gen=pushGen();
  var tg=function(on,fn,lb,sub){ return '<button type="button" class="push-row" role="switch" aria-checked="'+on+'" onclick="'+fn+'"><span><b>'+lb+'</b><small>'+sub+'</small></span><i class="push-sw'+(on?' on':'')+'"></i></button>'; };
  if(st==='ios-install') return '<div class="push-step"><p>Sur iPhone, les notifications marchent quand l’appli est installée sur l’écran d’accueil (iOS 16.4 ou plus récent) :</p><ol><li>Ouvre l’appli dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> '+ic('upload')+'.</li><li>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li><li>Ouvre l’appli depuis sa nouvelle icône, puis reviens ici et touche <b>Activer</b>.</li></ol><button type="button" class="btn btn-ghost btn-sm" onclick="pushEnable()">J’ai déjà ouvert l’appli depuis l’icône : activer quand même</button><div id="push-log" class="push-log">'+pushLogHTML()+'</div></div>';
  if(st==='unsupported') return '<p class="push-p">Ce navigateur ne sait pas recevoir de notifications. Sur ordinateur, utilise Chrome, Edge, Firefox ou Safari récent.</p>';
  if(st==='denied') return '<p class="push-p">Les notifications sont <b>bloquées</b> pour ecoBymie. Pour les réactiver :</p><ul class="push-ul"><li><b>iPhone</b> : Réglages → Notifications → ecoBymie (ou eblyte, eco-byte, Économat) → Autoriser.</li><li><b>Ordinateur</b> : clique sur le cadenas à gauche de l’adresse → Notifications → Autoriser.</li></ul><button type="button" class="btn btn-ghost btn-sm" onclick="pushRefresh()">'+ic('refresh')+' Vérifier à nouveau</button>';
  return tg(st==='on',st==='on'?'pushDisable()':'pushEnable()','Notifications de messages','Une notification pour chaque message reçu, même appli fermée')+
    (st==='on'&&!chGenOff()?tg(gen,'pushSetGen('+(!gen)+')','Salon général aussi','Sinon : seulement tes conversations privées'):'')+
    '<p class="push-note">'+ic('info')+' À activer sur chaque appareil (téléphone, ordinateur).</p><div id="push-log" class="push-log">'+pushLogHTML()+'</div>';
}
function pushSheet(){
  var m=document.getElementById('m-push');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-push"><div class="modal" style="max-width:460px"><div class="m-grip"></div><div class="m-hdr"><h3>Notifications</h3><button class="m-x" onclick="closeMod(\'m-push\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="push-body"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  document.getElementById('push-body').innerHTML=pushSheetHTML(); openMod('m-push'); if(!arguments[0]) pushRefresh().then(function(st){ if(st!=='on'&&st!=='off') pushLog('état',st+' · écran d’accueil='+pushStandalone()+' · push='+('PushManager' in window)+' · notif='+('Notification' in window)); });
}

// ── branchements ──
(function(){
  // en-tête de la liste des discussions : cloche + bandeau
  var _r=chRender;
  chRender=function(){
    var r=_r.apply(this,arguments);
    try{
      var lh=document.querySelector('#chat-wrap .ch-lh');
      if(lh&&!document.getElementById('ch-bell')){ lh.insertAdjacentHTML('beforeend','<button type="button" id="ch-bell" class="ch-bell" onclick="pushSheet()"></button>'); }
      var l=document.querySelector('#chat-wrap .ch-l');
      if(l&&!document.getElementById('ch-pban')){ var q=l.querySelector('.ch-ls-q'); (q||lh).insertAdjacentHTML('afterend','<div id="ch-pban" class="ch-pban" style="display:none"></div>'); }
      if(PUSH.st) pushPaint(); else pushRefresh();
    }catch(e){}
    return r;
  };
  // pastille sur l’icône de l’appli (nombre de conversations non lues)
  var _b=chBadge;
  chBadge=function(){ var r=_b.apply(this,arguments); try{ var n=chUnread(); if(navigator.setAppBadge){ if(n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } }catch(e){} return r; };
  // messages du service worker : nouveau message / ouvrir une conversation
  if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',function(e){
    var d=e.data||{};
    if(d.type==='chat-push'){ try{ if(CUR==='chat'&&CHAT.loaded) chFetch(false); else clRpc('chat_threads',{}).then(function(t){ CHAT.threads=t||[]; chBadge(); },function(){}); }catch(x){} }
    if(d.type==='chat-open') pushGo(d.ch);
  });
  // lien #chat=… (ouverture depuis une notification)
  function pushGo(ch){
    var n=0; (function tryOpen(){
      if(chReady()){ goPage('chat'); setTimeout(function(){ try{ chOpen(ch); }catch(e){} },350); try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} return; }
      if(++n<40) setTimeout(tryOpen,250);
    })();
  }
  window.pushGo=pushGo;
  var mh=/#chat=([^&]+)/.exec(location.hash); if(mh) pushGo(decodeURIComponent(mh[1]));
  // l’abonnement suit le compte connecté (resynchro à l’ouverture)
  setTimeout(function(){ try{ if(chReady()) pushState().then(function(st){ PUSH.st=st; if(st==='on'&&PUSH.sub) pushSave(PUSH.sub).catch(function(){}); }); }catch(e){} },3000);
  // déconnexion : plus de notifications pour ce compte sur cet appareil
  if(typeof clLogoutDo==='function'){
    var _l=clLogoutDo;
    clLogoutDo=function(){
      try{
        var s=CLOUD.sess, ep=LS.getItem('v4_push_ep');
        if(s&&ep) fetch(CLOUD.cfg.url+'/rest/v1/rpc/push_unsubscribe',{method:'POST',keepalive:true,headers:{apikey:CLOUD.cfg.key,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify({p_endpoint:ep})}).catch(function(){});
        if(pushOk()) pushReg().then(function(r){ return r&&r.pushManager.getSubscription(); }).then(function(x){ if(x) x.unsubscribe(); }).catch(function(){});
        LS.removeItem('v4_push_ep');
      }catch(e){}
      return _l.apply(this,arguments);
    };
  }
})();
