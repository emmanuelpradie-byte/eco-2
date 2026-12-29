// ══ LIVRE : DÉPLACER LES PAGES DANS L'APERÇU ═══════════════════════════
// Sous chaque page : monter, descendre, « Page n » (aller à un numéro, changer
// de catégorie) et une poignée à faire glisser ; pendant le glissé, les pages
// rapetissent pour voir tout le livre. Les règles sont celles d'« Organiser »
// (bkorg.js), utilisées ici sans son écran (BO.hl).
var BMV={k:null,d:null};
if(!ICONS.grip) ICONS.grip='<circle cx="9" cy="6" r="1.1"/><circle cx="15" cy="6" r="1.1"/><circle cx="9" cy="12" r="1.1"/><circle cx="15" cy="12" r="1.1"/><circle cx="9" cy="18" r="1.1"/><circle cx="15" cy="18" r="1.1"/>';
function bmvG(p){ return BKS.fm==='duo'||!BKS.ranges?null:BKS.ranges.find(function(g){ return p>=g.from&&p<=g.to; }); }
// plan en mémoire, à partir des pages affichées
function bmvBO(){
  var b=bkGet(); BO={id:b.id,b:b,hl:true,secs:[],lay:[],n:{},pg:{},src:{},th:{},sel:{},hist:[],fut:[],extc:{},auto:BKS.auto||{},k:0,seq:0,ms:0};
  var L=BKS.lay.map(function(e,i){ return Object.assign({},e,{key:'e'+(++BO.k),o:i}); }); BKS.ranges.forEach(function(r){ if(L[r.e]) BO.n[L[r.e].key]=r.to-r.from+1; }); BO.secs=boCut(b,L); boFlat(); return L;
}
function bmvLook(i,fn){ if(BO||!BKS.lay||!BKS.ranges) return null; try{ var L=bmvBO(); return L[i]?fn(L[i],b0()):null; }catch(e){ if(window.console) console.warn(e); return null; } finally{ BO=null; } function b0(){ return BO.b; } }
// i : rang de l'élément dans BKS.lay ; fn(e) agit sur BO
function bmvRun(i,fn,foc){
  if(bk2Frozen()||BO||!BKS.lay||BKS.book!==bkGet().id) return; var id=bkGet().id, was=JSON.stringify(bkAll().find(function(x){ return x.id===id; })), b, e, a, z, L;
  try{ L=bmvBO(); e=L[i]; if(!e) return; a=BO.lay.map(function(x){ return x.key; }).join(); var tx0=boSecOf(e.key); fn(e); z=BO.lay.map(function(x){ return x.key; }).join(); if(a===z&&tx0===boSecOf(e.key)) return; b=boBook(); bmvDom(e); }
  catch(x){ if(window.console) console.error(x); toast('Déplacement impossible','err'); return; } finally{ BO=null; }
  var box=document.getElementById('bka-pg'), at=bmvAt(e); bkSave(b); try{ renderLivre(true); }catch(x){} var el=bmvEl(e.ni); if(el){ bmvTo(el,at); var f=el.querySelector('.bmv [data-d="'+foc+'"]:not(:disabled)')||el.querySelector('.bmv .n'); if(foc&&f) f.focus({preventScroll:true}); }
  toastUndoIc('« '+bmvLab(e)+' » : page '+bmvPg(e.ni),function(){ var o=JSON.parse(was); if(!bkAll().some(function(x){ return x.id===id; })) return; bkSave(o); if(BK.cur===id) renderLivre(true); },'check');
}
function bmvLab(e){ return e.k==='fam'?e.id:e.k==='anx'?BK_ANX:boLabel(e); }
function bmvPg(i){ var g=(BKS.ranges||[]).find(function(r){ return r.e===i; }); return g?g.from:''; }
function bmvEl(i){ var p=bmvPg(i), b=document.getElementById('bka-pg'); return p&&b?b.querySelectorAll('.bka-1')[p-1]:null; }
function bmvSc(){ var b=document.getElementById('bka-pg'); return bksWide()?b:document.getElementById('scroll')||document.scrollingElement; }
function bmvAt(e){ return Math.max(bksWide()?70:125,Math.min(innerHeight*.4,e.y0!=null?e.y0:120)); }
function bmvTo(el,y){ var s=bmvSc(); s.scrollTop+=el.getBoundingClientRect().top-y; }
// les pages affichées changent de place tout de suite ; elles sont redessinées ensuite
function bmvDom(e){
  var box=document.getElementById('bka-pg'), N=[].slice.call(box.querySelectorAll('.bka-1')), R=BKS.ranges, of={}, ord=[], lay=[], rg=[], p=1, f0=bmvEl(e.o); if(f0) e.y0=f0.getBoundingClientRect().top; R.forEach(function(r){ of[r.e]=N.slice(r.from-1,r.to); });
  BO.lay.forEach(function(x,i){ var P=of[x.o]||[], n=P.length; if(x.key===e.key) e.ni=i; lay.push(BKS.lay[x.o]); if(n){ rg.push(Object.assign({},R.find(function(r){ return r.e===x.o; }),{e:i,from:p,to:p+n-1})); p+=n; } ord=ord.concat(P); });
  N.forEach(function(x){ if(ord.indexOf(x)<0) x.remove(); }); ord.forEach(function(x){ box.appendChild(x); }); BKS.lay=lay; BKS.ranges=rg; BKS.hits=[]; BKS.pages=ord.length; ord.forEach(function(x,k){ var g=x.querySelector('.bka-go'); g.setAttribute('onclick','bksOpen('+(k+1)+')'); x.querySelector('small').textContent=k+1; bksTools(x,k+1,bksEntry(k+1)); });
}
function bmvStep(i,d){ bmvRun(i,function(e){ if(boPin(e.key)) boSecMove(boSecOf(e.key).id,d); else boMoveOne(BO.lay.findIndex(function(x){ return x.key===e.key; }),d); },d<0?'-1':'1'); }
// aller à un numéro, ou dans une autre catégorie
function bmvAsk(i){
  if(bk2Frozen()) return; var r=bmvLook(i,function(e){ var pin=boPin(e.key), rec=e.k==='rec', s=boSecOf(e.key); return {n:bmvLab(e),p:BO.pg[e.key][0],np:BO.np,pin:pin,ch:bkChaps(BO.b).length>0,S:pin?[]:BO.secs.filter(function(x){ return x.kind==='cat'||!rec; }).map(function(x){ return {n:x.name,on:x===s,i:BO.secs.indexOf(x)}; }),rec:rec}; }); if(!r) return;
  var m=document.getElementById('m-bmv'); if(!m){ m=document.createElement('div'); m.className='ov'; m.id='m-bmv'; } document.body.appendChild(m);
  m.innerHTML='<div class="modal" style="max-width:420px" role="dialog" aria-modal="true" aria-labelledby="bmv-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="bmv-t">'+esc(r.n)+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bmv\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body">'+
    (r.pin?'<p class="bka-hint">Cette page suit sa partie : les flèches déplacent toute la partie, avec ses recettes.</p><div class="bkd-bon" style="margin-left:0"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bmv\');bmvStep('+i+',-1)">'+ic('chev-up')+' Monter la partie</button><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bmv\');bmvStep('+i+',1)">'+ic('chev-down')+' Descendre la partie</button></div>':
    '<form class="bo-go" onsubmit="event.preventDefault();var v=+this.n.value;closeMod(\'m-bmv\');bmvPage('+i+',v)"><label for="bmv-n">Mettre à la page</label><input class="fi" id="bmv-n" name="n" type="number" inputmode="numeric" min="1" max="'+r.np+'" value="'+r.p+'"><button class="btn btn-gold btn-sm">Déplacer</button></form><div class="re-lb">'+(r.rec?r.ch?'Chapitre':'Catégorie dans ce livre':'Partie du livre')+'</div><div class="bmv-c">'+r.S.map(function(s){ return '<button type="button" class="bkf-o'+(s.on?' on':'')+'" aria-pressed="'+s.on+'" onclick="closeMod(\'m-bmv\');bmvSec('+i+','+s.i+')"><b>'+esc(s.n)+'</b></button>'; }).join('')+'</div>')+'</div></div>'; try{ document.getElementById('toast').classList.remove('show'); }catch(x){} openMod('m-bmv');
}
function bmvPage(i,n){ bmvRun(i,function(e){ boToPage([e.key],n); }); }
function bmvSec(i,s){ bmvRun(i,function(e){ if(boSecOf(e.key)!==BO.secs[s]) boMoveTo([e.key],s,BO.secs[s].items.length); }); }
(function(){
  var _t=bksTools; bksTools=function(x,p,e){
    var r=_t.apply(this,arguments), g=bmvG(p), o=x.querySelector('.bmv'), b=bkGet(); if(o&&o.contains(document.activeElement)&&g&&o.getAttribute('data-e')===String(g.e)&&o.getAttribute('data-p')===String(p)) return r; if(o) o.remove(); if(!e||!g||b.frozen||g.rot) { x.classList.remove('mvb'); return r; }
    var f=g.from===p, i=g.e, nm=esc(bmvLab(e)); x.classList.add('mvb'); o=document.createElement('div'); o.className='bmv'; o.setAttribute('data-e',i); o.setAttribute('data-p',p);
    o.innerHTML=f?'<button type="button" class="g" data-i="'+i+'" title="Glisse pour déplacer" aria-label="Déplacer « '+nm+' »">'+ic('grip')+'</button><button type="button" data-d="-1" onclick="bmvStep('+i+',-1)" title="Monter" aria-label="Monter « '+nm+' »"'+(i?'':' disabled')+'>'+ic('chev-up')+'</button><button type="button" class="n" onclick="bmvAsk('+i+')" title="Changer de page ou de catégorie">Page '+p+'</button><button type="button" data-d="1" onclick="bmvStep('+i+',1)" title="Descendre" aria-label="Descendre « '+nm+' »"'+(i<BKS.lay.length-1?'':' disabled')+'>'+ic('chev-down')+'</button>':'<span>Page '+p+'</span>';
    x.appendChild(o); return r; };
  document.addEventListener('pointerdown',function(ev){ var h=ev.target.closest&&ev.target.closest('.bmv .g'); if(!h||ev.button||BMV.d||bk2Frozen()) return; ev.preventDefault(); BMV.d={i:+h.getAttribute('data-i'),id:ev.pointerId,x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,h:h}; });
  document.addEventListener('pointermove',function(ev){ var D=BMV.d; if(!D||D.id!==ev.pointerId) return; D.x=ev.clientX; D.y=ev.clientY; if(!D.on&&Math.hypot(D.x-D.x0,D.y-D.y0)>5) bmvOn(); });
  document.addEventListener('pointerup',function(ev){ if(BMV.d&&BMV.d.id===ev.pointerId) bmvOff(true); }); document.addEventListener('pointercancel',function(ev){ if(BMV.d&&BMV.d.id===ev.pointerId) bmvOff(false); });
  document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'&&BMV.d&&BMV.d.on){ ev.preventDefault(); ev.stopPropagation(); bmvOff(false); } },true);
  document.addEventListener('touchmove',function(ev){ if(BMV.d) ev.preventDefault(); },{passive:false});
})();
function bmvOn(){
  var D=BMV.d, box=document.getElementById('bka-pg'), g=BKS.ranges.find(function(r){ return r.e===D.i; }), N=[].slice.call(box.querySelectorAll('.bka-1')); if(!g){ BMV.d=null; return; } D.on=true; D.seq=BKS.seq; D.N=N; D.pin=bmvLook(D.i,function(e){ return boPin(e.key); });
  D.end=D.i; if(D.pin) for(var j=D.i+1;j<BKS.lay.length&&['fam','chap','anx'].indexOf(BKS.lay[j].k)<0;j++) D.end=j;
  box.classList.add('mini'); box.style.setProperty('--mw',(box.clientWidth<560?74:104)+'px'); N.forEach(function(x){ x.style.setProperty('--ar',x._ar||1.414); });
  N.forEach(function(x,k){ var r=bmvG(k+1); if(r&&r.e>=D.i&&r.e<=D.end) x.classList.add('mv'); }); var el=N[g.from-1], s=bmvSc(); s.scrollTop+=el.getBoundingClientRect().top-D.y+50;
  D.m=document.createElement('div'); D.m.className='bo-mk'; box.appendChild(D.m); D.gh=document.createElement('div'); D.gh.className='bo-gh bmv-gh'; D.gh.innerHTML='<b>'+esc(bmvLab(BKS.lay[D.i]))+'</b><span></span>'; document.body.appendChild(D.gh); if(navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
  (function loop(){ if(BMV.d!==D||!D.on) return; var w=bksWide(), r=w?box.getBoundingClientRect():{top:110,bottom:innerHeight-90}, v=D.y<r.top+60?D.y-r.top-60:D.y>r.bottom-60?D.y-r.bottom+60:0; if(v) s.scrollTop+=Math.max(-18,Math.min(18,v/3)); bmvAim(); requestAnimationFrame(loop); })();
}
function bmvAim(){
  var D=BMV.d, box=document.getElementById('bka-pg'), B=box.getBoundingClientRect(), best=null, bd=1e9; D.gh.style.transform='translate('+Math.min(innerWidth-D.gh.offsetWidth-8,Math.max(8,D.x+12))+'px,'+(D.y-58)+'px)';
  D.N.forEach(function(c,k){ if(!c.isConnected) return; var r=c.getBoundingClientRect(), dy=D.y<r.top?r.top-D.y:D.y>r.bottom?D.y-r.bottom:0, dx=Math.abs(D.x-(r.left+r.right)/2), d=dy*50+dx; if(d<bd){ bd=d; best={k:k,r:r,a:D.x>(r.left+r.right)/2}; } }); if(!best) return;
  var g=bmvG(best.k+1); if(!g) return; if(best.a&&best.k+1<g.to||!best.a&&best.k+1>g.from) best.a=best.k+1-g.from>=(g.to-g.from)/2; D.t=g.e; D.a=best.a; if(D.pin){ var S=bmvPart(g.e); D.a=g.e>(S[0]+S[1])/2; }
  var q=best.r; D.m.style.cssText='left:'+((best.a?q.right+2:q.left-7)-B.left+box.scrollLeft)+'px;top:'+(q.top-B.top+box.scrollTop)+'px;height:'+q.height+'px'; var e=BKS.lay[g.e], n=e.k==='rec'?bkWith(bkGet(),function(){ return bkCatOf(bkR(e.id)); }):e.k==='fam'?e.id:''; D.gh.lastChild.textContent=(D.a?'Après':'Avant')+' « '+bmvLab(e)+' »'+(n&&e.k==='rec'?' · '+n:'');
}
function bmvPart(i){ var H=['fam','chap','anx'], a=i, z=i; while(a>0&&H.indexOf(BKS.lay[a].k)<0) a--; while(z+1<BKS.lay.length&&H.indexOf(BKS.lay[z+1].k)<0) z++; return [a,z]; }
function bmvOff(ok){
  var D=BMV.d, box=document.getElementById('bka-pg'); BMV.d=null; if(!D.on){ if(ok) bmvAsk(D.i); return; } box.classList.remove('mini'); box.querySelectorAll('.mv').forEach(function(x){ x.classList.remove('mv'); }); D.m.remove(); D.gh.remove(); BKS.w=0; bksSize();
  if(ok&&D.t!=null&&(D.t<D.i||D.t>D.end)&&BKS.lay[D.i]) bmvRun(D.i,function(e){
    var t=BO.lay.find(function(x){ return x.o===D.t; }); if(!t) return; var s=boSecOf(t.key), si=BO.secs.indexOf(s);
    if(boPin(e.key)){ var me=boSecOf(e.key), C=BO.secs.filter(function(x){ return x.kind==='cat'; }); if(me.kind!=='cat'||!C.length||me===s) return; if(s.kind!=='cat') s=s.kind==='start'?C[0]:C[C.length-1]; if(s===me) return; var aft=BO.secs[si].kind==='start'?false:BO.secs[si]!==s?true:D.a; BO.secs.splice(BO.secs.indexOf(me),1); BO.secs.splice(BO.secs.indexOf(s)+(aft?1:0),0,me); boDone(); return; }
    if(boPin(t.key)){ if(D.a) boMoveTo([e.key],si,0); else boMoveTo([e.key],si-1,BO.secs[si-1].items.length); return; }
    boMoveTo([e.key],si,s.items.findIndex(function(x){ return x.key===t.key; })+(D.a?1:0)); });
  var el=bmvEl(Math.min(D.i,BKS.lay.length-1)); if(!ok&&el) el.scrollIntoView({block:'center'});
}
