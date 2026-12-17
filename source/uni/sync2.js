// ══ LIVRES ET DOCUMENTS PARTAGÉS : SYNCHRO ÉLÉMENT PAR ÉLÉMENT ═══════
// Les livres (v4_books) et la liste des documents partagés (v4_shdocs) sont
// envoyés au serveur un par un (types « bk » et « shd »), comme les recettes.
// Avant, la liste des documents partait en un seul bloc : un appareil qui ne
// les avait pas pouvait la vider pour tout le monde. Désormais :
//  - un document n'est retiré que si quelqu'un l'a retiré lui-même (sur cet
//    appareil, ou sur un autre : la suppression arrive alors du serveur) ;
//  - un appareil qui n'a jamais connu un élément ne peut pas le supprimer ;
//  - un document encore publié par le compte mais absent de l'appareil est
//    remis automatiquement dans la liste.
var SY2_RM='v4_shd_rm';
function sy2Rm(){ try{ var o=JSON.parse(LS.getItem(SY2_RM)||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function sy2RmPut(o){ var was=CLOUD.applying; CLOUD.applying=true; try{ LS.setItem(SY2_RM,JSON.stringify(o)); }finally{ CLOUD.applying=was; } }
function sy2RmAdd(id){ var o=sy2Rm(); o[id]=Date.now(); sy2RmPut(o); }
function sy2RmDel(id){ var o=sy2Rm(); if(o[id]){ delete o[id]; sy2RmPut(o); } }
function sy2RmHas(id){ return !!sy2Rm()[id]; }
function sy2Kind(k){ return k==='bk'||k==='shd'; }
function sy2Key(kind){ return kind==='bk'?'v4_books':'v4_shdocs'; }
function sy2Read(kind){ return kind==='bk'?bkAll():shDocs(); }

(function(){
  CL_KEYS.v4_books=['bk']; CL_KEYS.v4_shdocs=['shd'];
  CL_CFG_KEYS=CL_CFG_KEYS.filter(function(k){ return k!=='v4_shdocs'; });
  if(CL_KINDS.indexOf('bk')<0) CL_KINDS.push('bk','shd');
  ['v4_books',SY2_RM].forEach(function(k){ if(ACCT_KEYS.indexOf(k)<0) ACCT_KEYS.push(k); });

  // pendant l'application des lignes reçues, une seule copie de travail par type
  var APPLY=false, cache={};
  var _arr=clArr; clArr=function(kind){
    if(!sy2Kind(kind)) return _arr(kind);
    if(!APPLY) return sy2Read(kind);
    return cache[kind]||(cache[kind]=sy2Read(kind));
  };
  var _setArr=clSetArr; clSetArr=function(kind,a){ if(sy2Kind(kind)){ cache[kind]=a; return; } _setArr(kind,a); };
  var _store=clStoreKind; clStoreKind=function(kind){
    if(!sy2Kind(kind)) return _store(kind);
    var was=CLOUD.applying; CLOUD.applying=true;
    try{ LS.setItem(sy2Key(kind),JSON.stringify(cache[kind]||sy2Read(kind))); }finally{ CLOUD.applying=was; }
  };

  // liste de mes documents : on note ceux que je retire (et seulement eux)
  var _save=shDocsSave; shDocsSave=function(a){
    var keep={}; (a||[]).forEach(function(d){ if(d&&d.id) keep[d.id]=1; });
    shDocs().forEach(function(d){ if(d&&d.id&&!keep[d.id]) sy2RmAdd(d.id); });
    Object.keys(keep).forEach(sy2RmDel);
    _save(a);
  };

  var _apply=clApply; clApply=function(rows,full){
    var st=CLOUD.st, legacy=null, had={};
    // ancienne liste en un bloc (anciennes versions de l'appli) : on ne fait qu'y piocher
    rows=(rows||[]).filter(function(r){
      if(r.kind==='cfg'&&r.id==='v4_shdocs'){ if(!r.deleted&&Array.isArray(r.data)) legacy=r.data; return false; }
      return true;
    });
    rows.forEach(function(r){ if(r.kind==='shd'&&r.deleted&&!st.queue['shd:'+r.id]) sy2RmAdd(r.id); });
    Object.keys(st.shadow).forEach(function(k){ if(k.indexOf('bk:')===0||k.indexOf('shd:')===0) had[k]=1; });
    var fk=full?full.filter(function(k){ return !sy2Kind(k); }):full, n=0, healed=0;
    APPLY=true; cache={};
    try{
      n=_apply(rows,fk);
      // chargement complet : on ne retire que ce qui avait déjà été synchronisé
      if(full) ['bk','shd'].forEach(function(kind){
        if(full.indexOf(kind)<0) return;
        var seen={}; rows.forEach(function(r){ if(r.kind===kind) seen[kind+':'+r.id]=1; });
        var arr=clArr(kind), keep=arr.filter(function(x){ var k=kind+':'+x.id; return seen[k]||st.queue[k]||!had[k]; });
        Object.keys(had).forEach(function(k){ if(k.indexOf(kind+':')===0&&!seen[k]) delete st.shadow[k]; });
        if(keep.length!==arr.length){ n+=arr.length-keep.length; cache[kind]=keep; clStoreKind(kind); }
      });
      if(legacy){
        var arr=clArr('shd');
        legacy.forEach(function(d){ if(d&&d.id&&d.att&&!sy2RmHas(d.id)&&!arr.some(function(x){ return x.id===d.id; })){ arr.push(d); healed++; } });
        if(healed){ n+=healed; clStoreKind('shd'); }
      }
    } finally { APPLY=false; cache={}; }
    if(healed) clOnSet('v4_shdocs');          // à envoyer un par un
    return n;
  };

  // un partage de document n'est retiré que si le document a vraiment été retiré
  var _may=clMayUnpublish; clMayUnpublish=function(sid){
    if(CLOUD.st.pub[sid]==='force-delete') return true;
    var id=sid.slice(sid.indexOf('_')+1), row=CLOUD.shared[sid];
    var isDoc=(row&&row.data&&row.data.type==='doc')||sy2RmHas(id);
    if(isDoc) return sy2RmHas(id);
    return _may(sid);
  };

  // mes documents publiés absents de l'appareil (et jamais retirés) : on les remet
  function heal(){
    try{
      var me=clUid(); if(!me) return;
      var ds=shDocs(), have={}, add=[]; ds.forEach(function(d){ have[d.id]=1; });
      Object.keys(CLOUD.shared||{}).forEach(function(sid){
        var r=CLOUD.shared[sid]; if(!r||r.deleted||r.owner!==me||!r.data||r.data.type!=='doc') return;
        var id=sid.slice(sid.indexOf('_')+1), a=(r.data.attachments||[])[0];
        if(have[id]||!a||sy2RmHas(id)) return;
        add.push({id:id,name:r.data.name||a.name||'Document',att:{id:a.id,name:a.name,mime:a.mime,size:a.size},folder:r.data.folder||'',createdAt:r.updated_at||now()});
      });
      if(!add.length) return;
      shDocsSave(ds.concat(add));
      CLOUD.st.pub=CLOUD.st.pub||{}; add.forEach(function(d){ var s=clSharedId(d.id); if(!CLOUD.st.pub[s]) CLOUD.st.pub[s]='remote'; });
      clSaveState();
      if(CUR==='partage'&&typeof renderPartage==='function') renderPartage();
    }catch(e){ console.warn('Documents partagés :',e); }
  }
  var _pull=clPull; clPull=function(){ return _pull.apply(this,arguments).then(function(r){ heal(); return r; }); };

  // première synchro avec cette version : on envoie les livres et documents de l'appareil
  var _sync=clSync; clSync=function(){
    if(clLive()&&CLOUD.st&&!CLOUD.st.v15){ CLOUD.st.v15=1; _clDirty.bk=1; _clDirty.shd=1; clSaveState(); }
    return _sync.apply(this,arguments);
  };
  // un livre modifié ailleurs : la page Livre se met à jour
  var _after=clAfterRemote; clAfterRemote=function(n,ns){ var r=_after.apply(this,arguments); try{ if(n&&CUR==='livre'&&typeof renderLivre==='function'&&!(typeof BO!=='undefined'&&BO&&BO.open)) renderLivre(); }catch(e){} return r; };
})();
