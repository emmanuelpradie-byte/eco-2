// ══ LIVRE : MISES EN PAGE TYPOGRAPHIQUES ═══════════════════════════════
// Neuf styles construits comme de vrais livres et dossiers de boulangerie :
// une police, du noir, des filets et du blanc. Aucun dessin, aucun motif.
//  tbl  axe (ingrédients | quantités) · duo (deux colonnes) · panneau (duo sur un aplat)
//       grille (tableau) · liste (centrée) · cahier (tableau dense)
//  page couleur du papier      sec  fond des pages de catégorie
var BKD_L=[
  {k:'edition',n:'Édition',d:'Noir et blanc, capitales, recette posée en bas de page',body:'archivo',bs:.97,tbl:'axe',up:1,ts:30,foot:'haut',low:1,sec:'ink',pal:{ink:[17,17,17],beige:[243,243,241],alt:[250,250,249],sep:[200,200,198],acc:[17,17,17]}},
  {k:'ble',n:'Dossier',d:'Dossier de concours, catégorie sur le côté',body:'jost',tbl:'axe',ts:23,foot:'bande',sec:'beige',pal:{ink:[20,19,17],beige:[240,220,188],alt:[250,245,236],sep:[190,180,164],acc:[20,19,17]}},
  {k:'nuit',n:'Pétrole',d:'Papier bleu pétrole, texte or, deux colonnes',body:'garamond',bs:1.13,tbl:'duo',up:1,sp:2.2,ts:22,foot:'coin',page:[31,74,88],pal:{ink:[222,184,104],ht:[31,74,88],beige:[40,86,101],alt:[36,80,94],sep:[222,184,104],acc:[222,184,104]},palL:{ink:[31,74,88],beige:[243,238,226],alt:[250,248,242],sep:[150,160,160],acc:[31,74,88]}},
  {k:'feuillete',n:'Atelier',d:'Recette sur un aplat pêche, texte brun',body:'source',bs:1.05,tf:'raleway',tbl:'panneau',up:1,two:1,ts:21,foot:'coin',sec:'beige',pal:{ink:[70,34,24],beige:[249,232,216],alt:[252,243,234],sep:[150,112,92],acc:[70,34,24]}},
  {k:'gouter',n:'Beau livre',d:'Capitales légères entre deux filets, gris doux',body:'source',bs:1.05,tf:'marcellus',tbl:'duo',al:'c',up:1,sp:.8,ts:22,foot:'coin',pal:{ink:[52,50,48],beige:[240,238,234],alt:[248,247,245],sep:[176,172,166],acc:[52,50,48]}},
  {k:'stage',n:'Stage',d:'Titre rouge, tableau bleu, étapes en dessous',body:'carlito',bs:1.07,tbl:'grille',ts:21,foot:'coin',pal:{ink:[0,0,0],beige:[255,255,255],alt:[255,255,255],sep:[0,0,0],acc:[214,24,24],bleu:[0,102,178]}},
  {k:'livret',n:'Livret',d:'Titre souligné, tableau pleine largeur',body:'carlito',bs:1.07,tbl:'grille',large:1,ts:17,foot:'coin',pal:{ink:[0,0,0],beige:[255,255,255],alt:[255,255,255],sep:[0,0,0],acc:[0,0,0]}},
  {k:'gerbe',n:'Cours',d:'Tout centré, titres bleus, méthode en rouge',body:'archivo',tbl:'liste',ts:15,foot:'centre',pal:{ink:[24,24,24],beige:[255,255,255],alt:[250,250,250],sep:[170,170,170],acc:[206,30,30],bleu:[0,98,170]}},
  {k:'cahier',n:'Cahier',d:'Tableaux serrés, total en rouge, pour le fournil',body:'carlito',bs:1.07,tbl:'cahier',ts:16,foot:'cahier',pal:{ink:[0,0,0],beige:[217,217,217],alt:[217,217,217],sep:[0,0,0],acc:[214,24,24]}}
];
// anciens styles : chaque livre déjà fait prend le style le plus proche
var BKD_OLD={odyssee:'edition',croute:'edition',rosace:'edition',epure:'gouter',ardoise:'edition',concours:'ble',fournil:'feuillete',moisson:'ble',moulin:'livret',bistrot:'gerbe',marche:'feuillete',agrumes:'feuillete',plan:'cahier',vitrine:'gouter'};
var BKD_FAM={futura:['jost-m','jost-x','jost-mi'],archivo:['archivo','archivo-b'],jost:['jost-r','jost'],garamond:['garamond-r','garamond','garamond-i'],source:['source','source-b'],carlito:['carlito','carlito-b','carlito-i'],raleway:['raleway-r','raleway'],marcellus:['marcellus','marcellus']};
var BKD_FN=[['archivo','Archivo'],['jost','Jost'],['garamond','Garamond'],['source','Source Sans'],['carlito','Carlito'],['raleway','Raleway'],['','Poppins']];
var BKD_SIZE='';
(function(){
  var o=BK_STYLES.shift(); BK_STYLES.length=0; BK_STYLES.push(o);
  BKD_L.forEach(function(s){ s.info='ligne'; s.head='plain'; s.band=s.foot==='bande'?'side':'none'; s.cover=s.k; BK_STYLES.push(s); });
  var _d=bksDef; bksDef=function(b){ var k=b&&b.style; if(k&&BKD_OLD[k]) b=Object.assign({},b,{style:BKD_OLD[k]}); return bkdFix(_d(b)); };
  var _m=bksMine; bksMine=function(){ return _m().map(bkdFix); };
})();
// style personnel fait avant : on garde ses couleurs, on lui donne une mise en page d'aujourd'hui
function bkdFix(s){
  if(!s||!s.k||BKD_L.indexOf(s)>=0) return s; if(s.m&&BKD_L.some(function(x){ return x.k===s.m; })) return s;
  var m=s.band==='side'?'ble':s.tf?'gouter':'edition'; return bkdModel({k:s.k,n:s.n,d:s.d,pal:s.pal},m);
}
function bkdModel(s,m){ var b=BKD_L.find(function(x){ return x.k===m; })||BKD_L[0], p=s.pal, r=JSON.parse(JSON.stringify(b)); r.k=s.k; r.n=s.n; r.d=s.d||'Créé par moi'; r.m=b.k; if(s.body!=null){ r.body=s.body; delete r.tf; } if(p){ r.pal=Object.assign({},r.pal,p); if(!p.ht) delete r.pal.ht; delete r.page; delete r.palL; delete r.pal.bleu; } return r; }

// ── polices ──
function bkdFont(doc,k){
  var f=BKD_FAM[k]; if(!f) return null; var n='bk_'+k; if(!doc.__bkf) doc.__bkf={}; if(doc.__bkf[n]) return n; doc.__bkf[n]=1;
  [['normal',0],['medium',1],['bold',1],['italic',2]].forEach(function(w){ var x=f[w[1]]||f[0]; if(!doc.__bkf[x]){ doc.__bkf[x]=1; doc.addFileToVFS('bk-'+x+'.ttf',BK_FONTS[x]); } doc.addFont('bk-'+x+'.ttf',n,w[0]); }); return n;
}
var BKD_CH=/[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u0152\u0153\u2212\u2190-\u2193\u2264\u2265\u2248\u2260\u03a3\u2153\u2154\u2713]/;
var BKD_EMO=/[\ud800-\udbff][\udc00-\udfff]|[\u2600-\u2712\u2714-\u27bf\u2b00-\u2bff\u200d\ufe0f\u20e3]/g;   // emojis : aucune police du livre ne les a
function bkdBody(doc,F){   // police de tout le livre ; un signe absent de la police passe en Poppins
  if(!BK_ST||!BK_ST.body) return F; var n=bkdFont(doc,BK_ST.body); if(!n) return F;
  if(!doc.__txt){ doc.__txt=1; var t=doc.text; doc.text=function(s){ var a=Array.isArray(s)?s.join(''):String(s); if(/[\u2600-\u27bf\u2b00-\u2bff\ud800-\udfff\u200d\ufe0f]/.test(a)&&a.search(BKD_EMO)>=0){ var no=function(z){ return String(z).replace(BKD_EMO,'').replace(/ {2,}/g,' ').replace(/^ /,''); }; s=Array.isArray(s)?s.map(no):no(s); arguments[0]=s; a=Array.isArray(s)?s.join(''):s; } if(BKD_CH.test(a)){ var f=doc.getFont(); if(/^bk_/.test(f.fontName)){ var g=arguments; if(/[\u202f\u2009]/.test(a)){ var fx=function(z){ return String(z).replace(/[\u202f\u2009]/g,'\u00a0'); }; g=Array.prototype.slice.call(arguments); g[0]=Array.isArray(s)?s.map(fx):fx(s); if(!BKD_CH.test(Array.isArray(g[0])?g[0].join(''):g[0])) return t.apply(doc,g); } doc.setFont(F,f.fontStyle); var r=t.apply(doc,g); doc.setFont(f.fontName,f.fontStyle); return r; } } return t.apply(doc,arguments); }; }
  return n;
}
(function(){
  var _t=bkTF; bkTF=function(doc,F,st,txt){ if(!BK_ST||!BK_ST.tbl) return _t.apply(this,arguments); var n=BK_ST.tf&&bkdFont(doc,BK_ST.tf); doc.setFont(n||F,st); };
  // papier de couleur : à l'écran seulement. Impression claire ou noir et blanc, Word et Excel : papier blanc
  var _s=bksStyle; bksStyle=function(b){ var s=_s.apply(this,arguments); if(s.k&&s.tbl&&s.print==='l') s.cover=bksDef(b).cover; if(!s.page||s.print==='c') return s;
    var p=JSON.parse(JSON.stringify(s.palL||{ink:s.page,beige:[243,243,243],alt:[250,250,250],sep:[180,180,180],acc:s.page})); s.page=null; if(s.print==='n') Object.keys(p).forEach(function(k){ p[k]=bksGrey(p[k]); }); s.pal=p; return s; };
  var _x=exBook; exBook=function(id,fmt){ if(fmt==='pdf') return _x.apply(this,arguments); var o=bksStyle; bksStyle=function(b){ var s=o(b); if(s.page){ s.pal=Object.assign({},s.palL||{ink:s.page,beige:[243,243,243],alt:[250,250,250],sep:[200,200,200],acc:s.page}); s.page=null; } return s; }; try{ return _x.apply(this,arguments); } finally { bksStyle=o; } };
})();
function bksPaper(doc){
  if(!BK_ST) return;
  if(BK_ST.print==='n'&&!doc.__gris){ doc.__gris=1; ['setFillColor','setDrawColor','setTextColor'].forEach(function(k){ var o=doc[k]; doc[k]=function(r,g,b){ if(typeof r==='number'&&typeof g==='number'&&typeof b==='number'&&BK_ST&&BK_ST.print==='n'){ var v=bksGrey([r,g,b]); return o.call(doc,v[0],v[1],v[2]); } return o.apply(doc,arguments); }; }); }
  if(!BK_ST.page||doc.__pap) return; doc.__pap=1; var _c=doc.setTextColor;   // gris du moteur : éclaircis sur papier foncé
  doc.setTextColor=function(r,g,b){ if(!doc.__raw&&typeof r==='number'&&typeof g==='number'&&BK_ST&&BK_ST.page){ var mx=Math.max(r,g,b), mn=Math.min(r,g,b); if(mx-mn<14&&mx<200) return _c.call(doc,BK_ST.pal.ink[0],BK_ST.pal.ink[1],BK_ST.pal.ink[2]); } return _c.apply(doc,arguments); };
}
// texte interlettré, aligné à gauche, au centre ou à droite
function bkdSp(doc,t,x,y,cs,al){ var w=doc.getTextWidth(t)+cs*Math.max(0,t.length-1); doc.text(t,al==='center'?x-w/2:al==='right'?x-w:x,y,cs?{charSpace:cs}:{}); return w; }

