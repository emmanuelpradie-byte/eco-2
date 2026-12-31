// ══ LIVRE : TOUTES LES PAGES EN BLOCS ══════════════════════════════════
// Couverture, sommaire, intercalaires, textes, commande, bon, planning, index,
// pages blanches, et les recettes en « Mon thème » : la page est dessinée comme
// d'habitude, chaque trait est noté, puis regroupé en blocs (titre, liste,
// photo…) que la fenêtre de bookpage.js sait déplacer. Gardé dans le livre :
// b.pl['clé#page'] = {b:{bloc:{dx,dy,sz,f,al,c,tx,k}}, el:[zones ajoutées]}.
// Sans réglage, rien n'est noté et la page est dessinée directement.
var BZ={rec:null,ch:0};
var BZ_N={t:'Titre',s:'Sous-titre',i:'Ingrédients',a:'Allergènes',m:'Méthode',n:'Note',r:'Résumé',lg:'Logo'};
var BZ_B={toc:'Sommaire',index:'Index',bon:'Tableau',cmd:'Tableau',plan:'Planning',text:'Texte',chap:'Recettes',fam:'Recettes',anx:'Contenu'};
var BZ_P={cover:'Couverture',toc:'Sommaire',index:'Index',bon:'Bon d’économat',cmd:'Commande',plan:'Planning',anx:'Annexe',blank:'Page blanche',ext:'Page jointe'};
function bzKey(e){ return e.k==='ext'?'ext:'+((e.att||{}).id||'')+':'+e.p:bkKey(e); }

// ── noter une page au lieu de la dessiner ──
var BZ_ST={setFont:1,setFontSize:1,setTextColor:1,setFillColor:1,setDrawColor:1,setLineWidth:1,setLineDashPattern:1,setLineCap:1,setLineJoin:1,setGState:1}, BZ_DR={text:1,rect:1,line:1,lines:1,addImage:1,link:1,roundedRect:1,circle:1,ellipse:1,triangle:1,saveGraphicsState:1,restoreGraphicsState:1,clip:1,discardPath:1};
function bzDoc(d,b,e0){
  var pl=b.pl||{}, rec=BZ.rec, ov={}; if(!rec&&!Object.keys(pl).length) return d;
  var Q={d:d,b:b,pg:{},cur:null,tag:null,st:{},stk:[],g:null}, F0=d.getFont(), X; Q.st={setFont:[F0.fontName,F0.fontStyle],setFontSize:[d.getFontSize()],setTextColor:[d.getTextColor()],setFillColor:[d.getFillColor()],setDrawColor:[d.getDrawColor()],setLineWidth:[.6],setLineDashPattern:[[],0]};
  Q.begin=function(e,from){ Q.cur=bksDefOff(b,e)?null:{e:e,key:bzKey(e),from:from}; Q.tag=null; }; Q.end=function(to){ if(Q.cur) for(var p=Q.cur.from;p<=to;p++) page(p); Q.cur=null; Q.tag=null; }; Q.tg=function(t){ Q.tag=t; };
  function page(p){ if(p in Q.pg) return Q.pg[p]; var c=Q.cur, r=null; if(!c||p<c.from) return null; var i=p-c.from; if(rec&&rec.key===c.key||pl[c.key+'#'+i]) r={key:c.key,e:c.e,i:i,p:p,ops:[]}; Q.pg[p]=r; if(r&&rec&&rec.key===c.key) rec.P[i]=r; return r; }
  function push(P,o){ if(d.__mbw&&d.__mbw[P.p]) P.mb=d.__mbw[P.p]; o.st=Q.st; o.c=BZ.ch>0; o.t=Q.tag; if(Q.g){ Q.g.L.push(o); if(o.m==='addImage') Q.g.im=1; } else P.ops.push(o); }
  Q.flush=function(){ if(Q.done||rec) return; Q.done=1; var n=d.getNumberOfPages(); Object.keys(Q.pg).forEach(function(p){ var P=Q.pg[p]; if(!P) return; d.setPage(+p); if(window.BKW&&BKW.frp) BKW.frp[p]=1; bzPlay(d,b,P,pl[P.key+'#'+P.i]||{},{}); }); d.setPage(n); };
  // produit détouré sur le marbre : noté à part, son fond suit la nouvelle place
  Q.pose=function(src,x,y,w,h,X0,Y0,iw,ih){ var P=page(d.getCurrentPageInfo().pageNumber); if(!P) return false; var bb=[Math.max(x,X0),Math.max(y,Y0),Math.min(x+w,X0+iw),Math.min(y+h,Y0+ih)]; push(P,{m:'mb',a:[src,x,y,w,h,X0,Y0,iw,ih],im:1,bb:bb}); return true; };
  X=new Proxy(d,{get:function(t,k){
    if(k==='bz') return Q; if(k in ov) return ov[k]; var v=t[k]; if(typeof v!=='function'||typeof k!=='string'||/^[A-Z]/.test(k)) return v;
    if(k==='output'||k==='save') return function(){ Q.flush(); return v.apply(t,arguments); };
    if(rec&&(k==='addFont'||k==='addFileToVFS')) return function(){ rec.add.push([k,arguments]); return v.apply(t,arguments); };
    if(BZ_ST[k]) return function(){ var z=v.apply(t,arguments); Q.st=Object.assign({},Q.st); Q.st[k]=arguments; return z===t?X:z; };
    if(BZ_DR[k]) return function(){
      var P=page(t.getCurrentPageInfo().pageNumber), a=arguments; if(k==='restoreGraphicsState'){ Q.st=Q.stk.pop()||Q.st; } if(k==='saveGraphicsState') Q.stk.push(Q.st);
      if(!P){ var z=v.apply(t,a); if(k==='restoreGraphicsState') Object.keys(Q.st).forEach(function(s){ if(s!=='setFont'&&s!=='setGState') try{ t[s].apply(t,Q.st[s]); }catch(x){} }); return z===t?X:z; }
      if(k==='saveGraphicsState'){ var g={m:'g',L:[],up:Q.g}; Q.g=g; return X; } if(k==='restoreGraphicsState'){ var o=Q.g; if(o){ Q.g=o.up; delete o.up; push(P,o); } return X; }
      push(P,{m:k,a:[].slice.call(a),fs:k==='text'?t.getFontSize():0,bb:bzBB(t,k,a)}); return X; };
    return function(){ var z=v.apply(t,arguments); return z===t?X:z; }; },set:function(t,k,v){ if(typeof v==='function') ov[k]=v; else t[k]=v; return true; }});
  return X;
}
// recettes d'un style dessiné : leurs blocs sont dans bookblocs.js
function bksDefOff(b,e){ return e.k==='rec'&&!!bksDef(b).tbl; }
// place prise par un trait, un texte ou une image
function bzBB(d,k,a){
  function bx(x,y,w,h){ return [Math.min(x,x+w),Math.min(y,y+h),Math.max(x,x+w),Math.max(y,y+h)]; }
  if(k==='text'){ var L=(Array.isArray(a[0])?a[0]:[a[0]]).map(String), o=a[3]||{}, fs=d.getFontSize(), cs=o.charSpace||0, w=L.reduce(function(m,s){ return Math.max(m,d.getTextWidth(s)+cs*Math.max(0,s.length-1)); },0), al=o.align||'left', x=a[1]-(al==='center'?w/2:al==='right'?w:0), y=a[2], h=(L.length-1)*fs*(o.lineHeightFactor||1.15); if(!o.angle) return [x,y-fs*.78,x+w,y+h+fs*.24];
    var A=(typeof o.angle==='number'?o.angle:0)*Math.PI/180, C=[[0,-fs*.24],[w,-fs*.24],[0,fs*.78],[w,fs*.78]].map(function(p){ return [a[1]+p[0]*Math.cos(A)-p[1]*Math.sin(A),y-p[0]*Math.sin(A)-p[1]*Math.cos(A)]; }), xs=C.map(function(p){ return p[0]; }), ys=C.map(function(p){ return p[1]; }); return [Math.min.apply(0,xs),Math.min.apply(0,ys),Math.max.apply(0,xs),Math.max.apply(0,ys)]; }
  if(k==='rect'||k==='roundedRect'||k==='link') return bx(a[0],a[1],a[2],a[3]); if(k==='line') return bx(a[0],a[1],a[2]-a[0],a[3]-a[1]); if(k==='addImage') return typeof a[1]==='string'?bx(a[2],a[3],a[4],a[5]):bx(a[1],a[2],a[3],a[4]);
  if(k==='circle') return bx(a[0]-a[2],a[1]-a[2],2*a[2],2*a[2]); if(k==='ellipse') return bx(a[0]-a[2],a[1]-a[3],2*a[2],2*a[3]); if(k==='triangle') return [Math.min(a[0],a[2],a[4]),Math.min(a[1],a[3],a[5]),Math.max(a[0],a[2],a[4]),Math.max(a[1],a[3],a[5])];
  if(k==='lines'){ var x=a[1], y=a[2], s=a[3]||[1,1], b=[x,y,x,y]; a[0].forEach(function(p){ for(var i=0;i<p.length;i+=2){ var X=x+p[i]*s[0], Y=y+p[i+1]*s[1]; b=[Math.min(b[0],X),Math.min(b[1],Y),Math.max(b[2],X),Math.max(b[3],Y)]; } x+=p[p.length-2]*s[0]; y+=p[p.length-1]*s[1]; }); return b; }
  return null;
}
function bzU(a,b){ return !a?b&&b.slice():!b?a:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]; }

