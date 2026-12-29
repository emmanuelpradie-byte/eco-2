// ══ LIVRE : MISES EN PAGE DESSINÉES ════════════════════════════════════
// Onze styles nés des livrets et des livres de fournil d'Emmanuel. Ils ont leur
// couverture, leur fiche, leur pied de page et leur police de titre à eux.
// Tout est dessiné ici en vectoriel : aucune image ni aucun logo d'un autre livre.
//  tbl  axe | liste | grille | panneau | filets | cahier      al  c | l      up  titres en capitales
//  ttl  filet | double | souligne | nu      foot  bande | haut | etoiles | ruban | cahier | simple
//  pas  procédé en deux colonnes (étape | texte)      page  couleur du papier
(function(){
  var X=[
  {k:'ble',g:'Dossiers de concours',n:'Blé clair',d:'Bandeau blé, ingrédients autour d’un axe',cover:'ble',motif:'croissant',tf:'jost',sec:'beige',tbl:'axe',al:'c',ttl:'nu',foot:'bande',pas:1,band:'side',info:'ligne',pal:{ink:[24,22,20],beige:[241,220,188],alt:[251,245,235],sep:[222,206,180],acc:[122,78,24]}},
  {k:'nuit',g:'Dossiers de concours',n:'Nuit dorée',d:'Page bleu pétrole, texte or',cover:'nuit',motif:'lune',tf:'garamond',tbl:'axe',al:'c',up:1,ttl:'filet',foot:'simple',pas:1,page:[28,70,84],info:'ligne',pal:{ink:[232,190,98],ht:[28,70,84],beige:[40,88,103],alt:[34,79,94],sep:[84,128,138],acc:[246,214,140]},palL:{ink:[28,70,84],beige:[246,234,206],alt:[251,246,234],sep:[222,212,186],acc:[142,100,20]}},
  {k:'odyssee',g:'Dossiers de concours',n:'Odyssée',d:'Ciel étoilé, damier rouge',cover:'odyssee',motif:'etoiles',tf:'deco',tbl:'filets',al:'c',ttl:'nu',foot:'etoiles',photo:'b',info:'ligne',pal:{ink:[20,20,26],beige:[238,238,241],alt:[248,248,250],sep:[214,214,220],acc:[196,28,34]}},
  {k:'croute',g:'Beaux livres',n:'Croûte',d:'Noir, titres étroits, tourte farinée',cover:'croute',motif:'croute',tf:'etroit',tbl:'axe',al:'l',up:1,ts:34,ttl:'filet',foot:'haut',pas:1,info:'ligne',pal:{ink:[16,16,16],beige:[236,234,226],alt:[248,247,243],sep:[212,209,198],acc:[126,112,30]}},
  {k:'feuillete',g:'Beaux livres',n:'Feuilleté',d:'Caramel, recette dans un panneau pêche',cover:'feuillete',motif:'feuillete',tf:'raleway',tbl:'panneau',al:'l',up:1,ttl:'nu',foot:'simple',photo:'b',info:'ligne',pal:{ink:[88,36,24],beige:[248,231,214],alt:[252,243,233],sep:[228,200,176],acc:[176,88,28]}},
  {k:'rosace',g:'Beaux livres',n:'Rosace',d:'Anthracite et cuivre, titres centrés',cover:'rosace',motif:'rosace',tf:'josefin',tbl:'axe',al:'c',up:1,ts:28,ttl:'filet',foot:'haut',pas:1,info:'ligne',pal:{ink:[40,40,46],beige:[244,233,222],alt:[250,245,240],sep:[218,208,198],acc:[164,88,40]}},
  {k:'gouter',g:'Beaux livres',n:'Goûter',d:'Lin et framboise, grande photo au centre',cover:'gouter',motif:'tissage',tf:'marcellus',sec:'acc',tbl:'filets',al:'c',up:1,ttl:'double',foot:'simple',photo:'b',info:'ligne',pal:{ink:[70,64,58],beige:[232,226,216],alt:[247,244,239],sep:[208,200,188],acc:[176,34,72]}},
  {k:'stage',g:'Stages et cours',n:'Stage',d:'Titres rouges, tableau bleu quadrillé',cover:'stage',motif:'epis',sec:'acc',tbl:'grille',al:'c',ttl:'nu',foot:'simple',info:'ligne',pal:{ink:[24,24,24],beige:[232,241,249],alt:[255,255,255],sep:[120,120,120],acc:[206,28,28],bleu:[0,98,172]}},
  {k:'livret',g:'Stages et cours',n:'Livret',d:'Noir et blanc, titre souligné, photo au centre',cover:'livret',motif:'galettes',sec:'acc',tbl:'grille',al:'c',ttl:'souligne',foot:'simple',photo:'b',info:'ligne',pal:{ink:[20,20,20],beige:[226,238,247],alt:[255,255,255],sep:[70,70,70],acc:[0,96,160]}},
  {k:'gerbe',g:'Stages et cours',n:'Gerbe',d:'Couronne de blé, numéro dans un ruban',cover:'gerbe',motif:'epis',tf:'rokkitt',sec:'acc',tbl:'liste',al:'c',ttl:'nu',foot:'ruban',info:'ligne',pal:{ink:[28,28,30],beige:[230,241,250],alt:[246,250,253],sep:[206,216,226],acc:[200,30,30],bleu:[0,104,176]}},
  {k:'cahier',g:'Stages et cours',n:'Cahier de production',d:'Tableau dense, lisible au pétrin',cover:'cahier',motif:'lignes',tf:'etroit',tbl:'cahier',al:'l',ts:28,ttl:'filet',foot:'cahier',info:'ligne',pal:{ink:[12,12,12],beige:[222,222,222],alt:[232,232,232],sep:[90,90,90],acc:[204,24,24],bleu:[14,92,170]}}
  ];
  var U={epure:{tbl:'filets',al:'l',ttl:'filet',foot:'simple'},ardoise:{tbl:'filets',al:'l',ttl:'bloc',foot:'bandeau'},concours:{tbl:'axe',al:'c',ttl:'filet',foot:'bande',pas:1,tf:'garamond'},
    fournil:{tbl:'panneau',al:'l',ttl:'nu',foot:'bandeau',tf:'garamond',ts:30},moisson:{tbl:'axe',al:'c',ttl:'filet',foot:'bandeau',pas:1,tf:'garamond',ts:30,sec:'acc'},moulin:{tbl:'filets',al:'c',ttl:'double',foot:'bandeau',tf:'marcellus'},bistrot:{tbl:'liste',al:'c',ttl:'nu',foot:'bandeau',tf:'rokkitt',ts:28},
    marche:{tbl:'panneau',al:'l',ttl:'bloc',foot:'bandeau',tf:'jost'},agrumes:{tbl:'panneau',al:'l',ttl:'nu',foot:'bandeau',tf:'jost',ts:28},plan:{tbl:'cahier',al:'l',ttl:'bloc',foot:'bandeau',tf:'etroit',ts:30},vitrine:{tbl:'axe',al:'c',ttl:'filet',foot:'bande',pas:1,tf:'marcellus',sec:'acc'}};
  BK_STYLES.forEach(function(s){ var u=U[s.k]; if(!u) return; Object.assign(s,u); s.info='ligne'; s.head='plain'; s.band=u.foot==='bande'?'side':'none'; });
  X.forEach(function(s){ if(!s.band) s.band='none'; s.head='plain'; }); BK_STYLES.push.apply(BK_STYLES,X);
})();
var BKD_GR=['Simples','Dossiers de concours','Beaux livres','Stages et cours','Boulangerie','En couleur'];
var BKD_TF=[['','Moderne'],['times','Classique'],['jost','Géométrique'],['etroit','Étroite'],['garamond','Ancienne'],['josefin','Élégante'],['marcellus','Gravée'],['raleway','Fine'],['rokkitt','Carrée'],['deco','Art déco']];

// ── polices de titre, ajoutées au PDF seulement si elles servent ──
(function(){
  var _t=bkTF; bkTF=function(doc,F,st,txt){
    var k=BK_ST&&BK_ST.tf; if(!k||!BK_FONTS[k]) return _t.apply(this,arguments);
    if(/[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u0152\u0153]/.test(txt||'')){ doc.setFont(F,st); return; }
    if(!doc.__bkf) doc.__bkf={}; if(!doc.__bkf[k]){ doc.__bkf[k]=1; doc.addFileToVFS('bk-'+k+'.ttf',BK_FONTS[k]); ['normal','bold','italic','medium'].forEach(function(w){ doc.addFont('bk-'+k+'.ttf','bk-'+k,w); }); }
    doc.setFont('bk-'+k,st);
  };
  // papier de couleur : à l'écran seulement. Impression claire ou noir et blanc, Word et Excel : papier blanc
  var _s=bksStyle; bksStyle=function(b){ var s=_s.apply(this,arguments); if(!s.page) return s; if(s.print==='c') return s;
    var p=JSON.parse(JSON.stringify(s.palL||{ink:s.page,beige:[240,240,240],alt:[250,250,250],sep:[215,215,215],acc:s.page})); s.page=null;
    if(s.print==='n') Object.keys(p).forEach(function(k){ p[k]=bksGrey(p[k]); }); else { p.hf=[238,238,238]; p.ht=p.ink; p.beige=[250,250,250]; p.alt=[255,255,255]; } s.pal=p; return s; };
})();
// textes gris du moteur : éclaircis sur un papier foncé
function bksPaper(doc){
  if(BK_ST&&BK_ST.print==='n'&&!doc.__gris){ doc.__gris=1; ['setFillColor','setDrawColor','setTextColor'].forEach(function(k){ var o=doc[k]; doc[k]=function(r,g,b){ if(typeof r==='number'&&typeof g==='number'&&typeof b==='number'&&BK_ST&&BK_ST.print==='n'){ var v=bksGrey([r,g,b]); return o.call(doc,v[0],v[1],v[2]); } return o.apply(doc,arguments); }; }); }
  if(!BK_ST||!BK_ST.page||doc.__pap) return; doc.__pap=1; var _c=doc.setTextColor;
  doc.setTextColor=function(r,g,b){ if(typeof r==='number'&&typeof g==='number'&&BK_ST&&BK_ST.page){ var mx=Math.max(r,g,b), mn=Math.min(r,g,b); if(mx-mn<14&&mx<200) return _c.call(doc,206,216,216); } return _c.apply(doc,arguments); };
}

