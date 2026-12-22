// ══ SYNCHRO : HISTORIQUE DES RECETTES ET BONS TYPES ═══════════════════
// Chaque ancienne version d'une recette (type « rh ») et chaque bon type
// (type « tpl ») est envoyé au serveur séparément. Une version ne change
// jamais : deux appareils peuvent donc ajouter les leurs sans s'écraser.
var BT_KEY='v4_bontpl';
function btAll(){ try{ var a=JSON.parse(LS.getItem(BT_KEY)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function btPut(a){ LS.setItem(BT_KEY,JSON.stringify(a)); }

// liste à plat des versions, et retour vers { recette : [versions, la plus récente d'abord] }
function rhFlat(){ var o=rhAll(), out=[]; Object.keys(o).forEach(function(k){ out=out.concat(o[k]); }); return out; }
function rhGroup(a){
  var o={}; a.forEach(function(v){ if(v&&v.rid&&v.r) (o[v.rid]=o[v.rid]||[]).push(v); });
  Object.keys(o).forEach(function(k){ o[k].sort(function(x,y){ return y.ts-x.ts; }); }); return o;
}
(function(){
  var MINE=['rh','tpl'];
  function mine(k){ return MINE.indexOf(k)>=0; }
  function key(k){ return k==='rh'?RH_KEY:BT_KEY; }
  function read(k){ return k==='rh'?rhFlat():btAll(); }
  CL_KEYS[RH_KEY]=['rh']; CL_KEYS[BT_KEY]=['tpl'];
  MINE.forEach(function(k){ if(CL_KINDS.indexOf(k)<0) CL_KINDS.push(k); });
  ['v4_home','v4_onb'].forEach(function(k){ CL_KEYS[k]=['cfg']; if(CL_CFG_KEYS.indexOf(k)<0) CL_CFG_KEYS.push(k); });
  [BT_KEY,'v4_home','v4_onb'].forEach(function(k){ if(ACCT_KEYS.indexOf(k)<0) ACCT_KEYS.push(k); });

  var APPLY=false, cache={};
  var _arr=clArr; clArr=function(k){ if(!mine(k)) return _arr(k); return APPLY?(cache[k]||(cache[k]=read(k))):read(k); };
  var _set=clSetArr; clSetArr=function(k,a){ if(mine(k)){ cache[k]=a; return; } _set(k,a); };
  var _store=clStoreKind; clStoreKind=function(k){
    if(!mine(k)) return _store(k);
    var a=cache[k]||read(k), was=CLOUD.applying; CLOUD.applying=true;
    try{ LS.setItem(key(k),JSON.stringify(k==='rh'?rhGroup(a):a)); }catch(e){ console.warn('Historique non gardé',e); }finally{ CLOUD.applying=was; }
  };
  var _apply=clApply; clApply=function(rows,full){
    var st=CLOUD.st, had={}, n=0; rows=rows||[];
    Object.keys(st.shadow).forEach(function(k){ if(mine(k.split(':')[0])) had[k]=1; });
    APPLY=true; cache={};
    try{
      n=_apply(rows,full?full.filter(function(k){ return !mine(k); }):full);
      // chargement complet : on ne retire que ce qui avait déjà été synchronisé
      if(full) MINE.forEach(function(kind){
        if(full.indexOf(kind)<0) return;
        var seen={}; rows.forEach(function(r){ if(r.kind===kind) seen[kind+':'+r.id]=1; });
        var a=clArr(kind), keep=a.filter(function(x){ var k=kind+':'+x.id; return seen[k]||st.queue[k]||!had[k]; });
        Object.keys(had).forEach(function(k){ if(k.indexOf(kind+':')===0&&!seen[k]) delete st.shadow[k]; });
        if(keep.length!==a.length){ n+=a.length-keep.length; cache[kind]=keep; clStoreKind(kind); }
      });
    } finally { APPLY=false; cache={}; }
    return n;
  };
  // première synchro avec cette version : envoyer ce que l'appareil a déjà, et
  // reprendre ce qu'un autre appareil aurait envoyé avant la mise à jour de celui-ci
  var _sync=clSync; clSync=function(){
    if(clLive()&&CLOUD.st&&!CLOUD.st.v17){ CLOUD.st.v17=1; _clDirty.rh=1; _clDirty.tpl=1; clSaveState(); }
    return _sync.apply(this,arguments);
  };
  var _pull=clPull; clPull=function(){
    return _pull.apply(this,arguments).then(function(r){
      if(!CLOUD.st||CLOUD.st.v17p) return r;
      return clPullTable('user_docs','kind,id,data,deleted,updated_at','user_id=eq.'+clUid()+'&kind=in.(rh,tpl)',null).then(function(rows){ var n=clApply(rows,null); CLOUD.st.v17p=1; clSaveState(); if(n) clAfterRemote(n,0); return r; });
    });
  };
  var _after=clAfterRemote; clAfterRemote=function(n){ var r=_after.apply(this,arguments); try{ if(n&&CUR==='rec-edit') rhPaint(); }catch(e){} return r; };
})();
