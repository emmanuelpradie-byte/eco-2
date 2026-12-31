// ══ LIVRE : MONTAGE ════════════════════════════════════════════════════
// 1. Chapitres (parties) avec page intercalaire, sommaire classé par partie
// 2. Pages de texte écrites dans l'appli (introduction, consignes…)
// 3. Index en fin de livre : ingrédients et allergènes
// 6. Planning de fabrication (jours) + un bon d'économat par jour
// 7. Sous-recettes : « voir p. N » dans les fiches qui les utilisent
// 8. Contrôle avant de créer le PDF
// 9. Recettes modifiées depuis le dernier PDF + édition figée
var BK_CTX=null, BK2={addCh:'',op:{}};
function bk2Book(){ return BK_CTX||bkGet(); }
function bkChaps(b){ return Array.isArray(b&&b.chapters)?b.chapters:[]; }
function bkDays(b){ return Array.isArray(b&&b.days)?b.days:[]; }
function bkGroupOf(b,id){
  var it=(b.items||[]).find(function(x){ return x.id===id; }); if(!it) return '__sub';
  return it.ch&&bkChaps(b).some(function(c){ return c.id===it.ch; })?it.ch:bk2ChOf(b,it)||'__none';
}
// recette ajoutée sans chapitre : celui qui porte le nom de sa catégorie (accents, majuscules et pluriel ignorés).
// « Aucun » choisi à la main (ch vide) et livres déjà organisés : on n'y touche pas
function bk2ChN(s){ return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/[sx]\b/g,''); }
function bk2ChOf(b,it){
  if(it.ch!==undefined||!bkChaps(b).length||(b.layoutKnown||[]).indexOf('rec:'+it.id)>=0) return ''; var r=bkR(it.id), n=bk2ChN(r&&r.cat), c=n&&bkChaps(b).find(function(x){ return bk2ChN(x.name)===n; }); return c?c.id:'';
}
function bk2ChFix(b){ if(b&&bkChaps(b).length) (b.items||[]).forEach(function(x){ var c=bk2ChOf(b,x); if(c) x.ch=c; }); }
function bkTextPos(b,t){ var p=t.pos||'start'; if(p!=='start'&&p!=='end'&&!bkChaps(b).some(function(c){ return c.id===p; })) p='end'; return p; }
function bkTexts(b,pos){ return (Array.isArray(b&&b.texts)?b.texts:[]).filter(function(t){ return bkTextPos(b,t)===pos; }); }
function bk2Hash(s){ var h=5381; s=String(s); for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36); }

// ── copies des recettes (édition figée, livre partagé) ──
// {rec:{id:recette}, ing:{id:ingrédient}} : recettes du livre, sous-recettes et ingrédients
function bkSnapCollect(b,base){
  var out={rec:{},ing:{}}, R=base||recipes;
  function clean(x){ var c=JSON.parse(JSON.stringify(x)); delete c.attachments; delete c._arch; Object.keys(c).forEach(function(k){ if(typeof c[k]==='string'&&c[k].length>150000) c[k]=''; }); return c; }
  function walk(id,d){
    if(out.rec[id]||d>6) return; var r=R.find(function(x){ return x.id===id; })||(typeof archRec==='function'&&archRec(id)); if(!r) return;
    out.rec[id]=clean(r); out.rec[id].id=id;
    (r.items||[]).forEach(function(it){
      if(it.type==='ingredient'){ if(!out.ing[it.refId]){ var g=ingredients.find(function(x){ return x.id===it.refId; })||(typeof archIng==='function'&&archIng(it.refId)); if(g){ out.ing[it.refId]=clean(g); out.ing[it.refId].id=it.refId; } } }
      else walk(it.refId,d+1);
    });
  }
  (b.items||[]).forEach(function(x){ walk(x.id,0); (x.ov&&x.ov.items||[]).forEach(function(it){ if(it.type==='ingredient'){ if(!out.ing[it.refId]){ var g=ingredients.find(function(y){ return y.id===it.refId; }); if(g){ out.ing[it.refId]=clean(g); } } } else walk(it.refId,1); }); });
  Object.keys(b.subIt||{}).forEach(function(id){ var v=b.subIt[id].ov; (v&&v.items||[]).forEach(function(it){ if(it.type!=='ingredient'){ walk(it.refId,1); return; } var g=!out.ing[it.refId]&&ingredients.find(function(y){ return y.id===it.refId; }); if(g) out.ing[it.refId]=clean(g); }); });
  return out;
}
// copies à utiliser pour ce livre : figées (elles remplacent tout) ou partagées (seulement si absentes)
function bkSnapOf(b){ if(!b) return null; if(b.frozen&&b.frozen.snap) return {s:b.frozen.snap,over:true}; if(b.snap&&b.sid) return {s:b.snap,over:false}; return null; }
function bk2Merge(list,map,over){
  if(!map) return list; var have={}, out=list.map(function(x){ have[x.id]=1; return over&&map[x.id]?Object.assign({},map[x.id],{id:x.id}):x; });
  Object.keys(map).forEach(function(id){ if(!have[id]) out.push(Object.assign({},map[id],{id:id})); });
  return out;
}

(function(){
  // le livre « en cours » sert de contexte (chapitres, copies)
  var _norm=bkNorm; bkNorm=function(b){ BK_CTX=b||null; var r=_norm.apply(this,arguments); BK_CTX=r; return r; };
  var _R=bkR; bkR=function(id){
    var S=bkSnapOf(BK_CTX);
    if(S&&S.over&&S.s.rec[id]) return Object.assign({},S.s.rec[id],{id:id});
    var r=_R.apply(this,arguments); if(r) return r;
    return S&&S.s.rec[id]?Object.assign({},S.s.rec[id],{id:id}):null;
  };
  var _with=bkWith; bkWith=function(b,fn){
    var prev=BK_CTX; BK_CTX=b; var S=bkSnapOf(b);
    if(!S){ try{ return _with(b,fn); } finally { BK_CTX=prev||b; } }
    var oR=recipes, oI=ingredients;
    recipes=bk2Merge(oR,S.s.rec,S.over); ingredients=bk2Merge(oI,S.s.ing,S.over);
    try{ return _with(b,fn); } finally { recipes=oR; ingredients=oI; if(typeof memoClear==='function') memoClear(); BK_CTX=prev||b; }
  };
  // chapitres : ils remplacent les catégories pour ranger le livre
  var _cat=bkCatOf; bkCatOf=function(r){
    var b=BK_CTX; if(!b||!bkChaps(b).length||!r) return _cat.apply(this,arguments);
    var g=bkGroupOf(b,r.id); if(g==='__sub'||bkIsSub(r)) return _cat.apply(this,arguments);
    var ch=bkChaps(b).find(function(c){ return c.id===g; }); return ch?ch.name:'Autres recettes';
  };
  var _cmp=bkCmpCat; bkCmpCat=function(a,c){
    var b=BK_CTX, chs=bkChaps(b); if(!chs.length) return _cmp.apply(this,arguments);
    function rank(n){ if(n===BK_SUB) return 1e4; if(n==='Autres recettes') return 9e3; var i=chs.findIndex(function(x){ return x.name===n; }); return i<0?8e3:i; }
    return rank(a)-rank(c)||String(a).localeCompare(String(c),'fr');
  };
  // nouvelles recettes : dans le chapitre choisi pour l'ajout
  var _save=bkSave; bkSave=function(b){ if(b&&BK2.addCh&&bkChaps(b).some(function(c){ return c.id===BK2.addCh; })) (b.items||[]).forEach(function(x){ if(x.ch===undefined) x.ch=BK2.addCh; }); bk2ChFix(b); bkSubClean(b); return _save.apply(this,arguments); };
})();

