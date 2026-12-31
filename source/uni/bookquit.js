// ══ LIVRE : ENREGISTRER AVANT DE QUITTER ? ═════════════════════════════
// Les changements sont gardés au fur et à mesure (rien n'est perdu si l'appli se
// ferme), mais en quittant le livre, ou la fenêtre d'une page, on demande s'il
// faut les enregistrer. « Ne pas enregistrer » remet l'état de l'ouverture.
var BQT={id:null};
// deux livres pareils ont la même signature : clés triées, valeurs vides et dates laissées de côté
function bqSig(b){
  function n(v){ if(Array.isArray(v)) return v.map(n); if(v&&typeof v==='object'){ var o={}; Object.keys(v).sort().forEach(function(k){ var x=n(v[k]); if(x==null||x===''||x===false||typeof x==='object'&&!Object.keys(x).length) return; o[k]=x; }); return o; } return v; }
  var o=Object.assign({},b||{}); if(o.subIt){ o=JSON.parse(JSON.stringify(o)); bkSubClean(o); } ['updatedAt','bonId','layoutKnown'].forEach(function(k){ delete o[k]; }); return JSON.stringify(n(o));
}
function bqBook(id){ return bkAll().find(function(x){ return x.id===id; })||null; }
function bqBase(b){ BQT={id:b.id,j:JSON.stringify(b),s:bqSig(b),nw:bkBlank(b)}; }
function bqDirty(){ var b=BQT.id&&BQT.id===BK.cur&&bqBook(BQT.id); return !!b&&!b.frozen&&bqSig(b)!==BQT.s; }
// remet un état d'avant ; le toast permet encore de changer d'avis
function bqBack(j,del,t){
  var o=JSON.parse(j), was=JSON.stringify(bqBook(o.id)); if(del) bkPutAll(bkAll().filter(function(x){ return x.id!==o.id; })); else bkSave(o);
  return function(){ toastUndoIc(t,function(){ if(was==='null') return; bkSave(JSON.parse(was)); if(BK.cur===o.id) renderLivre(true); else if(!BK.cur&&CUR==='livre') renderLivre(); },'undo'); };
}
function bqClose(){
  if(!bqDirty()){ bkClose(); return; } var b=bqBook(BQT.id), nm=(b.title||'').trim(), nw=BQT.nw&&!bkBlank(b); if(bkBlank(b)){ bkClose(); return; }
  bqHush(); gfAsk({title:nw?'Enregistrer ce livre\u00a0?':'Enregistrer les modifications\u00a0?',html:'<p>'+(nw?'Ton nouveau livre'+(nm?' « '+esc(nm)+' »':'')+' n’est pas encore enregistré.':'Tu as modifié '+(nm?'le livre « '+esc(nm)+' »':'ce livre')+'.')+'</p>',btn:[
    {t:'Enregistrer',c:'btn-gold',f:function(){ bkClose(); toast('Livre enregistré','ok'); }},
    {t:'Ne pas enregistrer',f:function(){ var q=BQT, t=bqBack(q.j,q.nw,q.nw?'Livre abandonné':'Modifications abandonnées'); bkClose(); t(); }},
    {t:'Continuer le livre'}]});
}
(function(){
  var _o=bkOpen; bkOpen=function(id){ var r=_o.apply(this,arguments), b=BK.cur===id&&bqBook(id); if(b&&(BQT.id!==id||!BQT.on)){ bqBase(b); BQT.on=1; } return r; };
  var _c=bkClose; bkClose=function(){ BQT={id:null}; return _c.apply(this,arguments); };
})();

function bqHush(){ try{ document.getElementById('toast').classList.remove('show'); }catch(e){} }   // un message ne cache pas la question
// ── fenêtre d'une page ──
function bpeDirty(){ var S=BPE, b; if(!S.on) return false; b=bqBook(S.b); return !!b&&S.q0!=null&&(bqSig(b)!==S.q0||S.r0!=null&&bqRec(S)!==S.r0); }
function bqRec(S){ var id=S.rid||S.id, r=recipes.find(function(x){ return x.id===id; }); return r?JSON.stringify([r.image||'',r.name]):null; }
function bpeTop(){ var x=document.getElementById('bpe-x'); if(x) x.disabled=!bpeDirty(); }
function bpeOk(){ var S=BPE, b=bqBook(S.b); if(BQT.id===S.b&&S.cl&&b){ var nw=BQT.nw; bqBase(b); BQT.on=1; BQT.nw=nw; } bpeClose(); toast('Modifications enregistrées','ok'); }
function bpeQuit(){
  if(!bpeDirty()){ bpeClose(); return; } var nm=(document.getElementById('bpe-n')||{}).textContent||'cette page';
  bqHush(); gfAsk({title:'Enregistrer les modifications\u00a0?',html:'<p>Tu as modifié « '+esc(nm)+' ».</p>',btn:[{t:'Enregistrer',c:'btn-gold',f:bpeOk},
    {t:'Ne pas enregistrer',f:function(){ var S=BPE, id=S.rid||S.id, r=recipes.find(function(x){ return x.id===id; }), v=S.r0&&JSON.parse(S.r0); if(r&&v&&(r.image||'')!==v[0]){ r.image=v[0]; r.updatedAt=now(); persist(); } delete S.h[S.b+'|'+S.id]; S.on=false; var t=bqBack(S.j0,false,'Modifications abandonnées'); S.on=true; bpeClose(); t(); }},{t:'Continuer'}]}); try{ boTop('m-gf'); }catch(e){}
}
(function(){
  var _s=bpeShell; bpeShell=function(b){ var cl=!bqDirty(), z=bqBook(b.id), r=_s.apply(this,arguments); if(BPE.on&&z){ BPE.q0=bqSig(z); BPE.j0=JSON.stringify(z); BPE.r0=bqRec(BPE); BPE.cl=cl; } bpeTop(); return r; };
  var _y=bpeSync; bpeSync=function(){ var r=_y.apply(this,arguments); if(BPE.on) bpeTop(); return r; };
})();
