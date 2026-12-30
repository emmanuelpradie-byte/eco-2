// ══ LIVRE : TOUCHER LA PHOTO DANS L'APERÇU ═════════════════════════════
// Sur la page : on déplace la photo au doigt, on tire ses coins, et le texte se
// range autour en direct. Un appui long (ou clic droit, ou les trois points)
// ouvre les options. Place gardée dans ph.r = {x, y, w, h}, en points de la page.
// Sans photo : un cadre « Ajouter une photo », visible seulement dans l'aperçu.
var BPT={sel:null,run:null,more:null,g:null,t0:0}, BPT_HOLE=false, BPT_W=595.28, BPT_H=841.89;
function bptBox(r){ var w=Math.max(64,Math.min(BPT_W,r.w)), h=Math.max(64,Math.min(BPT_H,r.h)), f=function(v){ return Math.round(v*10)/10; }; return {x:f(Math.max(0,Math.min(BPT_W-w,r.x))),y:f(Math.max(0,Math.min(BPT_H-h,r.y))),w:f(w),h:f(h)}; }
// « Annuler » ne remet que ce que le geste a changé : le reste, modifié entre-temps, est gardé
function bptBack(was,aft,cur){
  var J=JSON.stringify, P=function(o){ return !!o&&typeof o==='object'&&!Array.isArray(o); }, cl=function(v){ return JSON.parse(J(v)); };
  function kid(x){ return P(x)?(x.k||'')+'|'+(x.id||''):J(x); }
  function list(w,a,c){ var M={}; a.forEach(function(x){ M[kid(x)]=x; }); w.forEach(function(x,i){ var k=kid(x), y=M[k], z=c.find(function(q){ return kid(q)===k; }); if(y&&z&&P(x)) obj(x,y,z); else if(!y&&!z) c.splice(Math.min(i,c.length),0,cl(x)); }); for(var i=c.length-1;i>=0;i--){ var k=kid(c[i]); if(M[k]&&!w.some(function(x){ return kid(x)===k; })) c.splice(i,1); } }
  function obj(w,a,c){ Object.keys(Object.assign({},w,a)).forEach(function(k){ if(k==='updatedAt'||J(w[k])===J(a[k])) return; if(P(w[k])&&P(a[k])&&P(c[k])) return obj(w[k],a[k],c[k]); if((k==='items'||k==='layout'||k==='chapters'||k==='texts')&&Array.isArray(w[k])&&Array.isArray(a[k])&&Array.isArray(c[k])) return list(w[k],a[k],c[k]); if(w[k]===undefined) delete c[k]; else c[k]=cl(w[k]); }); }
  obj(was,aft,cur); return cur;
}
function bptUndo(t,was,id){ var g=function(){ return bkAll().find(function(x){ return x.id===id; }); }, aft=JSON.stringify(g()||null); toastUndoIc(t,function(){ var c=g(); if(!c) return; bkSave(bptBack(JSON.parse(was),JSON.parse(aft)||{},c)); if(BK.cur===id){ bksRe0(); bksLive(true); } },'check'); }
function bptPg(p){ var x=document.querySelectorAll('#bka-pg .bka-1')[p-1]; return x&&x.querySelector('.bka-sh'); }
function bptRec(id){ return bkWith(bkGet(),function(){ return bkR(id); }); }

// ── une seule recette, dessinée comme dans le livre : assez vite pour suivre le doigt ──
function bptDraw(b,id,p,ph,o){
  var it=bkGetItem(b,id), g=bmvG(p), z=Object.assign({},b,{items:[Object.assign({},it,{ph:ph})],cover:{auto:'non'}}), js=window.jspdf?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  return js.then(function(){ return bkExtImages(z); }).then(function(ext){
    var L=[], i, _l=bkLayout, h=window.BK_HITS; for(i=1;i<g.from;i++) L.push({k:'blank',id:'v'+i}); L.push({k:'rec',id:id}); bkLayout=function(){ return L; }; BPT_HOLE=!!o.hole; window.BK_HITS=null;
    try{ return bkWith(z,function(){ return bkPdf(z,bkExpand(z,bkSorted(z)),{ret:true,ext:ext}); }); } finally{ bkLayout=_l; BPT_HOLE=false; BK_AUTO={}; window.BK_HITS=h; } }).then(function(r){ return bptCan(r.bytes,p,o.q||2); });
}
function bptCan(bytes,p,q){ return pdfjsLib.getDocument({data:bytes,disableAutoFetch:true,disableStream:true}).promise.then(function(d){ return d.getPage(Math.min(p,d.numPages)).then(function(pg){ var v=pg.getViewport({scale:BKS.w/BPT_W*Math.min(q,window.devicePixelRatio||1)}), c=document.createElement('canvas'); c.width=Math.ceil(v.width); c.height=Math.ceil(v.height); return pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise.then(function(){ d.destroy(); return c; }); }); }); }
// toujours la dernière demande ; fn(canvas) dès qu'elle est prête
function bptLive(job,fn){
  BPT.more=[job,fn]; if(BPT.run) return BPT.run; BPT.run=(function go(){ var m=BPT.more; BPT.more=null; if(!m) return Promise.resolve(); return m[0]().then(function(c){ m[1](c); },function(e){ if(window.console) console.warn('photo',e); }).then(go); })().then(function(){ BPT.run=null; }); return BPT.run;
}
function bptSwap(sh,c){ var o=sh&&sh.querySelector(':scope>canvas'); if(o&&c) o.replaceWith(c); }
function bptHold(){ BKS.seq++; clearTimeout(BKS.t); }   // pas de grand dessin pendant le geste