// ── garder l'ordre organisé quand la structure change ──
// recettes dans l'ordre choisi à la main : parties, puis places dans la partie
function bkManual(b,items){
  if(!b.layout) return items; var at={}, first={}, ch=bkChaps(b).length; b.layout.forEach(function(e,i){ if(e.k==='rec') at[e.id]=i; });
  var L=items.map(function(x,i){ var g=bkCatOf(bkR(x.id)), p=at[x.id]===undefined?1e6:at[x.id]; if(first[g]===undefined||p<first[g]) first[g]=p; return {x:x,i:i,g:g,p:p}; });
  return L.sort(function(a,c){ return a.g===c.g?a.p-c.p||a.i-c.i:(ch?0:first[a.g]-first[c.g])||bkCmpCat(a.g,c.g)||a.i-c.i; }).map(function(o){ return o.x; });
}
function bkRelayout(b){
  if(!b.layout) return;
  var C=bkWith(b,function(){ return bkCanon(b,bkManual(b,bkExpand(b,bkSorted(b)))); }); BK_AUTO={};
  var old=b.layout, known={}; (b.layoutKnown||['cover:','toc:']).forEach(function(k){ known[k]=1; });
  var oldK={}, rot={}; old.forEach(function(e){ if(e.k!=='ext'&&e.k!=='blank'){ oldK[bkKey(e)]=1; if(e.rot) rot[bkKey(e)]=e.rot; } });
  var out=C.filter(function(e){ var k=bkKey(e); return !(known[k]&&!oldK[k]&&e.k!=='rec'); }).map(function(e){ var o=Object.assign({},e), k=bkKey(e); if(rot[k]) o.rot=rot[k]; return o; });
  // pages ajoutées (PDF, pages blanches) : gardées après l'élément qui les précédait
  var anchor=null;
  old.forEach(function(e){
    if(e.k!=='ext'&&e.k!=='blank'){ anchor=bkKey(e); return; }
    var pos=out.length; if(anchor){ for(var i=0;i<out.length;i++) if(out[i].k!=='ext'&&out[i].k!=='blank'&&bkKey(out[i])===anchor){ pos=i+1; while(pos<out.length&&(out[pos].k==='ext'||out[pos].k==='blank')) pos++; break; } } else pos=0;
    out.splice(pos,0,Object.assign({},e));
  });
  b.layout=out; b.layoutKnown=C.map(bkKey);
}
function bk2Changed(b){ bkRelayout(b); bkSave(b); renderLivre(true); }
function bk2Frozen(){ var b=bkGet(); if(b.frozen){ toast('Édition figée : défige-la pour la modifier','err'); return true; } return false; }