// ── outils de dessin ──
function bkdRnd(s){ return function(){ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function bkdBlob(doc,x,y,rx,ry,a,st){   // ellipse tournée
  var k=.5523, c=Math.cos(a), s=Math.sin(a), P=[[rx,0],[rx,ry*k,rx*k,ry,0,ry],[-rx*k,ry,-rx,ry*k,-rx,0],[-rx,-ry*k,-rx*k,-ry,0,-ry],[rx*k,-ry,rx,-ry*k,rx,0]], cx=rx, cy=0, L=[];
  function r(u,v){ return [u*c-v*s,u*s+v*c]; }
  for(var i=1;i<5;i++){ var q=P[i], o=[]; for(var j=0;j<6;j+=2){ var t=r(q[j]-cx,q[j+1]-cy); o.push(t[0],t[1]); } L.push(o); cx=q[4]; cy=q[5]; }
  var z=r(rx,0); doc.lines(L,x+z[0],y+z[1],[1,1],st||'F',true);
}
function bkdPoly(doc,P,st){ var L=[]; for(var i=1;i<P.length;i++) L.push([P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]]); doc.lines(L,P[0][0],P[0][1],[1,1],st||'F',true); }
function bkdClip(doc,fn,draw){ doc.saveGraphicsState(); fn(); doc.clip(); doc.discardPath(); draw(); doc.restoreGraphicsState(); }
function bkdDisc(doc,src,cx,cy,r){ var ok=false; try{ var p=doc.getImageProperties(src), s=Math.max(2*r/p.width,2*r/p.height), w=p.width*s, h=p.height*s; bkdClip(doc,function(){ doc.circle(cx,cy,r,null); },function(){ doc.addImage(src,p.fileType,cx-w/2,cy-h/2,w,h,undefined,'FAST'); }); ok=true; }catch(e){} return ok; }
function bkdStars(doc,x,y,w,h,n,c,seed){ var R=bkdRnd(seed||7), i, a; doc.setFillColor.apply(doc,c);
  for(i=0;i<n;i++) doc.circle(x+R()*w,y+R()*h,.5+R()*1.3,'F');
  for(i=0;i<n/14;i++){ var X=x+R()*w, Y=y+R()*h, r=3+R()*5, P=[]; for(a=0;a<8;a++){ var q=a%2?r*.22:r; P.push([X+Math.sin(a*Math.PI/4)*q,Y-Math.cos(a*Math.PI/4)*q]); } bkdPoly(doc,P); } }
function bkdMoon(doc,x,y,r,c,d){ doc.setFillColor.apply(doc,c); doc.circle(x,y,r,'F'); var R=bkdRnd(41); doc.setFillColor.apply(doc,d); for(var i=0;i<15;i++){ var a=R()*6.283, q=Math.sqrt(R())*r*.84, z=r*(.03+R()*.1); if(q+z<r*.97) bkdBlob(doc,x+Math.cos(a)*q,y+Math.sin(a)*q,z,z*.82,a); } }
function bkdPlanet(doc,x,y,r,c,ring){ doc.setDrawColor.apply(doc,ring); doc.setLineWidth(r*.13); bkdBlob(doc,x,y,r*1.75,r*.42,-.38,'S'); doc.setFillColor.apply(doc,c); bkdClip(doc,function(){ doc.rect(x-r*3,y-r*3,r*6,r*3,null); },function(){ doc.circle(x,y,r,'F'); }); doc.circle(x,y,r*.999,'F');
  bkdClip(doc,function(){ bkdPolyPath(doc,[[x-r*2.2,y+r*.88],[x+r*2.2,y-r*.88],[x+r*2.2,y+r*2],[x-r*2.2,y+r*2]]); },function(){ doc.setDrawColor.apply(doc,ring); doc.setLineWidth(r*.13); bkdBlob(doc,x,y,r*1.75,r*.42,-.38,'S'); }); }
function bkdPolyPath(doc,P){ var L=[]; for(var i=1;i<P.length;i++) L.push([P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]]); doc.lines(L,P[0][0],P[0][1],[1,1],null,true); }
function bkdCroissant(doc,cx,cy,s,a,c1,c2){   // sept anneaux posés sur un arc
  var N=9, i; for(i=0;i<N;i++){ var j=i<(N>>1)?i:N-1-(i-(N>>1)), t=(j-(N-1)/2)/((N-1)/2), an=t*1.12, x=Math.sin(an)*s*1.02, y=(1-Math.cos(an))*s*.92, ry=s*(.44-.3*Math.pow(Math.abs(t),1.5)), rx=s*.215, X=cx+x*Math.cos(a)-y*Math.sin(a), Y=cy+x*Math.sin(a)+y*Math.cos(a);
    doc.setFillColor.apply(doc,c1); doc.setDrawColor.apply(doc,c2); doc.setLineWidth(Math.max(1,s*.022)); bkdBlob(doc,X,Y,rx,ry,a+an,'FD');
    if(ry>s*.15){ doc.setFillColor.apply(doc,bksMix(c1,[255,255,255],.24)); bkdBlob(doc,X-Math.cos(a+an)*rx*.3,Y-Math.sin(a+an)*rx*.3-ry*.06,rx*.2,ry*.6,a+an); } } }
function bkdLoaf(doc,cx,cy,r,base,lo,hi){   // tourte farinée : plaques de croûte irrégulières
  doc.setFillColor.apply(doc,base); doc.circle(cx,cy,r,'F'); var n=13, R=bkdRnd(1234), G=[], i, j; for(i=0;i<=n;i++){ G.push([]); for(j=0;j<=n;j++){ var u=(i/n*2-1)*1.12, v=(j/n*2-1)*1.12; G[i].push([u+(R()-.5)*.13,v+(R()-.5)*.13]); } }
  function bulge(p){ var d=Math.sqrt(p[0]*p[0]+p[1]*p[1]), f=d>1.35?.8:1-.16*d*d; return [cx+p[0]*f*r*1.1,cy+p[1]*f*r*1.1,d]; }
  bkdClip(doc,function(){ doc.circle(cx,cy,r*.975,null); },function(){
    for(i=0;i<n;i++) for(j=0;j<n;j++){ if(R()<.04) continue; var q=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]], m=[0,0]; q.forEach(function(p){ m[0]+=p[0]/4; m[1]+=p[1]/4; }); var d=Math.sqrt(m[0]*m[0]+m[1]*m[1]); if(d>1.12) continue;
      var sh=.72+R()*.14, P=[]; q.forEach(function(p,z){ var nx=q[(z+1)%4], a=[m[0]+(p[0]-m[0])*sh,m[1]+(p[1]-m[1])*sh], b=[(p[0]+nx[0])/2,(p[1]+nx[1])/2]; P.push(bulge(a)); var k=sh*(.9+R()*.24); P.push(bulge([m[0]+(b[0]-m[0])*k,m[1]+(b[1]-m[1])*k])); });
      var t=Math.max(0,Math.min(1,(1-d*.72)*(.62+R()*.38)+(-m[0]-m[1])*.12)); doc.setFillColor.apply(doc,bksMix(lo,hi,t)); bkdPoly(doc,P); } }); }
function bkdRosace(doc,cx,cy,r1,r2,c1,c2,n,dec){ var N=n||20, i, rm=(r1+r2)/2, l=(r2-r1)/2; for(i=0;i<N;i++){ var a=(i+(dec||0))/N*6.2832, x=cx+Math.cos(a)*rm, y=cy+Math.sin(a)*rm, w=rm*Math.PI/N*1.12; doc.setFillColor.apply(doc,c1); doc.setDrawColor.apply(doc,c2); doc.setLineWidth(r2*.011); bkdBlob(doc,x,y,l,w,a,'FD'); [.72,.45].forEach(function(k){ bkdBlob(doc,x+Math.cos(a)*l*.06,y+Math.sin(a)*l*.06,l*k,w*k,a,'S'); }); } }
function bkdEar(doc,x0,y0,x1,y1,bend,c,sz){   // épi couché le long d'une courbe
  var mx=(x0+x1)/2-(y1-y0)*bend, my=(y0+y1)/2+(x1-x0)*bend; function at(t){ var u=1-t; return [u*u*x0+2*u*t*mx+t*t*x1,u*u*y0+2*u*t*my+t*t*y1]; }
  doc.setDrawColor.apply(doc,c); doc.setFillColor.apply(doc,c); doc.setLineWidth(sz*.11); var p=at(0), i; for(i=1;i<=24;i++){ var q=at(i/24); doc.line(p[0],p[1],q[0],q[1]); p=q; }
  var N=13; for(i=0;i<N;i++){ var t=.3+.68*i/(N-1), a=at(t), b=at(Math.min(1,t+.02)), an=Math.atan2(b[1]-a[1],b[0]-a[0]); if(t>=.97) an=Math.atan2(at(1)[1]-at(.96)[1],at(1)[0]-at(.96)[0]); [1,-1].forEach(function(z){ var g=an+z*.52, l=sz*(1-.28*i/N); bkdBlob(doc,a[0]+Math.cos(g)*l*.62,a[1]+Math.sin(g)*l*.62,l*.6,l*.21,g); doc.setLineWidth(sz*.035); doc.line(a[0]+Math.cos(g)*l,a[1]+Math.sin(g)*l,a[0]+Math.cos(an+z*.3)*l*2.1,a[1]+Math.sin(an+z*.3)*l*2.1); }); } }
