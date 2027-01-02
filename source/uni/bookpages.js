// ══ LIVRE : COMMANDE, BON D'ÉCONOMAT, INDEX, PLANNING, TEXTES ══════════
// Toutes les pages prennent la typographie du style. Le bon garde la mise en page
// du bon de l'appli : catégories, « Utilisé dans », prix, total, recettes incluses.
// h : ligne de titres · c : catégories · l : lignes
var BKD_TB={app:{h:'fill',c:'fill',l:'',z:1,f:'fill',v:1},edition:{h:'rule',c:'caps',l:'hair',f:'rule'},ble:{h:'rule',c:'fill',l:'',z:1,f:'rule',v:1},nuit:{h:'rule',c:'sp',l:'hair',f:'rule'},feuillete:{h:'rule',c:'line',l:'',f:'rule'},gouter:{h:'hair',c:'mid',l:'hair',f:'hair'},stage:{h:'grid',c:'grid',l:'grid',f:'grid'},livret:{h:'grid',c:'grid',l:'grid',f:'grid'},gerbe:{h:'hair',c:'mid',l:'',f:'hair'},cahier:{h:'grid',c:'grid',l:'grid',z:1,f:'grid',n:1},cosmos:{h:'hair',c:'tf',l:'hair',f:'rule'},carnet:{h:'',c:'hand',l:'',f:'stroke'},encres:{h:'rule',c:'bloc',l:'rule',f:'bloc'}};
function bkdCtx(X){
  var S=BK_ST&&BK_ST.tbl?BK_ST:null, B=bonPal(), P=S?S.pal:{ink:X.INK,beige:B.beige,alt:B.alt,sep:B.sep||[228,220,207],acc:X.INK}, M=S?S.m||S.k:'app', T=S?S.tbl:'';
  return {S:S,P:P,M:M,T:T,C:BKD_TB[M]||BKD_TB.edition,L:!S?X.L:S.foot==='bande'?46:T==='cahier'?36:54,R:!S?X.R:S.foot==='bande'?493:T==='cahier'?559:541,G:S&&S.page?P.ink:[118,118,118],bot:S?841.89-62:X.BOTTOM,hf:B.hf||X.INK,ht:B.ht||[255,255,255],bs:S&&S.bs||1};
}
// titre de page, dessiné comme celui d'une fiche ; renvoie la hauteur où commence la suite
function bkdPgT(X,label,t,sub,num){
  var c=bkdCtx(X), S=c.S, P=c.P, M=c.M, doc=X.doc, F=X.F, y, ts, L=c.L, R=c.R, CX=(L+R)/2, left, x, al, TT, col=P.ink, sl=[];
  X.chrome(label,num==null?doc.getNumberOfPages():num); function set(k){ doc.setTextColor.apply(doc,k); } function line(a,yy,b,w,k){ doc.setDrawColor.apply(doc,k||P.ink); doc.setLineWidth(w); doc.line(a,yy,b,yy); }
  if(!S){ bkTF(doc,F,'bold',t); doc.setFontSize(26); set(P.ink); doc.text(t,L,66); line(L,80,R,1.5); y=94; }
  else {
    left=S.left||c.T==='panneau'; al=left?'left':'center'; x=left?L:CX; TT=S.up?t.toUpperCase():t; ts=S.ts; col=S.ta||M==='stage'?P.acc:M==='gerbe'?P.bleu||P.ink:P.ink; y=M==='edition'?98:M==='cahier'?68:c.T==='panneau'?68:78;
    if(S.k==='cosmos'&&BKV.cur&&BKV.cur.k==='cosmos'&&BKV.cur.vide){ bkvAll(doc,BKV.cur.vide,120); y=120+ts*.86; }
    bkTF(doc,F,'bold',TT); doc.setFontSize(ts); while(ts>14&&doc.getTextWidth(TT)*(1+(S.sp||0)*.05)>R-L) doc.setFontSize(--ts); set(col); var w=bkdSp(doc,TT,x,y,S.sp||0,al);
    if(M==='gouter'){ line(CX-170,y-ts-8,CX+170,.7,P.sep); y+=ts*.62; line(CX-170,y,CX+170,.7,P.sep); y+=4; } if(S.large) line(CX-w/2,y+3.4,CX+w/2,1); if(M==='nuit'){ y+=16; line(L,y,R,.9); } if(S.hand){ bkvStroke(doc,L+2,y+14,Math.min(R-L,w+8),P.acc,2.6); y+=16; }
    y+=12; }
  if(sub){ doc.setFont(F,S&&(c.T==='axe'||c.T==='grille'||c.T==='liste')?'normal':'italic'); doc.setFontSize(9*(S?c.bs:1)); set(c.G); sl=doc.splitTextToSize(sub,R-L).slice(0,14); var a2=S?al:'left', x2=S?x:L; sl.forEach(function(s){ y+=12.6; doc.text(s,x2,y,{align:a2}); }); }
  y+=14; if(c.T==='panneau') bkdPan(X,y); return y+(c.T==='panneau'?16:0);
}
function bkdPan(X,y){ var c=bkdCtx(X), doc=X.doc; doc.setFillColor.apply(doc,c.S.print==='l'?[253,249,245]:c.P.beige); doc.rect(c.L-18,y,c.R-c.L+36,841.89-36-y,'F'); if(!window.FICHE_NONUM){ doc.setFont(X.F,'normal'); doc.setFontSize(9); doc.setTextColor.apply(doc,c.P.ink); doc.text(String(doc.getCurrentPageInfo().pageNumber),c.R,841.89-46,{align:'right'}); } }
// tableau : G.cols [{h, x0, x1 (parts de la largeur), al, r}] · G.groups [{t, rows:[{c:[…], s}]}] · G.foot {t, v:{colonne:texte}}
function bkdTab(X,G,y){
  var c=bkdCtx(X), S=c.S, P=c.P, M=c.M, C=c.C, doc=X.doc, F=X.F, L=c.L, R=c.R, W=R-L, Q=1, x0=function(k){ return L+k.x0*W; }, x1=function(k){ return L+k.x1*W; }, nb=!!(S&&P.bleu&&M==='stage'), last=null;
  function set(k){ doc.setTextColor.apply(doc,k); } function ft(st,sz){ doc.setFont(F,st); doc.setFontSize(sz*Q*c.bs); } function line(a,yy,b,w,k){ doc.setDrawColor.apply(doc,k||P.ink); doc.setLineWidth(w); doc.line(a,yy,b,yy); } function fill(a,yy,w,h,k){ doc.setFillColor.apply(doc,k); doc.rect(a,yy,w,h,'F'); }
  function put(k,t,by,pad){ doc.text(t,k.al==='r'?x1(k)-6:k.al==='c'?(x0(k)+x1(k))/2:x0(k)+(pad||0),by,{align:k.al==='r'?'right':k.al==='c'?'center':'left',lineHeightFactor:1.2}); }
  var PAD=C.h==='grid'||C.h==='fill'?5:C.v?4:1; function pad(i){ return i?6:PAD; }
  function st(k){ return k.r==='q'||k.r==='c'?(M==='stage'&&k.r==='q'?'normal':'bold'):nb&&k.r==='n'?'bold':'normal'; } function sz(k){ return k.r==='u'?7.6:k.r==='p'||k.r==='c'?8.7:9.5; }
  function role(k){ if(k.r==='q'&&S&&S.hand){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(17.5*Q); set(P.acc); return; } ft(st(k),sz(k)); set(k.r==='u'?c.G:k.r==='q'&&M==='encres'?P.acc:nb&&k.r==='n'?P.bleu:P.ink); }
  function cells(yy,h){ doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(.6); doc.rect(L,yy,W,h,'S'); G.cols.forEach(function(k,i){ if(i) doc.line(x0(k),yy,x0(k),yy+h); }); }
  function meas(r){ var mx=1, L2=G.cols.map(function(k,i){ var t=String(r.c[i]==null?'':r.c[i]); if(!t) return []; ft(st(k),sz(k)); var w=x1(k)-x0(k)-pad(i)-4; return doc.splitTextToSize(t,w); }); L2.forEach(function(l,i){ mx=Math.max(mx,l.length*(G.cols[i].r==='u'?.86:1)); }); var sl=[]; if(r.s){ ft('normal',8); sl=doc.splitTextToSize(r.s,W-22); } return {L:L2,s:sl,h:(6.4+mx*11)*Q*c.bs+(sl.length?sl.length*10.4*Q+3:0)}; }
  function hd(){ var h=19*Q; if(C.h==='fill') fill(L,y,W,h,c.hf); if(C.n) fill(L,y,x1(G.cols[0])-L,h,[0,0,0]); G.cols.forEach(function(k,i){ ft('bold',8.4); set(C.h==='fill'?c.ht:C.n&&!i?[255,255,255]:M==='stage'?(i?P.acc:P.bleu||P.ink):S&&S.ta&&M!=='encres'?P.acc:P.ink); put(k,doc.splitTextToSize(k.h,x1(k)-x0(k)-pad(i)+2)[0],y+h*.66,pad(i)); }); if(C.h==='grid') cells(y,h); y+=h; if(C.h==='rule') line(L,y,R,1.2); if(C.h==='hair') line(L,y,R,.7,P.sep); }
  function cat(t){ var h=20*Q, by; if(C.c==='hand'){ h=27*Q; doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(23*Q); set(P.acc); doc.text(t,L+1,y+h-6*Q); y+=h; return; } if(C.c==='tf'){ h=26*Q; bkTF(doc,F,'bold',t); doc.setFontSize(13*Q); set(P.acc); doc.text(t,L+1,y+h-7*Q); y+=h; return; }
    if(C.c==='fill'){ fill(L,y,W,h,P.beige); ft('bold',8.5); set(P.ink); doc.text(t.toUpperCase(),L+PAD,y+h*.665); y+=h; return; } if(C.c==='grid'){ h=17*Q; if(M==='cahier') fill(L,y,W,h,[190,190,190]); ft('bold',9); set(nb&&P.bleu||P.ink); doc.text(t,L+5,y+h*.7); doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(.6); doc.rect(L,y,W,h,'S'); y+=h; return; }
    if(C.c==='bloc'){ h=26*Q; ft('bold',9.6); var w=doc.getTextWidth(t); fill(L,y+7*Q,w+16,17*Q,S.print==='c'?P.beige:P.alt); set(P.ink); doc.text(t,L+8,y+19*Q); y+=h; line(L,y,R,.9); return; }
    h=25*Q; by=y+h-7*Q; if(C.c==='mid'){ ft('bold',9.6); set(M==='gerbe'?P.acc:P.ink); doc.text(t,(L+R)/2,by,{align:'center'}); y+=h; return; } ft('bold',C.c==='sp'?10:9.2); set(P.ink); t=t.toUpperCase(); var w2=bkdSp(doc,t,L+PAD,by,C.c==='sp'?1:0); if(C.c==='line') line(L+w2+9,by-3.2,R,.8); if(C.c==='caps') line(L,by+5*Q,R,.8); y+=h; }
  function page(){ X.np(); X.chrome(G.label,doc.getNumberOfPages()); if(c.T==='panneau') bkdPan(X,36); y=!S?46:c.T==='panneau'?54:M==='edition'?72:M==='cahier'?58:56; hd(); }
  function row(m,r,i){ var by=y+(6.4+6)*Q*c.bs; if(C.z&&i%2===1) fill(L,y,W,m.h,M==='cahier'?P.alt:P.alt); G.cols.forEach(function(k,j){ if(!m.L[j].length) return; role(k); if(k.r==='q'&&S&&S.hand) doc.text(m.L[j].join(' '),k.al==='r'?x1(k)-6:x0(k)+pad(j),by+1.5,{align:k.al==='r'?'right':'left'}); else put(k,m.L[j],by,pad(j)); }); if(m.s.length){ ft('normal',8); set(c.G); doc.text(m.s,L+PAD+14,y+m.h-m.s.length*10.4*Q+4*Q,{lineHeightFactor:1.24}); }
    if(C.v){ doc.setDrawColor.apply(doc,P.sep); doc.setLineWidth(.6); G.cols.forEach(function(k){ if(k.v) doc.line(x0(k),y+2,x0(k),y+m.h-2); }); } if(C.l==='grid') cells(y,m.h); y+=m.h; if(C.l==='hair') line(L,y,R,.35,S&&S.page?P.sep:[205,205,205]); if(C.l==='rule') line(L,y,R,.8); }
  // la plus grande taille qui tient sur la page
  var Zs=[1.22,1.14,1.07,1,.95,.9,.85,.81], tot, i; for(i=0;i<Zs.length;i++){ Q=Zs[i]; tot=y+19*Q+22*Q+(G.after||0); G.groups.forEach(function(g){ if(g.t) tot+=26*Q; g.rows.forEach(function(r){ tot+=meas(r).h; }); }); if(tot<c.bot) break; } if(i===Zs.length){ var top0=!S?46:c.T==='panneau'?54:M==='edition'?72:M==='cahier'?58:56, np0=function(q){ Q=q; var yy=y+19*Q, n=1; G.groups.forEach(function(g){ g.rows.forEach(function(r,i){ var h=meas(r).h+(!i&&g.t?28*Q:0); if(yy+h>c.bot){ n++; yy=top0+19*Q+(g.t&&i?26*Q:0); } yy+=h; }); }); return yy+22*Q+(G.after||0)>c.bot?n+1:n; }, z0=[1,.95,.9,.85,.81].map(function(q){ return [q,np0(q)]; }), mn=Math.min.apply(null,z0.map(function(z){ return z[1]; })); Q=z0.find(function(z){ return z[1]===mn; })[0]; }
  if(window.BKW&&BKW.on) G.q=Q;
  hd(); G.groups.forEach(function(g){ g.rows.forEach(function(r,i){ var m=meas(r); if(y+m.h+(!i&&g.t?28*Q:0)>c.bot){ page(); if(g.t&&i) cat(g.t+' (suite)'); } if(!i&&g.t) cat(g.t); row(m,r,i); }); });
  if(G.foot){ var h=21*Q; if(y+h>c.bot) page(); if(C.f==='fill') fill(L,y,W,h,c.hf); if(C.f==='bloc'){ y+=5*Q; fill(L,y,W,h,S.print==='c'?P.beige:P.alt); } if(C.f==='rule') line(L,y+1,R,1.2); if(C.f==='hair') line(L,y+1,R,.7,P.sep); if(C.f==='stroke') y+=5; if(C.n) fill(L,y,x1(G.cols[0])-L,h,[0,0,0]);
    ft('bold',9.6); set(C.f==='fill'?c.ht:C.n?[255,255,255]:nb&&P.bleu||P.ink); doc.text(G.foot.t,L+(C.f==='bloc'?8:PAD),y+h*.67); G.cols.forEach(function(k,i){ var v=G.foot.v[i]; if(v==null) return; if(S&&S.hand){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(20*Q); } else ft('bold',9.6); set(C.f==='fill'?c.ht:S&&(S.ta||M==='stage'||M==='cahier')?P.acc:P.ink); put(k,v,y+h*.67,pad(i)); });
    if(C.f==='grid'){ doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(.6); doc.rect(L,y,W,h,'S'); if(C.n) doc.line(x1(G.cols[0]),y,x1(G.cols[0]),y+h); } y+=h; }
  return y;
}
function bkdAfter(X,G,y,L2){ var c=bkdCtx(X), doc=X.doc; L2.forEach(function(p){ if(!p.t) return; var mid=c.S&&!c.S.left&&(c.T==='liste'||c.M==='gouter'), x=mid?(c.L+c.R)/2:c.L, o={align:mid?'center':'left'}; doc.setFont(X.F,p.i?'italic':'normal'); doc.setFontSize(p.i?7.5:8.8); var l=doc.splitTextToSize(p.t,c.R-c.L); if(y+(p.h?30:14)+l.length*12>c.bot+8){ X.np(); X.chrome(G.label,doc.getNumberOfPages()); if(c.T==='panneau') bkdPan(X,36); y=56; }
  if(p.h){ y+=22; if(c.S&&c.S.hand){ doc.setFont(bkdFont(doc,c.S.hand),'normal'); doc.setFontSize(22); doc.setTextColor.apply(doc,c.P.acc); } else { doc.setFont(X.F,'bold'); doc.setFontSize(10); doc.setTextColor.apply(doc,c.S&&c.S.ta?c.P.acc:c.P.ink); } doc.text(p.h,x,y,o); y+=2; doc.setFont(X.F,p.i?'italic':'normal'); doc.setFontSize(p.i?7.5:8.8); }
  doc.setTextColor.apply(doc,c.G); y+=p.h?0:3; l.forEach(function(t){ y+=12; doc.text(t,x,y,o); }); }); return y; }

