// ══ LIVRE : COUVERTURE PLUS LIBRE ══════════════════════════════════════
// cover.tp : place du titre (h haut, m milieu, b bas, g/d bandeau à gauche ou à
// droite) ; cover.z : photo agrandie et déplacée {s, x, y}, x et y en part du
// cadre. Chaque style garde sa composition ; sans réglage, rien ne change.
var BKC={z:null,arm:null,fr:null};
var BKC_TP={edition:'hmb',ble:'gd',nuit:'hb',feuillete:'hb',gouter:'hmb',stage:'hb',gerbe:'hb',livret:'hb',cahier:'hb',cosmos:'hb',carnet:'hmb',encres:'hmb'}, BKC_DF={edition:'b',ble:'d',gouter:'m',cosmos:'b'}, BKC_N={h:'En haut',m:'Au milieu',b:'En bas',g:'À gauche',d:'À droite'};
function bkcK(b){ var c=b.cover||{}, D=bksDef(b); return !D.tbl?'':c.img&&c.full?(c.full==='seul'?'seul':'plein'):D.m||D.k; }
function bkcTps(b){ var k=bkcK(b); return k==='plein'?'hmb':BKC_TP[k]||''; }
function bkvTp(b){ var k=bkcK(b), t=(b.cover||{}).tp, L=bkcTps(b); return t&&L.indexOf(t)>=0?t:k==='plein'?'b':BKC_DF[k]||'h'; }
(function(){
  var _c=bksCover; bksCover=function(doc,F,b){ var z=(b.cover||{}).z; BKC.arm=z||{s:1,x:0,y:0,nul:1}; var hs=window.BK_HITS, n0=hs?hs.length:0; try{ var r=_c.apply(this,arguments); if(hs&&BK_ST&&bkcOk(b)){ var vf=BK_ST.vif&&!/^(plein|seul)$/.test(bkcK(b)), f=vf?{x:0,y:0,w:595.28,h:841.89}:BKC.arm?null:BKC.fr; if(f) hs.splice(n0,0,{p:doc.getNumberOfPages(),t:'cph',x:Math.max(0,f.x),y:Math.max(0,f.y),w:Math.min(595.28,f.w),h:Math.min(841.89,f.h),v:''}); } return r; } finally{ BKC.arm=BKC.z=null; } };
  // première image de la couverture : c'est la photo réglable
  var _i=bksImg; bksImg=function(doc,src,x,y,w,h,ent){
    var Z=BKC.arm; if(!Z) return _i.apply(this,arguments); BKC.arm=null; BKC.fr={x:x,y:y,w:w,h:h}; if(Z.nul) return _i.apply(this,arguments);
    if(MB.al[src]&&BK_ST&&BK_ST.mar&&BK_ST.page){ BKC.z=Z; try{ return _i.apply(this,arguments); } finally{ BKC.z=null; } }
    try{ var p=doc.getImageProperties(src), co=!!(BKD_SZ[src]&&BKD_SZ[src].co), fd=co||!!(BKD_SZ[src]&&BKD_SZ[src].fd), en=(ent||co)&&fd, s=(en?Math.min:Math.max)(w/p.width,h/p.height)*(fd?Z.s||1:Math.max(1,Z.s||1)), iw=p.width*s, ih=p.height*s, fo=!en&&BKD_FO[src]||[.5,.5], X=(w-iw)*fo[0]+(Z.x||0)*w, Y=(h-ih)*fo[1]+(Z.y||0)*h;
      if(!fd){ X=Math.min(0,Math.max(w-iw,X)); Y=Math.min(0,Math.max(h-ih,Y)); } X+=x; Y+=y; if(en&&(BK_ST.m||BK_ST.k)==='nuit'){ x=0; w=595.28; }
      if(fd){ var k=bkdTk(BK_ST).split('+'); doc.setFillColor.apply(doc,k[1]==='l'?[255,255,255]:BKD_BG[k[0]]||[255,255,255]); if(!en) doc.rect(x,y,w,h,'F'); if((BK_ST.m||BK_ST.k)==='feuillete'){ w+=x; x=0; } }
      doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath(); doc.addImage(src,p.fileType,X,Y,iw,ih,undefined,'FAST'); doc.restoreGraphicsState(); return true; }catch(e){ return false; } };
  var _k=soinKey; soinKey=function(b){ var c=b.cover||{}; return _k(b)+'|'+(c.tp||'')+JSON.stringify(c.z||''); };
  var _h=bkCovHTML; bkCovHTML=function(b){ var h=_h.apply(this,arguments); if(!bkcOk(b)) return h; return h.replace('<div class="re-lb">Logo</div>','<button type="button" class="btn btn-ghost btn-sm bkt-b" onclick="bkcOpen()">'+ic('edit')+' Placer le titre et la photo</button><div class="re-lb">Logo</div>'); };
  // autre photo : on repart d'un cadrage neuf
  var _s=bkCovSet; bkCovSet=function(k,v){ if(k==='auto'||k==='img'){ var b=bkGet(); if(b.cover&&(b.cover.z||k==='img'&&b.cover.m)){ delete b.cover.z; if(k==='img'){ delete b.cover.m; delete b.cover.e; } bkSave(b); } } return _s.apply(this,arguments); };
})();
// une photo sur la couverture, dans un style qui la place
function bkcOk(b){ var c=b.cover||{}, k=bkcK(b); return !!k&&(!!c.img||c.auto!=='non'&&bkdBook(b).length>0&&(!!c.auto||bksPhoto(b)!=='n'||!bksDef(b).vif)); }
function bkcOpen(){
  var b=bkGet(); if(bk2Frozen()||!bkcOk(b)) return; var c=JSON.parse(JSON.stringify({tp:b.cover&&b.cover.tp||'',z:b.cover&&b.cover.z||{s:1,x:0,y:0}}));
  BKC.cur={b:b,tp:c.tp,z:c.z,was:JSON.stringify([bkvTp(b),c.z]),fd:bksDef(b).k==='cosmos'||bktUses(b)};
  var ov=document.getElementById('m-bkcov'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkcov'; document.body.appendChild(ov); }
  ov.innerHTML='<div class="modal bkt-m" role="dialog" aria-modal="true" aria-labelledby="bkc-t"><div class="m-hdr"><h3 id="bkc-t">Placer le titre et la photo</h3><button type="button" class="m-x" onclick="bkcClose()" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body"><div class="bkc-f" id="bkc-f" tabindex="0" role="application" aria-label="Couverture : fais glisser la photo, ou utilise les flèches du clavier"><img id="bkc-i" alt="" draggable="false"><span class="bo-bz" id="bkc-w"></span></div><div class="bkt-bar" id="bkc-bar"></div></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="bkcClose()">Annuler</button><button type="button" class="btn btn-gold btn-full" onclick="bkcSave()">'+ic('check')+' Enregistrer</button></div></div>';
  openMod('m-bkcov'); bkcBar(); bkcDraw(); bkcBind(document.getElementById('bkc-f'));
}
function bkcTry(){ var C=BKC.cur; return Object.assign({},C.b,{cover:Object.assign({},C.b.cover||{},{tp:C.tp,z:C.z})}); }
function bkcBar(){
  var C=BKC.cur, b=bkcTry(), L=bkcTps(b).split('').filter(Boolean), t=bkvTp(b), solo=bkcK(b)==='seul';
  var CU=bkGet(), nt=(CU.title||'').trim(); document.getElementById('bkc-bar').innerHTML='<div class="bkc-2"><button type="button" class="btn btn-ghost btn-sm" onclick="bkcTxt()">'+ic('edit')+' '+(nt?'Changer le titre':'Donner un titre')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="bkcOpt(this)">'+ic('dots')+' Options de la photo</button></div>'+(L.length?'<div class="bka-lb">'+(L[0]==='g'?'Bandeau du titre':'Titre')+'</div><div class="seg bka-seg" role="group" aria-label="Place du titre">'+L.map(function(k){ return '<button type="button" class="'+(t===k?'on':'')+'" aria-pressed="'+(t===k)+'" onclick="bkcTp(\''+k+'\')">'+BKC_N[k]+'</button>'; }).join('')+'</div>':'')+
    '<div class="bka-lb">Photo</div><div class="bkt-l"><label class="bkt-r"><span>Taille</span><input type="range" id="bkc-s" min="'+(C.fd?50:100)+'" max="300" step="5" value="'+Math.round(C.z.s*100)+'" oninput="bkcZ(this.value/100)" aria-label="Taille de la photo"></label><button type="button" class="btn btn-ghost btn-sm" onclick="bkcReset()">Recentrer</button></div><p class="bka-hint">Fais glisser la photo sur la couverture pour la déplacer'+(C.fd?'.':'. Si elle ne bouge pas dans un sens, agrandis-la d’abord.')+'</p>';
}
function bkcTxt(){ bpeTxt({t:'Titre du livre',v:(bkGet().title||'').trim(),one:1,f:function(v){ bksEditSave({t:'bt'},v); }}); }
function bkcOpt(el){ var q=el.getBoundingClientRect(); bptMenu('',{x:0,y:0,w:300,h:300},q.left+q.width/2,q.bottom); }
// le livre a changé pendant que la fenêtre est ouverte (titre, fond enlevé, photo remplacée…)
(function(){ var _s=bkSave; bkSave=function(b){ var r=_s.apply(this,arguments), C=BKC.cur, m=document.getElementById('m-bkcov'); if(C&&b&&b.id===C.b.id&&m&&m.classList.contains('show')) setTimeout(function(){ if(BKC.cur!==C) return; C.b=bkGet(); if(!bkcOk(C.b)){ BKC.cur=null; closeMod('m-bkcov'); return; } C.fd=bksDef(C.b).k==='cosmos'||bktUses(C.b); bkcBar(); bkcDraw(); },0); return r; }; })();
function bkcTp(k){ BKC.cur.tp=k; bkcBar(); bkcDraw(); }
function bkcZ(s){ var C=BKC.cur, z=C.z; z.s=Math.max(C.fd?.5:1,Math.min(3,s)); bkcLim(); bkcDraw(); }
function bkcReset(){ BKC.cur.z={s:1,x:0,y:0}; bkcBar(); bkcDraw(); }
function bkcLim(){ var z=BKC.cur.z, m=.45+Math.max(0,z.s-1)*.7; z.x=Math.max(-m,Math.min(m,z.x)); z.y=Math.max(-m,Math.min(m,z.y)); }
// toujours la dernière demande : pas de file d'attente pendant le glissé
function bkcDraw(){
  var C=BKC.cur; if(!C) return; if(C.run){ C.more=true; return; } C.run=true; C.more=false; var w=document.getElementById('bkc-w'); if(w) w.classList.add('on');
  SO.q=SO.q.catch(function(){}).then(function(){ return soinDraw(bkNorm(bkcTry()),1.1); }).then(function(u){ var i=document.getElementById('bkc-i'); if(BKC.cur===C&&i) i.src=u; },function(e){ if(window.console) console.warn('couverture',e); }).then(function(){ C.run=false; if(BKC.cur!==C) return; if(C.more) bkcDraw(); else { w=document.getElementById('bkc-w'); if(w) w.classList.remove('on'); } });
}
function bkcMv(dx,dy){ var C=BKC.cur, r=document.getElementById('bkc-i').getBoundingClientRect(), f=BKC.fr&&!bksDef(C.b).vif?BKC.fr:{w:595.28,h:841.89}, k=595.28/Math.max(1,r.width); C.z.x+=dx*k/f.w; C.z.y+=dy*k/f.h; bkcLim(); bkcDraw(); }
function bkcBind(el){
  var P={}, d0=0, s0=1, lp=0, x0=0, y0=0; function off(){ clearTimeout(lp); lp=0; } el.oncontextmenu=function(e){ e.preventDefault(); if(!BPT.mn&&!BPT.up){ off(); P={}; bptMenu('',{x:0,y:0,w:300,h:300},e.clientX,e.clientY); } }; el.onpointerdown=function(e){ if(e.button>0) return; off(); x0=e.clientX; y0=e.clientY; if(!Object.keys(P).length) lp=setTimeout(function(){ lp=0; P={}; BPT.up=1; bptMenu('',{x:0,y:0,w:300,h:300},x0,y0); },480); e.preventDefault(); el.focus({preventScroll:true}); try{ el.setPointerCapture(e.pointerId); }catch(x){} P[e.pointerId]=[e.clientX,e.clientY]; var K=Object.keys(P); if(K.length===2){ d0=Math.hypot(P[K[0]][0]-P[K[1]][0],P[K[0]][1]-P[K[1]][1]); s0=BKC.cur.z.s; } };
  el.onpointermove=function(e){ var o=P[e.pointerId], C=BKC.cur; if(!o||!C) return; if(lp){ if(Math.hypot(e.clientX-x0,e.clientY-y0)<7) return; off(); } P[e.pointerId]=[e.clientX,e.clientY]; var K=Object.keys(P); if(K.length===2){ var d=Math.hypot(P[K[0]][0]-P[K[1]][0],P[K[0]][1]-P[K[1]][1]); bkcZ(s0*d/Math.max(20,d0)); var i=document.getElementById('bkc-s'); if(i) i.value=Math.round(C.z.s*100); return; } bkcMv(e.clientX-o[0],e.clientY-o[1]); };
  el.onpointerup=el.onpointercancel=function(e){ off(); delete P[e.pointerId]; }; el.onwheel=function(e){ e.preventDefault(); bkcZ(BKC.cur.z.s*Math.exp(-e.deltaY*.001)); document.getElementById('bkc-s').value=Math.round(BKC.cur.z.s*100); };
  el.onkeydown=function(e){ var k={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key]; if(k){ e.preventDefault(); bkcMv(k[0],k[1]); } };
}
function bkcClose(){ var C=BKC.cur; function out(){ BKC.cur=null; closeMod('m-bkcov'); } if(!C||JSON.stringify([bkvTp(bkcTry()),C.z])===C.was) return out(); gfAsk({title:'Garder tes changements\u00a0?',html:'<p>La couverture a été modifiée.</p>',btn:[{t:'Enregistrer',c:'btn-gold',f:bkcSave},{t:'Quitter sans enregistrer',f:out}]}); boTop('m-gf'); }
function bkcSave(){ var C=BKC.cur, b=bkGet(), z; if(!C||!b.id) return; z=C.z; b.cover=Object.assign({},b.cover||{}); if(C.tp) b.cover.tp=C.tp; else delete b.cover.tp; if(Math.abs(z.s-1)<.01&&Math.abs(z.x)<.004&&Math.abs(z.y)<.004) delete b.cover.z; else b.cover.z={s:+z.s.toFixed(3),x:+z.x.toFixed(4),y:+z.y.toFixed(4)}; BKC.cur=null; bkSave(b); closeMod('m-bkcov'); bkCovRefresh(); bksRe0(); toast('Couverture enregistrée','ok'); }
