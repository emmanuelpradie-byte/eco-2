// ══ ORGANISER LES PAGES D'UN PDF (comme PDFCraft) ══════════════
// Ouvert depuis le lecteur de documents (« Organiser les pages »).
// Vignettes de chaque page ; sélection (cases ou « 1,3-5 ») ; pivoter,
// supprimer, dupliquer, déplacer (glisser ou flèches) ; insérer une page
// blanche ou les pages d'un autre PDF ; remplacer des pages ; extraire,
// fractionner, numéroter ; annuler (Ctrl+Z). Le PDF est refait avec pdf-lib
// dans le navigateur : rien ne part ailleurs. « Enregistrer » remplace le
// document là où il est utilisé dans l'appli (recettes, Partage) ; sinon on
// le télécharge.
var CDN_PDFLIB='https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
var PO=null;           // {a, name, src:[{bytes,doc}], pages:[{s,p,rot,blank,w,h,k}], sel:{}, hist:[], zoom, editable}
var ATT_CUR=null;      // document ouvert dans le lecteur
function poLibs(){
  return loadScript(CDN_PDF).then(function(){ try{ pdfjsLib.GlobalWorkerOptions.workerSrc=CDN_PDFW; }catch(e){} return loadScript(CDN_PDFLIB); })
    .then(function(){ if(typeof PDFLib==='undefined'||typeof pdfjsLib==='undefined') throw new Error('Outils PDF non chargés — vérifie ta connexion'); });
}
function poB64ToBytes(d){ var b=atob(String(d).split(',')[1]||''), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; }
function poBytesToB64(u){ var s='', C=0x8000; for(var i=0;i<u.length;i+=C) s+=String.fromCharCode.apply(null,u.subarray(i,i+C)); return 'data:application/pdf;base64,'+btoa(s); }
// où ce document est-il utilisé dans MES données ? (pour pouvoir l'enregistrer)
function poUses(id){
  var r=recipes.filter(function(x){ return (x.attachments||[]).some(function(a){ return a.id===id; }); });
  var d=[]; try{ d=shDocs().filter(function(x){ return x.att&&x.att.id===id; }); }catch(e){}
  var ed=typeof REC_ED!=='undefined'&&REC_ED&&(REC_ED.att||[]).some(function(a){ return a.id===id; });
  return {recs:r,docs:d,ed:!!ed,n:r.length+d.length+(ed?1:0)};
}
function poOpenCur(){ if(!ATT_CUR) return; var c=ATT_CUR; attClose(); poOpen(c.a,c.get); }
function poOpen(a,get){
  PO=null; PO_SRC=[];
  toast('Préparation des pages…','info');
  var data;
  poLibs().then(function(){ return (get||attGet)(a.id); }).then(function(d){ data=d; return poAddSource(poB64ToBytes(d)); }).then(function(si){
    PO={a:a,name:a.name||'document.pdf',src:PO_SRC.splice(0),pages:[],sel:{},hist:[],zoom:Number(LS.getItem('v4_pozoom'))||150,editable:poUses(a.id).n>0,k:0};
    var s=PO.src[0]; for(var i=0;i<s.doc.numPages;i++) PO.pages.push(poNewPage(0,i));
    poModal(); poRender(); poThumbs();
  }).catch(function(e){ if(window.console) console.error(e); toast((e&&e.message)||'Impossible d’ouvrir ce PDF','err'); });
}
var PO_SRC=[];
function poAddSource(bytes){
  var copy=bytes.slice(0);   // pdf.js garde (et vide) son propre tampon
  return pdfjsLib.getDocument({data:copy,disableAutoFetch:true,disableStream:true}).promise.then(function(doc){
    var list=PO?PO.src:PO_SRC; list.push({bytes:bytes,doc:doc,th:{},sz:{}}); return list.length-1;
  });
}
function poNewPage(s,p){ return {s:s,p:p,rot:0,blank:false,k:'k'+(PO?++PO.k:Math.random().toString(36).slice(2))}; }
function poBlank(){ return {s:-1,p:0,rot:0,blank:true,k:'k'+(++PO.k)}; }

