// ══ LIVRE : ORGANISER LES PAGES (comme PDFCraft) ═══════════════
// Chaque élément (couverture, sommaire, fiche, page blanche, page d'un autre
// PDF) est une vignette, rangée dans une partie : début, catégories ou
// chapitres, fin. Déplacer une vignette (souris, appui long au doigt, clavier,
// menu) recalcule tout de suite les numéros ; dans une autre partie, la recette
// change de catégorie pour ce livre (b.recCat, b.subCat, chapitre). Les vraies
// pages sont ensuite redessinées. Le plan est gardé dans b.layout.
var BO=null;   // {id, secs:[{id,kind,name,ch,sub,page,items}], lay (à plat), n, pg, src, th, sel, hist, fut}
function bkExtImages(b){
  var ext=(b.layout||[]).filter(function(e){ return e.k==='ext'&&e.att; }); if(!ext.length) return Promise.resolve({});
  var out={}, docs={};
  return poLibs().then(function(){
    var chain=Promise.resolve();
    ext.forEach(function(e){ chain=chain.then(function(){
      var key=e.att.id+':'+e.p; if(out[key]) return; if(BO&&BO.extc[key]){ out[key]=BO.extc[key]; return; }
      return (docs[e.att.id]||(docs[e.att.id]=attGet(e.att.id).then(function(d){ return pdfjsLib.getDocument({data:poB64ToBytes(d),disableAutoFetch:true,disableStream:true}).promise; })))
        .then(function(doc){ return doc.getPage(e.p+1); }).then(function(pg){
          var vp=pg.getViewport({scale:2}), c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
          var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
          return pg.render({canvasContext:cx,viewport:vp}).promise.then(function(){ out[key]={src:c.toDataURL('image/jpeg',0.88),w:c.width,h:c.height}; if(BO) BO.extc[key]=out[key]; });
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
var BK_AUTO_SNAP=null, BO_ST='Début du livre', BO_EN='Fin du livre';
// ── préparation ──
function bkOrgOpen(){
  var b=bkGet(); if(!b.items.length){ toast('Ajoute d’abord des recettes au livre','err'); return; }
  if(bk2Frozen()) return;
  toast('Préparation des pages du livre…','info');
  withJsPDF(function(){
    poLibs().then(function(){ return boGen(b); }).then(function(res){
      BO={id:b.id,b:b,open:true,secs:[],lay:[],n:{},pg:{},src:{},th:{},sel:{},hist:[],fut:[],extc:{},auto:BK_AUTO_SNAP||{},k:0,seq:0,ms:0,zoom:Number(LS.getItem('v4_bozoom'))||(innerWidth<560?104:150)};
      BO.secs=boCut(b,res.layout.map(function(e){ return Object.assign({},e,{key:'e'+(++BO.k)}); })); boFlat();
      boModal(); boRender(); try{ document.getElementById('toast').classList.remove('show'); }catch(x){}
      return boLoad(res);
    }).catch(function(e){ if(window.console) console.error(e); toast('Impossible de préparer les pages : '+((e&&e.message)||''),'err'); });
  });
}
// PDF du livre b (enregistré ou en cours d'organisation), sans rotation : elle est montrée par l'écran
function boGen(b){
  var z=Object.assign({},b); if(z.layout) z.layout=z.layout.map(function(e){ var o=Object.assign({},e); delete o.rot; return o; });
  return bkExtImages(z).then(function(ext){
    var g=bkGet, t=performance.now(); bkGet=function(){ BK_CTX=z; return z; };
    try{ return bkWith(z,function(){ var it=bkExpand(z,bkSorted(z)), r=bkPdf(z,it,{ret:true,ext:ext}); BK_AUTO_SNAP=Object.assign({},BK_AUTO); return r; }); }
    finally{ bkGet=g; BK_AUTO={}; if(BO) BO.ms=performance.now()-t; }
  }).then(function(r){ if(b.layout) r.layout.forEach(function(e){ var o=b.layout.find(function(x){ return x.rot&&bkKey(x)===bkKey(e)&&(x.k!=='ext'||x.p===e.p&&x.att.id===e.att.id); }); if(o&&e.k!=='blank') e.rot=o.rot; }); return r; });
}
function boCtx(b,fn){ var a=BK_AUTO; BK_AUTO=BO.auto; try{ return bkWith(b,fn); } finally{ BK_AUTO=a; } }
function boSec(kind,name,ch){ return {id:'s'+(++BO.k),kind:kind,name:name,ch:ch===undefined?null:ch,sub:kind==='cat'&&name===BK_SUB,page:null,items:[]}; }
// découpe l'ordre des pages en parties
function boCut(b,lay){
  return boCtx(b,function(){
    var chs=bkChaps(b), last=-1, cur=boSec('start',BO_ST), out=[cur], end=boSec('end',BO_EN), anx=null, tail=false;
    function cat(n){ var c=chs.find(function(x){ return x.name===n; }); cur=boSec('cat',n,chs.length&&n!==BK_SUB?c?c.id:'':null); out.push(cur); }
    lay.forEach(function(e,i){ if(e.k==='rec'||e.k==='fam'||e.k==='chap') last=i; });
    lay.forEach(function(e,i){
      if(i>last){ var t=e.k==='text'&&(b.texts||[]).find(function(x){ return x.id===e.id; }); if(!tail&&t&&cur.ch&&t.pos===cur.ch){ cur.items.push(e); return; } tail=true; if(e.k==='anx'||bkAnxK(e)) anx=anx||boSec('anx',BK_ANX); if(e.k==='anx') anx.page=e; else (anx||end).items.push(e); return; }
      if(e.k==='fam'||e.k==='chap'){ var c=e.k==='chap'&&chs.find(function(x){ return x.id===e.id; }); cat(e.k==='fam'?e.id:c?c.name:'?'); cur.page=e; return; }
      if(e.k==='rec'){ var n=bkCatOf(bkR(e.id)); if(cur.kind!=='cat'||cur.name!==n) cat(n); }
      cur.items.push(e);
    });
    out.push(end); if(anx) out.push(anx); return out;
  });
}
// l'intercalaire d'une partie n'existe que si elle contient une recette (ou, pour l'annexe, le bon ou l'index)
function boPg(s,L){ L=L||s.items; return s.page&&L.some(function(e){ return s.kind==='anx'?bkAnxK(e):e.k==='rec'; }); }
function boHasRec(s){ return s.items.some(function(e){ return e.k==='rec'; }); }
function boSecOf(k){ return BO.secs.find(function(s){ return s.page&&s.page.key===k||s.items.some(function(e){ return e.key===k; }); }); }
function boPin(k){ return BO.secs.some(function(s){ return s.page&&s.page.key===k; }); }
function boE(k){ return BO.lay.find(function(e){ return e.key===k; }); }
function boSecN(e){ return BO.n[e.key]||1; }
// ordre à plat + numéros de page
function boFlat(){
  var L=[], p=1; BO.pg={}; BO.secs.forEach(function(s){ if(boPg(s)) L.push(s.page); s.items.forEach(function(e){ L.push(e); }); });
  BO.lay=L; var rg=L.map(function(e,i){ var n=boSecN(e), r={e:i,from:p,to:p+n-1}; BO.pg[e.key]=[r.from,r.to]; p+=n; return r; }); BO.np=p-1;
  if(bkFm(BO.b)==='duo'){ var of=bkSheets(L,rg,p-1).of; L.forEach(function(e){ BO.pg[e.key]=BO.pg[e.key].map(function(x){ return of[x]; }); }); BO.np=of[p-1]||0; }
}
function boNum(k){ var r=BO.pg[k]; return !r?'':r[0]===r[1]?String(r[0]):r[0]+'–'+r[1]; }
// ── vraies pages : redessinées après chaque changement ──
function boLoad(res){
  if(!BO) return; var q={}, miss=[], me=BO; BO.lay.forEach(function(e){ var k=bkKey(e); (q[k]||(q[k]=[])).push(e.key); }); BO.src={};
  res.ranges.forEach(function(r){ var l=q[bkKey(res.layout[r.e])], k=l&&l.shift(); if(k){ BO.n[k]=r.to-r.from+1; BO.src[k]=r.from; } });
  // sous-recette automatique devenue inutile (sa recette a été retirée)
  BO.lay.forEach(function(e){ if(e.k==='rec'&&BO.auto[e.id]&&!BO.src[e.key]) miss.push(e.key); });
  if(miss.length) BO.secs.forEach(function(s){ s.items=s.items.filter(function(e){ return miss.indexOf(e.key)<0; }); });
  boFlat(); if(miss.length&&!(BOD&&BOD.on)) boRender(); else boNums();
  return pdfjsLib.getDocument({data:res.bytes,disableAutoFetch:true,disableStream:true}).promise.then(function(d){ if(BO!==me){ d.destroy(); return; } var o=BO.doc; BO.doc=d; BO.stale={}; boWatch(); if(o) setTimeout(function(){ try{ o.destroy(); }catch(e){} },2500); });
}
function boRegen(){
  if(!BO) return; clearTimeout(BO.t); var sq=++BO.seq, me=BO; boBusy(true);
  BO.t=setTimeout(function(){
    if(BO!==me||sq!==BO.seq) return; if(BOD&&BOD.on){ boRegen(); return; }
    boGen(boBook()).then(function(r){ if(BO===me&&sq===BO.seq) return boLoad(r); }).catch(function(e){ if(window.console) console.warn(e); }).then(function(){ if(BO===me&&sq===BO.seq) boBusy(false); });
  },Math.max(350,Math.min(3500,BO.ms*2)));
}
function boBusy(on){ var e=document.getElementById('bo-bz'); if(e) e.classList.toggle('on',on); }
function boRenderPage(doc,n){
  return doc.getPage(n).then(function(pg){ var v0=pg.getViewport({scale:1}), sc=440/Math.max(v0.width,v0.height), vp=pg.getViewport({scale:sc}), c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
    var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height); return pg.render({canvasContext:cx,viewport:vp}).promise.then(function(){ return c.toDataURL('image/jpeg',0.82); }); });
}
// seules les vignettes visibles sont dessinées
function boWatch(){
  if(!BO||!BO.doc) return; if(BO.io) BO.io.disconnect(); BO.want=[];
  BO.io=new IntersectionObserver(function(es){ if(!BO) return; es.forEach(function(x){ var k=x.target.getAttribute('data-k'), i=BO.want.indexOf(k); if(x.isIntersecting){ if(i<0) BO.want.push(k); } else if(i>=0) BO.want.splice(i,1); }); boDrain(); },{root:document.getElementById('bo-grid'),rootMargin:'400px 0px'});
  document.querySelectorAll('#bo-grid .po-pg').forEach(function(x){ BO.io.observe(x); });
}
function boDrain(){
  if(!BO||BO.drain||!BO.doc) return; var me=BO, d=BO.doc, k; while(BO.want.length&&(k=BO.want.shift())&&(BO.stale[k]||!BO.src[k])) k=null; if(!k) return;
  BO.drain=true; BO.stale[k]=1; boRenderPage(d,BO.src[k]).then(function(s){ if(BO===me&&d===BO.doc){ BO.th[k]=s; boPaint(k); } }).catch(function(){}).then(function(){ me.drain=false; if(BO===me) boDrain(); });
}
function boPaint(k){ if(!BO) return; (k?[k]:BO.lay.map(function(e){ return e.key; })).forEach(function(x){ var el=document.getElementById('bo-i-'+x), im; if(!el||!BO.th[x]) return; im=el.querySelector('img'); if(!im){ el.innerHTML='<img alt="" draggable="false">'; im=el.firstChild; } if(im.src!==BO.th[x]) im.src=BO.th[x]; }); }
// ── écran ──
function boModal(){
  var m=document.getElementById('m-bkorg');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-bkorg"><div class="modal po-modal bo-modal"><div class="m-hdr"><h3 id="bo-title"></h3><button class="m-x" onclick="boClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
      '<div class="bo-bar" id="bo-bar" role="toolbar" aria-label="Outils des pages"></div><div class="bo-grid" id="bo-grid" tabindex="-1"></div>'+
      '<div class="m-foot" id="bo-foot"></div><input type="file" id="bo-file" accept="application/pdf,.pdf" style="display:none"></div></div>';
    m=d.firstChild; document.body.appendChild(m); boDragInit(document.getElementById('bo-grid')); document.addEventListener('keydown',boKeys);
  }
  document.getElementById('bo-title').textContent='Organiser les pages — '+((BO.b.title||'').trim()||'Livre de recettes');
  openMod('m-bkorg');
}
function boTop(id){ var e=document.getElementById(id); if(e) document.body.appendChild(e); }
function boKeys(e){
  var m=document.getElementById('m-bkorg'); if(!BO||!m||!m.classList.contains('show')||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName)&&document.activeElement.type!=='checkbox'&&document.activeElement.type!=='range') return;
  if(['m-bopg','m-gf'].some(function(i){ var x=document.getElementById(i); return x&&x.classList.contains('show'); })) return;
  var c=e.ctrlKey||e.metaKey, k=e.key.toLowerCase(), card=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.po-pg'), ck=card&&card.getAttribute('data-k');
  if(e.key==='Escape'&&BOD&&BOD.on){ e.preventDefault(); e.stopPropagation(); boDragStop(false); }
  else if(c&&k==='z'&&!e.shiftKey){ e.preventDefault(); boUndo(); }
  else if(c&&(k==='y'||k==='z')){ e.preventDefault(); boRedo(); }
  else if(c&&k==='a'){ e.preventDefault(); boSelAll(true); }
  else if((e.key==='Delete'||e.key==='Backspace')&&boSelK().length){ e.preventDefault(); boDelete(); }
  else if(ck&&document.activeElement===card){
    var i=BO.lay.findIndex(function(x){ return x.key===ck; }), dl=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(dl&&e.altKey){ e.preventDefault(); boMoveOne(i,dl); boFocus(ck); }
    else if(dl){ e.preventDefault(); if(BO.lay[i+dl]) boFocus(BO.lay[i+dl].key); }
    else if(e.key===' '||e.key==='Enter'){ e.preventDefault(); boToggle(ck); }
  }
}
function boFocus(k){ var c=document.querySelector('#bo-grid .po-pg[data-k="'+k+'"]'); if(c) c.focus(); }
function boDirty(){ return !!(BO&&BO.hist.length); }
function boOut(){ if(BO&&BO.io) BO.io.disconnect(); if(BO&&BO.doc) try{ BO.doc.destroy(); }catch(e){} if(BO) clearTimeout(BO.t); BO=null; closeMod('m-bkorg'); }
function boClose(){
  if(!boDirty()){ boOut(); return; }
  gfAsk({title:'Garder tes changements\u00a0?',html:'<p>L’ordre des pages a été modifié.</p>',btn:[{t:'Enregistrer',c:'btn-gold',f:function(){ boSave(false); }},{t:'Quitter sans enregistrer',f:boOut}]}); boTop('m-gf');
}
function boSelK(){ return BO.lay.filter(function(e){ return BO.sel[e.key]; }).map(function(e){ return e.key; }); }
function boTool(fn,icn,l,o){ o=o||{}; return '<button type="button" class="bo-t'+(o.txt?' tx':'')+'" title="'+esc(l)+'" aria-label="'+esc(l)+'" onclick="'+fn+'"'+(o.off?' disabled':'')+'>'+ic(icn)+(o.txt?'<span>'+(o.txt===true?esc(l):o.txt)+'</span>':'')+'</button>'; }
function boBar(){
  var n=boSelK().length, h=BO.hist, f=BO.fut, ur=boTool('boUndo()','undo',h.length?'Annuler : '+h[h.length-1].l:'Annuler',{off:!h.length})+boTool('boRedo()','redo',f.length?'Rétablir : '+f[f.length-1].l:'Rétablir',{off:!f.length}), N=BO.np;
  document.getElementById('bo-bar').innerHTML=(n?
    '<b class="bo-c">'+n+' sélectionnée'+(n>1?'s':'')+'</b>'+boTool('boMenu()','folder','Déplacer vers…',{txt:true})+boTool('boMove(-1)','chev-left','Avancer')+boTool('boMove(1)','chev-right','Reculer')+'<i></i>'+boTool('boRotate(-90)','undo','Pivoter à gauche',{txt:'−90°'})+boTool('boRotate(90)','redo','Pivoter à droite',{txt:'+90°'})+boTool('boDelete()','trash','Retirer du livre')+'<i></i>'+ur+'<span class="bo-sp"></span>'+boTool('boSelAll(false)','x','Ne plus rien sélectionner'):
    '<b class="bo-c">'+N+' page'+(N>1?'s':'')+'</b>'+ur+'<i></i>'+boTool('boInsertBlank()','file','Insérer une page blanche')+boTool('boInsertPdf()','upload','Insérer un PDF')+boTool('boNewSec()','plus','Nouvelle partie',{txt:true})+boTool('boSortCat()','sort','Ranger de A à Z, par partie')+'<span class="bo-sp"></span><input type="text" class="bo-r" id="bo-r" inputmode="numeric" placeholder="Pages 3-5, 8" aria-label="Sélectionner des pages, par exemple 3-5, 8" onchange="boRange(this.value)">')+
    '<span class="bo-bz" id="bo-bz" role="status" aria-label="Pages en cours de mise à jour"></span><label class="po-zoom bo-z">'+ic('grid')+'<input type="range" min="80" max="280" step="10" value="'+BO.zoom+'" oninput="boZoom(this.value)" aria-label="Taille des vignettes"></label>';
}
function boCard(e,pin){
  var on=!!BO.sel[e.key], n=boSecN(e), lab=boLabel(e), K='\''+e.key+'\'';
  return '<div class="po-gap" data-b="'+e.key+'">'+(pin?'':'<button type="button" class="po-plus" title="Insérer ici" aria-label="Insérer avant « '+esc(lab)+' »" onclick="boInsMenu(this,'+K+')">'+ic('plus')+'</button>')+'</div>'+
    '<div class="po-pg bo-pg'+(on?' on':'')+(pin?' bo-pin':'')+'" data-k="'+e.key+'" tabindex="0" role="group" aria-label="'+esc(lab)+', page '+boNum(e.key)+'">'+
      '<label class="po-ck"><input type="checkbox" tabindex="-1"'+(on?' checked':'')+' onchange="boToggle('+K+',this.checked)" aria-label="Sélectionner « '+esc(lab)+' »"></label>'+
      '<button type="button" class="bo-more" onclick="boMenu('+K+')" aria-label="Actions sur « '+esc(lab)+' »" title="Déplacer, pivoter, retirer…">'+ic('dots')+'</button>'+
      '<div class="po-th" onclick="boPick(event,'+K+')"><div class="po-img" style="transform:rotate('+(e.rot||0)+'deg)" id="bo-i-'+e.key+'">'+(e.k==='blank'?'<span class="po-blank">Page blanche</span>':'')+'</div></div>'+
      '<b class="bo-p" data-p="'+e.key+'">'+boNum(e.key)+'</b><div class="po-n bo-l" title="'+esc(lab)+'">'+esc(lab)+(BO.auto[e.id]&&e.k==='rec'?' <small>(sous-recette)</small>':'')+'</div></div>';
}
function boSecInfo(s){ var L=(boPg(s)?[s.page]:[]).concat(s.items); if(!L.length) return 'vide'; var n=L.reduce(function(a,e){ return a+boSecN(e); },0), a=BO.pg[L[0].key], z=BO.pg[L[L.length-1].key]; return n+' page'+(n>1?'s':'')+' · p. '+(a[0]===z[1]?a[0]:a[0]+' à '+z[1]); }
function boRender(){
  if(!BO) return; boBar(); var g=document.getElementById('bo-grid'), st=g.scrollTop, old=null, cats=BO.secs.filter(function(s){ return s.kind==='cat'; });
  if(BO.anim&&BO.lay.length<160&&!matchMedia('(prefers-reduced-motion:reduce)').matches){ old={}; g.querySelectorAll('.po-pg').forEach(function(c){ old[c.getAttribute('data-k')]=c.getBoundingClientRect(); }); } BO.anim=false;
  g.style.setProperty('--po-w',BO.zoom+'px');
  g.innerHTML='<p class="bo-tip">'+(matchMedia('(pointer:coarse)').matches?'Appuie longuement sur une page pour la déplacer.':'Glisse une page pour la déplacer.')+' Les numéros suivent, et une recette posée dans une autre partie change de '+(bkChaps(BO.b).length?'chapitre':'catégorie')+' dans ce livre.</p>'+BO.secs.map(function(s){
    var i=cats.indexOf(s), c=s.kind==='cat', S='\''+s.id+'\'';
    return '<section class="bo-sec '+s.kind+(s.items.length?'':' vide')+(s.kind==='end'&&!s.items.length&&BO.secs.some(function(x){ return x.kind==='anx'; })?' off':'')+'" data-s="'+s.id+'" aria-label="'+esc(s.name)+'"><header class="bo-sh">'+(c?catDot(s.name):'')+'<b>'+esc(s.name)+'</b><small data-si="'+s.id+'">'+boSecInfo(s)+'</small>'+(c?'<span class="bo-sb">'+(s.sub||s.ch===''?'':'<button type="button" onclick="boRenSec('+S+')" aria-label="Renommer « '+esc(s.name)+' »" title="Renommer">'+ic('edit')+'</button>')+'<button type="button" onclick="boSecMove('+S+',-1)" aria-label="Monter la partie « '+esc(s.name)+' »" title="Monter la partie"'+(i?'':' disabled')+'>'+ic('chev-up')+'</button><button type="button" onclick="boSecMove('+S+',1)" aria-label="Descendre la partie « '+esc(s.name)+' »" title="Descendre la partie"'+(i<cats.length-1?'':' disabled')+'>'+ic('chev-down')+'</button></span>':'')+'</header>'+
      '<div class="bo-cs">'+(boPg(s)?boCard(s.page,true):'')+s.items.map(function(e){ return boCard(e); }).join('')+(s.items.length?'<div class="po-gap" data-e="'+s.id+'"><button type="button" class="po-plus" title="Ajouter à la fin" aria-label="Ajouter une page à la fin de « '+esc(s.name)+' »" onclick="boInsMenu(this,\'\','+S+')">'+ic('plus')+'</button></div>':'<div class="bo-em">'+(c?'Dépose une recette ici':'Dépose une page ici')+'</div>')+'</div></section>';
  }).join('');
  g.scrollTop=st;
  document.getElementById('bo-foot').innerHTML='<button class="btn btn-ghost" onclick="boClose()">Annuler</button><button class="btn btn-ghost" onclick="boSave(false)">'+ic('check')+' Enregistrer<span class="bo-lg"> l’ordre</span></button><button class="btn btn-gold" onclick="boSave(true)">'+ic('pdf')+' Créer le livre</button>';
  boPaint(); boWatch();
  if(old) g.querySelectorAll('.po-pg').forEach(function(c){ var o=old[c.getAttribute('data-k')]; if(!o||!c.animate) return; var r=c.getBoundingClientRect(), x=o.left-r.left, y=o.top-r.top; if((x||y)&&r.bottom>0&&r.top<innerHeight) c.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:190,easing:'ease-out'}); });
}
function boNums(){ document.querySelectorAll('#bo-grid [data-p]').forEach(function(x){ x.textContent=boNum(x.getAttribute('data-p')); }); document.querySelectorAll('#bo-grid [data-si]').forEach(function(x){ var s=BO.secs.find(function(z){ return z.id===x.getAttribute('data-si'); }); if(s) x.textContent=boSecInfo(s); }); if(!boSelK().length){ var c=document.querySelector('#bo-bar .bo-c'); if(c) c.textContent=BO.np+' page'+(BO.np>1?'s':''); } }
function boZoom(v){ BO.zoom=+v; try{ LS.setItem('v4_bozoom',String(v)); }catch(e){} document.getElementById('bo-grid').style.setProperty('--po-w',v+'px'); }
// ── sélection ──
function boSelPaint(){ document.querySelectorAll('#bo-grid .po-pg').forEach(function(c){ var on=!!BO.sel[c.getAttribute('data-k')]; c.classList.toggle('on',on); c.querySelector('.po-ck input').checked=on; }); boBar(); }
function boToggle(k,on){ if(on===undefined) on=!BO.sel[k]; if(on) BO.sel[k]=1; else delete BO.sel[k]; BO.last=k; boSelPaint(); }
function boPick(ev,k){ if(ev&&ev.shiftKey&&BO.last){ var a=BO.lay.findIndex(function(e){ return e.key===BO.last; }), z=BO.lay.findIndex(function(e){ return e.key===k; }); if(a>=0){ for(var i=Math.min(a,z);i<=Math.max(a,z);i++) BO.sel[BO.lay[i].key]=1; boSelPaint(); return; } } boToggle(k); }
function boSelAll(on){ BO.sel={}; if(on) BO.lay.forEach(function(e){ BO.sel[e.key]=1; }); boSelPaint(); }
function boRange(v){
  var w={}, bad=false; String(v).split(/[,;\s]+(?!-)/).filter(Boolean).forEach(function(t){ var m=/^(\d+)(?:\s*[-–à]\s*(\d+))?$/.exec(t); if(!m){ bad=true; return; } for(var i=+m[1],z=Math.min(BO.np,+(m[2]||m[1]));i<=z;i++) w[i]=1; });
  if(bad){ toast('Écris des pages, par exemple 3-5, 8','err'); return; }
  BO.sel={}; BO.lay.forEach(function(e){ var r=BO.pg[e.key]; for(var i=r[0];i<=r[1];i++) if(w[i]) BO.sel[e.key]=1; }); boSelPaint(); if(!boSelK().length&&v.trim()) toast('Aucune page à ce numéro','err');
}
// ── historique ──
function boState(){ return JSON.stringify({secs:BO.secs,sel:BO.sel}); }
function boSnap(l){ BO.hist.push({l:l||'modification',s:boState()}); if(BO.hist.length>80) BO.hist.shift(); BO.fut=[]; }
function boBack(from,to){ if(!BO||!from.length) return; var h=from.pop(); to.push({l:h.l,s:boState()}); var s=JSON.parse(h.s); BO.secs=s.secs; BO.sel=s.sel; boDone(); }
function boUndo(){ if(BO) boBack(BO.hist,BO.fut); }
function boRedo(){ if(BO) boBack(BO.fut,BO.hist); }
function boDone(){ boFlat(); if(BO.hl) return; BO.anim=true; boRender(); boRegen(); }
// ── déplacer ──
// une recette ne va que dans une catégorie ou un chapitre : début → première partie, fin → dernière
function boNorm(si,idx,rec){ var s=BO.secs[si]; if(!rec||s.kind==='cat') return [si,idx]; var c=BO.secs.map(function(x,i){ return x.kind==='cat'?i:-1; }).filter(function(i){ return i>=0; }); if(!c.length) return [si,idx]; return s.kind==='start'?[c[0],0]:[c[c.length-1],BO.secs[c[c.length-1]].items.length]; }
function boPlace(keys,si,idx){
  var P={}; keys.forEach(function(k){ if(!boPin(k)) P[k]=1; }); var L=[], was={}; BO.secs.forEach(function(s){ s.items.forEach(function(e){ if(P[e.key]){ L.push(e); was[e.key]=s; } }); }); if(!L.length) return [];
  function put(list,t){ if(!list.length) return; var s=BO.secs[t[0]], at=s.items.slice(0,t[1]).filter(function(e){ return !P[e.key]; }).length; put.q.push([s,at,list]); } put.q=[];
  var r=L.filter(function(e){ return e.k==='rec'; }), o=L.filter(function(e){ return e.k!=='rec'; }), T=boNorm(si,idx,true);
  if(T[0]===si) put(L,[si,idx]); else { put(r,T); put(o,[si,idx]); }
  BO.secs.forEach(function(s){ s.items=s.items.filter(function(e){ return !P[e.key]; }); });
  put.q.forEach(function(q){ q[0].items.splice.apply(q[0].items,[q[1],0].concat(q[2])); });
  return r.filter(function(e){ return boSecOf(e.key).name!==was[e.key].name; });
}
function boMoveTo(keys,si,idx,lab){
  var a=boState(); boSnap(lab||'déplacer'); var ch=boPlace(keys,si,idx); if(boState()===a){ BO.hist.pop(); return; }
  boDone(); boTold(ch); boShow(keys[0]);
}
function boTold(ch){ if(!ch.length) return; var n=boSecOf(ch[0].key).name; toast(ch.length===1?'« '+boLabel(ch[0])+' » passe dans « '+n+' », page '+BO.pg[ch[0].key][0]:ch.length+' recettes passent dans « '+n+' »','ok'); }
function boShow(k){ if(BO.hl) return; var c=document.querySelector('#bo-grid .po-pg[data-k="'+k+'"]'), g=document.getElementById('bo-grid'); if(!c) return; var t=c.offsetTop, h=c.offsetHeight; if(t<g.scrollTop+46||t+h>g.scrollTop+g.clientHeight) g.scrollTop=t-Math.max(50,(g.clientHeight-h)/2); }
// avancer / reculer d'une place : au bord d'une partie, passe dans la partie voisine
function boStep(keys,d){
  var P={}; keys.forEach(function(k){ P[k]=1; }); var f=d<0?keys[0]:keys[keys.length-1], si=BO.secs.indexOf(boSecOf(f)), s=BO.secs[si], i=s.items.findIndex(function(e){ return e.key===f; }), rec=keys.some(function(k){ return boE(k).k==='rec'; }), j=i+d;
  while(s.items[j]&&P[s.items[j].key]) j+=d;
  if(s.items[j]) return [si,d<0?j:j+1];
  var t=si+d; if(!BO.secs[t]||rec&&BO.secs[t].kind!=='cat') return null; return [t,d<0?BO.secs[t].items.length:0];
}
function boMoveOne(i,d){ var e=BO.lay[i]; if(!e) return; if(boPin(e.key)){ boSecMove(boSecOf(e.key).id,d); return; } var t=boStep([e.key],d); if(t) boMoveTo([e.key],t[0],t[1],d<0?'avancer':'reculer'); }
function boMove(d){ var K=boSelK().filter(function(k){ return !boPin(k); }); if(!K.length) return; var t=boStep(K,d); if(t) boMoveTo(K,t[0],t[1],d<0?'avancer':'reculer'); }
function boToPage(keys,n){
  n=Math.max(1,Math.min(BO.np,Math.round(n)||1)); var P={}, p=1, t=null; keys.forEach(function(k){ P[k]=1; });
  BO.secs.forEach(function(s,si){ if(t) return; var L=s.items.filter(function(e){ return !P[e.key]; });
    if(boPg(s)){ if(p>=n&&si){ t=[si-1,BO.secs[si-1].items.length]; return; } p+=boSecN(s.page); }
    s.items.forEach(function(e,i){ if(t||P[e.key]) return; if(p>=n) t=[si,i]; else p+=boSecN(e); }); });
  if(!t) t=[BO.secs.length-1,BO.secs[BO.secs.length-1].items.length]; boMoveTo(keys,t[0],t[1],'changer de page');
}
// numéro qu'aurait la page posée à cet endroit
function boFuture(keys,si,idx){ var P={}, p=1; keys.forEach(function(k){ P[k]=1; }); for(var i=0;i<=si;i++){ var s=BO.secs[i]; if(boPg(s,s.items.filter(function(e){ return !P[e.key]; }).concat(i===si?keys.map(boE):[]))) p+=boSecN(s.page); s.items.forEach(function(e,j){ if(!P[e.key]&&(i<si||j<idx)) p+=boSecN(e); }); } return p; }
// ── glisser : souris tout de suite, doigt après un appui long ──
var BOD=null, BO_SUP=0;
function boDragInit(g){
  g.addEventListener('pointerdown',function(ev){
    if(ev.button||BOD||!BO) return; var c=ev.target.closest('.po-pg'); if(!c||c.classList.contains('bo-pin')||ev.target.closest('button,input,label')) return;
    BOD={k:c.getAttribute('data-k'),id:ev.pointerId,x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,touch:ev.pointerType!=='mouse'};
    if(BOD.touch) BOD.t=setTimeout(boDragOn,280);
  });
  document.addEventListener('pointermove',function(ev){
    if(!BOD||ev.pointerId!==BOD.id) return; BOD.x=ev.clientX; BOD.y=ev.clientY; var d=Math.hypot(BOD.x-BOD.x0,BOD.y-BOD.y0);
    if(!BOD.on){ if(BOD.touch){ if(d>10) boDragStop(false); } else if(d>6) boDragOn(); } else ev.preventDefault();
  });
  document.addEventListener('pointerup',function(ev){ if(BOD&&ev.pointerId===BOD.id) boDragStop(true); });
  document.addEventListener('pointercancel',function(ev){ if(BOD&&ev.pointerId===BOD.id) boDragStop(false); });
  g.addEventListener('touchmove',function(ev){ if(BOD&&BOD.on) ev.preventDefault(); },{passive:false});
  g.addEventListener('contextmenu',function(ev){ if(BOD&&BOD.touch) ev.preventDefault(); });
  g.addEventListener('dragstart',function(ev){ ev.preventDefault(); });
  g.addEventListener('click',function(ev){ if(Date.now()<BO_SUP){ ev.preventDefault(); ev.stopPropagation(); } },true);
}
function boDragOn(){
  if(!BOD||BOD.on||!BO||!boE(BOD.k)) return; BOD.on=true; BOD.keys=(BO.sel[BOD.k]?boSelK():[BOD.k]).filter(function(k){ return !boPin(k); }); BOD.rec=BOD.keys.some(function(k){ return boE(k).k==='rec'; });
  var g=document.getElementById('bo-grid'), h=document.createElement('div'), m=document.createElement('div'); h.className='bo-gh'; h.innerHTML='<div class="bo-gi">'+(BO.th[BOD.k]?'<img src="'+BO.th[BOD.k]+'" alt="">':'')+(BOD.keys.length>1?'<i>'+BOD.keys.length+'</i>':'')+'</div><span></span>'; document.body.appendChild(h); m.className='bo-mk'; g.appendChild(m); BOD.h=h; BOD.m=m;
  g.classList.add('drag'); BOD.keys.forEach(function(k){ var c=g.querySelector('.po-pg[data-k="'+k+'"]'); if(c) c.classList.add('mv'); }); if(BOD.touch&&navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
  (function loop(){ if(!BOD||!BOD.on) return; var r=g.getBoundingClientRect(), z=70, v=BOD.y<r.top+z?-(r.top+z-BOD.y):BOD.y>r.bottom-z?BOD.y-(r.bottom-z):0; if(v) g.scrollTop+=Math.max(-22,Math.min(22,v/3)); boAim(); BOD.f=requestAnimationFrame(loop); })();
}
function boAim(){
  var g=document.getElementById('bo-grid'), G=g.getBoundingClientRect(), x=BOD.x, y=BOD.y, S=[].slice.call(g.querySelectorAll('.bo-sec:not(.off)')), b=null, bd=1e9;
  BOD.h.classList.toggle('lf',x>innerWidth-200); BOD.h.style.transform='translate('+(x>innerWidth-200?x-12-BOD.h.offsetWidth:x+12)+'px,'+(y+(BOD.touch?-120:12))+'px)';
  S.forEach(function(s){ var r=s.getBoundingClientRect(), d=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0; if(d<bd){ bd=d; b=s; } }); if(!b) return;
  var si=BO.secs.findIndex(function(s){ return s.id===b.getAttribute('data-s'); }), t=boNorm(si,BO.secs[si].items.length,BOD.rec), idx=t[1], q;
  if(t[0]!==si){ si=t[0]; b=g.querySelector('.bo-sec[data-s="'+BO.secs[si].id+'"]'); }
  var C=[].slice.call(b.querySelectorAll('.po-pg:not(.bo-pin)')), best=null; bd=1e9;
  C.forEach(function(c,i){ var r=c.getBoundingClientRect(), dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0, dx=Math.abs(x-(r.left+r.right)/2), d=dy*50+dx; if(d<bd){ bd=d; best={r:r,i:i,a:x>(r.left+r.right)/2}; } });
  if(best){ idx=best.i+(best.a?1:0); q={l:best.a?best.r.right:best.r.left-6,t:best.r.top,h:best.r.height}; }
  else { var e=b.querySelector('.bo-em')||b, r=e.getBoundingClientRect(); idx=0; q={l:r.left,t:r.top,h:r.height}; }
  BOD.to=[si,idx]; BOD.m.style.cssText='left:'+(q.l-G.left+g.scrollLeft)+'px;top:'+(q.t-G.top+g.scrollTop)+'px;height:'+q.h+'px';
  S.forEach(function(s){ s.classList.toggle('to',s===b); });
  var sec=BO.secs[si], L=BOD.h.querySelector('span'), nt='Page '+boFuture(BOD.keys,si,idx)+' · '+sec.name; if(L.textContent!==nt) L.textContent=nt; L.classList.toggle('chg',BOD.rec&&boSecOf(BOD.k).name!==sec.name);
}
function boDragStop(ok){
  var d=BOD; if(!d) return; clearTimeout(d.t); cancelAnimationFrame(d.f); BOD=null; if(!d.on) return; BO_SUP=Date.now()+350;
  d.h.remove(); d.m.remove(); var g=document.getElementById('bo-grid'); g.classList.remove('drag'); g.querySelectorAll('.to,.mv').forEach(function(x){ x.classList.remove('to','mv'); });
  if(ok&&d.to&&BO) boMoveTo(d.keys,d.to[0],d.to[1]);
}
// ── menu d'une page ou de la sélection ──
function boMenu(k){
  var K=k?[k]:boSelK(); if(!K.length) return; var i=BO.lay.findIndex(function(e){ return e.key===K[0]; }), one=K.length===1, pin=one&&boPin(K[0]), M=K.filter(function(x){ return !boPin(x); }), rec=M.some(function(x){ return boE(x).k==='rec'; }); BO.mk=M; BO.mk0=K;
  var m=document.getElementById('m-bopg'); if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bopg"><div class="modal" style="max-width:420px"><div class="m-grip"></div><div class="m-hdr"><h3 id="bopg-t"></h3><button type="button" class="m-x" onclick="closeMod(\'m-bopg\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bopg-b"></div></div></div>'; m=d.firstChild; } document.body.appendChild(m);
  document.getElementById('bopg-t').textContent=one?boLabel(BO.lay[i]):K.length+' pages';
  function a(fn,icn,l,off){ return '<button type="button" class="bks-o"'+(off?' disabled':'')+' onclick="closeMod(\'m-bopg\');'+fn+'">'+ic(icn)+'<span><b>'+l+'</b></span></button>'; }
  var secs=BO.secs.filter(function(s){ return s.kind==='cat'||!rec; }), cur=M.length&&boSecOf(M[0]), same=cur&&M.every(function(x){ return boSecOf(x)===cur; }), s=pin&&boSecOf(K[0]);
  document.getElementById('bopg-b').innerHTML=(M.length?'<form class="bo-go" onsubmit="event.preventDefault();var v=+this.n.value;closeMod(\'m-bopg\');boToPage(BO.mk,v)"><label for="bo-go">Mettre à la page</label><input class="fi" id="bo-go" name="n" type="number" inputmode="numeric" min="1" max="'+BO.np+'" value="'+BO.pg[M[0]][0]+'"><button class="btn btn-gold btn-sm">Déplacer</button></form>'+
      '<div class="re-lb">'+(rec?bkChaps(BO.b).length?'Chapitre':'Catégorie dans ce livre':'Partie du livre')+'</div><div class="bk2-opts bo-to">'+secs.map(function(z){ var on=same&&z===cur; return '<button type="button" class="bkf-o bk2-o'+(on?' on':'')+'" aria-pressed="'+!!on+'" onclick="closeMod(\'m-bopg\');boToSec(\''+z.id+'\')"><b>'+esc(z.name)+'</b></button>'; }).join('')+(rec?'<button type="button" class="bkf-o bk2-o" onclick="closeMod(\'m-bopg\');boNewSec(BO.mk)">'+ic('plus')+'<b>Nouvelle…</b></button>':'')+'</div>':'')+
    (one&&!(pin&&s.kind==='anx')?a(pin?'boSecMove(\''+s.id+'\',-1)':'boMoveOne('+i+',-1)','chev-left',pin?'Avancer toute la partie':'Avancer d’une place',!pin&&!boStep(K,-1))+a(pin?'boSecMove(\''+s.id+'\',1)':'boMoveOne('+i+',1)','chev-right',pin?'Reculer toute la partie':'Reculer d’une place',!pin&&!boStep(K,1)):'')+
    a('boRotK(-90)','undo','Pivoter à gauche')+a('boRotK(90)','redo','Pivoter à droite')+(one&&!pin?a('boInsertBlank(\''+K[0]+'\')','file','Page blanche avant')+a('boInsertPdf(\''+K[0]+'\')','upload','Pages d’un PDF avant'):'')+a('boDelK()','trash',one?'Retirer du livre':'Retirer ces pages du livre');
  openMod('m-bopg');
}
function boToSec(id){ var i=BO.secs.findIndex(function(s){ return s.id===id; }); if(i>=0) boMoveTo(BO.mk,i,BO.secs[i].kind==='start'?BO.secs[i].items.length:BO.secs[i].items.length,'changer de partie'); }
// ── pivoter, retirer, insérer ──
function boTurn(K,d){ boSnap('pivoter'); K.forEach(function(k){ var e=boE(k); if(e) e.rot=(((e.rot||0)+d)%360+360)%360; }); boFlat(); boRender(); }
function boRotate(d){ var K=boSelK(); if(K.length) boTurn(K,d); }
function boRotK(d){ boTurn(BO.mk0,d); }
function boRemove(K){
  if(!K.length) return; var n=K.length, l=boLabel(boE(K[0])); boSnap('retirer'); BO.secs.forEach(function(s){ if(s.page&&K.indexOf(s.page.key)>=0) s.page=null; s.items=s.items.filter(function(e){ return K.indexOf(e.key)<0; }); }); K.forEach(function(k){ delete BO.sel[k]; });
  boDone(); toast((n>1?n+' pages retirées':'« '+l+' » retirée')+' · « Annuler » pour '+(n>1?'les':'la')+' remettre','info');
}
function boDelete(){ boRemove(boSelK()); }
function boDelK(){ boRemove(BO.mk0); }
function boInsMenu(btn,k,sid){
  var old=document.getElementById('po-menu'); if(old) old.remove(); var A=k?"'"+k+"'":"'','"+sid+"'";
  btn.parentNode.insertAdjacentHTML('beforeend','<div class="po-menu" id="po-menu"><button type="button" onclick="boInsertBlank('+A+')">'+ic('file')+' Page blanche</button><button type="button" onclick="boInsertPdf('+A+')">'+ic('upload')+' Pages d’un PDF</button></div>');
  var m=document.getElementById('po-menu'), r=m.getBoundingClientRect(), g=document.getElementById('bo-grid').getBoundingClientRect(); if(r.right>g.right-6) m.style.left=(g.right-6-r.right)+'px'; if(r.bottom>g.bottom-6) m.style.top='auto',m.style.bottom='calc(50% + 18px)';
  setTimeout(function(){ document.addEventListener('click',function h(ev){ var m=document.getElementById('po-menu'); if(m&&!m.contains(ev.target)) m.remove(); document.removeEventListener('click',h); }); },0);
}
// sans endroit précis : après la sélection, sinon à la fin du livre
function boAt(k,sid){ var s, i; if(k&&(s=boSecOf(k))){ i=s.items.findIndex(function(e){ return e.key===k; }); return [s,Math.max(0,i)]; } if(sid){ s=BO.secs.find(function(z){ return z.id===sid; }); return [s,s.items.length]; } var K=boSelK(); if(K.length){ s=boSecOf(K[K.length-1]); i=s.items.findIndex(function(e){ return e.key===K[K.length-1]; }); return [s,i+1]; } s=BO.secs[BO.secs.length-1]; return [s,s.items.length]; }
function boAdd(at,L,lab){ boSnap(lab); var s=BO.secs.find(function(z){ return z.id===at[0].id; }); s.items.splice.apply(s.items,[at[1],0].concat(L)); boDone(); boShow(L[0].key); }
function boInsertBlank(k,sid){ boAdd(boAt(k,sid),[{k:'blank',key:'e'+(++BO.k),rot:0}],'page blanche'); }
function boInsertPdf(k,sid){
  var at=boAt(k,sid), f=document.getElementById('bo-file'); f.value='';
  f.onchange=function(){
    var file=f.files&&f.files[0]; if(!file) return;
    if(!/pdf$/i.test(file.type||'')&&!/\.pdf$/i.test(file.name)){ toast('Choisis un fichier PDF','err'); return; }
    if(file.size>ATT_MAX){ toast(file.name+' : trop gros (15 Mo maximum)','err'); return; }
    var data;
    attReadFile(file).then(function(d){ data=d; return poLibs(); }).then(function(){ return pdfjsLib.getDocument({data:poB64ToBytes(data),disableAutoFetch:true,disableStream:true}).promise; }).then(function(doc){
      if(!BO) return; var id='bk'+uid()+uid(); attPut(id,data);
      var meta={id:id,name:file.name,mime:'application/pdf',size:file.size}, add=[], n=doc.numPages;
      for(var i=0;i<n;i++) add.push({k:'ext',att:meta,p:i,key:'e'+(++BO.k),rot:0});
      doc.destroy(); boAdd(at,add,'insérer un PDF'); toast(n+' page'+(n>1?'s':'')+' de « '+file.name+' » insérée'+(n>1?'s':''),'ok');
    }).catch(function(e){ toast('PDF illisible : '+((e&&e.message)||''),'err'); });
  };
  f.click();
}
// ── parties : ajouter, renommer, déplacer ──
function boSecMove(id,d){ var i=BO.secs.findIndex(function(s){ return s.id===id; }), j=i+d; if(i<0||BO.secs[i].kind!=='cat'||!BO.secs[j]||BO.secs[j].kind!=='cat') return; boSnap('déplacer la partie'); var t=BO.secs[i]; BO.secs[i]=BO.secs[j]; BO.secs[j]=t; boDone(); var h=document.querySelector('#bo-grid .bo-sec[data-s="'+id+'"]'); if(h) h.scrollIntoView({block:'nearest'}); }
function boAskName(t,v,ok,f){
  gfAsk({title:t,html:'<input class="fi" id="bo-nm" maxlength="60" value="'+esc(v)+'" aria-label="'+esc(t)+'" onkeydown="if(event.key===\'Enter\'){event.preventDefault();gfPick(0)}">',btn:[{t:ok,c:'btn-gold',f:function(){ var n=document.getElementById('bo-nm').value.trim(); if(n&&BO) f(n); }},{t:'Annuler'}]}); boTop('m-gf');
  setTimeout(function(){ var i=document.getElementById('bo-nm'); if(i){ i.focus(); i.select(); } },60);
}
function boNewSec(keys){
  var ch=bkChaps(BO.b).length>0, K=keys&&keys.slice(); boAskName(ch?'Nouveau chapitre':'Nouvelle catégorie','',K?'Créer et y mettre la recette':'Créer',function(n){
    var s=BO.secs.find(function(x){ return x.kind==='cat'&&x.name===n; }); boSnap('nouvelle partie');
    if(!s){ s=boSec('cat',n,ch?'c'+uid():null); if(ch?BO.b.chapPages!==false:BO.b.show&&BO.b.show.fam===true) s.page={k:ch?'chap':'fam',id:ch?s.ch:n,key:'e'+(++BO.k)}; BO.secs.splice(BO.secs.findIndex(function(x){ return x.kind==='end'; }),0,s); }
    var c=K?boPlace(K,BO.secs.indexOf(s),s.items.length):[]; boDone(); boTold(c); var h=document.querySelector('#bo-grid .bo-sec[data-s="'+s.id+'"]'); if(h) h.scrollIntoView({block:'center'});
  });
}
function boRenSec(id){ var s=BO.secs.find(function(x){ return x.id===id; }); if(!s) return; boAskName(s.ch?'Renommer le chapitre':'Renommer dans ce livre',s.name,'Renommer',function(n){ s=BO.secs.find(function(x){ return x.id===id; }); if(!s||n===s.name) return; boSnap('renommer'); if(!s.ch&&!s.was) s.was=s.name; s.name=n; s.sub=!s.ch&&n===BK_SUB; if(s.page&&s.page.k==='fam') s.page.id=n; boDone(); }); }
function boSortCat(){
  boSnap('ranger de A à Z'); var by={}, L=[], st=BO.secs[0], en=BO.secs.filter(function(s){ return s.kind==='end'||s.kind==='anx'; });
  BO.secs.forEach(function(s){ if(s.kind!=='cat') return; var o=by[s.name]; if(o){ o.items=o.items.concat(s.items); if(!o.page) o.page=s.page; } else { by[s.name]=s; L.push(s); } });
  var ch=bkChaps(BO.b).length; if(!ch) L.sort(function(a,c){ return a.sub-c.sub||a.name.localeCompare(c.name,'fr'); });
  L.forEach(function(s){ var r=s.items.filter(function(e){ return e.k==='rec'; }).sort(function(a,c){ return boLabel(a).localeCompare(boLabel(c),'fr'); }), i=0; s.items=s.items.map(function(e){ return e.k==='rec'?r[i++]:e; }); });
  BO.secs=[st].concat(L,en); boDone();
}
// ── enregistrer ──
// le livre tel qu'il est organisé à l'écran (sans l'enregistrer)
function boBook(){
  var b=JSON.parse(JSON.stringify(bkAll().find(function(x){ return x.id===BO.id; })||BO.b)), keep={}, chs=bkChaps(b), C=chs.length>0, S=BO.secs.filter(function(s){ return s.kind==='cat'; });
  BO.lay.forEach(function(e){ if(e.k==='rec') keep[e.id]=1; });
  if(C){ var o=[]; S.forEach(function(s){ if(!s.ch||o.some(function(c){ return c.id===s.ch; })) return; var c=chs.find(function(x){ return x.id===s.ch; }); o.push(Object.assign({},c||{id:s.ch},{name:s.name})); }); chs.forEach(function(c,i){ if(!o.some(function(x){ return x.id===c.id; })) o.splice(Math.min(i,o.length),0,c); }); b.chapters=o; }
  ['recCat','subCat','subCh'].forEach(function(k){ b[k]=Object.assign({},b[k]||{}); Object.keys(b[k]).forEach(function(id){ if(!keep[id]) delete b[k][id]; }); });
  b.hideAuto={}; Object.keys(BO.auto).forEach(function(id){ if(!keep[id]) b.hideAuto[id]=1; });
  var gone=b.items.filter(function(x){ return !keep[x.id]; }); b.items=b.items.filter(function(x){ return keep[x.id]; });
  boCtx(b,function(){ S.forEach(function(s){ s.items.forEach(function(e){ if(e.k!=='rec') return; var r=bkR(e.id); if(!r) return;
    var p=bkSubPick(b,e.id), sub=p?p==='s':r.image==='⊛'||!!BO.auto[e.id], it=bkItem(b,e.id);
    if(s.sub){ if(!sub) b.subCat[e.id]='s'; return; }
    if(sub) b.subCat[e.id]='c';
    if(C){ if(it){ if((it.ch||'')!==(s.ch||'')) it.ch=s.ch||''; } if(!it||b.subCat[e.id]==='c') b.subCh[e.id]=s.ch||''; }
    else if(s.name===(r.cat||'Sans catégorie')) delete b.recCat[e.id]; else b.recCat[e.id]=s.name; }); }); });
  ['recCat','subCat','subCh'].forEach(function(k){ if(!Object.keys(b[k]).length) delete b[k]; });
  // catégorie renommée : ce qu'on a déplacé sur sa page la suit
  if(b.pl){ var F={}; S.forEach(function(s){ if(s.was&&s.was!==s.name) F[s.was]=s.name; }); b.pl=bzPlRen(b.pl,F); }
  b.layout=BO.lay.map(function(e){ var o={k:e.k}; if(e.id) o.id=e.id; if(e.att) o.att={id:e.att.id,name:e.att.name}; if(e.k==='ext') o.p=e.p; if(e.rot) o.rot=e.rot; return o; });
  b.layoutKnown=bkWith(b,function(){ return bkCanon(b,bkExpand(b,bkSorted(b))).map(bkKey); }); BK_AUTO={};
  boBook.gone=gone.length; return b;
}
function boSave(build){
  if(!BO) return; if(bkGet().id!==BO.id){ boOut(); return; } var b=boBook(), n=boBook.gone; bkSave(b); BO.hist=[]; boOut();
  try{ renderLivre(true); }catch(e){}
  toast('Ordre des pages enregistré'+(n?' · '+n+' recette'+(n>1?'s':'')+' retirée'+(n>1?'s':'')+' du livre':''),'ok');
  if(build) bookBuild();
}
