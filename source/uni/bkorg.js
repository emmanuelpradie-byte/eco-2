// ══ LIVRE : ORGANISER LES PAGES (comme PDFCraft) ═══════════════
// Avant de créer le livre : chaque élément (couverture, sommaire, fiche,
// page blanche, page d'un autre PDF) est une vignette qu'on déplace, fait
// pivoter, supprime ; « + » entre deux vignettes insère une page blanche ou
// les pages d'un PDF. Le plan est gardé dans le livre (b.layout) : le PDF du
// livre le suit, et le sommaire renvoie aux bons numéros de page.
var BO=null;   // {b, lay:[...], th:{}, sel:{}, hist:[], zoom, k}
function bkExtImages(b){
  var ext=(b.layout||[]).filter(function(e){ return e.k==='ext'&&e.att; }); if(!ext.length) return Promise.resolve({});
  var out={}, docs={};
  return poLibs().then(function(){
    var chain=Promise.resolve();
    ext.forEach(function(e){ chain=chain.then(function(){
      var key=e.att.id+':'+e.p; if(out[key]) return;
      return (docs[e.att.id]||(docs[e.att.id]=attGet(e.att.id).then(function(d){ return pdfjsLib.getDocument({data:poB64ToBytes(d),disableAutoFetch:true,disableStream:true}).promise; })))
        .then(function(doc){ return doc.getPage(e.p+1); }).then(function(pg){
          var vp=pg.getViewport({scale:2}), c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
          var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
          return pg.render({canvasContext:cx,viewport:vp}).promise.then(function(){ out[key]={src:c.toDataURL('image/jpeg',0.88),w:c.width,h:c.height}; });
        }).catch(function(err){ if(window.console) console.warn(err); });
    }); });
    return chain.then(function(){ return out; });
  });
}
// les PDF insérés dans un livre ne sont pas effacés par le ménage des documents
(function(){
  var _r=window.attReferenced;
  window.attReferenced=function(){ var s=_r.apply(this,arguments); try{ bkAll().forEach(function(b){ (b.layout||[]).forEach(function(e){ if(e.k==='ext'&&e.att) s[e.att.id]=1; }); }); }catch(x){} return s; };
})();
function boLabel(e){
  if(e.k==='cover') return 'Couverture'; if(e.k==='toc') return 'Sommaire'; if(e.k==='blank') return 'Page blanche';
  if(e.k==='ext') return (e.att.name||'PDF')+' · p. '+(e.p+1);
  var r=bkR(e.id); return r?r.name:'?';
}
function bkOrgOpen(){
  var b=bkGet(); if(!b.items.length){ toast('Ajoute d’abord des recettes au livre','err'); return; }
  toast('Préparation des pages du livre…','info');
  withJsPDF(function(){
    poLibs().then(function(){ return bkExtImages(b); }).then(function(ext){
      var res=bkWith(b,function(){ var items=bkExpand(b,bkSorted(b)); var r=bkPdf(b,items,{ret:true,ext:ext}); BK_AUTO_SNAP=Object.assign({},BK_AUTO); return r; });
      return Promise.resolve(res);
    }).then(function(res){
      BO={b:bkGet(),lay:res.layout.map(function(e,i){ return Object.assign({key:'e'+i},e); }),th:{},n:{},sel:{},hist:[],zoom:Number(LS.getItem('v4_pozoom'))||150,k:res.layout.length,auto:BK_AUTO_SNAP||{}};
      boModal(); boRender(); try{ document.getElementById('toast').classList.remove('show'); }catch(x){}
      return pdfjsLib.getDocument({data:res.bytes,disableAutoFetch:true,disableStream:true}).promise.then(function(doc){
        var chain=Promise.resolve();
        res.ranges.forEach(function(rg){ var e=BO.lay[rg.e]; if(!e) return; BO.n[e.key]=rg.to-rg.from+1;
          chain=chain.then(function(){ return boRenderPage(doc,rg.from).then(function(src){ if(BO&&src){ BO.th[e.key]=src; boPaint(); } }); }); });
        return chain.then(function(){ boRender(); });
      });
    }).catch(function(e){ if(window.console) console.error(e); toast('Impossible de préparer les pages : '+((e&&e.message)||''),'err'); });
  });
}
var BK_AUTO_SNAP=null;
function boRenderPage(doc,n){
  return doc.getPage(n).then(function(pg){ var v0=pg.getViewport({scale:1}), sc=300/Math.max(v0.width,v0.height), vp=pg.getViewport({scale:sc}), c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
    var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height); return pg.render({canvasContext:cx,viewport:vp}).promise.then(function(){ return c.toDataURL('image/jpeg',0.8); }); });
}
function boModal(){
  var m=document.getElementById('m-bkorg');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-bkorg"><div class="modal po-modal"><div class="m-hdr"><h3 id="bo-title">Organiser les pages du livre</h3><button class="m-x" onclick="boClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
      '<div class="po-wrap"><aside class="po-side" id="bo-side"></aside><div class="po-main"><div class="po-bar" id="bo-bar"></div><div class="po-grid" id="bo-grid" tabindex="-1"></div></div></div>'+
      '<div class="m-foot" id="bo-foot"></div><input type="file" id="bo-file" accept="application/pdf,.pdf" style="display:none"></div></div>';
    m=d.firstChild; document.body.appendChild(m);
    document.addEventListener('keydown',function(e){
      if(!BO||!m.classList.contains('show')) return;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){ e.preventDefault(); boUndo(); }
      else if((e.key==='Delete'||e.key==='Backspace')&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName)&&boSelIdx().length){ e.preventDefault(); boDelete(); }
    });
  }
  document.getElementById('bo-title').textContent='Organiser les pages — '+((BO.b.title||'').trim()||'Livre de recettes');
  openMod('m-bkorg');
}
function boClose(){ if(BO&&BO.hist.length&&!confirm('Fermer sans enregistrer l’ordre des pages ?')) return; closeMod('m-bkorg'); BO=null; }
function boSelIdx(){ var o=[]; BO.lay.forEach(function(e,i){ if(BO.sel[e.key]) o.push(i); }); return o; }
function boSnap(){ BO.hist.push(JSON.stringify({lay:BO.lay,sel:BO.sel})); if(BO.hist.length>60) BO.hist.shift(); }
function boUndo(){ if(!BO||!BO.hist.length) return; var s=JSON.parse(BO.hist.pop()); BO.lay=s.lay; BO.sel=s.sel; boRender(); }
function boSide(){
  var n=boSelIdx().length, dis=n?'':' disabled';
  function act(fn,icn,l,needSel){ return '<button type="button" class="po-act" onclick="'+fn+'"'+(needSel?dis:'')+'>'+ic(icn)+'<span>'+l+'</span></button>'; }
  return '<div class="po-h">Sélection</div><div class="po-selb"><button type="button" class="lnk" onclick="boSelAll(true)">Tout</button> · <button type="button" class="lnk" onclick="boSelAll(false)">Aucune</button> · <span>'+n+' / '+BO.lay.length+'</span></div>'+
    '<div class="po-h">Options de page</div><div class="po-icons">'+
      '<button type="button" title="Pivoter à gauche" aria-label="Pivoter à gauche" onclick="boRotate(-90)"'+dis+'>'+ic('undo')+'</button>'+
      '<button type="button" title="Pivoter à droite" aria-label="Pivoter à droite" onclick="boRotate(90)"'+dis+'>'+ic('redo')+'</button>'+
      '<button type="button" title="Retirer du livre" aria-label="Retirer les pages sélectionnées" onclick="boDelete()"'+dis+'>'+ic('trash')+'</button></div>'+
    act('boInsertPdf()','upload','Insérer un PDF',false)+act('boInsertBlank()','plus-circle','Insérer une page blanche',false)+
    act('boMove(-1)','chev-left','Avancer',true)+act('boMove(1)','chev-right','Reculer',true)+
    act('boSortCat()','folder','Remettre par catégorie',false)+
    act('boUndo()','undo','Annuler',false).replace('<button','<button '+(BO.hist.length?'':'disabled '))+
    '<div class="po-tip">Glisse une vignette pour la déplacer. Le sommaire et les numéros de page suivent l’ordre choisi.</div>';
}
function boRender(){
  if(!BO) return;
  document.getElementById('bo-side').innerHTML=boSide();
  var nPages=BO.lay.reduce(function(s,e){ return s+(BO.n[e.key]||1); },0);
  document.getElementById('bo-bar').innerHTML='<span>'+BO.lay.length+' élément'+(BO.lay.length>1?'s':'')+' · ≈ '+nPages+' page'+(nPages>1?'s':'')+'</span>'+
    '<label class="po-zoom">'+ic('grid')+'<input type="range" min="90" max="260" step="10" value="'+BO.zoom+'" oninput="boZoom(this.value)" aria-label="Taille des vignettes"></label>';
  var g=document.getElementById('bo-grid'), st=g.scrollTop; g.style.setProperty('--po-w',BO.zoom+'px');
  var L=BO.lay.length;
  g.innerHTML=BO.lay.map(function(e,i){
    var on=!!BO.sel[e.key], n=BO.n[e.key]||1, lab=boLabel(e);
    return '<div class="po-gap" ondragover="boDragOver(event)" ondrop="boDrop(event,'+i+')"><button type="button" class="po-plus" title="Insérer ici" aria-label="Insérer avant « '+esc(lab)+' »" onclick="boInsMenu('+i+')">'+ic('plus')+'</button></div>'+
      '<div class="po-pg'+(on?' on':'')+'" data-k="'+e.key+'" draggable="true" ondragstart="boDragStart(event,'+i+')" ondragend="boDragEnd()" ondragover="boDragOver(event)" ondrop="boDrop(event,'+i+')">'+
        '<label class="po-ck"><input type="checkbox"'+(on?' checked':'')+' onchange="boToggle(\''+e.key+'\',this.checked)" aria-label="Sélectionner « '+esc(lab)+' »"></label>'+
        (n>1?'<span class="bo-np">'+n+' pages</span>':'')+
        '<div class="po-th" onclick="boToggle(\''+e.key+'\')"><div class="po-img" style="transform:rotate('+(e.rot||0)+'deg)" id="bo-i-'+e.key+'">'+(e.k==='blank'?'<span class="po-blank">Page blanche</span>':'')+'</div></div>'+
        '<div class="po-n bo-l" title="'+esc(lab)+'">'+esc(lab)+(BO.auto[e.id]&&e.k==='rec'?' <small>(sous-recette)</small>':'')+'</div>'+
        '<div class="po-pa"><button type="button" onclick="boRotOne('+i+',-90)" aria-label="Pivoter « '+esc(lab)+' » à gauche">'+ic('undo')+'</button><button type="button" onclick="boRotOne('+i+',90)" aria-label="Pivoter « '+esc(lab)+' » à droite">'+ic('redo')+'</button>'+
        '<button type="button" onclick="boMoveOne('+i+',-1)" aria-label="Avancer « '+esc(lab)+' »"'+(i?'':' disabled')+'>'+ic('chev-left')+'</button><button type="button" onclick="boMoveOne('+i+',1)" aria-label="Reculer « '+esc(lab)+' »"'+(i<L-1?'':' disabled')+'>'+ic('chev-right')+'</button>'+
        '<button type="button" onclick="boDelOne('+i+')" aria-label="Retirer « '+esc(lab)+' »">'+ic('trash')+'</button></div></div>';
  }).join('')+'<div class="po-gap" ondragover="boDragOver(event)" ondrop="boDrop(event,'+L+')"><button type="button" class="po-plus" title="Ajouter à la fin" aria-label="Ajouter une page à la fin" onclick="boInsMenu('+L+')">'+ic('plus')+'</button></div>';
  g.scrollTop=st;
  document.getElementById('bo-foot').innerHTML='<button class="btn btn-ghost" onclick="boClose()">Annuler</button>'+
    '<button class="btn btn-ghost" onclick="boSave(false)">'+ic('check')+' Enregistrer l’ordre</button>'+
    '<button class="btn btn-gold" onclick="boSave(true)">'+ic('pdf')+' Créer le livre</button>';
  boPaint();
}
function boPaint(){ if(!BO) return; BO.lay.forEach(function(e){ var el=document.getElementById('bo-i-'+e.key); if(el&&BO.th[e.key]&&!el.querySelector('img')) el.innerHTML='<img src="'+BO.th[e.key]+'" alt="">'; }); }
function boZoom(v){ BO.zoom=+v; try{ LS.setItem('v4_pozoom',String(v)); }catch(e){} document.getElementById('bo-grid').style.setProperty('--po-w',v+'px'); }
function boToggle(k,on){ if(on===undefined) on=!BO.sel[k]; if(on) BO.sel[k]=1; else delete BO.sel[k]; boRender(); }
function boSelAll(on){ BO.sel={}; if(on) BO.lay.forEach(function(e){ BO.sel[e.key]=1; }); boRender(); }
function boRotate(d){ boSnap(); boSelIdx().forEach(function(i){ var e=BO.lay[i]; e.rot=(((e.rot||0)+d)%360+360)%360; }); boRender(); }
function boRotOne(i,d){ boSnap(); var e=BO.lay[i]; e.rot=(((e.rot||0)+d)%360+360)%360; boRender(); }
function boDelete(){ var ix=boSelIdx(); if(!ix.length) return; boSnap(); BO.lay=BO.lay.filter(function(e){ return !BO.sel[e.key]; }); BO.sel={}; boRender(); toast(ix.length+' élément'+(ix.length>1?'s':'')+' retiré'+(ix.length>1?'s':'')+' · Ctrl+Z pour annuler','info'); }
function boDelOne(i){ boSnap(); var e=BO.lay.splice(i,1)[0]; delete BO.sel[e.key]; boRender(); }
function boMove(d){
  var ix=boSelIdx(); if(!ix.length) return; boSnap();
  var picked=ix.map(function(i){ return BO.lay[i]; }), rest=BO.lay.filter(function(e){ return !BO.sel[e.key]; });
  var at=Math.max(0,Math.min(rest.length,(d<0?ix[0]-1:ix[0]+1))); rest.splice.apply(rest,[at,0].concat(picked)); BO.lay=rest; boRender();
}
function boMoveOne(i,d){ var j=i+d; if(j<0||j>=BO.lay.length) return; boSnap(); var t=BO.lay[i]; BO.lay[i]=BO.lay[j]; BO.lay[j]=t; boRender(); }
var BO_DRAG=null;
function boDragStart(e,i){ BO_DRAG=BO.sel[BO.lay[i].key]?boSelIdx():[i]; try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain','p'); }catch(x){} }
function boDragEnd(){ BO_DRAG=null; document.querySelectorAll('#bo-grid .po-drop').forEach(function(x){ x.classList.remove('po-drop'); }); }
function boDragOver(e){ if(!BO_DRAG) return; e.preventDefault(); document.querySelectorAll('#bo-grid .po-drop').forEach(function(x){ x.classList.remove('po-drop'); }); if(e.currentTarget) e.currentTarget.classList.add('po-drop'); }
function boDrop(e,i){
  if(!BO_DRAG) return; e.preventDefault(); var ix=BO_DRAG; BO_DRAG=null; boSnap();
  var picked=ix.map(function(j){ return BO.lay[j]; }), before=BO.lay.slice(0,i).filter(function(x){ return picked.indexOf(x)<0; }).length;
  var rest=BO.lay.filter(function(x){ return picked.indexOf(x)<0; }); rest.splice.apply(rest,[before,0].concat(picked)); BO.lay=rest; boRender();
}
function boInsMenu(at){
  var old=document.getElementById('po-menu'); if(old) old.remove();
  var gaps=document.querySelectorAll('#bo-grid .po-gap'); if(!gaps[at]) return;
  gaps[at].insertAdjacentHTML('beforeend','<div class="po-menu" id="po-menu"><button type="button" onclick="boInsertBlank('+at+')">'+ic('plus-circle')+' Page blanche</button><button type="button" onclick="boInsertPdf('+at+')">'+ic('upload')+' Pages d’un PDF</button></div>');
  setTimeout(function(){ document.addEventListener('click',function h(ev){ var m=document.getElementById('po-menu'); if(m&&!m.contains(ev.target)) m.remove(); document.removeEventListener('click',h); }); },0);
}
function boInsAt(){ var ix=boSelIdx(); return ix.length?ix[ix.length-1]+1:BO.lay.length; }
function boInsertBlank(at){ if(at===undefined) at=boInsAt(); boSnap(); BO.lay.splice(at,0,{k:'blank',key:'e'+(++BO.k),rot:0}); boRender(); }
function boInsertPdf(at){
  if(at===undefined) at=boInsAt();
  var f=document.getElementById('bo-file'); f.value='';
  f.onchange=function(){
    var file=f.files&&f.files[0]; if(!file) return;
    if(!/pdf$/i.test(file.type||'')&&!/\.pdf$/i.test(file.name)){ toast('Choisis un fichier PDF','err'); return; }
    if(file.size>ATT_MAX){ toast(file.name+' : trop gros (15 Mo maximum)','err'); return; }
    var data;
    attReadFile(file).then(function(d){ data=d; return poLibs(); }).then(function(){ return pdfjsLib.getDocument({data:poB64ToBytes(data),disableAutoFetch:true,disableStream:true}).promise; }).then(function(doc){
      var id='bk'+uid()+uid(); attPut(id,data);
      var meta={id:id,name:file.name,mime:'application/pdf',size:file.size}, add=[];
      for(var i=0;i<doc.numPages;i++) add.push({k:'ext',att:meta,p:i,key:'e'+(++BO.k),rot:0});
      boSnap(); BO.lay.splice.apply(BO.lay,[at,0].concat(add)); boRender();
      var chain=Promise.resolve();
      add.forEach(function(e){ chain=chain.then(function(){ return boRenderPage(doc,e.p+1).then(function(src){ if(BO){ BO.th[e.key]=src; BO.n[e.key]=1; boPaint(); } }); }); });
      toast(add.length+' page'+(add.length>1?'s':'')+' de « '+file.name+' » insérée'+(add.length>1?'s':''),'ok');
    }).catch(function(e){ toast('PDF illisible : '+((e&&e.message)||''),'err'); });
  };
  f.click();
}
function boSortCat(){
  boSnap();
  var recs=BO.lay.filter(function(e){ return e.k==='rec'; }), sorted=bkSortList(recs.map(function(e){ return {id:e.id,e:e}; })).map(function(x){ return x.e; });
  var i=0; BO.lay=BO.lay.map(function(e){ return e.k==='rec'?sorted[i++]:e; }); boRender();
}
// enregistre le plan dans le livre ; fiches retirées = recettes retirées du livre
function boSave(build){
  var b=bkGet(), keep={};
  BO.lay.forEach(function(e){ if(e.k==='rec') keep[e.id]=1; });
  var hideAuto={}; Object.keys(BO.auto).forEach(function(id){ if(!keep[id]) hideAuto[id]=1; });
  var gone=b.items.filter(function(x){ return !keep[x.id]; });
  b.items=b.items.filter(function(x){ return keep[x.id]; });
  b.layout=BO.lay.map(function(e){ var o={k:e.k}; if(e.id) o.id=e.id; if(e.att) o.att={id:e.att.id,name:e.att.name}; if(e.k==='ext') o.p=e.p; if(e.rot) o.rot=e.rot; return o; });
  b.hideAuto=hideAuto;
  bkSave(b); BO.hist=[]; closeMod('m-bkorg'); BO=null;
  try{ renderLivre(true); }catch(e){}
  toast('Ordre des pages enregistré'+(gone.length?' · '+gone.length+' recette'+(gone.length>1?'s':'')+' retirée'+(gone.length>1?'s':'')+' du livre':''),'ok');
  if(build) bookBuild();
}