// coupe un titre en lignes de longueurs proches, sans mot seul à la fin
function bkdBal(doc,t,w){ var L=doc.splitTextToSize(t,w), n=L.length; if(n<2) return L; var mw=Math.max.apply(null,t.split(/\s+/).map(function(m){ return doc.getTextWidth(m); })); for(var x=w;x>Math.max(w*.45,mw+2);x-=6){ var q=doc.splitTextToSize(t,x); if(q.length>n||q.some(function(l){ return doc.getTextWidth(l)>x+1; })) break; L=q; }
  for(var i=0;i<n-1;i++){ var m=/^(.+)\s(de|du|des|la|le|les|à|au|aux|et|en)$/i.exec(L[i]); if(m&&doc.getTextWidth(m[2]+' '+L[i+1])<=w){ L[i]=m[1]; L[i+1]=m[2]+' '+L[i+1]; } } return L; }
// ══ COUVERTURES ════════════════════════════════════════════════════════
(function(){
  var _c=bksCover; bksCover=function(doc,F,b,foot){
    var S=BK_ST; if(!S||!S.tbl) return _c.apply(this,arguments); bksPaper(doc); foot='';
    var M=S.m||S.k, P=S.pal, CV=bkCov(b), I=bksCoverInfo(b), T=S.up?S.title.toUpperCase():S.title, sub=(b.sub||'').trim(), PW=595.28, PH=841.89, X=PW/2, usr=bkHex(CV.color), lite=S.print==='l', has=false, ft=I.foot.replace(/\s+·\s+/g,', ');
    try{ has=!!(CV.img&&doc.getImageProperties(CV.img)); }catch(e){}
    var bg=S.page||(M==='edition'&&!lite?(usr||P.ink):M==='feuillete'&&!lite?(usr||P.beige):[255,255,255]), on=bksDark(bg)?(S.page?P.ink:[255,255,255]):P.ink;
    function fill(c){ doc.setFillColor.apply(doc,c); } function col(c){ doc.setTextColor.apply(doc,c); } function rule(x,y,x2,w,c){ doc.setDrawColor.apply(doc,c||on); doc.setLineWidth(w); doc.line(x,y,x2,y); }
    function fit(w,fs,mx){ bkTF(doc,F,'bold',T); for(;;fs-=1){ doc.setFontSize(fs); var L=doc.splitTextToSize(T,w-(S.sp||0)*8); if(fs<=16||L.length<=(mx||4)&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)+(S.sp||0)*m.length<=w; })) return {L:bkdBal(doc,T,w-(S.sp||0)*8).slice(0,5),fs:fs}; } }
    function title(x,y,w,fs,al,lh,c){ var q=fit(w,fs), y0=y; col(c||on); q.L.forEach(function(t,i){ bkTF(doc,F,S.two&&i&&q.L.length>1?'normal':'bold',t); doc.setFontSize(q.fs); bkdSp(doc,t,x,y,(S.sp||0)*q.fs/24,al); y+=q.fs*(lh||1.12); }); bksHit(doc,'bt',al==='center'?x-w/2:x,y0-q.fs,w,y-y0+4,b.title); q.y=y; return q; }
    function small(t,x,y,fs,al,st,c,w){ if(!t) return y; doc.setFont(F,st||'normal'); doc.setFontSize(fs); col(c||on); var L=doc.splitTextToSize(t,w||400); L.forEach(function(l){ doc.text(l,x,y,{align:al||'left'}); y+=fs*1.36; }); return y; }
    function subt(x,y,fs,al,st,c,w){ var y2=small(sub,x,y,fs,al,st,c,w); if(sub) bksHit(doc,'bs',al==='center'?x-(w||400)/2:x,y-fs,w||400,y2-y+4,b.sub); return y2; }
    function pic(x,y,w,h){ return has&&bksImg(doc,CV.img,x,y,w,h); }
    function logo(x,y,mw,mh,al){ if(CV.logo) try{ var z=bkImgSize(CV.logo,mw,mh); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',al==='right'?x-z.w:al==='center'?x-z.w/2:x,y,z.w,z.h,undefined,'FAST'); }catch(e){} }
    fill(bg); doc.rect(0,0,PW,PH,'F'); var q, y;
    if(M==='edition'){ var gx=54; small(I.tag,gx,70,11,'left','bold'); q=title(gx,has?128:150,PW-108,has?46:68,'left',1); rule(gx,q.y-q.fs*.52,PW-gx,1.1); y=subt(gx,q.y-q.fs*.52+26,13.5,'left'); if(has) pic(gx,y+14,PW-108,PH-y-14-104); small(ft,gx,PH-56,11,'left','bold'); small(foot,PW-gx,PH-56,8.5,'right'); logo(PW-gx,46,90,46,'right'); }
    else if(M==='ble'){ var bx=533, bc=usr||P.beige; fill(bc); doc.rect(bx,0,PW-bx,PH,'F'); if(I.tag){ var v=I.tag.toUpperCase(); doc.setFont(F,'bold'); doc.setFontSize(20); col(bksDark(bc)?[255,255,255]:P.ink); var w=doc.getTextWidth(v)+v.length*2; doc.text(v,564+7,PH/2+w/2,{angle:90,charSpace:2}); } var cx=bx/2; if(has) pic(0,0,bx,470); q=title(cx,has?548:330,bx-110,38,'center',1.14); y=subt(cx,q.y+2,14,'center','normal',null,380); small(ft,cx,PH-78,12,'center','bold'); small(foot,cx,PH-58,9,'center'); logo(cx,has?496:90,110,70,'center'); }
    else if(M==='nuit'){ small(I.tag&&I.tag.toUpperCase(),X,92,13,'center','bold'); q=title(X,has?142:300,PW-190,34,'center',1.24); rule(70,q.y-14,PW-70,.9); y=subt(X,q.y+12,15,'center','italic'); if(has) pic(70,y+16,PW-140,PH-y-16-150); small(ft,PW-70,PH-84,14,'right','bold'); small(foot,PW-70,PH-62,10,'right'); logo(70,PH-110,110,60); }
    else if(M==='feuillete'){ small(I.tag,54,74,11.5,'left','bold'); if(has) pic(0,PH*.46,PW,PH*.54); q=title(54,has?128:PH*.36,PW-120,42,'left',1.16); y=subt(54,q.y,14,'left'); small(ft,54,has?PH*.46-40:PH-76,11.5,'left','bold'); small(foot,54,has?PH*.46-22:PH-56,9,'left'); logo(PW-54,54,90,54,'right'); }
    else if(M==='gouter'){ if(has) pic(0,0,PW,PH*.6); var g0=has?PH*.6+92:PH*.42; small(I.tag,X,g0-58,11,'center'); q=fit(420,30); rule(X-190,g0-q.fs-12,X+190,.7,P.sep); q=title(X,g0,400,30,'center',1.24); rule(X-190,q.y-q.fs*.72,X+190,.7,P.sep); y=subt(X,q.y+10,13.5,'center'); small(ft,X,PH-64,11.5,'center','bold'); small(foot,X,PH-46,8.5,'center'); logo(X,70,110,70,'center'); }
    else if(M==='stage'){ q=title(X,110,470,25,'center',1.24,usr||P.acc); y=subt(X,q.y+2,14,'center'); if(has) pic(118,y+24,PW-236,Math.min(430,PH-y-190)); small(I.tag,70,PH-140,17,'left'); small(ft,70,PH-114,17,'left'); small(foot,70,PH-90,11,'left'); if(!has) logo(X,PH*.36,190,190,'center'); else logo(PW-54,PH-150,80,80,'right'); }
    else if(M==='livret'){ small(I.tag,X,108,13,'center'); q=title(X,150,430,31,'center',1.36,usr||P.ink); bkTF(doc,F,'bold'); doc.setFontSize(q.fs); doc.setDrawColor.apply(doc,usr||P.ink); doc.setLineWidth(1.3); q.L.forEach(function(t,i){ var w=doc.getTextWidth(t), Y=150+i*q.fs*1.36+5; doc.line(X-w/2,Y,X+w/2,Y); }); y=subt(X,q.y+12,14,'center'); y=small(ft,X,y+14,13,'center','bold'); if(has) pic(148,Math.max(y+20,380),300,300); else logo(X,PH*.5,170,150,'center'); small(foot,X,PH-56,10.5,'center'); }
    else if(M==='gerbe'){ q=title(X,has?92:PH*.34,440,24,'center',1.3,usr||P.acc); y=subt(X,q.y+4,14,'center','normal',P.bleu||P.ink); if(has) pic(118,y+20,PW-236,400); small(I.tag,X,PH-150,13,'center'); small(ft,X,PH-124,13,'center','bold'); small(foot,X,PH-52,10,'center'); logo(X,has?PH-240:PH*.5,150,130,'center'); }
    else { small(I.tag,40,46,11,'left'); small(ft,40,60,11,'left'); rule(40,72,PW-40,1.6); q=title(X,has?120:PH*.4,470,38,'center',1.16); y=subt(X,q.y,15,'center'); rule(40,y+8,PW-40,1.6); if(has) pic(40,y+26,PW-80,PH-y-110); small(foot,PW-40,PH-46,10.5,'right'); logo(40,PH-90,90,50); }
  };
})();