// ══ ZONES ══
(function(){
  var _t=bksTools; bksTools=function(x,p,e){
    var r=_t.apply(this,arguments), hs=x.querySelector('.bka-hs'), b=bkGet(), i, z; if(!hs||BPT.g&&BPT.g.on) return r;
    hs.querySelectorAll('.h-ph,.h-cph,.h-end,.bpt,.bpt-add').forEach(function(n){ n.remove(); }); if(b.frozen||bk2Locked()) return r; var H=(BKS.hits||[]).filter(function(q){ return q.p===p; }), tbl=bksDef(b).tbl;
    if(e&&e.k==='cover'&&p===1&&BKS.fm!=='duo'){ z=H.find(function(q){ return q.t==='cph'; }); if(z) hs.insertBefore(bptEl(z,p,''),hs.firstChild); else if(!(b.cover||{}).img&&!bkdBook(b).length) hs.appendChild(bptPlus('','',{x:20,y:20,w:0,h:0})); return r; }
    if(!e||e.k!=='rec'||BKS.fm==='duo') return r; function vrai(q){ return q.t==='ph'&&bkdHasPh(bptRec(q.id)); } z=H.find(vrai); if(z&&tbl&&bkGetItem(b,z.id)){ hs.insertBefore(bptEl(z,p,z.id),hs.firstChild); return r; }
    // recette sans photo : cadre en pointillés dans la place libre
    if(!(BKS.hits||[]).length) return r;   // aperçu pas encore redessiné
    var g=bmvG(p), R=bkR(e.id); if(!g||g.to!==p||!R||R.image==='⊛'||!recipes.some(function(q){ return q.id===e.id; })||(BKS.hits||[]).some(function(q){ return q.id===e.id&&vrai(q); })) return r; var has=bkdHasPh(R); if(has&&(!tbl||!bkGetItem(b,e.id)||bkdPlc(b,e.id).t!=='n')) return r;
    z=H.find(function(q){ return q.t==='end'; }); var y=z?z.y+26:0, h=z?Math.min(190,z.bot-y-10):0; hs.appendChild(bptPlus(e.id,has?'Remettre la photo':'',h>=74?{x:BPT_W/2-125-(z?BPT_W/2-z.x-z.w/2:0),y:y,w:250,h:h}:{x:14,y:14,w:0,h:0})); return r; };
})();
function bk2Locked(){ return !!(bkGet()||{}).frozen; }
function bptPos(n,r,rt){ if(rt){ var W=BPT_W, H=BPT_H, q=rt===90?{x:H-r.y-r.h,y:r.x}:rt===270?{x:r.y,y:W-r.x-r.w}:{x:W-r.x-r.w,y:H-r.y-r.h}; r=rt===180?{x:q.x,y:q.y,w:r.w,h:r.h}:{x:q.x*W/H,y:q.y*H/W,w:r.h*W/H,h:r.w*H/W}; } n.style.left=(r.x/BPT_W*100).toFixed(3)+'%'; n.style.top=(r.y/BPT_H*100).toFixed(3)+'%'; if(r.w) n.style.width=(r.w/BPT_W*100).toFixed(3)+'%'; if(r.h) n.style.height=(r.h/BPT_H*100).toFixed(3)+'%'; }
function bptPlus(id,t,r){ var n=document.createElement('button'); n.type='button'; n.className='bpt-add'+(r.w?'':' s'); n.innerHTML=ic(t?'image':'imgplus')+(r.w?'<span>'+(t||'Ajouter une photo')+'</span>':''); n.title=t||'Ajouter une photo'; n.setAttribute('aria-label',n.title); bptPos(n,r); n.onclick=function(){ if(t) bptShow(id); else bktAdd(id); }; return n; }
function bptEl(z,p,id){
  var n=document.createElement('div'), R=id&&bptRec(id), nm=id?(R||{}).name||'':'la couverture', b=bkGet(), full=z.w>560&&z.h>780, on=BPT.sel===(id||'cover'), k=bksDef(b).k, car=z.rt||full&&(k==='carnet'||!id);
  n.className='bpt'+(on?' on':'')+(id?'':' cv')+(full?' full':''); n.tabIndex=0; n.setAttribute('role','button'); n.setAttribute('aria-label','Photo de '+nm+' : fais-la glisser pour la déplacer, reste appuyé pour les options'); n.setAttribute('data-id',id); n.bptR={x:z.x,y:z.y,w:z.w,h:z.h}; if(z.rt) n.classList.add('rt'); bptPos(n,z,z.rt);
  n.innerHTML=(id&&!car?['nw','ne','sw','se'].map(function(c){ return '<i class="k '+c+'" data-c="'+c+'"></i>'; }).join(''):'')+'<button type="button" class="m" aria-label="Options de la photo" title="Options">'+ic('dots')+'</button>';
  // petite photo : on la prend directement ; grande : on la touche d'abord, pour pouvoir faire défiler
  if(z.h<430&&!z.rt) n.classList.add('dir'); bptBind(n,p,id); n.querySelector('.m').onclick=function(e){ e.stopPropagation(); var q=e.currentTarget.getBoundingClientRect(); bptMenu(id,n.bptR,q.right,q.bottom+6); }; return n;
}
function bptSel(k){ BPT.sel=k; document.querySelectorAll('#bka-pg .bpt').forEach(function(n){ n.classList.toggle('on',(n.getAttribute('data-id')||'cover')===k); }); }
document.addEventListener('pointerdown',function(e){ if(BPT.sel&&!BPT.mn&&!(e.target.closest&&e.target.closest('.bpt,.bpt-mn,.ov,.toast,#toast'))) bptSel(null); });