// ── fenêtre ──
function poModal(){
  var m=document.getElementById('m-pdforg');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-pdforg"><div class="modal po-modal"><div class="m-hdr"><h3 id="po-title">Organiser les pages</h3><button class="m-x" onclick="poClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
      '<div class="po-wrap"><aside class="po-side" id="po-side"></aside><div class="po-main"><div class="po-bar" id="po-bar"></div><div class="po-grid" id="po-grid" tabindex="-1"></div></div></div>'+
      '<div class="m-foot" id="po-foot"></div><input type="file" id="po-file" accept="application/pdf,.pdf" style="display:none"></div></div>';
    m=d.firstChild; document.body.appendChild(m);
    document.addEventListener('keydown',function(e){
      if(!PO||!m.classList.contains('show')) return;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){ e.preventDefault(); poUndo(); }
      else if((e.key==='Delete'||e.key==='Backspace')&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName)&&poSelIdx().length){ e.preventDefault(); poDelete(); }
    });
  }
  document.getElementById('po-title').textContent='Organiser les pages — '+PO.name;
  openMod('m-pdforg');
}
function poClose(){ if(PO&&PO.hist.length&&!confirm('Fermer sans enregistrer les changements ?')) return; closeMod('m-pdforg'); PO=null; }
function poSelIdx(){ var o=[]; PO.pages.forEach(function(p,i){ if(PO.sel[p.k]) o.push(i); }); return o; }
function poSnap(){ PO.hist.push(JSON.stringify({pages:PO.pages,sel:PO.sel})); if(PO.hist.length>60) PO.hist.shift(); }
function poUndo(){ if(!PO||!PO.hist.length) return; var s=JSON.parse(PO.hist.pop()); PO.pages=s.pages; PO.sel=s.sel; poRender(); poThumbs(); }
// « 1,3-5 » ↔ sélection
function poSelText(){ var ix=poSelIdx().map(function(i){ return i+1; }), out=[], a=null, b=null;
  ix.forEach(function(n){ if(a===null){ a=b=n; } else if(n===b+1) b=n; else { out.push(a===b?a:a+'-'+b); a=b=n; } }); if(a!==null) out.push(a===b?a:a+'-'+b); return out.join(','); }