// ── regrouper en blocs ── o.b : nom du bloc, rien : décor qui ne bouge pas
function bzCut(P,b){
  var W=595.28, H=841.89, kd=P.e.k, cov=kd==='cover', B={}, rest=[], tx=[], n=0, O=P.ops; if(P.cut) return P.cut;
  function ar(q){ return Math.max(0,q[2]-q[0])*Math.max(0,q[3]-q[1]); } function put(o,k){ o.b=k; B[k]=B[k]||{k:k,bb:null,ops:[]}; B[k].bb=bzU(B[k].bb,o.bb); B[k].ops.push(o); } function on(a,c,m){ m=m||0; return a[0]<c[2]+m&&c[0]<a[2]+m&&a[1]<c[3]+m&&c[1]<a[3]+m; } function inter(a,c){ return Math.max(0,Math.min(a[2],c[2])-Math.max(a[0],c[0]))*Math.max(0,Math.min(a[3],c[3])-Math.max(a[1],c[1])); }
  O.forEach(function(o){ if(o.m==='g'){ var im=o.L.filter(function(x){ return x.m==='addImage'; })[0], cl=o.L.filter(function(x){ return x.m==='rect'; })[0]; o.bb=null; o.L.forEach(function(x){ if(x.bb&&x!==im) o.bb=bzU(o.bb,x.bb); }); if(im&&(!cl||ar(cl.bb)>ar(im.bb)*1.02)) o.bb=im.bb.slice(); if(o.bb) o.bb=[Math.max(0,o.bb[0]),Math.max(0,o.bb[1]),Math.min(W,o.bb[2]),Math.min(H,o.bb[3])]; } });
  O.forEach(function(o){
    if(!o.bb||o.c||o.m==='link'){ if(o.m==='link'&&!o.c) rest.push(o); return; } var im=o.m==='addImage'||o.im;
    if(im){ if(ar(o.bb)>.8*W*H||ar(o.bb)<120) return; var lg=cov&&b.cover&&b.cover.logo&&o.m==='addImage'&&(o.a[0]===b.cover.logo||ar(o.bb)<11000&&(!b.cover.img||o.a[0]!==b.cover.img)), q=Object.keys(B).find(function(k){ return /^ph/.test(k)&&inter(B[k].bb,o.bb)>.5*Math.min(ar(B[k].bb),ar(o.bb)); }); put(o,lg&&!q?'lg':q||'ph'+(n++)); return; }
    if(o.m==='text'){ var s=[].concat(o.a[0]).join(' ').trim(); if(!s) return; if(o.t) put(o,o.t); else tx.push(o); return; } rest.push(o); });
  // titre : le plus grand texte, avec ses lignes
  if(!B.t&&tx.length&&kd!=='blank'&&kd!=='ext'){ var T=tx.reduce(function(m,o){ return o.fs>m.fs+.1?o:m; },tx[0]), i0=tx.indexOf(T), i, l=T; put(T,'t'); for(i=i0+1;i<tx.length;i++){ var z=tx[i]; if(Math.abs(z.fs-T.fs)>.2&&!(cov&&z.fs>T.fs*.86&&z.bb[1]-l.bb[3]<T.fs*.4)||Math.abs(z.bb[1]-l.bb[3])>T.fs*1.1||(z.a[3]||{}).angle!==(T.a[3]||{}).angle) break; put(z,'t'); l=z; } tx=tx.filter(function(o){ return !o.b; }); }
  if(cov){ var su=String(b.sub||'').replace(/\s+/g,'').toLowerCase(), pv=null, nx=0; tx.forEach(function(o){ var s=[].concat(o.a[0]).join('').replace(/\s+/g,'').toLowerCase(), k; if(pv&&Math.abs(pv.fs-o.fs)<.2&&Math.abs(o.bb[1]-pv.bb[3])<o.fs*.9&&on([pv.bb[0],0,pv.bb[2],1],[o.bb[0],0,o.bb[2],1])) k=pv.b; else k=su&&s.length>2&&su.indexOf(s)===0?'s':'x'+(nx++); put(o,k); pv=o; }); }
  else tx.forEach(function(o){ put(o,kd==='rec'?'n':'b'); });
  // traits et fonds : avec le texte qu'ils touchent
  rest.forEach(function(o){
    var q=o.bb, w=q[2]-q[0], h=q[3]-q[1], thin=w<5||h<5, K, best=null; if(o.t){ if(o.m!=='link'||B[o.t]) put(o,o.t); return; } if(o.m==='link'){ if(B.b) put(o,'b'); return; } if(ar(q)>.5*W*H||h>420&&(w<90||h>700)) return;
    Object.keys(B).forEach(function(k){ var c=B[k].bb, d; if(/^ph/.test(k)){ if(!thin&&inter(c,q)>.7*ar(c)&&ar(q)<ar(c)*1.5) best={k:k,d:-1}; return; } if(!(q[0]<c[2]+8&&c[0]<q[2]+8)) return; d=Math.max(0,q[1]-c[3],c[1]-q[3]); if(k==='t'&&d>0) d=Math.max(0,d-14); if(!best||d<best.d) best={k:k,d:d}; });
    if(!best) return; if(cov&&(best.d>30||!thin&&best.k!=='t'&&!/^ph/.test(best.k)||!thin&&ar(q)>.25*W*H)) return; if(best.d>60) return; put(o,best.k); });
  // une rangée de traits d'un tableau agrandit le bloc : on reprend ceux qui restaient trop loin
  Object.keys(B).forEach(function(k){ var c=B[k], q=c.bb; if(!q||q[2]-q[0]<4&&q[3]-q[1]<4) return; c.x=q[0]; c.y=q[1]; c.w=q[2]-q[0]; c.h=q[3]-q[1]; c.tx=c.ops.filter(function(o){ return o.m==='text'; }); c.al=k==='t'||k==='s'||/^x/.test(k)||k==='b'&&/^(chap|fam|anx|text)$/.test(kd); c.ed=k==='t'||k==='s'||/^x/.test(k); c.ph=/^ph/.test(k); });
  // titre tel qu'il est écrit, sans les capitales du style (pour une police à la main)
  if(B.t&&B.t.tx&&B.t.tx.length){ var e=P.e, nt=kd==='cover'?b.title:kd==='chap'?(bkChaps(b).find(function(c){ return c.id===e.id; })||{}).name:kd==='text'?((b.texts||[]).find(function(t){ return t.id===e.id; })||{}).title:kd==='fam'?e.id:kd==='plan'?'Planning de fabrication':BZ_P[kd], jn=B.t.tx.map(function(q){ return [].concat(q.a[0]).join(' '); }).join(' '); if(nt&&nt.trim().toLowerCase()===jn.trim().toLowerCase()) B.t.nat=nt.trim(); }
  Object.keys(B).forEach(function(k){ var c=B[k], q=null; (c.tx||[]).forEach(function(o){ q=bzU(q,o.bb); }); c.tb=q; });
  P.cut=B; return B;
}
// ── blocs à leur place : {x, y, w, h} ; pr : celui qu'on tient, les autres s'écartent ──
function bzTx(d,b,B,c){   // nouveau texte ou autre police : lignes et taille
  var o=B.tx[0], a=o.a[3]||{}, mid=Math.abs(B.x+B.w/2-297.64)<7||BK_ST&&BK_ST.foot==='bande'&&Math.abs(B.x+B.w/2-269.5)<7, al=c.al||a.align||(mid?'center':'left'), p=c.f&&bkpOf(c.f), z=(c.sz||1)*(p?B.k==='t'?(p.t||1):(p.x||1):1), fs=o.fs*z, cs=p?0:(a.charSpace||0)*z, st=o.st.setFont, L, W=595.28, x0=B.x+(c.dx||0), w0=B.w*(c.sz||1), mx, up=B.tx.every(function(q){ var s=[].concat(q.a[0]).join(''); return s===s.toUpperCase()&&s!==s.toLowerCase(); }), s=c.tx!=null?c.tx:p&&p.s&&B.nat?B.nat:B.tx.map(function(q){ return [].concat(q.a[0]).join(' '); }).join(' '); if(up&&!p) s=s.toUpperCase();
  d.setFont(p?bkdFont(d,c.f)||st[0]:st[0],st[1]); var cx=al==='center'?(a.align==='center'?o.a[1]:B.x+B.w/2)+(c.dx||0)+(a.align==='center'?(o.a[1]-B.x)*((c.sz||1)-1):B.w*((c.sz||1)-1)/2):0; mx=al==='center'?2*Math.min(cx-24,W-24-cx):al==='right'?x0+w0-24:W-24-x0; mx=Math.max(80,mx); for(;;fs*=.96){ d.setFontSize(fs); L=[]; String(s).split('\n').forEach(function(q){ L=L.concat(d.splitTextToSize(q||' ',mx/(1+cs/fs*1.6))); }); if(fs<9||L.length<=3&&L.every(function(q){ return d.getTextWidth(q)+cs*q.length<=mx+1; })) break; }
  var w=L.reduce(function(m,q){ return Math.max(m,d.getTextWidth(q)+cs*Math.max(0,q.length-1)); },0), lh=fs*1.12, yy=o.a[2]-B.y, x=al==='center'?cx-w/2:al==='right'?x0+w0-w:x0; return {L:L,fs:fs,cs:cs,al:al,lh:lh,font:d.getFont(),x:x,w:w,by:yy*z,ax:al==='center'?cx:al==='right'?x0+w0:x0,h:yy*z+(L.length-1)*lh+fs*.24,ex:B.tb?yy*z+(L.length-1)*lh+fs*.24-(B.tb[3]-B.y)*z:0};
}
function bzFq(d,B,c){   // police choisie : le bloc entier rétrécit s'il débordait
  if(!c.f) return 1; var p=bkpOf(c.f), k=p?p.x||1:1, q=1; B.tx.forEach(function(o){ if(o.w0==null){ d.setFont.apply(d,o.st.setFont); d.setFontSize(o.fs); o.w0=[].concat(o.a[0]).reduce(function(m,s){ return Math.max(m,d.getTextWidth(String(s))); },0); } if(o.w0<60) return; d.setFont(bkdFont(d,c.f)||o.st.setFont[0],o.st.setFont[1]); d.setFontSize(o.fs*k); var w=[].concat(o.a[0]).reduce(function(m,s){ return Math.max(m,d.getTextWidth(String(s))); },0); if(w>o.w0*1.03) q=Math.min(q,o.w0*1.03/w); }); return k*q;
}
function bzBox(d,b,B,c){ c=c||{}; var s=c.sz||1; if(B.ed&&(c.tx!=null||c.f||c.al)&&B.tx.length&&!(B.tx[0].a[3]||{}).angle){ var t=bzTx(d,b,B,c), r={x:t.x,y:B.y+(c.dy||0),w:t.w,h:Math.max(t.h,0),t:t}; if(B.ops.some(function(o){ return o.m!=='text'; })){ r.x=Math.min(r.x,B.x+(c.dx||0)); r.w=Math.max(t.x+t.w,B.x+(c.dx||0)+B.w*s)-r.x; r.h=Math.max(r.h,B.h*s+Math.max(0,t.ex)); } return r; } return {x:B.x+(c.dx||0),y:B.y+(c.dy||0),w:B.w*s,h:B.h*s}; }
function bzHit(a,c){ return a.x<c.x+c.w-2&&c.x<a.x+a.w-2&&a.y<c.y+c.h-2&&c.y<a.y+a.h-2; }
function bzSolve(d,b,C,ly,pr){
  var S={}, K=Object.keys(C).filter(function(k){ return C[k].w!=null; }), G=10; K.forEach(function(k){ S[k]=bzBox(d,b,C[k],(ly.b||{})[k]); S[k].k=k; }); if(!pr||!S[pr]) return S;
  function big(k){ return C[k].ph&&S[k].w*S[k].h>13e4; } var S0={}; K.forEach(function(k){ S0[k]=Object.assign({},S[k]); }); function home(k){ return k!==pr&&Math.abs(S[k].x-S0[k].x)<.5&&Math.abs(S[k].y-S0[k].y)<.5; }
  function f0(a,c){ return big(a)||big(c)||bzHit(C[a],C[c]); } function free(a,c){ return f0(a,c)||home(a)&&home(c); }   // texte sur une grande photo, déjà l'un sur l'autre dans le style, ou deux blocs que personne n'a bougés
  var P=[S[pr]]; K.forEach(function(k){ if(k!==pr&&((ly.b||{})[k]||{}).k) P.push(S[k]); }); if(P.length>1){ var me=S[pr], bad=P.slice(1).filter(function(q){ return !free(pr,q.k)&&bzHit(me,q); }); if(bad.length){ var m=near(me,P.slice(1)); if(m){ me.x=m.x; me.y=m.y; } } }
  K.filter(function(k){ return P.indexOf(S[k])<0; }).sort(function(a,c){ return S[a].y-S[c].y; }).forEach(function(k){ var q=S[k]; if(P.some(function(o){ return !free(k,o.k)&&bzHit(o,q); })){ var m=near(q,P); if(m){ q.x=m.x; q.y=m.y; } } P.push(q); });
  function near(q,P){ var best=null, L=[]; P.forEach(function(o){ if(f0(q.k,o.k)) return; L.push([q.x,o.y+o.h+G],[q.x,o.y-q.h-G],[o.x+o.w+G,q.y],[o.x-q.w-G,q.y]); }); L.forEach(function(p){ var t={x:p[0],y:p[1],w:q.w,h:q.h}; if(t.x<-2||t.y<14||t.x+t.w>597||t.y+t.h>822) return; if(P.some(function(o){ return !f0(q.k,o.k)&&bzHit(o,t); })) return; var c=Math.abs(p[0]-q.x)*1.3+Math.abs(p[1]-q.y); if(!best||c<best.c) best={x:p[0],y:p[1],c:c}; }); return best; }
  return S;
}
// ── redessiner la page notée ── o : {pr, hole}
function bzPlay(d,b,P,ly,o){
  if(P.mb){ d.__mbw=d.__mbw||{}; d.__mbw[d.getCurrentPageInfo().pageNumber]=P.mb; } var C=bzCut(P,b), S=bzSolve(d,b,C,ly,o.pr), LS=null, LK='', H={};
  function set(st,c,z){ var k=c&&(c.f||'')+'|'+(c.c||'')+'|'+z; if(LS===st&&LK===k) return; LS=st; LK=k; Object.keys(st).forEach(function(m){ var a=st[m]; if(m==='setFontSize') d.setFontSize(a[0]*z); else if(m==='setLineWidth') d.setLineWidth(a[0]*Math.min(1.6,z)); else if(m==='setFont'&&c&&c.f){ d.setFont(bkdFont(d,c.f)||a[0],a[1]); } else if(m==='setTextColor'&&c&&c.c) d.setTextColor.apply(d,bzCol(c.c)); else d[m].apply(d,a); }); if(!st.setGState&&LS.gs) LS.gs=0; }
  function im(a){ try{ d.addImage.apply(d,a); }catch(e){} }   // image illisible : la page continue, comme avant
  function run(q,T,c,z,zt){ var a=q.a, m=q.m; if(m==='link'&&o.win) return; if(m==='g'){ d.saveGraphicsState(); q.L.forEach(function(x){ run(x,T,c,z,zt); }); d.restoreGraphicsState(); LS=null; return; }
    if(m==='mb'){ if(!T){ mbPut.apply(null,[d].concat(a)); return; } var X=T.x(a[5]), Y=T.y(a[6]), w=a[7]*z, h=a[8]*z, all=a[5]>=a[1]-1&&a[6]>=a[2]-1&&a[5]+a[7]<=a[1]+a[3]+1&&a[6]+a[8]<=a[2]+a[4]+1, x=all?X:T.x(a[1]), y=all?Y:T.y(a[2]), x2=all?X+w:x+a[3]*z, y2=all?Y+h:y+a[4]*z; x=Math.max(0,x); y=Math.max(0,y); x2=Math.min(595.28,x2); y2=Math.min(841.89,y2); if(x2-x>4&&y2-y>4) mbPut(d,a[0],x,y,x2-x,y2-y,X,Y,w,h); return; }
    if(m==='clip'||m==='discardPath'){ d[m].apply(d,a); return; } set(q.st,c,m==='text'?zt:z); if(!T){ if(m==='addImage') im(a); else d[m].apply(d,a); return; }
    if(m==='text'&&c&&c.tx!=null&&T.B.ed){ if(q!==T.B.tx[0]) return; a=[c.tx].concat(a.slice(1)); }   // titre en travers
    if(m==='text'){ var p=Object.assign({},a[3]||{}); if(p.charSpace) p.charSpace=c&&c.f?0:p.charSpace*z; if(p.maxWidth) p.maxWidth*=z; if(c&&c.f&&!p.angle&&(a[3]||{}).charSpace){ } var x=T.x(a[1]), al=c&&c.al; if(al&&T.B.al&&!p.angle&&T.B.k==='b'){ p.align=al; x=al==='center'?T.s.x+T.s.w/2:al==='right'?T.s.x+T.s.w:T.s.x; } d.text(a[0],x,T.y(a[2]),p); return; }
    if(m==='rect'||m==='roundedRect'||m==='link'){ a=a.slice(); a[0]=T.x(a[0]); a[1]=T.y(a[1]); a[2]*=z; a[3]*=z; d[m].apply(d,a); return; } if(m==='line'){ d.line(T.x(a[0]),T.y(a[1]),T.x(a[2]),T.y(a[3]),a[4]); return; }
    if(m==='addImage'){ a=a.slice(); var i=typeof a[1]==='string'?2:1; a[i]=T.x(a[i]); a[i+1]=T.y(a[i+1]); a[i+2]*=z; a[i+3]*=z; im(a); return; }
    if(m==='lines'){ a=a.slice(); a[1]=T.x(a[1]); a[2]=T.y(a[2]); a[3]=(a[3]||[1,1]).map(function(v){ return v*z; }); d.lines.apply(d,a); return; } if(m==='circle'){ d.circle(T.x(a[0]),T.y(a[1]),a[2]*z,a[3]); return; } if(m==='ellipse'){ d.ellipse(T.x(a[0]),T.y(a[1]),a[2]*z,a[3]*z,a[4]); return; } if(m==='triangle') d.triangle(T.x(a[0]),T.y(a[1]),T.x(a[2]),T.y(a[3]),T.x(a[4]),T.y(a[5]),a[6]); }
  Object.keys(C).forEach(function(k){ var c=(ly.b||{})[k], B=C[k], s=S[k]; if(!s) return; if(!c&&s.x===B.x&&s.y===B.y) return; c=c||{}; var z=c.sz||1, bx=s.x, by=s.y; if(s.t){ var g=bzBox(d,b,B,c); bx=B.x+(c.dx||0)+(s.x-g.x); by=B.y+(c.dy||0)+(s.y-g.y); s.ox=s.x-g.x; s.oy=s.y-g.y; } H[k]={B:B,c:c,z:z,s:s,zt:z*(B.tx.length&&!s.t?bzFq(d,B,c):1),x:function(x){ return bx+(x-B.x)*z; },y:function(y){ return by+(y-B.y)*z; }}; });
  P.ops.forEach(function(q){
    if(!q.b){ run(q,null,null,1,1); return; } if(o.hole===q.b) return; var T=H[q.b]; if(!T){ run(q,null,null,1,1); return; }
    if(T.s.t&&q.m==='text'){ if(q!==T.B.tx[0]) return; var t=T.s.t; set(q.st,T.c,1); d.setFont(t.font.fontName,t.font.fontStyle); d.setFontSize(t.fs); t.L.forEach(function(l,i){ var y=T.s.y+t.by+i*t.lh, x=t.ax+(T.s.ox||0); if(t.cs){ var w=d.getTextWidth(l)+t.cs*Math.max(0,l.length-1); d.text(l,t.al==='center'?x-w/2:t.al==='right'?x-w:x,y,{charSpace:t.cs}); } else d.text(l,x,y,{align:t.al}); }); LS=null; return; }
    if(T.s.t&&q.bb&&T.B.tb&&q.bb[1]>T.B.tb[3]-8&&q.bb[3]-q.bb[1]<8&&T.s.t.ex>0){ var U=Object.assign({},T,{y:function(y){ return T.y(y)+T.s.t.ex; }}); run(q,U,T.c,T.z,T.zt); return; }   // filet sous un titre devenu plus haut
    run(q,T,T.c,T.z,T.zt); });
  try{ d.setLineDashPattern([],0); if(d.setLineCap) d.setLineCap('butt'); }catch(e){} var EB={}, F=bzF(d,b); (ly.el||[]).forEach(function(e){ EB[e.id]=o.hole===e.id?0:bklEl(d,F,e); }); return {s:S,el:EB};
}
function bzCol(c){ var P=BK_ST&&BK_ST.pal||bonPal(); return c==='a'?P.acc||P.ink:c==='w'?[255,255,255]:P.ink; }
function bzF(d,b){ var F=d.__bzF; if(!F){ F=bonPdfFonts(d); if(BK_ST&&(BK_ST.tbl||BK_ST.body)) F=bkdBody(d,F); d.__bzF=F; } return F; }