function bkdFeuille(doc,x,y,w,h,A,B,D){ var i, cx=x+w*.02, cy=y+h*1.04, M=Math.sqrt(w*w+h*h)*1.06; for(i=0;i<27;i++){ var r=M*(1-i/27); doc.setFillColor.apply(doc,i%2?A:bksMix(B,D,(i%6)/9)); bkdBlob(doc,cx+i*3.2,cy-i*2,r,r*(.93+.05*Math.sin(i*1.7)),-.12); } }
function bkdWeave(doc,x,y,w,h,A,B){ doc.setFillColor.apply(doc,A); doc.rect(x,y,w,h,'F'); doc.setFillColor.apply(doc,B); var s=22, i, j; for(i=0;i*s<w;i++) for(j=0;j*s<h;j++) if((i+j)%2) for(var q=0;q<3;q++) doc.rect(x+i*s+1,y+j*s+3+q*6.4,s-2,3.2,'F'); else for(q=0;q<3;q++) doc.rect(x+i*s+3+q*6.4,y+j*s+1,3.2,s-2,'F'); }
(function(){
  var _m=bksMotif; bksMotif=function(doc,k,x,y,w,h,bg,t){
    if(k==='epis'){ var ce=bksMix(bg,t>0?[255,255,255]:[0,0,0],Math.abs(t)*1.5), n=Math.max(3,Math.round(w/(h>200?96:58))), i, z=h>200?Math.min(30,h*.075):h*.34; doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath(); for(i=0;i<n;i++){ var ex=x+(i+.5)*w/n, tp=y+h*(h>200?[.1,.26,.16,.34][i%4]:.02); bkdEar(doc,ex-(i%2?10:-10),y+h*1.12,ex+(i%2?14:-14),tp,i%2?.05:-.05,ce,z); } doc.restoreGraphicsState(); return; }
    if('croissant lune etoiles croute feuillete rosace tissage galettes lignes'.split(' ').indexOf(k)<0) return _m.apply(this,arguments);
    var to=t>0?[255,255,255]:[0,0,0], c=bksMix(bg,to,Math.abs(t)), d=bksMix(bg,to,Math.abs(t)*2), i;
    doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath();
    if(k==='croissant') for(i=0;i<7;i++) bkdCroissant(doc,x+w*[.14,.52,.9,.3,.73,.08,.97][i],y+h*[.2,.12,.26,.62,.6,.98,.92][i],Math.min(w,h)*.2,[-.4,.3,-.2,.5,-.6,.1,.2][i],c,d);
    else if(k==='lune'){ bkdStars(doc,x,y,w,h,110,d,5); bkdMoon(doc,x+w*.8,y+h*.42,Math.min(w,h)*.3,c,d); }
    else if(k==='etoiles'){ bkdStars(doc,x,y,w,h,150,[255,255,255],11); bkdPlanet(doc,x+w*.16,y+h*.3,Math.min(w,h)*.09,d,c); bkdMoon(doc,x+w*.86,y+h*1.02,Math.min(w,h)*.36,d,c); }
    else if(k==='croute') bkdLoaf(doc,x+w*.82,y+h*.5,Math.min(w,h)*.62,c,bg,d);
    else if(k==='feuillete') bkdFeuille(doc,x,y,w,h,c,bg,d);
    else if(k==='rosace') { bkdRosace(doc,x+w/2,y+h/2,Math.min(w,h)*.78,Math.min(w,h)*1.06,c,d,30,.5); bkdRosace(doc,x+w/2,y+h/2,Math.min(w,h)*.5,Math.min(w,h)*.8,c,d,24); }
    else if(k==='tissage') bkdWeave(doc,x,y,w,h,bg,c);
    else if(k==='galettes'){ doc.setDrawColor.apply(doc,d); [[.16,.78,.3],[.5,1.02,.42],[.88,.7,.34]].forEach(function(g){ var r=h*g[2]; doc.setFillColor.apply(doc,c); doc.setLineWidth(2); doc.circle(x+w*g[0],y+h*g[1],r,'FD'); doc.setLineWidth(1); for(var a=0;a<16;a++){ var q=a/16*6.283; doc.lines([[Math.cos(q+.5)*r*.4,Math.sin(q+.5)*r*.4,Math.cos(q+.35)*r*.7,Math.sin(q+.35)*r*.7,Math.cos(q)*r*.9,Math.sin(q)*r*.9]],x+w*g[0],y+h*g[1],[1,1],'S'); } }); }
    else { doc.setFillColor.apply(doc,c); for(i=0;i*22<h;i+=2) doc.rect(x,y+i*22,w,22,'F'); doc.setDrawColor.apply(doc,d); doc.setLineWidth(.6); for(i=1;i<7;i++) doc.line(x+w*i/7,y,x+w*i/7,y+h); }
    doc.restoreGraphicsState();
  };
})();

