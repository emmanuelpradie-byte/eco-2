// ══ GARDE-FOUS : NE RIEN PERDRE SANS LE SAVOIR ═══════════════════════════
// Une petite question à plusieurs réponses (remplace « confirm » là où il faut
// plus de deux choix). btn : [{t:texte, c:classe, f:fonction}]
function gfAsk(o){
  var ov=document.getElementById('m-gf'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-gf'; document.body.appendChild(ov); }
  gfAsk.o=o;
  ov.innerHTML='<div class="modal gf-m" role="dialog" aria-modal="true" aria-labelledby="gf-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="gf-t">'+esc(o.title)+'</h3><button type="button" class="m-x" onclick="gfClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
    '<div class="m-body gf-b">'+o.html+'</div><div class="m-foot gf-f">'+o.btn.map(function(b,i){ return '<button type="button" class="btn '+(b.c||'btn-ghost')+' btn-full" onclick="gfPick('+i+')">'+esc(b.t)+'</button>'; }).join('')+'</div></div>';
  openMod('m-gf');
}
function gfClose(){ closeMod('m-gf'); gfAsk.o=null; }
function gfPick(i){ var o=gfAsk.o; gfClose(); if(o&&o.btn[i]&&o.btn[i].f) o.btn[i].f(); }
function gfNames(l,n){ n=n||6; return '<ul class="gf-l">'+l.slice(0,n).map(function(r){ return '<li>'+esc(r.name||'Sans nom')+'</li>'; }).join('')+(l.length>n?'<li>et '+(l.length-n)+' autre'+(l.length-n>1?'s':'')+'</li>':'')+'</ul>'; }

// ══ BON : JAMAIS PERDU ═════════════════════════════════════════════════
var GB={ref:null,sig:'',KEY:'v4_bon_draft',last:''};
function gbSig(){
  if(!curBon) return ''; var v=function(id,d){ var e=document.getElementById(id); return e?e.value:d; };
  return JSON.stringify([(curBon.items||[]).map(function(i){ return [i.ingId,i.qty]; }),String(v('e-name',curBon.name)||'').trim()||curBon.name,v('e-date',curBon.date),String(v('e-notes',curBon.notes)||'').trim(),(curImg||'').length,curBon.groupBy||'']);
}
function gbDirty(){ return !!(curBon&&GB.ref===curBon&&GB.sig!==gbSig()); }
function gbSaved(){ GB.ref=curBon; GB.sig=gbSig(); gbForget(); }
function gbForget(){ GB.last=''; try{ if(LS.getItem(GB.KEY)) LS.removeItem(GB.KEY); }catch(e){} }
// copie de secours (fermeture de l'appli, panne de batterie…)
function gbKeep(){
  if(CUR!=='edit'||!gbDirty()) return; var s=gbSig(); if(GB.last===s) return; GB.last=s;
  var b=JSON.parse(JSON.stringify(curBon)); b.name=(document.getElementById('e-name').value||'').trim()||b.name; b.date=document.getElementById('e-date').value; b.notes=document.getElementById('e-notes').value.trim(); b.image=curImg||'';
  try{ LS.setItem(GB.KEY,JSON.stringify({ts:Date.now(),bon:b})); }catch(e){}
}
function gbAsk(){
  var n=(curBon.items||[]).length;
  gfAsk({title:'Enregistrer ce bon ?',html:'<p>« '+esc((document.getElementById('e-name').value||'').trim()||curBon.name)+' » a des changements non enregistrés'+(n?' ('+n+' article'+(n>1?'s':'')+')':'')+'.</p>',btn:[
    {t:'Enregistrer',c:'btn-gold',f:function(){ saveBon(); goBack(); }},
    {t:'Ne pas enregistrer',f:function(){ curBon=null; curBonNew=false; GB.ref=null; gbForget(); goBack(); }},
    {t:'Continuer le bon'}]});
}
(function(){
  try{ if(ACCT_KEYS.indexOf(GB.KEY)<0) ACCT_KEYS.push(GB.KEY); }catch(e){}
  var _re=renderEd; renderEd=function(){
    var r=_re.apply(this,arguments);
    if(GB.ref!==curBon){ GB.ref=curBon; GB.last='';
      if(curBonNew){ var it=curBon.items, no=curBon.notes, e=document.getElementById('e-notes'), v=e.value; curBon.items=[]; e.value=''; GB.sig=gbSig(); curBon.items=it; e.value=v; }
      else GB.sig=gbSig(); }
    return r;
  };
  ['saveBon','validateBon'].forEach(function(n){ var f=window[n]; window[n]=function(){ var r=f.apply(this,arguments); if(curBon&&orders.indexOf(curBon)>=0) gbSaved(); return r; }; });
  var _b=goBack; goBack=function(){ if(CUR==='edit'&&gbDirty()) return gbAsk(); return _b.apply(this,arguments); };
  // parti ailleurs (recherche, notification…) : le bon est gardé tout seul en brouillon
  function auto(){ if(CUR!=='edit'||!gbDirty()||(typeof BKP!=='undefined'&&BKP.on)) return; saveBon(); toast('Bon « '+curBon.name+' » enregistré','ok'); }
  var _g=goPage; goPage=function(p){ if(p!=='edit') auto(); return _g.apply(this,arguments); };
  ['openNewBon','openEditBon'].forEach(function(n){ var f=window[n]; window[n]=function(){ auto(); return f.apply(this,arguments); }; });
  // un bon en brouillon suit les prix du catalogue ; un bon validé garde les siens
  var _oe=openEditBon; openEditBon=function(id){ var o=orders.find(function(x){ return x.id===id; }); if(o&&o.status!=='validated') (o.items||[]).forEach(function(i){ var g=ingredients.find(function(x){ return x.id===i.ingId; }); if(g) i.cost=rnd((Number(i.qty)||0)*(g.price||0)); }); return _oe.apply(this,arguments); };
  // on ne valide pas un bon vide
  var _v=validateBon; validateBon=function(){ if(curBon&&!(curBon.items||[]).length){ toast('Ajoute au moins un article avant de valider','err'); return; } return _v.apply(this,arguments); };
  function rec(){ try{ return CUR==='rec-edit'&&!document.getElementById('imp-bar')&&!!reDirty(); }catch(e){ return false; } }
  window.addEventListener('beforeunload',function(e){ if((CUR==='edit'&&gbDirty())||rec()){ gbKeep(); e.preventDefault(); e.returnValue=''; } });
  window.addEventListener('pagehide',function(){ gbKeep(); LS.flush(); });
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden'){ gbKeep(); LS.flush(); } });
  setInterval(function(){ try{ gbKeep(); }catch(e){} },3000);
})();
// au démarrage : un bon n'avait pas été enregistré
function gbRecover(){
  var d=null; try{ d=JSON.parse(LS.getItem(GB.KEY)||'null'); }catch(e){}
  if(!d||!d.bon||!d.bon.id){ return; }
  var b=d.bon, n=(b.items||[]).length;
  gfAsk({title:'Bon non enregistré retrouvé',html:'<p>« '+esc(b.name||'Bon')+' », '+n+' article'+(n>1?'s':'')+', du '+new Date(d.ts).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'.</p>',btn:[
    {t:'Reprendre ce bon',c:'btn-gold',f:function(){ curBon=b; curBonNew=!orders.some(function(o){ return o.id===b.id; }); curImg=b.image||null; renderEd(); GB.ref=curBon; GB.sig='*'; goPage('edit'); }},
    {t:'Supprimer cette copie',f:gbForget}]});
}

// ══ SUPPRIMER UN ÉLÉMENT UTILISÉ : ON REMPLACE D'ABORD ═════════════════
function gfUsers(type,id,not){ return recipes.filter(function(r){ return r.id!==id&&!r._imp&&!(not&&not.indexOf(r.id)>=0)&&(r.items||[]).some(function(i){ return i.type===type&&i.refId===id; }); }); }
function gfReplace(type,id,name,users){
  var old=type==='ingredient'?ingredients.find(function(x){ return x.id===id; }):null, base0=type==='recipe'?recWeight(id):0;
  swapOpen({title:'Remplacer « '+name+' » par…',cur:{type:type,id:id},name:type==='ingredient'?name:'',allowNew:false,recOk:function(r){ return r.id!==id&&!users.some(function(u){ return swpUses(r.id,u.id); }); },onPick:function(val){
    var nid=String(val||'').replace(/^(ing|rec):/,''), rec=/^rec:/.test(val); if(!nid) return; if(nid===id){ toast('Choisis un autre élément que « '+name+' »','err'); return; }
    var ng=rec?null:ingredients.find(function(x){ return x.id===nid; }), nb=rec?recWeight(nid):0, snap={r:JSON.stringify(recipes),i:ingredients.slice()};
    users.forEach(function(r){
      if(typeof rhPush==='function') rhPush(r,'avant remplacement');
      r.items.forEach(function(it){
        if(it.type!==type||it.refId!==id) return;
        var kg=type==='recipe'?base0*(Number(it.qty)||0):toKg(it.qty,it.unit,old);
        it.refId=nid;
        if(rec){ it.type='recipe'; it.unit='x'; it.qty=nb>0&&kg>0?Math.round(kg/nb*1e6)/1e6:1; }
        else { it.type='ingredient'; if(type==='recipe'||toKg(it.qty,it.unit,ng)!==kg){ if(ingNoW(ng)) it.unit=ng.unit; else { it.qty=Math.round(kg*1e6)/1e3; it.unit='g'; } } }
      });
      r.updatedAt=now();
    });
    delType=type==='recipe'?'recipe':'ing'; delId=id; confirmDel(); if(typeof memoClear==='function') memoClear();
    toastUndo('« '+name+' » remplacé dans '+users.length+' recette'+(users.length>1?'s':'')+' et supprimé',function(){ recipes=JSON.parse(snap.r); ingredients=snap.i; refreshAllViews(); });
  }});
}
(function(){
  var _a=askDel; askDel=function(type,id,name){
    var t=type==='ing'?'ingredient':type==='recipe'?'recipe':'', u=t?gfUsers(t,id):[]; if(!u.length) return _a.apply(this,arguments);
    gfAsk({title:'« '+name+' » est utilisé'+(t==='recipe'?'e':''),html:'<p>Dans '+u.length+' recette'+(u.length>1?'s':'')+' :</p>'+gfNames(u)+'<p>Sans '+(t==='recipe'?'elle':'lui')+', le poids, le coût et les allergènes seraient faux.</p>',btn:[
      {t:'Remplacer, puis supprimer',c:'btn-gold',f:function(){ gfReplace(t,id,name,u); }},{t:'Annuler'}]});
  };
  var _s=selDel; selDel=function(){
    var rec=SEL.kind==='rec', t=rec?'recipe':'ingredient', ids=selIds(), used=[], ch=true;
    // une sous-recette peut partir si toutes les recettes qui l'utilisent partent aussi
    while(ch){ ch=false; ids.forEach(function(id){ if(used.indexOf(id)<0&&gfUsers(t,id,rec?ids.filter(function(x){ return used.indexOf(x)<0; }):null).length){ used.push(id); ch=true; } }); }
    if(!used.length) return _s.apply(this,arguments);
    var arr=(rec?recipes:ingredients).filter(function(x){ return used.indexOf(x.id)>=0; }), left=ids.length-used.length, btn=[];
    if(left) btn.push({t:'Supprimer seulement les '+left+' autre'+(left>1?'s':''),c:'btn-gold',f:function(){ used.forEach(function(id){ SEL.ids[id]=0; }); selPaint(); _s(); }});
    btn.push({t:left?'Annuler':'D’accord'});
    gfAsk({title:used.length>1?used.length+' éléments sont utilisés':'Un élément est utilisé',html:'<p>Encore présent'+(used.length>1?'s':'')+' dans des recettes :</p>'+gfNames(arr)+'<p>Supprime-les un par un : tu pourras choisir par quoi les remplacer.</p>',btn:btn});
  };
})();
// ligne « ? » d'une ancienne suppression : l'élément gardé dans l'archive est remis en place
function gfRepair(){
  if(typeof archGet!=='function'||ARCH_D||CUR==='rec-edit'||CUR==='rec-valid') return 0;
  var n=0, go=true, names=[];
  while(go){ go=false; recipes.slice().forEach(function(r){ if(r._imp) return; (r.items||[]).forEach(function(it){
    var list=it.type==='recipe'?recipes:ingredients; if(!it.refId||list.some(function(x){ return x.id===it.refId; })) return;
    var a=it.type==='recipe'?archRec(it.refId):archIng(it.refId); if(!a||!a.name) return;
    var c=JSON.parse(JSON.stringify(a)); c.id=it.refId; delete c._arch; delete c.shared; c.updatedAt=now(); list.push(c); names.push(c.name); n++; go=true;
  }); }); }
  if(n){ if(typeof memoClear==='function') memoClear(); persist(); updBadges(); toast((n>1?n+' éléments supprimés sont remis':'« '+names[0]+' » est remis')+' : des recettes les utilisent encore','info'); }
  return n;
}

// ══ SESSION EXPIRÉE : LA SYNCHRO REPREND OÙ ELLE EN ÉTAIT ══════════════
var GF_KEEP='v4_cloud_keep';
(function(){
  if(ACCT_KEYS.indexOf(GF_KEEP)<0) ACCT_KEYS.push(GF_KEEP);
  var _so=clSignedOut; clSignedOut=function(msg){
    if(msg&&CLOUD.sess&&CLOUD.st&&CLOUD.st.ready) try{ clFlushDirty(); LS.setItem(GF_KEEP,JSON.stringify({uid:clUid(),st:CLOUD.st})); }catch(e){ console.warn(e); }
    return _so.apply(this,arguments);
  };
  // appelé deux fois de suite (validation du compte + connexion) : ne pas repartir de zéro, sinon la synchro se mettait en pause
  var busy=null, _g0=clAfterLoginGo, _go=function(){ if(clLive()) return clSync(); if(busy) return busy; function end(){ busy=null; } busy=_g0(); busy.then(end,end); return busy; };
  clAfterLoginGo=function(){
    var k=null; try{ k=JSON.parse(LS.getItem(GF_KEEP)||'null'); }catch(e){} LS.removeItem(GF_KEEP);
    if(!k||k.uid!==clUid()||!k.st||!k.st.ready) return _go.apply(this,arguments);
    CLOUD.st=Object.assign(clFreshState(),k.st); CLOUD.st.since.shared=null; CLOUD.ui={}; CL_KINDS.forEach(function(x){ _clDirty[x]=1; }); clSaveState(); clDiffDirty(); clRedraw();
    return clSync().then(function(){ if(CLOUD.status==='ok') toast('Reconnecté : tout est synchronisé','ok'); });
  };
  // fusion : pour un même élément, la version la plus récente gagne
  var _st=clStart; clStart=function(mode){ CLOUD.merging=mode==='merge'; var p=_st.apply(this,arguments); function end(){ CLOUD.merging=false; } p.then(end,end); return p; };
  var _ss=u20SyncState; u20SyncState=function(){
    if(typeof clActive==='function'&&clActive()&&!clLive()&&navigator.onLine!==false&&!(CLOUD.ui&&CLOUD.ui.wait)) return CLOUD.ui&&(CLOUD.ui.choice||CLOUD.ui.claim)?{k:'err',t:'Synchro en pause',d:'Tes changements restent sur cet appareil tant que tu n’as pas répondu à la question.'}:{k:'sync',t:'Connexion…',d:'Ouverture de ton espace en ligne.'};
    return _ss.apply(this,arguments);
  };
  var _si=u20SyncInfo; u20SyncInfo=function(){ if(CLOUD.ui&&CLOUD.ui.choice&&!clLive()){ gfChoice(true); return; } return _si.apply(this,arguments); };
})();
function gfChoice(force){
  if(!(CLOUD.ui&&CLOUD.ui.choice)||CLOUD.st.ready||(!force&&gfChoice.seen)) return false;
  gfChoice.seen=1; try{ clUI(); }catch(e){}
  gfAsk({title:'Reprendre la synchronisation',html:'<p>Ton espace en ligne contient des données, et cet appareil aussi. Tant que tu n’as pas choisi, rien n’est envoyé.</p><p><b>Tout garder</b> : les deux sont réunis, la version la plus récente gagne.<br><b>Prendre la version en ligne</b> : cet appareil est remplacé, avec une copie de sécurité dans Réglages.</p>',btn:[
    {t:'Tout garder',c:'btn-gold',f:function(){ clStart('merge').catch(function(e){ console.warn(e); }); }},{t:'Prendre la version en ligne',f:function(){ clStart('replace').catch(function(e){ console.warn(e); }); }},{t:'Plus tard'}]});
  return true;
}

// ══ MÊME RECETTE CHANGÉE SUR DEUX APPAREILS ════════════════════════════
// st.cv : empreinte du contenu connu du serveur. S'il a changé entre-temps, la
// version la plus récente est gardée et l'autre reste disponible.
function gfCanon(o){ if(Array.isArray(o)) return '['+o.map(gfCanon).join(',')+']'; if(o&&typeof o==='object') return '{'+Object.keys(o).filter(function(k){ return o[k]!==undefined; }).sort().map(function(k){ return JSON.stringify(k)+':'+gfCanon(o[k]); }).join(',')+'}'; return JSON.stringify(o===undefined?null:o); }
function gfCv(d){ return clHash(gfCanon(JSON.parse(JSON.stringify(d)))); }
function gfTs(d){ var t=Date.parse(d&&d.updatedAt||''); return isNaN(t)?0:t; }
var GF_K={rec:1,ord:1};
function gfLoser(kind,d){ // la version écartée n'est jamais perdue
  if(kind==='rec'){ rhPush(d,'autre appareil'); return; }
  var c=JSON.parse(JSON.stringify(d)); c.id=uid(); c.name=(c.name||'Bon')+' (autre appareil)'; delete c.shared; delete c.shareFolder; orders.unshift(c); clStoreKind('ord'); _clDirty.ord=1;
}
function gfTell(l){ if(!l.length) return; var r=l.filter(function(x){ return x.k==='rec'; }), n=l[0].n;
  setTimeout(function(){ gfAsk({title:l.length>1?l.length+' éléments modifiés sur deux appareils':'Modifié sur deux appareils',html:gfNames(l.map(function(x){ return {name:x.n}; }))+'<p>La version la plus récente est gardée. '+(r.length?'Pour revoir l’autre : ouvre la recette pour la modifier, carte <b>Historique</b>.':'')+(r.length<l.length?' Pour un bon, l’autre version est gardée à part, avec « (autre appareil) » dans son nom.':'')+'</p>',btn:[{t:'D’accord',c:'btn-gold'}]}); },600); }
function gfConflicts(){
  var st=CLOUD.st, q=st.queue, by={}, told=[]; st.cv=st.cv||{};
  Object.keys(q).forEach(function(k){ var e=q[k]; if(GF_K[e.kind]&&!e.del&&st.shadow[k]) (by[e.kind]=by[e.kind]||[]).push(String(e.id)); });
  var jobs=[]; Object.keys(by).forEach(function(kind){ for(var i=0;i<by[kind].length;i+=60) jobs.push([kind,by[kind].slice(i,i+60)]); });
  if(!jobs.length||jobs.length>5) return Promise.resolve();
  return jobs.reduce(function(p,j){ return p.then(function(){
    return clFetch('/rest/v1/user_docs?select=id,data,deleted,updated_at&user_id=eq.'+clUid()+'&kind=eq.'+j[0]+'&id=in.('+j[1].map(function(x){ return encodeURIComponent('"'+x.replace(/["\\]/g,'')+'"'); }).join(',')+')').then(function(rows){
      (rows||[]).forEach(function(r){
        var key=j[0]+':'+r.id, arr=clArr(j[0]), i=arr.findIndex(function(x){ return String(x.id)===String(r.id); }); if(r.deleted||!r.data||i<0) return;
        var h=gfCv(r.data), known=st.cv[key]; if(h===gfCv(arr[i])) return;
        if(known?known===h:!(clTs(r.updated_at)>clTs(st.since.user))) return;   // le serveur n'a pas bougé
        if(gfTs(r.data)>gfTs(arr[i])){ var mine=arr[i]; arr[i]=r.data; clStoreKind(j[0]); delete q[key]; st.shadow[key]=clHash(JSON.stringify(r.data)); st.cv[key]=h; gfLoser(j[0],mine); }
        else gfLoser(j[0],r.data);
        told.push({k:j[0],n:r.data.name||arr[i].name});
      }); });
  }); },Promise.resolve()).then(function(){ if(told.length){ clSaveState(); clAfterRemote(told.length,0); gfTell(told); } });
}
(function(){
  var _p=clPush; clPush=function(){ var a=arguments, s=this; return gfConflicts().then(function(){ return _p.apply(s,a); }); };
  var _u=clUpsert; clUpsert=function(table,c,rows){ return _u.apply(this,arguments).then(function(r){ if(table==='user_docs'&&CLOUD.st){ var cv=CLOUD.st.cv=CLOUD.st.cv||{}; rows.forEach(function(x){ if(GF_K[x.kind]){ if(x.deleted) delete cv[x.kind+':'+x.id]; else cv[x.kind+':'+x.id]=gfCv(x.data); } }); } return r; }); };
  var _a=clApply; clApply=function(rows,full){
    var st=CLOUD.st, cv=st.cv=st.cv||{}, keepL={};
    rows=(rows||[]).filter(function(r){
      if(!GF_K[r.kind]) return true; var key=r.kind+':'+r.id; if(r.deleted){ delete cv[key]; return true; } if(!r.data||st.queue[key]) return true;
      if(CLOUD.merging){ var l=clArr(r.kind).find(function(x){ return String(x.id)===String(r.id); });
        if(l&&gfCv(l)!==gfCv(r.data)){ if(gfTs(l)>gfTs(r.data)){ if(r.kind==='rec') rhPush(r.data,'autre appareil'); cv[key]=gfCv(r.data); keepL[key]=1; return false; } if(r.kind==='rec') rhPush(l,'cet appareil'); } }
      cv[key]=gfCv(r.data); return true; });
    return _a.call(this,rows,full);
  };
  var _ar=clAfterRemote; clAfterRemote=function(){ var r=_ar.apply(this,arguments); clearTimeout(gfRepair.t); gfRepair.t=setTimeout(function(){ try{ gfRepair(); }catch(e){ console.warn(e); } },2500); return r; };
})();

// ── au démarrage, une question à la fois, une fois l'appli visible ──
(function(){
  var n=0, done=false, rep=false, t=setInterval(function(){
    if(typeof CUR==='undefined'||document.documentElement.classList.contains('gated')||document.querySelector('.ov.show')) return;
    n++; if(n<2) return;
    if(!rep){ rep=true; try{ if(!clActive()||clLive()) gfRepair(); }catch(e){ console.warn(e); } }
    if(!done){ done=true; if(CUR!=='edit'){ gbRecover(); if(gfAsk.o) return; } }
    gfChoice();
  },1200);
})();

// ── noms des champs et onglets pour les lecteurs d'écran ──
function gfA11y(){
  [['be-t-items','be-t-prev'],['re-t-rec','re-t-prix'],['bk-t-items','bk-t-prev']].forEach(function(p){ p.forEach(function(id){ var b=document.getElementById(id); if(b){ b.setAttribute('role','tab'); b.setAttribute('aria-selected',b.classList.contains('on')?'true':'false'); } }); });
  [['e-date','Date du bon'],['e-notes','Notes du bon'],['e-name','Nom du bon'],['e-img-file','Image du bon'],['r-name','Nom de la recette'],['r-img-file','Photo de la recette'],['r-att-file','Document à joindre']].forEach(function(x){ var e=document.getElementById(x[0]); if(e&&(!e.getAttribute('aria-label')||e.getAttribute('data-lb')==='2')) e.setAttribute('aria-label',x[1]); });
  document.querySelectorAll('#r-items input[title]').forEach(function(i){ if(!i.getAttribute('aria-label')) i.setAttribute('aria-label',i.title); });
  document.querySelectorAll('#e-items .ir').forEach(function(r){ var nm=(r.querySelector('.ir-n')||{}).textContent||'', i=r.querySelector('input'), d=r.querySelector('.idel'); if(i&&!i.getAttribute('aria-label')) i.setAttribute('aria-label','Quantité de '+nm.trim()); if(d&&!d.getAttribute('aria-label')) d.setAttribute('aria-label','Retirer '+nm.trim()); });
}
(function(){ ['renderItems','renderRItems','renderEd','beTab','reTab','bkTab','openEditRec','openNewRec'].forEach(function(n){ var f=window[n]; if(typeof f!=='function') return; window[n]=function(){ var r=f.apply(this,arguments); try{ gfA11y(); }catch(e){} return r; }; }); })();