// ══ LA FENÊTRE : MÊMES GESTES QUE POUR UNE RECETTE ══
function bzE(key){ var L=BKS.lay&&BKS.fm!==undefined?BKS.lay:[]; return L.find(function(e){ return bzKey(e)===key; })||null; }
function bzNm(e){ if(e.k==='rec') return (bptRec(e.id)||{}).name||'Recette'; var b=bkGet(); if(e.k==='chap') return (bkChaps(b).find(function(c){ return c.id===e.id; })||{}).name||'Chapitre'; if(e.k==='text') return ((b.texts||[]).find(function(t){ return t.id===e.id; })||{}).title||'Texte'; return e.k==='fam'?e.id:BZ_P[e.k]||'Page'; }
function bzOpen(e,p){ var b=bkGet(); if(!e||bk2Frozen()) return false; if(bksDefOff(b,e)){ bpeOpen(e.id); return BPE.on; } var it; BPE.z=null; bpeShell(b,'z:'+bzKey(e),{z:{key:bzKey(e),e:e},rid:e.k==='rec'?e.id:null,pg:p||1},bzNm(e),e.k==='rec'?'Recette « '+bzNm(e)+' »':bzNm(e)); return true; }
function bzLy(b){ return (b.pl||{})[BPE.z.key+'#'+((BPE.pg||1)-1)]||null; }
// ce que la page montre et qu'on peut aussi changer ici : suivi dans l'historique
function bzDat(b){ var e=BPE.z.e; if(e.k==='cover') return [b.title||'',b.sub||'',(b.cover||{}).z||null,(b.cover||{}).tp||'']; if(/^(chap|fam|toc)$/.test(e.k)) return bzNames(b).map(function(x){ return x.n; }); if(e.k==='text') return (b.texts||[]).find(function(t){ return t.id===e.id; })||null; if(e.k==='rec'){ var i=bkGetItem(b,e.id)||{}; return [i.ov||null,i.m==null?1:i.m]; } return null; }
function bzDatSet(b,v){ var e=BPE.z.e, o; if(e.k==='cover'){ b.title=v[0]; b.sub=v[1]; b.cover=Object.assign({},b.cover||{}); ['z','tp'].forEach(function(k,i){ if(v[2+i]) b.cover[k]=v[2+i]; else delete b.cover[k]; }); } else if(/^(chap|fam|toc)$/.test(e.k)) bzRen(b,v); else if(e.k==='text'){ o=(b.texts||[]).find(function(t){ return t.id===e.id; }); if(o&&v) Object.assign(o,v); } else if(e.k==='rec'){ o=bkGetItem(b,e.id); if(o){ if(v[0]) o.ov=v[0]; else delete o.ov; o.m=v[1]; } } }
// noms du livre, dans l'ordre : chapitres ou catégories, puis pages de texte
function bzNames(b){
  var o=[], seen={}; if(bkChaps(b).length) o=bkChaps(b).map(function(c){ return {k:'chap',id:c.id,n:c.name}; }); else bkWith(b,function(){ var a=BK_AUTO; try{ bkLayout(b,bkExpand(b,bkSorted(b))).forEach(function(e){ var r=e.k==='rec'&&bkR(e.id), n=r&&bkCatOf(r); if(!r||n===BK_SUB||seen[n]) return; seen[n]=1; o.push({k:'fam',id:n,n:n}); }); } finally{ BK_AUTO=a; } });
  (b.texts||[]).forEach(function(t){ if(t.title) o.push({k:'text',id:t.id,n:t.title}); }); return o;
}
// renommer dans ce livre : la page, le sommaire et la catégorie changent ensemble ; l'ordre des pages reste
function bzRen(b,L){ bk2ChFix(b);
  var N=bzNames(b), F={}, n=0; if(!Array.isArray(L)||L.length!==N.length) return 0;
  N.forEach(function(x,i){ var v=String(L[i]||'').trim(); if(!v||v===x.n) return; if(x.k==='chap'){ bkChaps(b).find(function(c){ return c.id===x.id; }).name=v; n++; } else if(x.k==='text'){ b.texts.find(function(t){ return t.id===x.id; }).title=v; n++; } else { F[x.n]=v; n++; } });
  if(!Object.keys(F).length) return n; var lay=bkWith(b,function(){ var a=BK_AUTO; try{ return bkLayout(b,bkExpand(b,bkSorted(b))).map(function(e){ var o=Object.assign({},e), r=e.k==='rec'&&bkR(e.id), c=e.k==='fam'?e.id:r?bkCatOf(r):null; if(c!=null&&F[c]){ if(e.k==='fam') o.id=F[c]; else o.__c=F[c]; } return o; }); } finally{ BK_AUTO=a; } });
  b.recCat=Object.assign({},b.recCat||{}); lay.forEach(function(e){ if(!e.__c) return; var r=recipes.find(function(x){ return x.id===e.id; }); if(r&&(r.cat||'Sans catégorie')===e.__c) delete b.recCat[e.id]; else b.recCat[e.id]=e.__c; delete e.__c; }); if(!Object.keys(b.recCat).length) delete b.recCat;
  var key=function(q){ return q.map(bkKey).join('|'); }, now2; if(b.layout){ b.layout=b.layout.map(function(e){ return e.k==='fam'&&F[e.id]?Object.assign({},e,{id:F[e.id]}):e; }); b.layoutKnown=(b.layoutKnown||[]).map(function(k){ return k.indexOf('fam:')===0&&F[k.slice(4)]?'fam:'+F[k.slice(4)]:k; }); }
  now2=bkWith(b,function(){ var a=BK_AUTO; try{ return bkLayout(b,bkExpand(b,bkSorted(b))); } finally{ BK_AUTO=a; } }); if(key(now2)!==key(lay)){ b.layout=lay.map(function(e){ var o={k:e.k}; ['id','att','p','rot'].forEach(function(k){ if(e[k]!=null&&e[k]!==0||k==='p'&&e.k==='ext') o[k]=e[k]; }); return o; }); b.layoutKnown=now2.map(bkKey); }
  if(b.pl) b.pl=bzPlRen(b.pl,F);
  if(BPE.on&&BPE.z&&BPE.z.e.k==='fam'&&F[BPE.z.e.id]){ var e={k:'fam',id:F[BPE.z.e.id]}; delete BPE.h[BPE.b+'|'+BPE.id]; BPE.z={key:bzKey(e),e:e}; BPE.id='z:'+BPE.z.key; BPE.h[BPE.b+'|'+BPE.id]=BPE.H; }
  return n;
}
// F : {ancien nom : nouveau nom}, pages intercalaires déplacées à la main
function bzPlRen(P,F){ var pl={}; Object.keys(P).forEach(function(k){ var m=/^fam:([\s\S]*)#(\d+)$/.exec(k), v=P[k]; if(m&&F[m[1]]){ v=JSON.parse(JSON.stringify(v)); if(v.b&&v.b.t){ delete v.b.t.tx; if(!Object.keys(v.b.t).length) delete v.b.t; } k='fam:'+F[m[1]]+'#'+m[2]; } pl[k]=v; }); return pl; }
// titres d'intercalaire changés avant que le sommaire suive : on rattrape
function bzCatch(){
  var l=bkAll(), c=bkGet(), b=c&&l.find(function(x){ return x.id===c.id; }), F={}, n=0; if(!b||!b.pl||b.frozen||BPE.on) return; Object.keys(b.pl).forEach(function(k){ var m=/^fam:([\s\S]*)#0$/.exec(k), t=m&&((b.pl[k].b||{}).t||{}).tx; if(t&&String(t).trim()&&t!==m[1]){ F[m[1]]=String(t).trim(); n++; } }); if(!n||bkChaps(b).length) return;
  var N=bzNames(b), V=N.map(function(x){ return x.k==='fam'&&F[x.n]||x.n; }); if(V.some(function(v,i){ return V.indexOf(v)!==i; })||V.every(function(v,i){ return v===N[i].n; })) return; if(bzRen(b,V)){ b.updatedAt=new Date().toISOString(); bkPutAll(l); }
}
function bzRen1(old,v,lb){ var b=bkGet(), N=bzNames(b); if(!v||v===old) return; if(N.some(function(x){ return x.n===v&&x.n!==old; })){ toast('« '+v+' » existe déjà dans ce livre','err'); return; } if(!bzRen(b,N.map(function(x){ return x.n===old?v:x.n; }))) return; BPE.lb=lb; bkSave(b); }
// depuis le sommaire : tous les noms d'un coup
function bzTocEd(){
  var N=bzNames(bkGet()), ov=document.getElementById('m-bkptx'); if(!N.length) return bzGo(); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkptx'; } document.body.appendChild(ov); bzTocEd.N=N;
  ov.innerHTML='<div class="modal" style="max-width:480px" role="dialog" aria-modal="true" aria-labelledby="bptx-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="bptx-t">Noms dans le sommaire</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkptx\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body"><p class="bka-hint" style="margin-top:0">Le nom change aussi sur la page de la catégorie. Ta recette d’origine garde la sienne.</p>'+N.map(function(x,i){ return '<label class="bka-f"><span class="re-lb">'+{chap:'Chapitre',fam:'Catégorie',text:'Page de texte'}[x.k]+'</span><input class="fi" data-n="'+i+'" value="'+esc(x.n)+'" autocomplete="off"></label>'; }).join('')+'</div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bkptx\')">Annuler</button><button type="button" class="btn btn-gold btn-full" onclick="bzTocOk()">'+ic('check')+' Enregistrer</button></div></div>'; openMod('m-bkptx');
}
function bzTocOk(){
  var N=bzTocEd.N, V=N.map(function(x,i){ return document.querySelector('#m-bkptx [data-n="'+i+'"]').value.trim()||x.n; }), d=V.find(function(v,i){ return V.some(function(w,j){ return j!==i&&w===v&&N[i].k===N[j].k; }); }); if(d){ toast('Deux fois le même nom : « '+d+' »','err'); return; }
  closeMod('m-bkptx'); var b=bkGet(); if(!bzRen(b,V)) return; BPE.lb='Noms du sommaire'; bkSave(b);
}
function bzPages(b){ var o={}; Object.keys(b.pl||{}).forEach(function(k){ if(k.lastIndexOf('#')===BPE.z.key.length&&k.indexOf(BPE.z.key)===0) o[k]=b.pl[k]; }); return o; }
function bzClean(ly){ Object.keys(ly.b||{}).forEach(function(k){ var c=ly.b[k]; ['dx','dy'].forEach(function(z){ if(c[z]!=null&&Math.abs(c[z])<.4) delete c[z]; }); if(!Object.keys(c).length) delete ly.b[k]; }); if(ly.el&&!ly.el.length) delete ly.el; return Object.keys(ly.b||{}).length||ly.el?ly:null; }
// le livre entier dessiné une fois, la page notée ; ensuite, seule la page est redessinée
function bzRec(){
  var S=BPE; if(S.zr) return Promise.resolve(S.zr); var b=bkNorm(JSON.parse(JSON.stringify(bkGet()))), js=window.jspdf?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  return js.then(poLibs).then(function(){ return bkExtImages(b); }).then(function(ext){
    var R={key:S.z.key,P:[],add:[],b:b}, h=window.BK_HITS; delete b.pl; BZ.rec=R; window.BK_HITS=null; if(b.fiche==='duo') b.fiche='';
    try{ bkWith(b,function(){ return bkPdf(b,bkExpand(b,bkSorted(b)),{ret:true,ext:ext}); }); } finally{ BZ.rec=null; BZ.ch=0; BK_AUTO={}; window.BK_HITS=h; } if(!R.P.length){ setTimeout(function(){ if(S===BPE&&S.on) bpeClose(); },0); throw {q:1}; } if(S===BPE) S.zr=R; return R; });
}
function bzSty(b,fn){ var o=BK_ST; BK_ST=bksStyle(b); try{ return fn(); } finally{ BK_ST=o; } }
function bzNew(R){ var d=new window.jspdf.jsPDF({orientation:'portrait',unit:'pt',format:'a4'}); bzF(d,R.b); R.add.forEach(function(a){ try{ d[a[0]].apply(d,a[1]); }catch(e){} }); return d; }
function bzRender(ly,o){
  var t0=performance.now(); return bzRec().then(function(R){
    var i=Math.max(0,Math.min(R.P.length-1,(BPE.pg||1)-1)), P=R.P[i], r, by; BPE.pg=i+1; bzSty(R.b,function(){ var d=bzNew(R); r=bzPlay(d,R.b,P,ly||{},Object.assign({win:1},o||{})); BPE.zd=d; by=new Uint8Array(d.output('arraybuffer')); });
    var out={from:1,n:R.P.length,pg:i+1,tp:i+1,z:1,s:r.s,el:r.el,C:P.cut}; if(!bpeRender.w||bpeRender.w.destroyed) try{ bpeRender.w=new pdfjsLib.PDFWorker({name:'bpe'}); }catch(e){}
    return pdfjsLib.getDocument({data:by,worker:bpeRender.w||undefined,disableAutoFetch:true,disableStream:true}).promise.then(function(D){ return D.getPage(1).then(function(pg){ var v=pg.getViewport({scale:BPE.w/BPT_W*Math.min(3.2,(window.devicePixelRatio||1)*((o||{}).q||1)*Math.max(1,BPE.v.s))}), c=document.createElement('canvas'); c.width=Math.ceil(v.width); c.height=Math.ceil(v.height); return pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise.then(function(){ D.destroy(); BPE.ms=performance.now()-t0; return {c:c,R:out}; }); }); }); });
}
// les autres blocs s'écartent de celui qu'on vient de changer, et y restent
function bzFix(ly,k){ var R=BPE.zr, P=R&&R.P[(BPE.pg||1)-1]; if(!P||!ly||!ly.b||!k) return; bzSty(R.b,function(){ var d=BPE.zd||bzNew(R), C=bzCut(P,R.b), S=bzSolve(d,R.b,C,ly,k); bzKeep(ly,S,C,d,R.b); }); }
function bzKeep(ly,S,C,d,b){ Object.keys(S).forEach(function(q){ var c=ly.b[q], g=bzBox(d,b,C[q],c), dx=S[q].x-g.x, dy=S[q].y-g.y; if(Math.abs(dx)<.3&&Math.abs(dy)<.3) return; c=ly.b[q]=c||{}; c.dx=+((c.dx||0)+dx).toFixed(1); c.dy=+((c.dy||0)+dy).toFixed(1); }); }
(function(){
  function z(fn,_f){ return function(){ return BPE.z&&BPE.on?fn.apply(this,arguments):_f.apply(this,arguments); }; }
  bpeIt=z(function(){ var b=bkGet(); return b.id===BPE.b?{id:BPE.id,ly:bzLy(b)}:null; },bpeIt);
  bpeSnap=(function(_f){ return function(it){ if(!BPE.z) return _f(it); var b=bkGet(); return JSON.stringify(['z',bzPages(b),bzDat(b)]); }; })(bpeSnap);
  bpePut=z(function(l,fn,k){ if(bk2Frozen()) return; var b=bkGet(), it={id:BPE.id,ly:bzLy(b)}, key=BPE.z.key+'#'+((BPE.pg||1)-1); if(b.id!==BPE.b) return; it.ly=it.ly?JSON.parse(JSON.stringify(it.ly)):null; BPE.lb=l; if(fn(it,b)===false) return; if(it.ly&&k!==0) bzFix(it.ly,k||(BPE.sel&&!bpeEl(BPE.sel)?BPE.sel:null)); b.pl=Object.assign({},b.pl||{}); var ly=it.ly&&bzClean(it.ly); if(ly) b.pl[key]=ly; else delete b.pl[key]; if(!Object.keys(b.pl).length) delete b.pl; BPE.zk=1; bkSave(b); },bpePut);
  bpeFree=z(function(it){ it.ly=it.ly||{b:{}}; it.ly.b=it.ly.b||{}; return it.ly; },bpeFree);
  bpeC=z(function(it,k){ var ly=bpeFree(it), e=(ly.el||[]).find(function(x){ return x.id===k; }); return e||ly.b[k]||(ly.b[k]={}); },bpeC);
  // agrandir autour de son milieu quand le bloc est centré, sans sortir de la page
  bpeSz=z(function(d){ var k=BPE.sel, r=k&&BPE.B[k]; if(!r) return; bpePut('Taille : '+bpeNm(k),function(it){ var c=bpeC(it,k), z0=c.sz||1, v=z0*(d>0?1.08:1/1.08), im=r.el&&r.el.t==='img', q; if(im){ q=Math.max(40/r.w,Math.min(d>0?1.08:1/1.08,(BPT_W-8)/r.w)); c.x=+(c.x+r.w*(1-q)/2).toFixed(1); c.w=+(r.w*q).toFixed(1); c.h=+(r.h*q).toFixed(1); return; } if(!r.el) v=Math.min(v,Math.max(z0,z0*(BPT_W-16)/r.w)); v=Math.round(Math.max(.4,Math.min(3,v))*1000)/1000; if(Math.abs(v-1)<.03) v=1; q=v/z0; if(!r.el){ var cx=r.x+r.w/2, mid=Math.abs(cx-BPT_W/2)<30||c.al==='center'||r.ph, x=mid?cx-r.w*q/2:r.x; x=Math.max(Math.min(8,r.x),Math.min(BPT_W-8-r.w*q,x)); c.dx=+((c.dx||0)+x-r.x).toFixed(1); } if(v===1) delete c.sz; else c.sz=v; }); },bpeSz);
  bpeRender=(function(_f){ var r=function(it,o){ return BPE.z?bzRender(it.ly,o):_f(it,o); }; return r; })(bpeRender);
  bpeBoxes=z(function(){ var R=BPE.R, it=bpeIt(), ly=it&&it.ly||{}, out={}; if(!R||!R.z) return out; Object.keys(R.s).forEach(function(k){ var q=R.s[k]; if(q.w<3||q.h<3) return; out[k]={x:q.x,y:q.y,w:q.w,h:q.h,k:((ly.b||{})[k]||{}).k,ph:R.C[k].ph?1:0}; }); (ly.el||[]).forEach(function(e){ var h=e.t==='box'?e.h||90:(R.el||{})[e.id]||20; out[e.id]={x:e.x,y:e.t==='line'?e.y-10:e.y,w:e.w,h:e.t==='line'?20:h,k:e.k,el:e}; }); return out; },bpeBoxes);
  bpeNm=z(function(k){ var e=bpeEl(k); if(e) return BKL_EN[e.t]; if(BZ_N[k]) return k==='n'&&BPE.z.e.k!=='rec'?'Texte':BZ_N[k]; return k==='b'?BZ_B[BPE.z.e.k]||'Texte':/^ph/.test(k)?'Photo':'Texte'; },bpeNm);
  bpePager=(function(_f){ return function(){ _f(); if(BPE.z) document.getElementById('bpe-n').textContent=bzNm(BPE.z.e); }; })(bpePager);
  bpeOne=z(function(){ var k=BPE.sel; bpePut(bpeNm(k)+' : remis comme avant',function(it){ if(!it.ly||!it.ly.b||!it.ly.b[k]) return false; delete it.ly.b[k]; },0); },bpeOne);
  bpeBack=z(function(){ BPE.sel=null; bpePut('Mise en page du style',function(it){ it.ly=null; }); },bpeBack);
  bpeTo=z(function(i){ var H=BPE.H, b=bkGet(), s=H.L[i]; if(!s||bk2Frozen()) return; var was=JSON.stringify(bzDat(b)); H.i=i; var v=JSON.parse(s.j); b.pl=Object.assign({},b.pl||{}); Object.keys(bzPages(b)).forEach(function(k){ delete b.pl[k]; }); Object.assign(b.pl,v[1]); if(!Object.keys(b.pl).length) delete b.pl; if(JSON.stringify(v[2])!==was) bzDatSet(b,v[2]); else BPE.zk=1; BPE.skip=1; bkSave(b); try{ document.getElementById('toast').classList.remove('show'); }catch(e){} },bpeTo);
  bpeSync=(function(_f){ return function(){ if(BPE.z&&BPE.on){ if(!BPE.zk) BPE.zr=null; BPE.zk=0; } return _f(); }; })(bpeSync);
  bpeGuess=(function(_f){ return function(a,b){ return BPE.z?JSON.stringify(JSON.parse(a)[2])!==JSON.stringify(JSON.parse(b)[2])?'Texte modifié':'Mise en page':_f(a,b); }; })(bpeGuess);
  bpeFt=z(function(){ var k=BPE.sel, it=bpeIt(), e=bpeEl(k), c=e||it.ly&&(it.ly.b||{})[k]||{}, b=bkGet(), D=bkpDef(b), f=b.font||{}, B=(BPE.R.C||{})[k]; bkpAsk({t:'Police : '+bpeNm(k),x:k!=='t'&&!e,cur:c.f||'',def:e?(e.t==='note'?'caveat':f.x||D.x):k==='t'?f.t||D.t:f.x||D.x,smp:e?e.s:c.tx||B&&B.tx.length&&[].concat(B.tx[0].a[0]).join(' ')||'',f:function(v){ bpePut('Police : '+bpeNm(k),function(it){ var c=bpeC(it,k); if(v) c.f=v; else delete c.f; }); }}); },bpeFt);
  bpeEdit=z(function(k){
    k=k||BPE.sel; var e=bpeEl(k), E=BPE.z.e, b=bkGet(), it=bpeIt(), c=it.ly&&(it.ly.b||{})[k]||{}, B=(BPE.R.C||{})[k]; if(e) return bpeTxt({t:BKL_EN[e.t],v:e.s||'',f:function(v){ bpePut('Texte : '+BKL_EN[e.t],function(it){ var q=(it.ly.el||[]).find(function(x){ return x.id===k; }); if(!q) return false; q.s=v; }); }});
    if(E.k==='rec'){ if(k==='t') return bpeTxt({t:'Titre de la recette',v:bzNm(E),one:1,f:function(v){ BPE.lb='Titre modifié'; bksEditSave({t:'name',id:E.id,v:''},v); }}); BPE.lb='Recette modifiée'; bkEdit(E.id); return; }
    if(E.k==='cover'&&(k==='t'||k==='s')) return bpeTxt({t:k==='t'?'Titre du livre':'Sous-titre',v:((k==='t'?b.title:b.sub)||'').trim(),one:1,f:function(v){ BPE.lb=k==='t'?'Titre modifié':'Sous-titre modifié'; bksEditSave({t:k==='t'?'bt':'bs'},v); }});
    if(E.k==='fam'&&k==='t'&&E.id!==BK_SUB&&bzNames(b).some(function(x){ return x.k==='fam'&&x.n===E.id; })) return bpeTxt({t:'Nom de la catégorie',v:E.id,one:1,f:function(v){ bzRen1(E.id,v,'Catégorie renommée'); }}); if(E.k==='toc'&&k==='b') return bzTocEd(); if(E.k==='chap'&&k==='t') return bpeTxt({t:'Nom du chapitre',v:bzNm(E),one:1,f:function(v){ BPE.lb='Chapitre renommé'; bzRen1(bzNm(E),v,'Chapitre renommé'); }}); if(E.k==='text'){ BPE.lb='Texte modifié'; bk2TxtEdit(E.id); return; }
    if(B&&B.ed) return bpeTxt({t:bpeNm(k),v:c.tx!=null?c.tx:B.tx.map(function(q){ return [].concat(q.a[0]).join(' '); }).join(' '),one:k==='t',f:function(v){ bpePut('Texte : '+bpeNm(k),function(it){ bpeC(it,k).tx=v; }); }}); bzGo(); },bpeEdit);
  bpeBar=z(function(){
    var f=document.getElementById('bpe-f'), k=BPE.sel, r=k&&BPE.B&&BPE.B[k], H=BPE.H, it=bpeIt(), E=BPE.z.e; if(!f||!it) return; document.getElementById('bpe-u').disabled=!(H.i>0); document.getElementById('bpe-r').disabled=!(H.i<H.L.length-1); document.getElementById('bpe-hi').disabled=H.L.length<2;
    function b(i,t,fn,o){ o=o||{}; return '<button type="button" class="'+(o.on?'on':'')+'"'+(o.p!=null?' aria-pressed="'+!!o.p+'"':'')+' onclick="'+fn+'"'+(o.a?' aria-label="'+o.a+'"':'')+(o.d?' disabled':'')+'>'+(i.charAt(0)==='<'?i:ic(i))+'<span>'+t+'</span></button>'; }
    if(!r){ var g={rec:['edit','Recette'],cover:['image','Photo'],text:['edit','Texte'],blank:['grid','Organiser'],ext:['grid','Organiser']}[E.k]||['list','Contenu']; f.innerHTML='<p>'+(BPE.B&&!Object.keys(BPE.B).length?'Ajoute un texte, une note, un cadre ou une photo.':'Fais glisser un bloc. Reste appuyé pour ses options.')+'</p><div class="bpe-t">'+b('plus','Ajouter','bpeAdd(this)')+b(g[0],g[1],'bzGo()')+(bzSib().length?b('copyp','Copier','bpeAll()',{a:'Même mise en page pour les pages du même genre'}):'')+b('undo','Remettre','bpeBack()',{a:'Remettre la mise en page du style',d:!it.ly})+'</div>'; return; }
    var tx=r.el?/^(txt|note)$/.test(r.el.t):!r.ph&&k!=='lg', B=(BPE.R.C||{})[k]; f.innerHTML='<p><b>'+bpeNm(k)+'</b>'+(r.k?' Fixé : il ne bouge plus.':'')+'</p><div class="bpe-t">'+b(r.k?'lock':'unlock',r.k?'Fixé':'Fixer','bpeLock()',{on:r.k,p:r.k})+b('<b class="a1">A</b>','Réduire','bpeSz(-1)')+b('<b class="a2">A</b>','Agrandir','bpeSz(1)')+(r.el&&!tx?b('trash','Supprimer','bpeDel()'):tx&&bzEd(k)?b('edit','Modifier','bpeEdit()'):'')+b('dots','Options','bpeMn(this)')+'</div>'; },bpeBar);
  bpeMenu=z(function(k,x,y){
    var r=BPE.B[k], it=bpeIt(), e=bpeEl(k), c=e||it.ly&&(it.ly.b||{})[k]||{}, L=[], B=(BPE.R.C||{})[k]||{}, tx=e?/^(txt|note)$/.test(e.t):!r||!r.ph&&k!=='lg', cp=!e&&BPE.z.e.k==='cover'&&r&&r.ph; if(!r) return; bpeSel(k);
    if(tx&&(e||bzEd(k))) L.push(bpeB('edit','Modifier','bpeEdit()')); if(cp) L.push(bpeB('crop','Options de la photo','bzCovPh('+Math.round(x)+','+Math.round(y)+')')); L.push(bpeSg('Taille',[['Réduire','bpeSz(-1)'],['Agrandir','bpeSz(1)']])); if(tx) L.push(bpeB('textz','Police','bpeFt()'));
    if(tx&&(e||B.al)){ var d=c.al||''; L.push(bpeSg('Alignement',[['Gauche',"bpeAl('left')",d==='left'],['Centre',"bpeAl('center')",d==='center'],['Droite',"bpeAl('right')",d==='right']])); } if(tx||e&&e.t!=='img') L.push(bpeSg('Couleur',[[e?'Encre':'Du style',"bpeCo('')",!c.c],['Vive',"bpeCo('a')",c.c==='a'],['Blanc',"bpeCo('w')",c.c==='w']]));
    L.push(bpeB(r.k?'unlock':'lock',r.k?'Libérer':'Fixer à cette place','bpeLock()')); if(e){ L.push(bpeB('copyp','Dupliquer','bpeDup()')); L.push(bpeB('trash','Supprimer','bpeDel()','del')); } else if(it.ly&&(it.ly.b||{})[k]) L.push(bpeB('undo','Remettre comme avant','bpeOne()')); bpePop(L,x,y,bpeNm(k)); },bpeMenu);
  bpeLock=z(function(){ var k=BPE.sel, r=BPE.B[k]; if(!k||!r) return; bpePut((r.k?'Libéré : ':'Fixé : ')+bpeNm(k),function(it){ var c=bpeC(it,k); if(c.k) delete c.k; else c.k=1; },0); },bpeLock);
  bpeAll=z(function(){ var L=bzSib(), E=BPE.z.e, n=L.length, t={rec:'recette',chap:'chapitre',fam:'page',text:'texte'}[E.k]||'page'; if(!bzLy(bkGet())){ toast('Déplace d’abord un bloc : la mise en page est encore celle du style.','info'); return; }
    gfAsk({title:'Même mise en page pour…',html:'<p>La place, la taille et la police des blocs sont copiées, avec les cadenas. Les zones ajoutées restent sur cette page.</p>',btn:[{t:n>1?(E.k==='fam'?'Toutes les autres pages (':'Tous les autres '+t+'s (').replace('Tous les autres recettes','Toutes les autres recettes').replace('Tous les autres pages','Toutes les autres pages')+n+')':(E.k==='rec'||E.k==='fam'?'L’autre '+t:'L’autre '+t),c:'btn-gold',f:function(){ var b=bkGet(), was=JSON.stringify(b), ly=JSON.parse(JSON.stringify(bzLy(b))); delete ly.el; Object.keys(ly.b||{}).forEach(function(k){ delete ly.b[k].tx; }); b.pl=Object.assign({},b.pl||{}); L.forEach(function(e){ var k=bzKey(e)+'#0', o=Object.assign({},JSON.parse(JSON.stringify(ly))), old=b.pl[k]; if(old&&old.el) o.el=old.el; b.pl[k]=o; }); BPE.zk=1; bkSave(b); bptUndo('Mise en page copiée sur '+n+' page'+(n>1?'s':''),was,b.id); }},{t:'Annuler'}]}); try{ boTop('m-gf'); }catch(e){} },bpeAll);
  bpeStart=z(function(G){ var it=JSON.parse(JSON.stringify(bpeIt())), k=G.k, r=BPE.B[k], n=G.n; if(!it||!r) return false; bpeFree(it); G.it=it; G.r0={x:r.x,y:r.y,w:r.w,h:r.h}; G.r=Object.assign({},G.r0); G.el=r.el?(it.ly.el||[]).find(function(x){ return x.id===k; }):null; if(!G.el){ G.c=it.ly.b[k]||(it.ly.b[k]={}); G.c0=Object.assign({},G.c); }
    var c=document.querySelector('#bpe-pg canvas'), q=c.width/BPT_W, g=document.createElement('canvas'), px=bpePd(k,r)===r?0:4; g.className='bpt-g'; g.width=Math.max(1,Math.round((r.w+2*px)*q)); g.height=Math.max(1,Math.round((r.h+2*px)*q)); try{ g.getContext('2d').drawImage(c,(r.x-px)*q,(r.y-px)*q,(r.w+2*px)*q,(r.h+2*px)*q,0,0,g.width,g.height); }catch(e){} n.insertBefore(g,n.firstChild); G.gh=g; n.classList.add('mv'); bpeSel(k); document.getElementById('bpe-ov').classList.add('dr'); return true; },bpeStart);
  bpeMove=(function(_f){ return function(G,dx,dy,free){ if(!BPE.z||G.el) return _f(G,dx,dy,free); var r=G.r0, t, g=[], c=G.c, c0=G.c0, ph=BPE.B[G.k].ph; if(G.m==='mv'){ t={x:r.x+dx,y:r.y+dy,w:r.w,h:r.h}; g=bpeSnp(t,G.k,'mv'); t.x=Math.max(Math.min(8,r.x),Math.min(Math.max(BPT_W-8-t.w,r.x),t.x)); t.y=Math.max(Math.min(8,r.y),Math.min(Math.max(BPT_H-Math.min(t.h,60)-12,r.y),t.y)); c.dx=(c0.dx||0)+t.x-r.x; c.dy=(c0.dy||0)+t.y-r.y; }
    else { var l=/w/.test(G.m), u=/n/.test(G.m), s=((r.w+(l?-dx:dx))/r.w*r.w+(r.h+(u?-dy:dy))/r.h*r.h)/(r.w+r.h), z0=c0.sz||1; s=Math.max(.3/z0,40/Math.max(r.w,r.h),Math.min(s,4/z0,Math.max(1,(l?r.x+r.w-4:BPT_W-4-r.x)/r.w))); t={x:l?r.x+r.w-r.w*s:r.x,y:u?r.y+r.h-r.h*s:r.y,w:r.w*s,h:r.h*s}; c.sz=+(z0*s).toFixed(3); c.dx=(c0.dx||0)+t.x-r.x; c.dy=(c0.dy||0)+t.y-r.y; }
    G.r=t; G.moved=1; bpePos(G.n,t); bpeLines(g); bpeLv(G); }; })(bpeMove);
  bpeLv=z(function(G){ bpeLive(function(){ return bzRender(JSON.parse(JSON.stringify(G.it.ly)),{hole:G.k,pr:G.el?null:G.k,q:.7}); },function(r){ if(BPE.G!==G) return; G.R=r.R; bpeShow(r); Object.keys(r.R.s).forEach(function(q){ var n=q!==G.k&&document.querySelector('#bpe-ov .bpe-b[data-k="'+q+'"]'); if(n) bpePos(n,r.R.s[q]); }); }); },bpeLv);
  bpeEnd=z(function(G,no){ var S=BPE; bpeLines(); function done(){ if(G.gh) G.gh.remove(); G.n.classList.remove('mv'); var o=document.getElementById('bpe-ov'); if(o) o.classList.remove('dr'); } if(!G.moved||no){ S.G=null; bpePaint(); done(); return; } var ly=G.it.ly; if(!G.el) bzFix(ly,G.k);
    bpeLive(function(){ return bzRender(JSON.parse(JSON.stringify(ly)),{}); },function(r){ S.R=r.R; bpeShow(r); }).then(function(){ if(S!==BPE||!S.on) return; S.G=null; done(); bpePut((G.m==='mv'?'Déplacé : ':'Taille : ')+bpeNm(G.k),function(o){ o.ly=ly; },0); if(S.R) bpeOv(); }); },bpeEnd);
})();
function bzEd(k){ var B=(BPE.R.C||{})[k]||{}, E=BPE.z.e.k; return E==='rec'?/^[tima]$/.test(k):E==='text'||E==='toc'&&k==='b'||!!B.ed; }
// pages du même genre
function bzSib(){ var E=BPE.z.e; return !/^(rec|chap|fam|anx|text)$/.test(E.k)?[]:(BKS.lay||[]).filter(function(e){ return bzKey(e)!==BPE.z.key&&(e.k===E.k||/^(chap|fam|anx)$/.test(E.k)&&/^(chap|fam|anx)$/.test(e.k)); }); }
function bzCovPh(x,y){ var b=bkGet(); if(!(b.cover||{}).img&&!bkdBook(b).length){ bktAdd(''); return; } bptMenu('',{x:0,y:0,w:300,h:300},x,y); }
// là où le contenu de la page se règle
function bzGo(){
  var e=BPE.z.e, b=bkGet(); if(e.k==='rec'){ BPE.lb='Recette modifiée'; bkEdit(e.id); return; } if(e.k==='text'){ BPE.lb='Texte modifié'; bk2TxtEdit(e.id); return; } if(e.k==='cover'&&bkcOk(b)){ BPE.lb='Couverture modifiée'; bkcOpen(); return; }
  bpeClose(); if(e.k==='blank'||e.k==='ext'){ bkOrgOpen(); return; } bkTab('items'); bksStep({cover:'cov',chap:'rec'}[e.k]||'cnt');
}
(function(){
  var _c=bksChrome; bksChrome=function(){ BZ.ch++; try{ return _c.apply(this,arguments); } finally{ BZ.ch--; } }; var _p=bkdPan; bkdPan=function(){ BZ.ch++; try{ return _p.apply(this,arguments); } finally{ BZ.ch--; } };
  var _v=bkvVeil; bkvVeil=function(){ BZ.ch++; try{ return _v.apply(this,arguments); } finally{ BZ.ch--; } }; var _a=bkvAll; bkvAll=function(){ BZ.ch++; try{ return _a.apply(this,arguments); } finally{ BZ.ch--; } };
  var _k=soinKey; soinKey=function(b){ var L=(b.pl||{})['cover:#0']; return _k(b)+(L?'|'+JSON.stringify(L).length+JSON.stringify(L).slice(0,400):''); };
})();
(function(){ var _r=renderLivre; renderLivre=function(){ try{ bzCatch(); }catch(e){ if(window.console) console.warn('noms',e); } return _r.apply(this,arguments); }; })();
