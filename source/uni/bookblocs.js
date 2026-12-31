// ══ LIVRE : MISE EN PAGE LIBRE D'UNE RECETTE ═══════════════════════════
// Tant que rien n'a été déplacé, la fiche suit son style. Dès qu'un texte est
// déplacé, élargi ou fixé, la place de chaque bloc est gardée dans le livre :
//  it.ly = { z taille du texte, ls interligne, py haut de l'aplat, so 1 photo seule sur sa page,
//            b {t titre, i ingrédients, m méthode, a allergènes : {x,y,w, k:1 fixé, sz taille, f police, al, hx,hw largeur d'avant}},
//            o places d'origine, pr place de la photo, el [zones ajoutées] }
//  it.ph.r place de la photo, it.ph.k photo fixée. Points de la page A4.
var BKL_N={t:'Titre',i:'Ingrédients',m:'Méthode',a:'Allergènes',ph:'Photo'}, BKL_K=['t','i','m','a'], BKL_KN, BKL_REC=null, BKL_G=13;
// Coupe de France : un bloc par préparation (i, i1, i2…) et par méthode (m, m1…)
(function(){ var i, I=[], M=[]; for(i=1;i<8;i++){ I.push('i'+i); M.push('m'+i); BKL_N['i'+i]='Ingrédients'; BKL_N['m'+i]='Méthode'; } BKL_K=['t','i'].concat(I,['m'],M,['a']); BKL_KN=BKL_K.concat('n'); })();
var BKL_EN={txt:'Texte',note:'Note',line:'Trait',box:'Cadre',img:'Photo'};
// note tout ce qui est dessiné pour chaque bloc (haut, bas, gauche, droite)
function bklInk(b,x0,y0,x1,y1){ if(!b) return; if(y0<b.y0) b.y0=y0; if(y1>b.y1) b.y1=y1; if(x0<b.x0) b.x0=x0; if(x1>b.x1) b.x1=x1; }
function bklPx(doc,get,dry,ln){
  var pg=1, keep=/^(getTextWidth|splitTextToSize|setFont|setFontSize|getFont.*|getImageProperties|addFileToVFS|addFont|getStringUnitWidth|getLineHeight.*|getCurrentPageInfo|getTextColor)$/, X=new Proxy(doc,{get:function(t,k){
    if(k==='__n') return function(){ return pg; }; var v=t[k]; if(dry&&k==='addPage') return function(){ pg++; return X; }; if(dry&&k==='getNumberOfPages') return function(){ return pg; }; if(typeof v!=='function'||/^[A-Z]/.test(k)) return v;
    return function(){ var a=arguments, b=get(); if(b){ if(k==='text'&&typeof a[1]==='number'){ var L=Array.isArray(a[0])?a[0]:[a[0]], o=a[3]||{}, fs=t.getFontSize(), lh=fs*(o.lineHeightFactor||1.15); if(!o.angle) L.forEach(function(s,i){ s=String(s); if(!s.trim()) return; var w=t.getTextWidth(s)+(o.charSpace||0)*Math.max(0,s.length-1), x=o.align==='center'?a[1]-w/2:o.align==='right'?a[1]-w:a[1], y=a[2]+i*lh; if(b.ty==null) b.ty=y-fs*.76; bklInk(b,x,y-fs*.76,x+w,y+fs*.24); }); } else if(k==='line') bklInk(b,Math.min(a[0],a[2]),Math.min(a[1],a[3]),Math.max(a[0],a[2]),Math.max(a[1],a[3])); else if(k==='rect'&&a[4]) bklInk(b,a[0],a[1],a[0]+a[2],a[1]+a[3]); } else if(ln){ if(k==='setLineWidth') ln.w=a[0]; else if(k==='line') ln.push([a[0],a[1],a[2],a[3],ln.w||1,t.getDrawColor(),t.getCurrentPageInfo().pageNumber]); else if(k==='rect'&&a[4]==='F'&&(a[2]<8||a[3]<8)) ln.push([a[0],a[1],a[0]+a[2],a[1]+a[3],0,t.getFillColor(),t.getCurrentPageInfo().pageNumber]); }
      if(dry&&!keep.test(k)) return X; var z=v.apply(t,a); return z===t?X:z; }; },set:function(t,k,v){ t[k]=v; return true; }}); return X; }
