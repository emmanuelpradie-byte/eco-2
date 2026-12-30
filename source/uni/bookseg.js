// ══ LIVRE : ENLEVER LE FOND TOUT SEUL ══════════════════════════════════
// Un petit modèle (U²-Net, 4,6 Mo, gardé en cache) repère le sujet de la photo,
// même au milieu du fournil. Tout se passe sur l'appareil, la photo n'est jamais
// envoyée. Le résultat est un contour, gardé dans le livre comme un tracé fait au
// doigt : {o:1, t:[['l',0,x,y…] sujet, ['h',0,x,y…] trou]}, en millièmes.
var BSG={w:null,n:0,cb:{},cdn:'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.17.3/',url:'https://emmanuelpradie-byte.github.io/eco-2/modeles/detourage.onnx'};
function bsgGet(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error(u+' '+r.status); return r.arrayBuffer(); }); }
function bsgWorker(){
  var S='';
  onmessage=function(e){ var d=e.data;
    if(d.init){ var w=d.simd; self.fetch=function(){ return Promise.resolve(new Response(w.slice(0),{headers:{'Content-Type':'application/wasm'}})); }; ort.env.wasm.numThreads=1; ort.env.wasm.wasmPaths='https://local/'; ort.env.logLevel='error'; ort.InferenceSession.create(d.model,{executionProviders:['wasm'],graphOptimizationLevel:'all'}).then(function(s){ S=s; postMessage({id:d.id,ok:1}); },function(x){ postMessage({id:d.id,err:String(x&&x.message||x)}); }); return; }
    var f={}; f[S.inputNames[0]]=new ort.Tensor('float32',d.a,[1,3,320,320]); S.run(f).then(function(o){ var r=o[S.outputNames[0]].data; postMessage({id:d.id,a:new Float32Array(r)}); },function(x){ postMessage({id:d.id,err:String(x&&x.message||x)}); }); };
}
function bsgAsk(m,tr){ return new Promise(function(ok,no){ var id=++BSG.n, t=setTimeout(function(){ if(BSG.cb[id]){ delete BSG.cb[id]; no(new Error('trop long')); } },60000); BSG.cb[id]=function(r){ clearTimeout(t); if(r.err) no(new Error(r.err)); else ok(r); }; m.id=id; BSG.w.postMessage(m,tr||[]); }); }
function bsgReady(){
  if(BSG.p) return BSG.p; var here=/^https?:/.test(location.protocol)?bsgGet('./modeles/detourage.onnx').catch(function(){ return bsgGet(BSG.url); }):bsgGet(BSG.url);
  BSG.p=Promise.all([bsgGet(BSG.cdn+'ort.wasm.min.js'),bsgGet(BSG.cdn+'ort-wasm-simd.wasm'),here]).then(function(r){
    var u=URL.createObjectURL(new Blob([r[0],'\n;('+bsgWorker.toString()+')()'],{type:'text/javascript'})); BSG.w=new Worker(u); BSG.w.onmessage=function(e){ var f=BSG.cb[e.data.id]; delete BSG.cb[e.data.id]; if(f) f(e.data); }; BSG.w.onerror=function(e){ Object.keys(BSG.cb).forEach(function(k){ var f=BSG.cb[k]; delete BSG.cb[k]; f({err:e.message||'erreur'}); }); };
    return bsgAsk({init:1,simd:r[1],model:r[2]},[r[1],r[2]]); });
  BSG.p.catch(function(){ BSG.p=null; if(BSG.w) BSG.w.terminate(); BSG.w=null; }); return BSG.p;
}
// sujet dans un morceau de la photo (x, y, l, h en part) → 320 × 320, de 0 à 1
function bsgRun(im,r){
  var N=320, W=im.naturalWidth, H=im.naturalHeight, w=r[2]*W, h=r[3]*H, s=Math.min(1,960/Math.max(w,h)), m=bkvCv(w*s,h*s), y=m.getContext('2d'); y.imageSmoothingQuality='high'; y.drawImage(im,r[0]*W,r[1]*H,w,h,0,0,m.width,m.height); var c=bkvCv(N,N), x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(m,0,0,N,N);
  var d=x.getImageData(0,0,N,N).data, n=N*N, a=new Float32Array(3*n), mx=1, i, k, M=[.485,.456,.406], D=[.229,.224,.225]; for(i=0;i<d.length;i++) if(i%4<3&&d[i]>mx) mx=d[i]; for(i=0;i<n;i++) for(k=0;k<3;k++) a[k*n+i]=(d[i*4+k]/mx-M[k])/D[k];
  m.width=1; return bsgAsk({a:a},[a.buffer]).then(function(o){ var q=o.a, lo=1e9, hi=-1e9; for(i=0;i<n;i++){ if(q[i]<lo) lo=q[i]; if(q[i]>hi) hi=q[i]; } for(i=0;i<n;i++) q[i]=(q[i]-lo)/Math.max(1e-6,hi-lo); return {a:q,hi:hi}; });
}
function bsgBox(a,N,t){ var x0=N, y0=N, x1=-1, y1=-1, n=0; for(var i=0;i<N*N;i++) if(a[i]>t){ var x=i%N, y=(i/N)|0; n++; if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } return n?{x:x0/N,y:y0/N,w:(x1-x0+1)/N,h:(y1-y0+1)/N,n:n/N/N}:null; }
// im : photo ; donne les tracés, ou null s'il n'y a pas de sujet net
function bsgFind(im){
  return bsgReady().then(function(){ return bsgRun(im,[0,0,1,1]); }).then(function(A){
    var b=bsgBox(A.a,320,.5); if(!b||b.n<.004||b.n>.97) return null;
    // deuxième regard, de plus près : bord plus précis
    var g=.14, x0=Math.max(0,b.x-b.w*g), y0=Math.max(0,b.y-b.h*g), x1=Math.min(1,b.x+b.w*(1+g)), y1=Math.min(1,b.y+b.h*(1+g)), R=[x0,y0,x1-x0,y1-y0]; if(R[2]*R[3]>.8) return bsgLine(im,A.a,[0,0,1,1]);
    return bsgRun(im,R).then(function(B){ // même sujet qu'au premier regard ? sinon on garde le premier
      var i, j, u=0, v=0; for(j=0;j<320;j+=2) for(i=0;i<320;i+=2){ var p=A.a[Math.min(319,((R[1]+(j+.5)/320*R[3])*320)|0)*320+Math.min(319,((R[0]+(i+.5)/320*R[2])*320)|0)]>.5, q=B.a[j*320+i]>.5; if(p&&q) u++; if(p||q) v++; } return u/v>.72?bsgLine(im,B.a,R):bsgLine(im,A.a,[0,0,1,1]); }); });
}
function bsgBlur(a,w,h,r){ var o=new Float32Array(w*h), t=new Float32Array(w*h), i, j, s; for(j=0;j<h;j++){ s=0; for(i=-r;i<=r;i++) s+=a[j*w+Math.max(0,Math.min(w-1,i))]; for(i=0;i<w;i++){ t[j*w+i]=s; s+=a[j*w+Math.min(w-1,i+r+1)]-a[j*w+Math.max(0,i-r)]; } } for(i=0;i<w;i++){ s=0; for(j=-r;j<=r;j++) s+=t[Math.max(0,Math.min(h-1,j))*w+i]; for(j=0;j<h;j++){ o[j*w+i]=s/((2*r+1)*(2*r+1)); s+=t[Math.min(h-1,j+r+1)*w+i]-t[Math.max(0,j-r)*w+i]; } } return o; }
// masque → bord collé à la photo (filtre guidé), nettoyé, puis contour
function bsgLine(im,a,R){
  var W=im.naturalWidth*R[2], H=im.naturalHeight*R[3], s=720/Math.max(W,H), w=Math.round(W*s), h=Math.round(H*s), n=w*h, i, j, k, c=bkvCv(320,320), x=c.getContext('2d'), id=x.createImageData(320,320); for(i=0;i<a.length;i++){ id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=a[i]*255; id.data[i*4+3]=255; } x.putImageData(id,0,0);
  function px(src,q){ var z=bkvCv(w,h), y=z.getContext('2d',{willReadFrequently:true}); y.imageSmoothingQuality='high'; if(q) y.drawImage(src,R[0]*im.naturalWidth,R[1]*im.naturalHeight,W,H,0,0,w,h); else y.drawImage(src,0,0,w,h); var d=y.getImageData(0,0,w,h).data; z.width=1; return d; }
  var dp=px(c), dg=px(im,1), P=new Float32Array(n), Z=new Float32Array(n), nz=0, r=Math.max(4,Math.round(Math.max(w,h)/90)); for(i=0;i<n;i++) P[i]=dp[i*4]/255;
  for(k=0;k<3;k++){ var G=new Float32Array(n), GP=new Float32Array(n), GG=new Float32Array(n); for(i=0;i<n;i++){ G[i]=dg[i*4+k]/255; GP[i]=G[i]*P[i]; GG[i]=G[i]*G[i]; } var mg=bsgBlur(G,w,h,r), mp=bsgBlur(P,w,h,r), gp=bsgBlur(GP,w,h,r), gg=bsgBlur(GG,w,h,r), A=new Float32Array(n), B=new Float32Array(n); for(i=0;i<n;i++){ A[i]=(gp[i]-mg[i]*mp[i])/(gg[i]-mg[i]*mg[i]+.0012); B[i]=mp[i]-A[i]*mg[i]; } A=bsgBlur(A,w,h,r); B=bsgBlur(B,w,h,r); for(i=0;i<n;i++) Z[i]+=(A[i]*G[i]+B[i])/3; }
  for(i=0;i<n;i++) if(P[i]<.03||P[i]>.97) Z[i]=P[i]; Z=bsgBlur(Z,w,h,1);
  // cadre d'un pixel vide autour, pour fermer les contours au bord de la photo
  var w2=w+2, h2=h+2, F=new Float32Array(w2*h2), M=new Uint8Array(w2*h2), T=.56; for(j=0;j<h;j++) for(i=0;i<w;i++){ var v=Z[j*w+i]; F[(j+1)*w2+i+1]=v; if(v>T) M[(j+1)*w2+i+1]=1; }
  function lab(val){ var L=new Int32Array(w2*h2), S=[0], st=[], c=0, i, k; for(i=0;i<L.length;i++){ if(M[i]!==val||L[i]) continue; c++; S[c]=0; st.push(i); L[i]=c; while(st.length){ k=st.pop(); S[c]++; var X=k%w2; if(X&&M[k-1]===val&&!L[k-1]){ L[k-1]=c; st.push(k-1); } if(X<w2-1&&M[k+1]===val&&!L[k+1]){ L[k+1]=c; st.push(k+1); } if(k>=w2&&M[k-w2]===val&&!L[k-w2]){ L[k-w2]=c; st.push(k-w2); } if(k<L.length-w2&&M[k+w2]===val&&!L[k+w2]){ L[k+w2]=c; st.push(k+w2); } } } return {L:L,S:S}; }
  var q=lab(1), mx=Math.max.apply(null,q.S); if(mx<n*.004) return null; for(i=0;i<M.length;i++) if(M[i]&&q.S[q.L[i]]<mx*.06){ M[i]=0; F[i]=0; } var o=lab(0); for(i=0;i<M.length;i++) if(!M[i]&&o.L[i]!==o.L[0]&&o.S[o.L[i]]<mx*.006){ M[i]=1; F[i]=1; }
  return bsgEdges(F,M,w2,h2,T).map(function(l){ var pts=bsgThin(l.p,.55), t=[l.hole?'h':'l',0]; pts.forEach(function(p){ t.push(Math.round(((p[0]-.5)/w*R[2]+R[0])*1e4)/10,Math.round(((p[1]-.5)/h*R[3]+R[1])*1e4)/10); }); return t; });
}
// contours au quart de pixel (marching squares) ; le plus grand d'abord, les trous à la fin
function bsgEdges(F,M,w,h,T){
  var N={}, i, j, out=[]; function val(x,y){ var k=y*w+x; return M[k]?Math.max(F[k],T+.001):Math.min(F[k],T-.001); } function mid(x,y,u,v){ var a=val(x,y), b=val(u,v), t=(T-a)/(b-a); return [x+(u-x)*t+.5,y+(v-y)*t+.5]; } function seg(a,b,ka,kb){ N[ka]=[a,kb,b]; }
  for(j=0;j<h-1;j++) for(i=0;i<w-1;i++){ var a=M[j*w+i], b=M[j*w+i+1], c=M[(j+1)*w+i+1], d=M[(j+1)*w+i], s=a|b<<1|c<<2|d<<3; if(!s||s===15) continue; var t=function(){ return [mid(i,j,i+1,j),'h'+i+','+j]; }, r=function(){ return [mid(i+1,j,i+1,j+1),'v'+(i+1)+','+j]; }, e=function(){ return [mid(i,j+1,i+1,j+1),'h'+i+','+(j+1)]; }, l=function(){ return [mid(i,j,i,j+1),'v'+i+','+j]; };
    ({1:[[l,t]],2:[[t,r]],3:[[l,r]],4:[[r,e]],5:[[l,t],[r,e]],6:[[t,e]],7:[[l,e]],8:[[e,l]],9:[[e,t]],10:[[t,r],[e,l]],11:[[e,r]],12:[[r,l]],13:[[r,t]],14:[[t,l]]})[s].forEach(function(z){ var A=z[0](), B=z[1](); seg(A[0],B[0],A[1],B[1]); }); }
  Object.keys(N).forEach(function(k){ if(!N[k]) return; var p=[], q=k, g=0, S=0; while(N[q]&&g++<200000){ var z=N[q]; N[q]=null; p.push(z[0]); q=z[1]; } if(p.length<8) return; for(var i=0;i<p.length;i++){ var a=p[i], b=p[(i+1)%p.length]; S+=a[0]*b[1]-b[0]*a[1]; } if(Math.abs(S)<60) return; out.push({p:p,s:Math.abs(S),hole:S>0}); });
  return out.sort(function(a,b){ return (a.hole?1:0)-(b.hole?1:0)||b.s-a.s; }).slice(0,14);
}
function bsgThin(p,eps){ var n=p.length, K=new Uint8Array(n), st, half=n>>1; K[0]=K[half]=K[n-1]=1; st=[[0,half],[half,n-1]]; while(st.length){ var s=st.pop(), a=p[s[0]], b=p[s[1]], dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1e-6, m=0, at=-1; for(var i=s[0]+1;i<s[1];i++){ var d=Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/L; if(d>m){ m=d; at=i; } } if(m>eps){ K[at]=1; st.push([s[0],at],[at,s[1]]); } } return p.filter(function(_,i){ return K[i]; }); }

