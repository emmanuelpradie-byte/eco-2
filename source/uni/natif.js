// ══ APPLIS À TÉLÉCHARGER (Windows, Mac, Android) ══════════════════════
// Les applis du dossier « natif » ouvrent ce site dans leur propre fenêtre.
// Ici : enregistrer les fichiers dans Téléchargements (Mac, Android), bouton
// Retour d'Android, couleur de la barre du haut, et bouton « Installer ».
var NAT=window.EcoPont?'android':((window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.eco)?'mac':(window.ECO_NATIF||''));
var NATQ={n:0,names:{}}, INST={ev:null};
function natMsg(o){ if(NAT==='android') EcoPont.msg(JSON.stringify(o)); else webkit.messageHandlers.eco.postMessage(JSON.stringify(o)); }
function natSave(href,name,open){
  var id=++NATQ.n; NATQ.names[id]=name;
  return fetch(href).then(function(r){ return r.blob(); }).then(function(bl){
    natMsg({a:'debut',id:id,nom:name||'fichier',mime:(bl.type||'application/octet-stream').split(';')[0],ouvrir:!!open});
    var P=393216, i=0;   // multiple de 3 : les morceaux en base64 se suivent sans remplissage
    function part(){
      if(i>=bl.size){ natMsg({a:'fin',id:id}); return; }
      return new Promise(function(ok,ko){ var f=new FileReader(); f.onload=function(){ ok(String(f.result).split(',')[1]||''); }; f.onerror=ko; f.readAsDataURL(bl.slice(i,i+P)); }).then(function(b){ i+=P; natMsg({a:'part',id:id,b:b}); return part(); });
    }
    return part();
  }).catch(function(e){ console.warn('Enregistrement',e); toast('Fichier non enregistré','err'); });
}
// réponse de l'appli : fichier enregistré (ok) ou non
function natSaved(id,ok){
  var n=NATQ.names[id]||'Fichier';
  if(!ok){ toast('« '+n+' » n’a pas pu être enregistré','err'); return; }
  toastUndoIc('« '+n+' » enregistré dans Téléchargements',function(){},'check');
  var t=document.getElementById('toast'), b=t&&t.querySelector('.tu'); if(!b) return;
  b.textContent='Ouvrir'; b.onclick=function(){ t.classList.remove('show','has-undo'); natMsg({a:'ouvrir',id:id}); };
}
function natLink(a){ var h=a.href||''; if(!/^(blob|data):/.test(h)) return false; return a.hasAttribute('download')?1:(a.target==='_blank'?2:false); }
// bouton Retour d'Android : ferme la fenêtre ouverte, puis revient en arrière ; faux = quitter
function natBack(){
  try{
    if(document.documentElement.classList.contains('gated')) return false;
    var o=[].slice.call(document.querySelectorAll('.ov.show')).pop();
    if(o){ var x=o.querySelector('.m-x'); if(x) x.click(); else o.classList.remove('show'); return true; }
    if(CUR==='chat'&&CHAT.open&&layIsMob()){ chBack(); return true; }
    if(CUR==='rec-edit'&&Date.now()-(natBack.t||0)>3000){ natBack.t=Date.now(); toast('Appuie encore une fois pour quitter la recette','info'); return true; }
    if(CUR!=='home'){ goBack(); return true; }
  }catch(e){}
  return false;
}
function instStandalone(){ return !!NAT||pushStandalone(); }
function instPage(){ location.href='installer.html'; }
function instGo(){
  if(!INST.ev){ location.href='installer.html'; return; }
  var e=INST.ev; INST.ev=null; e.prompt(); if(e.userChoice) e.userChoice.then(function(r){ if(r&&r.outcome==='accepted') toast('Appli installée','ok'); });
}
(function(){
  if(NAT) document.documentElement.classList.add('natif','natif-'+NAT);
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); INST.ev=e; });
  // pas de notifications appli fermée dans les applis téléchargées
  if(NAT){ pushOk=function(){ return false; }; }
  if(NAT==='mac'||NAT==='android'){
    var _c=HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click=function(){ var k=natLink(this); if(k){ natSave(this.href,this.download||'document.pdf',k===2); return; } return _c.apply(this,arguments); };
    // jsPDF déclenche le clic sur un lien qui n'est pas dans la page
    var _d=HTMLAnchorElement.prototype.dispatchEvent;
    HTMLAnchorElement.prototype.dispatchEvent=function(e){ var k=e&&e.type==='click'&&!this.isConnected&&natLink(this); if(k){ natSave(this.href,this.download||'document.pdf',k===2); return true; } return _d.apply(this,arguments); };
    document.addEventListener('click',function(e){ var a=e.target&&e.target.closest&&e.target.closest('a[href]'), k=a&&natLink(a); if(k){ e.preventDefault(); natSave(a.href,a.download||'document.pdf',k===2); } },true);
  }
  if(NAT==='android'){
    var m=document.querySelector('meta[name=theme-color]'), col=function(){ try{ natMsg({a:'couleur',c:m.content}); }catch(e){} };
    if(m){ col(); new MutationObserver(col).observe(m,{attributes:true}); }
  }
  // Réglages : carte « Télécharger l'appli », toujours visible (utile pour ses autres appareils)
  var _rb=renderBackup; renderBackup=function(){
    var r=_rb.apply(this,arguments), box=document.getElementById('bk-body');
    if(box) box.insertAdjacentHTML('afterbegin','<div class="cw" id="inst-card"><div class="cw-t">'+ic('download')+' Télécharger l’appli</div><div class="cl-p" style="margin:0 0 10px">'+(instStandalone()?'Elle est déjà installée ici. Tu peux aussi la mettre sur un PC Windows, un Mac ou un téléphone Android.':'Pour Windows, Mac et Android, avec son icône et sa propre fenêtre. Sur iPhone, la page explique comment l’ajouter.')+'</div><button type="button" class="btn btn-gold btn-sm" onclick="instPage()">'+ic('download')+' Télécharger l’appli</button></div>');
    return r;
  };
  // écran de connexion : lien discret
  var _gb=gateBody; gateBody=function(st){
    var h=_gb.apply(this,arguments); if(st!=='auth'||instStandalone()) return h;
    return h+'<a class="gate-lnk gate-inst" href="installer.html">'+ic('download')+' Télécharger l’appli</a>';
  };
})();