// ══ COUVERTURES ════════════════════════════════════════════════════════
var BKD_CV={
  ble:function(K){ var d=K.doc, P=K.P, BX=533; K.fill(K.C); d.rect(BX,0,K.PW-BX,K.PH,'F'); if(!K.img(0,0,BX,500)){ var bg=bksMix(P.beige,[255,255,255],.45); K.fill(bg); d.rect(0,0,BX,500,'F'); bkdCroissant(d,BX*.37,150,205,-.3,[212,136,58],[122,66,22]); bkdCroissant(d,BX*.68,330,150,.28,[226,158,82],[140,82,30]); }
    var v=(K.I.tag||'Recettes').toUpperCase(); bkTF(d,K.F,'bold',v); d.setFontSize(30); K.col(bksDark(K.C)?K.W:P.ink); var w=d.getTextWidth(v)+v.length*2.4; d.text(v,BX+42,K.PH/2+w/2,{angle:90,charSpace:2.4});
    var y=K.title(42,578,BX-84,46,P.ink,'left'); K.subt(42,y+4,BX-84,15,P.ink,'left'); K.low(42,K.PH-62,P.ink,[110,110,110],'left'); },
  nuit:function(K){ var d=K.doc, g=K.S.page&&bksDark(K.C)?K.P.ink:K.on; K.fill(K.C); d.rect(0,0,K.PW,K.PH,'F'); bkdStars(d,0,0,K.PW,K.PH*.62,130,bksMix(K.C,g,.6),5); if(K.has){ K.img(90,96,415,340); d.setDrawColor.apply(d,g); d.setLineWidth(.9); d.rect(82,88,431,356,'S'); } else bkdMoon(d,398,250,168,K.S.page?bksMix(g,[255,246,220],.55):bksMix(K.C,K.W,.82),K.S.page?bksMix(g,[255,240,205],.12):bksMix(K.C,K.W,.66));
    if(K.I.tag) K.tag(K.cx,58,g); var y=K.title(K.cx,540,470,38,g,'center'); K.rule(K.cx-120,y-14,240,g,.9); K.subt(K.cx,y+18,420,16,bksMix(g,[255,255,255],.5),'center'); K.low(K.cx,K.PH-66,g,bksMix(K.C,[255,255,255],.72),'center'); },
  odyssee:function(K){ var d=K.doc, i, j, r=K.P.acc; K.fill(K.C); d.rect(0,0,K.PW,K.PH,'F'); bkdStars(d,0,34,K.PW,340,150,K.W,11); bkdStars(d,0,520,K.PW,130,34,K.W,23); for(i=0;i<24;i++) for(j=0;j<2;j++){ K.fill((i+j)%2?K.W:r); d.rect(i*K.PW/24,j*17,K.PW/24+.5,17,'F'); }
    bkdMoon(d,K.cx,1020,400,[206,206,210],[190,190,196]); if(K.has){ K.fill(K.W); d.circle(K.cx,222,140,'F'); bkdDisc(d,K.CV.img,K.cx,222,134); } else { bkdPlanet(d,162,196,58,[222,150,62],[244,214,160]); bkdPlanet(d,470,300,24,r,[236,236,240]); K.fill([92,152,166]); d.circle(410,132,17,'F'); }
    if(K.I.tag) K.tag(K.cx,398,[244,200,96]); var y=K.title(K.cx,448,500,44,K.W,'center'); K.subt(K.cx,y,440,16,[226,226,232],'center'); K.low(K.cx,K.PH-70,[24,24,30],[70,70,78],'center'); },
  croute:function(K){ var d=K.doc, g=[190,172,92]; K.fill(K.C); d.rect(0,0,K.PW,K.PH,'F'); if(!K.img(0,0,K.PW,505)) bkdClip(d,function(){ d.rect(0,0,K.PW,K.PH,null); },function(){ bkdLoaf(d,390,196,322,[44,38,32],[88,76,62],[240,236,226]); });
    if(K.I.tag) K.tag(42,566,g,'left'); var y=K.title(42,640,500,66,K.W,'left',.94); K.rule(42,y-34,500,g,1); K.subt(42,y-10,500,16,bksMix(g,K.W,.35),'left'); K.low(42,K.PH-52,K.W,[176,176,176],'left'); },
  feuillete:function(K){ var d=K.doc, h=540; if(!K.img(0,0,K.PW,h)) bkdClip(d,function(){ d.rect(0,0,K.PW,h,null); },function(){ K.fill([236,176,104]); d.rect(0,0,K.PW,h,'F'); bkdFeuille(d,0,0,K.PW,h,[250,214,158],[206,122,50],[142,66,24]); });
    K.fill(K.C); d.rect(0,h,K.PW,K.PH-h,'F'); if(K.I.tag) K.tag(48,h+44,[246,206,168],'left'); var y=K.title(48,h+(K.I.tag?92:80),500,40,K.on,'left'); K.subt(48,y,500,15,bksMix(K.C,K.W,.78),'left'); K.low(48,K.PH-54,K.on,bksMix(K.C,K.W,.7),'left'); },
  rosace:function(K){ var d=K.doc, c=[206,128,74]; K.fill(K.C); d.rect(0,0,K.PW,K.PH,'F'); bkdClip(d,function(){ d.rect(0,0,K.PW,520,null); },function(){ [[262,345,34,.42],[172,284,24,.2],[96,192,18,0],[34,112,12,-.18]].forEach(function(r,i){ if(K.has&&i>1) return; bkdRosace(d,K.cx,170,r[0],r[1],bksMix(c,r[3]>0?K.C:K.W,Math.abs(r[3])*1.5),[96,50,24],r[2],i%2/2); }); if(!K.has){ K.fill(bksMix(c,K.W,.4)); d.circle(K.cx,170,38,'F'); } }); if(K.has) bkdDisc(d,K.CV.img,K.cx,170,190); K.fill(K.C); d.rect(0,520,K.PW,30,'F');
    if(K.I.tag) K.tag(K.cx,556,c); K.rule(K.cx-170,570,340,c,.9); var y=K.title(K.cx,620,480,38,K.on,'center'); K.subt(K.cx,y-2,430,15,bksMix(K.C,K.W,.76),'center'); K.rule(K.cx-170,K.PH-104,340,c,.9); K.low(K.cx,K.PH-78,K.on,bksMix(K.C,K.W,.66),'center'); },
  gouter:function(K){ var d=K.doc, h=530, a=K.C; if(!K.img(0,0,K.PW,h)){ bkdWeave(d,0,0,K.PW,h,[196,186,172],[214,206,194]); var R=[[178,210,96],[398,190,82],[300,388,104]]; R.forEach(function(q,i){ K.fill([168,154,136]); d.circle(q[0]+7,q[1]+9,q[2],'F'); K.fill([222,164,96]); d.circle(q[0],q[1],q[2],'F'); K.fill([240,196,134]); d.circle(q[0],q[1],q[2]*.82,'F'); for(var j=0;j<19;j++){ var g=j?j<7?6:12:1, z=j?q[2]*(j<7?.31:.61):0, t=j/g*6.283+(j<7?0:.26), X=q[0]+Math.cos(t)*z, Y=q[1]+Math.sin(t)*z, r=q[2]*.17; K.fill(a); d.circle(X,Y,r,'F'); K.fill(bksMix(a,K.W,.22)); for(var e=0;e<7;e++){ var u=e/6*6.283, v=e===6?0:r*.58; d.circle(X+Math.cos(u)*v,Y+Math.sin(u)*v,r*.23,'F'); } } }); }
    K.fill(K.W); d.rect(0,h,K.PW,K.PH-h,'F'); K.rule(K.cx-190,h+46,380,K.P.sep,.9); var y=K.title(K.cx,h+92,400,36,a,'center'); K.subt(K.cx,y-6,380,15,K.P.ink,'center'); K.rule(K.cx-190,y+(K.sub?14:-14),380,K.P.sep,.9); if(K.I.tag) K.tag(K.cx,h+30,K.P.ink); K.low(K.cx,K.PH-56,K.P.ink,[110,110,110],'center'); },
  stage:function(K){ var d=K.doc, x=92, w=411, y=K.title(K.cx,104,470,32,K.C,'center'); y=K.subt(K.cx,y-4,430,15,K.P.ink,'center')+12; var h=Math.min(430,K.PH-150-y), s=h/2, u=w/2; if(!K.img(x,y,w,h)){ [[0,0,K.C,'epis'],[1,0,[238,196,132],'croissant'],[0,1,K.P.bleu,'diag'],[1,1,[52,46,42],'croute']].forEach(function(t){ var X=x+t[0]*u, Y=y+t[1]*s; K.fill(t[2]); d.rect(X,Y,u,s,'F'); if(t[3]==='croissant') bkdCroissant(d,X+u/2,Y+s*.4,u*.36,-.25,[214,140,62],[126,70,24]); else if(t[3]==='croute') bkdLoaf(d,X+u/2,Y+s/2,u*.4,[92,78,62],[128,110,88],[244,240,230]); else bksMotif(d,t[3],X,Y,u,s,t[2],.24); }); }
    if(K.I.tag) K.tag(K.cx,62,K.P.bleu); K.low(x,K.PH-84,K.P.ink,[90,90,90],'left'); },
  livret:function(K){ var d=K.doc; if(K.I.tag) K.tag(K.cx,92,K.P.ink); var y0=150, y=K.title(K.cx,y0,430,36,K.P.ink,'center'); K.under(y0); y=K.subt(K.cx,y+4,400,16,K.P.ink,'center'); var h=Math.min(410,K.PH-y-30), Y=K.PH-h; K.fill(K.C); d.rect(0,Y,K.PW,h,'F'); if(!K.img(60,Y+44,K.PW-120,h-130)) bksMotif(d,'galettes',0,Y,K.PW,h-70,K.C,.22); K.low(K.cx,K.PH-44,K.on,bksMix(K.C,K.W,.8),'center'); },
  gerbe:function(K){ var d=K.doc, c=K.P.ink, two=!K.has&&K.S.title.length<=26; [[-.44,c,34,0],[-.4,bksMix(c,K.W,.35),24,34]].slice(0,two?2:1).forEach(function(e){ bkdEar(d,K.cx-10,640-e[3]*.4,172+e[3],104+e[3]*2.6,e[0],e[1],e[2]); bkdEar(d,K.cx+10,640-e[3]*.4,K.PW-172-e[3],104+e[3]*2.6,-e[0],e[1],e[2]); }); if(K.has) bkdDisc(d,K.CV.img,K.cx,232,102); var y=K.has?400:K.I.tag?330:312; if(K.I.tag) K.tag(K.cx,y-42,K.P.bleu); y=K.title(K.cx,y,two?205:285,34,K.C,'center'); K.subt(K.cx,y,230,15,c,'center'); var ff=K.I.foot.replace(/\s+·\s+/g,'   ')||'Recettes'; bkdRibbon(d,K.cx,664,250,38,K.C,1.4); bkTF(d,K.F,'bold',ff); d.setFontSize(14); K.col(c); d.text(d.splitTextToSize(ff,230)[0],K.cx,688,{align:'center'}); K.low(K.cx,K.PH-52,c,[100,100,100],'center',true); },
  cahier:function(K){ var d=K.doc, x=40, w=515, y=60, i; K.fill(K.C); d.rect(x,y,w,250,'F'); if(K.I.tag) K.tag(x+24,y+40,[236,236,236],'left'); var e=K.title(x+24,y+(K.I.tag?98:86),w-48,58,K.on,'left',.96); K.subt(x+24,Math.min(e-8,y+228),w-48,15,bksMix(K.C,K.W,.8),'left'); y=310; if(K.img(x,y,w,330)){ y+=330; } var c=[K.P.bleu,[20,130,70],K.P.acc]; for(i=0;y<K.PH-120;i++,y+=22){ if(i%2===0){ K.fill(K.P.alt); d.rect(x,y,w,22,'F'); } d.setDrawColor.apply(d,K.P.sep); d.setLineWidth(.5); d.rect(x,y,w,22,'S'); for(var j=0;j<6;j++) d.line(x+155+j*60,y,x+155+j*60,y+22); K.fill(c[i%3]); d.rect(x,y,5,22,'F'); } K.low(x,K.PH-76,K.P.ink,[90,90,90],'left'); }
};
function bkdRibbon(d,cx,y,w,h,c,lw){ d.setDrawColor.apply(d,c); d.setLineWidth(lw||1); d.setFillColor(255,255,255); var t=h*.9, k=h*.24; [1,-1].forEach(function(s){ var x=cx+s*w/2; bkdPoly(d,[[x-s*k,y+k],[x+s*t,y+k],[x+s*(t-k*1.4),y+k+h/2],[x+s*t,y+k+h],[x-s*k,y+k+h]],'FD'); d.setFillColor.apply(d,c); bkdPoly(d,[[x-s*k,y+h],[x,y+h],[x-s*k,y+h+k]],'F'); d.setFillColor(255,255,255); }); d.rect(cx-w/2,y,w,h,'FD'); }
(function(){
  var _c=bksCover; bksCover=function(doc,F,b,foot){
    var S=BK_ST, fn=BKD_CV[S.cover]; if(!fn) return _c.apply(this,arguments); bksPaper(doc);
    var P=S.pal, CV=bkCov(b), T=S.up?S.title.toUpperCase():S.title, base=S.page||(/^(ble)$/.test(S.cover)?P.beige:/^(gouter|stage|livret|gerbe)$/.test(S.cover)?P.acc:P.ink), C=bkHex(CV.color)||base, W=[255,255,255], last=null;
    var K={doc:doc,F:F,S:S,P:P,C:C,CV:CV,W:W,PW:595.28,PH:841.89,cx:297.64,I:bksCoverInfo(b),sub:(b.sub||'').trim(),has:false,on:bksDark(C)?W:[30,30,30]};
    try{ K.has=!!(CV.img&&doc.getImageProperties(CV.img)); }catch(e){}
    K.fill=function(c){ doc.setFillColor.apply(doc,c); }; K.col=function(c){ doc.setTextColor.apply(doc,c); };
    K.rule=function(x,y,w,c,lw){ doc.setDrawColor.apply(doc,c); doc.setLineWidth(lw||1); doc.line(x,y,x+w,y); };
    K.img=function(x,y,w,h){ return K.has&&bksImg(doc,CV.img,x,y,w,h); };
    K.tag=function(x,y,c,al){ doc.setFont(F,'medium'); doc.setFontSize(11); K.col(c); doc.text(K.I.tag,x,y,{align:al||'center'}); };
    K.title=function(x,y,w,fs,c,al,lh){ bkTF(doc,F,'bold',T); var L, y0=y; for(;;fs-=2){ doc.setFontSize(fs); L=doc.splitTextToSize(T,w); if(fs<=18||(L.length<=3&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w; }))) break; } L=L.slice(0,4); K.col(c); L.forEach(function(t){ doc.text(t,x,y,{align:al}); y+=fs*(lh||1.12); }); last={L:L,x:x,fs:fs,lh:lh||1.12,c:c}; bksHit(doc,'bt',al==='center'?x-w/2:x,y0-fs*.85,w,y-y0+4,b.title); return y; };
    K.under=function(y){ L=last; doc.setDrawColor.apply(doc,L.c); doc.setLineWidth(1.6); bkTF(doc,F,'bold',T); doc.setFontSize(L.fs); L.L.forEach(function(t,i){ var w=doc.getTextWidth(t), Y=y+i*L.fs*L.lh+6; doc.line(L.x-w/2,Y,L.x+w/2,Y); }); }; var L;
    K.subt=function(x,y,w,fs,c,al){ if(!K.sub) return y; doc.setFont(F,'normal'); doc.setFontSize(fs); K.col(c); var y0=y; doc.splitTextToSize(K.sub,w).slice(0,3).forEach(function(t){ doc.text(t,x,y,{align:al}); y+=fs*1.4; }); bksHit(doc,'bs',al==='center'?x-w/2:x,y0-fs,w,y-y0+2,b.sub); return y; };
    K.low=function(x,y,c,c2,al,only){ if(K.I.foot&&!only){ doc.setFont(F,'bold'); doc.setFontSize(12); K.col(c); doc.text(K.I.foot.replace(/\s+·\s+/g,'   '),x,y,{align:al}); } doc.setFont(F,'normal'); doc.setFontSize(9); K.col(c2); doc.text(foot,x,y+18,{align:al}); };
    fn(K); if(CV.logo&&S.cover!=='stage') try{ var z=bkImgSize(CV.logo,84,50); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',595.28-z.w-(S.cover==='ble'?92:40),841.89-z.h-34,z.w,z.h,undefined,'FAST'); }catch(e){}
  };
})();

