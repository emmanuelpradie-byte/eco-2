// ══ AMÉLIORATIONS DU 20 DÉCEMBRE ═══════════════════════════════════════
// Accueil « Aujourd'hui », recherche partout, annuler après une modification,
// historique des recettes, état de l'enregistrement (hors connexion),
// sauvegarde complète, démarrage plus léger.

// ── petites aides ──
function u20Today(){ var d=new Date(), p=function(n){ return n<10?'0'+n:''+n; }; return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); }
function u20Ago(ts){
  var t=typeof ts==='number'?ts:Date.parse(ts||''); if(!t) return '';
  var s=(Date.now()-t)/1000; if(s<60) return 'à l’instant'; if(s<3600) return 'il y a '+Math.floor(s/60)+' min';
  if(s<86400) return 'il y a '+Math.floor(s/3600)+' h'; var d=Math.floor(s/86400); return d===1?'hier':'il y a '+d+' jours';
}
// toast avec « Annuler » (icône au choix)
function toastUndoIc(msg,restore,icon){
  toastUndo(msg,restore);
  var t=document.getElementById('toast'); if(t&&icon){ var s=t.querySelector('svg'); if(s){ var w=document.createElement('span'); w.innerHTML=ic(icon); s.replaceWith(w.firstChild); } }
}