// ══ PAGES ══════════════════════════════════════════════════════════════
function bkdChrome(doc,F,L,R,label,num){
  var S=BK_ST, P=S.pal, PW=595.28, PH=841.89; function col(c){ doc.setTextColor.apply(doc,c); } function n(x,y,al,fs,st){ if(!num) return; doc.setFont(F,st||'normal'); doc.setFontSize(fs||9.5); col(P.ink); doc.text(String(num),x,y,{align:al}); }
  label=label?label.charAt(0).toUpperCase()+label.slice(1).toLowerCase():''; bksPaper(doc); if(S.page){ doc.setFillColor.apply(doc,S.page); doc.rect(0,0,PW,PH,'F'); }
  if(S.foot==='bande'){ var c=S.print==='l'?[250,247,240]:P.beige; doc.setFillColor.apply(doc,c); doc.rect(533,0,PW-533,PH,'F'); if(label){ var v=label.toUpperCase(), fs=24; doc.setFont(F,'bold'); for(;fs>11;fs--){ doc.setFontSize(fs); if(doc.getTextWidth(v)+v.length*2<560) break; } var w=doc.getTextWidth(v)+v.length*2; col(P.ink); doc.text(v,564+fs*.35,PH/2+w/2,{angle:90,charSpace:2}); } n(564,PH-32,'center',10.5,'bold'); bksLogo(doc,L,PH-27); return; }
  if(S.foot==='haut'){ n(PW/2,40,'center',7.5,'bold'); if(label){ doc.setFont(F,'bold'); doc.setFontSize(7); col(P.ink); bkdSp(doc,label.toUpperCase(),PW/2,50,.4,'center'); } bksLogo(doc,L,PH-27); return; }
  if(S.foot==='centre'){ n(PW/2,PH-34,'center',10); bksLogo(doc,L,PH-27); return; }
  if(S.foot==='cahier'){ doc.setFont(F,'normal'); doc.setFontSize(9); col(P.ink); doc.text(doc.splitTextToSize(S.title,300)[0]||'',36,30); if(label) doc.text(label,36,41); n(PW-36,PH-28,'right',9); bksLogo(doc,36,PH-27); return; }
  if(S.foot==='gauche'){ if(num){ bkTF(doc,F,'bold'); doc.setFontSize(18); col(P.acc); doc.text(String(num),54,PH-32); } bksLogo(doc,R-60,PH-27); return; }
  n(PW-54,PH-36,'right'); bksLogo(doc,L,PH-27);
}
// page de catégorie : le nom, les recettes, rien d'autre
function bkdSection(X,name,recs){
  var doc=X.doc, F=X.F, S=BK_ST, P=S.pal, M=S.m||S.k, PW=595.28, PH=841.89, lt=S.print==='l', bg=S.page||(lt||!S.sec?null:P[S.sec]), on=bg&&bksDark(bg)&&!S.page?[255,255,255]:P.ink, T=S.up||M==='ble'?name.toUpperCase():name, lft=M==='edition'||M==='feuillete', x=lft?54:PW/2, al=lft?'left':'center', fs=M==='edition'?64:M==='ble'?46:M==='nuit'||M==='gouter'?30:M==='feuillete'?42:28, L, y;
  if(bg){ bksPaper(doc); doc.setFillColor.apply(doc,bg); doc.rect(0,0,PW,PH,'F'); } else X.chrome('',0);
  for(;;fs-=2){ bkTF(doc,F,'bold',T); doc.setFontSize(fs); L=doc.splitTextToSize(T,PW-120); if(fs<=20||L.length<=3&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=PW-120; })) break; } L=L.slice(0,4);
  y=lft?110+fs*.3:PH*.36; doc.setTextColor.apply(doc,M==='stage'||M==='gerbe'?P.acc:on); L.forEach(function(t){ bkTF(doc,F,'bold',t); doc.setFontSize(fs); bkdSp(doc,t,x,y,(S.sp||0)*fs/26,al); if(M==='livret'){ var w=doc.getTextWidth(t); doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(1.2); doc.line(x-w/2,y+5,x+w/2,y+5); } y+=fs*1.08; });
  var nb=recs.length, z=nb>26?10.5:12.5, st=z*1.62, y1=lft?PH-60-Math.min(nb,Math.floor((PH-y-90)/st))*st+st:y+14, mx=Math.floor((PH-56-y1)/st)+1; doc.setTextColor.apply(doc,on); doc.setFont(F,'normal'); doc.setFontSize(z); recs.slice(0,mx).forEach(function(r,i){ var m=r.name; while(m.length>4&&doc.getTextWidth(m)>PW-110) m=m.slice(0,-1); if(m!==r.name) m=m.trim()+'…'; doc.text(m,x,y1+i*st,{align:al}); });
}
// sommaire : catégories en gras, recettes en dessous, numéros à droite
function bkdTocH(l){ return l.cat?34:17.5; }
function bkdToc(X,list,i,num){
  var doc=X.doc, F=X.F, S=BK_ST, P=S.pal, M=S.m||S.k, side=S.foot==='bande', x1=BKD_TX?BKD_TX[0]:side?120:M==='feuillete'?54:112, x2=BKD_TX?BKD_TX[1]:side?474:M==='feuillete'?541:483, cx=(x1+x2)/2, c=!S.left&&S.tbl!=='axe'&&S.tbl!=='panneau'&&!BKD_TX, y=86, t=(i?'Sommaire (suite)':'Sommaire'); if(S.up) t=t.toUpperCase();
  bkTF(doc,F,'bold',t); doc.setFontSize(M==='edition'?34:M==='ble'?28:S.ts+2); doc.setTextColor.apply(doc,S.ta||M==='stage'||M==='gerbe'?P.acc:P.ink); bkdSp(doc,t,c?cx:x1,y,S.sp||0,c?'center':'left'); if(M==='livret'){ var w=doc.getTextWidth(t); doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(1); doc.line(cx-w/2,y+4,cx+w/2,y+4); } if(M==='edition'||M==='nuit'){ doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(M==='edition'?1.4:.9); doc.line(x1,y+16,x2,y+16); }
  y=118; list.forEach(function(l){ if(l.cat){ y+=16; doc.setFont(F,'bold'); doc.setFontSize(11.5); doc.setTextColor.apply(doc,P.bleu||P.ink); if(S.hand){ bkvFont(doc,S.hand,25); doc.setTextColor.apply(doc,P.acc); } var ct=l.cat; while(ct.length>3&&doc.getTextWidth(ct)>x2-x1-34) ct=ct.slice(0,-1); if(ct!==l.cat) ct=ct.trim()+'…'; doc.text(ct,x1,y); if(S.hand){ doc.setFont(F,'bold'); doc.setFontSize(11.5); } if(l.p){ doc.setTextColor.apply(doc,P.ink); doc.text(l.p,x2,y,{align:'right'}); } if(l.go) l.go(x1,y-11,x2-x1,15); y+=18; return; }
    doc.setFont(F,l.it?'italic':'normal'); doc.setFontSize(10.5); doc.setTextColor.apply(doc,P.ink); var n=l.t; var nw=doc.getTextWidth(l.p||'')+24; while(n.length>3&&doc.getTextWidth(n)>x2-x1-(l.it?0:10)-nw) n=n.slice(0,-1); if(n!==l.t) n=n.trim()+'…'; doc.text(n,x1+(l.it?0:10),y); doc.text(l.p||'',x2,y,{align:'right'}); if(l.go) l.go(x1,y-11,x2-x1,15); y+=17.5; });
}

