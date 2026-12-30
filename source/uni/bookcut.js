// ══ LIVRE : CORRIGER LE DÉTOURAGE AU DOIGT ═════════════════════════════
// Le produit est détouré tout seul (bkvMask). Ici, on efface un morceau resté
// autour, on remet une partie enlevée, ou on entoure le produit soi-même.
// Les traits sont gardés dans le livre : ph.m de la recette, ou cover.m pour la
// photo de couverture. {s: signature de la photo, no:1 photo entière, t:[traits],
// y:1 détourée exprès, dans un style qui garde d'habitude la photo entière}
// trait = [type e|r|l, épaisseur, x, y, x, y…], en millièmes de la photo.
var BKT={man:{},cur:null};
function bktSig(src){ return src?src.length+src.slice(-14):''; }
function bktOf(m,src){ return m&&m.s===bktSig(src)&&(m.no||m.y||m.t&&m.t.length)?m:null; }
// couleur derrière le produit, dans les styles qui gardent la photo entière
function bktBg(b){ var D=bksDef(b), k=D.m||D.k; return b.print==='l'||b.print==='n'?[255,255,255]:k==='carnet'?bksMix(D.pal.ink,[0,0,0],.25):k==='nuit'?D.page||[255,255,255]:BKD_BG[k]||[255,255,255]; }
// styles qui savent poser un produit sur leur fond, même réglés sur une autre teinte
function bktFull(b){ var D=bksDef(b), k=D.mar?'nuit_'+D.mar:D.m||D.k; return b.print!=='n'&&BKD_BG[k]&&BKD_TONE[k]?k+'+'+(b.print==='l'?'l':'c'):''; }
function bktUses(b){ var D=bksDef(b); return !!D.tbl&&(D.k==='cosmos'||/\+/.test(bkdTk(Object.assign({},D,{print:b.print,tn:b.show&&b.show.tone||''})))); }
// rejoue les traits sur un masque
function bktPlay(c,T){
  var x=c.getContext('2d'), w=c.width, h=c.height, M=Math.max(w,h)/1000; x.save(); x.lineCap=x.lineJoin='round'; x.strokeStyle=x.fillStyle='#000';
  (T||[]).forEach(function(t){ if(t[0]==='x') return bktBit(c,x,t[2],t[3]); x.globalCompositeOperation=t[0]==='e'||t[0]==='h'?'destination-out':'source-over'; x.lineWidth=Math.max(1,t[1]*M); x.beginPath(); for(var i=2;i<t.length;i+=2) x[i>2?'lineTo':'moveTo'](t[i]*w/1000,t[i+1]*h/1000); if(t[0]==='l'||t[0]==='h'){ x.closePath(); x.fill(); } else { if(t.length<5) x.lineTo(t[2]*w/1000+.01,t[3]*h/1000); x.stroke(); } }); x.restore();
}
// morceau touché : effacé en entier, sauf si c'est le produit lui-même (le plus gros)
function bktBit(c,x,px,py,dry){
  var w=c.width, h=c.height, d=x.getImageData(0,0,w,h), a=d.data, i, n=0, X=Math.round(px*w/1000), Y=Math.round(py*h/1000), st, S=new Uint8Array(w*h), L=[], R=Math.round(Math.max(w,h)*.018), at=-1, bd=1e9, j, k; for(i=3;i<a.length;i+=4) if(a[i]>40) n++;
  for(j=-R;j<=R;j++) for(k=-R;k<=R;k++){ var u=X+k, v=Y+j; if(u<0||v<0||u>=w||v>=h||a[(v*w+u)*4+3]<=40||k*k+j*j>=bd) continue; bd=k*k+j*j; at=v*w+u; } if(at<0) return false;
  st=[at]; S[at]=1; while(st.length){ i=st.pop(); L.push(i); var cx=i%w; [cx?i-1:-1,cx<w-1?i+1:-1,i-w,i+w].forEach(function(q){ if(q>=0&&q<w*h&&!S[q]&&a[q*4+3]>40){ S[q]=1; st.push(q); } }); }
  if(L.length>n*.45) return false; if(dry) return true; L.forEach(function(i){ [i,i-1,i+1,i-w,i+w].forEach(function(q){ if(q>=0&&q<w*h) a[q*4+3]=0; }); }); x.putImageData(d,0,0); return true;
}
function bktMask(im,m0,man){
  if(!man) return m0; if(man.no) return null; if(man.o) m0=null; var s=(man.o?900:380)/Math.max(im.naturalWidth,im.naturalHeight), w=m0?m0.m.width:Math.round(im.naturalWidth*s), h=m0?m0.m.height:Math.round(im.naturalHeight*s), c=bkvCv(w,h), x=c.getContext('2d',{willReadFrequently:true}), a, i, j, n=0, x0=w, y0=h, x1=0, y1=0;
  if(m0) x.drawImage(m0.m,0,0); bktPlay(c,man.t); a=x.getImageData(0,0,w,h).data;
  for(j=0;j<h;j++) for(i=0;i<w;i++) if(a[(j*w+i)*4+3]>102){ n++; if(i<x0) x0=i; if(i>x1) x1=i; if(j<y0) y0=j; if(j>y1) y1=j; }
  if(n<w*h*.004) return null; var bw=x1-x0+1, bh=y1-y0+1; return {m:c,ed:0,man:1,bl:m0?m0.bl:new Float32Array(w*h),dk:m0?m0.dk:true,f:n/(bw*bh)*Math.min(bw/bh,bh/bw),x:x0/w,y:y0/h,w:bw/w,h:bh/h};
}
// photo détourée d'office : cadrée au plus près du produit, sauf si elle a été recadrée à la main
function bktTight(man,ed){
  if(!man||!man.o||man.no||!man.t||ed&&(ed.c||ed.a||ed.q||ed.fl)) return ed; var x0=1e4, y0=1e4, x1=-1e4, y1=-1e4; man.t.forEach(function(t){ if(t[0]!=='l'&&t[0]!=='r') return; var r=t[0]==='r'?t[1]/2:0; for(var i=2;i<t.length;i+=2){ x0=Math.min(x0,t[i]-r); x1=Math.max(x1,t[i]+r); y0=Math.min(y0,t[i+1]-r); y1=Math.max(y1,t[i+1]+r); } });
  var m=Math.max(x1-x0,y1-y0)*.05; x0=Math.max(0,x0-m); y0=Math.max(0,y0-m); x1=Math.min(1000,x1+m); y1=Math.min(1000,y1+m); if(x1-x0<60||y1-y0<60||(x1-x0)*(y1-y0)>860000) return ed; return Object.assign({s:man.s},ed||{},{c:[(x0+x1)/2000,(y0+y1)/2000,(x1-x0)/1000,(y1-y0)/1000],au:1});
}
(function(){
  var _m=bkvMask; BKT.auto=_m; bkvMask=function(im){ var man=BKT.man[im.src]; if(man&&man.no) return null; var m0=null; try{ m0=_m.apply(this,arguments); }catch(e){ if(!man) throw e; } return bktMask(im,m0,man); };
  // la correction a changé : on oublie les images déjà préparées avec cette photo
  var W={}, E={}, WB=null, WF='', _l=bkdLoad;
  function net(e){ if(e.s0){ delete BKT.man[e.s]; e.s=e.s0; delete e.s0; } Object.keys(e.t||{}).forEach(function(z){ delete MB.al[e.t[z]]; }); delete e.t; delete e.fd; delete e.g; delete BKT.man[e.s]; delete BKV.cut[e.s]; var q=e.s.length+e.s.slice(-48); Object.keys(BKV.im).forEach(function(z){ if(z.indexOf(q)>=0) delete BKV.im[z]; }); }
  bkdLoad=function(src){ return _l.apply(this,arguments).then(function(r){
    var e=BKD_IM[src], wf=WF, man=W[src]||null, ed=E[src]||null, yy=man&&man.y&&!man.no&&WB, bg=yy&&!WF?WB:null, ke=ed?JSON.stringify(ed):'', k=ke+(man?JSON.stringify(man)+(yy?WF||WB:''):''); if(!e) return r; if((e.mk||'')===k) return e.pr?e.pr.then(function(){ return r; }):r; e.mk=k;   // déjà en préparation : on attend, sinon la photo sortirait avec son fond
    var me=e.pr=(e.pr||Promise.resolve()).then(function(){ net(e); var q=Promise.resolve(); if((e.ek||'')!==ke){ e.ek=ke; if(e.r0){ e.s=e.r0; delete e.r0; } delete e.ed; if(ed) q=bcrMake(e.s,ed).then(function(u){ if(u){ e.r0=e.s; e.s=u; e.ed=ed; } }); }   // photo recadrée et réglée
    return q.then(function(){ var z=e.r0&&BKD_SZ[e.r0]; if(man) BKT.man[e.s]=z&&man.t?Object.assign({},man,{t:bcrTr(man.t,ed,z.w,z.h)}):man; e.y=yy?wf:''; if(e.y) return bkdTon(src,wf).then(function(){ return r; }); if(!bg) return r;
    // style à photos entières : la photo devient le produit seul, sur le papier du style
    return bkvImg(e.s).then(function(im){ try{ var m=im&&bkvMask(im); if(!m) return r; var c=bkvCv(im.naturalWidth,im.naturalHeight), x=c.getContext('2d'); x.drawImage(im,0,0); bkdFond(c,x,im,m,bg); var u=c.toDataURL('image/jpeg',.88); e.s0=e.s; e.s=u; BKD_SZ[u]={w:c.width,h:c.height}; c.width=1; }catch(z){ if(window.console) console.warn('détourage',z); } return r; }); }); }).then(function(){ if(ed&&ed.au) [e.s].concat(Object.keys(e.t||{}).map(function(z){ return e.t[z]; })).forEach(function(u){ if(BKD_SZ[u]) BKD_SZ[u].co=1; }); if(e.pr===me) e.pr=null; return r; },function(){ if(e.pr===me) e.pr=null; return r; }); return me; }); };
  var _x=bkExtImages; bkExtImages=function(b){ W={}; E={}; try{ WB=bktUses(b)?null:bktBg(b); WF=WB?bktFull(b):''; bkWith(b,function(){ (b.items||[]).forEach(function(x){ var r=x.ph&&x.ph.m&&bkR(x.id), m=r&&bktOf(x.ph.m,r.image); if(m) W[r.image]=m; }); (b.items||[]).forEach(function(x){ var r=x.ph&&x.ph.e&&bkR(x.id), m=r&&bcrOf(x.ph.e,r.image); if(m) E[r.image]=m; }); }); var c=b.cover||{}, m=bktOf(c.m,c.img); if(m) W[c.img]=m; m=bcrOf(c.e,c.img); if(m) E[c.img]=m; var us=bktUses(b); Object.keys(W).forEach(function(s){ if(!us&&!W[s].y) return; var t=bktTight(W[s],E[s]); if(t) E[s]=t; }); }catch(e){} return _x.apply(this,arguments); };
  var _im=bkdIm; bkdIm=function(src){ var e=BKD_IM[src]; return e&&e.y&&e.t&&e.t[e.y]&&BK_ST&&BK_ST.print!=='n'?e.t[e.y]:_im.apply(this,arguments); };
  var _k=soinKey; soinKey=function(b){ var c=b.cover||{}; return _k(b)+'|'+(b.items||[]).map(function(x){ return x.ph&&(x.ph.m||x.ph.e)?JSON.stringify([x.ph.m,x.ph.e]):''; }).join('')+(c.m||c.e?JSON.stringify([c.m,c.e]):''); };
  // bouton dans « Photo » d'une recette
  var _p=bkdPhPaint; bkdPhPaint=function(){ var r=_p.apply(this,arguments), ov=document.getElementById('m-bkph'), id=bkdPhAsk.id, b=bkGet(), R=bkWith(b,function(){ return bkR(id); }), it=bkGetItem(b,id), bd=ov&&ov.querySelector('.m-body'); if(!bd||!it||!bkdHasPh(R)||bkdPlc(b,id).t==='n'||!bksDef(b).tbl) return r; var us=bktUses(b), mm=bktOf(it.ph&&it.ph.m,R.image);
    var d=document.createElement('div'); d.innerHTML='<div class="bka-lb">Découpe du produit</div><button type="button" class="btn btn-ghost bkt-b" onclick="bktOpen(\''+id+'\')">'+ic('edit')+(us||mm&&mm.y?' Corriger le détourage':' Détourer le produit')+'</button><p class="bka-hint">'+(mm?mm.no?'Cette photo reste entière.':us||mm.y?'Tu as déjà corrigé cette photo.':'':us?'':'Enlève le fond de la photo pour ne garder que le produit.')+'</p>'; var fo=bd.querySelector('.bkd-fo'), at=fo&&fo.previousElementSibling; while(d.firstChild) bd.insertBefore(d.firstChild,at); return r; };
  var _h=bkCovHTML; bkCovHTML=function(b){ var h=_h.apply(this,arguments), c=b.cover||{}; if(!bksDef(b).tbl||c.img&&c.full||!c.img&&(c.auto==='non'||!bkdBook(b).length)) return h; return h.replace('<div class="re-lb">Logo</div>','<button type="button" class="btn btn-ghost btn-sm bkt-b" onclick="bktOpen(\'\')">'+ic('edit')+(bktUses(b)?' Corriger le détourage':' Détourer le produit')+'</button><div class="re-lb">Logo</div>'); };
})();
// id de recette, ou '' : la photo de la couverture
function bktOpen(id){
  var b=bkGet(), c=b.cover||{}, own=!id&&c.img, src, man, nm; if(bk2Frozen()) return;
  if(!id&&!own){ var L=bkdBook(b), a=c.auto&&L.find(function(r){ return r.id===c.auto; }); if(!a&&L[0]) try{ var S=BK_ST; BK_ST=bksStyle(b); var q=bkdCovPh(b)[0]; a=q&&L.find(function(r){ return r.id===q.id; }); }catch(e){} finally{ BK_ST=S; } id=(a||L[0]||{}).id; }
  if(own){ src=c.img; man=c.m; nm='Couverture'; } else { var r=bkWith(b,function(){ return bkR(id); }), it=bkGetItem(b,id); if(!r||!it||!r.image) return; src=r.image; man=it.ph&&it.ph.m; nm=r.name; }
  var ed=bcrOf(own?c.e:(bkGetItem(b,id).ph||{}).e,src), z0; man=bktOf(man,src); toast('Préparation de la photo…','info');
  bkdLoad(src).then(function(){ var e=BKD_IM[src]||{s:src}; z0=BKD_SZ[e.r0||e.s]||{w:1000,h:1000}; if(!e.r0) ed=null; if(e.r0&&e.ed&&e.ed.au){ ed=null; return bkvImg(e.r0); } return bkvImg(e.s0||e.s); }).then(function(im){
    if(!im){ toast('Photo illisible','err'); return; } var m0=null; try{ m0=BKT.auto(im); }catch(e){}
    var s=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)), P=bkvCv(im.naturalWidth*s,im.naturalHeight*s), D=bksDef(b), us=bktUses(b), bg=!us?bktBg(b):D.k==='cosmos'?D.pal.beige:BKD_BG[D.mar?'nuit_'+D.mar:D.m||D.k]||[236,232,225]; P.getContext('2d').drawImage(im,0,0,P.width,P.height);
    BKT.cur={id:own?'':id,own:!!own,src:src,im:im,m0:m0,P:P,Q:bkvCv(P.width,P.height),bg:'rgb('+bg.join()+')',T:man&&man.t?bcrTr(JSON.parse(JSON.stringify(man.t)),ed,z0.w,z0.h):[],ed:ed,z0:z0,fut:[],no:!!(man&&man.no&&us),o:man&&man.o?1:0,n0:man&&man.o?man.t.filter(function(t){ return t[0]==='h'||t[0]==='l'&&!t[1]; }).length:0,tool:m0||man&&man.o?'e':'l',r:46,v:{s:1,x:0,y:0},pt:{},nm:nm,y:!us||!!(man&&man.y)}; BKT.cur.was=JSON.stringify([BKT.cur.T,BKT.cur.no]);
    bktUI(); try{ document.getElementById('toast').classList.remove('show'); }catch(e){}
  });
}
function bktUI(){
  var C=BKT.cur, ov=document.getElementById('m-bkcut'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkcut'; document.body.appendChild(ov); }
  ov.innerHTML='<div class="modal bkt-m" role="dialog" aria-modal="true" aria-labelledby="bkt-t"><div class="m-hdr"><h3 id="bkt-t">Détourage : '+esc(C.nm)+'</h3><button type="button" class="m-x" onclick="bktClose()" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body"><p class="bka-hint" id="bkt-h"></p><div class="bkt-c" id="bkt-c"><canvas id="bkt-cv" aria-label="Photo à corriger"></canvas><canvas id="bkt-lo" width="220" height="220" aria-hidden="true"></canvas></div><div class="bkt-bar" id="bkt-bar"></div></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="bktClose()">Annuler</button><button type="button" class="btn btn-gold btn-full" onclick="bktSave()">'+ic('check')+' Enregistrer</button></div></div>';
  openMod('m-bkcut'); boTop('m-bkcut'); bktBar(); bktRe(); bktFit(); bktBind(document.getElementById('bkt-cv'));
}
function bktBar(){
  var C=BKT.cur, t=function(k,l,h){ return '<button type="button" class="'+(C.tool===k&&!C.no?'on':'')+'" aria-pressed="'+(C.tool===k&&!C.no)+'" onclick="bktTool(\''+k+'\')" title="'+h+'"'+(C.no?' disabled':'')+'>'+l+'</button>'; }, i=function(f,n,l,off){ return '<button type="button" class="bo-t" onclick="'+f+'" title="'+l+'" aria-label="'+l+'"'+(off?' disabled':'')+'>'+n+'</button>'; };
  document.getElementById('bkt-bar').innerHTML='<div class="seg bka-seg" role="group" aria-label="Outil">'+t('e','Effacer','Passe sur ce qui est en trop')+t('r','Remettre','Passe sur ce qui manque')+t('l','Entourer','Fais le tour du produit')+'</div><div class="bkt-l"><label class="bkt-r"'+(C.tool==='l'||C.no?' style="visibility:hidden"':'')+'><span>Taille</span><input type="range" min="12" max="140" value="'+C.r+'" oninput="BKT.cur.r=+this.value;bktSize()" aria-label="Taille du pinceau"></label>'+i('bktUndo()',ic('undo'),'Annuler le dernier trait',C.T.length<=(C.o?C.n0:0))+i('bktRedo()',ic('redo'),'Rétablir',!C.fut.length)+i('bktZoom(.7)','−','Réduire')+i('bktZoom(1.4)','+','Agrandir')+'</div><div class="bkt-l"><label class="bk-ck"><input type="checkbox"'+(C.no?' checked':'')+' onchange="bktNo(this.checked)"> Garder la photo entière</label><span class="bkt-2"><button type="button" class="btn btn-ghost btn-sm" onclick="bsgEdit()"'+(C.run?' disabled':'')+'>'+ic('sparkle')+' '+(C.run?'Recherche…':'Automatique')+'</button><button type="button" class="btn btn-ghost btn-sm" onclick="bktReset()"'+(C.T.length||C.no?'':' disabled')+'>Recommencer</button></span></div>';
  document.getElementById('bkt-h').textContent=C.no?'La photo restera entière dans le livre, avec son fond.':C.tool==='e'?'Touche un morceau en trop pour l’enlever d’un coup, ou passe le doigt dessus. Avec deux doigts, tu agrandis.':C.tool==='r'?'Passe le doigt sur la partie du produit qui a disparu (elle est en transparence).':'Fais le tour du produit d’un seul trait : tout ce qui est dedans est gardé.';
}
function bktTool(k){ BKT.cur.tool=k; bktBar(); }
function bktNo(v){ BKT.cur.no=v; bktBar(); bktDraw(); }
function bktReset(){ var C=BKT.cur; C.fut=C.o?[]:C.T.slice().reverse(); C.T=[]; C.o=0; C.no=false; bktBar(); bktRe(); bktDraw(); }
function bktUndo(){ var C=BKT.cur; if(C.T.length<=(C.o?C.n0:0)) return; C.fut.push(C.T.pop()); bktBar(); bktRe(); bktDraw(); }
function bktRedo(){ var C=BKT.cur; if(!C.fut.length) return; C.T.push(C.fut.pop()); bktBar(); bktRe(); bktDraw(); }
// masque → produit découpé
function bktRe(live){
  var C=BKT.cur, m, x; if(!live){ var m0=C.o?null:C.m0, k=C.o?.9:.38; C.M=bkvCv(m0?m0.m.width:Math.round(C.P.width*k),m0?m0.m.height:Math.round(C.P.height*k)); if(m0) C.M.getContext('2d').drawImage(C.m0.m,0,0); bktPlay(C.M,C.T); }
  m=C.M; if(live&&live[0]!=='l'){ m=bkvCv(C.M.width,C.M.height); m.getContext('2d').drawImage(C.M,0,0); bktPlay(m,[live]); }
  x=C.Q.getContext('2d'); x.globalCompositeOperation='copy'; x.imageSmoothingQuality='high'; x.drawImage(m,0,0,C.Q.width,C.Q.height); x.globalCompositeOperation='source-in'; x.drawImage(C.P,0,0); x.globalCompositeOperation='source-over';
}
function bktFit(){ var C=BKT.cur, bx=document.getElementById('bkt-c'), cv=document.getElementById('bkt-cv'), d=Math.min(2,devicePixelRatio||1), w=bx.clientWidth, h=bx.clientHeight; C.d=d; cv.width=w*d; cv.height=h*d; var s=Math.min(w/C.P.width,h/C.P.height)*.98; C.v={s:s,x:(w-C.P.width*s)/2,y:(h-C.P.height*s)/2}; C.min=s; bktDraw(); }
function bktZoom(k,cx,cy){ var C=BKT.cur, bx=document.getElementById('bkt-c'), v=C.v, s=Math.max(C.min*.8,Math.min(C.min*9,v.s*k)); if(cx==null){ cx=bx.clientWidth/2; cy=bx.clientHeight/2; } k=s/v.s; v.x=cx-(cx-v.x)*k; v.y=cy-(cy-v.y)*k; v.s=s; bktDraw(); }
function bktDraw(){
  var C=BKT.cur, cv=document.getElementById('bkt-cv'); if(!C||!cv) return; var x=cv.getContext('2d'), v=C.v, w=C.P.width*v.s, h=C.P.height*v.s; x.setTransform(C.d,0,0,C.d,0,0); x.imageSmoothingQuality='high'; x.clearRect(0,0,cv.width,cv.height);
  if(C.no) x.drawImage(C.P,v.x,v.y,w,h); else { x.fillStyle=C.bg; x.fillRect(v.x,v.y,w,h); x.globalAlpha=.2; x.drawImage(C.P,v.x,v.y,w,h); x.globalAlpha=1; x.drawImage(C.Q,v.x,v.y,w,h); }
  if(C.li&&C.li[0]==='l'){ x.beginPath(); for(var i=2;i<C.li.length;i+=2) x[i>2?'lineTo':'moveTo'](v.x+C.li[i]*w/1000,v.y+C.li[i+1]*h/1000); x.lineWidth=4; x.strokeStyle='rgba(0,0,0,.65)'; x.stroke(); x.lineWidth=2; x.strokeStyle='#fff'; x.setLineDash([7,5]); x.stroke(); x.setLineDash([]); }
  if(C.at&&C.tool!=='l'&&!C.no){ x.beginPath(); x.arc(C.at[0],C.at[1],C.r*Math.max(w,h)/2000,0,7); x.lineWidth=3; x.strokeStyle='rgba(0,0,0,.55)'; x.stroke(); x.lineWidth=1.4; x.strokeStyle='#fff'; x.stroke(); }
  // loupe : ce qui se passe sous le doigt
  var lo=document.getElementById('bkt-lo'), on=C.li&&C.touch; lo.classList.toggle('on',!!on); if(on){ var y=lo.getContext('2d'), z=60*C.d; y.fillStyle=C.bg; y.fillRect(0,0,220,220); y.drawImage(cv,C.at[0]*C.d-z,C.at[1]*C.d-z,2*z,2*z,0,0,220,220); lo.classList.toggle('dr',C.at[0]<140&&C.at[1]<140); }
}
function bktSize(){ var C=BKT.cur, b=document.getElementById('bkt-c'); C.at=[b.clientWidth/2,b.clientHeight/2]; bktDraw(); clearTimeout(C.st); C.st=setTimeout(function(){ if(BKT.cur===C&&!C.li){ C.at=null; bktDraw(); } },900); }
function bktBind(cv){
  var C=BKT.cur, two=null; function at(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; } function add(p){ var v=C.v, L=C.li, X=Math.round((p[0]-v.x)/(C.P.width*v.s)*1000), Y=Math.round((p[1]-v.y)/(C.P.height*v.s)*1000), n=L.length; X=Math.max(-40,Math.min(1040,X)); Y=Math.max(-40,Math.min(1040,Y)); if(n<4||Math.hypot(X-L[n-2],Y-L[n-1])>=Math.max(2,3*C.min/v.s)) L.push(X,Y); }
  function live(){ if(C.q) return; C.q=requestAnimationFrame(function(){ C.q=0; if(BKT.cur!==C) return; if(C.li&&C.li[0]!=='l') bktRe(C.li); bktDraw(); }); }
  cv.onpointerdown=function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} C.pt[e.pointerId]=at(e); C.touch=e.pointerType!=='mouse'; var K=Object.keys(C.pt); if(K.length===2){ if(C.li){ C.li=null; bktRe(); } var a=C.pt[K[0]], b=C.pt[K[1]]; two={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}; C.at=null; bktDraw(); return; } if(K.length>1||C.no) return; C.li=[C.tool,C.tool==='l'?0:C.r]; C.at=at(e); add(C.at); live(); };
  cv.onpointermove=function(e){ if(!C.pt[e.pointerId]){ if(e.pointerType==='mouse'&&!C.no){ C.at=at(e); live(); } return; } C.pt[e.pointerId]=at(e); if(two){ var K=Object.keys(C.pt), a=C.pt[K[0]], b=C.pt[K[1]]; if(!b) return; var d=Math.hypot(a[0]-b[0],a[1]-b[1]), x=(a[0]+b[0])/2, y=(a[1]+b[1])/2; C.v.x+=x-two.x; C.v.y+=y-two.y; bktZoom(d/Math.max(1,two.d),x,y); two={d:d,x:x,y:y}; return; } if(!C.li) return; C.at=at(e); add(C.at); live(); };
  function up(e){ delete C.pt[e.pointerId]; if(two){ if(!Object.keys(C.pt).length) two=null; return; } if(!C.li) return; var L=C.li; C.li=null; if(C.touch) C.at=null; if(L[0]==='e'&&L.length<=6&&e.type!=='pointercancel'&&bktBit(C.M,C.M.getContext('2d'),L[2],L[3],1)) L=['x',0,L[2],L[3]]; if(e.type!=='pointercancel'&&(L[0]!=='l'||L.length>9)){ C.T.push(L); C.fut=[]; } bktRe(); bktBar(); bktDraw(); }
  cv.onpointerup=up; cv.onpointercancel=up; cv.onpointerleave=function(){ if(!C.li){ C.at=null; bktDraw(); } }; cv.onwheel=function(e){ e.preventDefault(); var p=at(e); bktZoom(Math.exp(-e.deltaY*.0016),p[0],p[1]); };
}
function bktMan(){ var C=BKT.cur; var m=C.no?{no:1}:C.T.length||C.y?{t:bcrTr(C.T,C.ed,C.z0.w,C.z0.h,1)}:null; if(m){ m.s=bktSig(C.src); if(C.o&&m.t) m.o=1; if(C.y&&!m.no) m.y=1; } return m; }
function bktClose(){ var C=BKT.cur; if(!C){ closeMod('m-bkcut'); return; } function out(){ BKT.cur=null; closeMod('m-bkcut'); } if(JSON.stringify([C.T,C.no])===C.was) return out(); gfAsk({title:'Garder tes corrections\u00a0?',html:'<p>Le détourage a été modifié.</p>',btn:[{t:'Enregistrer',c:'btn-gold',f:bktSave},{t:'Quitter sans enregistrer',f:out}]}); boTop('m-gf'); }
function bktSave(){
  var C=BKT.cur, b=bkGet(), m=bktMan(); if(!C||!b.id) return; if(C.own){ b.cover=Object.assign({},b.cover||{}); if(m) b.cover.m=m; else delete b.cover.m; } else { var o=bkGetItem(b,C.id); if(!o) return; o.ph=Object.assign({},o.ph||{}); if(m) o.ph.m=m; else delete o.ph.m; if(!Object.keys(o.ph).length) delete o.ph; }
  BKT.cur=null; bkSave(b); closeMod('m-bkcut'); var ph=document.getElementById('m-bkph'); if(ph&&ph.classList.contains('show')) bkdPhPaint(); bksRe0(); toast('Détourage enregistré','ok');
}
window.addEventListener('resize',function(){ if(BKT.cur&&document.getElementById('bkt-cv')) bktFit(); });
function bktAdd(id){
  if(bk2Frozen()) return; var i=document.getElementById('bkt-file'); if(!i){ i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.id='bkt-file'; i.style.display='none'; document.body.appendChild(i); i.onchange=function(){ var f=i.files&&i.files[0], k=i.getAttribute('data-id'); i.value=''; if(f) bktPut(k,f); }; } i.setAttribute('data-id',id); i.click();
}
function bktPut(id,f){
  if(f.type&&!/^image\//.test(f.type)){ toast('Choisis une image','err'); return; } toast('Ajout de la photo…','info');
  attReadFile(f).then(function(d){ return attShrinkImage(d,1400,.85); }).then(function(d){ return bkvImg(d).then(function(im){ if(!im) throw 0; var b=bkGet(); if(!id){ var cw=JSON.stringify(b); b.cover=Object.assign({},b.cover||{},{img:d,imgW:im.naturalWidth,imgH:im.naturalHeight}); ['m','e','z'].forEach(function(k){ delete b.cover[k]; }); bkSave(b); bkCovRefresh(); if(/"img":"data/.test(cw)){ bptUndo('Photo de couverture remplacée',cw,b.id); return; } toast('Photo de couverture ajoutée','ok'); return; }
      var r=recipes.find(function(x){ return x.id===id; }); if(!r) return; var old=bkdHasPh(r)?r.image:'', ph0=JSON.stringify((bkGetItem(b,id)||{}).ph||null); r.image=d; r.updatedAt=now(); persist(); if(b.show&&b.show.photo==='n'){ delete b.show.photo; } var it=bkGetItem(b,id); if(it&&it.ph){ it.ph=Object.assign({},it.ph); ['m','e','f'].forEach(function(k){ delete it.ph[k]; }); if(it.ph.t==='n') delete it.ph.t; if(!Object.keys(it.ph).length) delete it.ph; } bkSave(b); renderLivre(true); bksLive(true); if(!old){ toast('Photo ajoutée à « '+r.name+' »','ok'); return; }
      toastUndoIc('Photo de « '+r.name+' » remplacée',function(){ r=recipes.find(function(x){ return x.id===id; }); if(!r) return; r.image=old; r.updatedAt=now(); persist(); var z=bkAll().find(function(x){ return x.id===b.id; }), o=z&&bkGetItem(z,id), p=JSON.parse(ph0); if(o){ if(p) o.ph=p; else delete o.ph; bkSave(z); } if(BK.cur===b.id){ renderLivre(true); bksLive(true); } },'check'); }); }).catch(function(){ toast('Image illisible','err'); });
}