// ══ 1. ACCUEIL : « AUJOURD'HUI » ══════════════════════════════════════
function u20TodayHTML(){
  var td=u20Today(), mine=orders.filter(function(o){ return o.date===td; }).sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
  var drafts=orders.filter(function(o){ return o.status!=='validated'; }).sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
  var bon=mine[0]||drafts[0], chips=[];
  if(bon) chips.push('<button type="button" class="td-c" onclick="openEditBon(\''+bon.id+'\')"><span class="td-i">'+ic('bon')+'</span><span class="td-t"><small>'+(bon.date===td?'Bon du jour':'Bon en cours')+'</small><b>'+esc(bon.name)+'</b><em>'+bon.items.length+' article'+(bon.items.length>1?'s':'')+' · '+fEur(orderCost(bon))+'</em></span></button>');
  else chips.push('<button type="button" class="td-c" onclick="openNewBon()"><span class="td-i">'+ic('plus')+'</span><span class="td-t"><small>Bon du jour</small><b>Aucun bon aujourd’hui</b><em>Créer un bon</em></span></button>');
  var un=0; try{ un=typeof chUnread==='function'?chUnread():0; }catch(e){}
  var live=typeof clActive==='function'&&clActive();
  if(live) chips.push('<button type="button" class="td-c'+(un?' hot':'')+'" onclick="goPage(\'chat\')"><span class="td-i">'+ic('chat')+(un?'<i class="td-n">'+(un>9?'9+':un)+'</i>':'')+'</span><span class="td-t"><small>Messages</small><b>'+(un?un+' non lu'+(un>1?'s':''):'Aucun message non lu')+'</b><em>Ouvrir la messagerie</em></span></button>');
  var bks=[]; try{ bks=(typeof bkAll==='function'?bkAll():[]).slice().sort(function(a,b){ return String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')); }); }catch(e){}
  var bk=bks[0];
  if(bk) chips.push('<button type="button" class="td-c" onclick="bkOpen(\''+bk.id+'\')"><span class="td-i">'+ic('book')+'</span><span class="td-t"><small>Dernier livre</small><b>'+esc(bk.title||'Livre sans titre')+'</b><em>'+(function(n){ return n+' recette'+(n>1?'s':''); })((bk.items||[]).filter(function(x){ return !recipes.length||recipes.some(function(r){ return r.id===x.id; }); }).length)+(bk.updatedAt?' · '+u20Ago(bk.updatedAt):'')+'</em></span></button>');
  return '<div class="td-h">Aujourd’hui</div><div class="td-row">'+chips.join('')+'</div>';
}
(function(){
  var _rh=renderHome;
  renderHome=function(){
    _rh.apply(this,arguments);
    var hb=document.getElementById('h-backup'); if(!hb) return;
    var el=document.getElementById('h-today');
    if(!el){ el=document.createElement('div'); el.id='h-today'; el.className='h-today'; hb.parentNode.insertBefore(el,hb.nextSibling); }
    el.innerHTML=u20TodayHTML();
    var sb=document.getElementById('h-gsb');
    if(!sb){ sb=document.createElement('button'); sb.type='button'; sb.id='h-gsb'; sb.className='h-gsb'; sb.setAttribute('onclick','openSearch()'); sb.innerHTML=ic('search')+'<span>Rechercher partout : recettes, ingrédients, bons, livres, messages…</span>'; el.parentNode.insertBefore(sb,el); }
  };
})();

// ══ 7. RECHERCHE PARTOUT ══════════════════════════════════════════════
var U20_PAGES=[
  ['Catalogue des ingrédients','catalogue','box'],['Fournisseurs','fournisseurs','truck'],['Recettes','recettes','book'],['Bons','bons','bon'],
  ['Livres de recettes','livre','book'],['Messagerie','chat','chat'],['Partage','partage','users'],
  ['Réglages · apparence et thème','backup','settings'],['Réglages · compte en ligne','backup','user'],['Sauvegarde et restauration','backup','shield'],['Télécharger l’appli · Windows, Mac, Android','backup','download']
];
(function(){
  var _gr=gsRender;
  gsRender=function(){
    _gr.apply(this,arguments);
    var raw=document.getElementById('gs-in').value.trim(), q=normTxt(raw); if(!q) return;
    var res=document.getElementById('gs-res'), out=GS.items, html='';
    if(out.length===0) res.innerHTML='';
    function section(title,rows){
      if(!rows.length) return;
      html+='<div class="gs-h">'+title+'</div>';
      rows.forEach(function(r){ var i=out.length; out.push(r);
        html+='<div class="gs-r" data-i="'+i+'" onmousemove="gsHover('+i+')" onclick="gsGo('+i+')"><span class="gs-ic">'+r.icon+'</span><span class="gs-t"><b>'+esc(r.t)+'</b>'+(r.m?'<small>'+r.m+'</small>':'')+'</span><span class="gs-go">'+ic('arrow-right')+'</span></div>'; });
    }
    function top(list,name,more){ return list.map(function(x){ var s=gsScore(name(x),q); if(!s&&more&&more(x)) s=0.5; return {x:x,s:s}; }).filter(function(o){ return o.s>0; }).sort(function(a,b){ return b.s-a.s; }).slice(0,6).map(function(o){ return o.x; }); }
    // livres
    try{ section('Livres',top(bkAll(),function(b){ return b.title||''; },function(b){ return ecoHas(b.sub||'',q); }).map(function(b){
      return {icon:ic('book'),t:b.title||'Livre sans titre',m:(b.items||[]).length+' recette'+((b.items||[]).length>1?'s':'')+(b.sub?' · '+esc(b.sub):''),go:function(){ bkOpen(b.id); }}; })); }catch(e){}
    // messages : conversations (nom) et messages déjà chargés (texte)
    try{ if(typeof CHAT!=='undefined'&&typeof clActive==='function'&&clActive()){
      var rows=[], seen={};
      (CHAT.threads||[]).forEach(function(t){ var n=chTitle(t.channel); if(gsScore(n,q)>0&&!seen[t.channel]){ seen[t.channel]=1; rows.push({icon:ic('chat'),t:n,m:esc(String(t.last_body||'').slice(0,60)),go:function(){ goPage('chat'); setTimeout(function(){ chOpen(t.channel); },50); }}); } });
      Object.keys(CHAT.msgs||{}).forEach(function(ch){ (CHAT.msgs[ch]||[]).forEach(function(m){ if(rows.length>=8||!m.body||!ecoHas(m.body,q)) return;
        rows.push({icon:ic('chat'),t:chTitle(ch),m:esc(String(m.body).slice(0,80)),go:function(){ goPage('chat'); setTimeout(function(){ chOpen(ch); },50); }}); }); });
      section('Messages',rows.slice(0,8));
    } }catch(e){}
    // documents partagés
    try{ if(typeof shDocs==='function') section('Documents partagés',top(shDocs(),function(d){ return d.name||d.title||''; }).map(function(d){
      return {icon:ic('file'),t:d.name||d.title||'Document',m:'Partage',go:function(){ goPage('partage'); }}; })); }catch(e){}
    // pages de l'appli
    section('Pages',top(U20_PAGES,function(p){ return p[0]; }).map(function(p){ return {icon:ic(p[2]),t:p[0],m:'',go:function(){ goPage(p[1]); }}; }));
    if(html){ if(res.querySelector('.gs-empty')) res.innerHTML=''; res.insertAdjacentHTML('beforeend',html); GS.items=out; gsMark(); }
  };
})();

// ══ 8. ANNULER APRÈS UNE MODIFICATION ═════════════════════════════════
// suppression d'un livre : plus de fenêtre de confirmation, mais « Annuler »
bkDel=function(id){
  var l=bkAll(), b=l.find(function(x){ return x.id===id; }); if(!b) return;
  var keep=JSON.parse(JSON.stringify(b)), pos=l.indexOf(b);
  bkPutAll(l.filter(function(x){ return x.id!==id; })); if(BK.cur===id) BK.cur=null; renderLivre(); bkNav();
  toastUndo('Livre « '+(b.title||'Livre sans titre')+' » supprimé',function(){
    var l2=bkAll(); if(!l2.some(function(x){ return x.id===id; })){ keep.updatedAt=new Date().toISOString(); l2.splice(Math.min(pos,l2.length),0,keep); bkPutAll(l2); }
    try{ var rm=JSON.parse(LS.getItem('v4_bk_rm')||'{}'); if(rm[id]){ delete rm[id]; LS.setItem('v4_bk_rm',JSON.stringify(rm)); } }catch(e){}
    if(CUR==='livre'){ renderLivre(); bkNav(); } else if(CUR==='home') renderHome();
  });
};
// fiche ingrédient modifiée
(function(){
  var _se=saveEditIng;
  saveEditIng=function(){
    var id=(document.getElementById('edit-cat-id')||{}).value, ing=ingredients.find(function(i){ return i.id===id; }), snap=ing?JSON.stringify(ing):null;
    _se.apply(this,arguments);
    if(!snap||document.getElementById('m-editcat').classList.contains('show')) return;
    var now_=ingredients.find(function(i){ return i.id===id; }); if(!now_||JSON.stringify(now_)===snap) return;
    toastUndoIc('« '+now_.name+' » modifié',function(){
      var k=ingredients.findIndex(function(i){ return i.id===id; }), old=JSON.parse(snap); old.updatedAt=new Date().toISOString();
      if(k>=0) ingredients[k]=old; persist(); refreshAllViews();
    },'edit');
  };
})();

// ══ 9. HISTORIQUE DES RECETTES ════════════════════════════════════════
// Les 10 dernières versions de chaque recette, gardées sur l'appareil et
// envoyées dans le compte en ligne (voir sync3.js).
var RH_KEY='v4_rechist', RH_MAX=10;
try{ if(typeof ACCT_KEYS!=='undefined'&&ACCT_KEYS.indexOf(RH_KEY)<0) ACCT_KEYS.push(RH_KEY); }catch(e){}
function rhAll(){ try{ var o=JSON.parse(LS.getItem(RH_KEY)||'{}'); if(!o||typeof o!=='object') return {};
  Object.keys(o).forEach(function(k){ o[k]=(o[k]||[]).filter(function(v){ return v&&v.r; }); o[k].forEach(function(v){ if(!v.id){ v.rid=k; v.id=k+'~'+v.ts; } }); }); return o; }catch(e){ return {}; } }
function rhPut(o){ try{ LS.setItem(RH_KEY,JSON.stringify(o)); return true; }catch(e){
  // trop plein : on garde moins de versions
  // (seulement sur cet appareil : on oublie leur trace pour ne pas les effacer du compte)
  Object.keys(o).forEach(function(k){ o[k].slice(3).forEach(function(v){ try{ if(CLOUD.st&&CLOUD.st.shadow) delete CLOUD.st.shadow['rh:'+v.id]; }catch(e3){} }); o[k]=o[k].slice(0,3); }); try{ LS.setItem(RH_KEY,JSON.stringify(o)); }catch(e2){} return false; } }
function rhSlim(r){ var c=JSON.parse(JSON.stringify(r)); if(c.image&&c.image.length>2000) c.image='@same'; delete c.attachments; return c; }
function rhSig(r){ var c=rhSlim(r); delete c.updatedAt; delete c.createdAt; return JSON.stringify(c); }
function rhPush(r,why){
  if(!r||!r.id) return; var o=rhAll(), l=o[r.id]||[], s=rhSig(r);
  if(l[0]&&rhSig(l[0].r)===s) return;
  var ts=Date.now(); if(l[0]&&l[0].ts>=ts) ts=l[0].ts+1;
  l.unshift({id:r.id+'~'+ts,rid:r.id,ts:ts,why:why||'',r:rhSlim(r)}); o[r.id]=l.slice(0,Math.max(RH_MAX,l.length-4));   // 4 versions retirées au plus à la fois
  // recettes supprimées depuis plus de deux mois : leur historique est effacé petit à petit
  if(recipes.length){ var n=0; Object.keys(o).forEach(function(k){ if(n||recipes.some(function(x){ return x.id===k; })||!o[k][0]||ts-o[k][0].ts<60*864e5) return; o[k]=o[k].slice(0,Math.max(0,o[k].length-4)); if(!o[k].length) delete o[k]; n=1; }); }
  rhPut(o);
}
function rhList(id){ return (rhAll()[id]||[]).slice(0,RH_MAX); }
function rhDiff(a,b){
  var out=[];
  if(a.name!==b.name) out.push('nom');
  var ia={}, ib={}; (a.items||[]).forEach(function(i){ ia[i.type+':'+i.refId]=i; }); (b.items||[]).forEach(function(i){ ib[i.type+':'+i.refId]=i; });
  var add=0, del=0, qty=0; Object.keys(ib).forEach(function(k){ if(!ia[k]) add++; else if(Number(ia[k].qty)!==Number(ib[k].qty)||ia[k].unit!==ib[k].unit) qty++; }); Object.keys(ia).forEach(function(k){ if(!ib[k]) del++; });
  if(add) out.push(add+' ingrédient'+(add>1?'s':'')+' ajouté'+(add>1?'s':'')); if(del) out.push(del+' retiré'+(del>1?'s':'')); if(qty) out.push(qty+' quantité'+(qty>1?'s':'')+' changée'+(qty>1?'s':''));
  if((a.notes||'')!==(b.notes||'')||(a.notesHtml||'')!==(b.notesHtml||'')) out.push('procédé');
  if((a.cat||'')!==(b.cat||'')) out.push('catégorie');
  return out.length?out.join(', '):'petits changements';
}
(function(){
  var _sv=saveRecipe;
  saveRecipe=function(){
    var id=editRecId, old=id?recipes.find(function(r){ return r.id===id; }):null, snap=old?JSON.parse(JSON.stringify(old)):null;
    var res=_sv.apply(this,arguments);
    if(!snap) return res;
    function after(){
      var cur=recipes.find(function(r){ return r.id===id; }); if(!cur||rhSig(cur)===rhSig(snap)) return false;
      rhPush(snap,'avant modification');
      toastUndoIc('Recette « '+cur.name+' » enregistrée',function(){
        var k=recipes.findIndex(function(r){ return r.id===id; }); if(k<0) return;
        rhPush(recipes[k],'annulé'); var back=JSON.parse(JSON.stringify(snap)); back.updatedAt=new Date().toISOString(); recipes[k]=back; persist(); refreshAllViews();
      },'check');
      return true;
    }
    if(!after()) setTimeout(after,400);
    return res;
  };
})();
function rhCardHTML(){
  var id=editRecId; if(!id) return '';
  var l=rhList(id);
  return '<div class="cw-t">'+ic('clock')+' Historique</div>'+
    (l.length?'<div class="rh-l">'+l.map(function(v,i){ var cur=recipes.find(function(r){ return r.id===id; })||v.r;
      return '<div class="rh-r"><div class="rh-t"><b>'+new Date(v.ts).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' à '+new Date(v.ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'</b><small>'+esc(rhDiff(v.r,cur))+' depuis'+(/appareil/.test(v.why||'')?' · version d’un autre appareil':'')+'</small></div>'+
        '<button type="button" class="btn btn-ghost btn-xs" onclick="rhView('+i+')">'+ic('eye')+' Voir</button><button type="button" class="btn btn-ghost btn-xs" onclick="rhRestore('+i+')">'+ic('undo')+' Revenir</button></div>'; }).join('')+'</div>'
      :'<div class="hc-empty" style="padding:4px 0">Pas encore d’ancienne version. Chaque fois que tu enregistres une modification, la version d’avant est gardée ici (10 au maximum).</div>');
}
function rhPaint(){
  var host=document.getElementById('rh-card');
  if(!host){ var anchor=document.getElementById('r-share-card')||document.querySelector('#page-rec-edit .cw:last-of-type'); if(!anchor) return;
    host=document.createElement('div'); host.className='cw'; host.id='rh-card'; anchor.parentNode.insertBefore(host,anchor.nextSibling); }
  host.style.display=editRecId?'':'none'; host.innerHTML=rhCardHTML();
}
function rhVer(i){ var v=rhList(editRecId)[i]; if(!v) return null; var r=JSON.parse(JSON.stringify(v.r)), cur=recipes.find(function(x){ return x.id===editRecId; }); if(r.image==='@same') r.image=cur?cur.image:''; if(cur) r.attachments=cur.attachments; return r; }
function rhView(i){ var r=rhVer(i); if(!r) return; var keep=recipes; try{ recipes=recipes.map(function(x){ return x.id===r.id?r:x; }); ficheShow(typeof ficheSplit==='function'?ficheSplit(r):ficheData(r)); } finally { recipes=keep; } }
function rhRestore(i){
  var r=rhVer(i), k=recipes.findIndex(function(x){ return x.id===editRecId; }); if(!r||k<0) return;
  var cur=recipes[k]; rhPush(cur,'avant retour en arrière'); r.updatedAt=new Date().toISOString(); recipes[k]=r; persist();
  var id=r.id; openEditRec(id);
  toastUndoIc('Version du '+new Date(rhList(id)[i+1]?rhList(id)[i+1].ts:Date.now()).toLocaleDateString('fr-FR')+' remise',function(){ var j=recipes.findIndex(function(x){ return x.id===id; }); if(j>=0){ recipes[j]=cur; persist(); openEditRec(id); } },'undo');
}
(function(){
  var _ex=recEdExtras;
  recEdExtras=function(){ _ex.apply(this,arguments); try{ rhPaint(); }catch(e){ console.warn(e); } };
})();

// ══ 11. ÉTAT DE L'ENREGISTREMENT ══════════════════════════════════════
// Une pastille claire : « Enregistré », « Envoi en cours… », « Hors connexion ».
function u20SyncState(){
  var on=typeof clLive==='function'&&clLive(), net=navigator.onLine!==false;
  var pend=on&&CLOUD.st?Object.keys(CLOUD.st.queue||{}).length+Object.keys(CLOUD.st.attUp||{}).length:0;
  if(!net) return {k:'off',t:'Hors connexion',d:on?(pend?pend+' modification'+(pend>1?'s':'')+' en attente : elles partiront au retour du réseau.':'Tes changements sont gardés sur l’appareil et partiront au retour du réseau.'):'Tout est enregistré sur cet appareil.'};
  if(!on) return {k:'ok',t:'Enregistré',d:'Tout est enregistré sur cet appareil.'};
  if(CLOUD.status==='offline') return {k:'off',t:'Hors connexion',d:pend?pend+' modification'+(pend>1?'s':'')+' partiront au retour du réseau.':'Le serveur ne répond pas. Tes changements sont gardés sur l’appareil.'};
  if(CLOUD.status==='error') return {k:'err',t:'Erreur d’envoi',d:CLOUD.msg||'Erreur de synchronisation. Nouvel essai bientôt.'};
  if(CLOUD.status==='sync'||pend) return {k:'sync',t:'Envoi en cours…',d:pend?pend+' modification'+(pend>1?'s':'')+' à envoyer.':'Synchronisation avec ton compte.'};
  if(CLOUD.status==='pending'||CLOUD.status==='blocked'||CLOUD.status==='deleted') return {k:'err',t:'Compte inactif',d:'Ton compte n’est pas actif : les changements restent sur l’appareil.'};
  return {k:'ok',t:'Tout est enregistré',d:'Enregistré sur l’appareil et dans ton compte'+(CLOUD.lastOk?' (à '+new Date(CLOUD.lastOk).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+')':'')+'.'};
}
var U20_SY={last:'',t:0};
function u20SyncUI(){
  var s=u20SyncState(), pill=document.getElementById('tb-save');
  if(!pill){ var tb=document.getElementById('tb-cloud')||document.getElementById('tb-srch'); if(!tb) return;
    pill=document.createElement('button'); pill.type='button'; pill.id='tb-save'; pill.setAttribute('onclick','u20SyncInfo()'); tb.parentNode.insertBefore(pill,tb); }
  pill.className='tb-save '+s.k+(s.k==='ok'&&U20_SY.last&&U20_SY.last!=='ok'?' flash':''); pill.title=s.d; pill.setAttribute('aria-label',s.t+'. '+s.d);
  pill.innerHTML=ic(s.k==='off'?'cloud-off':s.k==='sync'?'refresh':s.k==='err'?'alert':'check-circle')+'<span>'+esc(s.t)+'</span>';
  var bn=document.getElementById('u20-offban');
  if(s.k==='off'){
    if(!bn){ bn=document.createElement('div'); bn.id='u20-offban'; bn.className='u20-offban'; bn.setAttribute('role','status'); document.body.appendChild(bn); }
    var txt=ic('cloud-off')+'<span><b>Hors connexion.</b> '+esc(s.d)+'</span>';
    // le bandeau s'affiche au passage hors connexion et à chaque modification, puis se range (la pastille reste)
    if(U20_SY.last!=='off'||U20_SY.poke||bn.innerHTML!==txt){ bn.innerHTML=txt; bn.classList.add('on'); clearTimeout(U20_SY.t); U20_SY.t=setTimeout(function(){ bn.classList.remove('on'); },7000); }
    U20_SY.poke=false; document.body.classList.add('is-off');
  }
  else if(bn){ clearTimeout(U20_SY.t); bn.classList.remove('on'); document.body.classList.remove('is-off'); }
  U20_SY.last=s.k;
}
function u20SyncInfo(){ var s=u20SyncState(); toast(s.t+' — '+s.d,s.k==='err'?'err':(s.k==='off'?'info':'ok')); if(s.k!=='ok'&&typeof clSync==='function'&&typeof clLive==='function'&&clLive()&&navigator.onLine!==false) try{ clSync(); }catch(e){} }
(function(){
  if(typeof clUI==='function'){ var _cu=clUI; clUI=function(){ var r=_cu.apply(this,arguments); try{ u20SyncUI(); }catch(e){} return r; }; }
  window.addEventListener('online',function(){ u20SyncUI(); if(typeof clLive==='function'&&clLive()) setTimeout(function(){ try{ clSync(); }catch(e){} },600); });
  window.addEventListener('offline',function(){ try{ if(typeof CLOUD!=='undefined'&&clLive()) CLOUD.status='offline'; }catch(e){} u20SyncUI(); if(typeof clUI==='function') clUI(); });
  var _ps=persist; persist=function(){ var r=_ps.apply(this,arguments); U20_SY.poke=navigator.onLine===false; setTimeout(function(){ try{ u20SyncUI(); }catch(e){} },30); return r; };
  setTimeout(function(){ try{ u20SyncUI(); }catch(e){} },500);
})();

// ══ 13. SAUVEGARDE COMPLÈTE ═══════════════════════════════════════════
// En plus des recettes, ingrédients et bons : livres, fournisseurs, dossiers,
// profil, thème, historique des recettes et (au choix) les photos et PDF joints.
var BK_EXTRA_KEYS=['v4_suppliers','v4_books','v4_shdocs','v4_recfolders','v4_catfolders','v4_profile','v4_theme','v4_epure_pal','v4_arch','v4_rechist','v4_bontpl','v4_home'];
(function(){
  var _cd=collectData;
  collectData=function(){
    var d=_cd.apply(this,arguments); d.version=2; d.extra={};
    BK_EXTRA_KEYS.forEach(function(k){ var v=LS.getItem(k); if(v!=null) d.extra[k]=v; });
    if(window.BK_WITH_FILES!==false){ var f={}, n=0; try{ (LS.keys?LS.keys():[]).forEach(function(k){ if(k&&k.indexOf('v4_att:')===0){ f[k]=LS.getItem(k); n++; } }); }catch(e){} if(n) d.files=f; }
    return d;
  };
  var _ab=applyBackup;
  applyBackup=function(d,mode){
    var ok=_ab.apply(this,arguments); if(ok===false||!d||!d.extra) return ok;
    try{
      Object.keys(d.extra).forEach(function(k){
        if(BK_EXTRA_KEYS.indexOf(k)<0) return; var v=d.extra[k];
        if(mode==='merge'&&(k==='v4_books'||k==='v4_suppliers'||k==='v4_shdocs'||k==='v4_bontpl')){
          var a=[], b=[]; try{ a=JSON.parse(LS.getItem(k)||'[]')||[]; b=JSON.parse(v)||[]; }catch(e){}
          var has={}; a.forEach(function(x){ if(x&&x.id) has[x.id]=1; }); b.forEach(function(x){ if(x&&x.id&&!has[x.id]) a.push(x); });
          LS.setItem(k,JSON.stringify(a)); return;
        }
        if(mode==='merge'&&k==='v4_rechist'){ var o=rhAll(), p={}; try{ p=JSON.parse(v)||{}; }catch(e){} Object.keys(p).forEach(function(id){ if(!o[id]) o[id]=p[id]; }); rhPut(o); return; }
        if(mode==='merge'&&LS.getItem(k)!=null) return;
        LS.setItem(k,v);
      });
      if(d.files) Object.keys(d.files).forEach(function(k){ if(k.indexOf('v4_att:')===0&&(mode!=='merge'||LS.getItem(k)==null)) try{ LS.setItem(k,d.files[k]); }catch(e){} });
      try{ if(typeof loadSuppliers==='function') suppliers=loadSuppliers(); }catch(e){}
      try{ if(typeof applyTheme==='function') applyTheme(); }catch(e){}
      if(typeof clLive==='function'&&clLive()) try{ clSync(); }catch(e){}
    }catch(e){ console.warn('Sauvegarde : éléments en plus non remis',e); }
    return ok;
  };
  var _eb=exportBackup;
  exportBackup=function(){
    _eb.apply(this,arguments);
    try{ LS.setItem('v4_lastbackup',String(Date.now())); }catch(e){}
    var d=collectData(), nb=0; try{ nb=JSON.parse(d.extra.v4_books||'[]').length; }catch(e){}
    toast('Sauvegarde enregistrée : '+d.recipes.length+' recettes, '+d.ingredients.length+' ingrédients, '+d.orders.length+' bons, '+nb+' livre'+(nb>1?'s':'')+(d.files?', '+Object.keys(d.files).length+' fichiers joints':''),'ok');
    if(CUR==='backup') try{ renderBackup(); }catch(e){}
  };
})();
(function(){
  var _rb=renderBackup;
  renderBackup=function(){
    _rb.apply(this,arguments);
    var b=document.querySelector('#bk-body button[onclick="exportBackup()"]'); if(!b) return;
    b.innerHTML=ic('download')+' Tout sauvegarder';
    var note=b.nextElementSibling;
    if(note&&!document.getElementById('bk-what')) note.insertAdjacentHTML('beforebegin','<div id="bk-what" class="bk-what">Recettes, ingrédients, bons, <b>livres</b>, fournisseurs, dossiers, profil, thème, historique des recettes'+
      '<label class="bk-files"><input type="checkbox" id="bk-wf" '+(window.BK_WITH_FILES!==false?'checked':'')+' onchange="BK_WITH_FILES=this.checked"> Avec les photos et PDF joints (fichier plus lourd)</label></div>');
  };
})();

// ══ 12. DÉMARRAGE PLUS LÉGER ══════════════════════════════════════════
// Les pages cachées ne sont dessinées qu'au moment où on les ouvre, et les
// calculs de l'accueil attendent que l'écran soit affiché.
(function(){
  if(typeof refreshAllViews!=='function') return;
  var _ra=refreshAllViews;
  refreshAllViews=function(){
    // on ne redessine tout de suite que la page affichée ; les autres le seront à leur ouverture
    var map={catalogue:'renderCat',recettes:'renderRec',bons:'renderBons',home:'renderHome',fournisseurs:'renderSuppliers'};
    if(window.U20_EAGER||!map[CUR]) return _ra.apply(this,arguments);
    Object.keys(map).forEach(function(k){ if(k!==CUR) U20_STALE[k]=1; });
    try{ persist(); }catch(e){}
    try{ window[map[CUR]](); }catch(e){ return _ra.apply(this,arguments); }
    try{ updBadges(); }catch(e){}
  };
  var _gp=goPage;
  goPage=function(p){
    var r=_gp.apply(this,arguments);
    if(U20_STALE[p]){ delete U20_STALE[p]; var map={catalogue:'renderCat',recettes:'renderRec',bons:'renderBons',home:'renderHome',fournisseurs:'renderSuppliers'}, sc=document.getElementById('scroll'), y=sc?sc.scrollTop:0; if(map[p]) try{ window[map[p]](); if(sc) sc.scrollTop=y; }catch(e){} }
    try{ u20SyncUI(); }catch(e){}
    return r;
  };
})();
var U20_STALE={};

// changement de thème en douceur
(function(){
  if(typeof setThemeMode!=='function') return;
  function soft(f){ return function(){ var h=document.documentElement; h.classList.add('th-anim'); clearTimeout(soft.t); soft.t=setTimeout(function(){ h.classList.remove('th-anim'); },450); return f.apply(this,arguments); }; }
  setThemeMode=soft(setThemeMode); setThemeAccent=soft(setThemeAccent);
})();
