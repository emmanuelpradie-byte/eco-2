// ══ STYLE « MARBRE » ═══════════════════════════════════════════════════
// L'ancien « Pétrole », sur un vrai fond marbré, en sept coloris (b.show.mar).
// Les textures (marbre.js) sont recolorées ici ; les pages de recettes ont des
// veines adoucies sous le texte. Un produit photographié sur un fond uni est
// posé directement sur le marbre de la page, avec son ombre.
//  b fond · c nuages · d veines · a filets · o force des filets
var MB_C=[
  {k:'petrole',n:'Pétrole',b:[31,74,88],c:[66,112,123],d:[12,38,50],a:[222,184,104],o:.8,pal:{ink:[238,210,146],beige:[40,86,101],alt:[36,80,94],sep:[222,184,104],acc:[232,200,128]}},
  {k:'blanc',n:'Blanc',b:[248,246,242],c:[208,202,194],d:[112,102,94],a:[170,150,120],o:.3,pal:{ink:[31,42,55],beige:[236,232,225],alt:[242,239,233],sep:[116,130,144],acc:[31,42,55]}},
  {k:'noir',n:'Noir',b:[24,24,26],c:[58,58,60],d:[206,200,190],a:[214,178,110],o:.85,pal:{ink:[240,232,214],beige:[44,44,46],alt:[36,36,38],sep:[214,178,110],acc:[222,188,122]}},
  {k:'vert',n:'Vert',b:[24,60,48],c:[54,98,80],d:[190,208,190],a:[214,190,120],o:.8,pal:{ink:[242,234,212],beige:[36,76,62],alt:[30,68,54],sep:[214,190,120],acc:[222,200,134]}},
  {k:'bordeaux',n:'Bordeaux',b:[88,26,36],c:[128,56,62],d:[236,212,198],a:[226,186,128],o:.8,pal:{ink:[248,232,216],beige:[106,38,48],alt:[98,32,42],sep:[226,186,128],acc:[234,198,144]}},
  {k:'rose',n:'Rose',b:[247,232,226],c:[228,198,190],d:[158,102,96],a:[196,142,120],o:.35,pal:{ink:[92,40,46],beige:[240,220,212],alt:[244,227,220],sep:[180,124,116],acc:[92,40,46]}},
  {k:'sable',n:'Sable',b:[241,231,213],c:[216,198,168],d:[146,114,80],a:[186,146,90],o:.35,pal:{ink:[74,50,30],beige:[232,218,194],alt:[237,225,204],sep:[160,126,88],acc:[74,50,30]}}
];
var MB={im:[],out:{},cv:{},st:{},soft:false,al:{},mix:{}};
function mbCol(k){ return MB.my&&MB.my[k]||MB_C.find(function(c){ return c.k===k; })||MB_C[0]; }
(function(){
  var N=BKD_L.find(function(s){ return s.k==='nuit'; }), T=BKD_TONE.nuit; N.n='Marbre'; N.d='Fond marbré en sept coloris, deux colonnes';
  MB_C.forEach(mbMk);
  function mbMk(c){
    var lt=!bksDark(c.b), p=Object.assign({ht:c.b},c.pal), i=lt?c.pal.ink:c.b;
    MB.st[c.k]=Object.assign({},N,{mar:c.k,page:c.b,pal:p,palL:{ink:i,beige:[245,243,239],alt:[250,249,246],sep:lt?c.pal.sep:[160,160,160],acc:i}});
    BKD_BG['nuit_'+c.k]=c.b; BKD_TONE['nuit_'+c.k]=lt?{sh:c.pal.ink,hi:[255,252,248],mix:.1,mixA:.36,ct:.05}:{sh:c.b.map(function(v){ return v*.5; }),hi:[255,244,224],mix:c.k==='petrole'?T.mix*.55:.16,mixA:.44,ct:.08}; return MB.st[c.k];
  }
  MB.mk=mbMk;
  var _d=bksDef; bksDef=function(b){ var s=_d.apply(this,arguments); return s===N||s&&s.k==='nuit'&&!s.mar?MB.st[mbCol(b&&b.show&&b.show.mar).k]:s; };
  var _k=bkdTk; bkdTk=function(s){ var r=_k.apply(this,arguments); return r&&s.mar&&s.k==='nuit'?r.replace(/^nuit/,'nuit_'+s.mar):r; };
  // le marbre remplace l'aplat de couleur, partout où une page est remplie
  var _p=bksPaper; bksPaper=function(doc){ var r=_p.apply(this,arguments);
    if(BK_ST&&BK_ST.mar&&BK_ST.page&&!doc.__mbw){ doc.__mbw={}; var f=doc.rect; doc.rect=function(x,y,w,h,st){ if(st==='F'&&x<=0&&y<=0&&w>=595&&h>=841&&BK_ST&&BK_ST.mar&&BK_ST.page&&mbPage(doc)) return doc; return f.apply(doc,arguments); }; }
    return r; };
  var _c=bkdChrome; bkdChrome=function(){ var o=MB.soft; MB.soft=true; try{ return _c.apply(this,arguments); } finally{ MB.soft=o; } };
  var _x=bkExtImages; bkExtImages=function(b){ var a=arguments, t=this; return (bksDef(b).mar&&b.print!=='l'&&b.print!=='n'?mbLoad():Promise.resolve()).then(function(){ return _x.apply(t,a); }); };
  var _i=bksImg; bksImg=function(doc,src,x,y,w,h,ent){ if(BKD_SZ[src]&&BKD_SZ[src].co) ent=1; return MB.al[src]&&BK_ST&&BK_ST.mar&&BK_ST.page&&mbPose(doc,src,x,y,w,h,ent)||_i.apply(this,arguments); };
  // choix du coloris, sous la galerie des styles
  var _h=bksStyHTML; bksStyHTML=function(b){ var h=_h.apply(this,arguments), D=bksDef(b); if(!D.mar) return h; var i=h.indexOf('<div class="bka-gal">'); setTimeout(mbSwatch,0);
    return h.slice(0,i)+'<div class="bka-lb">Coloris du marbre</div><div class="mb-cs" role="group" aria-label="Coloris du marbre">'+MB_C.map(function(c){ var on=c.k===D.mar; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="mbPick(\''+c.k+'\')"><i data-mb="'+c.k+'" style="background-color:rgb('+c.b.join()+')"></i><span>'+c.n+'</span></button>'; }).join('')+'</div>'+(b.print==='l'||b.print==='n'?'<p class="bka-hint">Le marbre apparaît seulement en « '+(BK_PRINTS.find(function(x){ return x[0]==='c'; })||['','Couleurs'])[1]+' » : ici, le papier reste blanc.</p>':'')+h.slice(i); };
  var _s=soinKey; soinKey=function(b){ return _s(b)+'|mb'+(b.show&&b.show.mar||''); };
})();
function mbPick(k){ if(bk2Frozen()) return; var b=bkGet(); if(!b.id) return; b.show=Object.assign({},b.show||{}); if(k==='petrole') delete b.show.mar; else b.show.mar=k; bksRe(b); }
function mbLoad(){
  if(MB.im.length) return Promise.resolve(); if(!MB.p) MB.p=Promise.all(MB_MAP.map(function(s){ return new Promise(function(ok,ko){ var i=new Image(); i.onload=function(){ ok(i); }; i.onerror=ko; i.src='data:image/jpeg;base64,'+s; }); })).then(function(L){ MB.im=L; }).catch(function(e){ MB.p=null; if(window.console) console.warn('Marbre',e); });
  return MB.p;
}
// texture i dans un coloris ; soft : veines adoucies là où il y a du texte
function mbCanvas(k,i,soft,W,H){
  var im=MB.im[i], C=mbCol(k), w=W||im.naturalWidth, h=H||im.naturalHeight, c=document.createElement('canvas'), x=c.getContext('2d'), d, a, n, q, r, g, l, px, py, f, j; c.width=w; c.height=h;
  if(W) x.drawImage(im,440,60,W*2.35,H*2.35,0,0,w,h); else x.drawImage(im,0,0); d=x.getImageData(0,0,w,h); a=d.data; n=w*h;
  function sm(v){ v=v<0?0:v>1?1:v; return v*v*(3-2*v); }
  var fx=[], fy=[]; for(q=0;q<w;q++) fx[q]=sm((Math.abs(q/w-.5)-.36)/.13); for(q=0;q<h;q++) fy[q]=sm((Math.abs(q/h-.5)-.41)/.08);
  for(q=0;q<n;q++){ j=q*4; f=soft?.42+.5*Math.max(fx[q%w],fy[q/w|0]):1; r=a[j]/255*(soft?.35+f*.65:1); g=a[j+1]/255*f; l=a[j+2]/255*C.o*f*(soft?.25+.75*f:1); if(l<.03) l=0; if(g<.02) g=0;
    for(px=0;px<3;px++){ py=C.b[px]+(C.c[px]-C.b[px])*r; py+=(C.d[px]-py)*g; a[j+px]=py+(C.a[px]-py)*l; } }
  x.putImageData(d,0,0); return c;
}
function mbGet(k,i,soft){
  var id=k+i+(soft?'s':'f'); if(MB.now!==k){ Object.keys(MB.cv).forEach(function(z){ MB.cv[z].width=1; }); MB.cv={}; MB.out={}; MB.mix={}; MB.now=k; } if(!MB.cv[id]) MB.cv[id]=mbCanvas(k,i,soft); return id;
}
function mbPage(doc){
  if(!MB.im.length) return false; var k=BK_ST.mar, n=doc.getCurrentPageInfo().pageNumber, s=MB.soft, i=s?[0,2][n%2]:1, id=mbGet(k,i,s), rot=n>1&&(n>>1)%2===1, o=id+(rot?'r':''), c, x, v=MB.cv[id];
  if(!MB.out[o]){ if(rot){ c=document.createElement('canvas'); c.width=v.width; c.height=v.height; x=c.getContext('2d'); x.translate(c.width,c.height); x.rotate(Math.PI); x.drawImage(v,0,0); MB.out[o]=c.toDataURL('image/jpeg',.84); c.width=1; } else MB.out[o]=v.toDataURL('image/jpeg',.84); }
  doc.addImage(MB.out[o],'JPEG',0,0,595.28,841.89,'mb'+o,'FAST'); doc.__mbw[n]={id:id,rot:rot}; return true;
}
// produit détouré, avec son ombre transparente
function mbAlpha(c,im,m){
  var z=Math.min(1,820/Math.max(c.width,c.height)), w=Math.round(c.width*z), h=Math.round(c.height*z), mw=m.m.width, mh=m.m.height, n=mw*mh, o=document.createElement('canvas'), x=o.getContext('2d'), q=document.createElement('canvas'), y=q.getContext('2d'), d, a, al, i; o.width=w; o.height=h; q.width=mw; q.height=mh;
  y.drawImage(im,0,0,mw,mh); d=y.getImageData(0,0,mw,mh); a=d.data; al=m.m.getContext('2d').getImageData(0,0,mw,mh).data;
  for(i=0;i<n;i++){ var l=a[i*4]*.299+a[i*4+1]*.587+a[i*4+2]*.114, s=m.dk?1:Math.min(1.03,Math.max(.25,l/(m.bl[i]*2.5+6))); if(al[i*4+3]>10) s=Math.min(1,Math.max(s,.8)); s=Math.min(1,s/.9); s=s*s*(3-2*s); var ex=Math.min(i%mw,mw-1-i%mw)/mw, ey=Math.min(i/mw|0,mh-1-(i/mw|0))/mh, eg=Math.min(1,Math.min(ex,ey)/.14); a[i*4]=a[i*4+1]=a[i*4+2]=0; a[i*4+3]=Math.round(255*(1-s)*.62*eg*eg*(3-2*eg)); }
  y.putImageData(d,0,0); x.imageSmoothingQuality='high'; x.filter='blur('+(w/220).toFixed(1)+'px)'; x.drawImage(q,0,0,w,h); x.filter='none';
  var p=document.createElement('canvas'), t=p.getContext('2d'); p.width=w; p.height=h; t.imageSmoothingQuality='high'; t.drawImage(m.m,0,0,w,h); t.globalCompositeOperation='source-in'; t.drawImage(c,0,0,w,h);
  // ombre portée : large et douce, puis serrée au contact (toujours visible, même si la photo était sur fond noir)
  var S=document.createElement('canvas'), u=S.getContext('2d'), sh=function(dx,dy,bl,op){ x.globalAlpha=op; x.filter='blur('+(w*bl).toFixed(1)+'px)'; x.drawImage(S,w*dx,w*dy); x.filter='none'; x.globalAlpha=1; }; S.width=w; S.height=h; u.drawImage(m.m,0,0,w,h); u.globalCompositeOperation='source-in'; u.fillStyle='#120c08'; u.fillRect(0,0,w,h);
  sh(.03,.05,.045,m.dk?.5:.3); sh(.008,.014,.012,m.dk?.45:.25); S.width=1;
  x.globalCompositeOperation='destination-out'; [[0,0,1,0],[w,0,-1,0],[0,0,0,1],[0,h,0,-1]].forEach(function(e){ var L=(e[2]?w:h)*.09, G=x.createLinearGradient(e[0],e[1],e[0]+e[2]*L,e[1]+e[3]*L); for(var i=0;i<=6;i++){ var v=1-i/6; G.addColorStop(i/6,'rgba(0,0,0,'+(v*v*(3-2*v)).toFixed(3)+')'); } x.fillStyle=G; x.fillRect(0,0,w,h); }); x.globalCompositeOperation='source-over';   // l'ombre s'éteint avant le bord de la photo
  x.drawImage(p,0,0); p.width=q.width=1; return o;
}
// pose le produit sur le morceau de marbre qui se trouve derrière lui
function mbPose(doc,src,x,y,w,h,ent){
  var P=doc.__mbw, pg, A=MB.al[src]; try{ pg=P&&P[doc.getCurrentPageInfo().pageNumber]; }catch(e){} if(!pg||!MB.cv[pg.id]) return false;
  var PW=595.28, PH=841.89, r=A.width/A.height, iw, ih, X, Y, s, fo=BKD_FO[src]||[.5,.5], Z=BKC.z; if(Z){ s=(ent?Math.min(w/r,h):Math.max(w/r,h))*(Z.s||1); iw=s*r; ih=s; X=x+(w-iw)*(ent?.5:fo[0])+(Z.x||0)*w; Y=y+(h-ih)*(ent?.5:fo[1])+(Z.y||0)*h; if(ent){ x=0; w=PW; if(y>PH/6) h=PH-y; else { h+=y; y=0; } } } else if(ent){ s=Math.min(w/r,h); iw=s*r; ih=s; X=x+(w-iw)/2; Y=y+(h-ih)/2; x=X; y=Y; w=iw; h=ih; } else { s=Math.max(w/r,h); iw=s*r; ih=s; X=x+(w-iw)*fo[0]; Y=y+(h-ih)*fo[1]; }
  var x2=Math.min(PW,x+w), y2=Math.min(PH,y+h); x=Math.max(0,x); y=Math.max(0,y); w=x2-x; h=y2-y; if(w<4||h<4) return false;
  if(doc.bz&&doc.bz.pose(src,x,y,w,h,X,Y,iw,ih)) return true;   // page en blocs : posé plus tard, à sa place
  return mbPut(doc,src,x,y,w,h,X,Y,iw,ih);
}
function mbPut(doc,src,x,y,w,h,X,Y,iw,ih){
  var PW=595.28, PH=841.89, A=MB.al[src], P=doc.__mbw, pg=P&&P[doc.getCurrentPageInfo().pageNumber]; if(!pg||!MB.cv[pg.id]||!A) return false;
  var key=[pg.id,pg.rot,src.length,src.slice(-60),x,y,w,h,X,Y,iw].map(function(v){ return typeof v==='number'?v.toFixed(1):v; }).join('|');
  if(!MB.mix[key]){ var z=Math.min(2.6,1100/Math.max(w,h),Math.max(1.6,A.width/iw)), c=document.createElement('canvas'), g=c.getContext('2d'), v=MB.cv[pg.id]; c.width=Math.round(w*z); c.height=Math.round(h*z); g.imageSmoothingQuality='high'; var kx=c.width/w, ky=c.height/h;
    g.save(); g.scale(kx,ky); g.translate(-x,-y); if(pg.rot){ g.translate(PW,PH); g.rotate(Math.PI); } g.drawImage(v,0,0,PW,PH); g.restore(); g.drawImage(A,(X-x)*kx,(Y-y)*ky,iw*kx,ih*ky); if(Object.keys(MB.mix).length>90) MB.mix={}; MB.mix[key]=c.toDataURL('image/jpeg',.88); c.width=1; }
  doc.addImage(MB.mix[key],'JPEG',x,y,w,h,undefined,'FAST'); return true;
}
// pastilles du choix de coloris
function mbSwatch(){ if(!document.querySelector('[data-mb]')) return; mbLoad().then(function(){ if(!MB.im.length) return; document.querySelectorAll('[data-mb]').forEach(function(e){ var k=e.getAttribute('data-mb'), s=MB.sw||(MB.sw={}); if(!s[k]){ var c=mbCanvas(k,1,false,190,120); s[k]=c.toDataURL('image/jpeg',.85); c.width=1; } e.style.backgroundImage='url('+s[k]+')'; }); }); }