// ── 1. chapitres ──
function bk2ChapHTML(b){
  var chs=bkChaps(b), cnt={}; b.items.forEach(function(x){ var g=bkGroupOf(b,x.id); cnt[g]=(cnt[g]||0)+1; });
  return (chs.length?chs.map(function(c,i){
      return '<div class="bk2-r"><input class="fi bk2-in" value="'+esc(c.name)+'" aria-label="Nom du chapitre" onchange="bk2ChRen(\''+c.id+'\',this.value)"><small>'+(cnt[c.id]||0)+'</small>'+
        '<button type="button" class="bk-x" aria-label="Monter" onclick="bk2ChMove(\''+c.id+'\',-1)"'+(i?'':' disabled')+'>'+ic('chev-up')+'</button>'+
        '<button type="button" class="bk-x" aria-label="Descendre" onclick="bk2ChMove(\''+c.id+'\',1)"'+(i<chs.length-1?'':' disabled')+'>'+ic('chev-down')+'</button>'+
        '<button type="button" class="bk-x" aria-label="Supprimer le chapitre" onclick="bk2ChDel(\''+c.id+'\')">'+ic('trash')+'</button></div>';
    }).join('')+(cnt.__none?'<div class="re-hint">'+cnt.__none+' recette'+(cnt.__none>1?'s':'')+' sans chapitre (rangée'+(cnt.__none>1?'s':'')+' dans « Autres recettes »).</div>':''):'<div class="re-hint">Crée des parties (« Jour 1 », « Pains spéciaux »…) puis range chaque recette avec le bouton '+ic('folder')+' de sa ligne.</div>')+
    '<div class="bk2-acts"><button type="button" class="btn btn-ghost btn-sm" onclick="bk2ChAdd()">'+ic('plus')+' Chapitre</button>'+
    (b.items.length?'<button type="button" class="btn btn-ghost btn-sm" onclick="bk2ChAuto()">'+ic('folder')+' Depuis les catégories</button>':'')+'</div>'+
    (chs.length?'<div class="re-lb">Nouvelles recettes ajoutées dans</div><select class="fi" aria-label="Chapitre des nouvelles recettes" onchange="BK2.addCh=this.value">'+'<option value="">Le chapitre de leur catégorie</option>'+chs.map(function(c){ return '<option value="'+c.id+'"'+(BK2.addCh===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>':'');
}
function bk2Set(k,v){ if(bk2Frozen()) return; var b=bkGet(); b[k]=v; bk2Changed(b); }
function bk2ChAdd(){ if(bk2Frozen()) return; var b=bkGet(); b.chapters=bkChaps(b).slice(); var c={id:'c'+uid(),name:'Chapitre '+(b.chapters.length+1)}; b.chapters.push(c); BK2.addCh=c.id; bk2Changed(b); setTimeout(function(){ var i=document.querySelectorAll('#bk-chx .bk2-in'); if(i.length){ var x=i[i.length-1]; x.focus(); x.select(); } },60); }
function bk2ChRen(id,v){ var b=bkGet(), c=bkChaps(b).find(function(x){ return x.id===id; }); if(!c) return; bk2ChFix(b); c.name=String(v||'').trim()||c.name; bkSave(b); renderLivre(true); }
function bk2ChMove(id,d){ if(bk2Frozen()) return; var b=bkGet(), l=bkChaps(b), i=l.findIndex(function(x){ return x.id===id; }), j=i+d; if(i<0||j<0||j>=l.length) return; var t=l[i]; l[i]=l[j]; l[j]=t; bk2Changed(b); }
function bk2ChDel(id){ if(bk2Frozen()) return; var b=bkGet(); b.chapters=bkChaps(b).filter(function(x){ return x.id!==id; }); b.items.forEach(function(x){ if(x.ch===id) x.ch=''; }); (b.texts||[]).forEach(function(t){ if(t.pos===id) t.pos='end'; }); if(BK2.addCh===id) BK2.addCh=''; bk2Changed(b); toast('Chapitre supprimé : ses recettes restent dans le livre','info'); }
function bk2ChAuto(){
  if(bk2Frozen()) return; var b=bkGet(), by={}, chs=bkChaps(b).slice();
  b.items.forEach(function(x){ var r=bkR(x.id); if(!r) return; var c=bkCatPick(b,r.id)||r.cat||'Sans catégorie'; var ch=chs.find(function(y){ return y.name===c; }); if(!ch){ ch={id:'c'+uid(),name:c}; chs.push(ch); } x.ch=ch.id; });
  b.chapters=chs; bk2Changed(b); toast(chs.length+' chapitre'+(chs.length>1?'s':'')+' : une par catégorie','ok');
}
// ranger une recette : chapitre + jour de fabrication
function bkPlace(id){
  var b=bkGet(), it=bkItem(b,id), r=bkR(id); if(!it||!r) return;
  var m=document.getElementById('m-bkplace');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bkplace"><div class="modal" style="max-width:420px"><div class="m-grip"></div><div class="m-hdr"><h3 id="bkp-t"></h3><button type="button" class="m-x" onclick="closeMod(\'m-bkplace\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bkp-b"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  document.getElementById('bkp-t').textContent=r.name;
  var chs=bkChaps(b), days=bkDays(b), g=bkGroupOf(b,id);
  function opt(kind,val,lab,on){ return '<button type="button" class="bkf-o bk2-o'+(on?' on':'')+'" aria-pressed="'+!!on+'" onclick="bk2PlaceSet(\''+id+'\',\''+kind+'\',\''+val+'\')"><b>'+esc(lab)+'</b></button>'; }
  document.getElementById('bkp-b').innerHTML=
    '<div class="re-lb">Chapitre</div><div class="bk2-opts">'+(chs.length?opt('ch','','Aucun',g==='__none')+chs.map(function(c){ return opt('ch',c.id,c.name,g===c.id); }).join(''):'<div class="re-hint">Aucun chapitre : crée-les dans la carte « Chapitres ».</div>')+'</div>'+
    '<div class="re-lb">Jour de fabrication</div><div class="bk2-opts">'+(days.length?opt('day','','Aucun',!it.day)+days.map(function(d){ return opt('day',d.id,d.name,it.day===d.id); }).join(''):'<div class="re-hint">Aucun jour : ajoute-les dans la carte « Planning ».</div>')+'</div>';
  openMod('m-bkplace');
}
function bk2PlaceSet(id,kind,val){
  if(bk2Frozen()) return; var b=bkGet(), it=bkItem(b,id); if(!it) return;
  it[kind]=val; bkRelayout(b); bkSave(b); renderLivre(true); bkPlace(id);
}
function bk2Chips(b,it){
  var s=[], g=bkGroupOf(b,it.id), ch=bkChaps(b).find(function(c){ return c.id===g; }), d=bkDays(b).find(function(x){ return x.id===it.day; });
  if(ch) s.push(ic('folder')+esc(ch.name)); if(d) s.push(ic('calendar')+esc(d.name));
  return s.length?'<span class="bk2-chips">'+s.join(' · ')+'</span>':'';
}

// ── 2. pages de texte ──
function bk2TxtHTML(b){
  var T=Array.isArray(b.texts)?b.texts:[], chs=bkChaps(b);
  function pl(t){ var p=bkTextPos(b,t); return p==='start'?'au début':p==='end'?'à la fin':'chapitre « '+((chs.find(function(c){ return c.id===p; })||{}).name||'')+' »'; }
  return (T.length?T.map(function(t){ return '<div class="bk2-r"><button type="button" class="bk2-t" onclick="bk2TxtEdit(\''+t.id+'\')"><b>'+esc(t.title||'Sans titre')+'</b><small>'+pl(t)+'</small></button><button type="button" class="bk-x" aria-label="Supprimer la page" onclick="bk2TxtDel(\''+t.id+'\')">'+ic('trash')+'</button></div>'; }).join('')
    :'<div class="re-hint">Introduction, consignes d’hygiène, déroulé du stage, glossaire… écrits directement ici.</div>')+
    '<div class="bk2-acts"><button type="button" class="btn btn-ghost btn-sm" onclick="bk2TxtEdit(\'\')">'+ic('plus')+' Page de texte</button></div>';
}
function bk2TxtEdit(id){
  if(bk2Frozen()) return; var b=bkGet(), t=(b.texts||[]).find(function(x){ return x.id===id; })||{id:'',title:'',body:'',pos:'start'}, chs=bkChaps(b);
  var m=document.getElementById('m-bktxt');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bktxt"><div class="modal wide"><div class="m-grip"></div><div class="m-hdr"><h3>Page de texte</h3><button type="button" class="m-x" onclick="closeMod(\'m-bktxt\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bkt-b"></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bktxt\')">Annuler</button><button type="button" class="btn btn-gold" onclick="bk2TxtSave()">'+ic('check')+' Enregistrer</button></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  var p=bkTextPos(b,t);
  document.getElementById('bkt-b').innerHTML='<input type="hidden" id="bkt-id" value="'+esc(t.id)+'">'+
    '<div class="re-lb">Titre</div><input class="fi" id="bkt-title" value="'+esc(t.title)+'" placeholder="Ex. Consignes d’hygiène">'+
    '<div class="re-lb">Place dans le livre</div><select class="fi" id="bkt-pos"><option value="start"'+(p==='start'?' selected':'')+'>Au début (après le sommaire)</option>'+chs.map(function(c){ return '<option value="'+c.id+'"'+(p===c.id?' selected':'')+'>Au début du chapitre « '+esc(c.name)+' »</option>'; }).join('')+'<option value="end"'+(p==='end'?' selected':'')+'>À la fin du livre</option></select>'+
    '<div class="re-lb">Texte</div><textarea class="fi bkt-ta" id="bkt-body" rows="12" placeholder="Écris ici. Une ligne vide sépare les paragraphes.&#10;## Un sous-titre&#10;- une ligne de liste">'+esc(t.body||'')+'</textarea>'+
    '<div class="re-hint">« ## » en début de ligne : sous-titre · « - » : ligne de liste.</div>';
  openMod('m-bktxt'); setTimeout(function(){ var i=document.getElementById(t.id?'bkt-body':'bkt-title'); if(i) i.focus(); },80);
}
function bk2TxtSave(){
  var b=bkGet(), id=document.getElementById('bkt-id').value, title=document.getElementById('bkt-title').value.trim(), body=document.getElementById('bkt-body').value, pos=document.getElementById('bkt-pos').value;
  if(!title&&!body.trim()){ toast('Écris au moins un titre ou un texte','err'); return; }
  b.texts=Array.isArray(b.texts)?b.texts:[];
  var t=b.texts.find(function(x){ return x.id===id; }); if(!t){ t={id:'t'+uid()}; b.texts.push(t); }
  t.title=title||'Sans titre'; t.body=body; t.pos=pos;
  closeMod('m-bktxt'); bk2Changed(b); toast('Page de texte enregistrée','ok');
}
function bk2TxtDel(id){ if(bk2Frozen()) return; var b=bkGet(); b.texts=(b.texts||[]).filter(function(t){ return t.id!==id; }); bk2Changed(b); }

// ── 3. index ──
function bk2IdxHTML(b){
  var x=b.index||{};
  return '<label class="bk-ck"><input type="checkbox"'+(x.ing?' checked':'')+' onchange="bk2Idx(\'ing\',this.checked)"> Index des ingrédients <small>(où j’utilise chaque ingrédient)</small></label>'+
    '<label class="bk-ck"><input type="checkbox"'+(x.alg?' checked':'')+' onchange="bk2Idx(\'alg\',this.checked)"> Index des allergènes</label>';
}
function bk2Idx(k,v){ if(bk2Frozen()) return; var b=bkGet(); b.index=Object.assign({},b.index||{}); b.index[k]=!!v; bk2Changed(b); }

// ── 6. planning ──
function bk2PlanHTML(b){
  var days=bkDays(b), cnt={}; b.items.forEach(function(x){ if(x.day) cnt[x.day]=(cnt[x.day]||0)+1; });
  return (days.length?days.map(function(d,i){
      return '<div class="bk2-r"><input class="fi bk2-in" value="'+esc(d.name)+'" aria-label="Nom du jour" onchange="bk2DayRen(\''+d.id+'\',this.value)"><small>'+(cnt[d.id]||0)+'</small>'+
        '<button type="button" class="bk-x" aria-label="Monter" onclick="bk2DayMove(\''+d.id+'\',-1)"'+(i?'':' disabled')+'>'+ic('chev-up')+'</button>'+
        '<button type="button" class="bk-x" aria-label="Descendre" onclick="bk2DayMove(\''+d.id+'\',1)"'+(i<days.length-1?'':' disabled')+'>'+ic('chev-down')+'</button>'+
        '<button type="button" class="bk-x" aria-label="Supprimer le jour" onclick="bk2DayDel(\''+d.id+'\')">'+ic('trash')+'</button></div>';
    }).join(''):'<div class="re-hint">Ajoute les jours du stage, puis place chaque recette dans son jour (bouton '+ic('folder')+' de sa ligne).</div>')+
    '<div class="bk2-acts"><button type="button" class="btn btn-ghost btn-sm" onclick="bk2DayAdd()">'+ic('plus')+' Jour</button>'+
    (days.length?'<button type="button" class="btn btn-ghost btn-sm" onclick="bk2BonsDays()">'+ic('bon')+' Un bon par jour</button>':'')+'</div>'+
    (days.length?'<label class="bk-ck"><input type="checkbox"'+(b.plan?' checked':'')+' onchange="bk2Set(\'plan\',this.checked)"> Page « Planning de fabrication » dans le livre</label>':'');
}
function bk2DayAdd(){ if(bk2Frozen()) return; var b=bkGet(); b.days=bkDays(b).slice(); b.days.push({id:'d'+uid(),name:'Jour '+(b.days.length+1)}); if(b.days.length===1&&b.plan===undefined) b.plan=true; bk2Changed(b); }
function bk2DayRen(id,v){ var b=bkGet(), d=bkDays(b).find(function(x){ return x.id===id; }); if(!d) return; d.name=String(v||'').trim()||d.name; bkSave(b); renderLivre(true); }
function bk2DayMove(id,dir){ if(bk2Frozen()) return; var b=bkGet(), l=bkDays(b), i=l.findIndex(function(x){ return x.id===id; }), j=i+dir; if(i<0||j<0||j>=l.length) return; var t=l[i]; l[i]=l[j]; l[j]=t; bk2Changed(b); }
function bk2DayDel(id){ if(bk2Frozen()) return; var b=bkGet(); b.days=bkDays(b).filter(function(x){ return x.id!==id; }); b.items.forEach(function(x){ if(x.day===id) x.day=''; }); bk2Changed(b); }
function bk2DayItems(b,dayId,order){
  var idx={}; (order||[]).forEach(function(id,i){ idx[id]=i; });
  return b.items.filter(function(x){ return (x.day||'')===dayId&&bkR(x.id); }).sort(function(a,c){ return (idx[a.id]!=null?idx[a.id]:1e4)-(idx[c.id]!=null?idx[c.id]:1e4); });
}
function bk2BonsDays(){
  var b=bkGet(), days=bkDays(b), made=[];
  days.forEach(function(d){
    var list=bkWith(b,function(){ return bk2DayItems(b,d.id).map(function(x){ return {id:x.id,m:bksMult(x,b)}; }); }); if(!list.length) return;
    var o=mkOrder(); o.name='Bon – '+((b.title||'').trim()||'Livre')+' – '+d.name;
    try{ bkWith(b,function(){ return ecoAddRecipes(o,list); }); }catch(e){ if(window.console) console.error(e); return; }
    o.fromBook={id:b.id,title:(b.title||'').trim(),day:d.name};
    o.history.push({ts:now(),desc:'Généré depuis le livre « '+((b.title||'').trim()||'Livre')+' », '+d.name});
    orders.unshift(o); made.push(o);
  });
  if(!made.length){ toast('Aucune recette n’est placée dans un jour','err'); return; }
  persist(); try{ updBadges(); }catch(e){}
  toast(made.length+' bon'+(made.length>1?'s':'')+' créé'+(made.length>1?'s':'')+' : '+made.map(function(o){ return o.fromBook.day; }).join(', '),'ok');
  bkClose(); goPage('bons');
}

// ── dessin des nouvelles pages dans le PDF ──
function bk2Wrap(X,txt,w){ return X.doc.splitTextToSize(String(txt||''),w); }
function bk2DrawChap(X,id,lay){
  var b=X.b, chs=bkChaps(b), i=chs.findIndex(function(c){ return c.id===id; }), c=chs[i]; if(!c) return;
  if(BK_ST&&BK_ST.tbl){ bkdSection(X,c.name,lay.filter(function(e){ return e.k==='rec'&&bkGroupOf(b,e.id)===id; }).map(function(e){ return bkR(e.id); }).filter(Boolean)); return; }
  var doc=X.doc, F=X.F; X.chrome(c.name.toUpperCase().slice(0,28),0);
  var y=X.PH/2-120;
  doc.setFont(F,'bold'); doc.setFontSize(11); X.rgb('setTextColor',X.GREY); doc.text('PARTIE '+(i+1),X.cx,y,{align:'center',charSpace:2}); y+=40;
  bkTF(doc,F,'bold',c.name); doc.setFontSize(30); X.rgb('setTextColor',X.INK); bk2Wrap(X,c.name,X.R-X.L-40).forEach(function(t){ doc.text(t,X.cx,y,{align:'center'}); y+=38; });
  X.rgb('setDrawColor',X.INK); doc.setLineWidth(2); doc.line(X.cx-40,y-14,X.cx+40,y-14); y+=18;
  var names=[]; lay.forEach(function(e){ if(e.k==='rec'&&bkGroupOf(b,e.id)===id){ var r=bkR(e.id); if(r) names.push(r.name); } });
  doc.setFont(F,'normal'); doc.setFontSize(11); X.rgb('setTextColor',X.INK);
  names.slice(0,24).forEach(function(n){ doc.text(n,X.cx,y,{align:'center'}); y+=17; });
  if(names.length>24){ X.rgb('setTextColor',X.GREY); doc.text('… et '+(names.length-24)+' autres',X.cx,y,{align:'center'}); }
}
function bk2DrawText(X,id){
  var t=(X.b.texts||[]).find(function(x){ return x.id===id; }); if(!t) return;
  var doc=X.doc, F=X.F, W=X.R-X.L, y=70;
  X.chrome('',0);
  bkTF(doc,F,'bold',t.title); doc.setFontSize(20); X.rgb('setTextColor',X.INK);
  bk2Wrap(X,t.title,W).forEach(function(s){ doc.text(s,X.L,y); y+=26; });
  X.rgb('setDrawColor',X.INK); doc.setLineWidth(1.4); doc.line(X.L,y-12,X.R,y-12); y+=10;
  function room(h){ if(y+h>X.BOTTOM){ X.np(); X.chrome('',0); y=60; } }
  String(t.body||'').replace(/\r/g,'').split('\n').forEach(function(line){
    if(!line.trim()){ y+=7; return; }
    if(/^##\s+/.test(line)){ room(30); y+=8; doc.setFont(F,'bold'); doc.setFontSize(13); X.rgb('setTextColor',X.INK); bk2Wrap(X,line.replace(/^##\s+/,''),W).forEach(function(s){ room(18); doc.text(s,X.L,y); y+=18; }); return; }
    var bullet=/^\s*[-•]\s+/.test(line), txt=line.replace(/^\s*[-•]\s+/,'');
    doc.setFont(F,'normal'); doc.setFontSize(10.5); X.rgb('setTextColor',X.INK);
    bk2Wrap(X,txt,W-(bullet?16:0)).forEach(function(s,k){ room(15); if(bullet&&!k) doc.text('•',X.L+3,y); doc.text(s,X.L+(bullet?16:0),y); y+=15; });
  });
}
function bk2DrawPlan(X,items){
  var b=X.b, doc=X.doc, F=X.F, days=bkDays(b), y=60, W=X.R-X.L;
  X.chrome('PLANNING',0);
  bkTF(doc,F,'bold'); doc.setFontSize(22); X.rgb('setTextColor',X.INK); doc.text('Planning de fabrication',X.cx,y,{align:'center'}); y=100;
  function room(h){ if(y+h>X.BOTTOM){ X.np(); X.chrome('PLANNING',0); y=60; } }
  var order=items.map(function(x){ return x.id; });
  var groups=days.map(function(d){ return {name:d.name,items:bk2DayItems(b,d.id,order)}; });
  var none=bk2DayItems(b,'',order); if(none.length) groups.push({name:'Sans jour',items:none});
  groups.forEach(function(g){
    if(!g.items.length) return;
    room(60); var PH0=bonPal(); X.rgb('setFillColor',PH0.hf||X.INK); doc.rect(X.L,y,W,22,'F'); doc.setFont(F,'bold'); doc.setFontSize(11); X.rgb('setTextColor',PH0.ht||[255,255,255]); doc.text(g.name.toUpperCase(),X.L+10,y+15); y+=34;
    g.items.forEach(function(x,i){
      var r=bkR(x.id); if(!r) return; var m=bksMult(x,b), pt=bksPcsTxt(x), w=(typeof recWeight==='function'?recWeight(r.id):0)*m;
      var subs=(r.items||[]).filter(function(it){ return it.type!=='ingredient'; }).map(function(it){ var sr=recipes.find(function(z){ return z.id===it.refId; }); if(!sr) return ''; var kg=recWeight(sr.id)*(Number(it.qty)||0)*m; return sr.name+(kg>0?' '+fQtyNice(kg):''); }).filter(Boolean);
      room(subs.length?34:20);
      doc.setFont(F,'bold'); doc.setFontSize(10.5); X.rgb('setTextColor',X.INK); doc.text((i+1)+'.  '+r.name,X.L+6,y);
      doc.text((pt?pt+'   ':(m!==1?'× '+fQ(m)+'   ':''))+(w>0?fQtyNice(w):''),X.R,y,{align:'right'}); y+=14;
      if(subs.length){ doc.setFont(F,'italic'); doc.setFontSize(9); X.rgb('setTextColor',X.GREY); bk2Wrap(X,'À préparer avant : '+subs.join(' · '),W-24).forEach(function(s){ room(12); doc.text(s,X.L+22,y); y+=12; }); }
      y+=6;
    });
    y+=8;
  });
}
// index : préparé avant le dessin (nombre de pages), rempli à la fin (numéros connus)
function bk2Ext(b,lay,items){
  var out={}; if(!(b.index&&(b.index.ing||b.index.alg))) return out;
  var byId={}; items.forEach(function(x){ byId[x.id]=x; });
  var ing={}, alg={};
  lay.forEach(function(e){
    if(e.k!=='rec') return; var r=bkR(e.id), it=byId[e.id]; if(!r||!it) return;
    var f; try{ f=ficheData(r,it.m,true); }catch(x){ return; }
    // ingrédients de la recette et de ses sous-recettes
    flatten(r.id).forEach(function(i){ var g=ingredients.find(function(x){ return x.id===i.ingId; }); if(g&&g.name) (ing[g.name]=ing[g.name]||{})[r.id]=1; });
    ((f.allergens&&f.allergens.keys)||[]).forEach(function(k){ var n=typeof algLabel==='function'?algLabel(k):k; (alg[n]=alg[n]||{})[r.id]=1; });
  });
  var lines=[];
  function add(title,map){ var ks=Object.keys(map).sort(function(a,c){ return a.localeCompare(c,'fr'); }); if(!ks.length){ lines.push({h:title}); lines.push({n:title==='ALLERGÈNES'?'Aucun allergène renseigné':'Aucun ingrédient',ids:[]}); return; } lines.push({h:title}); ks.forEach(function(k){ var ids=Object.keys(map[k]); lines.push({n:k,ids:ids,names:ids.map(function(id){ var r=bkR(id); return r?r.name:''; }).filter(Boolean)}); }); }
  if(b.index.ing) add('INGRÉDIENTS',ing); if(b.index.alg) add('ALLERGÈNES',alg);
  out.index={lines:lines};
  return out;
}
// tableau « Ingrédients | Recettes », le même dans le PDF, Word, Excel et l'aperçu
function bk2IdxGroups(lines){ var g=[], c=null; (lines||[]).forEach(function(l){ if(l.h){ c={h:l.h,col:l.h.charAt(0)+l.h.slice(1).toLowerCase(),rows:[]}; g.push(c); } else if(c) c.rows.push([l.n,(l.names||[]).join(', ')]); }); return g; }
// découpe l'index en pages : [[{t:'h'|'th'|'r', …}]]
function bk2IdxPages(X,data){
  var doc=X.doc, F=X.F, W=X.R-X.L, C2=Math.round(W*.34), TOP=X.TOP||88, y=TOP, pages=[[]];
  function put(o){ o.y=y; pages[pages.length-1].push(o); y+=o.hh; }
  function next(){ pages.push([]); y=TOP; }
  bk2IdxGroups(data.lines).forEach(function(g){
    var rows=g.rows.map(function(r){ doc.setFont(F,'normal'); doc.setFontSize(9); var a=doc.splitTextToSize(r[0],C2-12), b=doc.splitTextToSize(r[1]||'—',W-C2-10); return {t:'r',a:a,b:b,hh:Math.max(16.7,5.5+11.2*Math.max(a.length,b.length))}; });
    if(y+26+19+rows[0].hh>X.BOTTOM) next();
    put({t:'h',v:g.h,hh:26}); put({t:'th',v:g.col,hh:19});
    rows.forEach(function(r,i){ if(y+r.hh>X.BOTTOM){ next(); put({t:'th',v:g.col,hh:19}); } r.alt=i%2===1; put(r); });
    y+=12;
  });
  return pages;
}
function bk2DrawIndex(X,data,first,pageOf,num){
  if(!data||!data.lines.length) return;
  var doc=X.doc, F=X.F, W=X.R-X.L, C2=Math.round(W*.34), P=bonPal();
  bk2IdxPages(X,data).forEach(function(ops,k){
    doc.setPage(first+k); X.chrome('ANNEXE',num(first+k));
    bkTF(doc,F,'bold'); doc.setFontSize(24); X.rgb('setTextColor',X.INK); doc.text(k?'Index (suite)':'Index',X.L,56);
    X.rgb('setDrawColor',X.INK); doc.setLineWidth(1.5); doc.line(X.L,72,X.R,72);
    ops.forEach(function(o){
      if(o.t==='h'){ doc.setFont(F,'bold'); doc.setFontSize(10); X.rgb('setTextColor',X.GREEN); doc.text(o.v,X.L,o.y+18); }
      else if(o.t==='th'){ X.rgb('setFillColor',P.hf||X.INK); doc.rect(X.L,o.y,W,19,'F'); doc.setFont(F,'bold'); doc.setFontSize(8.5); X.rgb('setTextColor',P.ht||[255,255,255]); doc.text(o.v,X.L+4,o.y+12.5); doc.text('Recettes',X.L+C2,o.y+12.5); }
      else { if(o.alt){ X.rgb('setFillColor',P.alt); doc.rect(X.L,o.y,W,o.hh,'F'); }
        doc.setFont(F,'normal'); doc.setFontSize(9); X.rgb('setTextColor',X.INK); doc.text(o.a,X.L+4,o.y+11.8,{lineHeightFactor:1.244}); doc.text(o.b,X.L+C2,o.y+11.8,{lineHeightFactor:1.244}); }
    });
  });
}

// ── 8. contrôle avant le PDF ──
function bk2Check(b){
  var AU={}, out=[], np=bkFm(b)==='atelier'||!bksShow(b,'cost');
  try{ bkWith(b,function(){
    var items=bkExpand(b,bkSorted(b)), auto=Object.assign({},BK_AUTO);
    items.forEach(function(x){
      var r=bkR(x.id); if(!r) return; var nm=r.name, fix=auto[x.id]?'':'bkEdit(\''+x.id+'\')';
      if(!(String(r.notes||'').trim()||String(r.notesHtml||'').replace(/<[^>]*>/g,'').trim())) out.push({lvl:'warn',txt:'« '+nm+' » : pas de procédé',fix:fix});
      var noP=0, miss=0, subMiss=0;
      (r.items||[]).forEach(function(it){
        if(it.type==='ingredient'){ var g=ingredients.find(function(z){ return z.id===it.refId; }); if(!g) miss++; }
        else if(!recipes.some(function(z){ return z.id===it.refId; })) subMiss++;
      });
      noP=recMiss(r.id); if(miss) out.push({lvl:'err',txt:'« '+nm+' » : '+miss+' ingrédient'+(miss>1?'s':'')+' introuvable'+(miss>1?'s':''),fix:fix});
      if(subMiss) out.push({lvl:'err',txt:'« '+nm+' » : '+subMiss+' sous-recette'+(subMiss>1?'s':'')+' supprimée'+(subMiss>1?'s':''),fix:fix});
      if(noP.length&&!np) out.push({lvl:'warn',txt:'« '+nm+' » : coût incomplet, '+noP.length+' ingrédient'+(noP.length>1?'s':'')+' sans prix ('+noP.slice(0,4).join(', ')+(noP.length>4?'…':'')+')',fix:''});
      try{ var f=ficheData(r,x.m,true); if(f.allergens&&f.allergens.unknown&&f.allergens.unknown.length) out.push({lvl:'warn',txt:'« '+nm+' » : allergènes non renseignés ('+f.allergens.unknown.slice(0,3).join(', ')+(f.allergens.unknown.length>3?'…':'')+')',fix:''});
        if(f.allergens&&(f.allergens.auto||[]).length&&bksShow(b,'alg')) AU[x.id]=f.allergens.auto;
        var rows=f.sections.reduce(function(s,z){ return s+z.rows.length; },0); if(rows>34) out.push({lvl:'info',txt:'« '+nm+' » : fiche longue, sur 2 pages',fix:fix}); }catch(e){}
      if(!auto[x.id]&&bkGone(x.id)&&!(b.frozen||b.sid)) out.push({lvl:'info',txt:'« '+nm+' » a été supprimée de ton carnet (elle reste dans le livre)',fix:''});
    });
    var ks=Object.keys(AU), ns={}; ks.forEach(function(k){ AU[k].forEach(function(n){ ns[n]=1; }); }); ns=Object.keys(ns); if(ns.length) out.push({lvl:'info',txt:'Allergènes déduits du nom de l’ingrédient, à vérifier : '+ns.slice(0,8).join(', ')+(ns.length>8?' et '+(ns.length-8)+' autre'+(ns.length>9?'s':''):''),fix:''});
    BK_AUTO={};
  }); }catch(e){ if(window.console) console.error(e); }
  var cnt={}; b.items.forEach(function(x){ cnt[bkGroupOf(b,x.id)]=1; if(x.day) cnt['d:'+x.day]=1; });
  bkChaps(b).forEach(function(c){ if(!cnt[c.id]) out.push({lvl:'warn',txt:'Chapitre « '+c.name+' » vide',fix:''}); });
  bkDays(b).forEach(function(d){ if(!cnt['d:'+d.id]) out.push({lvl:'info',txt:'Jour « '+d.name+' » sans recette',fix:''}); });
  (b.texts||[]).forEach(function(t){ if(!String(t.body||'').trim()) out.push({lvl:'warn',txt:'Page « '+(t.title||'Sans titre')+' » sans texte',fix:'bk2TxtEdit(\''+t.id+'\')'}); });
  return out;
}
function bk2CheckHTML(b){
  var L=bk2Check(b), n=L.filter(function(x){ return x.lvl!=='info'; }).length;
  return n?'<div class="bk2-chk warn">'+ic('info')+' '+n+' point'+(n>1?'s':'')+' à vérifier</div><button type="button" class="re-add" onclick="bk2CheckOpen(false)"><span>Voir la liste</span>'+ic('chev-right')+'</button>'
    :'<div class="bk2-chk ok">'+ic('check')+' Tout est prêt pour le PDF'+(L.length?' <small>('+L.length+' remarque'+(L.length>1?'s':'')+')</small>':'')+'</div>'+(L.length?'<button type="button" class="re-add" onclick="bk2CheckOpen(false)"><span>Voir les remarques</span>'+ic('chev-right')+'</button>':'');
}
var BK_CHK_OK=false;
function bk2CheckOpen(beforeBuild){
  var b=bkGet(), L=bk2Check(b);
  var m=document.getElementById('m-bkchk');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bkchk"><div class="modal" style="max-width:520px"><div class="m-grip"></div><div class="m-hdr"><h3>Avant de créer le livre</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkchk\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bkc-b"></div><div class="m-foot" id="bkc-f"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  var ico={err:'x',warn:'info',info:'info'};
  document.getElementById('bkc-b').innerHTML=L.length?L.map(function(x){ return '<div class="bk2-ci '+x.lvl+'">'+ic(ico[x.lvl])+'<span>'+esc(x.txt)+'</span>'+(x.fix?'<button type="button" class="btn btn-ghost btn-sm" onclick="closeMod(\'m-bkchk\');'+x.fix+'">Corriger</button>':'')+'</div>'; }).join(''):'<div class="bk2-chk ok">'+ic('check')+' Rien à signaler.</div>';
  document.getElementById('bkc-f').innerHTML=beforeBuild?'<button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bkchk\')">Corriger d’abord</button><button type="button" class="btn btn-gold" onclick="closeMod(\'m-bkchk\');BK_CHK_OK=true;bookBuild()">Créer quand même</button>':'<button type="button" class="btn btn-gold" onclick="closeMod(\'m-bkchk\')">Fermer</button>';
  openMod('m-bkchk');
}

// ── 9. recettes modifiées + édition figée ──
function bk2Sig(b,x){ var r=bkR(x.id); return r?bk2Hash(JSON.stringify([r.name,r.items,r.notes||'',r.notesHtml||'',r.pcs||0,x.m||1,x.ov||null])):''; }
function bk2Diff(b){
  if(!b.built||!b.built.sig) return null; var sig=b.built.sig, mod=[], add=[], gone=0, cur={};
  bkWith(b,function(){ b.items.forEach(function(x){ cur[x.id]=1; var r=bkR(x.id); if(!r) return; if(sig[x.id]==null) add.push(r.name); else if(sig[x.id]!==bk2Sig(b,x)) mod.push(r.name); }); });
  Object.keys(sig).forEach(function(id){ if(!cur[id]) gone++; });
  return (mod.length||add.length||gone)?{mod:mod,add:add,gone:gone}:null;
}
function bk2Mark(b){ var s={}; bkWith(b,function(){ b.items.forEach(function(x){ s[x.id]=bk2Sig(b,x); }); }); b.built={at:now(),sig:s}; }
function bk2Seen(){ var b=bkGet(); bk2Mark(b); bkSave(b); renderLivre(true); }
function bk2Banner(b){
  if(b.frozen) return '<div class="bk2-ban frz">'+ic('lock')+'<span><b>Édition figée'+(b.frozen.label?' « '+esc(b.frozen.label)+' »':'')+'</b><small>le '+fDate(String(b.frozen.at).slice(0,10))+' : les recettes et les prix ne changent plus.</small></span></div>';
  var d=null; try{ d=bk2Diff(b); }catch(e){} if(!d) return '';
  var parts=[]; if(d.mod.length) parts.push('modifiée'+(d.mod.length>1?'s':'')+' : '+d.mod.slice(0,4).join(', ')+(d.mod.length>4?'…':'')); if(d.add.length) parts.push('ajoutée'+(d.add.length>1?'s':'')+' : '+d.add.slice(0,3).join(', ')+(d.add.length>3?'…':'')); if(d.gone) parts.push(d.gone+' retirée'+(d.gone>1?'s':''));
  return '<div class="bk2-ban">'+ic('info')+'<span><b>Depuis ton dernier PDF ('+fDate(String(b.built.at).slice(0,10))+')</b><small>Recettes '+esc(parts.join(' · '))+'</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="bk2Seen()">C’est noté</button></div>';
}
function bk2EdHTML(b){
  if(b.frozen) return '<div class="re-hint">Figée le '+fDate(String(b.frozen.at).slice(0,10))+'. Les fiches gardent les recettes et les prix de ce jour-là.</div>'+
    '<button type="button" class="re-add" onclick="bk2NewEd()"><span>Nouvelle édition modifiable</span>'+ic('copy')+'</button><button type="button" class="re-add" onclick="bk2Unfreeze()"><span>Défiger</span>'+ic('unlock')+'</button>';
  return '<div class="re-hint">Fige le livre pour garder exactement cette version (recettes, quantités, prix), même si tu modifies tes recettes ensuite.</div><button type="button" class="re-add" onclick="bk2Freeze()"><span>Figer cette édition</span>'+ic('lock')+'</button>';
}
function bk2Freeze(){
  var b=bkGet(); if(!b.items.length){ toast('Ajoute d’abord des recettes au livre','err'); return; }
  var label=((b.title||'Livre').trim()+' '+new Date().getFullYear());
  b.frozen={at:now(),label:label,snap:bkSnapCollect(b)}; bkSave(b); renderLivre(true); toast('Édition figée : « '+label+' »','ok');
}
function bk2Unfreeze(){ var b=bkGet(); delete b.frozen; bkSave(b); renderLivre(true); toast('Le livre suit de nouveau tes recettes','info'); }
function bk2NewEd(){
  var b=bkGet(), c=JSON.parse(JSON.stringify(b)); delete c.frozen; delete c.built; delete c.sid; delete c.snap; delete c.editors; delete c.owner;
  c.id=uid(); c.title=(b.title||'Livre')+' (nouvelle édition)'; c.createdAt=c.updatedAt=now();
  var l=bkAll(); l.unshift(c); bkPutAll(l); bkOpen(c.id); toast('Nouvelle édition créée : elle suit tes recettes actuelles','ok');
}

// ── intégration dans l'éditeur du livre ──
(function(){
  var _rl=renderLivre;
  renderLivre=function(){
    var r=_rl.apply(this,arguments);
    try{
      var b=bkGet(), fm=document.getElementById('bk-fm'), wrap=document.getElementById('bk-wrap');
      if(wrap) wrap.classList.toggle('bk-frozen',!!b.frozen);
      if(b.id&&fm&&!document.getElementById('bk-chx')){
        var sec=fm.closest('details');
        var OP=BK2.op||(BK2.op={}), dflt={chx:true,txt:!!(b.texts&&b.texts.length),plan:bkDays(b).length>0,idx:!!(b.index&&(b.index.ing||b.index.alg))};
        function card(k,t,html){ var on=OP[k]!=null?OP[k]:dflt[k]; return '<details class="re-sec"'+(on?' open':'')+' ontoggle="BK2.op[\''+k+'\']=this.open"><summary>'+t+' '+ic('chev-down')+'</summary><div class="re-box" id="bk-'+k+'">'+html+'</div></details>'; }
        sec.insertAdjacentHTML('afterend',card('chx','Chapitres',bk2ChapHTML(b))+card('txt','Pages de texte',bk2TxtHTML(b))+card('plan','Planning de fabrication',bk2PlanHTML(b))+card('idx','Index',bk2IdxHTML(b)));
      }
      var pane=document.getElementById('bk-pane-items');
      if(b.id&&pane){ var old=pane.querySelector('.bk2-ban'); if(old) old.remove(); var ban=bk2Banner(b); if(ban) pane.insertAdjacentHTML('afterbegin',ban); }
    }catch(e){ if(window.console) console.error(e); }
    return r;
  };
  var _side=bkSide;
  bkSide=function(){
    var r=_side.apply(this,arguments);
    try{ var el=document.getElementById('bk-side'), b=bkGet(); if(el&&b.id&&b.items.length){
      el.insertAdjacentHTML('afterbegin','<details class="re-sec" open><summary>Contrôle avant PDF '+ic('chev-down')+'</summary><div class="be-acts" id="bk-chk">'+bk2CheckHTML(b)+'</div></details>');
      var OP=BK2.op||(BK2.op={});
      el.insertAdjacentHTML('beforeend','<details class="re-sec"'+(OP.ed||b.frozen?' open':'')+' ontoggle="BK2.op.ed=this.open"><summary>Édition '+ic('chev-down')+'</summary><div class="be-acts" id="bk-ed">'+bk2EdHTML(b)+'</div></details>');
    } }catch(e){ if(window.console) console.error(e); }
    return r;
  };
  // ligne d'une recette : chapitre / jour + bouton pour la ranger
  var _small=bkRowSmall; bkRowSmall=function(b,it,r){ var s=_small.apply(this,arguments); try{ return s+bk2Chips(b,it); }catch(e){ return s; } };
  var _list=bkListHTML; bkListHTML=function(b){
    var h=_list.apply(this,arguments);
    return h.replace(/<button type="button" class="bk-x bk-chev" aria-label="([^"]*)" title="Ingrédients" onclick="bkInl\('([^']+)'\)">/g,function(m0,lab,id){
      return '<button type="button" class="bk-x bk-place" aria-label="Chapitre et jour" title="Chapitre et jour de fabrication" onclick="bkPlace(\''+id+'\')">'+ic('folder')+'</button>'+m0;
    });
  };
  // PDF : contrôle avant, puis on note les recettes telles qu'imprimées
  var _bb=window.bookBuild;
  window.bookBuild=function(){
    var b=bkGet();
    if(b.id&&b.items.length&&!BK_CHK_OK){ var L=bk2Check(b).filter(function(x){ return x.lvl==='err'||x.lvl==='warn'; }); if(L.length){ bk2CheckOpen(true); return; } }
    BK_CHK_OK=false;
    var r=_bb.apply(this,arguments);
    try{ if(b.id&&b.items.length&&!b.frozen){ bk2Mark(b); bkSave(b); setTimeout(function(){ if(CUR==='livre'&&BK.cur===b.id) renderLivre(true); },600); } }catch(e){}
    return r;
  };
  // édition figée : on ne modifie plus le contenu
  ['bkToggle','bkMult','bkEdit','bkStartPick','bkClear','bkInl','bkiAdd','bkiDel','bkiQty','bkAddOpen'].forEach(function(n){
    var f=window[n]; if(typeof f!=='function') return;
    window[n]=function(){ var b=bkGet(); if(b.frozen){ toast('Édition figée : défige-la ou crée une nouvelle édition pour la modifier','err'); return; } return f.apply(this,arguments); };
  });
  // organiser les pages : noms des nouvelles pages, mémoire des pages connues
  if(typeof boLabel==='function'){ var _lab=boLabel; boLabel=function(e){
    var b=bkGet();
    if(e.k==='chap'){ var c=bkChaps(b).find(function(x){ return x.id===e.id; }); return 'Intercalaire · '+(c?c.name:'?'); }
    if(e.k==='text'){ var t=(b.texts||[]).find(function(x){ return x.id===e.id; }); return 'Texte · '+(t?t.title:'?'); }
    if(e.k==='plan') return 'Planning'; if(e.k==='index') return 'Index';
    return _lab.apply(this,arguments);
  }; }
})();

// ── aperçu : mêmes pages que le PDF (intercalaires, textes, planning) ──
(function(){
  var _p=bkPrev;
  bkPrev=function(){
    var el=document.getElementById('bk-pane-prev'), b=bkGet();
    if(!el||!b.items.length||!(bkChaps(b).length||(b.texts||[]).length||(b.plan&&bkDays(b).length)||(b.index&&(b.index.ing||b.index.alg)))) return _p.apply(this,arguments);
    var w=window.FICHE_NOPRICE, html='';
    try{ window.FICHE_NOPRICE=bkFm(b)==='atelier'; html=bkWith(b,function(){
      var all=bkExpand(b,bkSorted(b)), byId={}; all.forEach(function(x){ byId[x.id]=x; });
      var lay=bkLayout(b,all), toc='', last=null, pages='', nf=0, max=24;
      lay.forEach(function(e){
        if(e.k==='chap'){ var c=bkChaps(b).find(function(x){ return x.id===e.id; }); if(!c) return; toc+='<div class="bkv-c">'+esc(c.name)+'</div>'; last=c.name; pages+='<div class="bkv-p bkv-chap"><small>PARTIE '+(bkChaps(b).indexOf(c)+1)+'</small><h1>'+esc(c.name)+'</h1></div>'; return; }
        if(e.k==='text'){ var t=(b.texts||[]).find(function(x){ return x.id===e.id; }); if(!t) return; toc+='<div class="bkv-l"><span><i>'+esc(t.title)+'</i></span><i></i></div>'; pages+='<div class="bkv-p bkv-text"><h2>'+esc(t.title)+'</h2>'+String(t.body||'').split(/\n{2,}/).map(function(p){ return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'; }).join('')+'</div>'; return; }
        if(e.k==='plan'){ toc+='<div class="bkv-l"><span><i>Planning de fabrication</i></span><i></i></div>'; pages+='<div class="bkv-p bkv-text"><h2>Planning de fabrication</h2>'+bkDays(b).map(function(d){ var its=bk2DayItems(b,d.id,all.map(function(x){ return x.id; })); return its.length?'<h3>'+esc(d.name)+'</h3><ol>'+its.map(function(x){ var r=bkR(x.id); return '<li>'+esc(r?r.name:'?')+(x.m&&x.m!==1?' × '+fQ(x.m):'')+'</li>'; }).join('')+'</ol>':''; }).join('')+'</div>'; return; }
        if(e.k==='index'){ toc+='<div class="bkv-l"><span><i>Index</i></span><i></i></div>'; var ix=(bk2Ext(b,lay,all).index||{lines:[]}).lines;
          pages+='<div class="bkv-p bkv-text bkv-idx"><h2>Index</h2>'+bk2IdxGroups(ix).map(function(g){ return '<h3>'+esc(g.h)+'</h3><table class="bkv-ixt"><thead><tr><th>'+esc(g.col)+'</th><th>Recettes</th></tr></thead><tbody>'+g.rows.map(function(r){ return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1]||'—')+'</td></tr>'; }).join('')+'</tbody></table>'; }).join('')+'</div>'; return; }
        if(e.k!=='rec') return; var r=bkR(e.id), it=byId[e.id]; if(!r||!it) return;
        var c2=bkCatOf(r); if(c2!==last){ toc+='<div class="bkv-c">'+esc(c2)+'</div>'; last=c2; }
        toc+='<div class="bkv-l"><span>'+esc(r.name)+'</span><i></i></div>';
        if(nf<max){ pages+='<div class="bkv-p">'+ficheHTML(ficheData(r,it.m,true))+'</div>'; } nf++;
      });
      BK_AUTO={};
      return bkCovPrev(b,lay.filter(function(e){ return e.k==='rec'; }).length)+'<div class="bkv-p bkv-toc"><h2>Sommaire</h2>'+toc+'</div>'+pages+(nf>max?'<div class="re-empty-t">… et '+(nf-max)+' autres fiches dans le PDF.</div>':'');
    }); }catch(e){ if(window.console) console.error(e); html='<div class="re-empty-t">Aperçu indisponible.</div>'; }
    finally { window.FICHE_NOPRICE=w; }
    var fm=bkFm(b); el.innerHTML='<div class="bkv'+(fm==='atelier'?' bkv-np':'')+(fm==='duo'?' bkv-duo':'')+'">'+html+'</div>';
  };
})();