// ══ DANS LE LIVRE ══
// photo du livre (recadrée si besoin) → détourage à garder, ou null. id '' : couverture
function bsgPhoto(b,id){
  var own=!id, c=b.cover||{}, r=own?null:bkWith(b,function(){ return bkR(id); }), src=own?c.img:r&&r.image, it=own?null:bkGetItem(b,id), ed=bcrOf(own?c.e:(it&&it.ph||{}).e,src); if(!src) return Promise.resolve(null);
  return bkdLoad(src).then(function(){ var e=BKD_IM[src]; if(!e) return null; var z=BKD_SZ[e.r0||e.s]||{w:1000,h:1000}; if(!e.r0) ed=null; var au=e.r0&&e.ed&&e.ed.au; if(au) ed=null; return bkvImg(au?e.r0:e.s0||e.s).then(function(im){ return im&&bsgFind(im); }).then(function(T){ if(!T||!T.length) return null; var m={s:bktSig(src),o:1,t:ed?bcrTr(T,ed,z.w,z.h,1):T}; if(!bktUses(b)) m.y=1; return m; }); });
}
// reflet qui passe sur la photo pendant la recherche
function bsgWait(id,on){ document.querySelectorAll('#bpe-ov .bpe-b.ph,#bkc-f').forEach(function(n){ if(on&&(n.id==='bkc-f'?!id:BPE.id===id)||!on) n.classList.toggle('ia',on); }); }
function bsgErr(e){ if(window.console) console.info('détourage automatique indisponible',e&&e.message||e); }
// toutes les photos des recettes qui ont encore leur fond
function bsgAll(){
  var b=bkGet(), was=JSON.stringify(b), L=[], ok=0, ko=0; if(bk2Frozen()||BSG.all) return; b.items.forEach(function(x){ var r=bptRec(x.id), m=bktOf((x.ph||{}).m,r&&r.image); if(bkdHasPh(r)&&(x.ph||{}).t!=='n'&&!(m&&!m.no)) L.push(x.id); }); if(!L.length){ toast('Toutes les photos sont déjà détourées','ok'); return; } BSG.all=1; var out={};
  (function go(i){ if(i>=L.length||bkGet().id!==b.id) return Promise.resolve(); toast('Fond : photo '+(i+1)+' sur '+L.length+'…','info'); bsgWait('',false); bsgWait(L[i],true); return bsgPhoto(b,L[i]).then(function(m){ if(m){ out[L[i]]=m; ok++; } else ko++; return go(i+1); }); })(0).then(function(){
    BSG.all=0; bsgWait('',false); var z=bkGet(); if(z.id!==b.id) return; if(!ok){ toast('Aucun produit trouvé sur ces photos','err'); return; } Object.keys(out).forEach(function(k){ bptPh(z,k,function(p){ p.m=out[k]; }); }); bkSave(z); bksRe0(); bksLive(true); bptUndo('Fond enlevé sur '+ok+' photo'+(ok>1?'s':'')+(ko?' ('+ko+' à faire au doigt)':''),was,z.id);
  },function(e){ BSG.all=0; bsgWait('',false); bsgErr(e); toast('Il faut internet la première fois','err'); });
}
// écran « Détourage » : bouton Automatique
function bsgEdit(){ var C=BKT.cur, bx=document.getElementById('bkt-c'); if(!C||C.run) return; C.run=1; bx.classList.add('ia'); bktBar(); bsgFind(C.im).then(function(T){ if(BKT.cur!==C) return; if(!T||!T.length){ toast('Produit non trouvé : fais le tour avec ton doigt','info'); C.tool='l'; } else { C.T=T; C.o=1; C.n0=T.length; C.fut=[]; C.no=false; C.tool='e'; } },function(e){ bsgErr(e); if(BKT.cur===C) toast('Il faut internet la première fois','err'); }).then(function(){ C.run=0; bx.classList.remove('ia'); if(BKT.cur===C){ bktBar(); bktRe(); bktDraw(); } }); }
