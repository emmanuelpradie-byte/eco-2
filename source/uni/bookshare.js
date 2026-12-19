// ══ LIVRE : MONTER UN LIVRE À PLUSIEURS ════════════════════════════════
// Le propriétaire invite des collègues. Le livre est rangé sur le serveur
// (shared_books) avec une copie des recettes et des ingrédients utilisés :
// chacun voit les fiches complètes, même les recettes qui ne sont pas dans
// son carnet. Chaque enregistrement est fusionné avec les changements des
// autres (recettes, chapitres, jours, pages de texte ajoutés ou retirés).
var BS={dirty:{},base:{},timer:null,busy:false,names:{},err:''};
function bsOn(){ return typeof clActive==='function'&&clActive(); }
function bsMine(b){ return !b.sid||b.owner===clUid(); }
function bsData(b){ var d=JSON.parse(JSON.stringify(b)); ['rev','editors','owner','ownerName','names'].forEach(function(k){ delete d[k]; }); return d; }
// copies : on met à jour celles des recettes qu'on a dans son carnet
function bsRefreshSnap(b){
  var mine=bkSnapCollect({items:b.items.filter(function(x){ return recipes.some(function(r){ return r.id===x.id; }); })});
  b.snap=b.snap||{rec:{},ing:{}}; b.snap.rec=Object.assign({},b.snap.rec||{},mine.rec); b.snap.ing=Object.assign({},b.snap.ing||{},mine.ing);
  var keep={}; (function walk(ids,d){ ids.forEach(function(id){ if(keep[id]||d>6) return; keep[id]=1; var r=b.snap.rec[id]||recipes.find(function(z){ return z.id===id; }); if(r) walk((r.items||[]).filter(function(it){ return it.type!=='ingredient'; }).map(function(it){ return it.refId; }),d+1); }); })(b.items.map(function(x){ return x.id; }),0);
  Object.keys(b.snap.rec).forEach(function(id){ if(!keep[id]) delete b.snap.rec[id]; });
}
// fusion à trois : ce qui a changé ici depuis la dernière synchro est appliqué sur la version du serveur
function bsMerge3(base,mine,theirs){
  base=base||{}; var out=JSON.parse(JSON.stringify(theirs||{}));
  var LISTS={items:1,chapters:1,days:1,texts:1};
  Object.keys(Object.assign({},mine,base)).forEach(function(k){
    if(k==='snap') return;
    if(LISTS[k]){
      var B={}, M={}, T={}; (base[k]||[]).forEach(function(x){ B[x.id]=x; }); (mine[k]||[]).forEach(function(x){ M[x.id]=x; }); (out[k]||[]).forEach(function(x){ T[x.id]=x; });
      var res=(out[k]||[]).filter(function(x){ return !(B[x.id]&&!M[x.id]); });      // retirés ici
      res=res.map(function(x){ return M[x.id]&&JSON.stringify(M[x.id])!==JSON.stringify(B[x.id])?M[x.id]:x; });   // modifiés ici
      (mine[k]||[]).forEach(function(x,i){ if(!B[x.id]&&!T[x.id]) res.splice(Math.min(i,res.length),0,x); });       // ajoutés ici
      if(k==='chapters'||k==='days'){ var mo=(mine[k]||[]).map(function(x){ return x.id; }).join(), bo=(base[k]||[]).map(function(x){ return x.id; }).join(); if(mo!==bo){ var pos={}; (mine[k]||[]).forEach(function(x,i){ pos[x.id]=i; }); res.sort(function(a,c){ return (pos[a.id]!=null?pos[a.id]:1e4)-(pos[c.id]!=null?pos[c.id]:1e4); }); } }
      out[k]=res; return;
    }
    if(JSON.stringify(mine[k])!==JSON.stringify(base[k])){ if(mine[k]===undefined) delete out[k]; else out[k]=JSON.parse(JSON.stringify(mine[k])); }
  });
  var sn=out.snap||{rec:{},ing:{}}; if(mine.snap){ sn.rec=Object.assign({},sn.rec||{},mine.snap.rec||{}); sn.ing=Object.assign({},sn.ing||{},mine.snap.ing||{}); } out.snap=sn;
  return out;
}
function bsLocalPut(b){ var l=bkAll(), i=l.findIndex(function(x){ return x.id===b.id; }); if(i>=0) l[i]=b; else l.unshift(b); var was=BS.applying; BS.applying=true; try{ bkPutAll(l); } finally { BS.applying=was; } }
function bsFromRow(row){
  var b=Object.assign({},row.data||{}); b.id=row.id; b.sid=row.id; b.owner=row.owner; b.ownerName=row.owner_name||''; b.editors=row.editors||[]; b.rev=row.updated_at; b.names=row.names||{};
  return b;
}
// ── lire mes livres partagés ──
function bsPull(){
  if(!bsOn()||BS.busy) return Promise.resolve();
  return clRpc('books_mine',{}).then(function(rows){
    rows=rows||[]; var me=clUid(), seen={}, l=bkAll(), changed=false;
    rows.forEach(function(row){
      seen[row.id]=1; var loc=l.find(function(x){ return x.id===row.id; });
      if(row.deleted){
        if(loc&&row.owner!==me){ l=l.filter(function(x){ return x.id!==row.id; }); changed=true; toast('« '+(loc.title||'Livre')+' » : le partage a été arrêté par '+(row.owner_name||'son propriétaire'),'info'); }
        else if(loc&&loc.sid){ ['sid','owner','ownerName','editors','rev','snap','names'].forEach(function(k){ delete loc[k]; }); changed=true; }
        return;
      }
      if(BS.dirty[row.id]) return;
      if(!loc){ var nb=bsFromRow(row); l.unshift(nb); BS.base[row.id]=JSON.parse(JSON.stringify(row.data||{})); changed=true; if(row.owner!==me) toast((row.owner_name||'Un collègue')+' t’invite à monter le livre « '+(nb.title||'Livre')+' »','info'); return; }
      if(String(row.updated_at)!==String(loc.rev||'')){ var i=l.indexOf(loc); l[i]=bsFromRow(row); BS.base[row.id]=JSON.parse(JSON.stringify(row.data||{})); changed=true; }
      else if(!BS.base[row.id]) BS.base[row.id]=JSON.parse(JSON.stringify(row.data||{}));
    });
    // livres dont on a été retiré
    l=l.filter(function(x){ if(x.sid&&x.owner!==me&&!seen[x.id]){ changed=true; toast('Tu ne participes plus au livre « '+(x.title||'Livre')+' »','info'); return false; } return true; });
    if(changed){ var was=BS.applying; BS.applying=true; try{ bkPutAll(l); } finally { BS.applying=was; } if(CUR==='livre'){ var ae=document.activeElement; if(!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&ae.closest('#bk-wrap'))){ try{ renderLivre(true); }catch(e){} } } }
  }).catch(function(e){ BS.err=e.message||''; });
}
// ── enregistrer ──
function bsSchedule(id){ BS.dirty[id]=1; clearTimeout(BS.timer); BS.timer=setTimeout(bsPush,1200); }
function bsPush(){
  if(!bsOn()||BS.busy){ return Promise.resolve(); } var ids=Object.keys(BS.dirty); if(!ids.length) return Promise.resolve();
  BS.busy=true; var chain=Promise.resolve();
  ids.forEach(function(id){ chain=chain.then(function(){ return bsPushOne(id,0); }); });
  return chain.then(function(){ BS.busy=false; },function(e){ BS.busy=false; BS.err=e.message||''; if(!e.net) console.warn('Livre partagé',e); });
}
function bsPushOne(id,tries){
  var b=bkAll().find(function(x){ return x.id===id; }); if(!b||!b.sid){ delete BS.dirty[id]; return Promise.resolve(); }
  if(!b.frozen) bsRefreshSnap(b);
  var data=bsData(b);
  return clRpc('book_save',{p_id:id,p_data:data,p_base:b.rev||null}).then(function(at){
    if(at){ b.rev=at; BS.base[id]=JSON.parse(JSON.stringify(data)); delete BS.dirty[id]; bsLocalPut(b); return; }
    // quelqu'un a enregistré entre-temps : on fusionne et on réessaie
    if(tries>2) throw new Error('Livre partagé : enregistrement impossible');
    return clRpc('books_mine',{}).then(function(rows){
      var row=(rows||[]).find(function(r){ return r.id===id; }); if(!row||row.deleted){ delete BS.dirty[id]; return; }
      var merged=bsMerge3(BS.base[id],data,row.data), nb=bsFromRow(row); Object.assign(nb,merged,{id:id,sid:id,owner:row.owner,ownerName:row.owner_name,editors:row.editors,rev:row.updated_at,names:row.names||{}});
      BS.base[id]=JSON.parse(JSON.stringify(row.data||{})); bsLocalPut(nb);
      return bsPushOne(id,tries+1).then(function(){ if(CUR==='livre'&&BK.cur===id) try{ renderLivre(true); }catch(e){} });
    });
  });
}
// ── inviter, retirer, quitter, arrêter ──
function bsUsers(){ if(typeof CHAT!=='undefined'&&CHAT.users&&CHAT.users.length) return Promise.resolve(CHAT.users); return clRpc('chat_users',{}).then(function(u){ if(typeof CHAT!=='undefined') CHAT.users=u||[]; return u||[]; }); }
function bsName(b,uid){ if(uid===clUid()) return 'Toi'; var n=(b.names||{})[uid]; if(n) return n; var u=typeof CHAT!=='undefined'&&CHAT.users&&CHAT.users.find(function(x){ return x.id===uid; }); return u?u.name:'Participant'; }
function bsInvite(){
  var b=bkGet(); if(!bsOn()){ toast('Connecte-toi à ton compte pour monter un livre à plusieurs','err'); return; }
  if(b.sid&&b.owner!==clUid()){ toast('Seul '+(b.ownerName||'le propriétaire')+' peut inviter','err'); return; }
  bsUsers().then(function(users){
    var ex={}; (b.editors||[]).forEach(function(u){ ex[u]=1; });
    var list=users.filter(function(u){ return u.id!==clUid(); });
    var m=document.getElementById('m-bsinv');
    if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bsinv"><div class="modal" style="max-width:440px"><div class="m-grip"></div><div class="m-hdr"><h3>Monter le livre à plusieurs</h3><button type="button" class="m-x" onclick="closeMod(\'m-bsinv\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bsi-b"></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bsinv\')">Annuler</button><button type="button" class="btn btn-gold" onclick="bsInviteGo()">'+ic('check')+' Inviter</button></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
    document.getElementById('bsi-b').innerHTML='<p class="bks-p">Les personnes choisies pourront ajouter, retirer et adapter des recettes, et modifier chapitres, jours et pages de texte. Elles voient les fiches complètes, même si les recettes ne sont pas dans leur carnet.</p>'+
      '<label class="cn-srch exh-s"><input type="search" placeholder="Rechercher une personne…" oninput="bsInvFilter(this.value)" autocomplete="off">'+ic('search')+'</label><div id="bsi-l">'+
      (list.length?list.map(function(u){ return '<label class="bk-ck bsi-u" data-n="'+esc(u.name||'')+'"><input type="checkbox" value="'+u.id+'"'+(ex[u.id]?' checked':'')+'> '+esc(u.name||'Sans nom')+'</label>'; }).join(''):'<div class="re-hint">Aucun autre compte pour l’instant.</div>')+'</div>';
    openMod('m-bsinv');
  },function(e){ toast('Liste des comptes indisponible : '+(e.message||''),'err'); });
}
function bsInvFilter(q){ document.querySelectorAll('#bsi-l .bsi-u').forEach(function(el){ el.style.display=ecoHas(el.getAttribute('data-n'),q)?'':'none'; }); }
function bsInviteGo(){
  var b=bkGet(), eds=[].slice.call(document.querySelectorAll('#bsi-l input:checked')).map(function(i){ return i.value; });
  closeMod('m-bsinv'); bsShare(b,eds);
}
function bsShare(b,eds){
  b.sid=b.id; b.owner=clUid(); bsRefreshSnap(b); var data=bsData(b);
  return clRpc('book_share',{p_id:b.id,p_data:data,p_editors:eds}).then(function(at){
    b.rev=at; b.editors=eds; BS.base[b.id]=JSON.parse(JSON.stringify(data)); bsLocalPut(b); renderLivre(true);
    toast(eds.length?'Livre partagé avec '+eds.length+' personne'+(eds.length>1?'s':''):'Plus aucun participant','ok');
    return bsPull();
  }).catch(function(e){ toast('Partage impossible : '+(e.message||''),'err'); });
}
function bsRemove(uid){ var b=bkGet(); bsShare(b,(b.editors||[]).filter(function(x){ return x!==uid; })); }
function bsLeave(){
  var b=bkGet(); if(!b.sid) return;
  clRpc('book_leave',{p_id:b.id}).then(function(){ var l=bkAll().filter(function(x){ return x.id!==b.id; }); var was=BS.applying; BS.applying=true; try{ bkPutAll(l); } finally { BS.applying=was; } bkClose(); toast('Tu as quitté le livre « '+(b.title||'Livre')+' »','info'); })
    .catch(function(e){ toast('Impossible : '+(e.message||''),'err'); });
}
function bsStop(){
  var b=bkGet(); if(!b.sid||b.owner!==clUid()) return;
  clRpc('book_stop',{p_id:b.id}).then(function(){ ['sid','owner','ownerName','editors','rev','snap','names'].forEach(function(k){ delete b[k]; }); bsLocalPut(b); renderLivre(true); toast('Partage arrêté : le livre n’est plus qu’à toi','info'); })
    .catch(function(e){ toast('Impossible : '+(e.message||''),'err'); });
}
function bsHTML(b){
  if(!b.sid) return '<div class="re-hint">Invite un ou plusieurs collègues : vous montez le même livre, chacun depuis son appareil.</div><button type="button" class="re-add" onclick="bsInvite()"><span>Inviter des collègues</span>'+ic('users')+'</button>';
  var own=b.owner===clUid(), eds=b.editors||[];
  return '<div class="bs-ppl"><div class="bs-p"><b>'+esc(own?'Toi':bsName(b,b.owner))+'</b><small>propriétaire</small></div>'+eds.map(function(u){
      return '<div class="bs-p"><b>'+esc(bsName(b,u))+'</b><small>participant</small>'+(own?'<button type="button" class="bk-x" aria-label="Retirer '+esc(bsName(b,u))+'" onclick="bsRemove(\''+u+'\')">'+ic('x')+'</button>':'')+'</div>'; }).join('')+'</div>'+
    (BS.err?'<div class="re-hint">'+ic('info')+' '+esc(BS.err)+'</div>':'')+
    (own?'<button type="button" class="re-add" onclick="bsInvite()"><span>Inviter des collègues</span>'+ic('users')+'</button><button type="button" class="re-add" onclick="bsStop()"><span>Arrêter le partage</span>'+ic('x')+'</button>'
        :'<button type="button" class="re-add" onclick="bsLeave()"><span>Quitter ce livre</span>'+ic('x')+'</button>');
}
(function(){
  // chaque modification d'un livre partagé part sur le serveur
  var _save=bkSave; bkSave=function(b){ var r=_save.apply(this,arguments); try{ if(b&&b.sid&&!BS.applying) bsSchedule(b.id); }catch(e){} return r; };
  var _put=bkPutAll; bkPutAll=function(l){
    var r=_put.apply(this,arguments);
    try{ if(!BS.applying&&!(typeof CLOUD!=='undefined'&&CLOUD.applying)){ (l||[]).forEach(function(b){ if(b&&b.sid&&BS.base[b.id]&&JSON.stringify(bsData(b))!==JSON.stringify(BS.base[b.id])) bsSchedule(b.id); }); } }catch(e){}
    return r;
  };
  // supprimer un livre partagé : le participant le quitte, le propriétaire arrête le partage
  if(typeof bkDel==='function'){ var _del=bkDel; bkDel=function(id){ var b=bkAll().find(function(x){ return x.id===id; }); if(b&&b.sid&&bsOn()){ if(b.owner===clUid()) clRpc('book_stop',{p_id:id}).catch(function(){}); else clRpc('book_leave',{p_id:id}).catch(function(){}); } return _del.apply(this,arguments); }; }
  // « supprimée du carnet » : pas pour les recettes des autres participants
  var _gone=bkGone; bkGone=function(id){ var b=BK_CTX; if(b&&b.sid&&b.snap&&b.snap.rec&&b.snap.rec[id]) return false; return _gone.apply(this,arguments); };
  // carte « À plusieurs » dans l'éditeur, badge sur la liste
  var _side=bkSide; bkSide=function(){ var r=_side.apply(this,arguments); try{ var el=document.getElementById('bk-side'), b=bkGet(); if(el&&b.id){ el.insertAdjacentHTML('beforeend','<details class="re-sec"'+(b.sid?' open':'')+'><summary>À plusieurs '+ic('chev-down')+'</summary><div class="be-acts" id="bk-bs">'+bsHTML(b)+'</div></details>'); } }catch(e){} return r; };
  var _card=bkCard; bkCard=function(b){ var h=_card.apply(this,arguments); try{ if(b&&b.sid){ var who=b.owner===clUid()?((b.editors||[]).length+' participant'+((b.editors||[]).length>1?'s':'')):'avec '+(b.ownerName||'un collègue'); h=h.replace(/(<b[^>]*>)/,'$1<span class="bs-tag">'+ic('users')+' '+esc(who)+'</span> '); } }catch(e){} return h; };
  // synchro : avec celle du compte, en ouvrant le Livre, et toutes les 20 s quand un livre partagé est ouvert
  if(typeof clPull==='function'){ var _pull=clPull; clPull=function(){ return _pull.apply(this,arguments).then(function(r){ bsPull(); return r; }); }; }
  var _gp=goPage; goPage=function(p){ var r=_gp.apply(this,arguments); if(p==='livre') bsPull(); return r; };
  setInterval(function(){ try{ if(CUR==='livre'&&BK.cur){ var b=bkGet(); if(b.sid&&!document.querySelector('.ov.show')) bsPush().then(bsPull); } }catch(e){} },20000);
})();
