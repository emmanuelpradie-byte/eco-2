// ══ LIVRE : UNE RECETTE EN GRAND, DANS SA FENÊTRE ══════════════════════
// Dans l'aperçu, le doigt fait défiler ; toucher une recette l'ouvre ici. On y
// déplace photo et textes, on les fixe avec le cadenas, on ajoute des zones.
// Appui long (ou clic droit) sur un bloc : ses options.
var BPE={on:false,h:{}};
Object.assign(ICONS,{unlock:'<rect x="5" y="11" width="14" height="9.5" rx="2.2"/><path d="M8.2 11V7.4a3.8 3.8 0 0 1 7.4-1.2"/>',hist:'<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5M12 7.8V12l3 1.8"/>',textz:'<path d="M5 7V5h14v2M12 5v14M9.5 19h5"/>',note2:'<path d="M5 4h14v10l-5 6H5z"/><path d="M19 14h-5v6M8.5 8.5h7M8.5 12h4"/>',rule:'<path d="M3.5 12h17"/>',frame:'<rect x="4" y="5" width="16" height="14" rx="1.5"/>',copyp:'<rect x="3.5" y="3.5" width="11" height="14" rx="1.8"/><path d="M17.5 7H19a1.6 1.6 0 0 1 1.6 1.6v10.3a1.6 1.6 0 0 1-1.6 1.6h-7.4A1.6 1.6 0 0 1 10 19"/>'});
function bpeIt(){ var b=bkGet(); return b.id===BPE.b?bkPg(b,BPE.id):null; }
function bpeOpen(id){
  var b=bkGet(), it=bkPg(b,id); if(!it) return; if(bk2Frozen()) return; if(!bksDef(b).tbl){ bzOpen({k:'rec',id:id}); return; }
  var R=bptRec(id), g=(BKS.ranges||[]).find(function(r){ var e=BKS.lay&&BKS.lay[r.e]; return e&&e.k==='rec'&&e.id===id; }); if(R) bpeShell(b,id,{from:g?g.from:3,pg:0},R.name,'Recette « '+R.name+' »');
}
// la fenêtre elle-même : x, ce qui est propre à la page ouverte
function bpeShell(b,id,x,nm,lab){
  var w=document.getElementById('m-bkpe'); if(!w){ w=document.createElement('div'); w.id='m-bkpe'; w.className='bpe'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); document.body.appendChild(w); }
  var H=BPE.h[b.id+'|'+id], it; BPE=Object.assign({on:true,h:BPE.h,b:b.id,id:id,sel:null,v:{s:1,x:0,y:0},back:document.activeElement},x); it=bpeIt(); BPE.H=H||(BPE.h[b.id+'|'+id]={L:[],i:0}); if(!BPE.H.L.length||BPE.H.L[BPE.H.i].j!==bpeSnap(it)){ if(BPE.H.L.length){ BPE.H.L.length=BPE.H.i+1; BPE.H.L.push({j:bpeSnap(it),l:'Changé ailleurs'}); BPE.H.i=BPE.H.L.length-1; } else BPE.H.L=[{j:bpeSnap(it),l:'Au départ'}]; }
  w.setAttribute('aria-label',lab||nm); w.innerHTML='<div class="bpe-h"><button type="button" class="bo-t" id="bpe-q" onclick="bpeQuit()" title="Fermer" aria-label="Fermer">'+ic('x')+'</button><b id="bpe-n"></b><span class="bpe-hb"><button type="button" class="bo-t" id="bpe-u" onclick="bpeGo(-1)" title="Annuler" aria-label="Annuler">'+ic('undo')+'</button><button type="button" class="bo-t" id="bpe-r" onclick="bpeGo(1)" title="Rétablir" aria-label="Rétablir">'+ic('redo')+'</button><button type="button" class="bo-t" id="bpe-hi" onclick="bpeHist(this)" title="Mes changements" aria-label="Mes changements">'+ic('hist')+'</button></span><button type="button" class="btn btn-gold btn-sm" id="bpe-x" onclick="bpeOk()" disabled>'+ic('check')+' Enregistrer</button></div><div class="bpe-s" id="bpe-s"><div class="bpe-pg" id="bpe-pg"><div class="bka-sh"><canvas></canvas><div class="bpe-ov" id="bpe-ov"></div></div></div><div class="bpe-w" id="bpe-w"><i class="bo-bz on"></i></div><div class="bpe-pn" id="bpe-pn"></div></div><div class="bpe-f" id="bpe-f"></div>';
  document.documentElement.classList.add('bpe-on'); w.classList.add('show'); try{ document.getElementById('toast').classList.remove('show'); }catch(e){} bpeBind(document.getElementById('bpe-s')); bpeBar(); bpeFit(); if(window.ResizeObserver){ BPE.ro=new ResizeObserver(function(){ var s=document.getElementById('bpe-s'), k=s&&s.clientWidth+'x'+s.clientHeight; if(!BPE.on||!s||BPE.rk===k) return; var f=BPE.rk; BPE.rk=k; if(f){ bpeFit(); if(!BPE.G) bpePaint(); } }); BPE.ro.observe(document.getElementById('bpe-s')); } bpePaint(); document.getElementById('bpe-q').focus({preventScroll:true});
}
function bpeClose(){ if(!BPE.on) return; bptMenuX(); BPE.on=false; if(BPE.ro) BPE.ro.disconnect(); document.documentElement.classList.remove('bpe-on'); var w=document.getElementById('m-bkpe'); if(w){ w.classList.remove('show'); w.innerHTML=''; } bksRe0(); try{ renderLivre(true); }catch(e){} bksLive(true); if(BPE.back&&BPE.back.isConnected) BPE.back.focus({preventScroll:true}); }
// ── dessin de la page ──
function bpeW(){ var s=document.getElementById('bpe-s'); return Math.max(200,Math.min(860,s.clientWidth-20,(s.clientHeight-20)/BPT_H*BPT_W)); }
function bpeFit(){ var p=document.getElementById('bpe-pg'), s=document.getElementById('bpe-s'); if(!p) return; BPE.w=bpeW(); p.style.width=BPE.w+'px'; p.style.height=BPE.w*BPT_H/BPT_W+'px'; bpeView(); }
function bpeView(){ var v=BPE.v, s=document.getElementById('bpe-s'), p=document.getElementById('bpe-pg'), W=s.clientWidth, H=s.clientHeight, w=BPE.w*v.s, h=w*BPT_H/BPT_W; v.x=w<=W?(W-w)/2:Math.min(24,Math.max(W-w-24,v.x)); v.y=h<=H?(H-h)/2:Math.min(24,Math.max(H-h-24,v.y)); p.style.transform='translate('+v.x+'px,'+v.y+'px) scale('+v.s+')'; p.style.setProperty('--iz',1/v.s); }
// it : recette telle qu'on la voit ; o : {hole bloc soulevé, pr bloc tenu, q netteté}
function bpeRender(it,o){ var t0=performance.now();
  var b=bkGet(), z=Object.assign({},b,{items:[it],cover:{auto:'non'},layout:null}), own=!!bkGetItem(b,it.id), js=window.jspdf?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'), R={}; o=o||{}; if(!own){ var H=bkSubHosts(b,it.id); z.items=b.items.filter(function(x){ return H.indexOf(x.id)>=0; }); z.subIt=Object.assign({},b.subIt||{}); z.subIt[it.id]=it; }   // sous-recette : dessinée avec ses recettes, comme dans le livre
  return js.then(poLibs).then(function(){ return bkExtImages(z); }).then(function(ext){
    var L=[], i, _l=bkLayout, h=window.BK_HITS; for(i=1;i<BPE.from;i++) L.push({k:'blank',id:'v'+i}); L.push({k:'rec',id:it.id}); bkLayout=function(){ return L; }; BPT_HOLE=o.hole==='ph'; window.BKL_HOLE=o.hole&&o.hole!=='ph'?o.hole:null; window.BKL_LIVE=o.pr?{id:it.id,pr:o.pr}:null; BKL_REC=window.BKL_REC=R; window.BK_HITS=[];
    try{ var r=bkWith(z,function(){ return bkPdf(z,bkExpand(z,bkSorted(z)),{ret:true,ext:ext}); }); R.pp0=(window.BK_HITS||[]).find(function(q){ return q.t==='ph'&&q.pp; }); return r; } finally{ bkLayout=_l; BPT_HOLE=false; window.BKL_HOLE=window.BKL_LIVE=null; BKL_REC=window.BKL_REC=null; BK_AUTO={}; window.BK_HITS=h; } }).then(function(r){
      var g=r.ranges[r.ranges.length-1], fp=R.fp||g.from, tp=R.free?fp+R.pp-1:fp+((R.box&&R.box.t||{}).p||1)-1, a; R.from=g.from; R.n=g.to-g.from+1; R.tp=tp; a=Math.min(g.to,o.pg?g.from+o.pg-1:tp); R.pg=a; R.has=!!(R.box||R.free);
      if(!bpeRender.w||bpeRender.w.destroyed) try{ bpeRender.w=new pdfjsLib.PDFWorker({name:'bpe'}); }catch(e){}   // un seul ouvrier pour toutes les images du geste
      return pdfjsLib.getDocument({data:r.bytes,worker:bpeRender.w||undefined,disableAutoFetch:true,disableStream:true}).promise.then(function(d){ return d.getPage(a).then(function(pg){ var v=pg.getViewport({scale:BPE.w/BPT_W*Math.min(3.2,(window.devicePixelRatio||1)*(o.q||1)*Math.max(1,BPE.v.s))}), c=document.createElement('canvas'); c.width=Math.ceil(v.width); c.height=Math.ceil(v.height); return pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise.then(function(){ d.destroy(); BPE.ms=performance.now()-t0; return {c:c,R:R}; }); }); }); });
}
function bpeLive(job,fn){ var S=BPE; S.more=[job,fn]; if(S.run) return S.run; S.run=(function go(){ var m=S.more; S.more=null; if(!m||!S.on) return Promise.resolve(); return m[0]().then(function(r){ if(S.on&&S===BPE) m[1](r); },function(e){ if(window.console&&!(e&&e.q)) console.warn('page',e); }).then(go); })().then(function(){ S.run=null; }); return S.run; }
function bpeShow(r){ var o=document.querySelector('#bpe-pg canvas'); if(o) o.replaceWith(r.c); }
function bpePaint(){
  var it=bpeIt(), w=document.getElementById('bpe-w'), S=BPE, bz; if(!it){ bpeClose(); return Promise.resolve(); } bz=setTimeout(function(){ if(S===BPE&&w) w.classList.add('on'); },S.R?450:0);
  return bpeLive(function(){ return bpeRender(JSON.parse(JSON.stringify(bpeIt()||it)),{pg:S.pg}); },function(r){ S.R=r.R; bpeShow(r); bpeHs(); if(!S.G) bpeOv(); bpePager(); }).then(function(){ clearTimeout(bz); w=document.getElementById('bpe-w'); if(w) w.classList.remove('on'); });
}
// la bande a changé de côté depuis la dernière fois : les places gardées suivent
function bpeSide(){ var S=BPE, l=bkAll(), b=l.find(function(x){ return x.id===S.b; }), it=b&&bkPgR(b,S.id), ly=it&&it.ly, cl; if(!ly||!ly.cut||!ly.sd||ly.sd===S.R.sd) return; cl=typeof bqSig==='function'&&S.q0===bqSig(b); it.ly=bklShift(ly,S.R.sd); if(it.ph&&it.ph.r) it.ph.r=bklShR(it.ph.r,S.R.sd); bkPutAll(l); if(cl){ S.q0=bqSig(b); S.j0=JSON.stringify(b); } S.H.L[S.H.i].j=bpeSnap(it); }
// page à peine passée en blocs : on note les hauteurs, pour savoir plus tard si un texte a changé
function bpeHs(){ var S=BPE, l, b, it; if(S.z||S.G||!S.R.free||!S.R.s.sg) return; if(S.R.sd) bpeSide(); l=bkAll(); if(S.R.frd){ b=l.find(function(x){ return x.id===S.b; }); it=b&&bkPgR(b,S.id); if(it&&S.R.s.ph&&!(it.ph&&it.ph.r)){ it.ph=Object.assign({},it.ph||{},{r:bptBox(S.R.s.ph),t:'b'}); bklKeep(it.ly,S.R.s,null); bkPutAll(l); S.H.L[S.H.i].j=bpeSnap(it); return; } } b=l.find(function(x){ return x.id===S.b; }); it=b&&bkPg(b,S.id); if(!it||!it.ly||!it.ly.nw) return; it.ly.sg=S.R.s.sg; delete it.ly.nw; bkPutAll(l); }
// page de la recette affichée (1, 2…), en Coupe de France
function bpeP(){ var R=BPE.R; return R&&R.cut&&!BPE.z?Math.max(1,R.pg-R.fp+1):1; }
// un bloc change de page : en haut de la suivante, en bas de la précédente ; les autres lui font de la place
function bpePgTo(d){
  var k=BPE.sel, n=bpeP()+d, R=BPE.R; if(!k||n<1) return; bpePut((d>0?'Page suivante : ':'Page précédente : ')+bpeNm(k),function(it){ var ly=bpeFree(it), e; if(!ly) return false; if(R.free) bklKeep(ly,R.s,null); e=(ly.el||[]).find(function(x){ return x.id===k; })||ly.b[k]; if(!e) return false; var h=(BPE.B[k]||{}).h||60; if(n>1) e.p=n; else delete e.p; e.x=Math.max(0,Math.min(BPT_W-e.w,e.x+(bklSd(ly.sd||'r',n)==='l'?50:-50))); e.y=d>0?62:Math.max(80,Math.min(700,779-h)); delete e.ty; delete e.hw; delete e.hx; if(ly.sg&&!e.t) delete ly.sg[k]; delete ly.nw; }); BPE.pg=R.fp-R.from+n;
}
function bpePager(){ var e=document.getElementById('bpe-pn'), R=BPE.R, n=R.n, p=R.pg-R.from+1; if(!e) return; e.innerHTML=n<2?'':'<button type="button" class="bo-t" onclick="bpePage('+(p-1)+')" aria-label="Page précédente"'+(p>1?'':' disabled')+'>'+ic('chev-left')+'</button><span>Page '+p+' sur '+n+'</span><button type="button" class="bo-t" onclick="bpePage('+(p+1)+')" aria-label="Page suivante"'+(p<n?'':' disabled')+'>'+ic('chev-right')+'</button>'; document.getElementById('bpe-n').textContent=(bptRec(BPE.id)||{}).name||''; }
function bpePage(p){ BPE.pg=p; BPE.sel=null; bpeBar(); bpePaint(); }
// blocs de la page affichée : clé → {x,y,w,h,k fixé}
function bpeBoxes(){
  var R=BPE.R, it=bpeIt(), out={}, ly=it&&it.ly&&it.ly.b?it.ly:null, ph=it&&it.ph||{}; if(!R||!it) return out;
  if(R.pp0&&R.pg===R.pp0.p){ out.ph={x:R.pp0.x,y:R.pp0.y,w:R.pp0.w,h:R.pp0.h,k:ph.k,pp:1}; return out; } if(!R.has) return out;
  var fp=R.fp||R.from, rel=R.pg-fp+1; if(R.ph&&R.ph.p===rel&&bkdHasPh(bptRec(BPE.id))) out.ph={x:R.ph.x,y:R.ph.y,w:R.ph.w,h:R.ph.h,k:ph.k}; if(!R.cut&&R.pg!==R.tp) return out;
  if(R.free) BKL_K.forEach(function(k){ var q=R.s[k]; if(q&&(!R.cut||(q.p||1)===rel)) out[k]={x:q.x,y:q.y,w:q.w,h:Math.min(q.h,BPT_H-q.y-6),k:(ly&&ly.b[k]||{}).k}; }); else BKL_K.forEach(function(k){ var b=R.box[k]; if(b&&b.y1>b.y0&&b.pg===R.pg) out[k]={x:b.l,y:b.y0,w:b.r-b.l,h:b.y1-b.y0,k:(ly&&ly.b[k]||{}).k}; });
  if(ly) (ly.el||[]).forEach(function(e){ if(R.cut&&(e.p||1)!==rel) return; var h=e.t==='box'?e.h||90:(R.el||{})[e.id]||20; out[e.id]={x:e.x,y:e.t==='line'?e.y-10:e.y,w:e.w,h:e.t==='line'?20:h,k:e.k,el:e}; }); return out;
}
function bpeNm(k){ var e; return BKL_N[k]||(e=bpeEl(k),e?BKL_EN[e.t]:'Bloc'); }
function bpeEl(k){ var it=bpeIt(); return it&&it.ly&&(it.ly.el||[]).find(function(e){ return e.id===k; }); }
function bpePd(k,r){ var p=k==='ph'||r.el&&r.el.t!=='txt'?0:4; return p?{x:r.x-p,y:r.y-p,w:r.w+2*p,h:r.h+2*p}:r; }
function bpePos(n,r){ r=bpePd(n.getAttribute('data-k'),Object.assign({el:(BPE.B&&BPE.B[n.getAttribute('data-k')]||{}).el},r)); n.style.left=(r.x/BPT_W*100).toFixed(3)+'%'; n.style.top=(r.y/BPT_H*100).toFixed(3)+'%'; n.style.width=(r.w/BPT_W*100).toFixed(3)+'%'; n.style.height=(r.h/BPT_H*100).toFixed(3)+'%'; }
function bpeOv(){
  var o=document.getElementById('bpe-ov'), B=bpeBoxes(), fk=document.activeElement&&document.activeElement.getAttribute&&document.activeElement.getAttribute('data-k'); if(!o) return; BPE.B=B; o.innerHTML=''; if(BPE.sel&&!B[BPE.sel]) BPE.sel=null;
  Object.keys(B).sort(function(a,b){ return B[b].w*B[b].h-B[a].w*B[a].h; }).forEach(function(k){ var r=B[k], n=document.createElement('div'); n.className='bpe-b'+(k==='ph'?' ph':r.el?' el':'')+(BPE.sel===k?' on':'')+(r.k?' lk':'')+(r.y<34?' lo':''); n.setAttribute('data-k',k); n.tabIndex=0; n.setAttribute('role','button'); n.setAttribute('aria-label',bpeNm(k)+(r.k?', fixé':'')+' : fais glisser pour déplacer, reste appuyé pour les options'); bpePos(n,r); n.innerHTML='<u>'+bpeNm(k)+'</u>'+(r.k?'<em>'+ic('lock')+'</em>':'')+['nw','ne','sw','se'].map(function(c){ return '<i class="k '+c+'" data-c="'+c+'"></i>'; }).join(''); o.appendChild(n); if(fk===k) n.focus({preventScroll:true}); });
  // pas de photo : le même cadre que dans l'aperçu
  var t=bptMiss(bkGet(),BPE.rid||BPE.id), L=0; if(t!==null&&Object.keys(B).length&&!Object.keys(B).some(function(k){ return /^ph/.test(k); })&&BPE.R.n===1){ Object.keys(B).forEach(function(k){ L=Math.max(L,B[k].y+B[k].h); }); o.appendChild(bptPlus(BPE.rid||BPE.id,t,bptFree(L+14,779,BPT_W/2))); }
  bpeBar();
}
function bpeSel(k){ BPE.sel=k||null; document.querySelectorAll('#bpe-ov .bpe-b').forEach(function(n){ n.classList.toggle('on',n.getAttribute('data-k')===BPE.sel); }); bpeBar(); }
// ── barre du bas ──
function bpeBar(){
  var f=document.getElementById('bpe-f'), k=BPE.sel, r=k&&BPE.B&&BPE.B[k], H=BPE.H, it=bpeIt(); if(!f||!it) return; var u=document.getElementById('bpe-u'), d=document.getElementById('bpe-r'); u.disabled=!(H.i>0); d.disabled=!(H.i<H.L.length-1); document.getElementById('bpe-hi').disabled=H.L.length<2;
  function b(i,t,fn,o){ o=o||{}; return '<button type="button" class="'+(o.on?'on':'')+'"'+(o.p!=null?' aria-pressed="'+!!o.p+'"':'')+' onclick="'+fn+'"'+(o.a?' aria-label="'+o.a+'"':'')+(o.d?' disabled':'')+'>'+(i.charAt(0)==='<'?i:ic(i))+'<span>'+t+'</span></button>'; }
  if(!r){ f.innerHTML='<p>Fais glisser un bloc. Reste appuyé pour ses options.</p><div class="bpe-t">'+b('plus','Ajouter','bpeAdd(this)')+b('edit','Recette','bpeEdit(\'i\')',{a:'Modifier les ingrédients et la méthode'})+b('copyp','Copier','bpeAll()',{a:'Même mise en page pour d’autres recettes',d:bkGet().items.length<2})+b('undo','Remettre','bpeBack()',{a:'Remettre la mise en page du style',d:!(it.ly||it.ph&&(it.ph.r||it.ph.p||it.ph.k||/^[bsp]$/.test(it.ph.t||'')))})+'</div>'; return; }
  var tx=k!=='ph'&&!(r.el&&/^(line|box|img)$/.test(r.el.t)); f.innerHTML='<p><b>'+bpeNm(k)+'</b>'+(r.k?' Fixé : il ne bouge plus.':'')+'</p><div class="bpe-t">'+b(r.k?'lock':'unlock',r.k?'Fixé':'Fixer','bpeLock()',{on:r.k,p:r.k})+(tx?b('<b class="a1">A</b>','Réduire','bpeSz(-1)')+b('<b class="a2">A</b>','Agrandir','bpeSz(1)'):'')+(k==='a'&&!(BPE.R||{}).rid?'':k==='ph'||tx||r.el?b(k==='ph'?'crop':r.el&&!tx?'trash':'edit',k==='ph'?'Recadrer':r.el&&!tx?'Supprimer':'Modifier',k==='ph'?'bcrOpen(BPE.id,BPE.B.ph)':r.el&&!tx?'bpeDel()':'bpeEdit()'):'')+b('dots','Options','bpeMn(this)')+'</div>';
}
// ── ce qu'on change ──
function bpeSnap(it){ var l=it.ly&&Object.assign({},it.ly); if(l){ if(!l.as) delete l.sg; delete l.nw; } return JSON.stringify([it.ph||null,l||null,it.ov||null,it.m==null?1:it.m,bpeSubs(bkGet(),it.id)]); }
// les autres sous-recettes adaptées : elles se voient aussi sur la page, « Annuler » les reprend
function bpeSubs(b,id){ var o={}; Object.keys(b.subIt||{}).forEach(function(k){ if(k!==id&&b.subIt[k].ov) o[k]=b.subIt[k].ov; }); return o; }
function bpePut(l,fn){ if(bk2Frozen()) return; var b=bkGet(), it=bkPg(b,BPE.id); if(b.id!==BPE.b||!it) return; BPE.lb=l; if(fn(it,b)===false) return; if(it.ph&&!Object.keys(it.ph).length) delete it.ph; bkSave(b); }
// mise en page du style → blocs libres, sans que rien ne bouge à l'écran
function bpeFree(it){
  var R=BPE.R, ly=it.ly&&it.ly.b?it.ly:null, r; if(ly&&!ly.as) return ly; if(!R||!R.box&&!R.free) return null; r=ly&&ly.pr||R.ph&&bptBox(R.ph);
  if(!R.free){ it.ly=bklFreeze(R); if(ly) BKL_KN.forEach(function(k){ if((ly.b[k]||{}).k&&it.ly.b[k]) it.ly.b[k].k=1; }); } delete it.ly.as;
  if(R.ph&&!R.pp0&&bkdHasPh(bptRec(it.id))&&(it.ph||{}).t!=='n'){ it.ph=Object.assign({},it.ph||{}); if(!it.ph.r) it.ph.r=r; it.ph.t='b'; } return it.ly; }