// ══ FICHES ═════════════════════════════════════════════════════════════
// « Pointage : 1 h » → [étape, [texte]] ; null si le procédé n'est pas écrit ainsi
function bkdSteps(pr){
  if(pr.html&&/<(img|table|ul|ol|span|font|u|s|mark)\b/i.test(pr.html)) return null; var L=String(pr.text||'').split(/\n+/).map(function(s){ return s.trim(); }).filter(Boolean), o=[], n=0;
  L.forEach(function(s){ var m=/^[-•–]?\s*([^:.,;]{2,30}?)\s*:\s*(.*)$/.exec(s); if(m&&!/^\d/.test(m[1])){ o.push([m[1],m[2]?[m[2].charAt(0).toUpperCase()+m[2].slice(1)]:[]]); n++; } else if(o.length) o[o.length-1][1].push(s); else o.push(['',[s]]); });
  return n>=2&&n>=L.length*.34||n&&o.some(function(q){ return /^(autolyse|pétrissage|pointage|pesage|détente|façonnage|tourage|apprêt|dorure|cuisson|finition|repos|glaçage|montage)$/i.test(q[0]); })?o:null;
}
// la plus grande taille qui tient sur une page, mesurée à blanc
function bkdWord(doc,R,ft){ ft('normal',9.6); return R.reduce(function(m,r){ return String(r.name).split(/\s+/).reduce(function(z,w){ return Math.max(z,doc.getTextWidth(w)); },m); },0); }
var BKD_LS=1;   // interligne de la fiche en cours
function bkdZoom(doc,F,f){
  if(BKD_SIZE==='n') return 1; var pg=1, keep={getTextWidth:1,splitTextToSize:1,setFont:1,setFontSize:1,getFontSize:1,getFont:1,getFontList:1,getImageProperties:1,addFileToVFS:1,addFont:1,getStringUnitWidth:1,getLineHeight:1,getLineHeightFactor:1}, X;
  X=new Proxy(doc,{get:function(t,k){ var v=t[k]; if(k==='addPage') return function(){ pg++; return X; }; if(k==='getNumberOfPages') return function(){ return pg; }; if(typeof v!=='function') return v; if(keep[k]) return function(){ var z=v.apply(t,arguments); return z===t?X:z; }; return function(){ return X; }; },set:function(t,k,v){ t[k]=v; return true; }});
  // du plus grand au plus petit ; une recette très courte aère aussi ses lignes pour occuper la page
  // photo sur le côté : le texte ne grandit pas au point de lui prendre sa place
  var bs=BK_ST.bs||1, sw0=0; if(f.sw&&f.image&&f.photo==='b') try{ sw0=bkdFiche(X,F,f,true,1.1,true).sw; }catch(e){}
  if(f.fr&&f.image) for(var A=[1.42,1.34,1.26,1.18,1.1,1.04,.98,.92], a=0;a<A.length;a++){ pg=1; BKD_LS=1; try{ r=bkdFiche(X,F,f,true,A[a],true); }catch(e){ break; } if((pg===1||r.solo&&pg===2)&&!r.spl&&r.gap<64) return A[a]; }
  for(var L=(bs<.98?[1.42/bs]:[]).concat([1.42,1.34,1.26,1.18,1.1,1.04,.98,.92,.86]), i=0, r;i<L.length;i++){ pg=1; BKD_LS=1; try{ r=bkdFiche(X,F,f,true,L[i],true); }catch(e){ if(window.console) console.warn(e); return 1; }
    if(pg!==1&&!(r.solo&&pg===2)||r.sw<sw0-1&&L[i]>1.1) continue; if(!i) for(var q=[1.3,1.2,1.1],j=0;j<3;j++){ pg=1; BKD_LS=q[j]; r=bkdFiche(X,F,f,true,L[i],true); if(pg===1&&r.y<(BK_ST.low?560:640)-(f.bb||0)) return L[i]; } BKD_LS=1; return L[i]; } BKD_LS=1; return 1;
}
function bkdFiche(doc,F,f,first,Z,probe,drop){
  var Z0=Z||1; Z=(Z||1)*(BK_ST.bs||1); var S=BK_ST, P=S.pal, M=S.m||S.k, T=S.tbl, PW=595.28, PH=841.89, SIDE=S.foot==='bande', L=SIDE?46:T==='cahier'?36:54, R=SIDE?493:T==='cahier'?559:541, CX=(L+R)/2, BOT0=PH-(T==='panneau'?64:62), BOT=BOT0, BOT1=BOT0, INK=P.ink, G=S.page?INK:[112,112,112], RED=P.acc, BL=P.bleu||INK, NP=!!window.FICHE_NOPRICE, CO=f.cols||[], BASE=!CO.length||!f.noBase; if(CO.length>1) NP=true;
  // OB : dessiner un seul bloc, à sa place (bookblocs.js) ; REC : noter où tombe chaque bloc de la mise en page du style
  var OB=f.ob||null, REC=!probe&&!OB&&window.BKL_REC||null, LP=L, RP=R; if(REC) doc=bklRecDoc(doc,REC); if(OB&&OB.w){ L=OB.x; R=OB.x+OB.w; CX=(L+R)/2; if(OB.k!=='m'||OB.inf) BOT=BOT0=BOT1=1e6; }
  function tag(k,l,r){ if(REC) REC.tag(k,l,r,pg-FP+1); }
  if(!first&&!probe) doc.addPage(); var pg=probe?1:doc.getNumberOfPages(), pf=pg, last=pg, y=0, cat=(f.cat||'').trim(), H=11.9*Z*BKD_LS, A=[], PCT=f.pctOn&&f.sections[0]&&f.sections[0].rows.some(function(r){ return r.pct; });
  function col(c){ doc.setTextColor.apply(doc,c); } function ft(st,sz){ doc.setFont(F,st); doc.setFontSize(sz*Z); } function line(x,yy,x2,y2,w,c){ doc.setDrawColor.apply(doc,c||INK); doc.setLineWidth(w); doc.line(x,yy,x2,y2); }
  function hit(t,x,yy,w,h,o){ if(!probe&&window.BK_HITS&&f.hid) BK_HITS.push(Object.assign({p:pg,t:t,id:f.hid,x:x,y:yy,w:w,h:h},o||{})); }
  // numéro déjà posé ailleurs (panneau, ou photo qui prend sa place) : pas deux fois
  function numMv(){ if(T==='panneau'&&!(pg===pf&&BB)) return true; if(pg!==pf||SIDE) return false; if(FR) return FRN; return S.foot==='haut'?!!HB:!!(SW&&(!SG||S.foot==='gauche')||BB&&big&&!INS); }
  function chrome(){ if(probe) return; bkdChrome(doc,F,LC,RC,SIDE||S.foot==='haut'||S.foot==='cahier'?cat:'',window.FICHE_NONUM||numMv()?0:pg); if(T==='panneau'){ doc.setFillColor.apply(doc,S.print==='l'?[253,249,245]:P.beige); var pb=pg===pf&&BB?BOT1+10:PH-36; doc.rect(LC-18,PY,RC-LC+36,pb-PY,'F'); if(!window.FICHE_NONUM&&pb>PH-40){ ft('normal',9/Z); col(INK); var nl=pg===pf&&FR&&FR.y+FR.h>PH-58&&FR.x+FR.w>RC-16, nx=nl&&FR.x<LC+18; doc.text(String(pg),nl&&!nx?LC:RC,nx?30:PH-46,{align:nl&&!nx?'left':'right'}); } } }
  var FP=pg, PY=36, LC, RC, L0, R0, FR=null, FRN=false, FG=14, BSD=null, BSN=false, mcT=0, nob=false, BJ=false, SOLO=false, SPL=0, JP=[], TG='title'; function next(){ if(pg<last){ pg++; if(!probe) doc.setPage(pg); } else { PY=36; doc.addPage(); last++; pg=last; chrome(); if(SW&&!probe&&!S.page){ doc.setFillColor.apply(doc,P.beige); doc.rect(SG?0:XR-SW,0,SW+1,PH,'F'); } } bot(); y=T==='cahier'?62:T==='panneau'?64:S.foot==='haut'?76:60; }
  function bot(){ BOT=pg===pf?BOT1:BOT0; }
  // ── photo posée librement (f.fr) : le texte passe au-dessus, à côté ou en dessous ──
  function geo(l,r){ L=l; R=r; CX=(L+R)/2; MW=T==='axe'?Math.min(R-L,Math.max(330,KW+176*Z)):T==='grille'&&!S.large?Math.min(R-L,KW+150*Z):R-L; ML=CX-MW/2; MR=CX+MW/2; }
  function mes(fn){ var s=[doc,probe,y,pg,last,BOT,BOT1,BOT0,FR,PY,L,R], h; doc=bkdProbe(doc); probe=true; FR=null; BOT=BOT1=BOT0=1e6; y=0; try{ fn(); h=y; } finally{ doc=s[0]; probe=s[1]; y=s[2]; pg=s[3]; last=s[4]; BOT=s[5]; BOT1=s[6]; BOT0=s[7]; FR=s[8]; PY=s[9]; geo(s[10],s[11]); } return h; }
  function jump(){ var b=FR.y+FR.h+FG; JP.push({t:TG,h:b-y}); y=b; }
  function clear(h){ return pg!==pf||SOLO||y>=FR.y+FR.h+FG-1||y+h<=FR.y-FG; }
  function seg(h){ if(!FR) return; geo(L0,R0); if(clear(h)&&!(BSN&&pg===pf&&y<FR.y+FR.h+FG-1)) return; if(BSD&&(TG!=='t'||BSD[1]-BSD[0]>=mcT)){ geo(BSD[0],BSD[1]); BSN=true; } else if(BJ||BSD&&!nob) jump(); }   // place d'un bloc de hauteur h
  // une photo au milieu : le tableau commence au-dessus et continue dessous, plutôt que de laisser un grand vide
  function blk(tag,fn){ if(!FR) return fn(); TG=tag; geo(L0,R0); var h=mes(fn); if(tag==='t'&&BJ&&!clear(h)&&FR.y-FG-y>=100*Z){ SPL=1; fn(); return; } seg(h); fn(); }
  function spl(h){ return !!FR&&BJ&&pg===pf&&!SOLO&&y+h>FR.y-FG&&y<FR.y+FR.h+FG-1; }
  function need(h){ if(FR&&BJ&&pg===pf&&y+h>FR.y-FG&&y<FR.y+FR.h+FG-1) jump(); if(y+h<=BOT) return false; next(); return true; }
  function see(r,x,yy){ if(r.sub&&r.id&&!probe&&window.FICHE_SUBREF) window.FICHE_SUBREF(pg,x,yy,r.id); }
  function cut(t,w){ if(doc.getTextWidth(t)<=w) return t; while(t.length>3&&doc.getTextWidth(t+'…')>w) t=t.slice(0,-1); return t.trim()+'…'; }

  // ── colonnes, textes et notes ──
  var K=[]; if(BASE) K.push({h:CO.length?(f.baseH||'Base'):'Quantité',v:function(r){ return r.qty; },t:function(s){ return s.weight>0?fQtyNice(s.weight):'Q.S.'; },w:56,q:1});
  CO.forEach(function(c){ K.push({h:c.h,v:function(r){ return bksRowQ(r,c.k,f.dec); },t:function(s){ return bksQty(s.weight*c.k,f.dec); },w:CO.length>1?72:62,b:1}); });
  if(PCT) K.push({h:'%',v:function(r){ return r.pct||''; },t:function(){ return ''; },w:46,g:1,p:1}); if(!NP) K.push({h:'Coût',v:fiC,t:function(s){ return fiT(s); },w:50,g:1}); K.forEach(function(k){ k.w*=Z; });
  var KW=K.reduce(function(s,k){ return s+k.w; },0), yieldT=f.todo&&f.todo.txt?'Pour '+f.todo.txt:f.pcs?'Pour '+f.pcs+' pièce'+(f.pcs>1?'s':''):'', al=f.allergens, alT=f.noAlg?'':al.keys.length?al.keys.map(algLabel).join(', '):al.unknown.length?'—':'Aucun des 14 allergènes réglementaires', nt=[];
  // allergènes manquants ou à vérifier : dans le contrôle avant le PDF (bk2Check), pas sur la page
  if(!NP) nt.push('Coûts TTC indicatifs.'+(fiNote(f)?' '+fiNote(f):''));
  var ST=[], RICH=[]; if(f.bp&&f.bp.th!=null) ST.push(['Hydratation',[bpF(f.bp.th)]]); if(f.time) ST.push(['Durée',[fDur(f.time)]]);
  f.process.forEach(function(pr){ if(f.process.length>1) ST.push(['',[pr.title],1]); var s=bkdSteps(pr); if(s) ST=ST.concat(s); else if(pr.html&&typeof rtePdf==='function') RICH.push(pr); else ST.push(['',String(pr.text||'').split(/\n+/).map(function(x){ return x.trim(); }).filter(Boolean)]); }); var AL=alT?[['Allergènes',[alT]]]:[];
  function rich(l,r){ if(!FR||!RICH.length) return rich1(l,r); var a=l-L, z=R-r, h; TG='rich'; geo(L0,R0); h=mes(function(){ rich1(L+a,R-z); }); seg(BJ?Math.min(h,30):h); rich1(L+a,R-z); }
  function rich1(l,r){ tag('m',l,r); RICH.forEach(function(pr){ y+=2; y=rtePdf(doc,F,pr.html,{L:l,R:r,y:y,ink:S.page||T==='grille'||T==='cahier'?INK:[40,38,36],size:9.6*Z,brk:function(h,yy){ y=yy; need(h); return y; }}); }); }
  function notes(l,r,c){ if(!FR||!nt.length) return notes1(l,r,c); var a=l-L, z=R-r; TG='notes'; geo(L0,R0); seg(24); notes1(L+a,R-z,c); }
  function notes1(l,r,c){ if(!nt.length) return; if(OB&&AM) c=AM==='centre'; tag('n',l,r); ft('normal',7); var N=doc.splitTextToSize(nt.join(' '),r-l); y+=5; need(N.length*9*Z+4); N.forEach(function(t){ need(9*Z); ft('normal',7); col(G); y+=9*Z; doc.text(t,c?(l+r)/2:l,y,{align:c?'center':'left'}); }); }

  // ── place de la photo : hb haut, bb bas, sw côté (d ou g), ps petite photo ──
  var IMG=!!f.image&&f.photo!=='n'&&!OB, big=f.photo==='b', HB=IMG&&f.hb||0, BB=IMG&&f.bb||0, SW=0, SG=f.sw==='g', XR=SIDE?(S.trav&&!CP.off?538.5:533):PW, PS=IMG&&!big?f.ps||'':'', INS=S.ban==='in';
  if(IMG&&big&&f.sw){ var l0=SG?24+(PW-XR>0?XR-R:PW-R):L+24; SW=Math.min(225,XR-l0-Math.max(T==='duo'||T==='panneau'||T==='liste'?0:KW+(T==='axe'?120:140)*Z,SIDE?236:285)); if(SW<100) SW=0; else if(SG) L=SW+24; else R=XR-SW-24; if(SW) CX=(L+R)/2; }
  if(BB) BOT1=BOT=PH-BB-(big?20:16);
  LC=L0=L; RC=R0=R; if(OB){ LC=LP; RC=RP; if(OB.k==='base'){ PY=OB.py||36; chrome(); return {y:0}; } if(OB.k==='ph'){ pic(OB.sl||'r',f.fr.x,f.fr.y,f.fr.w,f.fr.h,f.fr.x>8&&f.fr.y>8&&f.fr.x+f.fr.w<PW-8&&f.fr.y+f.fr.h<PH-8); return {y:0}; } } if(IMG&&f.fr){ FR={x:f.fr.x,y:f.fr.y,w:f.fr.w,h:f.fr.h}; if(SIDE&&FR.x+FR.w>XR&&!(FR.x<=2&&FR.w>560&&FR.h>700)){ FR.x=Math.max(0,Math.min(FR.x,XR-Math.min(FR.w,XR))); FR.w=Math.min(FR.w,XR-FR.x); } if(!probe&&window.BKW&&BKW.frp) BKW.frp[pg]=FR; mcT=T==='duo'||T==='panneau'||T==='liste'?200:Math.max(200,KW+(T==='axe'?85:92)*Z); var mc=200, wl=FR.x-FG-L, wr=R-FR.x-FR.w-FG;
    if(Math.max(wl,wr)>=mc) BSD=wr>=wl?[Math.max(L,FR.x+FR.w+FG),R]:[L,Math.min(R,FR.x-FG)]; nob=FR.y+FR.h+FG+46>BOT0; SOLO=nob&&!BSD&&FR.y<210; BJ=!BSD&&!nob; if(nob&&!BSD&&!SOLO) BOT1=BOT=Math.min(BOT0,FR.y-FG); FRN=FR.y+FR.h>PH-50&&(FR.w>260||S.foot!=='gauche'&&S.foot!=='centre'&&FR.x+FR.w>R-16); }
  function frame(x,yy,w,h){ if(!S.fr) return; var c=S.fr==='or'?P.acc:S.fr==='sep'?P.sep:INK; if(S.fr==='sep'){ line(x,yy-6,x+w,yy-6,.7,c); line(x,yy+h+6,x+w,yy+h+6,.7,c); return; } var o=S.fr==='or'?4.5:0; doc.setDrawColor.apply(doc,c); doc.setLineWidth(.8); doc.rect(x-o,yy-o,w+2*o,h+2*o,'S'); }
  function pic(slot,x,yy,w,h,fr){ if(REC&&f.image!=='ciel') REC.ph={x:x,y:yy,w:w,h:h,s:slot,p:pg-FP+1}; if(window.BPT_HOLE&&f.fr) return; if(S.vif) bkvPic(doc,f,slot,x,yy,w,h); else bksImg(doc,f.image,x,yy,w,h); if(fr) frame(x,yy,w,h); hit('ph',x,yy,w,h); }
  // ── titre ──
  var N=S.up?f.name.toUpperCase():f.name, ts=S.ts*Math.min(1.22,Math.max(1,Z/(S.bs||1)/1.1)), TL, tw, TAL, tc=S.ta?P.acc:T==='liste'||T==='grille'&&!S.large?(T==='liste'?BL:RED):INK, side=IMG&&!FR&&!HB&&!SW&&!BB&&(PS?PS==='d'||PS==='g':T==='panneau'||T==='grille'&&!S.large||M==='nuit'), SL=side&&PS==='g', TOPS=IMG&&!FR&&!side&&!HB&&!SW&&!BB&&(PS==='h'||T==='axe'&&!PS), GH;
  var iw=side?(big?150:96):big?(S.large?330:250):130, ih=side?iw*.8:big?(S.large?210:168):90, MW=T==='axe'?Math.min(R-L,Math.max(330,KW+176*Z)):T==='grille'&&!S.large?Math.min(R-L,KW+150*Z):R-L, ML=CX-MW/2, MR=CX+MW/2, TC=T!=='panneau'&&!S.left, tS=S.low?100:T==='cahier'||T==='panneau'?66:78, tP=0; if(OB){ ts*=OB.sz||1; if(OB.al) TC=OB.al==='center'; } TAL=OB&&OB.al||(TC?'center':'left'); if(FR&&!SOLO){ y=tS-ts; seg(ts*1.6+(yieldT?20:4)); tP=y+ts; }
  tw=OB?R-L:T==='axe'?Math.min(R-L,MW+40):T==='panneau'||M==='nuit'?R-L-(side?iw+20:0):T==='liste'?R-L:R-L-(side?(TC?iw*2+30:iw+20):0); bkTF(doc,F,'bold',N); for(;ts>13;ts-=1){ doc.setFontSize(ts); TL=doc.splitTextToSize(N,tw*(ts*.64)/(ts*.64+(S.sp||0))); if(TL.length<=2&&N.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=tw*(ts*.64)/(ts*.64+(S.sp||0)); })) break; } TL=bkdBal(doc,N,tw*(ts*.64)/(ts*.64+(S.sp||0))).slice(0,3);
  y=HB?HB+(T==='panneau'?20:S.k==='cosmos'?2:18)+ts*(S.left?.86:1):(S.low?100:T==='cahier'?66:T==='panneau'?66:78)+(drop||0); if(tP) y=tP; GH=y-ts; if(REC&&T==='panneau') REC.pan=1; if(TOPS) y+=ih+22; if(T==='panneau') PY=y+(TL.length-1)*ts*1.14+(yieldT?30:18); if(side&&T==='panneau') PY=Math.max(PY,34+ih+14); if(!probe&&!drop&&!OB) chrome(); if(OB) y=OB.y+ts; if(REC){ REC.z=Z0; REC.ls=BKD_LS; REC.fp=FP; } if(!OB||OB.k==='t'){
  if(FR){ pic('r',FR.x,FR.y,FR.w,FR.h,FR.x>8&&FR.y>8&&FR.x+FR.w<PW-8&&FR.y+FR.h<PH-8); if(FRN&&!SOLO&&!probe&&!window.FICHE_NONUM&&!SIDE&&T!=='panneau'){ ft('normal',9.5/Z); col(INK); doc.text(String(pg),R0,34,{align:'right'}); } if(SOLO){ next(); pf=-1; y=T==='panneau'?66:78; if(S.low) y=100; if(T==='panneau') PY=y+(TL.length-1)*ts*1.14+(yieldT?30:18); } }
  if(HB){ if(INS) pic('h',L,36,R-L,HB-36,1); else pic('h',0,0,XR,HB); if(S.k!=='cosmos'&&S.trait){ doc.setFillColor.apply(doc,P[S.trait]); doc.rect(0,HB,XR,3,'F'); } if(S.foot==='haut'&&!probe&&!window.FICHE_NONUM){ ft('bold',8/Z); col(INK); doc.text(String(pg),CX,PH-28,{align:'center'}); } } if(SW){ pic('c',SG?0:XR-SW,0,SW+(SG||SIDE?0:1),PH); if(S.trait){ doc.setFillColor.apply(doc,P[S.trait]); doc.rect(SG?SW:XR-SW-3,0,3,PH,'F'); } if(!probe&&!window.FICHE_NONUM&&!SIDE&&S.foot!=='haut'&&(!SG||S.foot==='gauche')&&T!=='panneau'){ ft('normal',9.5/Z); col(INK); doc.text(String(pg),SG?R:L,PH-36,{align:SG?'right':'left'}); } }
  if(BB){ if(!big) pic('s',CX-120,PH-BB+4,240,BB-66,1); else if(INS) pic('b',L,PH-BB,R-L,BB-50,1); else { pic('b',0,PH-BB,XR,BB); if(S.k!=='cosmos'&&S.trait){ doc.setFillColor.apply(doc,P[S.trait]); doc.rect(0,PH-BB-3,XR,3,'F'); } if(!probe&&!window.FICHE_NONUM&&!SIDE&&S.foot!=='haut'){ ft('normal',9.5/Z); col(INK); doc.text(String(pg),R,34,{align:'right'}); } } }
  if(TOPS) pic('s',TC?CX-iw/2:L,GH,iw,ih,1); if(side) pic('s',SL?L:R-iw,T==='panneau'?34:40,iw,ih,1);
  if(TC&&!OB&&T!=='panneau'&&!(M==='nuit'&&side)) tag('t',CX-tw/2,CX+tw/2); else if(M==='nuit'&&side&&!OB) tag('t',SL?L+iw+20:L,SL?R:R-iw-20); else tag('t',L,R); var TX=OB?(TAL==='left'?L:TAL==='right'?R:CX):T==='panneau'||S.left?(SL?L+iw+20:L):M==='nuit'&&side?(SL?L+iw+20+R:L+R-iw-20)/2:CX, ty=y, GW=Math.min(170,(R-L)/2-(side?iw+14:0)); if(M==='gouter') line(CX-GW,y-ts-8,CX+GW,y-ts-8,.7,P.sep);
  TL.forEach(function(t,i){ bkTF(doc,F,S.two&&i?'normal':'bold',t); doc.setFontSize(ts); col(tc); var w=bkdSp(doc,t,TX,y,S.sp||0,TAL); if(S.large){ var ux=TAL==='left'?TX:TAL==='right'?TX-w:TX-w/2; line(ux,y+3.4,ux+w,y+3.4,1); } y+=ts*1.14; }); hit('name',TC?TX-tw/2:TX,ty-ts,tw,y-ty+4,{v:f.name}); y-=ts*1.14;
  if(M==='gouter'){ y+=ts*.62; line(CX-GW,y,CX+GW,y,.7,P.sep); y+=4; } if(M==='nuit'){ y+=16; line(SL?L+iw+20:L,y,side&&!SL?R-iw-20:R,y,.9); y+=2; }
  if(S.hand&&!probe){ bkTF(doc,F,'bold',TL[TL.length-1]); doc.setFontSize(ts); bkvStroke(doc,TX+2,y+14,Math.min(R-L,doc.getTextWidth(TL[TL.length-1])+8),P.acc,2.6); } if(S.vif) y+=S.hand?12:7; if(yieldT){ y+=(T==='axe'?15:16); if(S.up&&T==='axe'){ ft('bold',7.4/Z); col(INK); doc.text(yieldT.toUpperCase(),TX,y,{align:TAL}); } else { ft(T==='duo'?'italic':'normal',10/Z); col(T==='duo'||T==='panneau'?G:INK); doc.text(yieldT,TX,y,{align:TAL}); } } tag('');
  if(IMG&&!FR&&!side&&!TOPS&&!HB&&!SW&&!BB){ y+=14; pic('s',TC?CX-iw/2:L,y,iw,ih,1); y+=ih; } if(side) y=Math.max(y,(T==='panneau'?34:40)+ih); if(T==='panneau') y=PY; if(REC) REC.py=PY; }

  // ── recette autour d'un axe ──
  function axe(l,r,full){
    var gap=9*Z, ax=r-KW, vert=M==='ble', top; function heads(){ if(K.length<2) return; ft('normal',7.4); col(G); K.forEach(function(k,i){ doc.text(cut(k.h,k.w-4),ax+gap+off(i),y+8*Z); }); y+=10*Z; } function off(i){ var o=0; for(var j=0;j<i;j++) o+=K[j].w; return o; }
    tag('i',l,r); line(l,y,r,y,1.3); y+=3; heads(); top=y; function axis(){ line(ax,top+3,ax,y+3,.8); }
    f.sections.forEach(function(s,si){ if(si>0){ y+=8*Z; need(30); ft('bold',9.4); col(INK); doc.text(s.title,ax-gap,y+H,{align:'right'}); y+=H; }
      s.rows.forEach(function(r0){ ft('normal',9.6); var nl=doc.splitTextToSize(r0.name,ax-gap-l); if(y+nl.length*H+4>BOT||spl(nl.length*H+4)){ axis(); if(spl(nl.length*H+4)) jump(); else next(); heads(); top=y; } var by=y+H; col(INK); nl.forEach(function(t,j){ doc.text(t,ax-gap,by+j*H,{align:'right'}); }); K.forEach(function(k,i){ ft(k.b||K.length===1?'bold':'normal',9.6); col(k.g?G:INK); doc.text(k.v(r0),ax+gap+off(i),by); if(k.q&&si===0&&r0.ix!=null) hit('qty',ax+gap+off(i)-5,y+2,k.w-4,H+1,{i:r0.ix,v:r0.qty}); }); see(r0,ax+gap+off(K.length)+2,by); y+=nl.length*H; });
      if(s.main&&!(K.length===1&&s.rows.length<2)){ y+=4*Z; var by=y+H; ft('bold',9.6); col(INK); doc.text('Total',ax-gap,by,{align:'right'}); K.forEach(function(k,i){ ft('bold',9.6); col(INK); doc.text(k.t(s),ax+gap+off(i),by); }); y+=H; } }); axis(); y+=9*Z;
    if(full) return; axeS(l,r); }
  function axeS(l,r){ var gap=9*Z, vert=M==='ble', S2=ST.concat(AL), lx=l+Math.min(118*Z,(r-l)*.36), t2; if(FR){ TG='rule'; seg(44); l=ML; r=MR; lx=l+Math.min(118*Z,(r-l)*.36); } tag('m',l,r); if(S2.length||RICH.length){ need(OB?20:40); if(!OB||OB.k!=='a') line(l,y,r,y,1.1); y+=4; } var P0=pg, Y0=y; t2=y;
    function row(q){ var a=q===AL[0], ll, tl=[]; ft('bold',9.2); ll=doc.splitTextToSize(q[2]?q[1][0]:q[0],lx-l-gap); ft('normal',9.2); if(!q[2]) q[1].forEach(function(t){ tl=tl.concat(doc.splitTextToSize(t,r-(q[0]?lx+gap:lx+gap))); }); if(a&&RICH.length){ rich(l,r); y+=6*Z; } if(a){ hitP(P0,Y0,l,r); tag('a',l,r); } var n=Math.max(ll.length,tl.length); for(var i=0;i<n;i++){ if(y+H>BOT){ if(vert&&!FR&&!RICH.length) line(lx,t2+3,lx,y+3,.8); next(); t2=y; } y+=H; if(ll[i]&&(q[0]||q[2])){ ft('bold',9.2); col(INK); doc.text(ll[i],lx-gap,y,{align:'right'}); } if(tl[i]){ ft('normal',9.2); col(INK); doc.text(tl[i],lx+gap,y); } } y+=1.6*Z; }
    S2.forEach(function(q){ if(!FR) return row(q); function set(){ l=ML; r=MR; lx=l+Math.min(118*Z,(r-l)*.36); } var h, hp=window.BK_HITS; TG=q; geo(L0,R0); set(); window.BK_HITS=null; try{ h=mes(function(){ var R1=RICH; RICH=[]; try{ row(q); } finally{ RICH=R1; } }); } finally{ window.BK_HITS=hp; } seg(h); set(); var ya=y, pa=pg; row(q); if(vert&&!RICH.length) line(lx,(pg===pa?ya:t2)+1,lx,y+1,.8); });
    if(!AL.length){ rich(l,r); hitP(P0,Y0,l,r); } if(vert&&!FR&&!RICH.length&&S2.length) { tag(''); line(lx,t2+3,lx,y+3,.8); } tag(''); y+=8*Z; if(!OB||OB.k==='a'||!alT) line(l,y,r,y,1.3);
  }
  function hitP(p,y0,l,r){ if(!f.process.length) return; var c=pg; if(p===pg) hit('proc',l-6,y0-2,r-l+12,y-y0+10); else hit('proc',l-6,56,r-l+12,y-46); }
  // ── étapes les unes sous les autres ──
  var AM=OB&&OB.al?{center:'centre',left:'ligne'}[OB.al]||'':'';
  function steps(l,r,mode,list){ mode=AM||mode; if(list===AL) tag('a',l,r); else tag('m',l,r); if(!FR) return list.forEach(function(q){ step1(l,r,mode,q); }); var a=l-L, z=R-r; list.forEach(function(q){ TG=q; geo(L0,R0); var h=mes(function(){ step1(L+a,R-z,mode,q); }); seg(BJ&&h>90?40:h); step1(L+a,R-z,mode,q); }); }
  function step1(l,r,mode,q){ (function(){ var lb=q[2]?q[1][0]:q[0]; if(q[2]){ y+=6*Z; need(26); y+=H; ft('bold',9.8); col(INK); doc.text(lb,l,y); return; }
      if(mode==='bloc'){ if(lb){ y+=5*Z; need(28*Z); y+=H*1.04; ft('bold',9.8); col(INK); doc.text(lb+' :',l,y); } q[1].forEach(function(t){ ft('normal',9.8); doc.splitTextToSize(t,r-l).forEach(function(x){ need(H); y+=H*1.02; ft('normal',9.8); col(INK); doc.text(x,l,y); }); }); return; }
      if(mode==='main'){ if(lb){ y+=4*Z; need(34*Z); y+=15*Z; doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(21*Z); col(P.acc); while(doc.getTextWidth(lb)>r-l&&doc.getFontSize()>9) doc.setFontSize(doc.getFontSize()-.5); doc.text(lb,l,y); y+=1.5*Z; } q[1].forEach(function(t){ ft('normal',9.6); doc.splitTextToSize(t,r-l).forEach(function(x){ need(H); y+=H; ft('normal',9.6); col(INK); doc.text(x,l,y); }); }); return; }
      if(mode==='centre'){ q[1].forEach(function(t,i){ t=(lb&&!i?lb+' : ':'')+t; ft('normal',9.8); doc.splitTextToSize(t,r-l).forEach(function(x){ need(H); y+=H*1.12; ft('normal',9.8); col(INK); doc.text(x,(l+r)/2,y,{align:'center'}); }); }); return; }
      (q[1].length?q[1]:['']).forEach(function(t,i){ var h=!i&&lb?lb+' : ':'', x=0; ft('bold',9.6); if(h) x=doc.getTextWidth(h); need(H); y+=H*1.05; if(h){ ft('bold',9.6); col(S.tbl==='lignes'?P.acc:INK); doc.text(h,l,y); } var ln=''; ft('normal',9.6); function put(){ ft('normal',9.6); col(INK); doc.text(ln,l+x,y); } t.split(/\s+/).forEach(function(m){ var z=ln?ln+' '+m:m; if(ln&&x+doc.getTextWidth(z)>r-l){ put(); need(H); y+=H*1.02; x=0; ln=m; } else ln=z; }); if(ln) put(); }); y+=2.4*Z; })(); }
  // ── tableau à filets ──
  function grid(l,r){ tag('i',l,r); var th=T==='cahier', h=(th?13.4:15.6)*Z, bw=th?.5:.6, x0=r-KW; K.forEach(function(k){ k.x=x0; x0+=k.w; }); function box(hh){ doc.setDrawColor.apply(doc,INK); doc.setLineWidth(bw); doc.rect(l,y,r-l,hh,'S'); K.forEach(function(k){ doc.line(k.x,y,k.x,y+hh); }); } function mid(k,t,by){ doc.text(cut(t,k.w-3),k.x+k.w/2,by,{align:'center'}); }
    function head(){ if(th){ doc.setFillColor(0,0,0); doc.rect(l,y,K[0].x-l,h,'F'); } ft('bold',9.4); col(th?[255,255,255]:S.large?INK:BL); if(S.large||th) doc.text('Ingrédients',l+5,y+h*.7); else doc.text('Ingrédients',(l+K[0].x)/2,y+h*.7,{align:'center'}); K.forEach(function(k){ ft('bold',9.4); col(S.large||th?INK:RED); mid(k,k.h,y+h*.7); }); box(h); y+=h; }
    head(); f.sections.forEach(function(s,si){ s.rows.forEach(function(r0,i){ var nb=!S.large&&!th; ft(nb?'bold':'normal',9.6); var nl=doc.splitTextToSize(r0.name,K[0].x-l-9), rh=h+(nl.length-1)*11*Z; if(y+rh>BOT||spl(rh)){ if(spl(rh)) jump(); else next(); head(); } if(th&&i%2===0){ doc.setFillColor.apply(doc,P.alt); doc.rect(l,y,r-l,rh,'F'); } ft(nb?'bold':'normal',9.6); col(nb?BL:INK); nl.forEach(function(t,j){ doc.text(t,l+5,y+h*.7+j*11*Z); }); K.forEach(function(k){ ft('normal',9.6); col(INK); mid(k,k.v(r0),y+h*.7); if(k.q&&si===0&&r0.ix!=null) hit('qty',k.x,y,k.w,rh,{i:r0.ix,v:r0.qty}); }); see(r0,r+5,y+h*.7); box(rh); y+=rh; });
      if(!s.main) return; need(h); if(th){ doc.setFillColor(0,0,0); doc.rect(l,y,K[0].x-l,h,'F'); } ft('bold',9.6); col(th?[255,255,255]:S.large?INK:BL); doc.text('Total',l+5,y+h*.7); K.forEach(function(k){ ft('bold',9.6); col(th||!S.large?RED:INK); mid(k,k.t(s),y+h*.7); }); box(h); y+=h; }); }
  function qf(k){ if(k.p){ ft('normal',8.2); col(G); return; } if(S.hand){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(18.5*Z); col(P.acc); } else { ft(k.b?'bold':'normal',9.6); col(INK); } }
  // ── deux colonnes : recette à gauche, méthode à droite ──
  function duo(l,r,part){
    var wide=K.length>3||CO.length>1, stk=!wide&&(!!part||r-l<390); if(wide&&part!==2){ y+=14; axe(CX-Math.min(r-l,KW+190*Z)/2,CX+Math.min(r-l,KW+190*Z)/2,true); y+=10; }
    var Kd=K.filter(function(k){ return k.q||k.b||k.p; }), qw=Kd.map(function(k){ qf(k); return Math.max.apply(null,f.sections[0].rows.map(function(x){ return doc.getTextWidth(k.v(x)); }).concat([20*Z,doc.getTextWidth(k.t(f.sections[0]))]))+9*Z; }), QW=qw.reduce(function(a,b){ return a+b; },0), cw=stk?r-l:Math.min((r-l)*.5,Math.max((r-l)*.36,QW+Math.max(104*Z,bkdWord(doc,f.sections[0].rows,ft)+3))), mx=wide||stk?l:l+cw+24, p0=pg, y0=y+(T==='panneau'?24:S.vif?36:26), pA, yA;
    function head(t,x,x2){ if(S.hand){ if(t!=='Allergènes'){ y-=9*Z; return; } } if(S.vif){ if(S.hand) ft('bold',9.8); else { bkTF(doc,F,'bold',t); doc.setFontSize(14.5*Z); } col(S.hand?INK:P.acc); doc.text(t,x,y); y+=(S.hand?2:6)*Z; return; } var a=T==='panneau'||M==='nuit'?t.toUpperCase():t; ft('bold',M==='nuit'?10:9.8); col(INK); if(AM==='centre'){ bkdSp(doc,a,(x+x2)/2,y,M==='nuit'?1:0,'center'); y+=5*Z; return; } var w=bkdSp(doc,a,x,y,M==='nuit'?1:0); if(T==='panneau') line(x+w+8,y-3.2,x2,y-3.2,.8); y+=5*Z; }
    if(part!==2) y=y0; if(!wide&&part!==2){ tag('i',l,l+cw); head('Ingrédients',l,l+cw); if(Kd.length>1){ y+=H*.92; ft('normal',7.6); col(G); var hx=l; Kd.forEach(function(k,i){ doc.text(k.h,hx,y); hx+=qw[i]; }); y+=1.5*Z; }
      f.sections.forEach(function(s,si){ if(si>0){ y+=H; ft('bold',9.6); col(INK); doc.text(s.title,l,y+4); y+=6; } s.rows.forEach(function(r0){ ft('normal',9.6); var nl=doc.splitTextToSize(r0.name,cw-QW); need(nl.length*H); var by=y+H*1.06, x=l; Kd.forEach(function(k,i){ qf(k); doc.text(k.v(r0),x,by); if(k.q&&si===0&&r0.ix!=null) hit('qty',x-4,y+2,qw[i],H+1,{i:r0.ix,v:r0.qty}); x+=qw[i]; }); ft('normal',9.6); col(INK); nl.forEach(function(t,j){ doc.text(t,x,by+j*H); }); see(r0,x+doc.getTextWidth(nl[nl.length-1])+6,by+(nl.length-1)*H); y+=nl.length*H*1.06; });
        if(s.main){ y+=5*Z; need(H*2); y+=H; ft('bold',9.6); col(INK); var x=l; Kd.forEach(function(k,i){ if(S.hand) qf(k); doc.text(k.t(s),x,y); x+=qw[i]; }); ft('bold',9.6); col(INK); doc.text('Total',x,y); if(!NP){ y+=H*1.3; ft('normal',9.2); doc.text('Coût : '+fiT(s),l,y); } } });
      if(alT){ tag('a',l,l+cw); y+=(S.vif?24:14)*Z; need(30*Z); y+=4; head('Allergènes',l,l+cw); ft('normal',9.4); doc.splitTextToSize(alT,cw).forEach(function(t){ need(H); y+=H; col(INK); doc.text(t,l,y); }); } }
    if(part===1) return; pA=pg; yA=y; if(!wide&&!stk){ pg=p0; bot(); if(!probe) doc.setPage(pg); y=y0; } else y+=stk?30*Z:14; var SM=wide?ST.concat(AL):ST; if(SM.length||RICH.length){ if(FR&&part){ TG='meth'; geo(L0,R0); seg(44); l=mx=L; r=R; } tag('m',mx,r); var P0=pg, Y0=y-10; head('Méthode',mx,r); y+=1; steps(mx,r,S.hand?'main':'ligne',SM); if(FR&&part) rich(L,R); else rich(mx,r); hitP(P0,Y0,mx,r); } if(pg<pA||pg===pA&&y<yA){ pg=pA; bot(); y=yA; if(!probe) doc.setPage(pg); }
    if(OB) return; y+=8; if(FR&&part) notes(L,R); else notes(l,r);
  }
  function duo2(l,r){
    var s=f.sections[0], Kd=K.filter(function(k){ return k.q||k.b||k.p; }), n=Math.ceil(s.rows.length/2), cw=(r-l-22)/2, qw=Kd.map(function(k){ qf(k); return Math.max.apply(null,s.rows.map(function(x){ return doc.getTextWidth(k.v(x)); }).concat([20*Z]))+9*Z; }), QW=qw.reduce(function(a,b){ return a+b; },0), y0, y1=0; tag('i',l,r);
    y+=T==='panneau'?22:S.vif?32:M==='nuit'?30:26; if(!S.hand){ var a=T==='panneau'||M==='nuit'?'INGRÉDIENTS':'Ingrédients'; if(S.vif){ bkTF(doc,F,'bold',a); doc.setFontSize(14.5*Z); col(P.acc); doc.text(a,l,y); } else { ft('bold',M==='nuit'?10:9.8); col(INK); bkdSp(doc,a,l,y,M==='nuit'?1:0); } y+=4*Z; } y0=y;
    [0,1].forEach(function(c){ y=y0; s.rows.slice(c*n,c*n+n).forEach(function(r0){ ft('normal',9.6); var nl=doc.splitTextToSize(r0.name,cw-QW), by=y+H*1.06, x=l+c*(cw+22); Kd.forEach(function(k,i){ qf(k); doc.text(k.v(r0),x,by); if(k.q&&r0.ix!=null) hit('qty',x-4,y+2,qw[i],H+1,{i:r0.ix,v:r0.qty}); x+=qw[i]; }); ft('normal',9.6); col(INK); nl.forEach(function(t,j){ doc.text(t,x,by+j*H); }); see(r0,x+doc.getTextWidth(nl[nl.length-1])+6,by+(nl.length-1)*H); y+=nl.length*H*1.06; }); y1=Math.max(y1,y); });
    y=y1+4*Z+H; ft('bold',9.6); col(INK); var tt='Total : '+Kd.map(function(k){ return k.t(s); }).filter(Boolean).join(' / '); doc.text(tt,l,y); if(!NP){ var tx=l+doc.getTextWidth(tt)+16; ft('normal',9.2); doc.text('Coût : '+fiT(s),tx,y); }
    if(alT){ tag('a',l,r); y+=H*.4; var hd='Allergènes : '; ft('bold',9.2); var hw=doc.getTextWidth(hd), wl=[], ln=''; ft('normal',9.2); alT.split(/\s+/).forEach(function(m){ var z=ln?ln+' '+m:m; if(ln&&doc.getTextWidth(z)>r-l-(wl.length?0:hw)){ wl.push(ln); ln=m; } else ln=z; }); wl.push(ln); wl.forEach(function(t,i){ y+=H; if(!i){ ft('bold',9.2); col(INK); doc.text(hd,l,y); } ft('normal',9.2); col(INK); doc.text(t,l+(i?0:hw),y); }); }
    y+=4;
  }
  // ── lignes pleine largeur : quantité en couleur, filet sous chaque ingrédient ──
  function lignes(l,r,part){ var A=K.filter(function(k){ return !k.g; }), B=K.filter(function(k){ return k.g; }), aw=A.map(function(k){ ft('bold',10.6); return Math.max.apply(null,f.sections[0].rows.map(function(x){ return doc.getTextWidth(k.v(x)); }).concat([(CO.length>1?56:44)*Z,doc.getTextWidth(k.t(f.sections[0]))]))+16*Z; }), nx=l+aw.reduce(function(a,b){ return a+b; },0), bx=r-B.reduce(function(s,k){ return s+k.w; },0), rh=15.4*Z;
    if(part!==2){ tag('i',l,r); if(K.length>1){ ft('normal',7.6); col(INK); var hx=l; A.forEach(function(k,i){ doc.text(cut(k.h,aw[i]-6),hx,y+8*Z); hx+=aw[i]; }); hx=bx; B.forEach(function(k){ hx+=k.w; doc.text(k.h,hx,y+8*Z,{align:'right'}); }); y+=11*Z; }
    f.sections.forEach(function(s,si){ if(si>0){ y+=10*Z; need(40); ft('bold',11); col(INK); y+=12*Z; doc.text(s.title,l,y); y+=3*Z; }
      s.rows.forEach(function(r0){ ft('normal',10.6); var nl=doc.splitTextToSize(r0.name,bx-nx-8), h=rh+(nl.length-1)*12*Z; need(h); var x=l; A.forEach(function(k,i){ ft('bold',10.6); col(P.acc); doc.text(k.v(r0),x,y+11*Z); if(k.q&&si===0&&r0.ix!=null) hit('qty',x-4,y+1,aw[i]-6,rh-2,{i:r0.ix,v:r0.qty}); x+=aw[i]; }); ft('normal',10.6); col(INK); nl.forEach(function(t,j){ doc.text(t,nx,y+11*Z+j*12*Z); }); see(r0,nx+doc.getTextWidth(nl[nl.length-1])+8,y+11*Z+(nl.length-1)*12*Z); x=bx; B.forEach(function(k){ ft('normal',10); x+=k.w; col(INK); doc.text(k.v(r0),x,y+11*Z,{align:'right'}); }); y+=h; line(l,y,r,y,.9); });
      if(s.main){ need(rh); var x=l; A.forEach(function(k,i){ ft('bold',10.6); col(P.acc); doc.text(k.t(s),x,y+12*Z); x+=aw[i]; }); ft('bold',10.6); col(INK); doc.text('Total',nx,y+12*Z); x=bx; B.forEach(function(k){ x+=k.w; doc.text(k.t(s),x,y+12*Z,{align:'right'}); }); y+=rh+4*Z; } }); } if(part===1) return;
    y+=16*Z; var P4=pg, Y4=y, sx=Math.min(nx,l+110*Z), d=sx-l; function go(fn){ if(FR) fn(L+d,R); else fn(sx,r); } go(function(a,z){ steps(a,z,'ligne',ST); }); go(rich); hitP(P4,Y4,sx,r); go(function(a,z){ steps(a,z,'ligne',AL); }); go(notes); }
  // un bloc seul
  if(OB){ if(OB.k!=='t'){ y=OB.y; part(OB.k); } tag(''); if(pg!==last&&!probe) doc.setPage(last); return {y:y,pages:last,pg:pg}; }
  function lst(){ tag('i',L,R); if(CO.length){ ft('normal',8.4); col(G); y+=H; doc.text(K.filter(function(k){ return k.q||k.b; }).map(function(k){ return k.h; }).join(' / '),CX,y,{align:'center'}); }
    f.sections.forEach(function(s,si){ s.rows.forEach(function(r0){ need(H*1.5); y+=H*1.46; var vs=K.filter(function(k){ return !k.g; }), ex=K.filter(function(k){ return k.g; }).map(function(k){ return k.v(r0); }).filter(Boolean).join('   '); ft('bold',10); var a=r0.name+' : ', wa=doc.getTextWidth(a); ft('normal',10); var wb=vs.reduce(function(z,k,i){ return z+doc.getTextWidth((i?' / ':'')+k.v(r0)); },0), we=ex?doc.getTextWidth('    '+ex):0, x=Math.max(L,CX-(wa+wb+we)/2); if(wa+wb+we>R-L){ ft('bold',10); col(INK); var al1=doc.splitTextToSize(a.trim(),R-L); al1.forEach(function(t,j){ if(j){ need(H*1.2); y+=H*1.2; } if(j===al1.length-1){ a=t+' '; wa=doc.getTextWidth(a); if(wa+wb+we>R-L){ doc.text(t,CX,y,{align:'center'}); need(H*1.2); y+=H*1.2; a=''; wa=0; } } else doc.text(t,CX,y,{align:'center'}); }); x=Math.max(L,CX-(wa+wb+we)/2); } ft('bold',10); col(INK); if(a) doc.text(a,x,y); x+=wa; vs.forEach(function(k,i){ ft('normal',10); if(i){ col(INK); doc.text(' / ',x,y); x+=doc.getTextWidth(' / '); } col(k.b?RED:INK); var t=k.v(r0); doc.text(t,x,y); if(k.q&&si===0&&r0.ix!=null) hit('qty',x-4,y-H,doc.getTextWidth(t)+8,H+4,{i:r0.ix,v:r0.qty}); x+=doc.getTextWidth(t); }); if(ex){ col(G); doc.text(ex,x+doc.getTextWidth('    '),y); x+=we; } see(r0,x+8,y); });
      if(s.main){ y+=H*1.6; ft('bold',10); col(INK); doc.text('Total : '+K.filter(function(k){ return k.h!=='%'; }).map(function(k){ return k.t(s); }).join(' / '),CX,y,{align:'center'}); } }); }
  function part(k){
    var mo=T==='grille'&&!S.large?'bloc':T==='liste'?'centre':'ligne';
    if(k==='i'){ alT=''; if(T==='lignes') lignes(L,R,1); else if(T==='axe') axe(L,R,true); else if(T==='duo'||T==='panneau') duo(L,R,1); else if(T==='grille'||T==='cahier') grid(L,R); else lst(); return; }
    if(k==='a'){ if(!alT) return; if(T==='axe'&&!AM){ ST=[]; RICH=[]; axeS(L,R); } else if((T==='duo'||T==='panneau')&&!AM){ var ha=T==='panneau'||M==='nuit'?'ALLERGÈNES':'Allergènes'; y+=10; if(S.vif&&!S.hand){ bkTF(doc,F,'bold',ha); doc.setFontSize(14.5*Z); col(P.acc); } else { ft('bold',M==='nuit'?10:9.8); col(INK); } var wa=bkdSp(doc,ha,L,y,M==='nuit'?1:0); if(T==='panneau') line(L+wa+8,y-3.2,R,y-3.2,.8); y+=5*Z; ft('normal',9.4); doc.splitTextToSize(alT,R-L).forEach(function(t){ y+=H; col(INK); doc.text(t,L,y); }); } else steps(L,R,mo,AL); return; }
    if(k==='n'){ notes1(L,R,T==='liste'); return; } if(!ST.length&&!RICH.length) return;
    if(T==='axe'&&!AM){ AL=[]; axeS(L,R); } else if(T==='duo'||T==='panneau') duo(L,R,2); else { if(T==='liste'){ y+=12; ft('normal',11.5); col(RED); doc.text('Méthode :',Math.max(14,L-30),y); y+=2; } steps(L,R,mo,ST); rich(L,R); }
  }
  if(!probe&&window.BKW&&BKW.on) BKW.fi.push({p:pg,f:f,jp:JP,bsd:BSD,fr:FR,L:L,R:R,ML:ML,MR:MR,Z:Z,H:H,K:K,KW:KW,CO:CO,ST:ST,RICH:RICH,alT:alT,nt:nt,yieldT:yieldT,TL:TL,ts:ts,tc:tc,ty:ty,y:y,TC:TC,TX:TX,NP:NP,side:side?iw:0,SL:SL,bot:PH-BOT1,INK:INK,BL:BL,RED:RED,G:G,wd:function(t,st,sz,h){ if(h){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(sz*Z); } else ft(st,sz); return doc.getTextWidth(String(t)); }});
  if(T==='lignes'){ y+=20; if(FR){ blk('t',function(){ lignes(L,R,1); }); lignes(L,R,2); } else lignes(L,R); }
  else if(T==='axe'){ y+=14; if(FR){ blk('t',function(){ axe(ML,MR,true); }); axeS(ML,MR); } else axe(ML,MR); notes(ML,MR); }
  else if(T==='duo'||T==='panneau'){ if(!FR) duo(L,R); else { TG='t'; geo(L0,R0); var hd=mes(function(){ duo(L,R); }), hi=mes(function(){ duo(L,R,1); }), one2=f.sections.length===1&&f.sections[0].rows.length>2&&K.length<=3&&CO.length<2; if(clear(hd)){ seg(hd); f.stk=0; duo(L,R); } else if(BJ&&!clear(hi)){ f.stk=1; if(one2&&clear(mes(function(){ duo2(L,R); }))){ TG='t'; duo2(L,R); duo(L,R,2); } else if(FR.y-FG-y>=112*Z){ SPL=1; duo(L,R,1); duo(L,R,2); } else { seg(hd); f.stk=0; duo(L,R); } } else { f.stk=1; blk('t',function(){ duo(L,R,1); }); duo(L,R,2); } } }
  else if(T==='grille'){ y+=22; var gl=S.large?L:side?Math.max(L,Math.min(CX-MW/2,R-iw-20-MW)):CX-MW/2; if(FR) blk('t',function(){ var g=S.large?L:ML; grid(g,g+MW); }); else grid(gl,gl+MW); y+=6; var P1=pg, Y1=y; steps(L,R,S.large?'ligne':'bloc',ST); rich(L,R); hitP(P1,Y1,L,R); y+=S.large?4:0; steps(L,R,S.large?'ligne':'bloc',AL); y+=6; notes(L,R); }
  else if(T==='cahier'){ y+=12; blk('t',function(){ grid(L,R); }); y+=4; var P2=pg, Y2=y; steps(L,R,'ligne',ST); rich(L,R); hitP(P2,Y2,L,R); steps(L,R,'ligne',AL); notes(L,R); }
  else { y+=12; blk('t',lst);
    if(ST.length||RICH.length){ y+=H*2.4; TG='meth'; seg(40); need(40); ft('normal',11.5); col(RED); tag('m',L+30,R-30); doc.text('Méthode :',L,y); var P3=pg, Y3=y-10; y+=2; steps(L+30,R-30,'centre',ST); rich(L,R); hitP(P3,Y3,L,R); } if(alT){ y+=6; steps(L+30,R-30,'centre',AL); } y+=4; notes(L+40,R-40,true); }
  tag(''); if(REC){ REC.so=SOLO?1:0; REC.np=last-FP+1; } if(pg!==last&&!probe) doc.setPage(last); hit('end',L0,y,R0-L0,1,{bot:BOT}); if(FR&&!probe&&window.BKW&&BKW.frp) for(var fi=FP;fi<=doc.getNumberOfPages();fi++) BKW.frp[fi]=BKW.frp[fi]||1; return {y:y,pages:last,first:pg,sw:SW,solo:SOLO,spl:SPL,gap:JP.reduce(function(m,j){ return Math.max(m,j.h); },0)};
}
(function(){
  var _f=ficheDrawPDF; ficheDrawPDF=function(doc,F,f,first){
    if(!BK_ST||!BK_ST.tbl) return _f.apply(this,arguments); if(f.ly&&f.ly.b) return bklDraw(doc,F,f,first); var z=bkdZoom(doc,F,f), d=0;
    if(BK_ST.low&&!f.fr&&!f.bb&&!f.hb&&f.ps!=='g'&&f.ps!=='d'){ var X=bkdProbe(doc), r=bkdFiche(X,F,f,true,z,true); if(X.__n()===1) { d=Math.max(0,Math.min(210,841.89-66-r.y)); for(;d>0;d=d>20?d-20:0){ X=bkdProbe(doc); bkdFiche(X,F,f,true,z,true,d); if(X.__n()===1) break; } } }   // recette posée en bas de page
    if(d>0){ if(!first) doc.addPage(); bkdChrome(doc,F,54,541,(f.cat||'').trim(),window.FICHE_NONUM?0:doc.getNumberOfPages()); try{ return bkdFiche(doc,F,f,true,z,false,d); } finally{ BKD_LS=1; } }
    try{ return bkdFiche(doc,F,f,first,z); } finally{ BKD_LS=1; } };
  var _c=bksChrome; bksChrome=function(doc,F,L,R,label,num){ if(BK_ST&&BK_ST.tbl) return bkdChrome(doc,F,L,R,label,num); return _c.apply(this,arguments); };
  var _b=bkFiche; bkFiche=function(b,r,it,pdf){ var f=_b.apply(this,arguments); f.pctOn=bksPct(b); f.inBook=true; return f; };
})();
function bkdProbe(doc){ var pg=1, keep=/^(getTextWidth|splitTextToSize|setFont|setFontSize|getFont.*|getImageProperties|addFileToVFS|addFont|getStringUnitWidth|getLineHeight.*)$/, X=new Proxy(doc,{get:function(t,k){ if(k==='__n') return function(){ return pg; }; var v=t[k]; if(k==='addPage') return function(){ pg++; return X; }; if(k==='getNumberOfPages') return function(){ return pg; }; if(typeof v!=='function') return v; if(keep.test(k)) return function(){ var z=v.apply(t,arguments); return z===t?X:z; }; return function(){ return X; }; },set:function(t,k,v){ t[k]=v; return true; }}); return X; }
// pourcentages : affichés d'office dans les tableaux, au choix dans les styles de livre
function bksPct(b){ var v=b&&b.show&&b.show.pct; if(v===true||v===false) return v; var t=bksDef(b).tbl; return !t||t==='grille'||t==='cahier'; }