function poSelFrom(t){
  PO.sel={}; String(t||'').split(/[,;\s]+/).forEach(function(x){ var m=/^(\d+)(?:-(\d+))?$/.exec(x); if(!m) return; var a=+m[1], b=+(m[2]||m[1]); if(a>b){ var t2=a; a=b; b=t2; }
    for(var i=a;i<=b;i++) if(PO.pages[i-1]) PO.sel[PO.pages[i-1].k]=1; });
  poRender(true);
}
function poSide(){
  var n=poSelIdx().length, dis=n?'':' disabled';
  function act(fn,icn,l,needSel){ return '<button type="button" class="po-act" onclick="'+fn+'"'+(needSel?dis:'')+'>'+ic(icn)+'<span>'+l+'</span></button>'; }
  return '<div class="po-h">Pages sélectionnées</div><input class="fi" id="po-seltxt" placeholder="ex. 1,3-5" value="'+esc(poSelText())+'" onchange="poSelFrom(this.value)" aria-label="Pages sélectionnées">'+
    '<div class="po-selb"><button type="button" class="lnk" onclick="poSelAll(true)">Tout</button> · <button type="button" class="lnk" onclick="poSelAll(false)">Aucune</button> · <span>'+n+' / '+PO.pages.length+'</span></div>'+
    '<div class="po-h">Options de page</div><div class="po-icons">'+
      '<button type="button" title="Pivoter à gauche" aria-label="Pivoter à gauche" onclick="poRotate(-90)"'+dis+'>'+ic('undo')+'</button>'+
      '<button type="button" title="Pivoter à droite" aria-label="Pivoter à droite" onclick="poRotate(90)"'+dis+'>'+ic('redo')+'</button>'+
      '<button type="button" title="Supprimer" aria-label="Supprimer les pages sélectionnées" onclick="poDelete()"'+dis+'>'+ic('trash')+'</button>'+
      '<button type="button" title="Dupliquer" aria-label="Dupliquer les pages sélectionnées" onclick="poDup()"'+dis+'>'+ic('copy')+'</button></div>'+
    act('poInsertPdf()','upload','Insérer un PDF',false)+act('poInsertBlank()','plus-circle','Insérer une page blanche',false)+
    act('poReplace()','swap','Remplacer par un PDF',true)+act('poMove(-1)','chev-left','Avancer',true)+act('poMove(1)','chev-right','Reculer',true)+
    act('poExtract()','download','Extraire la sélection',true)+act('poSplit()','layers','Fractionner',false)+act('poNumber()','list','Numéroter les pages',false)+
    act('poUndo()','undo','Annuler',false).replace('<button','<button '+(PO.hist.length?'':'disabled '));
}
function poRender(keepScroll){
  if(!PO) return;
  document.getElementById('po-side').innerHTML=poSide();
  document.getElementById('po-bar').innerHTML='<span>'+PO.pages.length+' page'+(PO.pages.length>1?'s':'')+'</span>'+
    '<label class="po-zoom">'+ic('grid')+'<input type="range" min="90" max="260" step="10" value="'+PO.zoom+'" oninput="poZoom(this.value)" aria-label="Taille des vignettes"></label>';
  var g=document.getElementById('po-grid'), st=g.scrollTop;
  g.style.setProperty('--po-w',PO.zoom+'px');
  g.innerHTML=PO.pages.map(function(p,i){
    var on=!!PO.sel[p.k];
    return '<div class="po-gap" ondragover="poDragOver(event,'+i+')" ondrop="poDrop(event,'+i+')"><button type="button" class="po-plus" title="Insérer ici" aria-label="Insérer une page avant la page '+(i+1)+'" onclick="poInsMenu('+i+')">'+ic('plus')+'</button></div>'+
      '<div class="po-pg'+(on?' on':'')+'" data-k="'+p.k+'" draggable="true" ondragstart="poDragStart(event,'+i+')" ondragend="poDragEnd()" ondragover="poDragOver(event,'+i+')" ondrop="poDrop(event,'+i+')">'+
        '<label class="po-ck"><input type="checkbox"'+(on?' checked':'')+' onchange="poToggle(\''+p.k+'\',this.checked)" aria-label="Sélectionner la page '+(i+1)+'"></label>'+
        '<div class="po-th" onclick="poToggle(\''+p.k+'\')"><div class="po-img" style="transform:rotate('+p.rot+'deg)" id="po-i-'+p.k+'">'+(p.blank?'<span class="po-blank">Page blanche</span>':'')+'</div></div>'+
        '<div class="po-n">'+(i+1)+'</div>'+
        '<div class="po-pa"><button type="button" onclick="poRotOne('+i+',-90)" aria-label="Pivoter la page '+(i+1)+' à gauche">'+ic('undo')+'</button><button type="button" onclick="poRotOne('+i+',90)" aria-label="Pivoter la page '+(i+1)+' à droite">'+ic('redo')+'</button>'+
        '<button type="button" onclick="poMoveOne('+i+',-1)" aria-label="Avancer la page '+(i+1)+'"'+(i?'':' disabled')+'>'+ic('chev-left')+'</button><button type="button" onclick="poMoveOne('+i+',1)" aria-label="Reculer la page '+(i+1)+'"'+(i<PO.pages.length-1?'':' disabled')+'>'+ic('chev-right')+'</button>'+
        '<button type="button" onclick="poDelOne('+i+')" aria-label="Supprimer la page '+(i+1)+'">'+ic('trash')+'</button></div></div>';
  }).join('')+'<div class="po-gap" ondragover="poDragOver(event,'+PO.pages.length+')" ondrop="poDrop(event,'+PO.pages.length+')"><button type="button" class="po-plus" title="Ajouter à la fin" aria-label="Ajouter une page à la fin" onclick="poInsMenu('+PO.pages.length+')">'+ic('plus')+'</button></div>'+
    (PO.pages.length?'':'<div class="po-empty">Plus aucune page. Insère un PDF ou une page blanche.</div>');
  if(keepScroll!==false) g.scrollTop=st;
  document.getElementById('po-foot').innerHTML='<button class="btn btn-ghost" onclick="poClose()">Annuler</button>'+
    '<button class="btn btn-ghost" onclick="poDownload()">'+ic('download')+' Télécharger</button>'+
    (PO.editable?'<button class="btn btn-gold" id="po-save" onclick="poSave()"'+(PO.pages.length?'':' disabled')+'>'+ic('check')+' Enregistrer les pages</button>':'');
  poPaintThumbs();
}
function poZoom(v){ PO.zoom=+v; try{ LS.setItem('v4_pozoom',String(v)); }catch(e){} document.getElementById('po-grid').style.setProperty('--po-w',v+'px'); }
function poToggle(k,on){ if(on===undefined) on=!PO.sel[k]; if(on) PO.sel[k]=1; else delete PO.sel[k]; poRender(); }
function poSelAll(on){ PO.sel={}; if(on) PO.pages.forEach(function(p){ PO.sel[p.k]=1; }); poRender(); }
// ── vignettes (pdf.js) ──
function poThumbs(){
  if(!PO) return; var todo=[];
  PO.pages.forEach(function(p){ if(!p.blank){ var s=PO.src[p.s]; if(s&&!s.th[p.p]&&todo.indexOf(p.s+':'+p.p)<0) todo.push(p.s+':'+p.p); } });
  var cur=PO, chain=Promise.resolve();
  todo.forEach(function(t){ var a=t.split(':'), s=cur.src[+a[0]], pi=+a[1];
    chain=chain.then(function(){ if(PO!==cur) return; return s.doc.getPage(pi+1).then(function(pg){
      var vp0=pg.getViewport({scale:1}), sc=280/Math.max(vp0.width,vp0.height), vp=pg.getViewport({scale:sc});
      s.sz[pi]={w:vp0.width,h:vp0.height};
      var c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
      return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){ s.th[pi]=c.toDataURL('image/jpeg',0.8); poPaintThumbs(); });
    }); }).catch(function(e){ if(window.console) console.warn(e); });
  });
}
function poPaintThumbs(){
  if(!PO) return;
  PO.pages.forEach(function(p){ if(p.blank) return; var el=document.getElementById('po-i-'+p.k), s=PO.src[p.s];
    if(el&&s&&s.th[p.p]&&!el.firstChild) el.innerHTML='<img src="'+s.th[p.p]+'" alt="Page">'; });
}
// ── actions ──
function poRotate(d){ poSnap(); poSelIdx().forEach(function(i){ var p=PO.pages[i]; p.rot=((p.rot+d)%360+360)%360; }); poRender(); }
function poRotOne(i,d){ poSnap(); var p=PO.pages[i]; p.rot=((p.rot+d)%360+360)%360; poRender(); }
function poDelete(){ var ix=poSelIdx(); if(!ix.length) return; poSnap(); PO.pages=PO.pages.filter(function(p){ return !PO.sel[p.k]; }); PO.sel={}; poRender(); toast(ix.length+' page'+(ix.length>1?'s':'')+' supprimée'+(ix.length>1?'s':'')+' · Ctrl+Z pour annuler','info'); }
function poDelOne(i){ poSnap(); var p=PO.pages.splice(i,1)[0]; delete PO.sel[p.k]; poRender(); }
function poDup(){ var ix=poSelIdx(); if(!ix.length) return; poSnap(); for(var j=ix.length-1;j>=0;j--){ var p=PO.pages[ix[j]], c=Object.assign({},p,{k:'k'+(++PO.k)}); PO.pages.splice(ix[ix.length-1]+1,0,c); } poRender(); poThumbs(); }
function poMove(d){
  var ix=poSelIdx(); if(!ix.length) return; poSnap();
  var picked=ix.map(function(i){ return PO.pages[i]; }), rest=PO.pages.filter(function(p){ return !PO.sel[p.k]; });
  var at=Math.max(0,Math.min(rest.length,(d<0?ix[0]-1:ix[0]+1)));
  rest.splice.apply(rest,[at,0].concat(picked)); PO.pages=rest; poRender();
}
function poMoveOne(i,d){ var j=i+d; if(j<0||j>=PO.pages.length) return; poSnap(); var t=PO.pages[i]; PO.pages[i]=PO.pages[j]; PO.pages[j]=t; poRender(); }
var PO_DRAG=null;
function poDragStart(e,i){ PO_DRAG=PO.sel[PO.pages[i].k]?poSelIdx():[i]; try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain','p'); }catch(x){} }
function poDragEnd(){ PO_DRAG=null; document.querySelectorAll('.po-drop').forEach(function(x){ x.classList.remove('po-drop'); }); }
function poDragOver(e,i){ if(!PO_DRAG) return; e.preventDefault(); document.querySelectorAll('.po-drop').forEach(function(x){ x.classList.remove('po-drop'); }); var t=e.currentTarget; if(t) t.classList.add('po-drop'); }
function poDrop(e,i){
  if(!PO_DRAG) return; e.preventDefault(); var ix=PO_DRAG; PO_DRAG=null; poSnap();
  // déposer sur une page = placer avant elle
  var picked=ix.map(function(j){ return PO.pages[j]; }), before=PO.pages.slice(0,i).filter(function(p){ return picked.indexOf(p)<0; }).length;
  var rest=PO.pages.filter(function(p){ return picked.indexOf(p)<0; }); rest.splice.apply(rest,[before,0].concat(picked)); PO.pages=rest; poRender();
}
// insertion : page blanche ou autre PDF, à une position
var PO_AT=null;
function poInsMenu(at){
  PO_AT=at;
  var html='<div class="po-menu" id="po-menu"><button type="button" onclick="poInsertBlank('+at+')">'+ic('plus-circle')+' Page blanche</button><button type="button" onclick="poInsertPdf('+at+')">'+ic('upload')+' Pages d’un PDF</button></div>';
  var old=document.getElementById('po-menu'); if(old) old.remove();
  var gaps=document.querySelectorAll('#po-grid .po-gap'); if(gaps[at]) gaps[at].insertAdjacentHTML('beforeend',html);
  setTimeout(function(){ document.addEventListener('click',function h(ev){ var m=document.getElementById('po-menu'); if(m&&!m.contains(ev.target)) m.remove(); document.removeEventListener('click',h); }); },0);
}
function poInsAt(){ var ix=poSelIdx(); return ix.length?ix[ix.length-1]+1:PO.pages.length; }
function poInsertBlank(at){ if(at===undefined) at=poInsAt(); poSnap(); var b=poBlank(); var ref=PO.pages[at-1]||PO.pages[at]; if(ref){ b.ref={s:ref.s,p:ref.p}; } PO.pages.splice(at,0,b); poRender(); }
function poPickPdf(cb){
  var f=document.getElementById('po-file'); f.value='';
  f.onchange=function(){ var file=f.files&&f.files[0]; if(!file) return;
    if(!/pdf$/i.test(file.type||'')&&!/\.pdf$/i.test(file.name)){ toast('Choisis un fichier PDF','err'); return; }
    file.arrayBuffer().then(function(buf){ return poAddSource(new Uint8Array(buf)); }).then(function(si){ cb(si,file.name); }).catch(function(e){ toast('PDF illisible : '+((e&&e.message)||''),'err'); }); };
  f.click();
}
function poInsertPdf(at){
  if(at===undefined) at=poInsAt();
  poPickPdf(function(si,nm){ poSnap(); var s=PO.src[si], add=[]; for(var i=0;i<s.doc.numPages;i++) add.push(poNewPage(si,i));
    PO.pages.splice.apply(PO.pages,[at,0].concat(add)); poRender(); poThumbs(); toast(add.length+' page'+(add.length>1?'s':'')+' de « '+nm+' » insérée'+(add.length>1?'s':''),'ok'); });
}
function poReplace(){
  var ix=poSelIdx(); if(!ix.length) return;
  poPickPdf(function(si,nm){ poSnap(); var s=PO.src[si], add=[]; for(var i=0;i<s.doc.numPages;i++) add.push(poNewPage(si,i));
    var at=ix[0]; PO.pages=PO.pages.filter(function(p){ return !PO.sel[p.k]; }); PO.sel={}; PO.pages.splice.apply(PO.pages,[at,0].concat(add)); poRender(); poThumbs();
    toast(ix.length+' page'+(ix.length>1?'s':'')+' remplacée'+(ix.length>1?'s':'')+' par '+add.length+' page'+(add.length>1?'s':'')+' de « '+nm+' »','ok'); });
}
// ── fabrication du PDF (pdf-lib) ──
function poBuild(list,opt){
  opt=opt||{}; var L=PDFLib, cache={};
  return L.PDFDocument.create().then(function(out){
    var chain=Promise.resolve(), font=null;
    if(opt.number) chain=chain.then(function(){ return out.embedFont(L.StandardFonts.Helvetica).then(function(f){ font=f; }); });
    list.forEach(function(p,i){
      chain=chain.then(function(){
        if(p.blank){
          var sz=[595.28,841.89]; var ref=p.ref&&PO.src[p.ref.s]&&PO.src[p.ref.s].sz[p.ref.p]; if(ref) sz=[ref.w,ref.h];
          var pg=out.addPage(sz); pg.setRotation(L.degrees(p.rot)); return pg;
        }
        var s=PO.src[p.s];
        return (cache[p.s]||(cache[p.s]=L.PDFDocument.load(s.bytes,{ignoreEncryption:true}))).then(function(srcDoc){
          return out.copyPages(srcDoc,[p.p]).then(function(cp){ var pg=out.addPage(cp[0]); var r0=pg.getRotation().angle||0; pg.setRotation(L.degrees((r0+p.rot)%360)); return pg; });
        });
      }).then(function(pg){
        if(!opt.number||!pg) return;
        var w=pg.getWidth(), h=pg.getHeight(), t=String(i+1)+' / '+list.length, fs=9, tw=font.widthOfTextAtSize(t,fs), r=(pg.getRotation().angle||0)%360;
        // en bas à droite de la page telle qu'on la voit
        var x,y,rot=0; if(r===0){ x=w-28-tw; y=20; } else if(r===90){ x=w-20; y=h-28-tw; rot=90; } else if(r===180){ x=28+tw; y=h-20; rot=180; } else { x=20; y=28+tw; rot=270; }
        pg.drawText(t,{x:x,y:y,size:fs,font:font,color:L.rgb(0.35,0.35,0.35),rotate:L.degrees(rot)});
      });
    });
    return chain.then(function(){ return out.save(); });
  });
}
function poFileName(sfx){ return String(PO.name||'document.pdf').replace(/\.pdf$/i,'')+(sfx||'')+'.pdf'; }
function poDl(bytes,name){ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500); }
function poBusy(on){ if(on){ document.querySelectorAll('#po-foot .btn,#po-side button').forEach(function(b){ b.disabled=true; }); toast('Fabrication du PDF…','info'); } else if(PO) poRender(); }
function poDownload(){ if(!PO.pages.length) return; poBusy(true); poBuild(PO.pages,{number:PO.num}).then(function(b){ poDl(b,poFileName()); toast('PDF téléchargé','ok'); }).catch(poErr).then(function(){ poBusy(false); }); }
function poExtract(){ var ix=poSelIdx(); if(!ix.length) return; poBusy(true); poBuild(ix.map(function(i){ return PO.pages[i]; })).then(function(b){ poDl(b,poFileName(' (pages '+poSelText()+')')); toast(ix.length+' page'+(ix.length>1?'s':'')+' extraite'+(ix.length>1?'s':''),'ok'); }).catch(poErr).then(function(){ poBusy(false); }); }
function poSplit(){
  var v=prompt('Fractionner en fichiers de combien de pages ?','1'); var n=parseInt(v,10); if(!(n>0)) return;
  var groups=[]; for(var i=0;i<PO.pages.length;i+=n) groups.push(PO.pages.slice(i,i+n));
  if(groups.length>40&&!confirm(groups.length+' fichiers vont être téléchargés. Continuer ?')) return;
  poBusy(true); var chain=Promise.resolve();
  groups.forEach(function(g,gi){ chain=chain.then(function(){ return poBuild(g).then(function(b){ var a=gi*n+1, z=a+g.length-1; poDl(b,poFileName(' — p'+(a===z?a:a+'-'+z))); return new Promise(function(r){ setTimeout(r,250); }); }); }); });
  chain.then(function(){ toast(groups.length+' fichier'+(groups.length>1?'s':'')+' téléchargé'+(groups.length>1?'s':''),'ok'); }).catch(poErr).then(function(){ poBusy(false); });
}
function poNumber(){ PO.num=!PO.num; toast(PO.num?'Les pages seront numérotées (« 1 / '+PO.pages.length+' ») au téléchargement et à l’enregistrement':'Numérotation retirée','info'); poRender(); }
function poErr(e){ if(window.console) console.error(e); toast('Erreur PDF : '+((e&&e.message)||e),'err'); }
// enregistrer : nouveau document, mis à la place de l'ancien partout où je l'utilise
function poSave(){
  if(!PO||!PO.pages.length) return;
  var old=PO.a; poBusy(true);
  poBuild(PO.pages,{number:PO.num}).then(function(bytes){
    if(bytes.length>ATT_MAX) throw new Error('PDF trop gros (15 Mo maximum)');
    var nid='a'+uid()+uid(), meta={id:nid,name:old.name,mime:'application/pdf',size:bytes.length,added:Date.now()};
    attPut(nid,poBytesToB64(bytes));
    var u=poUses(old.id), ts=new Date().toISOString();
    function swap(list){ return (list||[]).map(function(a){ return a.id===old.id?Object.assign({},a,meta):a; }); }
    u.recs.forEach(function(r){ r.attachments=swap(r.attachments); r.updatedAt=ts; });
    if(u.docs.length){ var all=shDocs(); all.forEach(function(d){ if(d.att&&d.att.id===old.id){ d.att=Object.assign({},d.att,meta); d.updatedAt=ts; } }); shDocsSave(all); }
    if(u.ed&&REC_ED){ REC_ED.att=swap(REC_ED.att); try{ recEdExtras(); }catch(e){} }
    persist();
    if(typeof clQueueAttUp==='function') clQueueAttUp(nid);
    var ref=attReferenced(); if(!ref[old.id]&&!(u.ed)){ LS.removeItem(attKey(old.id)); if(typeof clQueueAttDel==='function') clQueueAttDel(old.id); }
    var n=PO.pages.length; PO.hist=[]; closeMod('m-pdforg'); PO=null;
    toast('PDF enregistré ('+n+' page'+(n>1?'s':'')+')'+(u.recs.length?' dans '+u.recs.map(function(r){ return '« '+r.name+' »'; }).join(', '):''),'ok');
    try{ if(typeof renderRec==='function'&&CUR==='recettes') renderRec(); if(CUR==='partage'&&typeof partBody==='function') partBody(); }catch(e){}
    attOpen(meta);
  }).catch(function(e){ poErr(e); poBusy(false); });
}
