// ══ SOUS-RECETTES DU LIVRE : DANS « SOUS-RECETTES » OU DANS LEUR CATÉGORIE ═
// b.subCat = {id:'c'|'s'} : c = reste dans sa catégorie (ou dans le chapitre de
// la recette qui l'utilise), s = rangée dans « Sous-recettes ». Sans choix :
// les sous-recettes sont dans « Sous-recettes », comme avant.
function bkSubPick(b,id){ var m=b&&b.subCat; return m&&(m[id]==='c'||m[id]==='s')?m[id]:''; }
// catégorie choisie pour ce livre seulement (« Organiser les pages ») : b.recCat = {id:nom}
function bkCatPick(b,id){ var m=b&&b.recCat; return m&&typeof m[id]==='string'?m[id]:''; }
// recettes du livre qui utilisent cette sous-recette (tous niveaux) : ids, dans l'ordre du livre
function bkSubHosts(b,id){
  return (b.items||[]).filter(function(x){ if(x.id===id) return false; var seen={}; return (function walk(z,d){ if(seen[z]||d>6) return false; seen[z]=1; var r=bkR(z), its=z===x.id&&x.ov&&x.ov.items||r&&r.items||[]; return its.some(function(i){ return i.type!=='ingredient'&&(i.refId===id||walk(i.refId,d+1)); }); })(x.id,0); }).map(function(x){ return x.id; });
}
(function(){
  var _i=bkIsSub; bkIsSub=function(r){ var c=r?bkSubPick(BK_CTX,r.id):''; return c?c==='s':_i.apply(this,arguments); };
  var _g=bkGroupOf; bkGroupOf=function(b,id){
    var c=bkSubPick(b,id); if(c==='s') return '__sub'; var g=_g.apply(this,arguments);
    if(c!=='c'||!bkChaps(b).length||g.charAt(0)!=='_') return g;
    var q=(b.subCh||{})[id]; if(q!==undefined&&(!q||bkChaps(b).some(function(x){ return x.id===q; }))) return q||'__none';   // chapitre choisi à la main
    var h=bkSubHosts(b,id).map(function(x){ return _g(b,x); }).filter(function(x){ return x.charAt(0)!=='_'; })[0]; return h||'__none';
  };
  var _k=bkCatOf; bkCatOf=function(r){ var b=BK_CTX, c=r&&b&&!bkChaps(b).length?bkCatPick(b,r.id):''; return c&&!bkIsSub(r)?c:_k.apply(this,arguments); };
  var _f=bkFiche; bkFiche=function(b,r){ var f=_f.apply(this,arguments), c=!bkChaps(b).length&&bkCatPick(b,r.id); if(c) f.cat=c; return f; };
  var _t=bkToggle; bkToggle=function(id){ var b=bkGet(); if(b.recCat&&b.recCat[id]&&bkHas(b,id)){ delete b.recCat[id]; bkSave(b); } return _t.apply(this,arguments); };
  var _c=bkCard; bkCard=function(b){ var p=BK_CTX; BK_CTX=b; try{ return _c.apply(this,arguments); } finally{ BK_CTX=p; } };
  var _a=bkAutoSubs; bkAutoSubs=function(){ var r=_a.apply(this,arguments); bkSubsPaint(); return r; };
  // fiches ajoutées ou retirées du livre : la liste suit
  var _r=renderLivre; renderLivre=function(){ var r=_r.apply(this,arguments); bkSubsPaint(); return r; };
})();
// sous-recettes présentes dans le livre : [{id, name, on, cat, by}]
function bkSubList(b){
  if(!b.id||!b.items.length) return [];
  return bkWith(b,function(){
    var all=bkExpand(b,bkSorted(b)), auto=Object.assign({},BK_AUTO), out=[];
    all.forEach(function(x){
      var r=bkR(x.id), by=bkSubHosts(b,x.id); if(!r||!(auto[x.id]||r.image==='⊛'||by.length)) return;
      var on=bkIsSub(r)?'s':'c', z=Object.assign({},b,{subCat:Object.assign({},b.subCat||{})}), g; z.subCat[x.id]='c'; g=bkGroupOf(z,x.id);
      var ch=bkChaps(b).find(function(c){ return c.id===g; });
      out.push({id:x.id,name:r.name,on:on,cat:bkChaps(b).length?ch?ch.name:'Autres recettes':bkCatPick(b,x.id)||r.cat||'Sans catégorie',by:by.map(function(i){ return (bkR(i)||{}).name; }).filter(Boolean)});
    });
    BK_AUTO={}; return out.sort(function(a,c){ return a.name.localeCompare(c.name,'fr'); });
  });
}
function bkSubsHTML(b){
  var L=[]; try{ L=bkSubList(b); }catch(e){ if(window.console) console.warn(e); } if(!L.length) return '';
  function bt(id,v,t,on){ return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" title="'+esc(t)+'" onclick="bkSubSet(\''+id+'\',\''+v+'\')"><span>'+esc(t)+'</span></button>'; }
  return '<p class="bka-hint">Choisis où va la fiche de chaque sous-recette dans le livre et le sommaire.</p>'+
    (L.length>1?'<div class="bks-sa"><button type="button" class="btn btn-ghost btn-sm" onclick="bkSubSet(\'\',\'s\')">Toutes en sous-recettes</button><button type="button" class="btn btn-ghost btn-sm" onclick="bkSubSet(\'\',\'c\')">Toutes dans leur '+(bkChaps(b).length?'chapitre':'catégorie')+'</button></div>':'')+
    L.map(function(s){ return '<div class="bks-sr" data-id="'+s.id+'"><div class="bks-sn"><b>'+esc(s.name)+'</b>'+(s.by.length?'<small>Pour '+esc(s.by.slice(0,3).join(', '))+(s.by.length>3?' et '+(s.by.length-3)+' autre'+(s.by.length>4?'s':''):'')+'</small>':'')+'</div><div class="seg bka-seg" role="group" aria-label="Place de '+esc(s.name)+'">'+bt(s.id,'s','Sous-recettes',s.on==='s')+bt(s.id,'c',s.cat,s.on==='c')+'</div></div>'; }).join('');
}
function bkSubsPaint(){
  var a=document.getElementById('bk-auto'), h=a&&a.closest('details'); if(!h) return; var e=document.getElementById('bk-subs');
  if(!e){ e=document.createElement('div'); e.id='bk-subs'; h.appendChild(e); } e.innerHTML=bkSubsHTML(bkGet());
}
// id vide : toutes. La fiche déplacée quitte l'ordre organisé à la main, les autres pages ne bougent pas.
function bkSubSet(id,v){
  if(bk2Frozen()) return; var b=bkGet(); if(!b.id) return; var mv={}; b.subCat=Object.assign({},b.subCat||{});
  bkSubList(b).forEach(function(s){ if((id&&s.id!==id)||s.on===v) return; b.subCat[s.id]=v; mv[s.id]=1; });
  if(!Object.keys(mv).length) return;
  if(b.layout) b.layout=b.layout.filter(function(e){ return !(e.k==='rec'&&mv[e.id]); });
  bkSave(b); var sc=[].slice.call(document.querySelectorAll('#bk-wrap .bka-p,#bka-ed,#bk-mid')).map(function(x){ return [x.id,x.getAttribute('data-s'),x.scrollTop]; }), wy=window.scrollY;
  renderLivre(true);
  sc.forEach(function(x){ var e=x[0]?document.getElementById(x[0]):document.querySelector('#bk-wrap .bka-p[data-s="'+x[1]+'"]'); if(e) e.scrollTop=x[2]; }); if(wy) window.scrollTo(0,wy);
}