// ══ GALERIE ET « MES STYLES » ══════════════════════════════════════════
var BKD_WEB={};
function bkdWeb(k){ var x=(BKD_FAM[k]||[])[1]; if(!x||BKD_WEB[k]||!window.FontFace) return; BKD_WEB[k]=1; try{ var f=new FontFace('bk-'+k,'url(data:font/ttf;base64,'+BK_FONTS[x]+')'); document.fonts.add(f); f.load().catch(function(){}); }catch(e){} }
(function(){
  var _t=bksThumb; bksThumb=function(s){
    var im=window.BK_THUMBS&&BK_THUMBS[s.k]; if(im) return '<span class="bka-th im"><img src="data:image/webp;base64,'+im+'" alt="" loading="lazy" decoding="async"></span>';
    if(!s.tbl) return _t.apply(this,arguments); var c=function(a){ return 'rgb('+a.join(',')+')'; }, p=s.pal, k=s.tf||s.body; bkdWeb(k); var sd=s.foot==='bande', pn=s.tbl==='panneau';
    return '<span class="bka-tx" aria-hidden="true" style="--k:'+c(p.ink)+';--a:'+c(p.acc||p.ink)+';--b:'+c(p.beige)+';background:'+c(s.page||[255,255,255])+(k?';--f:\'bk-'+k+'\'':'')+(sd?';border-right:14px solid '+c(p.beige):'')+(s.up?';text-transform:uppercase':'')+'"><b>Brioche</b><i class="'+(pn?'pn':s.tbl)+'"><u></u><u></u><u></u><u></u></i></span>'; };
})();
bksGalHTML=function(cur){
  function one(s,my){ return '<div class="bka-sw"><button type="button" class="bka-s'+(cur===s.k?' on':'')+'" aria-pressed="'+(cur===s.k)+'" onclick="bksPick(\''+s.k+'\')">'+bksThumb(s)+'<b>'+esc(s.n)+'</b><small>'+esc(s.d||'')+'</small></button>'+(my?'<button type="button" class="bka-se" onclick="bksMk(\''+s.k+'\')" aria-label="Modifier le style '+esc(s.n)+'">'+ic('edit')+'</button>':'')+'</div>'; }
  var M=bksMine(); return '<div class="bka-gal">'+BK_STYLES.map(function(s){ return one(s); }).join('')+'</div><h4 class="bka-h">Mes styles</h4><div class="bka-gal">'+M.map(function(s){ return one(s,true); }).join('')+'<button type="button" class="bka-s bka-new" onclick="bksMk()"><span class="bka-th">'+ic('plus')+'</span><b>Nouveau style</b><small>Avec tes couleurs et ta police, ou à partir de ton livre</small></button></div>';
};
bksMk=function(k){
  var b=bkGet(), base=k?bksMine().find(function(s){ return s.k===k; }):bksDef(b); if(!base.tbl) base=BKD_L[0]; var p=base.pal;
  BKM2=JSON.parse(JSON.stringify(base)); BKM2.k=k||''; BKM2.n=k?base.n:'Mon style'; BKM2.d='Créé par moi'; BKM2.m=base.m||base.k; if(BKM2.page) BKM2=bkdModel({k:'',n:BKM2.n,d:BKM2.d,pal:{ink:base.palL.ink,beige:base.palL.beige,alt:base.palL.alt,sep:base.palL.sep,acc:base.palL.acc}},BKM2.m);
  var ov=document.getElementById('m-bksty'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bksty'; document.body.appendChild(ov); }
  ov.innerHTML='<div class="modal bka-mk" role="dialog" aria-modal="true" aria-labelledby="bka-mt"><div class="m-grip"></div><div class="m-hdr"><h3 id="bka-mt">'+(k?'Modifier le style':'Nouveau style')+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bksty\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bka-mb"></div><div class="m-foot">'+(k?'<button type="button" class="btn btn-ghost" onclick="bksMkDel()">'+ic('trash')+' Supprimer</button>':'<button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bksty\')">Annuler</button>')+'<button type="button" class="btn btn-gold btn-full" onclick="bksMkSave()">'+ic('check')+' Enregistrer et utiliser</button></div></div>';
  bksMkPaint(); openMod('m-bksty');
};
bksMkPaint=function(msg){
  var s=BKM2, e=document.getElementById('bka-mb'); if(!e) return;
  function seg(l,L,cur,fn){ return '<div class="bka-lb">'+l+'</div><div class="seg bka-seg" role="group" aria-label="'+l+'">'+L.map(function(x){ var on=cur===x[0]; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="'+fn+'(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'; }
  function col(k,l){ return '<label class="bka-co"><input type="color" value="'+bksHexOf(s.pal[k]).toLowerCase()+'" oninput="bksMkCol(\''+k+'\',this.value)"><span>'+l+'</span></label>'; }
  e.innerHTML='<button type="button" class="bka-im" onclick="document.getElementById(\'bka-mf\').click()">'+ic('upload')+'<span><b>Partir de mon livre</b><small>Choisis son PDF ou une photo d’une page : l’appli reprend ses couleurs</small></span></button><input type="file" id="bka-mf" accept="application/pdf,image/*" style="display:none" onchange="bksMkFile(this)">'+(msg?'<div class="bka-hint" role="status">'+esc(msg)+'</div>':'')+
    '<div class="bka-mg"><div class="bka-mp">'+bksThumb(s)+'</div><div><label class="bka-f"><span class="re-lb">Nom du style</span><input class="fi" id="bka-mn" value="'+esc(s.n)+'" maxlength="30" oninput="BKM2.n=this.value"></label><div class="bka-cs">'+col('ink','Texte')+col('beige','Fond')+col('acc','Accent')+'</div></div></div>'+
    seg('Mise en page',BKD_L.filter(function(x){ return !x.vif; }).map(function(x){ return [x.k,x.n]; }),s.m,'bkdSetM')+seg('Police',BKD_FN,s.body||'','bkdSetF');
};
function bkdSetM(m){ var s=BKM2; BKM2=bkdModel({k:s.k,n:s.n,d:s.d,pal:{ink:s.pal.ink,beige:s.pal.beige,alt:s.pal.alt,sep:s.pal.sep,acc:s.pal.acc},body:s.bodySet?s.body:null},m); if(s.bodySet) BKM2.bodySet=1; bksMkPaint(); }
function bkdSetF(f){ BKM2.body=f; BKM2.bodySet=1; delete BKM2.tf; bksMkPaint(); }
bksMkCol=function(k,v){ BKM2.pal=bksPal.apply(null,['ink','beige','acc'].map(function(x){ return x===k?bkHex(v):BKM2.pal[x]; })); var t=document.querySelector('#bka-mb .bka-mp'); if(t) t.innerHTML=bksThumb(BKM2); };
bksMkSave=function(){ var s=BKM2; s.n=(s.n||'').trim()||'Mon style'; if(!s.k) s.k='my:'+uid(); var a=bksMine(), i=a.findIndex(function(x){ return x.k===s.k; }); if(i>=0) a[i]=s; else a.unshift(s); bksMinePut(a); closeMod('m-bksty'); bksPick(s.k); toast('Style « '+s.n+' » enregistré','ok'); };
(function(){ var _r=bksReadDoc; bksReadDoc=function(f){ return _r.apply(this,arguments).then(function(r){ var m=r.band==='side'?'ble':r.tf==='times'?'gouter':'edition', z=bkdModel({k:'',n:'',pal:r.pal},m); return {pal:z.pal,m:m,body:z.body,tf:z.tf,tbl:z.tbl,up:z.up,ts:z.ts,foot:z.foot,low:z.low,sec:z.sec,al:z.al,sp:z.sp,two:z.two,large:z.large,cover:z.cover,band:z.band,info:z.info,head:z.head,page:null,palL:null}; }); }; })();