// ── bon d'économat du livre ──
function bkdBonNew(b){ var L=(b.items||[]).filter(function(x){ return bkR(x.id); }).map(function(x){ return {id:x.id,m:bksMult(x,b)}; }), o=mkOrder(); if(typeof abBonL==='function') L=abBonL(b,L); o.name='Bon – '+((b.title||'').trim()||'Livre de recettes'); if(L.length) ecoAddRecipes(o,L); return o; }
function bkdBonOf(b){ return b.bonId?orders.find(function(o){ return o.id===b.bonId; }):null; }
// « Crème – Paris-Brest » et « Pâte à choux – Paris-Brest » : une seule ligne « Paris-Brest » quand la recette est dans le bon
function bkdUses(U,R){ var o=[]; (U||[]).forEach(function(u){ var p=(R||[]).find(function(r){ return r!==u.n&&subShort(u.n,r)!==u.n; }), n=p||u.n, e=o.find(function(x){ return x.n===n; }); if(e) e.q=rnd((e.q||0)+(u.q||0)); else o.push({n:n,q:u.q}); }); return o; }
function bkdBonData(b){ var o=bkdBonNew(b), k=bkdBonOf(b), d=exBonData(o); d.items.forEach(function(i){ i.uses=bkdUses(i.uses,d.recipesUsed); }); d.sub=k?bonSubtitle(Object.assign({},d,{id:k.id,name:k.name,date:k.date,status:k.status,notes:k.notes||''})):d.name+' — '+fDate(d.date); return d; }
bksDrawBon=function(X){
  var b=X.b, d=bkdBonData(b), np=!!window.FICHE_NOPRICE, qs=false, G={label:'ANNEXE',after:40+Math.ceil(d.recipesUsed.join(', ').length/92)*12+(bonMiss(d).length?18:6),cols:np?[{h:'Désignation',x0:0,x1:.42,r:'n'},{h:'Quantité',x0:.42,x1:.6,al:'r',r:'q'},{h:'Utilisé dans',x0:.6,x1:1,r:'u'}]:[{h:'Désignation',x0:0,x1:.25,r:'n'},{h:'Quantité',x0:.25,x1:.375,al:'r',r:'q'},{h:'Utilisé dans',x0:.375,x1:.695,r:'u'},{h:'Prix unit. TTC',x0:.695,x1:.86,r:'p',v:1},{h:'Coût TTC',x0:.86,x1:1,r:'c',v:1}]};
  G.groups=groupItemsByCat(d.items).map(function(g){ return {t:g.cat,rows:g.items.map(function(it){ if(bonHasQS(it)) qs=true; return {c:[it.name,bonQtyLabel(it),bonUsesText(it).replace(/ \(([^()]*)\)(?= ·|$)/g,function(_,q){ return ' ('+q.replace(/ /g,'\u00a0')+')'; })].concat(np?[]:[bonPriceLabel(it),bonCostLabel(it)])}; })}; });
  G.foot=np?{t:'TOTAL'+(qs?' (hors Q.S.)':''),v:{1:fQtyNice(d.totalWeight)}}:{t:'TOTAL TTC'+(qs?' (hors Q.S.)':''),v:{4:fEur(d.totalCost)}};
  var y=bkdTab(X,G,bkdPgT(X,G.label,'Bon d’économat',d.sub)); bkdAfter(X,G,y,[{t:np?'':bonNote(d),i:1},{h:'Recettes incluses :',t:d.recipesUsed.length?d.recipesUsed.join(', ')+'.':''}]);
};
bksBonRows=function(b){   // Word et Excel : mêmes colonnes que le bon de l'appli
  var d=bkdBonData(b), np=bkFm(b)==='atelier'||!bksShow(b,'cost'), rows=[]; groupItemsByCat(d.items).forEach(function(g){ rows.push([String(g.cat).toUpperCase(),'',''].concat(np?[]:['',''])); g.items.forEach(function(it){ rows.push([it.name,bonQtyLabel(it),bonUsesText(it)].concat(np?[]:[bonPriceLabel(it),bonCostLabel(it)])); }); });
  return {title:'Bon d’économat',info:d.sub,txt:[2,3],w:np?[36,17,47]:[27,13,30,15,15],xw:np?[36,16,70]:[36,16,70,20,18],head:['Désignation','Quantité','Utilisé dans'].concat(np?[]:['Prix unit. TTC','Coût d’util. TTC']),rows:rows,foot:np?['TOTAL',fQtyNice(d.totalWeight),'']:['TOTAL TTC','','','',fEur(d.totalCost)]};
};
// ── commande ──
bksDrawCmd=function(X,lay){
  var b=X.b, D=bksCmdRows(b,lay), G={label:'COMMANDE',cols:[{h:'Recette',x0:0,x1:.52,r:'n'},{h:'Pièces',x0:.52,x1:.76,r:'p'},{h:'Pâte à réaliser',x0:.76,x1:1,al:'r',r:'q',v:1}]}, by=[], i=0;
  lay.forEach(function(e){ if(e.k!=='rec') return; var it=bkGetItem(b,e.id), r=bkR(e.id); if(!it||!r) return; var c=bkCatOf(r), g=by.find(function(z){ return z.t===c; }); if(!g) by.push(g={t:c,rows:[]}); g.rows.push({c:D.rows[i++]}); });
  if(by.length===1) by[0].t=''; G.groups=by; G.foot={t:'TOTAL',v:{2:D.foot[2]}}; bkdTab(X,G,bkdPgT(X,G.label,'Commande',D.info));
};
// ── index, planning, textes : même style que les fiches ──
(function(){
  function cx(X){ var c=bkdCtx(X); return c.S?Object.assign({},X,{L:c.L,R:c.R,BOTTOM:c.bot-10,TOP:c.S.k==='cosmos'?186:c.T==='panneau'?112:c.M==='edition'?122:116}):X; }
  var _p=bk2IdxPages; bk2IdxPages=function(X,d){ return _p(cx(X),d); };
  var _i=bk2DrawIndex; bk2DrawIndex=function(X,data,first,pageOf,num){
    var c=bkdCtx(X), S=c.S, P=c.P, C=c.C, M=c.M; if(!S||!data||!data.lines.length) return _i.apply(this,arguments); var doc=X.doc, F=X.F, L=c.L, R=c.R, W=R-L, C2=Math.round(W*.34), G=C.h==='grid', pad=G||C.v?5:1; function set(k){ doc.setTextColor.apply(doc,k); } function line(yy,w,k){ doc.setDrawColor.apply(doc,k||P.ink); doc.setLineWidth(w); doc.line(L,yy,R,yy); } function box(o){ doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(.6); doc.rect(L,o.y,W,o.hh,'S'); doc.line(L+C2,o.y,L+C2,o.y+o.hh); }
    bk2IdxPages(X,data).forEach(function(ops,k){ doc.setPage(first+k); bkdPgT(X,'ANNEXE',k?'Index (suite)':'Index','',num(first+k)); ops.forEach(function(o){
      if(o.t==='h'){ var t=o.v.charAt(0)+o.v.slice(1).toLowerCase(); if(S.hand){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(24); set(P.acc); } else if(C.c==='tf'){ bkTF(doc,F,'bold'); doc.setFontSize(14); set(P.acc); } else { doc.setFont(F,'bold'); doc.setFontSize(11); set(S.ta?P.acc:P.bleu||P.ink); if(S.up){ t=t.toUpperCase(); } } doc.text(t,L+(C.c==='fill'?0:1),o.y+18); }
      else if(o.t==='th'){ if(C.n){ doc.setFillColor(0,0,0); doc.rect(L,o.y,C2,o.hh,'F'); } doc.setFont(F,'bold'); doc.setFontSize(8.6); set(C.n?[255,255,255]:M==='stage'&&P.bleu||P.ink); doc.text(o.v,L+pad,o.y+12.5); set(M==='stage'?P.acc:P.ink); doc.text('Recettes',L+C2+6,o.y+12.5); if(G) box(o); else line(o.y+o.hh,C.h==='rule'?1.1:.7,C.h==='hair'?P.sep:null); }
      else { if(C.z&&o.alt){ doc.setFillColor.apply(doc,P.alt); doc.rect(L,o.y,W,o.hh,'F'); } doc.setFont(F,G?'bold':'normal'); doc.setFontSize(9); set(M==='stage'&&P.bleu||P.ink); doc.text(o.a,L+pad,o.y+11.8,{lineHeightFactor:1.244}); doc.setFont(F,'normal'); set(P.ink); doc.text(o.b,L+C2+6,o.y+11.8,{lineHeightFactor:1.244}); if(G) box(o); else if(C.l) line(o.y+o.hh,C.l==='rule'?.8:.35,C.l==='rule'?null:S.page?P.sep:[205,205,205]); } }); });
  };
  var _l=bk2DrawPlan; bk2DrawPlan=function(X,items){
    if(!(BK_ST&&BK_ST.tbl)) return _l.apply(this,arguments); var b=X.b, order=items.map(function(x){ return x.id; }), gs=bkDays(b).map(function(d){ return {n:d.name,i:bk2DayItems(b,d.id,order)}; }), none=bk2DayItems(b,'',order); if(none.length) gs.push({n:'Sans jour',i:none});
    var G={label:'PLANNING',cols:[{h:'Recette',x0:0,x1:.54,r:'n'},{h:'Pièces',x0:.54,x1:.78,r:'p'},{h:'Quantité',x0:.78,x1:1,al:'r',r:'q',v:1}],groups:gs.filter(function(g){ return g.i.length; }).map(function(g){ return {t:g.n,rows:g.i.map(function(x){ var r=bkR(x.id); if(!r) return null; var m=bksMult(x,b), w=recWeight(r.id)*m, s=(r.items||[]).filter(function(it){ return it.type!=='ingredient'; }).map(function(it){ var sr=recipes.find(function(z){ return z.id===it.refId; }); if(!sr) return ''; var kg=recWeight(sr.id)*(Number(it.qty)||0)*m; return sr.name+(kg>0?' '+fQtyNice(kg):''); }).filter(Boolean); return {c:[r.name,bksPcsTxt(x)||(m!==1?'× '+String(fQ(m)).replace('.',','):''),w>0?fQtyNice(w):''],s:s.length?'À préparer avant : '+s.join(', '):''}; }).filter(Boolean)}; })};
    bkdTab(X,G,bkdPgT(X,G.label,'Planning de fabrication',''));
  };
  var _t=bk2DrawText; bk2DrawText=function(X,id){
    var t=(X.b.texts||[]).find(function(x){ return x.id===id; }), c=bkdCtx(X), S=c.S; if(!S||!t) return _t.apply(this,arguments); var doc=X.doc, F=X.F, P=c.P, L=c.L, R=c.R, z=c.bs, y=bkdPgT(X,'',t.title,'')+6; if(c.T==='axe'){ L+=26; R-=26; }
    function room(h){ if(y+h>c.bot){ X.np(); X.chrome('',doc.getNumberOfPages()); if(c.T==='panneau') bkdPan(X,36); y=66; } }
    String(t.body||'').replace(/\r/g,'').split('\n').forEach(function(ln){ if(!ln.trim()){ y+=8; return; } var h2=/^##\s+/.test(ln), bl=/^\s*[-•]\s+/.test(ln), tx=ln.replace(/^##\s+|^\s*[-•]\s+/,'');
      if(h2){ room(34); y+=22; if(S.hand){ doc.setFont(bkdFont(doc,S.hand),'normal'); doc.setFontSize(27); doc.setTextColor.apply(doc,P.acc); } else { bkTF(doc,F,'bold',tx); doc.setFontSize(14); doc.setTextColor.apply(doc,S.ta?P.acc:P.bleu||P.ink); } bk2Wrap(X,tx,R-L).forEach(function(s){ room(18); doc.text(s,L,y); y+=18; }); y-=8; return; }
      doc.setFont(F,'normal'); doc.setFontSize(10.6*z); bk2Wrap(X,tx,R-L-(bl?14:0)).forEach(function(s,k){ room(15*z); y+=15*z; doc.setFont(F,'normal'); doc.setFontSize(10.6*z); doc.setTextColor.apply(doc,P.ink); if(bl&&!k) doc.text('•',L+2,y); doc.text(s,L+(bl?14:0),y); }); });
  };
})();