// ══ GESTES ══
function bptBind(n,p,id){
  var rt=n.classList.contains('rt'), P={}, G=null, lp=0, two=null, sh=function(){ return n.closest('.bka-sh'); }, k=function(){ return BPT_W/Math.max(1,sh().clientWidth); };
  function off(){ clearTimeout(lp); lp=0; }
  function start(m){ var b=bkGet(), it=id&&bkGetItem(b,id); if(bk2Frozen()){ G=null; return; } bptHold(); bptSel(id||'cover'); G.on=true; G.m=m; G.b=b; G.was=JSON.stringify(b); G.r=Object.assign({},n.bptR); G.r0=Object.assign({},G.r); BPT.g=G; n.classList.add('mv');
    if(!id){ G.m='cov'; G.z=Object.assign({s:1,x:0,y:0},(b.cover||{}).z||{}); G.z0=Object.assign({},G.z); return; } G.ph=Object.assign({},it&&it.ph||{}); if(m==='mv'&&G.r.w>560&&G.r.h>780){ G.m='pan'; G.f0=(G.ph.f||[.5,.5]).slice(); return; } bptGhost(n,sh(),G);
    // bande haute comme la page : soulevée, elle devient une vraie photo, sous le doigt, pour laisser sa place au texte
    if(m==='mv'&&G.r.h>560){ var c=n.getBoundingClientRect(), z=BKD_IM[(bptRec(id)||{}).image], s=z&&BKD_SZ[z.s]||{w:3,h:4}, a=Math.max(.6,Math.min(1.6,s.w/s.h)), h=Math.min(320,260/a), w=h*a, q=k(), px=G.r.x+(G.x-c.left)*q, py=G.r.y+(G.y-c.top)*q; if(!G.x&&!G.y){ px=G.r.x+G.r.w/2; py=G.r.y+G.r.h/2; } G.r={x:px-w/2,y:py-h/2,w:w,h:h}; G.r0=Object.assign({},G.r); } }
  function mv(e){ var q=k(), dx=(e.clientX-G.x)*q, dy=(e.clientY-G.y)*q; if(G.m==='cov') return bptCov(G,dx,dy,1); if(G.m==='pan'){ G.ph.f=[Math.max(0,Math.min(1,G.f0[0]-dx/BPT_W*1.6)),Math.max(0,Math.min(1,G.f0[1]-dy/BPT_H*1.6))].map(function(v){ return +v.toFixed(3); }); return bptGo(n,p,id,G); }
    var r=G.r0, t; if(G.m==='mv') t={x:r.x+dx,y:r.y+dy,w:r.w,h:r.h}; else { var l=/w/.test(G.m), u=/n/.test(G.m), fr=e.shiftKey||r.h>560&&r.h/r.w>1.9?0:r.w/r.h, w=Math.max(64,r.w+(l?-dx:dx)), h=Math.max(64,r.h+(u?-dy:dy)); if(fr){ var s=Math.max(64/Math.min(r.w,r.h),((r.w+(l?-dx:dx))/r.w+(r.h+(u?-dy:dy))/r.h)/2); s=Math.min(s,(l?r.x+r.w:BPT_W-r.x)/r.w,(u?r.y+r.h:BPT_H-r.y)/r.h); w=r.w*s; h=r.h*s; } t={x:l?r.x+r.w-w:r.x,y:u?r.y+r.h-h:r.y,w:w,h:h}; }
    bptPut(n,p,id,G,t); }
  n.onpointerdown=function(e){
    if(e.button>0||e.target.closest('.m')||BPT.mn) return; BPT.t0=Date.now(); P[e.pointerId]=[e.clientX,e.clientY]; var K=Object.keys(P); if(K.length===2&&(!G||!G.on||G.m==='mv'||G.m==='cov'||two)){ off(); if(!G) return; if(!G.on){ if(!n.classList.contains('on')&&!n.classList.contains('dir')) return; start('mv'); if(!G) return; } var a=P[K[0]], b=P[K[1]]; two={d:Math.max(30,Math.hypot(a[0]-b[0],a[1]-b[1])),r:Object.assign({},G.r),s:G.z?G.z.s:1}; return; }
    if(K.length>1) return; try{ if(bktUses(bkGet())) bptCk(id?(bptRec(id)||{}).image:(bkGet().cover||{}).img); }catch(x){} var c=e.target.getAttribute('data-c'), on=n.classList.contains('on'); G={x:e.clientX,y:e.clientY,c:c,ok:!rt&&(on||n.classList.contains('dir')||e.pointerType==='mouse'),tch:e.pointerType!=='mouse',on:false}; if(G.ok){ if(!G.tch) e.preventDefault(); try{ n.setPointerCapture(e.pointerId); }catch(x){} } n.focus({preventScroll:true});
    off(); if(!c) lp=setTimeout(function(){ lp=0; if(!G||G.on) return; var g=G; G=null; P={}; try{ if(navigator.vibrate) navigator.vibrate(12); }catch(x){} bptSel(id||'cover'); BPT.up=1; bptMenu(id,n.bptR,g.x,g.y); },480); };
  n.onpointermove=function(e){ if(!P[e.pointerId]) return; P[e.pointerId]=[e.clientX,e.clientY]; if(two&&G&&G.on){ var K=Object.keys(P); if(K.length<2) return; var a=P[K[0]], b=P[K[1]], s=Math.hypot(a[0]-b[0],a[1]-b[1])/two.d; if(G.m==='cov'){ G.z.s=two.s*s; bptCov(G,0,0); return; } if(G.m==='pan') return; var r=two.r; s=Math.max(64/Math.min(r.w,r.h),Math.min(s,BPT_W/r.w,BPT_H/r.h)); bptPut(n,p,id,G,{x:r.x+r.w*(1-s)/2,y:r.y+r.h*(1-s)/2,w:r.w*s,h:r.h*s}); return; }
    if(!G||two) return; var d=Math.hypot(e.clientX-G.x,e.clientY-G.y); if(!G.on){ if(d<(G.tch?8:4)) return; off(); if(!G.ok){ G=null; return; } start(G.c||'mv'); if(!G) return; } mv(e); };
  function up(e){ if(!P[e.pointerId]) return; delete P[e.pointerId]; off(); var g=G; if(two){ if(Object.keys(P).length) return; two=null; } G=null; if(!g) return; if(!g.on){ if(e.type==='pointerup') bptSel(id||'cover'); return; } n.classList.remove('mv'); bptEnd(n,p,id,g); }
  n.onpointerup=n.onpointercancel=up; n.oncontextmenu=function(e){ e.preventDefault(); if(BPT.mn||BPT.up) return; off(); G=null; P={}; bptSel(id||'cover'); bptMenu(id,n.bptR,e.clientX,e.clientY); };
  n.onkeydown=function(e){ if(e.target!==n) return; if(e.key==='Enter'||e.key===' '){ e.preventDefault(); var q=n.getBoundingClientRect(); bptSel(id||'cover'); bptMenu(id,n.bptR,q.left+q.width/2,q.top+Math.min(q.height,200)/2); return; } var s=e.altKey?1:8, d={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key]; if(!d||rt) return; e.preventDefault(); clearTimeout(BPT.kt); var g=BPT.g; if(!g||!g.key){ G={x:0,y:0,on:false}; start('mv'); if(!G) return; g=G; G=null; g.key=1; g.kx=g.ky=0; }
    g.kx+=d[0]; g.ky+=d[1]; if(g.m==='cov') bptCov(g,g.kx,g.ky,1); else if(g.m==='pan'){ g.ph.f=[g.f0[0]-g.kx/300,g.f0[1]-g.ky/300].map(function(v){ return +Math.max(0,Math.min(1,v)).toFixed(3); }); bptGo(n,p,id,g); } else if(e.shiftKey){ var w=Math.max(64,g.r.w+d[0]+d[1]); bptPut(n,p,id,g,{x:g.r.x,y:g.r.y,w:w,h:w*g.r0.h/g.r0.w}); g.r0=Object.assign({},g.r); g.kx=g.ky=0; } else bptPut(n,p,id,g,{x:g.r0.x+g.kx,y:g.r0.y+g.ky,w:g.r0.w,h:g.r0.h}); BPT.kt=setTimeout(function(){ n.classList.remove('mv'); bptEnd(n,p,id,g,1); },700); };
}
// la photo suit le doigt : morceau de page découpé, posé au-dessus
function bptGhost(n,sh,G){ var c=sh.querySelector(':scope>canvas'), k=c.width/BPT_W, r=G.r, g=document.createElement('canvas'); g.className='bpt-g'; g.width=Math.max(1,Math.round(r.w*k)); g.height=Math.max(1,Math.round(r.h*k)); try{ g.getContext('2d').drawImage(c,r.x*k,r.y*k,r.w*k,r.h*k,0,0,g.width,g.height); }catch(e){} n.insertBefore(g,n.firstChild); G.gh=g; }
function bptPut(n,p,id,G,t){
  var S=7, gd=[], b=G.b, mx=bksDef(b).foot==='bande'&&G.r0.x+G.r0.w<540?533:BPT_W; t.x=Math.max(0,Math.min(mx-t.w,t.x)); t.y=Math.max(0,Math.min(BPT_H-t.h,t.y)); if(t.w>mx){ t.h*=mx/t.w; t.w=mx; t.x=0; }
  if(G.m==='mv'){ if(Math.abs(t.x+t.w/2-BPT_W/2)<S){ t.x=(BPT_W-t.w)/2; gd.push(['v',50]); } else if(Math.abs(t.x-54)<S){ t.x=54; gd.push(['v',54/BPT_W*100]); } else if(Math.abs(t.x+t.w-541)<S){ t.x=541-t.w; gd.push(['v',541/BPT_W*100]); } if(Math.abs(t.y+t.h/2-BPT_H/2)<S){ t.y=(BPT_H-t.h)/2; gd.push(['h',50]); } }
  G.r=t; bptPos(n,t); bptLines(n.closest('.bka-sh'),gd); G.ph.r=bptBox(t); bptGo(n,p,id,G);
}
function bptLines(sh,L){ sh.querySelectorAll('.bpt-l').forEach(function(x){ x.remove(); }); (L||[]).forEach(function(l){ var d=document.createElement('div'); d.className='bpt-l '+l[0]; d.style[l[0]==='v'?'left':'top']=l[1]+'%'; sh.appendChild(d); }); }
function bptGo(n,p,id,G){ var ph=JSON.parse(JSON.stringify(G.ph)), sh=n.closest('.bka-sh'); if(ph.t==='n') delete ph.t; G.moved=1; bptLive(function(){ return bptDraw(G.b,id,p,ph,{hole:!!G.gh,q:1.6}); },function(c){ if(BPT.g===G) bptSwap(sh,c); }); }
function bptLim(z,fd){ z.s=Math.max(fd?.5:1,Math.min(3,z.s)); var m=.45+Math.max(0,z.s-1)*.7; z.x=Math.max(-m,Math.min(m,z.x)); z.y=Math.max(-m,Math.min(m,z.y)); return z; }
function bptCov(G,dx,dy,mv){
  var z=G.z, f=G.r0, b=G.b, fd=bksDef(b).k==='cosmos'||bktUses(b), sh=bptPg(1); if(mv){ z.x=G.z0.x+dx/f.w; z.y=G.z0.y+dy/f.h; } bptLim(z,fd); G.moved=1; var q=JSON.parse(JSON.stringify(z)), y=Object.assign({},b,{cover:Object.assign({},b.cover||{},{z:q})});
  bptLive(function(){ return soinDraw(bkNorm(y),BKS.w/BPT_W*Math.min(1.6,devicePixelRatio||1)).then(bkvImg).then(function(im){ var c=bkvCv(im.naturalWidth,im.naturalHeight); c.getContext('2d').drawImage(im,0,0); return c; }); },function(c){ if(BPT.g===G) bptSwap(sh,c); });
}
// fin du geste : la page est redessinée avec sa photo, puis le livre entier derrière
function bptEnd(n,p,id,G){
  var sh=n.closest('.bka-sh'), b=bkGet(), it; function done(){ if(BPT.g===G) BPT.g=null; if(G.gh) G.gh.remove(); bptLines(sh); } if(b.id!==G.b.id||!G.moved){ done(); bksLive(true); return; }
  if(G.m==='cov'){ b.cover=Object.assign({},b.cover||{}); var z=G.z; if(Math.abs(z.s-1)<.01&&Math.abs(z.x)<.004&&Math.abs(z.y)<.004) delete b.cover.z; else b.cover.z={s:+z.s.toFixed(3),x:+z.x.toFixed(4),y:+z.y.toFixed(4)}; bkSave(b); bptHold(); (BPT.run||Promise.resolve()).then(function(){ done(); bksLive(true); }); bptUndo('Couverture modifiée',G.was,b.id); return; }
  it=bkGetItem(b,id); if(!it){ done(); return; } var ph=JSON.parse(JSON.stringify(G.ph)); if(ph.t==='n') delete ph.t; it.ph=ph; n.bptR=ph.r||n.bptR; bkSave(b); bptHold(); bptLines(sh);
  bptLive(function(){ return bptDraw(b,id,p,ph,{}); },function(c){ bptSwap(sh,c); }).then(function(){ done(); if(!BPT.g) bksLive(true); }); bptUndo(G.m==='mv'?'Photo déplacée':G.m==='pan'?'Photo recadrée':'Taille de la photo changée',G.was,b.id);
}
(function(){ var _d=bksDraw; bksDraw=function(){ if(BPT.g) return bksLive(); return _d.apply(this,arguments); }; })();

