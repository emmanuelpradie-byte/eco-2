// ══ BONS TYPES ════════════════════════════════════════════════════════
// Un modèle de bon (« Semaine normale », « Stage traiteur ») réutilisable en
// un geste : mêmes ingrédients et quantités, prix du jour, date du jour.
function btFind(id){ return btAll().find(function(t){ return t.id===id; }); }
function btMeta(t){ var n=(t.items||[]).length, r=(t.recipesUsed||[]).length; return n+' article'+(n>1?'s':'')+(r?' · '+r+' recette'+(r>1?'s':''):''); }
function btAsk(title,val,cb){ askText(title,'Ex : Semaine normale',function(v){ v=(v||'').trim(); if(v) cb(v); }); var i=document.getElementById('ask-input'); if(i){ i.value=val||''; setTimeout(function(){ try{ i.focus(); i.select(); }catch(e){} },80); } }
function btFrom(bon){
  if(!bon||!(bon.items||[]).length){ toast('Ajoute au moins un article au bon','err'); return; }
  var sug=String(bon.name||'').replace(/^Copie — /,'').replace(/( — |\s)?(du )?\d{1,2}\/\d{1,2}\/\d{2,4}$/,'').trim(); if(/^bon( du)?$/i.test(sug)) sug='';
  var src=JSON.parse(JSON.stringify(bon));
  btAsk('Nom du bon type',sug,function(name){
    var l=btAll(), k=l.findIndex(function(t){ return normTxt(t.name)===normTxt(name); }), prev=k>=0?JSON.stringify(l[k]):null;
    var t={id:k>=0?l[k].id:uid(),name:name,notes:src.notes||'',groupBy:src.groupBy||'cat',recipesUsed:(src.recipesUsed||[]).slice(),
      items:src.items.map(function(i){ return {ingId:i.ingId,qty:i.qty,uses:i.uses||[]}; }),createdAt:k>=0?l[k].createdAt:now(),updatedAt:now()};
    if(k>=0) l[k]=t; else l.push(t); btPut(l); btPaint();
    if(prev) toastUndoIc('Bon type « '+name+' » mis à jour',function(){ var a=btAll(), j=a.findIndex(function(x){ return x.id===t.id; }); if(j>=0){ a[j]=JSON.parse(prev); btPut(a); btPaint(); } },'check');
    else toast('Bon type « '+name+' » enregistré','ok');
  });
}
function btFromEditor(){ if(!curBon) return; btFrom(Object.assign({},curBon,{name:document.getElementById('e-name').value.trim()||curBon.name,notes:document.getElementById('e-notes').value.trim()})); }
function btFromOrder(id){ closeMod('m-bt'); btFrom(orders.find(function(o){ return o.id===id; })); }
function btUse(id){
  var t=btFind(id); if(!t) return; closeMod('m-bt');
  var lost=0, b=mkOrder(); b.name=t.name+' — '+fDate(today()); b.notes=t.notes||''; b.groupBy=t.groupBy||'cat'; b.recipesUsed=(t.recipesUsed||[]).slice();
  (t.items||[]).forEach(function(i){ var g=ingredients.find(function(x){ return x.id===i.ingId; }); if(!g){ lost++; return; } b.items.push({id:uid(),ingId:i.ingId,qty:i.qty,cost:rnd(i.qty*(g.price||0)),uses:JSON.parse(JSON.stringify(i.uses||[]))}); });
  b.history=[{ts:now(),desc:'Créé depuis le bon type « '+t.name+' »'}];
  curBon=b; curBonNew=true; curImg=null; renderEd(); goPage('edit');
  if(typeof syncBonGroupUI==='function') syncBonGroupUI();
  toast(lost?lost+' ingrédient'+(lost>1?'s':'')+' du modèle n’existe'+(lost>1?'nt':'')+' plus dans le catalogue':'Bon prêt : vérifie les quantités puis enregistre',lost?'info':'ok');
}
function btRename(id){ var t=btFind(id); if(!t) return; closeMod('m-bt'); btAsk('Renommer le bon type',t.name,function(n){ var l=btAll(), x=l.find(function(y){ return y.id===id; }); if(x){ x.name=n; x.updatedAt=now(); btPut(l); btPaint(); } }); }
function btDel(id){
  var l=btAll(), k=l.findIndex(function(t){ return t.id===id; }); if(k<0) return; closeMod('m-bt'); var t=l[k];
  l.splice(k,1); btPut(l); btPaint();
  toastUndo('Bon type « '+t.name+' » supprimé',function(){ var a=btAll(); if(!a.some(function(x){ return x.id===id; })) a.splice(Math.min(k,a.length),0,t); btPut(a); btPaint(); });
}
// ── fenêtre (choix, menu, création depuis un bon) ──
function btSheet(title,html){
  var m=document.getElementById('m-bt');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bt"><div class="modal" style="max-width:440px"><div class="m-grip"></div><div class="m-hdr"><h3 id="bt-t"></h3><button type="button" class="m-x" onclick="closeMod(\'m-bt\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bt-b"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); m.addEventListener('click',function(e){ if(e.target===m) closeMod('m-bt'); }); }
  document.getElementById('bt-t').textContent=title; document.getElementById('bt-b').innerHTML=html; m.classList.add('show');
}
function btOpt(icon,t,s,on){ return '<button type="button" class="bks-o" onclick="'+on+'">'+ic(icon)+'<span><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span></button>'; }
function btSorted(){ return btAll().slice().sort(function(a,b){ return a.name.localeCompare(b.name,'fr'); }); }
function btChoose(){ btSheet('Nouveau bon',btOpt('plus','Bon vide','Partir de zéro','closeMod(\'m-bt\');openNewBon(true)')+'<div class="gs-h">Bons types</div>'+btSorted().map(function(t){ return btOpt('bon',t.name,btMeta(t),'btUse(\''+t.id+'\')'); }).join('')); }
function btMenu(id){ var t=btFind(id); if(!t) return; btSheet(t.name,btOpt('plus','Créer un bon',btMeta(t)+', à la date du jour','btUse(\''+id+'\')')+btOpt('edit','Renommer','Changer le nom du modèle','btRename(\''+id+'\')')+btOpt('trash','Supprimer','Tes bons déjà créés ne changent pas','btDel(\''+id+'\')')+'<div class="bp-n">Pour changer le contenu : crée un bon depuis ce modèle, modifie-le, puis « Garder comme bon type » avec le même nom.</div>'); }
function btCreate(){
  var l=orders.filter(function(o){ return (o.items||[]).length; }).slice().sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); }).slice(0,12);
  btSheet('Créer un bon type',l.length?'<div class="bp-n" style="margin:0 0 10px">Choisis le bon à garder comme modèle :</div>'+l.map(function(o){ return btOpt('bon',o.name,btMeta(o),'btFromOrder(\''+o.id+'\')'); }).join(''):'<div class="hc-empty">Fais d’abord un bon : tu pourras ensuite le garder comme modèle.</div>');
}
function btPaint(){
  var box=document.getElementById('bons-list'); if(!box) return; var el=document.getElementById('bt-strip');
  if(!el){ el=document.createElement('div'); el.id='bt-strip'; el.className='bt-strip'; var s=document.getElementById('bon-srch').closest('.srch')||box; s.parentNode.insertBefore(el,s); }
  var l=btSorted(); el.style.display=l.length||orders.length?'':'none';
  el.innerHTML='<div class="td-h">Bons types</div><div class="bt-row">'+l.map(function(t){
    return '<div class="bt-c"><button type="button" class="bt-u" onclick="btUse(\''+t.id+'\')"><b>'+esc(t.name)+'</b><small>'+btMeta(t)+'</small></button><button type="button" class="bt-m" onclick="btMenu(\''+t.id+'\')" aria-label="Options de « '+esc(t.name)+' »" title="Options">⋯</button></div>'; }).join('')+
    '<button type="button" class="bt-new" onclick="btCreate()">'+ic('plus')+' '+(l.length?'Ajouter':'Garder un bon comme modèle')+'</button></div>';
}
(function(){
  var _n=openNewBon; openNewBon=function(blank){ if(blank!==true&&btAll().length){ btChoose(); return; } return _n.call(this); };
  var _r=renderBons; renderBons=function(){ var r=_r.apply(this,arguments); try{ btPaint(); }catch(e){ console.warn(e); } return r; };
})();