// ══ DÉCOR DES PAGES ════════════════════════════════════════════════════
function bkdChrome(doc,F,L,R,label,num){
  var S=BK_ST, P=S.pal, PW=595.28, PH=841.89, G=[110,110,110], FT=S.foot||'simple'; function col(c){ doc.setTextColor.apply(doc,c); } function name(x,y,al,w){ doc.setFont(F,'normal'); doc.setFontSize(8); doc.text(doc.splitTextToSize(S.title,w||220)[0]||'',x,y,{align:al||'left'}); }
  bksPaper(doc); if(S.page){ doc.setFillColor.apply(doc,S.page); doc.rect(0,0,PW,PH,'F'); }
  if(FT==='bande'){
    doc.setFillColor.apply(doc,P.beige); doc.rect(533,0,PW-533,PH,'F'); if(label){ var v=label.toUpperCase(), fs=27; bkTF(doc,F,'bold',v); for(;fs>12;fs--){ doc.setFontSize(fs); if(doc.getTextWidth(v)+v.length*2.2<520) break; } var w=doc.getTextWidth(v)+v.length*2.2; col(P.ink); doc.text(v,564+fs*.36,PH/2+w/2,{angle:90,charSpace:2.2}); }
    if(num){ doc.setFont(F,'bold'); doc.setFontSize(11); col(P.ink); doc.text(String(num),564,PH-30,{align:'center'}); } bksLogo(doc,L,PH-27); return;
  }
  if(FT==='bandeau'){ var bc=S.print==='l'?[255,255,255]:P.ink; doc.setFillColor.apply(doc,bc); doc.rect(0,0,PW,30,'F'); if(S.print!=='l') bksMotif(doc,S.motif||'cercles',0,0,PW,30,bc,.13); doc.setFillColor.apply(doc,P.acc); doc.rect(0,30,PW,2.5,'F'); if(label){ doc.setFont(F,'medium'); doc.setFontSize(8); col(P.acc); doc.text(label,R-26,PH-25,{align:'right'}); } bksLogo(doc,L,PH-27); col(G); name(L,PH-25); if(num){ doc.setFont(F,'bold'); doc.setFontSize(10); col(P.ink); doc.text(String(num),R,PH-25,{align:'right'}); } return; }
  if(FT==='etoiles'){ var y=PH-44; if(S.print==='l'){ doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(.6); doc.line(L,y,R,y); } else { doc.setFillColor.apply(doc,P.ink); doc.rect(0,y,PW,44,'F'); bkdClip(doc,function(){ doc.rect(0,y,PW,44,null); },function(){ bkdStars(doc,0,y,PW,44,58,[255,255,255],19); bkdMoon(doc,120,PH+30,52,[196,196,202],[164,164,170]); bkdPlanet(doc,300,y+21,9,[222,150,62],[244,214,160]); }); }
    col(S.print==='l'?P.ink:[255,255,255]);
    name(S.print==='l'?L:190,y+26,'left',100); if(num){ doc.setFillColor.apply(doc,P.acc); doc.circle(R-12,y+22,14,'F'); doc.setFont(F,'bold'); doc.setFontSize(10); col([255,255,255]); doc.text(String(num),R-12,y+25.6,{align:'center'}); } if(label){ doc.setFont(F,'medium'); doc.setFontSize(8); col(S.print==='l'?P.ink:[255,255,255]); doc.text(label,R-36,y+26,{align:'right'}); } return; }
  if(FT==='ruban'){ col(G); name((L+R)/2,24,'center',300); if(num){ bkdRibbon(doc,(L+R)/2,PH-40,54,17,P.ink,.9); doc.setFont(F,'bold'); doc.setFontSize(9); col(P.ink); doc.text(String(num),(L+R)/2,PH-28,{align:'center'}); } bksLogo(doc,L,PH-27); return; }
  if(FT==='cahier'){ col(P.ink); name(L,24,'left',300); if(label){ doc.setFont(F,'normal'); doc.setFontSize(8); doc.text(label.charAt(0)+label.slice(1).toLowerCase(),R,24,{align:'right'}); } doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(1.2); doc.line(L,30,R,30); if(num){ doc.setFont(F,'bold'); doc.setFontSize(9); doc.text(String(num),R,PH-26,{align:'right'}); } bksLogo(doc,L,PH-27); return; }
  if(FT==='haut'){ var c=S.al==='c', x=c?(L+R)/2:L; if(num){ doc.setFont(F,'bold'); doc.setFontSize(9); col(P.ink); doc.text(String(num),x,20,{align:c?'center':'left'}); } if(label){ doc.setFont(F,'medium'); doc.setFontSize(7.5); col(P.acc); doc.text(label,c?x:x+22,c?31:20,{align:c?'center':'left'}); } col(G); name(c?x:R,PH-24,c?'center':'right'); bksLogo(doc,L,PH-27); return; }
  doc.setDrawColor.apply(doc,P.sep); doc.setLineWidth(.6); doc.line(L,PH-42,R,PH-42); var lw=bksLogo(doc,L,PH-27); col(G); name(L+lw,PH-25); if(num){ doc.setFont(F,'bold'); doc.setFontSize(9); col(P.ink); doc.text(String(num),R,PH-25,{align:'right'}); }
  if(label){ doc.setFont(F,'medium'); doc.setFontSize(8); col(P.acc); doc.text(label,R-26,PH-25,{align:'right'}); }
}

