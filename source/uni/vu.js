// ══ LECTURE DES MESSAGES ET PRÉSENCE ══════════════════════════════════
// Chaque appli signale au serveur qu'elle est ouverte (toutes les minutes,
// seulement si elle est affichée) et jusqu'où une discussion a été lue.
// Seuls les admins peuvent consulter : « Vu par » sur un message, et la
// liste des personnes en ligne (Messages et Administration).
var VU={sent:{},ping:0,list:null,at:0,mode:'',mid:0};
function vuAdmin(){ return chReady()&&typeof clIsAdmin==='function'&&clIsAdmin(); }
function vuAgo(s){
  if(s==null) return 'pas encore vu';
  if(s<3600) return 'vu il y a '+Math.max(1,Math.round(s/60))+' min';
  if(s<86400) return 'vu il y a '+Math.round(s/3600)+' h';
  var j=Math.round(s/86400); return 'vu il y a '+j+' jour'+(j>1?'s':'');
}
function vuOf(id){ return (VU.list||[]).find(function(x){ return x.id===id; }); }
function vuCount(){ return (VU.list||[]).filter(function(x){ return x.online; }).length; }
function vuRead(ch){
  var last=chLast(ch); if(!last||!chSeeing()||CHAT.ch!==ch||(VU.sent[ch]||0)>=last) return;
  VU.sent[ch]=last; clRpc('chat_read',{p_channel:ch,p_id:last}).catch(function(){ VU.sent[ch]=0; });
}
function vuLoad(){
  if(!vuAdmin()) return Promise.resolve();
  VU.at=Date.now();
  return clRpc('admin_online',{}).then(function(r){ VU.list=Array.isArray(r)?r:[]; vuPaint(); }).catch(function(){});
}
function vuPaint(){
  if(!vuAdmin()||!VU.list) return;
  if(CUR==='chat'){ chRenderList(); vuHead(); }
  if(CUR==='admin') vuAdmCard();
  if(VU.mode==='on') vuBody();
}
// ligne « En ligne » au-dessus des discussions, pastille sur la conversation ouverte
function vuHead(){
  if(!vuAdmin()) return;
  var h=document.getElementById('ch-list'), n=vuCount(); if(!h) return;
  var b=document.getElementById('vu-btn');
  if(!b){ b=document.createElement('button'); b.type='button'; b.id='vu-btn'; b.className='vu-btn'; b.onclick=vuOnline; b.setAttribute('aria-label','Voir qui est en ligne'); h.parentNode.insertBefore(b,h); }
  b.innerHTML='<i class="vu-dot on"></i><span>En ligne'+(VU.list?' · '+n:'')+'</span>'+ic('chev-right');
  var s=document.querySelector('#chat-wrap .ch-rt2 small'), u=/^dm:/.test(CHAT.ch)&&vuOf(chOther(CHAT.ch));
  if(s&&u) s.textContent=u.online?'En ligne':'Conversation privée · '+vuAgo(u.ago);
}
function vuWin(title){
  var m=document.getElementById('m-vu');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-vu"><div class="modal" style="max-width:440px"><div class="m-grip"></div><div class="m-hdr"><h3 id="vu-title"></h3><button type="button" class="m-x" onclick="vuClose()" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="vu-body"></div></div></div>';
    m=d.firstChild; document.body.appendChild(m); m.addEventListener('click',function(e){ if(e.target===m) vuClose(); });
  }
  document.getElementById('vu-title').textContent=title;
  document.getElementById('vu-body').innerHTML='<div class="empty"><div class="inv-spin"></div></div>'; m.classList.add('show');
}
function vuClose(){ VU.mode=''; var m=document.getElementById('m-vu'); if(m) m.classList.remove('show'); }
function vuSec(t,list,sub,on){
  var me=chMe();
  return '<div class="vu-sec">'+t+' · '+list.length+'</div>'+(list.length?list.map(function(x){
    return '<div class="vu-r">'+chAv(x.name,'sm'+(on?' vu-on':''))+'<div><b>'+esc(x.name)+(x.id===me?' (toi)':'')+'</b>'+(sub?'<small>'+esc(sub(x))+'</small>':'')+'</div></div>'; }).join(''):'<div class="vu-none">Personne</div>');
}
function vuOnline(){ VU.mode='on'; vuWin('Qui est en ligne'); if(VU.list) vuBody(); vuLoad(); }
function vuBody(){
  var el=document.getElementById('vu-body'); if(!el) return; var L=VU.list||[];
  el.innerHTML=vuSec('En ligne',L.filter(function(x){ return x.online; }),null,true)+vuSec('Hors ligne',L.filter(function(x){ return !x.online; }),function(x){ return vuAgo(x.ago); })+
    '<p class="vu-note">En ligne : l’appli est affichée à l’écran en ce moment. Suivi commencé le 25 décembre 2026.</p>';
}
function chWho(id){
  if(!vuAdmin()) return; VU.mode='msg'; VU.mid=id; vuWin('Vu par');
  clRpc('chat_readers',{p_id:id}).then(function(L){
    if(VU.mode!=='msg'||VU.mid!==id) return; L=L||[];
    document.getElementById('vu-body').innerHTML=vuSec('Lu',L.filter(function(x){ return x.read; }))+vuSec('Pas encore lu',L.filter(function(x){ return !x.read; }))+
      '<p class="vu-note">Suivi commencé le 25 décembre 2026 : une lecture plus ancienne n’est pas comptée tant que la personne n’a pas rouvert la discussion.</p>';
  }).catch(function(e){ if(VU.mode==='msg'&&VU.mid===id) document.getElementById('vu-body').innerHTML='<div class="empty"><div class="empty-s">'+esc(chErr(e))+'</div></div>'; });
}
function vuAdmCard(){
  var w=document.getElementById('adm-wrap'); if(!w||!vuAdmin()||!VU.list) return;
  var c=document.getElementById('vu-adm'), on=VU.list.filter(function(x){ return x.online; });
  if(!c){ c=document.createElement('div'); c.id='vu-adm'; c.className='cw'; w.insertBefore(c,w.firstChild); }
  c.innerHTML='<div class="cw-t"><i class="vu-dot on"></i> En ligne · '+on.length+'</div><div class="vu-adm-r"><span>'+(on.length?esc(on.map(function(x){ return x.name; }).join(', ')):'Personne en ce moment')+'</span><button type="button" class="btn btn-ghost btn-sm" onclick="vuOnline()">Voir tout le monde</button></div>';
}
(function(){
  var _r=chRender; chRender=function(){ var r=_r.apply(this,arguments); if(chReady()&&!CHAT.err) vuHead(); return r; };
  var _i=chInit; chInit=function(){ var r=_i.apply(this,arguments); vuLoad(); return r; };
  var _f=chFetch; chFetch=function(){ var p=_f.apply(this,arguments), ch=CHAT.ch; return p.then(function(r){ vuRead(ch); return r; }); };
  var _a=renderAdmin; renderAdmin=function(){ var r=_a.apply(this,arguments); vuAdmCard(); return r; };
  var _g=goPage; goPage=function(p){ var r=_g.apply(this,arguments); vuClose(); if(p==='admin') vuLoad(); return r; };
  function beat(){
    try{
      if(document.hidden||!chReady()) return; var t=Date.now();
      if(t-VU.ping>60000){ VU.ping=t; clRpc('presence_ping',{}).catch(function(){}); }
      if(vuAdmin()&&t-VU.at>30000&&(CUR==='chat'||CUR==='admin'||VU.mode==='on')) vuLoad();
    }catch(e){}
  }
  setInterval(beat,5000);
  document.addEventListener('visibilitychange',beat);
})();