// fixer ne déplace rien : la page reste celle du style, on retient juste ce qui ne doit plus bouger
function bpeLock(){
  var k=BPE.sel, r=BPE.B[k], R=BPE.R; if(!k||!r) return; bpePut((r.k?'Libéré : ':'Fixé : ')+bpeNm(k),function(it){
    if(r.el){ var e=(it.ly.el||[]).find(function(x){ return x.id===k; }); if(e.k) delete e.k; else e.k=1; return; } function ph(){ it.ph=Object.assign({},it.ph||{}); if(r.k) delete it.ph.k; else it.ph.k=1; if(!Object.keys(it.ph).length) delete it.ph; }
    if(r.pp){ ph(); return; }
    if(!R.free&&(!it.ly||!it.ly.b||it.ly.as)){ if(!R.box) return false; if(!it.ly||!it.ly.b){ it.ly=bklFreeze(R); it.ly.as=R.sig; } if(k==='ph') ph(); else if(r.k) delete it.ly.b[k].k; else it.ly.b[k].k=1; if(!(it.ph&&it.ph.k)&&!BKL_KN.some(function(q){ return (it.ly.b[q]||{}).k; })) delete it.ly; return; }
    var ly=bpeFree(it); if(!ly) return false; if(R.free) bklKeep(ly,R.s,null); if(k==='ph'){ ph(); if(it.ph&&it.ph.k&&!it.ph.r){ it.ph.r=bptBox(r); if(it.ph.t!=='p') it.ph.t='b'; } return; } var c=ly.b[k]; if(c.k) delete c.k; else c.k=1; }); }