// ══ FICHES ═════════════════════════════════════════════════════════════
function bkdInfo(f,np){ var b=f.bp, C=[['Poids',fQtyNice(f.weight)]]; if(b&&b.th!=null) C.push(['Hydratation',bpF(b.th)]); if(f.pcs) C.push(['Pièces',String(f.pcs)]); if(f.time) C.push(['Durée',fDur(f.time)]); if(f.todo) C.push(['À réaliser',(f.todo.txt?f.todo.txt+' = ':'')+bksQty(f.todo.own,f.dec)]); if(!np) C.push(['Coût TTC',fEur(f.cost)]); return C; }
// « Pointage : 1 h » → [étape, texte] ; null si le procédé n'est pas écrit ainsi
function bkdSteps(pr){
  if(pr.html&&/<(img|table|ul|ol|span|font|u|s|mark)\b/i.test(pr.html)) return null; var L=String(pr.text||'').split(/\n+/).map(function(s){ return s.trim(); }).filter(Boolean), o=[], n=0;
  L.forEach(function(s){ var m=/^[-•–]?\s*([^:.,;]{2,30}?)\s*:\s*(.*)$/.exec(s); if(m&&!/^\d/.test(m[1])){ o.push([m[1],m[2]?[m[2]]:[]]); n++; } else if(o.length) o[o.length-1][1].push(s); else o.push(['',[s]]); });
  return n>=2&&n>=L.length*.34?o:null;
}
// taille du texte : la plus grande qui tient sur une page (mesurée à blanc avant de dessiner)
function bkdZoom(doc,F,f){
  var S=BK_ST; if(BKD_SIZE==='n') return [1,1];
  var CO=f.cols||[], T=S.tbl, np=!!window.FICHE_NOPRICE||CO.length>1, kw=T==='liste'?150:(!CO.length||!f.noBase?70:0)+(CO.length>1?Math.min(80,240/CO.length)*CO.length:CO.length*68)+(np?0:122), W=S.foot==='bande'?447:507, top=Math.min(1.36,W/(kw+150)), pg=1;
  var keep={getTextWidth:1,splitTextToSize:1,setFont:1,setFontSize:1,getFontSize:1,getFont:1,getFontList:1,getImageProperties:1,addFileToVFS:1,addFont:1,getStringUnitWidth:1,getLineHeight:1,getLineHeightFactor:1}, X;
  X=new Proxy(doc,{get:function(t,k){ var v=t[k]; if(k==='addPage') return function(){ pg++; return X; }; if(k==='getNumberOfPages') return function(){ return pg; }; if(typeof v!=='function') return v; if(keep[k]) return function(){ var z=v.apply(t,arguments); return z===t?X:z; }; return function(){ return X; }; },set:function(t,k,v){ t[k]=v; return true; }});
  function fits(z){ pg=1; try{ bkdFiche(X,F,f,true,z,true); }catch(e){ return false; } return pg===1; }
  var A=[1.36,1.27,1.18,1.09,1].filter(function(z){ return z<=top+.02; }), a=A[0]||1, C=[1.42,1.28,1.14,1], i; for(i=0;i<C.length;i++) if(fits([a,C[i]])) return [a,C[i]]; for(i=1;i<A.length;i++) if(fits([A[i],1])) return [A[i],1]; return [1,1];
}
var BKD_SIZE='';
function bkdFiche(doc,F,f,first,Z,probe){
  var Z2=Z?Z[1]:1; Z=Z?Z[0]:1; var S=BK_ST, P=S.pal, PW=595.28/Z, PH=841.89/Z, SIDE=S.foot==='bande', L0=SIDE?46:44, R0=SIDE?493:551, L=L0/Z, R=R0/Z, W=R-L, CX=(L+R)/2, C=S.al==='c', NP=!!window.FICHE_NOPRICE, CO=f.cols||[], BASE=!CO.length||!f.noBase, T=S.tbl, BOTTOM=(S.foot==='etoiles'?776:788)/Z, INK=P.ink, G=[120,120,120], HF=P.hf||INK, HT=P.ht||[255,255,255], BL=P.bleu||INK; if(CO.length>1) NP=true;
  if(!first&&!probe) doc.addPage(); var y=0, cat=(f.cat||'').trim();
  function col(c){ doc.setTextColor.apply(doc,c); } function fill(c){ doc.setFillColor.apply(doc,c); } function draw(c,w){ doc.setDrawColor.apply(doc,c); doc.setLineWidth(w); } function ft(st,sz){ doc.setFont(F,st); doc.setFontSize(sz); }
  function hit(t,x,yy,w,h,o){ if(window.BK_HITS&&f.hid) BK_HITS.push(Object.assign({p:doc.getNumberOfPages(),t:t,id:f.hid,x:x*Z,y:yy*Z,w:w*Z,h:h*Z},o||{})); }
  var open=false; function end(){ if(open){ doc.restoreGraphicsState(); open=false; } } function zoom(){ if(Z!==1&&!probe){ doc.saveGraphicsState(); doc.setCurrentTransformationMatrix(new doc.Matrix(Z,0,0,Z,0,841.89*(1-Z))); open=true; } }
  function chrome(){ if(probe) return; bkdChrome(doc,F,L0,R0,SIDE?cat:S.foot==='haut'||S.foot==='cahier'?cat:'',window.FICHE_NONUM?0:doc.getNumberOfPages()); }
  function np(){ end(); doc.addPage(); chrome(); zoom(); y=S.foot==='bandeau'?56:52; } function ensure(h,again){ if(y+h<=BOTTOM) return false; np(); if(again) again(); return true; }
  function rezoom(n){ if(n===Z) return; end(); var k=Z/n; Z=n; PW=595.28/Z; PH=841.89/Z; L=L0/Z; R=R0/Z; W=R-L; CX=(L+R)/2; BOTTOM=(S.foot==='etoiles'?776:788)/Z; y*=k; AX*=k; zoom(); }
  chrome(); zoom(); if(probe) hit=function(){};
  // titre
  var N=S.up?f.name.toUpperCase():f.name, ts=S.ts||25, BIG=f.image&&f.photo==='b', small=f.image&&!BIG, tw=C?W-(small?112:20):(BIG?W-176:W-(small?58:0)), TL; bkTF(doc,F,'bold',N); for(;;ts-=1.5){ doc.setFontSize(ts); TL=doc.splitTextToSize(N,tw); if(TL.length<=2||ts<=15) break; } TL=TL.slice(0,3); y=(S.ttl==='double'?56:47)/Z+25; if(S.foot==='bandeau') y+=S.ttl==='bloc'?8:10; if(ts>30) y+=4;
  var by0=0; if(S.ttl==='bloc'){ var bh=y+(TL.length-1)*ts*1.1+18, bc=P.hf||INK; fill(bc); doc.rect(0,0,PW,bh,'F'); if(S.print==='c'&&!probe) bksMotif(doc,S.motif||'diag',PW*.55,0,PW*.45,bh,bc,.09); fill(P.acc); doc.rect(0,bh,PW,3,'F'); if(small) by0=Math.max(12,(bh-52)/2); }
  var ty=y, tc=S.ttl==='bloc'?HT:T==='grille'&&S.ttl!=='souligne'||T==='liste'?P.acc:INK; if(S.ttl==='double'){ draw(P.sep,.9); doc.line(C?CX-W*.38:L,y-ts-6,C?CX+W*.38:R,y-ts-6); } if(small){ if(by0){ fill([255,255,255]); doc.rect(R-50,by0,52,52,'F'); } bksImg(doc,f.image,R-48,S.ttl==='bloc'?by0+2:Math.max(34/Z,ty-38),48,48); }
  col(tc); TL.forEach(function(t,i){ bkTF(doc,F,'bold',N); doc.setFontSize(ts); doc.text(t,C?CX:L,y,{align:C?'center':'left'}); if(S.ttl==='souligne'){ var w=doc.getTextWidth(t); draw(tc,1.2); doc.line(CX-w/2,y+4.5,CX+w/2,y+4.5); } y+=ts*1.1; }); hit('name',C?CX-tw/2:L,ty-ts*.9,tw,y-ty+4,{v:f.name}); y-=ts*1.1; var RX=!C&&BIG?R-176:R;
  if(S.ttl==='filet'){ y+=14; draw(INK,T==='axe'?1.4:1.2); doc.line(L,y,RX,y); } else if(S.ttl==='bloc') y+=20; else if(S.ttl==='double'){ y+=14; draw(P.sep,.9); doc.line(CX-W*.38,y,CX+W*.38,y); } else y+=6;
  // poids, hydratation, pièces, coût
  if(S.info){ y+=15; var I=bkdInfo(f,NP), ws=[], tot=0, gap=20; I.forEach(function(i){ ft('normal',8.5); var a=doc.getTextWidth(i[0]+' '); ft('bold',8.5); var b=doc.getTextWidth(i[1]); ws.push([a,b]); tot+=a+b+gap; }); tot-=gap; var x=C?CX-Math.min(tot,W)/2:L; I.forEach(function(i,k){ if(x+ws[k][0]+ws[k][1]>RX+2&&x>L+4){ x=L; y+=13; } ft('normal',8.5); col(G); doc.text(i[0],x,y); ft('bold',8.5); col(i[0]==='À réaliser'?P.acc:INK); doc.text(i[1],x+ws[k][0],y); x+=ws[k][0]+ws[k][1]+gap; }); if(f.dont){ y+=12; ft('normal',8); col(G); doc.text(doc.splitTextToSize(f.dont,RX-L).slice(0,2),C?CX:L,y,{align:C?'center':'left'}); y+=6; } y+=13; }
  else { y+=16; ft('normal',8.5); col(G); var sb=doc.splitTextToSize(ficheSubtitle(f),C?W*.86:RX-L); doc.text(sb,C?CX:L,y,{align:C?'center':'left',lineHeightFactor:1.4}); y+=12*(sb.length-1)+15; }
  if(BIG){ if(C){ bksImg(doc,f.image,CX-112,y,224,150); y+=168; } else { var iy=S.ttl==='bloc'?ty+(TL.length-1)*ts*1.1+36:Math.max(36/Z,ty-36); bksImg(doc,f.image,R-160,iy,160,124); y=Math.max(y,iy+140); } }

  // colonnes de quantités
  var K=[]; if(BASE) K.push({h:CO.length?(f.baseH||'Base'):'Quantité',v:function(r){ return r.qty; },t:function(s){ return s.weight>0?fQtyNice(s.weight):'Q.S.'; },w:T==='axe'?66:70,b:!CO.length,q:1});
  CO.forEach(function(c){ K.push({h:c.h,v:function(r){ return r.kg>0?bksQty(r.kg*c.k,f.dec):/^Q/.test(r.qty)?'Q.S.':'—'; },t:function(s){ return bksQty(s.weight*c.k,f.dec); },w:CO.length>1?Math.min(80,240/CO.length):T==='axe'?66:68,b:1,todo:1}); });
  if(!NP){ K.push({h:'Prix unitaire',v:function(r){ return r.price||''; },t:function(){ return ''; },w:T==='axe'?66:70,p:1}); K.push({h:'Coût TTC',v:function(r){ return r.noPrice?'—':fEur(r.cost); },t:function(s){ return fEur(s.cost); },w:T==='axe'?52:56,c:1}); }
  var KW=K.reduce(function(s,k){ return s+k.w; },0), AX=T==='axe'?Math.max(L+130,Math.min(L+W*.44,R-KW-8)):0, x0=T==='axe'?AX+10:R-KW, SR=probe||!window.FICHE_SUBREF?null:function(p,x,yy,id){ window.FICHE_SUBREF(p,x*Z,yy*Z,id); }, PD=T==='panneau'?14:0, NX=L+(T==='panneau'?14:T==='filets'?2:6);
  if(T==='panneau'){ x0-=14; } K.forEach(function(k){ k.x=x0; x0+=k.w; });
  function cell(k,t,by){ if(t==='') return; if(T==='axe'&&!k.c&&!k.p) doc.text(t,k.x,by); else if(T==='grille'||T==='cahier') doc.text(t,k.x+k.w/2,by,{align:'center'}); else doc.text(t,k.x+k.w-4,by,{align:'right'}); }
  function cut(t,w){ if(doc.getTextWidth(t)<=w) return t; while(t.length>3&&doc.getTextWidth(t+'…')>w) t=t.slice(0,-1); return t.trim()+'…'; }
  function lines(yy,h,c,w){ draw(c,w); doc.rect(L,yy,W,h,'S'); K.forEach(function(k){ doc.line(k.x,yy,k.x,yy+h); }); }
  function header(){
    if(T==='liste'){ if(CO.length){ ft('normal',8.5); col(G); doc.text(K.filter(function(k){ return !k.p&&!k.c; }).map(function(k){ return k.h; }).join(' / '),CX,y+4,{align:'center'}); y+=14; } return; }
    if(T==='grille'||T==='cahier'){ var h=20; if(T==='cahier'){ fill(HF); doc.rect(L,y,K[0].x-L,h,'F'); } else { fill(P.beige); doc.rect(L,y,W,h,'F'); } ft('bold',8.8); col(T==='cahier'?HT:BL); if(T==='grille') doc.text('Ingrédients',(L+K[0].x)/2,y+13.4,{align:'center'}); else doc.text('Ingrédients',NX,y+13.4); K.forEach(function(k){ ft('bold',8.8); col(T==='grille'?P.acc:k.todo?P.acc:BL); cell(k,cut(k.h,k.w-6),y+13.4); }); lines(y,h,P.sep,.6); y+=h; return; }
    if(T==='axe'){ if(K.length>1){ ft('normal',7.8); col(G); K.forEach(function(k){ cell(k,cut(k.h,k.w-4),y+4); }); y+=11; } return; }
    if(T==='panneau'){ fill(P.beige); doc.rect(L,y,W,26,'F'); ft('bold',10); col(INK); doc.text('Ingrédients',NX,y+17); var w=doc.getTextWidth('Ingrédients'); draw(INK,.7); doc.line(NX+w+10,y+13.6,K[0].x-4,y+13.6); ft('normal',8); col(BL); K.forEach(function(k){ cell(k,cut(k.h,k.w-6),y+17); }); y+=26; return; }
    ft('normal',8); col(G); K.forEach(function(k){ cell(k,cut(k.h,k.w-6),y+6); }); y+=12; draw(INK,.9); doc.line(L,y,R,y);
  }
  header(); var axTop=y;
  function axis(){ if(T==='axe'&&y>axTop+2){ draw(INK,.9); doc.line(AX,axTop+2,AX,y); } } function again(){ header(); axTop=y; }
  f.sections.forEach(function(s,si){
    if(si>0){ axis(); ensure(44,again); y+=8; ft('bold',9.5); col(P.acc); doc.text(s.title,C?CX:NX,y+10,{align:C?'center':'left'}); y+=18; axTop=y; }
    s.rows.forEach(function(r,i){
      var see=r.sub&&r.id&&(SR||probe&&window.FICHE_SUBREF), by, nm=r.name+(r.sub?' (sous-recette)':''), nl, rh;
      if(T==='liste'){ var q=K.filter(function(k){ return !k.p&&!k.c; }), cst=!NP?(r.noPrice?'':'  '+fEur(r.cost)):''; ft('bold',10); var a=doc.getTextWidth(nm+' : '), vs=q.map(function(k){ return k.v(r); }), b=doc.getTextWidth(vs.join(' / ')); ft('normal',8.5); var c=cst?doc.getTextWidth(cst)+6:0, pc=r.pct?doc.getTextWidth(r.pct)+6:0, x=CX-(a+b+c+pc+(see?44:0))/2; ensure(18,again); by=y+12; ft('bold',10); if(x<L){ nm=cut(nm,doc.getTextWidth(nm)-(L-x)*2); a=doc.getTextWidth(nm+' : '); x=L; } col(INK); doc.text(nm+' : ',x,by); x+=a; var xq=x; vs.forEach(function(t,j){ ft(q[j].todo?'bold':'normal',10); col(q[j].todo?P.acc:INK); if(j){ doc.text('/',x,by); x+=doc.getTextWidth('/ '); } doc.text(t,x,by); if(!j&&q[0].q&&si===0&&r.ix!=null) hit('qty',xq-4,y,doc.getTextWidth(t)+10,17,{i:r.ix,v:r.qty}); x+=doc.getTextWidth(t+' '); }); ft('normal',8.5); col(G); if(r.pct){ doc.text(r.pct,x+4,by); x+=pc; } if(cst){ doc.text(cst.trim(),x+6,by); x+=c; } if(see&&SR) SR(doc.getNumberOfPages(),x+6,by,r.id); y+=17.5; return; }
      ft(r.sub?'medium':T==='grille'?'bold':'normal',9.6); var room=(T==='axe'?AX-10-L:K[0].x-NX-6)-(r.pct?34:0)-(see&&NP&&T!=='axe'?48:0); nl=doc.splitTextToSize(nm,Math.max(60,room)); rh=Math.max(T==='grille'||T==='cahier'?18:T==='axe'?15.5:17.5,6+nl.length*11.2); if(y+rh>BOTTOM){ axis(); ensure(rh,again); }
      if(T==='panneau'){ fill(P.beige); doc.rect(L,y,W,rh+.5,'F'); } if(T==='cahier'&&i%2===0){ fill(P.alt); doc.rect(L,y,W,rh,'F'); }
      by=y+(T==='axe'?11.2:12.4); ft(r.sub?'medium':T==='grille'?'bold':'normal',9.6); col(T==='grille'?(S.k==='livret'?INK:BL):INK);
      if(T==='axe') nl.forEach(function(t,j){ doc.text(t,AX-10-(r.pct&&j===nl.length-1?34:0),by+j*11,{align:'right'}); }); else doc.text(nl,NX,by,{lineHeightFactor:1.15});
      if(r.pct){ var lw=doc.getTextWidth(nl[nl.length-1]); ft('normal',8); col(G); if(T==='axe') doc.text(r.pct,AX-10,by+(nl.length-1)*11,{align:'right'}); else doc.text(r.pct,NX+lw+6,by+(nl.length-1)*11); }
      K.forEach(function(k){ if(k.p&&see){ if(SR) SR(doc.getNumberOfPages(),k.x+(T==='axe'?22:k.w/2-16),by,r.id); return; } ft(k.b||k.c?'bold':'normal',k.p||k.c?8.6:9.6); col(k.p?G:k.todo&&T!=='cahier'?P.acc:INK); cell(k,k.v(r),by); if(k.q&&si===0&&r.ix!=null) hit('qty',T==='axe'?k.x-6:k.x,y,k.w-2,rh,{i:r.ix,v:r.qty}); });
      if(see&&NP&&SR){ if(T==='axe') SR(doc.getNumberOfPages(),K[K.length-1].x+K[K.length-1].w,by,r.id); else { ft('medium',9.6); SR(doc.getNumberOfPages(),K[0].x-46,by,r.id); } }
      if(T==='grille'||T==='cahier') lines(y,rh,P.sep,.6); else if(T==='filets'){ draw(P.sep,.5); doc.line(L,y+rh,R,y+rh); } y+=rh;
    });
    if(!s.main) return; axis(); if(T==='liste'){ ensure(26); y+=6; ft('bold',10.5); col(INK); doc.text('Total : '+K.filter(function(k){ return !k.p; }).map(function(k){ return k.t(s); }).join(' / '),CX,y+12,{align:'center'}); y+=22; return; }
    ensure(24); var h=T==='panneau'?30:21, b=y+14; if(T==='axe'){ y+=5; draw(INK,.7); doc.line(L,y,R,y); b=y+14; } else if(T==='panneau'){ fill(P.beige); doc.rect(L,y,W,h,'F'); draw(INK,.7); doc.line(NX,y+4,R-14,y+4); b=y+18; } else if(T==='cahier'){ fill(HF); doc.rect(L,y,K[0].x-L,h,'F'); lines(y,h,P.sep,.6); } else if(T==='grille'){ lines(y,h,P.sep,.6); } else { draw(INK,.9); doc.line(L,y,R,y); }
    ft('bold',9.8); col(T==='cahier'?HT:INK); if(T==='axe') doc.text('Total',AX-10,b,{align:'right'}); else doc.text('Total',NX,b); K.forEach(function(k){ ft('bold',9.8); col(T==='cahier'?P.acc:INK); cell(k,k.t(s),b); }); y+=h; if(T==='axe'){ draw(INK,1.4); doc.line(L,y,R,y); }
  });
  if(!NP){ ensure(16); y+=11; ft('normal',7.2); col(G); doc.text('Prix indicatifs TTC, calculés à partir des prix du catalogue.',C&&T!=='grille'?CX:L,y,{align:C&&T!=='grille'?'center':'left'}); }
  rezoom(Z2);
  function heading(t){ ensure(44); y+=26; var lc=T==='grille'&&S.k==='livret'?INK:T==='axe'?INK:P.acc; ft('bold',12.5); col(lc); if(T==='liste') doc.text(t,CX,y,{align:'center'}); else doc.text(t,L,y); if(T==='panneau'){ var w=doc.getTextWidth(t); draw(lc,.7); doc.line(L+w+10,y-3.4,R,y-3.4); } y+=5; }
  function para(t,st,c,sz){ ft(st||'normal',sz||9); doc.splitTextToSize(t,W).forEach(function(l){ ensure(13); ft(st||'normal',sz||9); col(c||INK); y+=13; doc.text(l,T==='liste'?CX:L,y,{align:T==='liste'?'center':'left'}); }); }
  if(!f.noAlg){ var al=f.allergens; heading('Allergènes'); if(al.keys.length){ var pl=[[]], pw=[0]; ft('bold',9); al.keys.map(algLabel).forEach(function(t){ var w=doc.getTextWidth(t)+16, k=pl.length-1; if(pw[k]+w>W&&pl[k].length){ pl.push([]); pw.push(0); k++; } pl[k].push([t,w]); pw[k]+=w+6; }); y+=5; pl.forEach(function(q,k){ ensure(20); var x=T==='liste'?CX-(pw[k]-6)/2:L; q.forEach(function(a){ fill(P.beige); draw(P.acc,.7); doc.roundedRect(x,y,a[1],16,8,8,'FD'); ft('bold',9); col(INK); doc.text(a[0],x+8,y+11.2); x+=a[1]+6; }); y+=20; }); y-=2; }
    else para(al.unknown.length?'—':'Aucun des 14 allergènes réglementaires.','normal'); if(al.unknown.length) para('Non renseignés pour : '+al.unknown.join(', ')+'.','normal',G,8.2); if(al.auto.length) para('Déduits automatiquement, à vérifier : '+al.auto.join(', ')+'.','normal',G,8.2); }
  if(f.process.length){
    heading('Procédé'); var P0=doc.getNumberOfPages(), Y0=y;
    f.process.forEach(function(pr){
      if(f.process.length>1){ ensure(22); y+=6; para(pr.title,'bold',P.acc,9.5); }
      var st=S.pas?bkdSteps(pr):null; if(st){ var ax=T==='axe'?AX:L+130; ax=Math.min(ax,L+168); y+=4; var y1=y; st.forEach(function(q){ ft('bold',9); var ll=doc.splitTextToSize(q[0],ax-L-10), tl=[]; ft('normal',9); q[1].forEach(function(t){ tl=tl.concat(doc.splitTextToSize(t,R-ax-10)); }); var n=Math.max(ll.length,tl.length,1); for(var i=0;i<n;i++){ if(y+13>BOTTOM){ draw(INK,.9); doc.line(ax,y1+2,ax,y+2); np(); y1=y; } y+=12.6; if(ll[i]){ ft('bold',9); col(INK); doc.text(ll[i],ax-10,y,{align:'right'}); } if(tl[i]){ ft('normal',9); col(S.page?[240,232,212]:[59,53,54]); doc.text(tl[i],ax+10,y); } } y+=2; }); draw(INK,.9); doc.line(ax,y1+2,ax,y+2); }
      else if(!S.pas&&T!=='liste'&&(st=bkdSteps(pr))){ y+=5; var n0=0, xa=L+22, xb=L+Math.min(128,W*.3); draw(P.sep,.6); doc.line(L,y,R,y); st.forEach(function(q){ ft('bold',9.2); var ll=doc.splitTextToSize(q[0],xb-xa-8), tl=[]; ft('normal',9.2); q[1].forEach(function(t){ tl=tl.concat(doc.splitTextToSize(t,R-(q[0]?xb:xa))); }); if(q[0]) n0++; var n=Math.max(ll.length,tl.length,1); if(n<12) ensure(n*12.2+7); y+=2; for(var i=0;i<n;i++){ ensure(14); y+=12.2; if(!i&&q[0]){ ft('bold',9.2); col(P.acc); doc.text(String(n0),L+2,y); } if(q[0]&&ll[i]){ ft('bold',9.2); col(INK); doc.text(ll[i],xa,y); } if(tl[i]){ ft('normal',9.2); col(S.page?INK:[59,53,54]); doc.text(tl[i],q[0]?xb:xa,y); } } y+=5; draw(P.sep,.6); doc.line(L,y,R,y); }); }
      else if(pr.html&&typeof rtePdf==='function'){ y+=4; y=rtePdf(doc,F,pr.html,{L:L,R:R,y:y,ink:INK,size:9,brk:function(h,yy){ y=yy; ensure(h); return y; }}); }
      else String(pr.text).split(/\n+/).forEach(function(t){ if(t.trim()) para(t.trim(),'normal',S.page?INK:[59,53,54],9); });
    });
    if(doc.getNumberOfPages()===P0) hit('proc',L-6,Y0-2,W+12,y-Y0+12); else hit('proc',L-6,40/Z,W+12,y-32/Z);
  }
  end();
}
(function(){
  var _f=ficheDrawPDF; ficheDrawPDF=function(doc,F,f,first){ if(BK_ST&&BK_ST.tbl) return bkdFiche(doc,F,f,first,bkdZoom(doc,F,f)); return _f.apply(this,arguments); };
  var _c=bksChrome; bksChrome=function(doc,F,L,R,label,num){ if(BK_ST&&BK_ST.tbl) return bkdChrome(doc,F,L,R,label,num); return _c.apply(this,arguments); };
  // Word et Excel : fond blanc, donc couleurs foncées
  var _x=exBook; exBook=function(id,fmt){ if(fmt==='pdf') return _x.apply(this,arguments); var o=bksStyle; bksStyle=function(b){ var s=o(b); if(s.page){ s.pal=Object.assign({},s.palL||{ink:s.page,beige:[240,240,240],alt:[250,250,250],sep:[215,215,215],acc:s.page}); s.page=null; } return s; }; try{ return _x.apply(this,arguments); } finally { bksStyle=o; } };
})();