function bklNew(){ return {x0:1e9,y0:1e9,x1:-1e9,y1:-1e9}; }
// appelé par bkdFiche : repère les blocs de la mise en page du style
function bklRecDoc(doc,R){ R.box={}; R.cur=null; R.tag=function(k,l,r,p){ if(!k){ R.cur=null; return; } var b=R.box[k]; if(!b){ b=R.box[k]=bklNew(); b.l=l; b.r=r; b.p=p; } R.cur=b; R.cp=p; }; return bklPx(doc,function(){ var b=R.cur; if(!b) return null; var p=doc.getCurrentPageInfo?doc.getCurrentPageInfo().pageNumber:0; if(b.pg==null) b.pg=p; return b.pg===p?b:null; },false,R.ln=[]); }
// tailles d'un bloc pour une largeur donnée : {h, i0 encre au-dessus de y, ok}
function bklFont(doc,F,c){ return c&&c.f&&bkdFont(doc,c.f)||F; }
function bklSt(c,k,fn){ var o=BK_ST, p=c&&c.f&&bkpOf(c.f); if(!p||k!=='t') return fn(); BK_ST=Object.assign({},o,{tf:p.k}); if(p.s){ BK_ST.up=0; BK_ST.sp=0; } try{ return fn(); } finally{ BK_ST=o; } }
function bklMk(f,ly,k,q){ if(ly.cut){ q.cut=1; var z=(ly.b[k]||{}).z; if(z) q.z=z; } return Object.assign({},f,{ob:q,image:k==='ph'?f.image:'',hb:0,bb:0,sw:'',ps:'',fr:k==='ph'?f.fr:null}); }
function bklH(X,k,w,fz){
  var c=X.ly.b[k]||{}, id=k+'|'+Math.round(w*10)+'|'+(fz||1); if(X.c[id]) return X.c[id]; if(/\d/.test(k)&&!X.ly.cut) return X.c[id]={h:0,i0:0,ok:true,no:1}; var b=bklNew(), dry=bklPx(X.doc,function(){ return b; },true), ls=BKD_LS, x=54;
  BKD_LS=X.ly.ls||1; try{ bklSt(c,k,function(){ bkdFiche(dry,bklFont(X.doc,X.F,c),bklMk(X.f,X.ly,k,{k:k,x:x,y:200,w:w,sz:c.sz,al:c.al,inf:1}),true,X.ly.z*(k==='t'?1:c.sz||1)*(fz||1),true); }); }catch(e){ if(window.console) console.warn('bloc',k,e); } finally{ BKD_LS=ls; }
  return X.c[id]=b.y1<b.y0?{h:0,i0:0,ok:true,no:1}:{h:b.y1-b.y0,i0:b.y0-200,t0:b.ty!=null?b.ty-b.y0:0,ok:b.x1<=x+w+3&&b.x0>=x-3};
}
// ── rangement : les blocs fixés et celui qu'on tient ne bougent pas, les autres se décalent ──
// une place libre pour une photo : la plus grande possible, sans toucher aux textes. A : ce qui est déjà sur la page
function bklSlot(A,w,h,L,R){
  var S=[1,.85,.7,.56,.44], i, y, j, X, W, H, q; function ok(x,y){ return x>=L-1&&x+W<=R+1&&!A.some(function(o){ return bklHit({x:x-8,y:y-8,w:W+16,h:H+16},o); }); }
  for(i=0;i<S.length;i++){ W=w*S[i]; H=h*S[i]; X=[(L+R)/2-W/2,R-W,L]; A.forEach(function(o){ X.push(o.x+o.w+12,o.x-W-12); }); for(y=40;y<=796-H;y+=6) for(j=0;j<X.length;j++) if(ok(X[j],y)){ q={x:X[j],y:y,w:W,h:H}; return q; } } return null;
}
function bklHit(a,b){ return a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1; }
function bklSolve(X,pr){
  var ly=X.ly, n=bklPages(ly), out=bklSolve1(X,pr,1,n), p, k, r; for(p=2;p<=n;p++){ r=bklSolve1(X,pr,p,n); for(k in r) if(k==='sg') Object.assign(out.sg,r.sg); else out[k]=Object.assign(r[k],{p:p}); } return out;
}
// Coupe de France : la recette peut tenir sur plusieurs pages, chacune rangée à part
function bklPages(ly){ var n=1; if(ly.cut){ Object.keys(ly.b).forEach(function(k){ n=Math.max(n,ly.b[k].p||1); }); (ly.el||[]).forEach(function(e){ n=Math.max(n,e.p||1); }); } return n; }
function bklSd(sd,p){ return p%2?sd:sd==='l'?'r':'l'; }
// la bande change de côté (une page de plus avant) : les blocs suivent
function bklShift(ly,sd){
  var z=JSON.parse(JSON.stringify(ly)); function mv(c,p){ if(c&&c.x!=null){ var d=bklSd(sd,p||1)==='l'?50:-50; c.x=+(c.x+d).toFixed(1); if(c.hx!=null) c.hx+=d; } } Object.keys(z.b).forEach(function(k){ mv(z.b[k],z.b[k].p); }); Object.keys(z.o||{}).forEach(function(k){ mv(z.o[k],z.o[k].p); }); (z.el||[]).forEach(function(e){ mv(e,e.p); }); if(z.pr) z.pr=bklShR(z.pr,sd); z.sd=sd; return z;
}
function bklShR(r,sd){ return Object.assign({},r,{x:r.w>480?(sd==='l'?595.3-r.w:0):Math.max(0,Math.min(595.3-r.w,r.x+(sd==='l'?50:-50)))}); }
function bklSolve1(X,pr,pn,np){
  var ly=X.ly, out={}, S=X.S, L=S.foot==='bande'?46:S.tbl==='cahier'?36:54, R=S.foot==='bande'?493:S.tbl==='cahier'?559:541, BOT=779, MIN={t:150,i:120,m:150,a:90,n:120}, fz=1, L2=[], GP=ly.cut?7:BKL_G; if(ly.cut&&ly.sd){ L=bklSd(ly.sd,pn)==='l'?66:16; R=L+513; }
  BKL_KN.forEach(function(k){ var c=ly.b[k]||{}; if(ly.cut&&(c.p||(c.y!=null?1:np))!==pn) return; if(ly.cut&&c.w==null) c=Object.assign({},c,{x:L+50,w:413}); var q=bklH(X,k,c.w||R-L); if(q.no) return; if(k==='n') c=Object.assign({},c,{hx:null,hw:null}); L2.push({k:k,x:c.x!=null?c.x:L,y:c.ty!=null?c.ty-q.t0:c.y!=null?c.y:1e5,w:c.w||R-L,h:q.h,c:c,fix:!!c.k}); });
  // les photos ajoutées repoussent les textes, comme celle de la recette
  (ly.el||[]).forEach(function(e){ if(e.t==='img'&&(!ly.cut||(e.p||1)===pn)) L2.push({k:'e:'+e.id,x:e.x,y:e.y,w:e.w,h:e.h,c:{},fix:true,ph:1,im:1}); });
  if(X.ph&&pn===1) L2.push({k:'ph',x:X.ph.x,y:X.ph.y,w:X.ph.w,h:X.ph.h,c:{},fix:X.phk||!X.live,ph:1});
  // rien n'a changé dans les textes : chacun reste exactement où on l'a laissé (ly.sg, hauteurs à ce moment-là ; ly.nw, pages à peine passées en blocs)
  var H={}, sg=ly.sg; if(pn===1) H.ph=0; L2.forEach(function(b){ H[b.k]=b.ph?[b.x,b.y,b.w,b.h].map(function(v){ return +v.toFixed(1); }):+b.h.toFixed(1); }); function same(k){ if(k==='ph'||/^e:/.test(k)) return !!ly.nw||!sg||sg.ph===undefined&&(k==='ph'||pn===1)||pn>1&&!sg.im||!!sg[k]&&!!H[k]&&sg[k].every(function(v,i){ return Math.abs(v-H[k][i])<2; }); return !!ly.nw||!!sg&&sg[k]!=null&&Math.abs(sg[k]-H[k])<1.6; }
  if(!pr&&(ly.nw||sg)&&L2.every(function(b){ return b.y<9e4&&same(b.k); })){ L2.forEach(function(b){ out[b.k]={x:b.x,y:b.y,w:b.w,h:b.h}; }); L2.forEach(function(b){ var z=/^m/.test(b.k)&&(b.c.fz||b.k==='m'&&ly.fz); if(z&&z<1){ out[b.k].fz=z; out[b.k].h=bklH(X,b.k,b.w,z).h; } }); H.im=1; out.sg=H; return out; }
  var O={}; L2.forEach(function(b){ O[b.k]={x:b.x,y:b.y,w:b.w,h:b.h}; }); function ov(a,b){ return a.k==='t'&&a.c.ov&&b.ph||b.k==='t'&&b.c.ov&&a.ph; } function home(q){ var o=O[q.k]; return !!o&&q.k!==pr&&same(q.k)&&Math.abs(q.x-o.x)<.6&&Math.abs(q.y-o.y)<.6&&Math.abs(q.w-o.w)<.6; }   // pas bougé : deux voisins qui se touchaient déjà ont le droit
  function hit(a,b){ return !ov(a,b)&&bklHit(a,b)&&!(home(a)&&home(b)); }
  // ordre de lecture : un bloc qui passe de l'autre côté d'un voisin coûte cher
  function inv(t,P){ var a=O[t.k], n=0; P.forEach(function(p){ var b=O[p.k]; if(p.k===pr||t.k===pr||a.y>9e4||b.y>9e4||!(a.x<b.x+b.w-4&&b.x<a.x+a.w-4)) return; if(a.y+a.h<=b.y+6&&t.y>=p.y+p.h-2||b.y+b.h<=a.y+6&&p.y>=t.y+t.h-2) n++; }); return n*(t.ph?90:170); }
  function run(fz,up){
    var P=[], cost=0, over=0; L2.forEach(function(b){ if(b.fix&&b.k!==pr) P.push(Object.assign({},b)); });
    var q=L2.filter(function(b){ return b.k===pr; })[0]; if(q){ var z=Object.assign({},q); if(P.some(function(o){ return hit(o,z); })){ var B=null; P.forEach(function(o){ [[o.x-z.w-GP,z.y],[o.x+o.w+GP,z.y],[z.x,o.y-z.h-GP],[z.x,o.y+o.h+GP]].forEach(function(p){ var t=Object.assign({},z,{x:p[0],y:p[1]}); if(t.x<-1||t.y<-1||t.x+t.w>596||t.y+Math.min(t.h,40)>835||P.some(function(u){ return hit(u,t); })) return; var d=Math.hypot(t.x-z.x,t.y-z.y); if(!B||d<B.d){ B=t; B.d=d; } }); }); if(B) z=B; } P.push(z); }
    L2.filter(function(b){ return !b.fix&&b.k!==pr; }).sort(function(a,b){ return (a.k==='n')-(b.k==='n')||(up?b.y+b.h-a.y-a.h:a.y-b.y)||BKL_K.indexOf(a.k)-BKL_K.indexOf(b.k); }).forEach(function(b){
      var x=b.c.hx!=null?b.c.hx:b.x, w=b.c.hw||b.w, best=null, m=/^m/.test(b.k)?fz:1, low=P.reduce(function(s,o){ return Math.max(s,o.y+o.h); },40), y0=b.y>9e4?low+GP+4:b.y; if(b.k==='n'){ y0=P.reduce(function(s,o){ return /^[iam]/.test(o.k)?Math.max(s,o.y+o.h):s; },0)+(ly.ng!=null?ly.ng:10); y0=b.y<9e4&&P.every(function(o){ return home(o); })?b.y:Math.min(y0,BOT+4); }
      function h(ww){ return b.ph?{h:b.h,ok:true}:bklH(X,b.k,ww,m); }
      function tr(xx,ww){ if(ww<(b.ph?ww:Math.min(w,MIN[b.k.charAt(0)]))||xx<-1||xx+ww>597) return; var q=h(ww); if(!q.ok&&ww<w-1) return; [y0].concat(P.map(function(o){ return o.y+o.h+GP; }),P.map(function(o){ return o.y-q.h-GP; })).forEach(function(yy){ if(yy<26&&yy<y0) return; var t={k:b.k,x:xx,y:yy,w:ww,h:q.h,c:b.c,ph:b.ph}; if(P.some(function(o){ return hit(o,t)||ly.mg&&!b.ph&&!o.ph&&hit(o,{k:b.k,c:b.c,x:xx,y:yy-ly.mg,w:ww,h:q.h+2*ly.mg}); })) return; var ov=home(t)?0:Math.max(0,yy+q.h-(b.ph?838:b.k==='n'?BOT+16:BOT)), c=Math.abs(yy-y0)+Math.abs(xx-x)*.6+(w-ww)*(b.k==='t'?1.1:.45)+(ov?380+ov*4:0)+(b.k==='n'?0:inv(t,P)); if(!best||c<best.s){ best=t; best.s=c; best.o=ov; } }); }
      tr(x,w); if(b.w!==w||b.x!==x) tr(b.x,b.w); P.slice().forEach(function(o){ var a=o.x+o.w+GP, z=o.x-GP; if(b.ph){ tr(a,w); tr(z-w,w); return; } if(a>x&&a<x+w) tr(a,x+w-a); if(z<x+w&&z>x) tr(x,z-x); if(a>x&&R-a>=MIN[b.k.charAt(0)]) tr(a,Math.min(w,R-a)); if(z-L>=MIN[b.k.charAt(0)]) tr(Math.max(L,z-w),Math.min(w,z-L)); });
      if(!best){ best={k:b.k,x:x,y:Math.max(y0,low+GP),w:w,h:h(w).h,c:b.c,ph:b.ph,s:999,o:200}; } if(best.o) over+=best.o; cost+=best.s; P.push(best); });
    return {P:P,over:over,cost:cost,fz:fz}; }
  function two(fz){ var a=run(fz), b; if(a.cost<1) return a; b=run(fz,1); return b.cost<a.cost-1?b:a; }
  var r=two(1), a=[.94,.88,.82,.77], i, z; if(r.over>1) for(i=0;i<a.length;i++){ z=two(a[i]); if(z.over<1||i===a.length-1&&z.over<r.over*.5){ r=z; break; } }
  r.P.forEach(function(p){ out[p.k]={x:p.x,y:p.y,w:p.w,h:p.h}; }); Object.keys(out).forEach(function(k){ if(/^m/.test(k)) out[k].fz=r.fz; }); out.sg={im:1}; if(pn===1) out.sg.ph=0; r.P.forEach(function(p){ out.sg[p.k]=p.ph?[p.x,p.y,p.w,p.h].map(function(v){ return +v.toFixed(1); }):+bklH(X,p.k,p.w).h.toFixed(1); }); return out;
}
// ly.mg : mise en page copiée d'une autre recette, écart mini tant qu'on n'y a pas touché
// place gardée : arrondie ; la largeur d'avant est retenue quand un voisin a fait rétrécir le bloc
function bklKeep(ly,s,pr){ if(pr) delete ly.mg; BKL_KN.forEach(function(k){ var q=s[k], c=ly.b[k]; if(!q) return; if(!c) c=ly.b[k]={}; if(k!==pr&&!c.k){ var hw=c.hw||c.w, hx=c.hx!=null?c.hx:c.x; if(hw&&q.w<hw-1){ c.hw=hw; c.hx=hx; } else { delete c.hw; delete c.hx; } } else if(k===pr){ delete c.hw; delete c.hx; } delete c.ty; if(q.p>1) c.p=q.p; else delete c.p; if(/^m/.test(k)&&q.fz<1) c.fz=q.fz; else delete c.fz; c.x=+q.x.toFixed(1); c.y=+q.y.toFixed(1); c.w=+q.w.toFixed(1); }); if(s.sg) ly.sg=s.sg; delete ly.nw; delete ly.fz; return ly; }
// de la mise en page du style (repérée) à des blocs libres
function bklFreeze(R){
  var ly={z:R.z||1,b:{},o:{}}; if(R.sg){ ly.sg=Object.assign({},R.sg,{im:1}); var qp=R.ph&&!R.so&&R.ph.p===1&&bptBox(R.ph); ly.sg.ph=qp?[qp.x,qp.y,qp.w,qp.h]:0; } else ly.nw=1; if(R.ls&&R.ls!==1) ly.ls=R.ls; if(R.pan) ly.py=R.py; if(R.so) ly.so=1; if(R.ciel) ly.ciel=1; if(R.cut){ ly.cut=1; ly.sd=R.sd; } var p0=R.so?2:1;
  BKL_KN.forEach(function(k){ var b=R.box[k]; if(!b||b.y1<b.y0) return; var c={x:+b.l.toFixed(1),w:+(b.r-b.l).toFixed(1)}; if(R.cut){ if(b.z) c.z=b.z; if(b.p>1) c.p=b.p; } if(b.p===p0||R.cut){ c.y=+b.y0.toFixed(1); if(b.ty!=null) c.ty=+b.ty.toFixed(2); } ly.b[k]=c; ly.o[k]=Object.assign({},c); }); if(ly.b.n){ var lw=['i','a','m'].reduce(function(s,k){ var b=R.box[k]; return b&&b.p===p0?Math.max(s,b.y1):s; },0); if(ly.b.n.y!=null&&lw) ly.ng=+Math.max(2,ly.b.n.y-lw).toFixed(1); } if(R.ph&&R.ph.p===p0){ ly.pr=bptBox(R.ph); if(/^[hb]$/.test(R.ph.s)) ly.ps=R.ph.s;
    // filets du style posés au bord de la photo : ils restent tant qu'elle ne bouge pas
    var q=R.ph, dl=(R.ln||[]).filter(function(l){ var h=Math.abs(l[1]-l[3])<Math.abs(l[0]-l[2]), y=l[1], x=l[0]; return h?(Math.abs(y-q.y)<5||Math.abs(y-q.y-q.h)<5)&&Math.min(l[0],l[2])<q.x+q.w&&Math.max(l[0],l[2])>q.x:(Math.abs(x-q.x)<5||Math.abs(x-q.x-q.w)<5)&&Math.min(l[1],l[3])<q.y+q.h&&Math.max(l[1],l[3])>q.y; }).slice(0,8).map(function(l){ return l.slice(0,6); }); if(dl.length) ly.dl=dl; } return ly;
}
// ── dessin ──
function bklEl(doc,F,e){
  var S=BK_ST, P=S.pal, c=e.c==='a'?P.acc:e.c==='w'?[255,255,255]:P.ink, x=e.x, y=e.y, w=e.w; doc.setDrawColor.apply(doc,c); doc.setTextColor.apply(doc,c);
  if(e.t==='img'){ try{ doc.addImage(S.print==='n'&&BKS.gray[e.src]||e.src,/^data:image\/png/.test(e.src)?'PNG':'JPEG',x,y,w,e.h,undefined,'FAST'); }catch(q){} return e.h; } if(e.t==='line'){ doc.setLineWidth(1.3*(e.sz||1)); doc.line(x,y,x+w,y); return 14; } if(e.t==='box'){ doc.setLineWidth(1.3*(e.sz||1)); doc.rect(x,y,w,e.h||90,'S'); return e.h||90; }
  var nt=e.t==='note', pd=nt?11:0, fk=e.f||(nt?'caveat':''), f=fk&&bkdFont(doc,fk)||F, p=bkpOf(fk), fs=(nt?14:12)*(p&&p.t||1)*(e.sz||1), lh=fs*(nt?1.1:1.28), L, h; doc.setFont(f,e.t==='txt'&&e.b?'bold':'normal'); doc.setFontSize(fs); L=[]; String(e.s||'').split('\n').forEach(function(s){ L=L.concat(s.trim()?doc.splitTextToSize(s,w-2*pd):['']); }); h=L.length*lh+2*pd;
  if(nt){ doc.setFillColor.apply(doc,S.print==='c'?P.beige:[245,245,245]); doc.rect(x,y,w,h,'F'); doc.setFillColor.apply(doc,P.acc); doc.rect(x,y,3,h,'F'); }
  doc.setTextColor.apply(doc,c); L.forEach(function(s,i){ doc.text(s,e.al==='center'?x+w/2:e.al==='right'?x+w-pd:x+pd+(nt?3:0),y+pd+lh*i+fs*.86,{align:e.al||'left'}); }); return h;
}
function bklDraw(doc,F,f,first){
  var sd=''; if(f.ly.cut&&f.ly.sd){ sd=CP.after||(first?doc.getNumberOfPages():doc.getNumberOfPages()+1)%2?'r':'l'; if(sd!==f.ly.sd) f=Object.assign({},f,{ly:bklShift(f.ly,sd),fr:f.fr?bklShR(f.fr,sd):f.fr}); }
  var ly=f.ly;
  if(f.frd&&f.image&&f.photo!=='n'&&!ly.so){   // photo ajoutée après coup : là où il reste de la place
    var X0={doc:doc,F:F,f:f,ly:Object.assign({},ly,{sg:null,nw:1}),S:BK_ST,c:{}}, s0=bklSolve1(X0,null,1,bklPages(ly)), A=[], sl=ly.cut&&ly.sd, bd=BK_ST.foot==='bande', k0; for(k0 in s0) if(k0!=='sg') A.push(s0[k0]); (ly.el||[]).forEach(function(e){ if((e.p||1)===1) A.push({x:e.x,y:e.y,w:e.w,h:e.h||60}); });
    f=Object.assign({},f,{fr:bklSlot(A,190,142,sl==='l'?74:sl?24:bd?46:54,sl==='l'?571:sl?521:bd?493:541)||f.fr}); if(BKL_REC) BKL_REC.frd=1; }
  var S=BK_ST, hole=window.BKL_HOLE, ph=f.image&&f.image!=='ciel'&&f.photo!=='n'&&f.fr||null, X={doc:doc,F:F,f:f,ly:ly,S:S,c:{},ph:ly.so?null:ph,phk:f.phk,live:window.BKL_LIVE&&BKL_LIVE.id===f.id}, s=bklSolve(X,X.live?BKL_LIVE.pr:null), pg, last, R=BKL_REC, Z=ly.z||1, ls=BKD_LS, p1;
  function base(num,fst,n){ bkdFiche(doc,F,bklMk(f,ly,'base',{k:'base',py:ly.py,sd:sd&&bklSd(sd,n||1)}),fst,Z); }
  function lib(){ if(window.BKW&&BKW.frp) BKW.frp[doc.getNumberOfPages()]=1; }
  if(ly.so&&ph){ if(!first) doc.addPage(); bkdChrome(doc,F,54,541,'',0); if(!window.BPT_HOLE) bkdFiche(doc,F,bklMk(f,ly,'ph',{k:'ph'}),true,Z); if(R) R.ph=Object.assign({p:1,s:'r'},ph); lib(); first=false; }
  var hid=!ly.so&&ph&&(s.ph||ph), nn=window.FICHE_NONUM, cov=!ly.cut&&hid&&hid.y+hid.h>841-58&&(hid.x+hid.w>500||hid.w>320), top=!ly.cut&&hid&&S.foot==='haut'&&hid.y<46&&hid.x<310&&hid.x+hid.w>285; if(cov||top) window.FICHE_NONUM=true; try{ base(1,first); } finally{ window.FICHE_NONUM=nn; } pg=last=doc.getNumberOfPages(); lib(); BKD_LS=ly.ls||1;
  if(top&&!nn){ doc.setFont(F,'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc,S.pal.ink); doc.text(String(pg),297.6,cov?30:813,{align:'center'}); } else if(cov&&!nn){ doc.setFont(F,'normal'); doc.setFontSize(9.5); doc.setTextColor.apply(doc,S.pal.ink); doc.text(String(pg),541,30,{align:'right'}); }
  try{
    if(ly.ciel&&S.k==='cosmos'&&!ph&&typeof BKV!=='undefined'&&BKV.cur&&BKV.cur.vide) bkvAll(doc,BKV.cur.vide,120);
    if(hid){ var g=Object.assign({},f,{fr:{x:hid.x,y:hid.y,w:ph.w,h:ph.h}}); var on=bklOn(ly,{x:hid.x,y:hid.y,w:ph.w,h:ph.h}); if(!window.BPT_HOLE) bkdFiche(doc,F,bklMk(g,ly,'ph',{k:'ph',sl:on&&ly.ps}),true,Z);
      if(on&&ly.dl) ly.dl.forEach(function(l){ if(!l[4]){ doc.setFillColor(l[5]); doc.rect(l[0],l[1],l[2]-l[0],l[3]-l[1],'F'); return; } doc.setLineWidth(l[4]); doc.setDrawColor(l[5]); doc.line(l[0],l[1],l[2],l[3]); }); }
    var EB={}, np=bklPages(ly), pn; for(pn=1;pn<=np;pn++){ if(pn>1){ doc.setPage(last); if(pg+pn-1>last) base(1,false,pn); last=Math.max(last,pg+pn-1); lib(); } page(pn); } doc.setPage(pg);
  } finally{ BKD_LS=ls; }
  // deux blocs collés : un seul filet entre eux
  function near(k,q,d){ return Object.keys(s).some(function(j){ var o=s[j]; return j!==k&&/^[im]/.test(j)&&(o.p||1)===(q.p||1)&&hole!==j&&o.x<q.x+q.w-4&&q.x<o.x+o.w-4&&(d>0?o.y-q.y-q.h>-4&&o.y-q.y-q.h<11:q.y-o.y-o.h>-4&&q.y-o.y-o.h<11); }); }
  function page(pn){ var P0=pg+pn-1, on=function(e){ return !ly.cut||(e.p||1)===pn; }; doc.setPage(P0);
    (ly.el||[]).filter(on).forEach(function(e){ if(e.t==='box'&&hole!==e.id) bklEl(doc,F,e); });
    ['i','a','t','n','m'].concat(BKL_K.filter(function(k){ return /\d/.test(k); })).forEach(function(k){ var q=s[k], x={}, c=ly.b[k]||{}, r; if(!q||hole===k||!on(q)) return; var fz=q.fz||1, o=bklH(X,k,q.w,fz); doc.setPage(P0); if(ly.cut&&/^[im]/.test(k)) x={nt:near(k,q,-1)?1:0,cl:near(k,q,1)?0:1}; if(sd) x.sd=bklSd(sd,pn); bklSt(c,k,function(){ r=bkdFiche(doc,bklFont(doc,F,c),bklMk(f,ly,k,Object.assign({k:k,x:q.x,y:q.y-o.i0,w:q.w,sz:c.sz,al:c.al},x)),true,Z*(k==='t'?1:c.sz||1)*fz); }); last=Math.max(last,doc.getNumberOfPages()); });
    doc.setPage(P0); (ly.el||[]).filter(on).forEach(function(e){ EB[e.id]=e.t==='box'?e.h||90:hole===e.id?0:bklEl(doc,F,e); }); }
  if(window.BK_HITS&&f.hid){ var lw=0, k; for(k in s) if(k!=='ph'&&k!=='sg'&&s[k]&&(s[k].p||1)===1) lw=Math.max(lw,s[k].y+s[k].h); if(hid) lw=Math.max(lw,hid.y+ph.h); (ly.el||[]).forEach(function(e){ if((e.p||1)===1) lw=Math.max(lw,e.y+(EB[e.id]||0)); }); BK_HITS.push({p:pg,t:'end',id:f.hid,x:54,y:lw,w:487,h:1,bot:779}); }
  if(R){ R.free=1; R.p=R.fp=pg-(ly.so&&ph?1:0); R.pp=ly.so&&ph?2:1; R.s=s; if(ly.cut){ R.cut=1; R.sd=sd; } R.np=last-R.p+1; R.el=EB; if(hid) R.ph={x:hid.x,y:hid.y,w:ph.w,h:ph.h,s:'r',p:1}; }
  for(p1=pg;p1<=last;p1++) if(window.BKW&&BKW.frp) BKW.frp[p1]=1; doc.setPage(last); return {y:0,pages:last};
}
// la photo est encore là où le style l'a posée
function bklOn(ly,r){ var p=ly&&ly.pr; return !!(p&&r)&&['x','y','w','h'].every(function(k){ return Math.abs(r[k]-p[k])<1; }); }
// ly.as : on a seulement fixé des blocs, rien n'a bougé. Tant que la recette est la même, la page se dessine comme avant, au point près
function bklSig(b,f){ var s=JSON.stringify([b.style,b.font||0,b.fiche||0,Object.assign({},f,{ly:0,phk:0,hid:0,image:f.image?1:0})]), h=5381, i; for(i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))|0; return s.length+'.'+(h>>>0).toString(36); }
(function(){
  var _b=bkFiche; bkFiche=function(b,r,it,pdf){ var f=_b.apply(this,arguments), o=bkPgR(b,r.id); if(o&&bksDef(b).tbl){ var R=window.BKL_REC, sg=R||o.ly&&o.ly.as?bklSig(b,f):''; if(R) R.sig=sg; if(o.ly&&o.ly.b&&!(o.ly.as&&o.ly.as===sg)){ f.ly=o.ly; if(f.photo!=='p'&&f.image&&!f.fr){ f.fr=Object.assign({},o.ly.pr||{x:350,y:66,w:190,h:142}); f.frd=!o.ly.pr; } } f.phk=!!(o.ph&&o.ph.k); } return f; };
})();