// ══ AJOUTER LE BON DU LIVRE DANS « BONS » ══════════════════════════════
function bkdBonSave(){
  var b=bkGet(); if(!b.id||!b.items.length||bk2Frozen()) return null; var o=bkWith(b,function(){ return bkdBonNew(b); }), k=bkdBonOf(b), up=k&&k.status!=='validated', t=(b.title||'').trim();
  if(!o.items.length){ toast('Aucun ingrédient dans ces recettes','err'); return null; }
  if(up){ ['items','recipesUsed','recs','preps'].forEach(function(z){ if(o[z]) k[z]=o[z]; else delete k[z]; }); k.updatedAt=now(); k.history=(k.history||[]).concat([{ts:now(),desc:'Mis à jour depuis le livre « '+(t||'Livre')+' »'}]); o=k; }
  else { o.fromBook={id:b.id,title:t}; o.history.push({ts:now(),desc:'Généré depuis le livre « '+(t||'Livre')+' »'}); orders.unshift(o); }
  persist(); try{ updBadges(); }catch(e){} b.bonId=o.id; bkSave(b); bksRe0(); toast(up?'Bon « '+o.name+' » mis à jour':'Bon ajouté dans tes bons','ok'); return o;
}
function bkdBonAsk(){
  var b=bkGet(); if(!b.items.length||bk2Frozen()) return;
  gfAsk({title:'Ajouter aussi ce bon dans tes bons ?',html:'<p>Le bon d’économat est ajouté à la fin du livre.</p><p>Tu peux aussi l’avoir dans la page « Bons », pour le modifier, le partager ou le valider.</p>',btn:[{t:'Oui, l’ajouter dans mes bons',c:'btn-gold',f:bkdBonSave},{t:'Non, seulement dans le livre'}]});
}
(function(){
  var _s=bksSet; bksSet=function(k,v){
    if(k==='pos'||k==='tone'){ if(bk2Frozen()) return bksRe0(); var b=bkGet(); if(!b.id) return; b.show=Object.assign({},b.show||{}); if(v) b.show[k]=v; else delete b.show[k]; if(k==='pos'&&v&&bksPhoto(b)==='p') b.show.photo='b'; bkSave(b); return bksRe0(); }
    var r=_s.apply(this,arguments); if(k==='bon'&&v&&!bk2Frozen()&&!bkdBonOf(bkGet())) bkdBonAsk(); return r; };
  var _m=bkMakeBon; bkMakeBon=function(){ var id=bkGet().id, o=_m.apply(this,arguments); if(o&&o.id&&id){ var b=bkAll().find(function(x){ return x.id===id; }); if(b&&!bkdBonOf(b)){ b.bonId=o.id; bkSave(b); } } return o; };
  var _h=bksCntHTML; bksCntHTML=function(b){
    var h=_h.apply(this,arguments), D=bksDef(b), ph=bksPhoto(b), g=b.show||{}; function seg(k,L,cur,lab){ return '<div class="bka-lb">'+lab+'</div><div class="seg bka-seg" role="group" aria-label="'+lab+'">'+L.map(function(x){ return '<button type="button" class="'+(cur===x[0]?'on':'')+'" aria-pressed="'+(cur===x[0])+'" onclick="bksSet(\''+k+'\',\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'; }
    if(D.tbl){ var i=h.indexOf('<label class="bka-ck">',h.indexOf('aria-label="Photo de la recette"')), n=(b.items||[]).filter(function(x){ return x.ph; }).length, a=ph==='n'?'':seg('pos',bkdPosL(ph),ph==='p'?'':g.pos||'','Place de la photo')+((D.m||D.k)==='cosmos'||(D.m||D.k)==='encres'||!BKD_TONE[D.m||D.k]?'':seg('tone',(BKD_BG[D.m||D.k]?[['','Fond du style'],['acc','Teinte du style'],['nat','Naturelles']]:[['','Teinte du style'],['nat','Naturelles']]),g.tone||'','Couleurs des photos'))+'<p class="bka-hint">Dans l’aperçu, touche une recette pour l’ouvrir : tu y déplaces sa photo et ses textes.'+(n?' '+n+' recette'+(n>1?'s ont leur':' a sa')+' propre place.':'')+'</p>'; h=h.slice(0,i)+a+h.slice(i); }
    if(b.items.length){ var o=bkdBonOf(b), z='<div class="bkd-bon"><button type="button" class="btn btn-ghost btn-sm" onclick="bkdBonSave()">'+ic(o&&o.status!=='validated'?'undo':'plus')+(o&&o.status!=='validated'?' Mettre à jour le bon':' Ajouter ce bon dans mes bons')+'</button>'+(o?'<button type="button" class="btn btn-ghost btn-sm" onclick="openEditBon(\''+o.id+'\')">Ouvrir « '+esc(o.name)+' »</button>':'')+'</div>', j=h.indexOf('</label>',h.indexOf("bksSet('bon'"))+8; h=h.slice(0,j)+z+h.slice(j); }
    return h; };
})();

// ══ PLACE DE LA PHOTO, RECETTE PAR RECETTE ═════════════════════════════
var BKD_POS=[['','Auto'],['h','Haut'],['b','Bas'],['g','Gauche'],['d','Droite']];
function bkdPosL(t){ return t==='p'?[['','À côté']].concat(BKD_POS.slice(1)):BKD_POS; }
function bkdPhAsk(id){ var ov=document.getElementById('m-bkph'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkph'; document.body.appendChild(ov); } bkdPhAsk.id=id; bkdPhPaint(); openMod('m-bkph'); }
function bkdPhPaint(){
  var id=bkdPhAsk.id, b=bkGet(), r=bkWith(b,function(){ return bkR(id); }), ov=document.getElementById('m-bkph'); if(!r||!ov) return; var o=(bkPgR(b,id)||{}).ph||{}, p=bkdPlc(b,id), f=o.f||[.5,.5], C=[0,.5,1];
  function seg(k,L,cur,lab){ return '<div class="bka-lb">'+lab+'</div><div class="seg bka-seg" role="group" aria-label="'+lab+'">'+L.map(function(x){ return '<button type="button" class="'+(cur===x[0]?'on':'')+'" aria-pressed="'+(cur===x[0])+'" onclick="bkdPhSet(\''+k+'\',\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'; }
  ov.innerHTML='<div class="modal bkd-pm" role="dialog" aria-modal="true" aria-labelledby="bkd-pt"><div class="m-grip"></div><div class="m-hdr"><h3 id="bkd-pt">Photo : '+esc(r.name)+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkph\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body">'+
    seg('t',[['n','Aucune'],['s','Petite'],['b','Grande'],['p','Page entière']],p.t,'Taille')+(p.t==='n'?'':seg('p',bkdPosL(p.t),p.t==='p'?'':p.p,'Place'))+
    (p.t==='n'||!bkdHasPh(r)?'':'<div class="bka-lb">Partie à garder visible</div><div class="bkd-fo"><img src="'+r.image+'" alt="">'+C.map(function(y,j){ return C.map(function(x,i){ var on=f[0]===x&&f[1]===y, n=['en haut','au milieu','en bas'][j]+' '+['à gauche','au centre','à droite'][i]; return '<button type="button" style="left:'+i*33.33+'%;top:'+j*33.33+'%" class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+n+'" title="'+n+'" onclick="bkdPhSet(\'f\',['+x+','+y+'])"></button>'; }).join(''); }).join('')+'</div><p class="bka-hint">Touche l’endroit important : il reste visible quand la photo est coupée.</p>')+
    '</div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="bkdPhAll()">Toutes les recettes</button><button type="button" class="btn btn-gold btn-full" onclick="closeMod(\'m-bkph\')">'+ic('check')+' Terminé</button></div></div>';
}
function bkdPhSet(k,v){ var b=bkGet(), o=bkPg(b,bkdPhAsk.id); if(!o||bk2Frozen()) return; o.ph=Object.assign({},o.ph||{}); if(k==='f'&&v[0]===.5&&v[1]===.5) delete o.ph.f; else o.ph[k]=v; if(k==='p'&&v&&bkdPlc(b,bkdPhAsk.id).t==='p') o.ph.t='b'; if(!Object.keys(o.ph).length) delete o.ph; bkSave(b); bkdPhPaint(); bksRe0(); }
function bkdPhAll(){ var b=bkGet(), p=bkdPlc(b,bkdPhAsk.id); if(bk2Frozen()) return; b.show=Object.assign({},b.show||{}); b.show.photo=p.t; if(p.p) b.show.pos=p.p; else delete b.show.pos; b.items.forEach(function(x){ if(!x.ph) return; var o=x.ph, z={}; ['f','m','e'].forEach(function(k){ if(o[k]) z[k]=o[k]; }); if(Object.keys(z).length) x.ph=z; else delete x.ph; }); bkSave(b); closeMod('m-bkph'); bksRe0(); toast('Même place pour toutes les photos','ok'); }