// ══ GALERIE ET « MES STYLES » ══════════════════════════════════════════
// vignettes : la vraie couverture et une vraie fiche de chaque style (bookthumbs.js)
var BKD_WEB={};
function bkdWeb(k){ if(BKD_WEB[k]||!BK_FONTS[k]||!window.FontFace) return; BKD_WEB[k]=1; try{ var f=new FontFace('bk-'+k,'url(data:font/ttf;base64,'+BK_FONTS[k]+')'); document.fonts.add(f); f.load().catch(function(){}); }catch(e){} }
(function(){
  var _t=bksThumb; bksThumb=function(s){
    var im=window.BK_THUMBS&&BK_THUMBS[s.k]; if(im) return '<span class="bka-th im"><img src="data:image/webp;base64,'+im+'" alt="" loading="lazy" decoding="async"></span>';
    var h=_t.apply(this,arguments), st=''; if(s.tf&&BK_FONTS[s.tf]){ bkdWeb(s.tf); st+='--f:\'bk-'+s.tf+'\';'; } if(s.page) st+='background:rgb('+s.page.join(',')+');'; if(s.up) st+='text-transform:uppercase;'; if(s.al==='c') st+='text-align:center;';
    return st?h.replace('style="','style="'+st):h;
  };
})();
function bkdFoot(v){ BKM2.foot=v; BKM2.band=v==='bande'?'side':'none'; bksMkPaint(); }
