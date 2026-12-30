// ══ LIVRE : RECADRER ET RÉGLER UNE PHOTO ═══════════════════════════════
// Écran plein : cadre à tirer par les coins, photo qui bouge dessous, règle pour
// redresser, rotation, miroir, format ; réglages et filtres. La photo de la
// recette n'est jamais changée : les réglages sont gardés dans le livre, dans
// ph.e de la recette ou cover.e. {s: signature, q: quarts de tour, fl: miroir,
// a: degrés, c:[cx, cy, l, h] cadre en part de l'image tournée,
// l lumière, k contraste, v couleurs, t chaleur (-100 à 100), f: filtre}
var BCR={cur:null};
Object.assign(ICONS,{imgplus:'<path d="M20.5 12v6a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5h6M18 2.5v7M14.5 6h7"/><path d="m4 17 4.5-4.5 8 8"/>',cutb:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><ellipse cx="12" cy="12" rx="5" ry="4"/>',crop:'<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',flip:'<path d="M12 3v18" stroke-dasharray="2.5 2.5"/><path d="M8.5 7 3 18h5.5zM15.5 7 21 18h-5.5z"/>',turn:'<rect x="4" y="10" width="11" height="11" rx="1.5"/><path d="M12 5h4a4 4 0 0 1 4 4v4"/><path d="m14.5 2.5L12 5l2.5 2.5"/>',ratio:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 12V9h3M17 12v3h-3"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',contr:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',drop:'<path d="M12 3s6.5 6.8 6.5 11.3a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z"/>',therm:'<path d="M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>'});
var BCR_F=[['','Original'],['vif',{v:34,k:14},'Vif'],['dore',{t:36,v:14,l:5},'Doré'],['frais',{t:-32,v:8,l:4},'Frais'],['doux',{k:-22,l:10,v:-14},'Doux'],['franc',{k:42,v:10},'Contrasté'],['nb',{v:-100,k:14},'Noir et blanc'],['sepia',{v:-100,k:6,sp:1},'Sépia']];
var BCR_A=[['l','Lumière','sun'],['k','Contraste','contr'],['v','Couleurs','drop'],['t','Chaleur','therm']];
var BCR_R=[['','Libre'],['o','Original'],['1','Carré'],[4/3,'4:3'],[3/4,'3:4'],[3/2,'3:2'],[2/3,'2:3'],[595.28/841.89,'Page']];
function bcrOf(e,src){ return e&&e.s===bktSig(src)?e:null; }
// ── géométrie : [a,b,c,d,e,f], comme setTransform ──
function bcrMul(m,n){ return [m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]; }
function bcrOri(e,W,H){ var q=((e.q||0)%4+4)%4, m=q===1?[0,1,-1,0,H,0]:q===2?[-1,0,0,-1,W,H]:q===3?[0,-1,1,0,0,W]:[1,0,0,1,0,0]; if(e.fl) m=bcrMul(m,[-1,0,0,1,W,0]); return {m:m,w:q%2?H:W,h:q%2?W:H}; }
// photo d'origine → photo recadrée, en pixels
function bcrGeo(e,W,H){ var o=bcrOri(e,W,H), c=e.c||[.5,.5,1,1], w=c[2]*o.w, h=c[3]*o.h, a=(e.a||0)*Math.PI/180, C=Math.cos(a), S=Math.sin(a), cx=c[0]*o.w, cy=c[1]*o.h; return {w:w,h:h,m:bcrMul([C,S,-S,C,w/2-C*cx+S*cy,h/2-S*cx-C*cy],o.m)}; }
// traits de détourage (millièmes) de la photo d'origine vers la photo recadrée ; inv : retour
function bcrTr(T,e,W,H,inv){
  if(!e||!T) return T; var g=bcrGeo(e,W,H), m=g.m, d=m[0]*m[3]-m[1]*m[2], k=Math.max(W,H)/Math.max(g.w,g.h);
  return T.map(function(t){ var r=[t[0],Math.round((inv?t[1]/k:t[1]*k)*10)/10], i, x, y; for(i=2;i<t.length;i+=2){ if(inv){ x=t[i]*g.w/1000-m[4]; y=t[i+1]*g.h/1000-m[5]; r.push(Math.round((m[3]*x-m[2]*y)/d/W*1e4)/10,Math.round((m[0]*y-m[1]*x)/d/H*1e4)/10); } else { x=t[i]*W/1000; y=t[i+1]*H/1000; r.push(Math.round((m[0]*x+m[2]*y+m[4])/g.w*1e4)/10,Math.round((m[1]*x+m[3]*y+m[5])/g.h*1e4)/10); } } return r; });
}
// ── lumière, contraste, couleurs, chaleur, filtre ──
function bcrTone(c,e){
  var F=(BCR_F.find(function(f){ return f[0]===(e.f||''); })||[])[1], P={}; if(typeof F!=='object') F={}; ['l','k','v','t'].forEach(function(z){ P[z]=Math.max(-100,Math.min(100,(e[z]||0)))+(F[z]||0); }); if(!P.l&&!P.k&&!P.v&&!P.t&&!F.sp) return c;
  var x=c.getContext('2d',{willReadFrequently:true}), d=x.getImageData(0,0,c.width,c.height), a=d.data, G=Math.pow(2,-P.l/100*.95), K=P.k/100, L=[[],[],[]], i, j, sat=1+Math.max(-1,P.v/100)*(P.v>0?.9:1);
  for(i=0;i<256;i++) for(j=0;j<3;j++){ var v=i/255; v=Math.pow(v,G); v=K>0?v+(v*v*(3-2*v)-v)*K*1.3:v+(.5-v)*-K*.55; v*=1+(j===0?1:j===2?-1:.1)*P.t/100*.24; L[j][i]=255*v; }
  for(i=0;i<a.length;i+=4){ var r=L[0][a[i]], g=L[1][a[i+1]], b=L[2][a[i+2]], y=r*.299+g*.587+b*.114; r=y+(r-y)*sat; g=y+(g-y)*sat; b=y+(b-y)*sat; if(F.sp){ r=r*1.07+8; g=g*.96+2; b=b*.8; } a[i]=r; a[i+1]=g; a[i+2]=b; }
  x.putImageData(d,0,0); return c;
}
// photo du livre, une fois recadrée et réglée
function bcrMake(u,e){ return bkvImg(u).then(function(im){ if(!im) return null; try{ var g=bcrGeo(e,im.naturalWidth,im.naturalHeight), s=Math.min(1,1700/Math.max(g.w,g.h)), c=bkvCv(Math.max(2,Math.round(g.w*s)),Math.max(2,Math.round(g.h*s))), x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.setTransform.apply(x,bcrMul([s,0,0,s,0,0],g.m)); x.drawImage(im,0,0); x.setTransform(1,0,0,1,0,0); bcrTone(c,e); var o=c.toDataURL('image/jpeg',.88); BKD_SZ[o]={w:c.width,h:c.height}; c.width=1; return o; }catch(z){ if(window.console) console.warn('recadrage',z); return null; } }); }

// ══ ÉCRAN ══════════════════════════════════════════════════════════════
// id de recette, ou '' : ta photo de couverture. fr : cadre de la photo dans la page {w,h}
function bcrOpen(id,fr){
  var b=bkGet(), c=b.cover||{}, own=!id, r=own?null:bkWith(b,function(){ return bkR(id); }), it=own?null:bkGetItem(b,id), src=own?c.img:r&&r.image; if(bk2Frozen()||!src||!own&&!it) return; var e=bcrOf(own?c.e:(it.ph||{}).e,src)||{};
  toast('Ouverture de la photo…','info');
  bkdLoad(src).then(function(){ var z=BKD_IM[src]||{s:src}; return bkvImg(z.r0||z.s0||z.s); }).then(function(im){ if(!im){ toast('Photo illisible','err'); return; }
    var s=Math.min(1,1300/Math.max(im.naturalWidth,im.naturalHeight)), P=bkvCv(im.naturalWidth*s,im.naturalHeight*s); P.getContext('2d').drawImage(im,0,0,P.width,P.height);
    var C=BCR.cur={id:id||'',own:own,src:src,P:P,W:P.width,H:P.height,nm:own?'Couverture':r.name,tab:'c',ad:'l',rt:'',q:e.q||0,fl:e.fl?1:0,a:e.a||0,l:e.l||0,k:e.k||0,v:e.v||0,t:e.t||0,f:e.f||'',fr:fr||null,pt:{}}; var o=bcrOri(C,C.W,C.H), k=e.c||[.5,.5,1,1]; C.c={x:k[0]*o.w,y:k[1]*o.h,w:k[2]*o.w,h:k[3]*o.h}; C.was=JSON.stringify(bcrVal()); C.r0=C.c.w/C.c.h; C.c0=JSON.stringify(bcrVal().c||0);
    bcrUI(); try{ document.getElementById('toast').classList.remove('show'); }catch(x){} });
}
function bcrVal(){ var C=BCR.cur, o=bcrOri(C,C.W,C.H), e={}, c=[C.c.x/o.w,C.c.y/o.h,C.c.w/o.w,C.c.h/o.h].map(function(v){ return +v.toFixed(4); }); if(C.q%4) e.q=(C.q%4+4)%4; if(C.fl) e.fl=1; if(Math.abs(C.a)>=.05) e.a=+C.a.toFixed(1); if(e.a||c[2]<.997||c[3]<.997) e.c=c; ['l','k','v','t'].forEach(function(z){ if(C[z]) e[z]=Math.round(C[z]); }); if(C.f) e.f=C.f; return e; }
function bcrUI(){
  var C=BCR.cur, ov=document.getElementById('m-bkcrop'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkcrop'; document.body.appendChild(ov); }
  ov.innerHTML='<div class="modal bcr" role="dialog" aria-modal="true" aria-labelledby="bcr-t"><div class="bcr-h"><button type="button" class="btn btn-ghost" onclick="bcrClose()">Fermer</button><h3 id="bcr-t">'+esc(C.nm)+'</h3><button type="button" class="btn btn-gold" onclick="bcrSave()">OK</button></div><div class="bcr-t" id="bcr-tl"></div><div class="bcr-s" id="bcr-s"><canvas id="bcr-cv" tabindex="0" role="application" aria-label="Photo : fais-la glisser sous le cadre, ou tire les coins"></canvas></div><div class="bcr-b" id="bcr-b"></div><div class="bcr-n" role="tablist" aria-label="Outils">'+[['a','Ajuster','sun'],['f','Filtres','sparkle'],['c','Recadrer','crop']].map(function(t){ return '<button type="button" role="tab" data-t="'+t[0]+'" onclick="bcrTab(\''+t[0]+'\')">'+ic(t[2])+'<span>'+t[1]+'</span></button>'; }).join('')+'</div></div>';
  openMod('m-bkcrop'); boTop('m-bkcrop'); bcrToneP(); bcrTab('c'); bcrFit(); bcrBind(document.getElementById('bcr-cv'));
}
function bcrTab(k){ var C=BCR.cur; C.tab=k; document.querySelectorAll('#m-bkcrop .bcr-n button').forEach(function(b){ var on=b.getAttribute('data-t')===k; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); }); bcrTools(); bcrBar(); bcrDraw(); }
function bcrTools(){
  var C=BCR.cur, e=document.getElementById('bcr-tl'), t=function(f,i,l,on){ return '<button type="button" class="bo-t'+(on?' on':'')+'" onclick="'+f+'" title="'+l+'" aria-label="'+l+'"'+(on!=null?' aria-pressed="'+!!on+'"':'')+'>'+ic(i)+'</button>'; }, ch=JSON.stringify(bcrVal())!=='{}';
  e.innerHTML=(C.tab==='c'?t('bcrFlip()','flip','Retourner en miroir')+t('bcrTurn()','turn','Tourner d’un quart de tour'):'')+'<button type="button" class="btn btn-ghost btn-sm bcr-z" onclick="bcrReset()"'+(ch?'':' disabled')+'>Réinitialiser</button>'+(C.tab==='c'?t('bcrRat()','ratio','Format du cadre',!!C.ro):'');
}
function bcrBar(){
  var C=BCR.cur, e=document.getElementById('bcr-b'), h='', keep=C.tab==='f'&&e.querySelector('.bcr-f'), sl=keep?keep.scrollLeft:0;
  if(C.tab==='f') h='<div class="bcr-f" role="group" aria-label="Filtres">'+BCR_F.map(function(f){ var on=C.f===f[0]; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="bcrFil(\''+f[0]+'\')"><canvas data-f="'+f[0]+'" width="112" height="112"></canvas><span>'+(f[2]||f[1])+'</span></button>'; }).join('')+'</div>';
  else { if(C.tab==='a') h='<div class="bcr-a" role="group" aria-label="Réglage">'+BCR_A.map(function(a){ var on=C.ad===a[0]; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="bcrAd(\''+a[0]+'\')"><i>'+(C[a[0]]?(C[a[0]]>0?'+':'−')+Math.abs(Math.round(C[a[0]])):ic(a[2]))+'</i><span>'+a[1]+'</span></button>'; }).join('')+'</div>'; else if(C.ro) h='<div class="bcr-r" role="group" aria-label="Format du cadre">'+BCR_R.concat(C.fr?[['p','Place dans la page']]:[]).map(function(r){ var on=String(C.rt)===String(r[0]); return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="bcrRt(\''+r[0]+'\')">'+r[1]+'</button>'; }).join('')+'</div>';
    h+='<div class="bcr-v" id="bcr-v" aria-hidden="true"></div><canvas class="bcr-ru" id="bcr-ru" tabindex="0" role="slider"></canvas>'; }
  e.innerHTML=h; if(C.tab==='f'){ if(keep) e.querySelector('.bcr-f').scrollLeft=sl; e.querySelectorAll('canvas').forEach(function(c){ var q=bcrOri(C,C.W,C.H), z=Math.min(C.c.w,C.c.h), x=c.getContext('2d',{willReadFrequently:true}), s=112/z, g=bcrGeo({q:C.q,fl:C.fl,a:C.a,c:[C.c.x/q.w,C.c.y/q.h,z/q.w,z/q.h]},C.W,C.H); x.setTransform.apply(x,bcrMul([s,0,0,s,0,0],g.m)); x.drawImage(C.P,0,0); x.setTransform(1,0,0,1,0,0); bcrTone(c,{f:c.getAttribute('data-f'),l:C.l,k:C.k,v:C.v,t:C.t}); }); }
  else bcrRu(document.getElementById('bcr-ru'));
}
// ── règle : -45 à 45 degrés, ou -100 à 100 ──
function bcrRg(){ var C=BCR.cur; return C.tab==='c'?{k:'a',m:45,st:7,l:'Redresser',u:' degrés'}:{k:C.ad,m:100,st:3.4,l:(BCR_A.find(function(a){ return a[0]===C.ad; })||[])[1],u:''}; }
function bcrRuD(){
  var C=BCR.cur, c=document.getElementById('bcr-ru'), v=document.getElementById('bcr-v'); if(!C||!c) return; var g=bcrRg(), d=Math.min(2,devicePixelRatio||1), w=c.clientWidth, h=c.clientHeight, x, i, val=C[g.k]; if(c.width!==Math.round(w*d)){ c.width=Math.round(w*d); c.height=Math.round(h*d); } x=c.getContext('2d'); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h); var col=getComputedStyle(c).color;
  x.lineCap='round'; for(i=-g.m;i<=g.m;i+=g.m===45?1:2){ var X=w/2+(i-val)*g.st, big=i%(g.m===45?10:20)===0; if(X<0||X>w) continue; x.globalAlpha=(big?.95:.38)*Math.min(1,Math.min(X,w-X)/(w*.22)+.05); x.lineWidth=big?1.8:1.2; x.strokeStyle=col; x.beginPath(); x.moveTo(X,h-12); x.lineTo(X,h-12-(big?18:12)); x.stroke(); if(!i){ x.fillStyle=col; x.beginPath(); x.arc(X,4,2.4,0,7); x.fill(); } }
  x.globalAlpha=1; x.lineWidth=2.6; x.strokeStyle=col; x.beginPath(); x.moveTo(w/2,h-8); x.lineTo(w/2,h-36); x.stroke();
  var t=g.m===45?(+val.toFixed(1)).toString().replace('.',','):Math.round(val); v.textContent=(g.m===45?'Redresser ':'')+(val>0&&g.m>45?'+':'')+String(t).replace('-','−')+(g.m===45?'°':''); c.setAttribute('aria-label',g.l); c.setAttribute('aria-valuemin',-g.m); c.setAttribute('aria-valuemax',g.m); c.setAttribute('aria-valuenow',Math.round(val)); c.setAttribute('aria-valuetext',String(t)+g.u);
}
function bcrRu(c){
  var X=null, v0=0; bcrRuD(); function set(v){ var C=BCR.cur, g=bcrRg(); v=Math.max(-g.m,Math.min(g.m,v)); if(Math.abs(v)<(g.m===45?.35:1.6)) v=0; if(v===C[g.k]) return; C[g.k]=v; if(g.k==='a') bcrStr(); else { bcrToneP(); bcrDraw(); } bcrRuD(); bcrTools(); }
  c.onpointerdown=function(e){ e.preventDefault(); try{ c.setPointerCapture(e.pointerId); }catch(z){} X=e.clientX; v0=BCR.cur[bcrRg().k]; BCR.cur.base=null; BCR.cur.gr=1; }; c.onpointermove=function(e){ if(X==null) return; set(v0-(e.clientX-X)/bcrRg().st*(e.pointerType==='mouse'?1:.8)); };
  c.onpointerup=c.onpointercancel=function(){ if(X==null) return; X=null; var C=BCR.cur; C.base=null; C.gr=0; bcrDraw(); if(C.tab==='a') bcrBar(); }; c.ondblclick=function(){ BCR.cur.base=null; set(0); };
  c.onkeydown=function(e){ var k={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]; if(k){ e.preventDefault(); set(BCR.cur[bcrRg().k]+k*(bcrRg().m===45?1:5)); } };
}
// ── cadre : toujours dans la photo ──
function bcrIn(c,a){ var o=bcrOri(BCR.cur,BCR.cur.W,BCR.cur.H), z=(a!=null?a:BCR.cur.a)*Math.PI/180, C=Math.abs(Math.cos(z)), S=Math.abs(Math.sin(z)), hx=(c.w*C+c.h*S)/2, hy=(c.w*S+c.h*C)/2, k=Math.min(1,o.w/2/hx,o.h/2/hy); return {o:o,hx:hx,hy:hy,k:k}; }
function bcrOk(c){ var i=bcrIn(c); return i.k>=.9999&&c.x>=i.hx-.5&&c.x<=i.o.w-i.hx+.5&&c.y>=i.hy-.5&&c.y<=i.o.h-i.hy+.5; }
function bcrSet(c){ var i=bcrIn(c), w=c.w*i.k, h=c.h*i.k, hx=i.hx*i.k, hy=i.hy*i.k; BCR.cur.c={x:Math.max(hx,Math.min(i.o.w-hx,c.x)),y:Math.max(hy,Math.min(i.o.h-hy,c.y)),w:w,h:h}; }
function bcrStr(){ var C=BCR.cur; if(!C.base) C.base=Object.assign({},C.c); bcrSet(C.base); C.vt=null; bcrDraw(); }
function bcrFlip(){ var C=BCR.cur, o=bcrOri(C,C.W,C.H); C.fl=C.fl?0:1; if(C.q%2) C.q=(C.q+2)%4; C.a=-C.a; C.c.x=o.w-C.c.x; bcrRuD(); bcrTools(); bcrDraw(); }
function bcrTurn(){ var C=BCR.cur, o=bcrOri(C,C.W,C.H), c=C.c; C.q=(C.q+1)%4; C.c={x:o.h-c.y,y:c.x,w:c.h,h:c.w}; if(+C.rt) C.rt=''; C.vt=null; bcrTools(); bcrDraw(); if(C.ro) bcrBar(); }
function bcrRat(){ BCR.cur.ro=!BCR.cur.ro; bcrTools(); bcrBar(); bcrFit(); }
function bcrRv(){ var C=BCR.cur, o=bcrOri(C,C.W,C.H); return C.rt==='o'?o.w/o.h:C.rt==='p'&&C.fr?C.fr.w/C.fr.h:+C.rt||0; }
function bcrRt(k){ var C=BCR.cur, r, w; C.rt=k; r=bcrRv(); if(r){ w=Math.max(C.c.w,C.c.h*r); bcrSet({x:C.c.x,y:C.c.y,w:w,h:w/r}); } C.vt=null; bcrBar(); bcrTools(); bcrDraw(); }
function bcrReset(){ var C=BCR.cur, o; C.q=C.fl=C.a=C.l=C.k=C.v=C.t=0; C.f=C.rt=''; o=bcrOri(C,C.W,C.H); C.c={x:o.w/2,y:o.h/2,w:o.w,h:o.h}; C.vt=null; bcrToneP(); bcrTools(); bcrBar(); bcrDraw(); }
function bcrAd(k){ BCR.cur.ad=k; bcrBar(); }
function bcrFil(k){ var C=BCR.cur; C.f=k; bcrToneP(); bcrTools(); document.querySelectorAll('#bcr-b .bcr-f button').forEach(function(b){ var on=b.querySelector('canvas').getAttribute('data-f')===k; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); bcrDraw(); }
function bcrToneP(){ var C=BCR.cur, k=[C.l,C.k,C.v,C.t,C.f].join(); if(C.Tk===k) return; C.Tk=k; if(!C.T) C.T=bkvCv(C.W,C.H); var x=C.T.getContext('2d',{willReadFrequently:true}); x.drawImage(C.P,0,0); bcrTone(C.T,C); }
// ── dessin : v = {s échelle, x, y centre du cadre à l'écran, cx, cy point de la photo à cet endroit} ──
function bcrFit(){ var C=BCR.cur, bx=document.getElementById('bcr-s'), c=document.getElementById('bcr-cv'); if(!C||!c) return; var d=Math.min(2,devicePixelRatio||1); C.d=d; C.sw=bx.clientWidth; C.sh=bx.clientHeight; c.width=C.sw*d; c.height=C.sh*d; C.vt=C.vw=null; bcrDraw(); bcrRuD(); }
function bcrTgt(){ var C=BCR.cur, m=C.tab==='c'?26:14; return {s:Math.min((C.sw-2*m)/C.c.w,(C.sh-2*m)/C.c.h),x:C.sw/2,y:C.sh/2,cx:C.c.x,cy:C.c.y}; }
function bcrDraw(){ var C=BCR.cur; if(!C||C.rq) return; C.rq=requestAnimationFrame(function(){ C.rq=0; if(BCR.cur!==C) return; bcrPaint(); }); }
function bcrPaint(){
  var C=BCR.cur, cv=document.getElementById('bcr-cv'); if(!cv) return; var T=bcrTgt(), V=C.vw, go=false; if(C.hold) V=C.vw=C.hold; else if(!V||C.gr||matchMedia('(prefers-reduced-motion:reduce)').matches) V=C.vw=T; else { ['s','x','y','cx','cy'].forEach(function(k){ var d=T[k]-V[k]; if(Math.abs(d)>(k==='s'?T.s*.002:.4)){ V[k]+=d*.28; go=true; } else V[k]=T[k]; }); }
  var x=cv.getContext('2d'), a=C.a*Math.PI/180, d=C.d, R=[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0], o=bcrOri(C,C.W,C.H), M=bcrMul([d*V.s,0,0,d*V.s,d*V.x,d*V.y],bcrMul(R,bcrMul([1,0,0,1,-V.cx,-V.cy],o.m))); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,cv.width,cv.height); x.imageSmoothingQuality='high';
  var F=bcrFr(), cs=getComputedStyle(cv), ink=cs.color, on=C.tab==='c'; x.save(); if(!on){ x.beginPath(); x.rect(F.x*d,F.y*d,F.w*d,F.h*d); x.clip(); } x.setTransform.apply(x,M); x.drawImage(C.T,0,0); x.restore(); x.setTransform(d,0,0,d,0,0);
  if(on){ x.fillStyle=cs.backgroundColor; x.globalAlpha=C.gr||C.hold?.55:.8; x.beginPath(); x.rect(0,0,C.sw,C.sh); x.rect(F.x+F.w,F.y,-F.w,F.h); x.fill('evenodd'); x.globalAlpha=1;
    x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=1; if(C.gr||C.hold){ x.beginPath(); for(var i=1;i<3;i++){ x.moveTo(F.x+F.w*i/3,F.y); x.lineTo(F.x+F.w*i/3,F.y+F.h); x.moveTo(F.x,F.y+F.h*i/3); x.lineTo(F.x+F.w,F.y+F.h*i/3); } x.stroke(); }
    x.strokeStyle=ink; x.lineWidth=1; x.strokeRect(F.x-.5,F.y-.5,F.w+1,F.h+1); x.lineWidth=4; x.lineCap='butt'; x.lineJoin='miter'; var L=Math.min(24,F.w*.3,F.h*.3), u=2; [[0,0,1,1],[1,0,-1,1],[0,1,1,-1],[1,1,-1,-1]].forEach(function(q){ var X=F.x+q[0]*F.w-u*q[2], Y=F.y+q[1]*F.h-u*q[3]; x.beginPath(); x.moveTo(X,Y+q[3]*L); x.lineTo(X,Y); x.lineTo(X+q[2]*L,Y); x.stroke(); }); [[.5,0,1,0],[.5,1,1,0],[0,.5,0,1],[1,.5,0,1]].forEach(function(q){ var X=F.x+q[0]*F.w+(q[0]===0?-u:q[0]===1?u:0), Y=F.y+q[1]*F.h+(q[1]===0?-u:q[1]===1?u:0); x.beginPath(); x.moveTo(X-q[2]*L/2,Y-q[3]*L/2); x.lineTo(X+q[2]*L/2,Y+q[3]*L/2); x.stroke(); }); }
  if(go) bcrDraw();
}
// cadre à l'écran, dans la vue du moment
function bcrFr(){ var C=BCR.cur, V=C.vw||bcrTgt(), a=C.a*Math.PI/180, dx=C.c.x-V.cx, dy=C.c.y-V.cy, X=V.x+V.s*(Math.cos(a)*dx-Math.sin(a)*dy), Y=V.y+V.s*(Math.sin(a)*dx+Math.cos(a)*dy); return {x:X-C.c.w*V.s/2,y:Y-C.c.h*V.s/2,w:C.c.w*V.s,h:C.c.h*V.s}; }
function bcrBind(cv){
  var G=null, two=null; function at(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; } function ends(){ var C=BCR.cur; C.hold=null; C.gr=0; bcrTools(); bcrDraw(); }
  function grab(p){ var F=bcrFr(), t=30, hx=Math.abs(p[0]-F.x)<t?-1:Math.abs(p[0]-F.x-F.w)<t?1:0, hy=Math.abs(p[1]-F.y)<t?-1:Math.abs(p[1]-F.y-F.h)<t?1:0, inX=p[0]>F.x-t&&p[0]<F.x+F.w+t, inY=p[1]>F.y-t&&p[1]<F.y+F.h+t; return inX&&inY&&(hx||hy)?[hx,hy]:null; }
  cv.onpointerdown=function(e){ var C=BCR.cur; if(C.tab!=='c') return; e.preventDefault(); cv.focus({preventScroll:true}); try{ cv.setPointerCapture(e.pointerId); }catch(z){} C.pt[e.pointerId]=at(e); var K=Object.keys(C.pt); C.vw=Object.assign({},bcrTgt()); C.gr=1; if(K.length===2){ var a=C.pt[K[0]], b=C.pt[K[1]]; two={d:Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),c:Object.assign({},C.c)}; G=null; C.hold=null; return; } if(K.length>1) return; var p=at(e), h=grab(p); G={p:p,h:h,F:bcrFr(),V:C.vw,c:Object.assign({},C.c)}; if(h) C.hold=Object.assign({},C.vw); bcrDraw(); };
  cv.onpointermove=function(e){ var C=BCR.cur; if(!C||!C.pt[e.pointerId]){ if(C&&C.tab==='c'&&e.pointerType==='mouse'){ var h=grab(at(e)); cv.style.cursor=!h?'move':h[0]&&h[1]?(h[0]===h[1]?'nwse-resize':'nesw-resize'):h[0]?'ew-resize':'ns-resize'; } return; } C.pt[e.pointerId]=at(e); var a=C.a*Math.PI/180, co=Math.cos(a), si=Math.sin(a);
    if(two){ var K=Object.keys(C.pt), A=C.pt[K[0]], B=C.pt[K[1]]; if(!B) return; var k=two.d/Math.max(20,Math.hypot(A[0]-B[0],A[1]-B[1])), mn=60/Math.min(two.c.w,two.c.h); k=Math.max(k,mn); bcrSet({x:two.c.x,y:two.c.y,w:two.c.w*k,h:two.c.h*k}); bcrDraw(); return; } if(!G) return; var p=at(e), dx=p[0]-G.p[0], dy=p[1]-G.p[1], s=G.V.s;
    if(!G.h){ bcrSet({x:G.c.x-(co*dx+si*dy)/s,y:G.c.y-(-si*dx+co*dy)/s,w:G.c.w,h:G.c.h}); C.vw=null; bcrDraw(); return; }
    var F0=G.F, r=bcrRv(), mk=function(t){ var F={x:F0.x,y:F0.y,w:F0.w,h:F0.h}, ux=dx*t*G.h[0], uy=dy*t*G.h[1], mi=44; if(r){ var q=G.h[0]&&G.h[1]?(ux+uy*r)/2:G.h[0]?ux:uy*r; F.w=Math.max(mi,F0.w+q); F.h=F.w/r; } else { F.w=Math.max(mi,F0.w+(G.h[0]?ux:0)); F.h=Math.max(mi,F0.h+(G.h[1]?uy:0)); } F.x=G.h[0]<0?F0.x+F0.w-F.w:G.h[0]?F0.x:F0.x+(F0.w-F.w)/2; F.y=G.h[1]<0?F0.y+F0.h-F.h:G.h[1]?F0.y:F0.y+(F0.h-F.h)/2; var X=(F.x+F.w/2-G.V.x)/s, Y=(F.y+F.h/2-G.V.y)/s; return {x:G.V.cx+co*X+si*Y,y:G.V.cy-si*X+co*Y,w:F.w/s,h:F.h/s}; }, c=mk(1);
    if(!bcrOk(c)){ if(!r&&G.h[0]&&G.h[1]){ var bx=dx, by=dy, lx, ly; dy=0; lx=lim(); dx=0; dy=by; ly=lim(); dx=bx*lx; dy=by*ly; c=mk(lim()); } else c=mk(lim()); } C.c=c; bcrDraw(); function lim(){ var lo=0, hi=1, i, m; if(bcrOk(mk(1))) return 1; for(i=0;i<14;i++){ m=(lo+hi)/2; if(bcrOk(mk(m))) lo=m; else hi=m; } return lo; } };
  function up(e){ var C=BCR.cur; if(!C||!C.pt[e.pointerId]) return; delete C.pt[e.pointerId]; if(two&&Object.keys(C.pt).length) return; if(!Object.keys(C.pt).length){ if(C.hold) C.vw=C.hold; two=G=null; ends(); } } cv.onpointerup=up; cv.onpointercancel=up;
  cv.onwheel=function(e){ var C=BCR.cur; if(C.tab!=='c') return; e.preventDefault(); var k=Math.max(Math.exp(e.deltaY*.0014),60/Math.min(C.c.w,C.c.h)); bcrSet({x:C.c.x,y:C.c.y,w:C.c.w*k,h:C.c.h*k}); bcrDraw(); clearTimeout(C.wt); C.wt=setTimeout(function(){ if(BCR.cur===C) bcrTools(); },200); };
  cv.onkeydown=function(e){ var C=BCR.cur, s=C.c.w*.02, k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key], z=e.key==='+'?.95:e.key==='-'?1.05:0; if(C.tab!=='c'||!k&&!z) return; e.preventDefault(); bcrSet(k?{x:C.c.x+k[0],y:C.c.y+k[1],w:C.c.w,h:C.c.h}:{x:C.c.x,y:C.c.y,w:C.c.w*z,h:C.c.h*z}); bcrTools(); bcrDraw(); };
}
function bcrClose(){ var C=BCR.cur; function out(){ BCR.cur=null; closeMod('m-bkcrop'); } if(!C||JSON.stringify(bcrVal())===C.was) return out(); gfAsk({title:'Garder tes changements\u00a0?',html:'<p>La photo a été modifiée.</p>',btn:[{t:'Enregistrer',c:'btn-gold',f:bcrSave},{t:'Quitter sans enregistrer',f:out}]}); boTop('m-gf'); }
function bcrSave(){
  var C=BCR.cur, b=bkGet(), e, o; if(!C||!b.id) return; e=bcrVal(); if(JSON.stringify(e)===C.was){ BCR.cur=null; closeMod('m-bkcrop'); return; } var was=JSON.stringify(b), cut=JSON.stringify(e.c||0)!==C.c0||JSON.stringify([e.q,e.fl])!==JSON.stringify([JSON.parse(C.was).q,JSON.parse(C.was).fl]), r=C.c.w/C.c.h; if(Object.keys(e).length) e.s=bktSig(C.src); else e=null;
  if(C.own){ b.cover=Object.assign({},b.cover||{}); if(e) b.cover.e=e; else delete b.cover.e; if(cut) delete b.cover.z; } else { o=bkGetItem(b,C.id); if(!o) return; o.ph=Object.assign({},o.ph||{}); if(e) o.ph.e=e; else delete o.ph.e; if(cut){ delete o.ph.f; bcrPlace(o,C,r); } if(!Object.keys(o.ph).length) delete o.ph; }
  BCR.cur=null; bkSave(b); closeMod('m-bkcrop'); bksRe0(); bksLive(true); bptUndo('Photo modifiée',was,b.id);
}
// nouveau format : la place dans la page prend la même forme, au même endroit
function bcrPlace(o,C,r){ var f=o.ph.r||C.fr, w, h, x, y; if(!f||!f.w||f.w>560&&f.h>780||Math.abs(f.w/f.h/r-1)<.03||!o.ph.r&&Math.abs(C.r0/r-1)<.03) return; if(f.w>560&&595.28/r<520){ w=f.w; h=w/r; } else { w=Math.sqrt(f.w*f.h*r); h=w/r; if(w>560){ w=560; h=w/r; } if(h>560){ h=560; w=h*r; } } x=f.x+(f.w-w)/2; y=f.y<4?0:f.y+f.h>838?841.89-h:f.y+(f.h-h)/2; if(f.y<4&&w<560) y=36; o.ph.r=bptBox({x:x,y:y,w:w,h:h}); }
window.addEventListener('resize',function(){ if(BCR.cur&&document.getElementById('bcr-cv')) bcrFit(); });
