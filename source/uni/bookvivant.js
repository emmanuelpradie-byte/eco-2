// ══ LIVRE : TROIS STYLES VIVANTS ═══════════════════════════════════════
// cosmos : produits détourés en planètes dans un ciel de farine
// carnet : photos annotées et titres écrits à la main
// encres : photos tramées en deux couleurs, comme une affiche imprimée
var bkvPic, BKV={cut:{},f:{},lru:[],im:{},cur:null}, BKV_W=595.28, BKV_H=841.89;
(function(){
  Object.assign(BKD_FAM,{josefin:['josefin','josefin-b'],limelight:['limelight','limelight'],covered:['covered','covered'],reenie:['reenie','reenie'],brico:['brico','brico-b'],bricox:['brico-x','brico-x']});
  [{k:'cosmos',n:'Cosmos',d:'Tes produits en planètes dans un ciel de farine',body:'josefin',bs:1.05,tf:'limelight',tbl:'duo',ts:35,foot:'coin',page:[11,12,20],photo:'b',pal:{ink:[246,240,228],ht:[11,12,20],beige:[28,30,44],alt:[20,22,33],sep:[240,160,44],acc:[240,160,44]},palL:{ink:[26,26,34],beige:[244,242,238],alt:[250,249,247],sep:[170,168,164],acc:[178,98,6]}},
   {k:'carnet',n:'Carnet',d:'Photos annotées, titres écrits à la main',body:'source',bs:1.05,tf:'covered',hand:'reenie',tbl:'duo',ts:50,foot:'coin',photo:'p',pal:{ink:[58,31,22],beige:[250,240,232],alt:[253,248,244],sep:[190,170,160],acc:[181,55,31]}},
   {k:'encres',n:'Deux encres',d:'Photos tramées en rouge et bleu, comme une affiche',body:'brico',tf:'bricox',tbl:'lignes',ts:46,foot:'gauche',page:[250,247,240],photo:'p',pal:{ink:[22,66,160],ht:[250,247,240],beige:[255,205,60],alt:[244,240,230],sep:[22,66,160],acc:[218,46,32]},palL:{ink:[22,66,160],beige:[255,246,214],alt:[250,250,250],sep:[22,66,160],acc:[218,46,32]}}
  ].forEach(function(s){ s.vif=1; s.left=1; s.ta=1; s.info='ligne'; s.head='plain'; s.band='none'; s.cover=s.k; BKD_L.push(s); BK_STYLES.push(s); });
})();
function bkvOn(k){ return !!BK_ST&&BK_ST.vif&&(!k||BK_ST.k===k); }
function bkvRnd(s){ return function(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function bkvCv(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
function bkvImg(src){ return new Promise(function(ok){ var im=new Image(); im.onload=function(){ ok(im); }; im.onerror=function(){ ok(null); }; im.src=src; }); }
function bkvPause(){ return new Promise(function(ok){ setTimeout(ok,0); }); }

// ── détourage : produit entier posé sur un fond uni (clair ou foncé) ──
function bkvMask(im){
  var W0=im.naturalWidth, H0=im.naturalHeight, s=380/Math.max(W0,H0), w=Math.round(W0*s), h=Math.round(H0*s), c=bkvCv(w,h), x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(im,0,0,w,h);
  var d=x.getImageData(0,0,w,h).data, n=w*h, L=new Float32Array(n), A=new Float32Array(n), B=new Float32Array(n), i, j, k, q, lin=new Float32Array(256);
  for(i=0;i<256;i++){ var v=i/255; lin[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); } function g(t){ return t>.008856?Math.cbrt(t):7.787*t+.13793; }
  for(i=0;i<n;i++){ var r=lin[d[i*4]], e=lin[d[i*4+1]], b=lin[d[i*4+2]], X=g((r*.4124+e*.3576+b*.1805)/.95047), Y=g(r*.2126+e*.7152+b*.0722), Z=g((r*.0193+e*.1192+b*.9505)/1.08883); L[i]=116*Y-16; A[i]=500*(X-Y); B[i]=200*(Y-Z); }
  // fond : surface lisse ajustée sur les bords, en écartant ce qui n'est pas du fond
  var on=new Uint8Array(n), m=Math.round(Math.min(w,h)*.09), dL=new Float32Array(n), D=new Float32Array(n), bl=new Float32Array(n), bgm=0; for(j=0;j<h;j++) for(i=0;i<w;i++) if(i<m||j<m||i>=w-m||j>=h-m) on[j*w+i]=1;
  for(k=0;k<6;k++){ var M6=[], p, o; for(p=0;p<6;p++) M6.push(new Float64Array(9)); var cnt=0;
    for(j=0;j<h;j+=2) for(i=0;i<w;i+=2){ q=j*w+i; if(!on[q]) continue; cnt++; var u=i/w-.5, t=j/h-.5, f=[1,u,t,u*t,u*u,t*t]; for(p=0;p<6;p++){ var fp=f[p]; for(o=0;o<6;o++) M6[p][o]+=fp*f[o]; M6[p][6]+=fp*L[q]; M6[p][7]+=fp*A[q]; M6[p][8]+=fp*B[q]; } }
    if(cnt<60) return null; for(p=0;p<6;p++) M6[p][p]+=1e-6*cnt; for(p=0;p<6;p++){ var best=p; for(o=p+1;o<6;o++) if(Math.abs(M6[o][p])>Math.abs(M6[best][p])) best=o; var tmp=M6[p]; M6[p]=M6[best]; M6[best]=tmp; for(o=0;o<6;o++) if(o!==p){ var z=M6[o][p]/M6[p][p]; for(var y=p;y<9;y++) M6[o][y]-=z*M6[p][y]; } }
    bgm=0; for(j=0;j<h;j++) for(i=0;i<w;i++){ q=j*w+i; var u2=i/w-.5, t2=j/h-.5, f2=[1,u2,t2,u2*t2,u2*u2,t2*t2], a0=0, a1=0, a2=0; for(p=0;p<6;p++){ var cf=f2[p]/M6[p][p]; a0+=cf*M6[p][6]; a1+=cf*M6[p][7]; a2+=cf*M6[p][8]; } dL[q]=L[q]-a0; bl[q]=a0; D[q]=Math.hypot(A[q]-a1,B[q]-a2); bgm+=a0; on[q]=D[q]<6&&Math.abs(dL[q])<9?1:0; } }
  var dk=bgm/n<45, T=dk?11:7.6, TL=dk?16:7, P=14, w2=w+2*P, h2=h+2*P, N=w2*h2, M=new Uint8Array(N), D2=new Float32Array(N), L2=new Float32Array(N);
  for(j=0;j<h;j++) for(i=0;i<w;i++){ q=j*w+i; k=(j+P)*w2+i+P; D2[k]=D[q]; L2[k]=dL[q]; M[k]=D[q]>T||dL[q]>TL||dL[q]<-38?1:0; }
  function mor(a,val,box){ var o=new Uint8Array(a), j, i, k; for(j=1;j<h2-1;j++) for(i=1;i<w2-1;i++){ k=j*w2+i; if(a[k]===val) continue; if(a[k-1]===val||a[k+1]===val||a[k-w2]===val||a[k+w2]===val||box&&(a[k-w2-1]===val||a[k-w2+1]===val||a[k+w2-1]===val||a[k+w2+1]===val)) o[k]=val; } return o; }
  function rep(a,val,n2,box){ while(n2--) a=mor(a,val,box); return a; }
  function label(a,val){ var lb=new Int32Array(N), S=[], sz=[0], c=0, st=new Int32Array(N), i; for(i=0;i<N;i++){ if(a[i]!==val||lb[i]) continue; c++; var top=0, cn=0; st[top++]=i; lb[i]=c; while(top){ var k=st[--top], X=k%w2; cn++; if(X>0&&a[k-1]===val&&!lb[k-1]){ lb[k-1]=c; st[top++]=k-1; } if(X<w2-1&&a[k+1]===val&&!lb[k+1]){ lb[k+1]=c; st[top++]=k+1; } if(k>=w2&&a[k-w2]===val&&!lb[k-w2]){ lb[k-w2]=c; st[top++]=k-w2; } if(k<N-w2&&a[k+w2]===val&&!lb[k+w2]){ lb[k+w2]=c; st[top++]=k+w2; } } sz.push(cn); } return {l:lb,s:sz,n:c}; }
  M=rep(rep(M,1,2),0,2); M=rep(rep(M,0,2),1,2);
  var H=label(M,0), sm=new Float64Array(H.n+1); for(i=0;i<N;i++) if(H.l[i]) sm[H.l[i]]+=D2[i]; var out=H.l[0]; for(i=0;i<N;i++){ k=H.l[i]; if(k&&k!==out&&(H.s[k]<.0009*n||sm[k]/H.s[k]>4.4)) M[i]=1; }
  M=mor(mor(M,1,1),0,1);
  // ombre grise restée collée au produit
  var Q=new Uint8Array(N); for(i=0;i<N;i++) Q[i]=M[i]&&L2[i]<-3&&L2[i]>-40&&D2[i]<(dk?9:12.5)?1:0; Q=mor(mor(Q,0),1); var fr=[], G=new Uint8Array(N); for(i=0;i<N;i++) if(!M[i]) fr.push(i); for(var dep=0;dep<20;dep++){ var nx=[]; for(j=0;j<fr.length;j++){ k=fr[j]; [k-1,k+1,k-w2,k+w2].forEach(function(z){ if(z>=0&&z<N&&Q[z]&&M[z]&&!G[z]){ G[z]=1; nx.push(z); } }); } fr=nx; if(!fr.length) break; }
  var tot=0; for(i=0;i<N;i++) tot+=M[i]; var gl=label(G,1); for(i=0;i<N;i++) if(G[i]&&gl.s[gl.l[i]]<.09*tot) M[i]=0; M=mor(mor(M,0),1);
  var C=label(M,1), mx=Math.max.apply(null,C.s.slice(0,20000)); tot=0; for(i=0;i<N;i++) if(M[i]){ if(C.s[C.l[i]]<mx*.04) M[i]=0; else tot++; }
  var H2=label(M,0); for(i=0;i<N;i++){ k=H2.l[i]; if(k&&k!==H2.l[0]&&H2.s[k]<.009*tot) M[i]=1; }   // petit décor clair dans le produit (étoile farinée…) : pas un trou
  var ed=0; for(i=0;i<w;i++) ed+=M[P*w2+i+P]+M[(P+h-1)*w2+i+P]; for(j=0;j<h;j++) ed+=M[(j+P)*w2+P]+M[(j+P)*w2+P+w-1];
  if(tot<.025*n||tot>.8*n||ed/(2*(w+h))>.13) return null;
  // bord adouci
  var F=new Float32Array(N), F2=new Float32Array(N); for(i=0;i<N;i++) F[i]=M[i]; for(k=0;k<2;k++){ for(i=1;i<N-1;i++) F2[i]=(F[i-1]+F[i]*2+F[i+1])/4; for(i=w2;i<N-w2;i++) F[i]=(F2[i-w2]+F2[i]*2+F2[i+w2])/4; }
  var id=x.createImageData(w,h), x0=w, y0=h, x1=0, y1=0; for(j=0;j<h;j++) for(i=0;i<w;i++){ var al=Math.max(0,Math.min(1,(F[(j+P)*w2+i+P]-.45)/.36)); id.data[(j*w+i)*4+3]=al*255; if(al>.4){ if(i<x0) x0=i; if(i>x1) x1=i; if(j<y0) y0=j; if(j>y1) y1=j; } }
  x.clearRect(0,0,w,h); x.putImageData(id,0,0); return {m:c,ed:ed/(2*(w+h)),bl:bl,dk:dk,f:tot/Math.max(1,(x1-x0+1)*(y1-y0+1))*Math.min((x1-x0+1)/(y1-y0+1),(y1-y0+1)/(x1-x0+1)),x:x0/w,y:y0/h,w:(x1-x0+1)/w,h:(y1-y0+1)/h};
}
// produit détouré (ou, à défaut, photo ronde) ; les derniers restent en mémoire
function bkvCut(src){
  if(BKV.cut[src]) return Promise.resolve(BKV.cut[src]);
  return bkvImg(src).then(function(im){ if(!im) return null; return bkvPause().then(function(){ var m=null, c, x, s, W=im.naturalWidth, H=im.naturalHeight; try{ m=bkvMask(im); if(m&&m.ed>.07) m=null; }catch(e){ if(window.console) console.warn('détourage',e); }
    if(m){ var sw=m.w*W, sh=m.h*H; s=Math.min(1,760/Math.max(sw,sh)); c=bkvCv(sw*s,sh*s); x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(im,m.x*W,m.y*H,sw,sh,0,0,c.width,c.height); x.globalCompositeOperation='destination-in'; x.drawImage(m.m,m.x*m.m.width,m.y*m.m.height,m.w*m.m.width,m.h*m.m.height,0,0,c.width,c.height); }
    else { var z=Math.min(W,H); s=Math.min(1,640/z); c=bkvCv(z*s,z*s); x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.beginPath(); x.arc(c.width/2,c.width/2,c.width/2-1,0,7); x.clip(); x.drawImage(im,(W-z)/2,(H-z)/2,z,z,0,0,c.width,c.width); }
    var o={c:c,cut:!!m}; BKV.f[src]=m?m.f:.1; BKV.cut[src]=o; BKV.lru.push(src); while(BKV.lru.length>14){ var k=BKV.lru.shift(); if(BKV.cut[k]) BKV.cut[k].c.width=1; delete BKV.cut[k]; } return o; }); });
}
// couleurs du ciel, des orbites et du voile : celles du style, ou celles de « Mes styles »
var BKV_TK={k:'',bg:'11,12,20',fog:'240,234,222',st:'246,240,228',orb:'240,160,44',veil:[35,16,8]}; BKV.tk=BKV_TK;
// ── ciel de farine et scènes ──
function bkvSky(x,w,h,seed,cx,cy,fade){
  var r=bkvRnd(seed), i, n=Math.round(w*h/420), T=6.2832; x.fillStyle='rgb('+BKV.tk.bg+')'; x.fillRect(0,0,w,h);
  for(i=0;i<9;i++){ var gx=(cx+(r()-.5)*.8)*w, gy=(cy+(r()-.5)*.7)*h, gr=(.16+r()*.3)*w, g=x.createRadialGradient(gx,gy,0,gx,gy,gr); g.addColorStop(0,'rgba('+BKV.tk.fog+','+(.05+r()*.07)+')'); g.addColorStop(1,'rgba('+BKV.tk.fog+',0)'); x.fillStyle=g; x.fillRect(0,0,w,h); }
  x.fillStyle='rgb('+BKV.tk.st+')'; for(i=0;i<n;i++){ var d=Math.abs(Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(T*r()))*.42*w, t=r()*T, px=cx*w+d*Math.cos(t), py=cy*h+d*1.05*Math.sin(t), s=Math.min(5.2,(Math.pow(1-r(),-1/2.4)-1)*.62+.38)*w/1190; x.globalAlpha=.3+.7*r(); x.beginPath(); x.ellipse(px,py,s,s*(.8+.4*r()),0,0,T); x.fill(); } x.globalAlpha=1;
  if(fade){ var f=x.createLinearGradient(0,fade[0]*h,0,fade[1]*h); f.addColorStop(0,'rgba('+BKV.tk.bg+',0)'); f.addColorStop(1,'rgba('+BKV.tk.bg+',1)'); x.fillStyle=f; x.fillRect(0,fade[0]*h,w,h); }
}
function bkvPut(x,o,cx,cy,bw,bh,rot){ if(!o) return; var s=Math.min(bw/o.c.width,bh/o.c.height), w=o.c.width*s, h=o.c.height*s; x.save(); x.translate(cx,cy); if(rot) x.rotate(rot*Math.PI/180); x.imageSmoothingQuality='high'; x.drawImage(o.c,-w/2,-h/2,w,h); x.restore(); }
function bkvOrb(x,cx,cy,rx,ry,rot,k){ x.save(); x.strokeStyle='rgba('+BKV.tk.orb+',.8)'; x.lineWidth=1.2*k; x.beginPath(); x.ellipse(cx,cy,rx,ry,rot*Math.PI/180,0,7); x.stroke(); x.restore(); }
// photo libre : le produit et son orbite sur la couleur de la page ; image posée entière ou en remplissant le cadre
function bkvLibre(o,pr,bg){ var K=1.8, W=400*K, H=320*K, c=bkvCv(W,H), x=c.getContext('2d'); x.fillStyle='rgb('+(pr==='c'&&bg||[255,255,255]).join()+')'; x.fillRect(0,0,W,H); bkvOrb(x,W/2,H/2,188*K,74*K,-16,K); bkvPut(x,o,W/2,H/2,W*.78,H*.94,0); if(pr==='n'){ var d=x.getImageData(0,0,c.width,c.height), a=d.data; for(var i=0;i<a.length;i+=4) a[i]=a[i+1]=a[i+2]=a[i]*.299+a[i+1]*.587+a[i+2]*.114; x.putImageData(d,0,0); } var u=c.toDataURL('image/jpeg',.88); c.width=1; return u; }
function bkvPut2(doc,u,x,y,w,h,ent){ try{ var p=doc.getImageProperties(u), s=(ent?Math.min:Math.max)(w/p.width,h/p.height), iw=p.width*s, ih=p.height*s; doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath(); doc.addImage(u,/^data:image\/png/.test(u)?'PNG':'JPEG',x+(w-iw)/2,y+(h-ih)/2,iw,ih,undefined,'FAST'); doc.restoreGraphicsState(); }catch(e){} }
function bkvOut(c,pr){   // clair : fond blanc ; noir et blanc : gris
  if(pr==='n'){ var x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height), a=d.data; for(var i=0;i<a.length;i+=4) a[i]=a[i+1]=a[i+2]=a[i]*.299+a[i+1]*.587+a[i+2]*.114; x.putImageData(d,0,0); } var u=c.toDataURL('image/jpeg',.84); c.width=c.height=1; return u;
}
function bkvScene(kind,O,pr,seed,h,cv){   // O : produits détourés
  var K=2, W=(kind==='col'?225:BKV_W)*K, H=(h||BKV_H)*K, c=bkvCv(W,H), x=c.getContext('2d'), nuit=pr==='c', p=function(v){ return v*K; };
  function sky(cx,cy,f){ if(nuit) bkvSky(x,W,H,seed,cx,cy,f); else { x.fillStyle='#fff'; x.fillRect(0,0,W,H); } }
  if(kind==='cov'){ var z=cv&&cv.z||{}, dy=cv&&cv.h?196:0, zs=z.s||1; sky(.55,.35+dy/842); if(dy) x.translate(0,p(dy)); bkvOrb(x,p(330),p(372),p(258),p(104),-18,K); bkvOrb(x,p(330),p(372),p(352),p(168),-18,K); bkvPut(x,O[0],p(330+(z.x||0)*BKV_W),p(368+(z.y||0)*BKV_H),p(322*zs),p(300*zs),-5); [[92,196,122,118,-10],[466,150,118,112,6],[96,520,122,118,6],[510,560,116,112,0]].forEach(function(q,i){ bkvPut(x,O[i+1],p(q[0]),p(q[1]),p(q[2]),p(q[3]),q[4]); }); }
  else if(kind==='cat'){ sky(.7,.25,[.45,.56]); bkvOrb(x,p(120),p(140),p(378),p(378),0,K); bkvPut(x,O[0],p(140),p(150),p(500),p(480),0); }
  else if(kind==='page'){ sky(.55,.42); bkvOrb(x,W/2,p(372),p(330),p(128),-18,K); bkvPut(x,O[0],W/2,p(368),p(470),p(500),0); }
  else if(kind==='col'){ W=225*K; sky(.5,.4); bkvOrb(x,W/2,p(300),p(168),p(62),-18,K); bkvPut(x,O[0],W/2,p(298),p(196),p(230),0); }
  else if(kind==='bas'){ sky(.6,.6); if(nuit){ var gb=x.createLinearGradient(0,0,0,H*.26); gb.addColorStop(0,'rgba('+BKV.tk.bg+',1)'); gb.addColorStop(1,'rgba('+BKV.tk.bg+',0)'); x.fillStyle=gb; x.fillRect(0,0,W,H*.26); } var hb=h||330; bkvOrb(x,W/2,p(hb*.55),p(246),p(hb*.27),-16,K); bkvPut(x,O[0],W/2,p(hb*.55),p(330),p(hb*.74),0); }
  else if(kind==='toc'){ sky(.75,.86); if(nuit){ var g=x.createLinearGradient(0,p(430),0,p(600)); g.addColorStop(0,'rgba('+BKV.tk.bg+',1)'); g.addColorStop(1,'rgba('+BKV.tk.bg+',0)'); x.fillStyle=g; x.fillRect(0,0,W,p(600)); x.fillStyle='rgb('+BKV.tk.bg+')'; x.fillRect(0,0,W,p(431)); } bkvOrb(x,p(440),p(716),p(238),p(92),-16,K); bkvPut(x,O[0],p(440),p(712),p(210),p(180),0); }
  else { sky(.62,.45,[.74,.97]); if(O[0]){ var hh=(h||330); bkvOrb(x,W/2,p(hh*.47),p(246),p(hh*.27),-16,K); bkvPut(x,O[0],W/2,p(hh*.48),p(330),p(hh*.76),0); } else bkvOrb(x,W*.62,p(20),p(300),p(74),-12,K); }
  return bkvOut(c,pr);
}
// ── trame deux encres : image à deux couleurs, très légère ──
function bkvPng(bits,w,h,ink,paper){
  var row=Math.ceil(w/8), raw=new Uint8Array((row+1)*h), i, j; for(j=0;j<h;j++) for(i=0;i<w;i++) if(bits[j*w+i]) raw[j*(row+1)+1+(i>>3)]|=128>>(i&7);
  if(typeof CompressionStream==='undefined') return Promise.resolve(null);
  return new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function(z){ z=new Uint8Array(z); var T=bkvPng.t; if(!T){ T=bkvPng.t=new Uint32Array(256); for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; T[n]=c>>>0; } }
    function be(v){ return [v>>>24&255,v>>>16&255,v>>>8&255,v&255]; } function chunk(t,d){ var a=new Uint8Array(12+d.length), c=0xFFFFFFFF, i; a.set(be(d.length),0); for(i=0;i<4;i++) a[4+i]=t.charCodeAt(i); a.set(d,8); for(i=4;i<8+d.length;i++) c=T[(c^a[i])&255]^(c>>>8); a.set(be((c^0xFFFFFFFF)>>>0),8+d.length); return a; }
    var P=[new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',new Uint8Array(be(w).concat(be(h),[1,3,0,0,0]))),chunk('PLTE',new Uint8Array(paper.concat(ink))),chunk('IDAT',z),chunk('IEND',new Uint8Array(0))]; return new Promise(function(ok){ var f=new FileReader(); f.onload=function(){ ok(String(f.result)); }; f.onerror=function(){ ok(null); }; f.readAsDataURL(new Blob(P,{type:'image/png'})); }); }).catch(function(){ return null; });
}
function bkvRiso(src,ink,paper,W,H,Z){
  var fo=BKD_FO[src]||[.5,.5], key=[src.length,src.slice(-60),ink,paper,W,H,fo,Z?JSON.stringify(Z):''].join('|'); if(BKV.im[key]) return Promise.resolve(BKV.im[key]);
  return bkvImg(src).then(function(im){ if(!im) return null; return bkvPause().then(function(){ var K=2.5, w=Math.round(W*K), h=Math.round(H*K), c=bkvCv(w,h), x=c.getContext('2d',{willReadFrequently:true}), s=Math.max(w/im.naturalWidth,h/im.naturalHeight)*Math.max(1,Z&&Z.s||1), iw=im.naturalWidth*s, ih=im.naturalHeight*s, px=(w-iw)*fo[0]+(Z&&Z.x||0)*w, py=(h-ih)*fo[1]+(Z&&Z.y||0)*h; x.imageSmoothingQuality='high'; x.drawImage(im,Math.min(0,Math.max(w-iw,px)),Math.min(0,Math.max(h-ih,py)),iw,ih);
    var d=x.getImageData(0,0,w,h).data, n=w*h, g=new Uint8Array(n), hs=new Uint32Array(256), i, j, a, lo=0, hi=255; for(i=0;i<n;i++){ g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114; hs[g[i]]++; } for(a=0;a<n*.01;lo++) a+=hs[lo]; for(a=0;a<n*.03;hi--) a+=hs[hi]; hi=Math.max(hi,lo+30);
    var lut=new Float32Array(256); for(i=0;i<256;i++) lut[i]=1-Math.pow(Math.max(0,Math.min(1,(i-lo)/(hi-lo))),.92); var cl=3.5*K, co=Math.cos(.384)/cl, si=Math.sin(.384)/cl, CT=new Float32Array(1024), b=new Uint8Array(n); for(i=0;i<1024;i++) CT[i]=Math.cos(i/1024*6.28318);
    for(j=0;j<h;j++) for(i=0;i<w;i++){ var u=i*co+j*si, v=j*co-i*si; a=(CT[((u-Math.floor(u))*1024)|0]+CT[((v-Math.floor(v))*1024)|0])/4+.5; b[j*w+i]=lut[g[j*w+i]]*1.04+a*.94>.94?1:0; }
    return bkvPng(b,w,h,ink,paper).then(function(u){ if(!u){ var id=x.createImageData(w,h); for(i=0;i<n;i++){ var q=b[i]?ink:paper; id.data[i*4]=q[0]; id.data[i*4+1]=q[1]; id.data[i*4+2]=q[2]; id.data[i*4+3]=255; } x.putImageData(id,0,0); u=c.toDataURL('image/jpeg',.6); } c.width=c.height=1; return BKV.im[key]=u; }); }); });
}
// ── préparation avant le dessin : une seule fois par photo ──
function bkvPrep(b){
  var S=bksDef(b); if(!S.vif) return Promise.resolve(); BKV.tk=S.tk||BKV_TK; var ch0=bkChaps(b).length, pr=b.print==='l'||b.print==='n'?b.print:'c', st, L=[], cur={k:S.k,pr:pr,rec:{},cat:{},cov:null,toc:null}; try{ st=bksStyle(b); bkWith(b,function(){ bkExpand(b,bkSorted(b)).forEach(function(x){ var r=bkR(x.id); if(bkdHasPh(r)&&BKD_IM[r.image]) L.push({id:r.id,s:BKD_IM[r.image].s,c:ch0&&bkGroupOf(b,r.id)!=='__none'&&bkGroupOf(b,r.id)!=='__sub'?(bkChaps(b).find(function(z){ return z.id===bkGroupOf(b,r.id); })||{}).name:bkCatOf(r),pl:bkdPlc(b,r.id)}); }); }); }catch(e){ if(window.console) console.warn(e); }
  L=L.filter(function(x){ return x.pl.t!=='n'; }); L.forEach(function(x){ var o=x.pl.r&&bkGetItem(b,x.id); if(o&&o.ly&&o.ly.ps&&bklOn(o.ly,x.pl.r)) x.pl=Object.assign({},x.pl,{r:null,p:o.ly.ps==='b'?'b':'h'}); }); BKV.cur=cur; if(S.k==='carnet') return Promise.resolve();
  var cov=(b.cover||{}).img, a=(b.cover||{}).auto||'', C=[], ch=Promise.resolve(); if(a!=='non'){ var w=BK_ST; BK_ST=null; try{ C=bkdCovPh(b).map(function(x){ return x.s; }); } finally { BK_ST=w; } if(b.show&&b.show.photo==='n'&&!a) C=[]; } if(cov&&BKD_IM[cov]) cov=BKD_IM[cov].s; if(cov) C=[cov].concat(C);
  function go(f){ ch=ch.then(f).catch(function(e){ if(window.console) console.warn('style',e); }); }
  function mk(key,f){ if(S.tk) key+='|'+S.tk.k; return BKV.im[key]?Promise.resolve(BKV.im[key]):f().then(function(u){ if(u) BKV.im[key]=u; return u; }); } function id(s){ return s.length+s.slice(-48); }
  if(S.k==='cosmos'){
    var five=C.slice(0,5); go(function(){ return mk('cov|'+pr+(a?1:0)+JSON.stringify((b.cover||{}).z||0)+bkvTp(b)+five.map(id).join(),function(){ var O=[], q=Promise.resolve(); five.forEach(function(s){ q=q.then(function(){ return bkvCut(s); }).then(function(o){ O.push(o); }); }); return q.then(function(){ if(!cov&&!a){ var ix=O.map(function(_,i){ return i; }).sort(function(i,j){ return BKV.f[five[j]]-BKV.f[five[i]]; }); O=ix.map(function(i){ return O[i]; }); } return bkvScene('cov',O,pr,3,0,{z:(b.cover||{}).z,h:bkvTp(b)==='h'}); }); }).then(function(u){ cur.cov=u; }); });
    if(!b.covOnly){ go(function(){ return mk('band0|'+pr,function(){ return Promise.resolve(bkvScene('band',[],pr,17,150)); }).then(function(u){ cur.vide=u; return mk('cat0|'+pr,function(){ return Promise.resolve(bkvScene('cat',[],pr,23)); }); }).then(function(u){ cur.cat0=u; }); });
      L.forEach(function(x,i){ go(function(){ var k=id(x.s)+'|'+pr, R=cur.rec[x.id]={}, q=Promise.resolve(), t=x.pl.t, p=x.pl.p; if(x.pl.r) return mk('fr|'+k,function(){ return bkvCut(x.s).then(function(o){ return bkvLibre(o,pr,S.page); }); }).then(function(u){ R.r=u; }); var N=t==='n'?[]:t==='p'?[['p','page']].concat(p==='b'?[['b','bas',330],['b2','bas',230]]:[['h','band',330],['h2','band',230]]):p==='g'||p==='d'?[['c','col']]:p==='b'?[['b','bas',330],['b2','bas',230]]:[['h','band',330],['h2','band',230]];
        N.forEach(function(z){ q=q.then(function(){ return mk(z.join()+'|'+k,function(){ return bkvCut(x.s).then(function(o){ return bkvScene(z[1],[o],pr,i*7+5,z[2]); }); }); }).then(function(u){ R[z[0]]=u; }); }); return N.length?q:bkvCut(x.s); });
        cur.cat[x.c]=1; });
      go(function(){ var q=Promise.resolve(); Object.keys(cur.cat).forEach(function(c,i){ q=q.then(function(){ var x=L.filter(function(z){ return z.c===c; }).sort(function(m,n){ return (BKV.f[n.s]||0)-(BKV.f[m.s]||0); })[0]; return mk('cat|'+id(x.s)+pr,function(){ return bkvCut(x.s).then(function(o){ return bkvScene('cat',[o],pr,i*5+9); }); }).then(function(u){ cur.cat[c]=u; }); }); }); return q; });
      if(L.length) go(function(){ var s=L[L.length-1].s; return mk('toc|'+id(s)+pr,function(){ return bkvCut(s).then(function(o){ return bkvScene('toc',[o],pr,29); }); }).then(function(u){ cur.toc=u; }); }); }
  } else {
    var P=st.pal, ink=P.ink, red=P.acc, pap=st.page||[255,255,255], yel=pr==='c'?P.beige:[255,255,255]; if(C[0]) go(function(){ return bkvRiso(C[0],red,pap,BKV_W,BKV_H,(b.cover||{}).z).then(function(u){ cur.cov=u; }); });
    if(!b.covOnly){ var last={}; L.forEach(function(x){ last[x.c]=x; }); Object.keys(last).forEach(function(c){ go(function(){ return bkvRiso(last[c].s,ink,yel,BKV_W,BKV_H).then(function(u){ cur.cat[c]=u; }); }); }); 
      L.forEach(function(x){ go(function(){ var R=cur.rec[x.id]={}, t=x.pl.t, p=x.pl.p, q=Promise.resolve(), z0=x.pl.r, N=t==='n'?[]:z0?[['r',Math.round(z0.w/6)*6,Math.round(z0.h/6)*6]]:t==='s'?[['s',250,168]]:t==='p'?[['p',BKV_W,BKV_H],['h',BKV_W,330]]:p==='g'||p==='d'?[['c',225,BKV_H],['s',250,168]]:[['h',BKV_W,330]]; N.forEach(function(z){ q=q.then(function(){ return bkvRiso(x.s,ink,pap,z[1],z[2]); }).then(function(u){ R[z[0]]=u; }); }); return q; }); }); }
  }
  return ch;
}
(function(){ var _x=bkExtImages; bkExtImages=function(b){ return _x.apply(this,arguments).then(function(e){ var p=bkvPrep(b), c=BKV.cur, k=BKV.tk; return p.then(function(){ BKV.cur=c; BKV.tk=k; return e; }); }); };   // deux dessins en même temps (aperçu et PDF) : chacun ses images
  var _b=bkFiche; bkFiche=function(b,r){ var f=_b.apply(this,arguments); f.vid=r.id; return f; }; })();

// ── outils de dessin ──
function bkvFont(doc,k,fs,st){ doc.setFont(bkdFont(doc,k),st||'normal'); doc.setFontSize(fs); }
function bkvLines(doc,k,t,w,fs,mx,min,st){ var L; bkvFont(doc,k,fs,st); for(;fs>(min||16);fs-=2){ doc.setFontSize(fs); L=doc.splitTextToSize(t,w); if(L.length<=mx&&t.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w; })) break; } doc.setFontSize(fs); return {L:bkdBal(doc,t,w).slice(0,mx+1),fs:fs}; }
function bkvTilt(doc,L,x,y,lh,ang){ var a=ang*Math.PI/180; L.forEach(function(t,i){ doc.text(t,x+i*lh*Math.sin(a),y+i*lh*Math.cos(a),ang?{angle:ang}:{}); }); }
function bkvStroke(doc,x,y,w,c,lw){ doc.setDrawColor.apply(doc,c); doc.setLineWidth(lw||2.6); doc.setLineCap('round'); doc.lines([[w*.3,-6,w*.55,-1,w,-3]],x,y,[1,1],'S'); doc.setLineCap('butt'); }
function bkvVeil(doc,c,y,h,mx,up){ var k='v'+c.join()+mx+up; if(!BKV.im[k]){ var v=bkvCv(8,256), x=v.getContext('2d'), d=x.createImageData(8,256); for(var i=0;i<256;i++) for(var j=0;j<8;j++){ var o=(i*8+j)*4, t=up?1-i/255:i/255; d.data[o]=c[0]; d.data[o+1]=c[1]; d.data[o+2]=c[2]; d.data[o+3]=255*mx*t; } x.putImageData(d,0,0); BKV.im[k]=v.toDataURL('image/png'); } doc.addImage(BKV.im[k],'PNG',0,y,BKV_W,h,undefined,'FAST'); }
function bkvAll(doc,u,h){ try{ doc.addImage(u,/^data:image\/png/.test(u)?'PNG':'JPEG',0,0,BKV_W,h||BKV_H,undefined,'FAST'); return true; }catch(e){ return false; } }
function bkvFill(doc,c,y,h){ doc.setFillColor.apply(doc,c); doc.rect(0,y||0,BKV_W,h||BKV_H,'F'); }
function bkvNames(doc,F,N,x,y,w,y2,fs,c,hand,cols){ cols=cols||1; var st, n; if(hand) bkvFont(doc,hand,fs); else { doc.setFont(F,'normal'); doc.setFontSize(fs); } if(cols>1&&(N.length-1)*fs*(hand?1.06:1.5)<=y2-y&&N.some(function(t){ return doc.getTextWidth(t)>w/cols-16; })) cols=1; for(;;){ st=fs*(hand?1.06:1.5); n=Math.max(1,Math.floor((y2-y)/st)+1); if(n*cols>=N.length||fs<=9.5) break; if(cols<2&&N.length>7) cols=2; else fs-=.5; } if(hand){ bkvFont(doc,hand,fs); while(fs>17&&N.some(function(t){ return doc.getTextWidth(t)>w/cols-16; })) doc.setFontSize(fs-=1); } if(hand) bkvFont(doc,hand,fs); else { doc.setFont(F,'normal'); doc.setFontSize(fs); } doc.setTextColor.apply(doc,c); var k=Math.min(n,cols>1?Math.max(Math.ceil(N.length/cols),1):N.length); N.slice(0,k*cols).forEach(function(t,i){ var cw=w/cols, m=t; while(m.length>4&&doc.getTextWidth(m)>cw-10) m=m.slice(0,-1); if(m!==t) m=m.trim()+'…'; doc.text(m,x+Math.floor(i/k)*cw,y+(i%k)*st); }); return y+k*st; }

// ── couvertures ──
(function(){
  var _c=bksCover; bksCover=function(doc,F,b,foot){
    var CV=bkCov(b), S=BK_ST; if(!bkvOn()||CV.img&&CV.full) return _c.apply(this,arguments); var P=S.pal, I=bksCoverInfo(b), T=S.title, sub=(b.sub||'').trim(), ft=I.foot.replace(/\s+·\s+/g,', '), cur=BKV.cur&&BKV.cur.k===S.k?BKV.cur:{}, W=BKV_W, H=BKV_H, q, y, w3=[255,255,255];
    function logo(x,y){ if(CV.logo) try{ var z=bkImgSize(CV.logo,96,56); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',x-z.w,y,z.w,z.h,undefined,'FAST'); }catch(e){} }
    function small(t,x,y,fs,c,st,w){ if(!t) return y; doc.setFont(F,st||'normal'); doc.setFontSize(fs); doc.setTextColor.apply(doc,c); doc.splitTextToSize(t,w||460).slice(0,3).forEach(function(l){ doc.text(l,x,y); y+=fs*1.34; }); return y; }
    var TP=bkvTp(b); bksPaper(doc);
    if(S.k==='cosmos'){ bkvFill(doc,S.page||w3); if(cur.cov) bkvAll(doc,cur.cov); var sl=sub?doc.setFont(F,'normal').setFontSize(16).splitTextToSize(sub,460).slice(0,3).length:0; q=bkvLines(doc,S.tf,T,W-84,66,2,26); y=TP==='h'?(I.tag?70:48)+q.fs*.8:H-54-(ft?24:0)-sl*21.5-(q.L.length-1)*q.fs*1.1; if(I.tag) small(I.tag,44,y-q.fs-8,14,P.ink,'bold'); bkvFont(doc,S.tf,q.fs); doc.setTextColor.apply(doc,P.acc); var y0=y; q.L.forEach(function(t){ doc.text(t,42,y); y+=q.fs*1.1; }); bksHit(doc,'bt',42,y0-q.fs,W-84,y-y0,b.title); y+=30-q.fs*1.1; var y1=y; y=small(sub,44,y,16,P.ink); if(sub) bksHit(doc,'bs',42,y1-16,W-84,y-y1+4,b.sub); small(ft,44,H-36,15,P.ink); logo(W-40,TP==='h'?H-86:36); return; }
    var A=CV.img?[{s:bkdIm(CV.img)||CV.img}]:bkdCovPh(b);
    if(S.k==='carnet'){ var ph=A.length&&bksImg(doc,A[0].s,0,0,W,H); if(!ph) bkvFill(doc,S.print==='l'?w3:P.acc); else if(TP==='h'){ bkvVeil(doc,BKV.tk.veil,0,H*.5,.72,1); bkvVeil(doc,BKV.tk.veil,H*.7,H*.3+1,.72,0); } else if(TP==='b') bkvVeil(doc,BKV.tk.veil,H*.36,H*.64+1,.86,0); else { bkvVeil(doc,BKV.tk.veil,H*.12,H*.36,.7,0); bkvVeil(doc,BKV.tk.veil,H*.48,H*.36,.7,1); bkvVeil(doc,BKV.tk.veil,H*.8,H*.2+1,.6,0); } var on=ph||S.print!=='l'?w3:P.ink; var ns=0; if(sub){ bkvFont(doc,S.hand,34); ns=doc.splitTextToSize(sub,460).slice(0,2).length; } q=bkvLines(doc,S.tf,T,W-110,106,3,34); doc.setTextColor.apply(doc,on); var hc=(q.L.length-1)*q.fs*.94+(ns?28+ns*32:0); y=TP==='h'?62+q.fs*.86:TP==='b'?H-60-[I.tag,ft].filter(Boolean).length*30-hc:(H-hc)/2+q.fs*.3; bkvTilt(doc,q.L,44,y,q.fs*.94,4); bksHit(doc,'bt',36,y-q.fs*.86-22,W-72,q.L.length*q.fs*.94+30,b.title); y+=q.L.length*q.fs*.94-q.fs*.94+60; if(sub){ bkvFont(doc,S.hand,34); var sl2=doc.splitTextToSize(sub,460).slice(0,2); bkvTilt(doc,sl2,50,y,32,4); bksHit(doc,'bs',44,y-30,470,sl2.length*32+8,b.sub); } bkvFont(doc,S.hand,32); doc.setTextColor.apply(doc,on); var bl=[I.tag,ft].filter(Boolean); bl.forEach(function(t,i){ doc.text(doc.splitTextToSize(t,W-90)[0],42,H-34-(bl.length-1-i)*30); }); logo(W-36,H-84); return; }
    // deux encres
    if(!(cur.cov&&bkvAll(doc,cur.cov))) bkvFill(doc,S.print==='c'?P.beige:w3); q=bkvLines(doc,S.tf,T,W-56,126,4,38); var nb=[I.tag,sub,ft].filter(Boolean).length; y=TP==='h'?30+q.fs*.8:TP==='b'?H-46-nb*30-(q.L.length-1)*q.fs*.9:(H-q.L.length*q.fs*.9)/2+q.fs*.8; var yt=y; bkvFont(doc,S.tf,q.fs); doc.setTextColor.apply(doc,P.ink); q.L.forEach(function(t){ if(S.print==='n'){ doc.setFillColor(255,255,255); doc.rect(0,y-q.fs*.8,doc.getTextWidth(t)+44,q.fs*1.04,'F'); } doc.text(t,26,y); y+=q.fs*.9; }); bksHit(doc,'bt',24,yt-q.fs*.84,W-48,y-yt,b.title);
    var B=[[I.tag,'bold'],[sub,'bold'],[ft,'bold']].filter(function(x){ return x[0]; }), yb=H-34; for(var i=B.length-1;i>=0;i--){ doc.setFont(F,'bold'); doc.setFontSize(17); var tt=doc.splitTextToSize(B[i][0],W-90)[0], tw=doc.getTextWidth(tt); doc.setFillColor.apply(doc,S.page||w3); doc.rect(28,yb-20,tw+20,28,'F'); doc.setTextColor.apply(doc,P.ink); doc.text(tt,38,yb); if(B[i][0]===sub) bksHit(doc,'bs',28,yb-20,tw+20,28,b.sub); yb-=30; } logo(W-30,30);
  };
})();
// ── pages de catégorie, sommaire ──
(function(){
  var _s=bkdSection; bkdSection=function(X,name,recs){
    if(!bkvOn()) return _s.apply(this,arguments); var doc=X.doc, F=X.F, S=BK_ST, P=S.pal, cur=BKV.cur&&BKV.cur.k===S.k?BKV.cur:{cat:{}}, u=cur.cat[name], N=recs.map(function(r){ return r.name; }), q, W=BKV_W, H=BKV_H, y, w3=[255,255,255]; bksPaper(doc); if(S.k==='cosmos'&&typeof u!=='string') u=cur.cat0;
    if(S.k==='cosmos'){ bkvFill(doc,S.page||w3); if(typeof u==='string') bkvAll(doc,u); q=bkvLines(doc,S.tf,name,W-84,108,2,30); y=(typeof u==='string'?520:150)+(q.L.length-1)*0; doc.setTextColor.apply(doc,P.acc); q.L.forEach(function(t){ doc.text(t,42,y); y+=q.fs*1.04; }); bkvNames(doc,F,N,46,y-q.fs*1.04+48,W-92,H-44,17,P.ink); return; }
    if(S.k==='carnet'){ var A=bksPhoto(X.b)==='n'?[]:bkdPh(recs), nu=!A.length&&S.print!=='l'; bkvFill(doc,nu?P.acc:w3); q=bkvLines(doc,S.tf,name,W-80,92,2,34); y=44+q.fs*.76; doc.setTextColor.apply(doc,nu?w3:P.acc); q.L.forEach(function(t){ doc.text(t,40,y); y+=q.fs*.9; }); y-=q.fs*.9; bkvStroke(doc,42,y+17,Math.min(W-90,doc.getTextWidth(q.L[q.L.length-1])+10),nu?w3:P.acc,3); y=bkvNames(doc,F,N,46,y+62,W-80,A.length?y+62+190:H-40,34,nu?w3:P.ink,S.hand,2); if(A.length) bksImg(doc,A[A.length-1].s,0,y+2,W,H-y-2); return; }
    bkvFill(doc,S.print==='c'?P.beige:w3); if(typeof u==='string') bkvAll(doc,u); q=bkvLines(doc,S.tf,name,W-48,206,2,40); y=22+q.fs*.8; doc.setTextColor.apply(doc,P.acc); q.L.forEach(function(t){ if(S.print==='n'||typeof u==='string'){ doc.setFillColor.apply(doc,S.print==='c'?P.beige:w3); doc.rect(0,y-q.fs*.84,Math.min(W,doc.getTextWidth(t)+42),q.fs*1.1,'F'); } doc.text(t,20,y); y+=q.fs*.9; });
    var n=Math.min(N.length,24), fs=n>14?12:16.5, bh=n*fs*1.42+26, bw; doc.setFont(F,'bold'); doc.setFontSize(fs); bw=Math.min(W-60,Math.max.apply(null,N.map(function(t){ return doc.getTextWidth(t); }))+52); doc.setFillColor.apply(doc,S.print==='c'?P.beige:w3); doc.rect(0,H-24-bh,bw,bh,'F'); doc.setTextColor.apply(doc,P.ink); N.slice(0,n).forEach(function(t,i){ doc.text(doc.splitTextToSize(t,bw-40)[0],28,H-24-bh+13+fs+i*fs*1.42); }); };
  var _t=bkdToc; bkdToc=function(X,list,i,num){ if(bkvOn('cosmos')&&BKV.cur&&BKV.cur.toc&&list.reduce(function(s,l){ return s+bkdTocH(l); },118)<560){ bkvAll(X.doc,BKV.cur.toc); X.doc.setFont(X.F,'normal'); X.doc.setFontSize(9.5); if(!window.FICHE_NONUM) X.doc.text(String(X.doc.getCurrentPageInfo().pageNumber),54,806); } if(bkvOn()) BKD_TX=[54,430]; try{ return _t.apply(this,arguments); } finally { BKD_TX=null; } };
  // bandeau de photo en haut d'une fiche
  bkvPic=function(doc,f,sl,X0,Y0,w,h){ var S=BK_ST, r=BKV.cur&&BKV.cur.rec[f.vid]||{}, cos=S.k==='cosmos', u, nh; if(sl==='r'&&r.r){ bkvPut2(doc,r.r,X0,Y0,w,h,cos); return; } if(f.image==='ciel'){ if(BKV.cur&&BKV.cur.vide) bkvAll(doc,BKV.cur.vide,h); return; } if(cos){ u=sl==='h'?(h>=300?r.h:r.h2):sl==='b'?(h>=300?r.b:r.b2):sl==='c'?r.c:''; if(u){ if(sl==='c'){ doc.saveGraphicsState(); doc.rect(X0,Y0,w,h,null); doc.clip(); doc.discardPath(); doc.addImage(u,'JPEG',X0+(w-225)/2,Y0,225,h,undefined,'FAST'); doc.restoreGraphicsState(); } else doc.addImage(u,'JPEG',X0,Y0,w,h,undefined,'FAST'); return; } } else if(S.k==='encres'){ u=sl==='c'?r.c:sl==='s'?r.s:r.h; nh=sl==='c'?[225,BKV_H]:sl==='s'?[250,168]:[BKV_W,330]; if(u){ var s=Math.max(w/nh[0],h/nh[1]); doc.saveGraphicsState(); doc.rect(X0,Y0,w,h,null); doc.clip(); doc.discardPath(); doc.addImage(u,/^data:image\/png/.test(u)?'PNG':'JPEG',X0+(w-nh[0]*s)/2,Y0+(h-nh[1]*s)/2,nh[0]*s,nh[1]*s,undefined,'FAST'); doc.restoreGraphicsState(); return; } } bksImg(doc,f.image,X0,Y0,w,h); };
  // photo pleine page en face de la fiche
  var _p=bkdPhotoPage; bkdPhotoPage=function(doc,F,f){
    if(!bkvOn()) return _p.apply(this,arguments); var S=BK_ST, r=BKV.cur&&BKV.cur.rec[f.vid]||{}; bksPaper(doc); window.BKD_PR=null;
    if(f.fr&&S.k!=='carnet'){ bkvFill(doc,S.page||[255,255,255]); if(S.k==='cosmos'&&f.fr.y>=150&&BKV.cur&&BKV.cur.vide) bkvAll(doc,BKV.cur.vide,150); if(window.BPT_HOLE) ; else if(r.r) bkvPut2(doc,r.r,f.fr.x,f.fr.y,f.fr.w,f.fr.h,S.k==='cosmos'); else bksImg(doc,f.image,f.fr.x,f.fr.y,f.fr.w,f.fr.h); bkdCap(doc,F,f,S.pal.ink); return; }
    if(S.k==='cosmos'){ bkvFill(doc,S.page||[255,255,255]); if(r.p) bkvAll(doc,r.p); window.BKD_PR={x:48,y:210,w:500,h:400}; var nq=bkvLines(doc,S.tf,f.name,BKV_W-84,56,2,26); doc.setTextColor.apply(doc,S.pal.acc); nq.L.forEach(function(t,i){ doc.text(t,42,BKV_H-62-(nq.L.length-1-i)*nq.fs*1.08); }); return; }
    if(S.k==='encres'){ if(r.p&&bkvAll(doc,r.p)) return; bksImg(doc,f.image,0,0,BKV_W,BKV_H); return; }
    bksImg(doc,f.image,0,0,BKV_W,BKV_H); var st=[]; f.process.forEach(function(p){ (bkdSteps(p)||[]).forEach(function(q){ if(q[0]&&q[1][0]) st.push([q[0],q[1][0].split(/\.\s/)[0].replace(/\s*\.\s*$/,'')]); }); }); st=st.filter(function(q){ return q[1]; });
    var bk=st.filter(function(q){ return /^cuisson/i.test(q[0])&&q[1].length<90; })[0], up=st.filter(function(q){ return /^(pointage|apprêt|repos|pétrissage|détente|autolyse)/i.test(q[0])&&q[1].length<36; }), o=['pointage','apprêt','repos','détente','autolyse','pétrissage']; up.sort(function(a,b){ return o.indexOf(a[0].toLowerCase())-o.indexOf(b[0].toLowerCase()); }); up=up.slice(0,2);
    function low(s){ return s.charAt(0).toLowerCase()+s.slice(1); } bkvVeil(doc,BKV.tk.veil,0,BKV_H*.34,up.length?.66:.2,1); bkvVeil(doc,BKV.tk.veil,BKV_H*.62,BKV_H*.38+1,.7,0); doc.setTextColor(255,255,255);
    if(up.length){ bkvFont(doc,S.hand,37); while(up.some(function(q){ return doc.getTextWidth(q[0]+' : '+low(q[1]))>BKV_W-84; })&&doc.getFontSize()>22) doc.setFontSize(doc.getFontSize()-1); bkvTilt(doc,up.map(function(q){ return q[0]+' : '+low(q[1]); }),40,96,38,3); doc.setDrawColor(255,255,255); doc.setLineWidth(2.1); doc.setLineCap('round'); var ay=96+38*(up.length-1)+18; doc.lines([[0,34,18,66,62,96]],142,ay,[1,1],'S'); doc.lines([[-15,-1]],204,ay+96,[1,1],'S'); doc.lines([[-4,-14]],204,ay+96,[1,1],'S'); doc.setLineCap('butt'); }
    if(bk){ bkvFont(doc,S.hand,42); var L=doc.splitTextToSize(bk[0]+' : '+low(bk[1]),340).slice(0,4), w=Math.max.apply(null,L.map(function(t){ return doc.getTextWidth(t); })); bkvTilt(doc,L,Math.max(36,BKV_W-w-44),BKV_H-34-(L.length-1)*37,37,3); }
    else { bkvFont(doc,S.tf,54); var n=bkvLines(doc,S.tf,f.name,BKV_W-90,56,2,28); bkvTilt(doc,n.L,40,BKV_H-40-(n.L.length-1)*n.fs*.94,n.fs*.94,3); }
  };
  // cosmos sans photo : un bandeau de ciel au-dessus du titre
  var _f=ficheDrawPDF; ficheDrawPDF=function(doc,F,f,first){ if(!bkvOn('cosmos')||f.ly&&f.ly.b||f.image&&f.photo!=='n'&&BKV.cur&&BKV.cur.rec[f.vid]) return _f.apply(this,arguments); if(!BKV.cur||!BKV.cur.vide){ f.image=''; return _f.apply(this,arguments); } BKD_DEC=0; f.image='ciel'; f.photo='b'; if(window.BKL_REC) BKL_REC.ciel=1; f.hb=120; f.bb=0; f.sw=f.ps=''; var Z=BKD_SIZE==='n'?[1]:[1.42,1.34,1.26,1.18,1.1,1.04,.98,.92,.86], i; for(i=0;i<Z.length;i++) if(bkdFit(doc,F,f,Z[i])) break; return bkdFiche(doc,F,f,first,Z[i]||1); };
  var _m=bksMk; bksMk=function(k){ if(k) return _m.apply(this,arguments); var b=bkGet(), d=bksDef(b); if(!d.vif) return _m.apply(this,arguments); var o=bksDef; bksDef=function(){ return BKD_L[0]; }; try{ return _m.apply(this,arguments); } finally { bksDef=o; } };
})();