// ══ OPTIONS (appui long) ══
function bptMenu(id,r,x,y){
  var up=BPT.up; bptMenuX(); BPT.up=up; try{ document.getElementById('toast').classList.remove('show'); }catch(e){} var b=bkGet(), c=b.cover||{}, D=bksDef(b), L=[], own=!id&&c.img, src, it, R, m, pid=id; if(bk2Frozen()) return;
  if(id){ it=bkGetItem(b,id); R=bptRec(id); if(!it||!R) return; src=R.image; m=(it.ph||{}).m; } else if(own){ src=c.img; m=c.m; } else { pid=bptCovId(b); R=pid&&bptRec(pid); it=pid&&bkGetItem(b,pid); src=R&&R.image; m=it&&(it.ph||{}).m; }
  m=bktOf(m,src); var us=bktUses(b), nk=D.k==='encres'&&b.print==='n', cut=us?!(m&&m.no)&&bptCk(src,function(){ if(BPT.mn&&BPT.mk===src) bptMenu(id,r,x,y); })!==false:!!(m&&m.y), solo=!id&&/^(plein|seul)$/.test(bkcK(b)), J=function(s){ return "'"+escJS(s||'')+"'"; }, add=function(i,t,f,cl){ L.push('<button type="button" role="menuitem" class="'+(cl||'')+'" onclick="bptMenuX();'+f+'"><span>'+t+'</span>'+ic(i)+'</button>'); }, seg=function(t,A){ L.push('<div class="sg"><small>'+t+'</small><div role="group" aria-label="'+t+'">'+A.map(function(a){ return '<button type="button" class="'+(a[2]?'on':'')+'" aria-pressed="'+!!a[2]+'" onclick="bptMenuX();'+a[1]+'">'+a[0]+'</button>'; }).join('')+'</div></div>'); };
  BPT.mr=r; BPT.mk=src; var te=bptTurned(b,id); if(te) add('undo','Remettre la page droite','bptDroit('+J(id)+')'); if(src){ add('crop','Recadrer et régler',own?"bcrOpen('')":'bcrOpen('+J(pid)+(id?',BPT.mr':'')+')'); if(!solo&&!nk){ add(cut?'image':'cutb',cut?'Remettre le fond':'Enlever le fond','bptCut('+J(own?'':pid)+','+!cut+')'); if(!cut&&id&&b.items.length>1) add('sparkle','Enlever le fond partout','bsgAll()'); if(cut) add('edit','Retoucher le détourage','bktOpen('+J(own?'':pid)+')'); } }
  if(id){ add('upload','Remplacer la photo','bktAdd('+J(id)+')'); var t=bkdPlc(b,id), fr=!!t.r; seg('Taille',[['Petite',"bptSize("+J(id)+",'s')",!fr&&t.t==='s'],['Grande',"bptSize("+J(id)+",'b')",!fr&&t.t==='b'],['Page entière',"bptSize("+J(id)+",'p')",!fr&&t.t==='p']]); if(fr){ add('undo','Remettre la place du style','bptAuto('+J(id)+')'); } if(b.items.length>1) add('grid','Même place pour toutes les recettes','bptAll('+J(id)+')'); add('trash','Retirer du livre','bptHide('+J(id)+')','del'); }
  else { add('upload',own?'Remplacer la photo':'Choisir une autre photo','bktAdd(\'\')'); var tp=bkcTps(b).split('').filter(Boolean); if(tp.length>1) seg(tp[0]==='g'?'Bandeau du titre':'Titre',tp.map(function(q){ return [BKC_N[q],"bptTp('"+q+"')",bkvTp(b)===q]; })); if(c.z) add('undo','Recentrer la photo','bptTp(\'\',1)'); add('trash','Retirer la photo','bptHide(\'\')','del'); }
  var w=document.createElement('div'); w.className='bpt-mw'; w.innerHTML='<div class="bpt-mn" role="menu" aria-label="Options de la photo">'+L.join('')+'</div>'; document.body.appendChild(w); BPT.mn=w; var n=w.firstChild, h=n.offsetHeight, W=innerWidth, H=innerHeight; n.style.left=Math.max(10,Math.min(W-n.offsetWidth-10,x-n.offsetWidth/2))+'px'; var hi=y+h+14>H; n.style.top=Math.max(10,hi?Math.min(H-h-12,y-h-14>10?y-h-14:H-h-12):y+10)+'px';
  w.oncontextmenu=function(e){ e.preventDefault(); }; w.addEventListener('pointerdown',function(e){ if(e.target===w&&!BPT.up) bptMenuX(); }); w.onkeydown=function(e){ var q=[].slice.call(n.querySelectorAll('button')), i=q.indexOf(document.activeElement); if(e.key==='Escape'){ e.stopPropagation(); bptMenuX(); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); q[(i+(e.key==='ArrowDown'?1:-1)+q.length)%q.length].focus(); } }; n.querySelector('button').focus({preventScroll:true});
  // le doigt encore posé après l'appui long ne choisit rien
  if(BPT.up){ n.style.pointerEvents='none'; var free=function(){ setTimeout(function(){ BPT.up=0; n.style.pointerEvents=''; },60); window.removeEventListener('pointerup',free,true); window.removeEventListener('pointercancel',free,true); window.removeEventListener('touchend',free,true); }; window.addEventListener('pointerup',free,true); window.addEventListener('pointercancel',free,true); window.addEventListener('touchend',free,true); }
}
function bptTurned(b,id){ return (b.layout||[]).find(function(e){ return e.rot&&(id?e.k==='rec'&&e.id===id:e.k==='cover'); }); }
function bptDroit(id){ bptChg('Page remise droite',function(b){ b.layout=b.layout.map(function(e){ e=Object.assign({},e); if(id?e.k==='rec'&&e.id===id:e.k==='cover') delete e.rot; return e; }); }); }
// produit trouvé sur cette photo ? Regardé dès que le doigt se pose ; false : le fond est encore là
function bptCk(src,fn){ var e=BKD_IM[src], k=e&&(e.mk||'')+e.s.length+e.s.slice(-60), C=BPT.ck||(BPT.ck={}); if(!e) return; if(k in C) return C[k]; bkvImg(e.s0||e.s).then(function(im){ var m=null; try{ m=im&&bkvMask(im); }catch(x){} C[k]=!!m; if(!m&&fn) fn(); }); }
function bptMenuX(){ if(BPT.mn){ BPT.mn.remove(); BPT.mn=null; } BPT.up=0; }
// recette dont la photo est en couverture
function bptCovId(b){ var L=bkdBook(b), a=(b.cover||{}).auto, r=a&&L.find(function(x){ return x.id===a; }), S; if(!r&&L[0]) try{ S=BK_ST; BK_ST=bksStyle(b); var q=bkdCovPh(b)[0]; r=q&&L.find(function(x){ return x.id===q.id; }); }catch(e){} finally{ BK_ST=S; } return (r||L[0]||{}).id||''; }
function bptChg(t,fn){ var b=bkGet(), was=JSON.stringify(b); if(bk2Frozen()||fn(b)===false) return; bkSave(b); bksRe0(); bksLive(true); if(t) bptUndo(t,was,b.id); }
function bptPh(b,id,fn){ var o=bkGetItem(b,id); if(!o) return false; o.ph=Object.assign({},o.ph||{}); fn(o.ph); if(!Object.keys(o.ph).length) delete o.ph; }
function bptSize(id,t){ bptChg('Taille de la photo changée',function(b){ return bptPh(b,id,function(p){ p.t=t; delete p.r; }); }); }
function bptAuto(id){ bptChg('Place du style remise',function(b){ return bptPh(b,id,function(p){ delete p.r; delete p.p; }); }); }
function bptShow(id){ bptChg('',function(b){ return bptPh(b,id,function(p){ var g=(b.show||{}).photo; if(g==='n'||!bksPhoto(b)||bksPhoto(b)==='n') p.t='b'; else delete p.t; }); }); }
function bptHide(id){ bptChg(id?'Photo retirée du livre':'Photo retirée de la couverture',function(b){ if(id) return bptPh(b,id,function(p){ p.t='n'; }); b.cover=Object.assign({},b.cover||{}); if(b.cover.img) ['img','imgW','imgH','m','e','z','full'].forEach(function(k){ delete b.cover[k]; }); b.cover.auto='non'; }); bkCovRefresh(); }
function bptTp(k,z){ bptChg('Couverture modifiée',function(b){ b.cover=Object.assign({},b.cover||{}); if(k) b.cover.tp=k; if(z) delete b.cover.z; }); }
function bptAll(id){ bptChg('Même place pour toutes les photos',function(b){ var p=bkdPlc(b,id); b.items.forEach(function(x){ var R=bkR(x.id); if(!bkdHasPh(R)) return; bptPh(b,x.id,function(o){ if(o.t==='n'&&x.id!==id) return; if(p.t!==bksPhoto(b)||o.t) o.t=p.t; if(p.r) o.r=Object.assign({},p.r); else { delete o.r; if(p.p) o.p=p.p; else delete o.p; } }); }); }); }
// fond enlevé ou remis d'un geste ; si l'appli ne trouve pas le produit, on l'entoure au doigt
function bptCut(id,on){
  var b=bkGet(), us=bktUses(b), own=!id, c=b.cover||{}, src=own?c.img:(bptRec(id)||{}).image; if(!src) return; function put(m){ bptChg(on?'Fond enlevé':'Fond remis',function(b){ var s=bktSig(src); if(m) m.s=s; if(own){ b.cover=Object.assign({},b.cover||{}); if(m) b.cover.m=m; else delete b.cover.m; } else return bptPh(b,id,function(p){ if(m) p.m=m; else delete p.m; }); }); }
  if(!on) return put(us?{no:1}:null); toast('Je cherche le produit…','info'); bsgWait(id,true); var auto=function(){ return bkdLoad(src).then(function(){ var e=BKD_IM[src]; return e&&bkvImg(e.s0||e.s); }).then(function(im){ var m=null; try{ m=im&&BKT.auto(im); }catch(e){} if(m) return put(us?null:{y:1,t:[]}); toast('Fais le tour du produit avec ton doigt','info'); setTimeout(function(){ bktOpen(id); },500); }); };
  bsgPhoto(b,id).then(function(m){ bsgWait('',false); if(bkGet().id!==b.id) return; if(m) put(m); else auto(); },function(e){ bsgWait('',false); bsgErr(e); auto(); });
}
