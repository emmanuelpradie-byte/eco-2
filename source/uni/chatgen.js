// ══ SALON GÉNÉRAL REMPLACÉ PAR UN GROUPE ══════════════════════════════
// Le serveur indique le groupe qui a pris la suite (me().general_to). Le
// salon général n'est alors plus proposé ; les personnes hors du groupe
// gardent leurs autres groupes et leurs conversations privées.
function chGenTo(){ try{ return (CLOUD.me&&CLOUD.me.general_to)||''; }catch(e){ return ''; } }
function chGenOff(){ return !!chGenTo(); }
function chHome(){
  var to=chGenTo(); if(!to) return 'general';
  if(chGroup(to)) return to;
  var t=(CHAT.threads||[]).find(function(x){ return x.channel!=='general'&&(!chIsGrp(x.channel)||chGroup(x.channel)); });
  return t?t.channel:'';
}
function chGenFix(){ if(chGenOff()&&(CHAT.ch==='general'||!CHAT.ch)){ CHAT.ch=chHome(); if(!CHAT.ch) CHAT.open=false; } }
(function(){
  // ce qui était déjà lu dans le salon général le reste dans le groupe
  var _g=chLoadGroups; chLoadGroups=function(){ return _g.apply(this,arguments).then(function(r){ var to=chGenTo(); if(to&&CHAT.seen.general&&CHAT.seen[to]===undefined){ CHAT.seen[to]=CHAT.seen.general; chSaveSeen(); } return r; }); };
  var _r=chRender; chRender=function(){
    chGenFix(); var r=_r.apply(this,arguments);
    if(chGenOff()&&!CHAT.ch){ var p=document.querySelector('#chat-wrap .ch-r'); if(p) p.innerHTML='<div class="ch-empty ch-pickone">'+ic('chat')+'<p>Choisis une discussion</p><small>Ou cherche une personne dans la liste pour lui écrire.</small></div>'; }
    return r;
  };
  var _f=chFetch; chFetch=function(){ chGenFix(); if(!CHAT.ch) return Promise.resolve(); return _f.apply(this,arguments); };
  var _o=chOpen; chOpen=function(ch){ if(ch==='general'&&chGenOff()){ ch=chHome(); if(!ch){ chRender(); return; } } return _o.call(this,ch); };
})();

// ══ SALON GÉNÉRAL D'INFORMATION ═══════════════════════════════════════
// Tout le monde lit ; seuls les admins écrivent. L'appli y publie ses mises
// à jour et ses ajouts dans Partage (messages « app », sans auteur).
function chGenRo(){ try{ return !!(CLOUD.me&&CLOUD.me.general_ro); }catch(e){ return false; } }
function chCanWrite(ch){ return (ch||CHAT.ch)!=='general'||!chGenRo()||(typeof clIsAdmin==='function'&&clIsAdmin()); }
function chIsApp(m){ return !!(m&&m.attach&&m.attach.t==='app'); }
// une annonce complétée remplace la précédente : on n'affiche que la dernière
function chLive(arr){ var old={}; arr.forEach(function(m){ if(chIsApp(m)) (m.attach.rep||[]).forEach(function(id){ old[id]=1; }); }); return arr.filter(function(m){ return !old[m.id]; }); }
function chAppHTML(a){
  if(a.k==='news') return '<div class="ch-app"><div class="ch-app-h">'+ic('sparkle')+'<b>Mise à jour de l’appli</b></div><small>'+esc(a.date||'')+'</small><ul>'+(a.items||[]).map(function(i){ return '<li><b>'+esc(i[1]||'')+'</b> '+esc(i[2]||'')+'</li>'; }).join('')+'</ul></div>';
  var n=a.n||(a.names||[]).length, more=n-(a.names||[]).length;
  return '<div class="ch-app"><div class="ch-app-h">'+ic('users')+'<b>'+n+' ajout'+(n>1?'s':'')+' dans Partage</b></div>'+(a.folder?'<small>'+ic('folder')+' '+esc(a.folder)+'</small>':'')+'<ul>'+(a.names||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+(more>0?'<li>et '+more+' de plus</li>':'')+'</ul>'+
    '<button type="button" class="btn btn-ghost btn-sm" onclick="event.stopPropagation();goPage(\'partage\')">Voir dans Partage</button></div>';
}
(function(){
  var _a=chAttachHTML; chAttachHTML=function(m){ return chIsApp(m)?chAppHTML(m.attach):_a.apply(this,arguments); };
  var _r=chRender; chRender=function(){
    var r=_r.apply(this,arguments); if(CHAT.ch!=='general'||!chGenRo()) return r;
    var w=document.getElementById('chat-wrap'), s=w&&w.querySelector('.ch-rt2 small'); if(!s) return r;
    s.textContent='Infos de l’appli et des admins, visibles par tous';
    var c=w.querySelector('.ch-comp'); if(c&&!chCanWrite()) c.outerHTML='<div class="ch-ro">'+ic('info')+' Seuls les admins peuvent écrire ici.</div>';
    return r;
  };
  var _s=chSend; chSend=function(){ if(!chCanWrite()){ toast('Seuls les admins peuvent écrire dans le salon général','info'); return; } return _s.apply(this,arguments); };
  var _p=chReply; chReply=function(){ if(!chCanWrite()) return; return _p.apply(this,arguments); };
  // l'appli d'un admin annonce les nouveautés pas encore publiées (le serveur évite les doublons)
  var done=false, _b=chLoadBase; chLoadBase=function(){
    var self=this, args=arguments;
    if(done||!chGenRo()||!clIsAdmin()||(navigator.webdriver&&!window.NEWS_POST)) return _b.apply(self,args);
    done=true;
    return NEWS.slice(0,5).reverse().reduce(function(p,n){ return p.then(function(){ return clRpc('chat_news',{p_id:n.id,p_date:n.date,p_items:n.items}); }); },Promise.resolve()).catch(function(e){ console.warn('Annonce non publiée',e); }).then(function(){ return _b.apply(self,args); });
  };
})();