function bpeC(it,k){ var ly=bpeFree(it); if(!ly) return null; return BKL_N[k]?ly.b[k]||(ly.b[k]={}):(ly.el||[]).find(function(x){ return x.id===k; }); }
function bpeSz(d){ var k=BPE.sel; if(!k) return; bpePut('Taille : '+bpeNm(k),function(it){ var c=bpeC(it,k); if(!c) return false; var v=Math.round(Math.max(.5,Math.min(2.6,(c.sz||1)*(d>0?1.08:1/1.08)))*100)/100; if(Math.abs(v-1)<.03) delete c.sz; else c.sz=v; }); }
function bpeFt(){ var k=BPE.sel, it=bpeIt(), e=bpeEl(k), c=it&&it.ly&&(e||it.ly.b[k])||{}, b=bkGet(), D=bkpDef(b), f=b.font||{}; bkpAsk({t:'Police : '+bpeNm(k),x:k!=='t'&&!e,cur:c.f||'',def:e?(e.t==='note'?'caveat':f.x||D.x):k==='t'?f.t||D.t:f.x||D.x,smp:k==='t'?(bptRec(BPE.id)||{}).name:e?e.s:'',f:function(v){ bpePut('Police : '+bpeNm(k),function(it){ var c=bpeC(it,k); if(!c) return false; if(v) c.f=v; else delete c.f; }); }}); }
function bpeAl(v){ var k=BPE.sel; bpePut('Alignement : '+bpeNm(k),function(it){ var c=bpeC(it,k); if(!c) return false; c.al=v; }); }
function bpeCo(v){ var k=BPE.sel; bpePut('Couleur : '+bpeNm(k),function(it){ var c=bpeC(it,k); if(!c) return false; if(v) c.c=v; else delete c.c; }); }
function bpeOne(){ var k=BPE.sel; bpePut(bpeNm(k)+' : remis comme avant',function(it){ var ly=it.ly; if(!ly||!ly.b[k]) return false; ly.b[k]=Object.assign({},ly.o&&ly.o[k]||{}); }); }
function bpeDel(){ var k=BPE.sel; bpePut('Supprimé : '+bpeNm(k),function(it){ it.ly.el=(it.ly.el||[]).filter(function(x){ return x.id!==k; }); }); }
function bpeDup(){ var k=BPE.sel, e=bpeEl(k); if(!e) return; var n=Object.assign({},e,{id:'z'+uid(),x:Math.min(BPT_W-e.w,e.x+16),y:Math.min(BPT_H-40,e.y+16)}); delete n.k; bpePut('Copie : '+bpeNm(k),function(it){ it.ly.el.push(n); }); BPE.sel=n.id; }
function bpeBack(){ BPE.sel=null; bpePut('Mise en page du style',function(it){ delete it.ly; if(it.ph){ it.ph=Object.assign({},it.ph); ['r','p','k'].forEach(function(z){ delete it.ph[z]; }); if(it.ph.t!=='n') delete it.ph.t; } }); }
// modifier le texte
function bpeEdit(k){
  var K=k||BPE.sel; if(!BPE.z&&K!=='t'&&!bpeEl(K)&&BPE.R&&BPE.R.rid){ bpeEdSub(k&&!BPE.sel?BPE.R.all:BPE.R.rid[K]||[BPE.id],K); return; } k=K; var e=bpeEl(k); if(e) return bpeTxt({t:BKL_EN[e.t],v:e.s||'',f:function(v){ bpePut('Texte : '+BKL_EN[e.t],function(it){ var c=(it.ly.el||[]).find(function(x){ return x.id===k; }); if(!c) return false; c.s=v; }); }}); if(k==='t') return bpeTxt({t:'Titre de la recette',v:(bptRec(BPE.id)||{}).name||'',one:1,f:function(v){ BPE.lb='Titre modifié'; bksEditSave({t:'name',id:BPE.id,v:''},v); }});
  BPE.lb='Recette modifiée'; bkEdit(BPE.id); if(k==='m') setTimeout(function(){ var n=document.querySelector('#m-bkedit .rte-ed,#m-bkedit [contenteditable]'); if(n){ n.scrollIntoView({block:'center'}); n.focus(); } },150);
}
// Coupe de France : les préparations sont sur la page de la recette ; on choisit celle qu'on modifie
function bpeEdSub(ids,k){
  function go(id){ BPE.lb=id===BPE.id?'Recette modifiée':'Sous-recette modifiée'; bkEdit(id); if(/^[ma]/.test(k)) setTimeout(function(){ var n=document.querySelector('#m-bkedit .rte-ed,#m-bkedit [contenteditable]'); if(n){ n.scrollIntoView({block:'center'}); n.focus(); } },150); }
  ids=ids.filter(function(x,i){ return ids.indexOf(x)===i; }); if(ids.length<2){ go(ids[0]||BPE.id); return; }
  gfAsk({title:'Que veux-tu modifier\u00a0?',html:'',btn:ids.map(function(id){ var r=bptRec(id)||{}; return {t:id===BPE.id?r.name:subShort(r.name||'',(bptRec(BPE.id)||{}).name||''),c:id===BPE.id?'btn-gold':'',f:function(){ go(id); }}; }).concat([{t:'Annuler'}])}); try{ boTop('m-gf'); }catch(e){}
}
function bpeTxt(o){
  bpeTxt.o=o; var ov=document.getElementById('m-bkptx'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkptx'; } document.body.appendChild(ov);
  ov.innerHTML='<div class="modal" style="max-width:480px" role="dialog" aria-modal="true" aria-labelledby="bptx-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="bptx-t">'+esc(o.t)+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkptx\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body">'+(o.one?'<input class="fi" id="bptx-v" aria-label="'+esc(o.t)+'" autocomplete="off">':'<textarea class="fi" id="bptx-v" rows="5" aria-label="'+esc(o.t)+'" placeholder="Écris ton texte"></textarea>')+'</div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bkptx\')">Annuler</button><button type="button" class="btn btn-gold btn-full" onclick="bpeTxtOk()">'+ic('check')+' Enregistrer</button></div></div>';
  openMod('m-bkptx'); var i=document.getElementById('bptx-v'); i.value=o.v; i.onkeydown=function(e){ if(o.one&&e.key==='Enter'){ e.preventDefault(); bpeTxtOk(); } }; setTimeout(function(){ i.focus(); if(o.one) i.select(); },60);
}
function bpeTxtOk(){ var o=bpeTxt.o, v=document.getElementById('bptx-v').value.trim(); closeMod('m-bkptx'); if(v!==o.v&&(v||o.one)) o.f(v); }
// ── menus ──
function bpePop(L,x,y,lab){
  var up=BPT.up; bptMenuX(); BPT.up=up; var w=document.createElement('div'); w.className='bpt-mw'; w.innerHTML='<div class="bpt-mn" role="menu" aria-label="'+esc(lab||'Options')+'">'+L.join('')+'</div>'; document.body.appendChild(w); BPT.mn=w; var n=w.firstChild, h=n.offsetHeight, W=innerWidth, H=innerHeight; n.style.left=Math.max(10,Math.min(W-n.offsetWidth-10,x-n.offsetWidth/2))+'px'; n.style.top=Math.max(10,y+h+14>H?Math.min(H-h-12,y-h-14>10?y-h-14:H-h-12):y+10)+'px';
  w.oncontextmenu=function(e){ e.preventDefault(); }; w.addEventListener('pointerdown',function(e){ if(e.target===w&&!BPT.up) bptMenuX(); }); w.onkeydown=function(e){ var q=[].slice.call(n.querySelectorAll('button:not(:disabled)')), i=q.indexOf(document.activeElement); if(e.key==='Escape'){ e.stopPropagation(); bptMenuX(); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); q[(i+(e.key==='ArrowDown'?1:-1)+q.length)%q.length].focus(); } }; var f=n.querySelector('button:not(:disabled)'); if(f) f.focus({preventScroll:true});
  if(BPT.up){ n.style.pointerEvents='none'; var free=function(){ setTimeout(function(){ BPT.up=0; n.style.pointerEvents=''; },60); ['pointerup','pointercancel','touchend'].forEach(function(z){ window.removeEventListener(z,free,true); }); }; ['pointerup','pointercancel','touchend'].forEach(function(z){ window.addEventListener(z,free,true); }); }
}
function bpeB(i,t,f,cl){ return '<button type="button" role="menuitem" class="'+(cl||'')+'" onclick="bptMenuX();'+f+'"><span>'+t+'</span>'+ic(i)+'</button>'; }
function bpeSg(t,A){ return '<div class="sg"><small>'+t+'</small><div role="group" aria-label="'+t+'">'+A.map(function(a){ return '<button type="button" class="'+(a[2]?'on':'')+'" aria-pressed="'+!!a[2]+'" onclick="bptMenuX();'+a[1]+'">'+a[0]+'</button>'; }).join('')+'</div></div>'; }
function bpeMn(el){ var q=el.getBoundingClientRect(); bpeMenu(BPE.sel,q.left+q.width/2,q.top); }
function bpeMenu(k,x,y){
  var r=BPE.B[k], it=bpeIt(), e=bpeEl(k), c=e||it&&it.ly&&it.ly.b&&it.ly.b[k]||{}, L=[], tx=!e||/^(txt|note)$/.test(e.t); if(!r) return; bpeSel(k); if(k==='ph'){ bptMenu(BPE.id,r,x,y); return; }
  if(tx&&(k!=='a'||(BPE.R||{}).rid)) L.push(bpeB('edit','Modifier','bpeEdit()')); if(tx) L.push(bpeSg('Taille',[['Réduire','bpeSz(-1)'],['Agrandir','bpeSz(1)']])); if(tx) L.push(bpeB('textz','Police','bpeFt()'));
  if(tx&&!/^i/.test(k)){ var d=c.al||''; L.push(bpeSg('Alignement',[['Gauche',"bpeAl('left')",d==='left'],['Centre',"bpeAl('center')",d==='center']].concat(k==='t'||e?[['Droite',"bpeAl('right')",d==='right']]:[]))); } if(e&&e.t!=='img') L.push(bpeSg('Couleur',[['Encre',"bpeCo('')",!e.c],['Vive',"bpeCo('a')",e.c==='a'],['Blanc',"bpeCo('w')",e.c==='w']]));
  L.push(bpeB(r.k?'unlock':'lock',r.k?'Libérer':'Fixer à cette place','bpeLock()')); if(BPE.R.cut&&!BPE.z){ if(bpeP()>1) L.push(bpeB('chev-left','Page précédente','bpePgTo(-1)')); L.push(bpeB('chev-right','Page suivante','bpePgTo(1)')); } if(e){ L.push(bpeB('copyp','Dupliquer','bpeDup()')); L.push(bpeB('trash','Supprimer','bpeDel()','del')); } else if(it.ly&&it.ly.b&&!it.ly.as) L.push(bpeB('undo','Remettre comme avant','bpeOne()')); bpePop(L,x,y,bpeNm(k));
}
// ── ajouter ──
function bpeAdd(el){
  var q=el.getBoundingClientRect(), R=bptRec(BPE.id), has=bkdHasPh(R), it=bpeIt(), L=[bpeB('textz','Zone de texte',"bpeNew('txt')"),bpeB('note2','Note',"bpeNew('note')"),bpeB('rule','Trait',"bpeNew('line')"),bpeB('frame','Cadre',"bpeNew('box')")]; L.push(bpeB('imgplus',BPE.z?'Photo':'Autre photo','bpeImg()')); if(!BPE.z&&!BPE.B.ph&&recipes.some(function(z){ return z.id===BPE.id; })) L.push(bpeB('image',has?'Remettre la photo':'Photo de la recette',has?'bptShow(BPE.id)':'bktAdd(BPE.id)')); bpePop(L,q.left+q.width/2,q.top,'Ajouter');
}
function bpeNew(t){
  if(BPE.R&&(BPE.R.cut?BPE.R.pg<BPE.R.fp:BPE.R.pg!==BPE.R.tp)){ BPE.pg=0; } var pn=bpeP(); var add=function(s){ var id='z'+uid(), B=BPE.B||{}, w=t==='line'?300:t==='box'?240:210, h=t==='box'?110:60, y=Object.keys(B).reduce(function(m,k){ return B[k].ph?m:Math.max(m,B[k].y+B[k].h); },60)+18, e, x=(BPT_W-w)/2, z; if(y+h>815){ y=0; for(z=775-h;z>=60&&!y;z-=8) [x,54,BPT_W-54-w].forEach(function(q){ if(!y&&!Object.keys(B).some(function(k){ return bklHit({x:q-6,y:z-6,w:w+12,h:h+12},B[k]); })){ y=z; x=q; } }); if(!y) y=Math.max(60,(BPT_H-h)/2); } e={id:id,t:t,x:Math.round(x),y:Math.round(y),w:w}; if(t==='box') e.h=h; if(pn>1) e.p=pn; if(s) e.s=s; bpePut('Ajouté : '+BKL_EN[t],function(it){ var ly=bpeFree(it); if(!ly) return false; ly.el=(ly.el||[]).concat([e]); }); BPE.sel=id; };
  if(t==='line'||t==='box') add(); else bpeTxt({t:t==='note'?'Note':'Zone de texte',v:'',f:add});
}
// une photo de plus, posée où on veut
function bpeImg(){
  var i=document.getElementById('bpe-file'); if(!i){ i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.id='bpe-file'; i.style.display='none'; document.body.appendChild(i); }
  i.onchange=function(){ var f=i.files&&i.files[0], S=BPE; i.value=''; if(!f) return; if(f.type&&!/^image\//.test(f.type)){ toast('Choisis une image','err'); return; } toast('Ajout de la photo…','info'); attReadFile(f).then(function(d){ return attShrinkImage(d,1100,.8); }).then(function(d){ return bkvImg(d).then(function(m){ if(!m||S!==BPE||!S.on) throw 0; var w=220, h=w*m.naturalHeight/m.naturalWidth, id='z'+uid(), B=BPE.B||{}, y=Object.keys(B).reduce(function(q,k){ return Math.max(q,B[k].y+B[k].h); },40)+18; if(h>300){ w*=300/h; h=300; } var R0=BPE.R||{}, sd=R0.cut&&R0.sd&&bklSd(R0.sd,bpeP()), bd=!BPE.z&&bksDef(bkGet()).foot==='bande', A=Object.keys(B).filter(function(k){ return !(BPE.z&&B[k].w*B[k].h>25e4); }).map(function(k){ return B[k]; }), q=bklSlot(A,w,h,sd==='l'?74:sd?24:bd?46:40,sd==='l'?571:sd?521:bd?493:555), x=(BPT_W-w)/2; if(q){ x=q.x; y=q.y; w=q.w; h=q.h; } else { w*=.6; h*=.6; x=(BPT_W-w)/2; y=Math.min(y,790-h); } bpePut('Ajouté : Photo',function(it){ var ly=bpeFree(it); if(!ly) return false; ly.el=(ly.el||[]).concat([{id:id,t:'img',src:d,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h)}]); if(bpeP()>1) ly.el[ly.el.length-1].p=bpeP(); }); BPE.sel=id; try{ document.getElementById('toast').classList.remove('show'); }catch(e){} }); }).catch(function(){ toast('Image illisible','err'); }); }; i.click();
}
// ── même mise en page pour d'autres recettes ──
function bpeAll(){
  var b=bkGet(), it=bpeIt(); if(!it) return; if((!it.ly||it.ly.as)&&!(it.ph&&it.ph.r)){ toast('Déplace d’abord un bloc : la mise en page est encore celle du style.','info'); return; } var cat=bkWith(b,function(){ return bkCatOf(bkR(BPE.id)); }), A=b.items.filter(function(x){ return x.id!==BPE.id; }), C=bkWith(b,function(){ return A.filter(function(x){ return bkCatOf(bkR(x.id))===cat; }); });
  function go(L){ bpeCopy(L.map(function(x){ return x.id; })); } var B=[{t:'Toutes les recettes ('+A.length+')',c:'btn-gold',f:function(){ go(A); }}]; if(C.length&&C.length<A.length) B.push({t:'Seulement « '+cat+' » ('+C.length+')',f:function(){ go(C); }}); B.push({t:'Annuler'}); gfAsk({title:'Même mise en page pour…',html:'<p>La place, la taille et la police des blocs sont copiées, avec les cadenas. Les zones ajoutées restent sur cette recette.</p>',btn:B}); try{ boTop('m-gf'); }catch(e){}
}
// la photo quitte la page : le texte qui était dessous remonte
function bpeUp(ly,r){ var Y=BKL_K.map(function(k){ return ly.b[k]&&!ly.b[k].p?ly.b[k].y:null; }).filter(function(y){ return y!=null; }), mn=Math.min.apply(null,Y); if(Y.length&&mn>=r.y+r.h-4&&mn>90) BKL_KN.forEach(function(k){ var c=ly.b[k]; if(c&&c.y!=null&&!c.k&&!c.p){ c.y=+(c.y-mn+66).toFixed(1); delete c.ty; } }); }
function bpeCopy(ids){
  var b=bkGet(), was=JSON.stringify(b), s=bpeIt(), n=0; ids.forEach(function(id){ var o=bkPg(b,id), R=bptRec(id); if(!o||!R) return; n++; if(s.ly&&!s.ly.as){ o.ly=JSON.parse(JSON.stringify(s.ly)); delete o.ly.el; delete o.ly.o; delete o.ly.sg; delete o.ly.nw; delete o.ly.fz; delete o.ly.dl; Object.keys(o.ly.b||{}).forEach(function(k){ delete o.ly.b[k].ty; delete o.ly.b[k].fz; }); o.ly.mg=9; if(!bkdHasPh(R)&&s.ph&&s.ph.r&&bkdHasPh(bptRec(BPE.id)))bpeUp(o.ly,s.ph.r); if(o.ly.so&&!bkdHasPh(R)) delete o.ly.so; } else delete o.ly; if(bkdHasPh(R)&&(o.ph||{}).t!=='n'){ o.ph=Object.assign({},o.ph||{}); ['r','p','k'].forEach(function(k){ if(s.ph&&s.ph[k]!=null) o.ph[k]=JSON.parse(JSON.stringify(s.ph[k])); else delete o.ph[k]; }); if(s.ph&&s.ph.t&&s.ph.t!=='n') o.ph.t=s.ph.t; } }); bkSave(b); bptUndo('Mise en page copiée sur '+n+' recette'+(n>1?'s':''),was,b.id);
}
// ── annuler, rétablir ──
function bpeSync(){ if(!BPE.on) return; var it=bpeIt(); if(!it){ bpeClose(); return; } var j=bpeSnap(it), H=BPE.H; if(!BPE.skip&&H.L[H.i].j!==j){ H.L.length=H.i+1; H.L.push({j:j,l:BPE.lb||bpeGuess(H.L[H.i].j,j)}); if(H.L.length>60) H.L.shift(); H.i=H.L.length-1; } BPE.skip=0; BPE.lb=''; if(!BPE.G) bpePaint(); bpeBar(); }
function bpeGuess(a,b){ a=JSON.parse(a); b=JSON.parse(b); return JSON.stringify(a[0])!==JSON.stringify(b[0])?'Photo modifiée':JSON.stringify(a[2])!==JSON.stringify(b[2])||a[3]!==b[3]?'Recette modifiée':JSON.stringify(a[4])!==JSON.stringify(b[4])?'Sous-recette modifiée':'Mise en page'; }
function bpeGo(d){ bpeTo(BPE.H.i+d); }
function bpeTo(i){ var H=BPE.H, b=bkGet(), it=bkPg(b,BPE.id), s=H.L[i]; if(!s||!it||bk2Frozen()) return; H.i=i; var v=JSON.parse(s.j); [['ph',v[0]],['ly',v[1]],['ov',v[2]],['m',v[3]]].forEach(function(q){ if(q[1]==null) delete it[q[0]]; else it[q[0]]=q[1]; }); if(v[4]){ var U=Object.assign({},b.subIt||{}); Object.keys(U).concat(Object.keys(v[4])).forEach(function(k){ if(k===BPE.id) return; U[k]=Object.assign({id:k,m:1},U[k]||{}); if(v[4][k]) U[k].ov=v[4][k]; else delete U[k].ov; }); b.subIt=U; } if(it.ly&&!it.ly.as) it.ly.nw=1; BPE.skip=1; bkSave(b); try{ document.getElementById('toast').classList.remove('show'); }catch(e){} }
function bpeHist(el){ var H=BPE.H, q=el.getBoundingClientRect(), L=H.L.map(function(x,i){ return '<button type="button" role="menuitem" class="'+(i===H.i?'on':i>H.i?'fu':'')+'"'+(i===H.i?' aria-current="step"':'')+' onclick="bptMenuX();bpeTo('+i+')"><span>'+esc(x.l)+'</span>'+(i===H.i?ic('check'):'')+'</button>'; }).reverse().slice(0,30); bpePop(L,q.left+q.width/2,q.bottom,'Mes changements'); }
// ── gestes ──
function bpeLines(L){ var o=document.getElementById('bpe-ov'); if(!o) return; o.querySelectorAll('.bpt-l').forEach(function(x){ x.remove(); }); (L||[]).forEach(function(l){ var d=document.createElement('div'); d.className='bpt-l '+l[0]; d.style[l[0]==='v'?'left':'top']=(l[1]/(l[0]==='v'?BPT_W:BPT_H)*100)+'%'; o.appendChild(d); }); }
// repères : milieu et marges de la page, bords et milieux des autres blocs
function bpeSnp(t,k,mode){
  var B=BPE.B, D=bksDef(bkGet()).foot==='bande', V=[BPT_W/2,D?46:54,D?493:541], H=[BPT_H/2], S=6/BPE.v.s, g=[]; Object.keys(B).forEach(function(q){ if(q===k) return; var r=B[q]; V.push(r.x,r.x+r.w/2,r.x+r.w); H.push(r.y,r.y+r.h/2,r.y+r.h); });
  function best(P,A){ var m=null; P.forEach(function(p){ A.forEach(function(a){ var d=a-p; if(Math.abs(d)<S&&(!m||Math.abs(d)<Math.abs(m.d))) m={d:d,a:a}; }); }); return m; } var m;
  if(mode==='mv'){ m=best([t.x,t.x+t.w/2,t.x+t.w],V); if(m){ t.x+=m.d; g.push(['v',m.a]); } m=best([t.y,t.y+t.h/2,t.y+t.h],H); if(m){ t.y+=m.d; g.push(['h',m.a]); } }
  else { if(/e/.test(mode)){ m=best([t.x+t.w],V); if(m){ t.w+=m.d; g.push(['v',m.a]); } } else { m=best([t.x],V); if(m){ t.x+=m.d; t.w-=m.d; g.push(['v',m.a]); } } } return g;
}
function bpeStart(G){
  var it=JSON.parse(JSON.stringify(bpeIt())), k=G.k, R=BPE.R, r=BPE.B[k], n=G.n; if(!it||!r) return false; if(k!=='ph'||it.ly){ if(k==='ph'&&r.pp) ; else if(!bpeFree(it)) return false; }
  G.it=it; G.r0={x:r.x,y:r.y,w:r.w,h:r.h}; G.r=Object.assign({},G.r0); G.el=r.el?(it.ly.el||[]).find(function(x){ return x.id===k; }):null; if(k==='ph'){ it.ph=Object.assign({},it.ph||{}); if(it.ph.t==='n') delete it.ph.t; if(r.w>560&&r.h>780&&G.m==='mv'){ G.m='pan'; G.f0=(it.ph.f||[.5,.5]).slice(); } }
  if(R.free&&it.ly&&!G.el) bklKeep(it.ly,R.s,k==='ph'?null:k);
  // le bloc suit le doigt : morceau de page découpé, posé au-dessus
  if(G.m!=='pan'){ var c=document.querySelector('#bpe-pg canvas'), q=c.width/BPT_W, g=document.createElement('canvas'), px=bpePd(k,r)===r?0:4; g.className='bpt-g'; g.width=Math.max(1,Math.round((r.w+2*px)*q)); g.height=Math.max(1,Math.round((r.h+2*px)*q)); try{ g.getContext('2d').drawImage(c,(r.x-px)*q,(r.y-px)*q,(r.w+2*px)*q,(r.h+2*px)*q,0,0,g.width,g.height); }catch(e){} if(G.m==='mv'||k==='ph') n.insertBefore(g,n.firstChild); G.gh=g; }
  if(k==='ph'&&G.m==='mv'&&!r.pp&&G.r.h>560){ var z=BKD_IM[(bptRec(BPE.id)||{}).image], s=z&&BKD_SZ[z.s]||{w:3,h:4}, a=Math.max(.6,Math.min(1.6,s.w/s.h)), h=Math.min(320,260/a), w=h*a, p=G.at0||{x:r.x+r.w/2,y:r.y+r.h/2}; G.r={x:p.x-w/2,y:p.y-h/2,w:w,h:h}; G.r0=Object.assign({},G.r); }   // bande haute : elle devient une vraie photo, sous le doigt
  n.classList.add('mv'); bpeSel(k); document.getElementById('bpe-ov').classList.add('dr'); return true;
}
function bpeMove(G,dx,dy,free){
  var r=G.r0, t, k=G.k, it=G.it, g=[]; if(G.m==='pan'){ it.ph.f=[Math.max(0,Math.min(1,G.f0[0]-dx/BPT_W*1.6)),Math.max(0,Math.min(1,G.f0[1]-dy/BPT_H*1.6))].map(function(v){ return +v.toFixed(3); }); G.moved=1; bpeLv(G); return; }
  if(G.m==='mv'){ t={x:r.x+dx,y:r.y+dy,w:r.w,h:r.h}; g=bpeSnp(t,k,'mv'); t.x=Math.max(k==='ph'||G.el?0:8,Math.min(BPT_W-t.w-(k==='ph'||G.el?0:8),t.x)); if(t.w>BPT_W-16&&k!=='ph') t.x=(BPT_W-t.w)/2; t.y=Math.max(k==='ph'?0:10,Math.min(BPT_H-Math.min(t.h,k==='ph'?t.h:60)-(k==='ph'?0:24),t.y)); }
  else { var l=/w/.test(G.m), u=/n/.test(G.m); if(k==='ph'){ var fr=free||r.h>560&&r.h/r.w>1.9?0:1, w=Math.max(64,r.w+(l?-dx:dx)), h=Math.max(64,r.h+(u?-dy:dy)); if(fr){ var s=Math.max(64/Math.min(r.w,r.h),((r.w+(l?-dx:dx))/r.w+(r.h+(u?-dy:dy))/r.h)/2); s=Math.min(s,(l?r.x+r.w:BPT_W-r.x)/r.w,(u?r.y+r.h:BPT_H-r.y)/r.h); w=r.w*s; h=r.h*s; } t={x:l?r.x+r.w-w:r.x,y:u?r.y+r.h-h:r.y,w:w,h:h}; }
    else { var mn=k==='t'?120:G.el?40:90, w2=Math.max(mn,Math.min(l?r.x+r.w-8:BPT_W-8-r.x,r.w+(l?-dx:dx))); t={x:l?r.x+r.w-w2:r.x,y:r.y,w:w2,h:r.h}; if(G.el&&G.el.t==='img'){ w2=Math.max(40,Math.min(w2,(u?r.y+r.h:BPT_H-r.y)*r.w/r.h)); t.w=w2; t.h=w2*r.h/r.w; if(l) t.x=r.x+r.w-w2; if(u) t.y=r.y+r.h-t.h; } else if(G.el&&G.el.t==='box') { t.h=Math.max(20,r.h+(u?-dy:dy)); if(u) t.y=r.y+r.h-t.h; } else g=bpeSnp(t,k,G.m); } }
  G.r=t; G.moved=1; bpePos(G.n,t); bpeLines(g.map(function(q){ return q; }));
  if(k==='ph'){ it.ph.r=bptBox(t); if(it.ph.t==='s') it.ph.t='b'; } else if(G.el){ G.el.x=+t.x.toFixed(1); G.el.y=+(t.y+(G.el.t==='line'?10:0)).toFixed(1); G.el.w=+t.w.toFixed(1); if(/^(box|img)$/.test(G.el.t)) G.el.h=+t.h.toFixed(1); } else { var c=it.ly.b[k]; if(k==='t'){ var ph=BPE.B.ph, m=t.y+t.h/2; if(ph&&ph.w*ph.h>17e4&&m>ph.y+8&&m<ph.y+ph.h-8&&t.x+t.w/2>ph.x&&t.x+t.w/2<ph.x+ph.w) c.ov=1; else delete c.ov; } c.x=t.x; c.y=t.y; c.w=t.w; delete c.ty; delete c.hw; delete c.hx; } bpeLv(G);
}
function bpeLv(G){ bpeLive(function(){ return bpeRender(JSON.parse(JSON.stringify(G.it)),{pg:BPE.R.pg-BPE.R.from+1,hole:G.gh&&(G.m==='mv'||G.k==='ph')?G.k:null,pr:G.el?null:G.k,q:.7}); },function(r){ if(BPE.G!==G) return; G.R=r.R; bpeShow(r); if(r.R.free){ var s=r.R.s; BKL_K.concat('ph').forEach(function(q){ var n=q!==G.k&&s[q]&&document.querySelector('#bpe-ov .bpe-b[data-k="'+q+'"]'); if(n) bpePos(n,q==='ph'?s[q]:Object.assign({},s[q],{h:Math.min(s[q].h,BPT_H-s[q].y-6)})); }); if(G.m!=='mv'&&G.k!=='ph'&&s[G.k]) bpePos(G.n,s[G.k]); } }); }
function bpeEnd(G,no){
  var S=BPE; bpeLines(); if(!G.moved||no){ S.G=null; bpePaint(); done(); return; } var it=G.it;
  bpeLive(function(){ return bpeRender(JSON.parse(JSON.stringify(it)),{pg:S.R.pg-S.R.from+1,pr:G.el?null:G.k}); },function(r){ S.R=r.R; bpeShow(r); if(r.R.free&&it.ly){ bklKeep(it.ly,r.R.s,G.k); if(it.ph&&it.ph.r&&r.R.s.ph) it.ph.r=bptBox(r.R.s.ph); } }).then(function(){ if(S!==BPE||!S.on) return; S.G=null; done(); var L={mv:'Déplacé : ',pan:'Cadrage : '}[G.m]||'Taille : '; bpePut(L+bpeNm(G.k),function(o){ if(it.ly) o.ly=it.ly; if(it.ph) o.ph=it.ph; }); if(S.R) bpeOv(); });
  function done(){ if(G.gh) G.gh.remove(); G.n.classList.remove('mv'); var o=document.getElementById('bpe-ov'); if(o) o.classList.remove('dr'); }
}
function bpeBind(st){
  var P={}, G=null, two=null, lp=0, tap=0; function off(){ clearTimeout(lp); lp=0; } function k1(){ return BPT_W/Math.max(1,BPE.w*BPE.v.s); } function at(e){ var q=document.getElementById('bpe-pg').getBoundingClientRect(); return {x:(e.clientX-q.left)*k1(),y:(e.clientY-q.top)*k1()}; }
  st.onpointerdown=function(e){
    if(e.button>0||BPT.mn||e.target.closest('.bpe-pn,.bpt-add')) return; e.preventDefault(); P[e.pointerId]=[e.clientX,e.clientY]; try{ st.setPointerCapture(e.pointerId); }catch(x){} var K=Object.keys(P);
    if(K.length===2){ off(); if(G&&G.on) return; G=null; var a=P[K[0]], b=P[K[1]]; two={d:Math.max(30,Math.hypot(a[0]-b[0],a[1]-b[1])),s:BPE.v.s,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,v:Object.assign({},BPE.v)}; return; } if(K.length>2||BPE.G) return;
    var n=e.target.closest('.bpe-b'), cn=e.target.getAttribute('data-c');
    // le rond d'un coin déborde sur le bloc voisin : loin du rond, c'est le voisin qu'on touche
    if(cn&&n){ var r0=n.getBoundingClientRect(), cx0=/w/.test(cn)?r0.left:r0.right, cy0=/n/.test(cn)?r0.top:r0.bottom, out=function(r){ return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom; }; if(Math.hypot(e.clientX-cx0,e.clientY-cy0)>13&&out(r0)){ var o0=[].slice.call(document.querySelectorAll('#bpe-ov .bpe-b')).filter(function(q){ return q!==n&&!out(q.getBoundingClientRect()); }).pop(); if(o0&&o0.getAttribute('data-k')!=='ph'){ n=o0; cn=null; } } }
    G={x:e.clientX,y:e.clientY,n:n,k:n&&n.getAttribute('data-k'),m:cn||'mv',tch:e.pointerType!=='mouse',at0:at(e),v:Object.assign({},BPE.v)}; if(!n) return; n.focus({preventScroll:true}); if(G.k==='ph') try{ if(bktUses(bkGet())) bptCk((bptRec(BPE.id)||{}).image); }catch(x){}
    off(); lp=setTimeout(function(){ lp=0; if(!G||G.on) return; var g=G; G=null; P={}; try{ if(navigator.vibrate) navigator.vibrate(12); }catch(x){} BPT.up=1; bpeMenu(g.k,g.x,g.y); },480); };
  st.onpointermove=function(e){
    if(!P[e.pointerId]) return; P[e.pointerId]=[e.clientX,e.clientY]; if(two){ var K=Object.keys(P); if(K.length<2) return; var a=P[K[0]], b=P[K[1]], s=Math.max(1,Math.min(4,two.s*Math.hypot(a[0]-b[0],a[1]-b[1])/two.d)), q=st.getBoundingClientRect(), cx=two.x-q.left, cy=two.y-q.top, z=s/two.s; BPE.v={s:s,x:(a[0]+b[0])/2-q.left-(cx-two.v.x)*z,y:(a[1]+b[1])/2-q.top-(cy-two.v.y)*z}; bpeView(); return; }
    if(!G) return; var dx=e.clientX-G.x, dy=e.clientY-G.y; if(!G.on){ if(Math.hypot(dx,dy)<(G.tch?8:4)) return; off(); if(!G.n){ G.on=2; } else { var r=BPE.B[G.k]; if(r&&r.k){ bpeSel(G.k); G.n.classList.remove('no'); void G.n.offsetWidth; G.n.classList.add('no'); toast(bpeNm(G.k)+' : ouvre le cadenas pour déplacer ce bloc','info'); G=null; return; } if(!BPE.R||!bpeStart(G)){ G=null; return; } G.on=1; BPE.G=G; } }
    if(G.on===2){ if(BPE.v.s>1.01){ BPE.v.x=G.v.x+dx; BPE.v.y=G.v.y+dy; bpeView(); } return; } bpeMove(G,dx*k1(),dy*k1(),e.shiftKey); };
  function up(e){ if(!P[e.pointerId]) return; delete P[e.pointerId]; off(); if(two){ if(!Object.keys(P).length){ two=null; if(Math.abs(BPE.v.s-(BPE.qs||1))>.25){ BPE.qs=BPE.v.s; bpePaint(); } } G=null; return; } var g=G; G=null; if(!g) return; if(g.on===1){ bpeEnd(g,e.type==='pointercancel'); return; } if(g.on===2||e.type==='pointercancel') return; if(!g.n){ bpeSel(null); return; } bpeSel(g.k); }
  st.onpointerup=st.onpointercancel=up; st.oncontextmenu=function(e){ e.preventDefault(); var n=e.target.closest('.bpe-b'); off(); if(!n||BPT.mn||BPT.up) return; G=null; P={}; bpeMenu(n.getAttribute('data-k'),e.clientX,e.clientY); };
  st.onwheel=function(e){ if(!(e.ctrlKey||e.metaKey)){ if(BPE.v.s>1.01){ e.preventDefault(); BPE.v.x-=e.deltaX; BPE.v.y-=e.deltaY; bpeView(); } return; } e.preventDefault(); var q=st.getBoundingClientRect(), s0=BPE.v.s, s=Math.max(1,Math.min(4,s0*Math.exp(-e.deltaY*.004))), cx=e.clientX-q.left, cy=e.clientY-q.top; BPE.v={s:s,x:cx-(cx-BPE.v.x)*s/s0,y:cy-(cy-BPE.v.y)*s/s0}; bpeView(); clearTimeout(BPE.zt); BPE.zt=setTimeout(function(){ if(BPE.on) bpePaint(); },300); };
}
// ══ APPUI LONG DANS L'APERÇU ══ ouvre la recette et, tout de suite, les options du texte ou de la photo touchés
function bpeLong(go,x,y){
  var p=[].slice.call(document.querySelectorAll('#bka-pg .bka-1')).indexOf(go.closest('.bka-1'))+1, e=bksEntry(p)||bpeDuo(p,{clientX:x}), b=bkGet(), g=(BKS.ranges||[]).find(function(r){ return p>=r.from&&p<=r.to; }), q=go.getBoundingClientRect(), fx=(x-q.left)/q.width, fy=(y-q.top)/q.height; if(!e||e.k==='rec'&&!bkPg(b,e.id)||bk2Frozen()) return false;
  BPT.up=0; if(e.k==='rec'&&bksDef(b).tbl) bpeOpen(e.id); else bzOpen(e,g?p-g.from+1:1); if(!BPE.on||BKS.fm==='duo'||g&&g.rot) return true; var S=BPE, n=0; if(g&&p>g.from) S.pg=p-g.from+1;
  (function wait(){ if(S!==BPE||!S.on||S.G||S.sel||BPT.mn||++n>80) return; if(!S.B||S.run){ setTimeout(wait,60); return; } var X=fx*BPT_W, Y=fy*BPT_H, K=Object.keys(S.B).filter(function(k){ var r=S.B[k]; return X>=r.x-6&&X<=r.x+r.w+6&&Y>=r.y-6&&Y<=r.y+r.h+6; }).sort(function(a,c){ return S.B[a].w*S.B[a].h-S.B[c].w*S.B[c].h; })[0]; if(!K) return; var c=document.querySelector('#bpe-pg').getBoundingClientRect(); bpeMenu(K,c.left+fx*c.width,c.top+fy*c.height); })();
  return true;
}
(function(){
  var t=0, P=null, eat=0; function off(){ clearTimeout(t); t=0; P=null; }
  document.addEventListener('pointerdown',function(e){ off(); var g=e.target.closest&&e.target.closest('#bka-pg .bka-go'); if(!g||e.button>0||BPT.mn||BPE.on) return; P=[e.clientX,e.clientY]; t=setTimeout(function(){ var q=P; t=0; if(!q) return; P=null; if(bpeLong(g,q[0],q[1])){ eat=Date.now(); try{ if(navigator.vibrate) navigator.vibrate(12); }catch(x){} } },480); },true);
  document.addEventListener('pointermove',function(e){ if(P&&Math.hypot(e.clientX-P[0],e.clientY-P[1])>8) off(); },true); ['pointerup','pointercancel'].forEach(function(k){ document.addEventListener(k,function(){ if(eat) eat=Date.now(); off(); },true); });
  document.addEventListener('scroll',off,true);
  // le doigt se lève : ce n'est pas un toucher de plus
  document.addEventListener('click',function(e){ if(eat&&Date.now()-eat<500){ e.preventDefault(); e.stopPropagation(); } eat=0; },true);
  document.addEventListener('contextmenu',function(e){ var g=e.target.closest&&e.target.closest('#bka-pg .bka-go'); if(!g) return; e.preventDefault(); if(BPE.on||eat) return; off(); bpeLong(g,e.clientX,e.clientY); },true);
})();
// « 2 par feuille » : la moitié de feuille touchée → sa recette
function bpeDuo(p,ev){
  if(BKS.fm!=='duo'||!BKS.ranges||!BKS.ranges.length) return null; var n=BKS.ranges.reduce(function(m,r){ return Math.max(m,r.to); },1), s=bkSheets(BKS.lay,BKS.ranges,n), L=(s.list||s)[p-1], c=document.querySelectorAll('#bka-pg .bka-1')[p-1], q=c&&(c.querySelector('.bka-sh')||c).getBoundingClientRect(), i=0, P=L&&L.pages; if(!P) return null;
  if(P[1]&&ev&&ev.clientX&&q&&ev.clientX>q.left+q.width/2) i=1; var g=BKS.ranges.find(function(r){ return P[i]>=r.from&&P[i]<=r.to; }); return g?BKS.lay[g.e]:null;
}
// clavier : flèches pour déplacer, Entrée pour les options, Suppr pour une zone
document.addEventListener('keydown',function(e){
  if(!BPE.on||BPT.mn||document.querySelector('.ov.show')||/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||'')) return; var k=BPE.sel, z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(); if(z==='z'||z==='y'){ e.preventDefault(); bpeGo(z==='y'||e.shiftKey?1:-1); return; }
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); if(k) bpeSel(null); else bpeQuit(); return; } var n=e.target.closest&&e.target.closest('.bpe-b'); if(n&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); var q=n.getBoundingClientRect(); bpeMenu(n.getAttribute('data-k'),q.left+q.width/2,q.top+Math.min(q.height,160)/2); return; } if(n) k=n.getAttribute('data-k'); if(!k||!BPE.B||!BPE.B[k]) return;
  if((e.key==='Delete'||e.key==='Backspace')&&BPE.B[k].el){ e.preventDefault(); bpeSel(k); bpeDel(); return; } var s=e.altKey?1:8, d={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key]; if(!d) return; e.preventDefault(); if(BPE.B[k].k){ toast(bpeNm(k)+' : ouvre le cadenas pour déplacer ce bloc','info'); return; }
  var G=BPE.G; if(G&&!G.key) return; if(!G){ G={k:k,n:document.querySelector('#bpe-ov .bpe-b[data-k="'+k+'"]'),m:e.shiftKey?'se':'mv',key:1,kx:0,ky:0}; if(!bpeStart(G)) return; BPE.G=G; } G.kx+=d[0]; G.ky+=d[1]; bpeMove(G,G.kx,G.ky); clearTimeout(BPE.kt); BPE.kt=setTimeout(function(){ if(BPE.G===G) bpeEnd(G); },600);
},true);
(function(){
  // le livre derrière attend la fermeture ; chaque changement est noté dans l'historique
  var _s=bkSave; bkSave=function(b){ var r=_s.apply(this,arguments); if(BPE.on&&b&&b.id===BPE.b){ clearTimeout(BPE.st); BPE.st=setTimeout(bpeSync,0); } return r; };
  var _d=bksDraw; bksDraw=function(){ if(BPE.on) return; return _d.apply(this,arguments); };
  // aperçu : toute la page s'ouvre d'un toucher, rien d'autre à attraper
  var _t=bksTools; bksTools=function(x,p,e){ var r=_t.apply(this,arguments), g=x.querySelector('.bka-go'); if(g&&e){ var t=e.k==='rec'?'Ouvrir « '+(boLabel(e)||'')+' »':e.k==='cover'?'Ouvrir la couverture':'Ouvrir « '+(boLabel(e)||'cette page')+' »'; if(t){ g.title=t; g.setAttribute('aria-label','Page '+p+' : '+t); } } return r; };
  var _o=bksOpen; bksOpen=function(p){ var e=bksEntry(p)||bpeDuo(p,window.event), b=bkGet(), g; if(!e) return; if(e.k==='rec'&&!bkPg(b,e.id)) return _o.apply(this,arguments); if(e.k==='rec'&&bksDef(b).tbl){ bpeOpen(e.id); return; } g=(BKS.ranges||[]).find(function(r){ return p>=r.from&&p<=r.to; }); bzOpen(e,g&&BKS.fm!=='duo'?p-g.from+1:1); };
})();
