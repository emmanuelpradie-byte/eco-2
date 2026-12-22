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
