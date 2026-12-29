// ══ LIVRE : CONTENU, MODIFICATION DANS L'APERÇU, MES STYLES ════════════
var BK_HITS=null;                                 // zones modifiables, notées pendant le dessin de l'aperçu
function bksHit(doc,t,x,y,w,h,v){ if(BK_HITS) BK_HITS.push({p:doc.getNumberOfPages(),t:t,x:x,y:y,w:w,h:h,v:v||''}); }
function bksMix(a,b,k){ return a.map(function(v,i){ return Math.max(0,Math.min(255,Math.round(v+(b[i]-v)*k))); }); }

// ── motifs dessinés (couvertures et intercalaires) : k>0 plus clair, k<0 plus foncé que le fond ──
function bksMotif(doc,kind,x,y,w,h,bg,k){
  var c=bksMix(bg,k>0?[255,255,255]:[0,0,0],Math.abs(k)), c2=bksMix(bg,k>0?[255,255,255]:[0,0,0],Math.abs(k)*1.9), i, j;
  doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath();
  doc.setDrawColor.apply(doc,c); doc.setFillColor.apply(doc,c); doc.setLineWidth(1.2);
  if(kind==='vichy'){ var s=26; for(i=0;i*s<w;i+=2) doc.rect(x+i*s,y,s,h,'F'); for(j=0;j*s<h;j+=2){ doc.rect(x,y+j*s,w,s,'F'); } doc.setFillColor.apply(doc,c2); for(i=0;i*s<w;i+=2) for(j=0;j*s<h;j+=2) doc.rect(x+i*s,y+j*s,s,s,'F'); }
  else if(kind==='damier'){ var d=34; for(i=0;i*d<w;i++) for(j=0;j*d<h;j++) if((i+j)%2) doc.rect(x+i*d,y+j*d,d,d,'F'); }
  else if(kind==='grille'){ for(i=0;i<w;i+=14){ doc.setLineWidth(i%70?.4:1.1); doc.line(x+i,y,x+i,y+h); } for(j=0;j<h;j+=14){ doc.setLineWidth(j%70?.4:1.1); doc.line(x,y+j,x+w,y+j); } }
  else if(kind==='diag'){ doc.setLineWidth(9); doc.setLineCap('round'); for(j=-20;j<h+40;j+=52) for(i=(Math.round(j/52)%2?0:44)-20;i<w+40;i+=88) doc.line(x+i,y+j+26,x+i+30,y+j); doc.setLineCap('butt'); }
  else if(kind==='epis'){ for(i=46;i<w+30;i+=92){ var b=y+h+6, top=y+h*.16+((i/92)%2|0)*26; doc.setLineWidth(1.8); doc.line(x+i,b,x+i,top+20);
      for(j=0;j<7;j++){ var q=top+20+j*17; [1,-1].forEach(function(z){ doc.lines([[z*13,-2,z*15,-13,z*9,-22],[-z*9,6,-z*10,16,-z*9,22]],x+i,q,[1,1],'F',true); }); } doc.lines([[7,-7,5,-20,0,-27],[-5,7,-7,20,0,27]],x+i,top+12,[1,1],'F',true); } }
  else { for(i=0;i<9;i++) doc.circle(x+w/2,y+h,60+i*46,'S'); }
  doc.restoreGraphicsState();
}
// ligne d'informations sous le titre d'une fiche : cases séparées par des filets
function bksInfoRow(doc,F,f,x,y,x2,np){
  var P=bonPal(), C=[['Poids',fQtyNice(f.weight)]], b=f.bp;
  if(b&&b.th!=null) C.push(['Hydratation',bpF(b.th)]); if(f.pcs) C.push(['Pièces',String(f.pcs)]); if(f.time) C.push(['Durée',fDur(f.time)]);
  if(f.todo) C.push(['À réaliser',bksQty(f.todo.own,f.dec)+(f.todo.txt?'|'+f.todo.txt:'')]); if(!np&&!window.FICHE_NOPRICE) C.push(['Coût TTC',fEur(f.cost)]);
  var w=(x2-x)/C.length, h=f.todo&&f.todo.txt?40:31;
  doc.setDrawColor.apply(doc,P.sep); doc.setLineWidth(.8); doc.rect(x,y,x2-x,h,'S');
  C.forEach(function(c,i){ var X=x+i*w, v=c[1].split('|'), on=c[0]==='À réaliser'; if(on){ doc.setFillColor.apply(doc,P.beige); doc.rect(X,y,w,h,'F'); } if(i) doc.line(X,y,X,y+h);
    doc.setFont(F,'normal'); doc.setFontSize(7); doc.setTextColor(110,110,110); doc.text(c[0],X+7,y+11);
    doc.setFont(F,'bold'); doc.setFontSize(10); doc.setTextColor.apply(doc,on?P.acc:P.ink); doc.text(v[0],X+7,y+24);
    if(v[1]){ doc.setFont(F,'normal'); doc.setFontSize(6.5); doc.setTextColor(110,110,110); doc.text(doc.splitTextToSize(v[1],w-10)[0],X+7,y+34); } });
  if(f.dont){ doc.setFont(F,'italic'); doc.setFontSize(7.5); doc.setTextColor(120,120,120); var l=doc.splitTextToSize(f.dont,x2-x).slice(0,2); doc.text(l,x,y+h+11); h+=10*l.length+2; }
  return y+h;
}
// ── pages intercalaires ──
function bksSection(X,n,name,recs){
  var doc=X.doc, F=X.F, S=BK_ST, P=S.pal, PW=595.28, W=S.band==='side'?(S.tbl?533:539):PW, H=360, light=S.print==='l', C=light?[238,238,238]:S.page||P[S.sec]||P.ink, on=light||!bksDark(C)||S.page?P.ink:[255,255,255];
  if(S.tbl&&!light){
    var K2=bksMix(on,C,.18), y1=recs.length<=9&&bksPhoto(X.b)!=='n'&&recs.some(function(r){ return r.image; })?196:recs.length>14?190:318, big=S.up?name.toUpperCase():name; doc.setFillColor.apply(doc,C); doc.rect(0,0,PW,X.PH,'F'); bksMotif(doc,S.motif||'cercles',0,0,PW,X.PH,C,bksDark(C)?.07:.28); var lx=S.al==='c'?PW/2:56, al={align:S.al==='c'?'center':'left'}, fs=big.length>22?40:54;
    doc.setFont(F,'medium'); doc.setFontSize(13); doc.setTextColor.apply(doc,K2); doc.text('Partie '+n,lx,y1-62,al); bkTF(doc,F,'bold',big); for(;fs>22;fs-=2){ doc.setFontSize(fs); if(big.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=PW-112; })) break; } doc.setTextColor.apply(doc,on); doc.splitTextToSize(big,PW-112).slice(0,3).forEach(function(t){ doc.text(t,lx,y1,al); y1+=fs*1.08; });
    y1+=2; doc.setDrawColor.apply(doc,on); doc.setLineWidth(1.4); if(S.al==='c') doc.line(PW/2-44,y1-18,PW/2+44,y1-18); else doc.line(56,y1-18,144,y1-18); y1+=20; var nb=recs.length, z=nb>22?10.5:nb>12?12.5:15, st=z*1.72, mx=Math.floor((X.PH-60-y1)/st), tw=nb>mx, hf=Math.ceil(Math.min(nb,mx*2)/2); doc.setFont(F,'normal'); doc.setFontSize(z); doc.setTextColor.apply(doc,on);
    recs.slice(0,tw?mx*2:mx).forEach(function(r,i){ var c=tw&&i>=hf?1:0; doc.text(doc.splitTextToSize(r.name,tw?(PW-130)/2:PW-112)[0],tw?56+c*((PW-112)/2+8):lx,y1+(i-(c?hf:0))*st,tw?{}:al); });
    var ph=recs.find(function(r){ return r.image; }), yb=y1+(tw?hf:Math.min(nb,mx))*st+8, hh=Math.min(310,X.PH-56-yb); if(ph&&hh>170&&bksPhoto(X.b)!=='n') bksImg(doc,S.print==='n'?BKS.gray[ph.image]||ph.image:ph.image,56,X.PH-56-hh,PW-112,hh); return; }
  X.chrome('',0); doc.setFillColor.apply(doc,C); doc.rect(0,0,W,H,'F'); if(!light) bksMotif(doc,S.motif||'cercles',0,0,W,H,C,.09);
  doc.setFillColor.apply(doc,P.acc); doc.rect(0,H,W,4,'F'); var cx=W/2, y=H/2+10;
  doc.setFont(F,'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc,bksMix(on,C,.25)); doc.text('PARTIE '+n,cx,y-52,{align:'center'});
  bkTF(doc,F,'bold',name); doc.setFontSize(name.length>26?30:38); doc.setTextColor.apply(doc,on); doc.splitTextToSize(name,W-120).slice(0,3).forEach(function(t){ doc.text(t,cx,y,{align:'center'}); y+=42; });
  y=H+46; doc.setFont(F,'normal'); doc.setFontSize(12); var two=recs.length>16, half=Math.ceil(recs.length/2);
  recs.slice(0,36).forEach(function(r,i){ var col=two&&i>=half?1:0, yy=y+(i-(col?half:0))*22, x=two?(X.L+col*(X.R-X.L)/2):cx; doc.setTextColor.apply(doc,P.ink); doc.text(doc.splitTextToSize(r.name,two?(X.R-X.L)/2-14:X.R-X.L)[0],x,yy,two?{}:{align:'center'}); });
}
function bksDrawFam(X,cat,lay){
  var L=lay.filter(function(e){ return e.k==='fam'; }), n=L.findIndex(function(e){ return e.id===cat; })+1, recs=lay.filter(function(e){ return e.k==='rec'; }).map(function(e){ return bkR(e.id); }).filter(function(r){ return r&&bkCatOf(r)===cat; });
  if(BK_ST&&BK_ST.k){ bksSection(X,n,cat,recs); return; }
  var doc=X.doc, F=X.F, y=X.PH/2-120; X.chrome(cat.toUpperCase().slice(0,28),0);
  doc.setFont(F,'bold'); doc.setFontSize(11); X.rgb('setTextColor',X.GREY); doc.text('PARTIE '+n,X.cx,y,{align:'center',charSpace:2}); y+=40;
  doc.setFontSize(30); X.rgb('setTextColor',X.INK); doc.splitTextToSize(cat,X.R-X.L-40).forEach(function(t){ doc.text(t,X.cx,y,{align:'center'}); y+=38; });
  X.rgb('setDrawColor',X.INK); doc.setLineWidth(2); doc.line(X.cx-40,y-14,X.cx+40,y-14); y+=18; doc.setFont(F,'normal'); doc.setFontSize(11); recs.slice(0,24).forEach(function(r){ doc.text(r.name,X.cx,y,{align:'center'}); y+=17; });
}
// ── tableaux « Commande » et « Bon d'économat » ──
function bksCmdRows(b,lay){
  var tot=0, rows=[]; lay.forEach(function(e){ if(e.k!=='rec') return; var it=bkGetItem(b,e.id), r=bkR(e.id); if(!it||!r) return; var m=bksMult(it,b), kg=recWeight(r.id)*m, m0=Number(it.m)>0?Number(it.m):1; tot+=kg;
    rows.push([r.name,bksPcsTxt(it)||(m0!==1?'× '+String(fQ(m0)).replace('.',','):'—'),bksQty(kg,bksShow(b,'dec'))]); });
  return {title:'Commande',info:(b.order||'').trim(),head:['Recette','Pièces','Pâte à réaliser'],rows:rows,foot:['TOTAL','',bksQty(tot,bksShow(b,'dec'))]};
}
function bksBonRows(b){
  var list=(b.items||[]).filter(function(x){ return bkR(x.id); }).map(function(x){ return {id:x.id,m:bksMult(x,b)}; }), pl=ecoPlan(list), by={}, kg=0, cost=0, np=bkFm(b)==='atelier'||!bksShow(b,'cost');
  pl.flat.forEach(function(l){ var o=by[l.ingId]||(by[l.ingId]={q:0,u:{}}); o.q+=l.qty; o.u[l.from]=1; });
  var rows=Object.keys(by).map(function(id){ var g=bkIng(id), o=by[id], c=g?o.q*(g.price||0):0; kg+=o.q; cost+=c; return {n:g?g.name:'?',u:Object.keys(o.u).join(', '),r:[g?g.name:'?',o.q>0?fQtyNice(o.q):'Q.S.'].concat(np?[]:[g&&g.price>0?fEur(c):'—'])}; }).sort(function(a,c){ return a.n.localeCompare(c.n,'fr'); });
  return {title:'Bon d’économat',info:list.length+' recette'+(list.length>1?'s':'')+' · '+rows.length+' ingrédient'+(rows.length>1?'s':''),head:['Ingrédient','Quantité'].concat(np?[]:['Coût TTC']),uses:rows.map(function(x){ return x.u; }),rows:rows.map(function(x){ return x.r; }),foot:['TOTAL',fQtyNice(kg)].concat(np?[]:[fEur(cost)])};
}
function bksTable(X,G,label,W2){
  var doc=X.doc, F=X.F, P=bonPal(), HF=P.hf||X.INK, HT=P.ht||[255,255,255], xs, y=BK_ST&&BK_ST.foot==='bandeau'?76:66, n=0, W=X.R-X.L, Q=BK_ST&&BK_ST.tbl?Math.max(1,Math.min(1.28,560/((G.rows.length+3)*17))):1; if(G.uses&&Q>1.14) Q=1.14; W2*=Q;
  X.chrome(label,doc.getNumberOfPages()); bkTF(doc,F,'bold'); doc.setFontSize(24); X.rgb('setTextColor',X.INK); doc.text(G.title,X.L,y); X.rgb('setDrawColor',X.INK); doc.setLineWidth(1.5); doc.line(X.L,y+14,X.R,y+14); y+=34;
  if(G.info){ var l=doc.setFont(F,'normal').setFontSize(10).splitTextToSize(G.info,W-24).slice(0,14); if(G.title==='Commande'){ X.rgb('setFillColor',P.beige); doc.rect(X.L,y-8,W,l.length*14+16,'F'); X.rgb('setFillColor',P.acc||X.INK); doc.rect(X.L,y-8,3,l.length*14+16,'F'); X.rgb('setTextColor',X.INK); doc.text(l,X.L+14,y+8,{lineHeightFactor:1.4}); y+=l.length*14+22; } else { X.rgb('setTextColor',X.GREY); doc.text(l,X.L,y+2); y+=16; } }
  xs=G.head.map(function(_,i){ return i?X.R-4-(G.head.length-1-i)*W2:X.L+4; });
  function row(c,st,alt){ var hd=st==='h'||st==='f', h=(hd?20:17)*Q; if(hd){ X.rgb('setFillColor',HF); doc.rect(X.L,y,W,h,'F'); } else if(alt){ X.rgb('setFillColor',P.alt); doc.rect(X.L,y,W,h,'F'); }
    doc.setFontSize((hd?9:9.5)*Q); X.rgb('setTextColor',hd?HT:X.INK); c.forEach(function(t,i){ doc.setFont(F,hd||i===c.length-1?'bold':'normal'); if(i) doc.text(String(t),xs[i],y+h-6*Q,{align:'right'}); else doc.text(doc.splitTextToSize(String(t),xs[1]-xs[0]-W2+(G.uses?-108:0))[0]||'',xs[0],y+h-6*Q); }); y+=h; }
  row(G.head,'h'); if(G.uses){ X.rgb('setTextColor',HT); doc.text('Utilisé dans',xs[1]-W2-96,y-6*Q); }
  G.rows.forEach(function(r,i){ if(y+17*Q>X.BOTTOM-10){ X.np(); X.chrome(label,doc.getNumberOfPages()); y=46; row(G.head,'h'); } var y0=y; row(r,'',i%2===1);
    if(G.uses){ doc.setFont(F,'normal'); doc.setFontSize(7*Q); X.rgb('setTextColor',X.GREY); var u=doc.splitTextToSize(G.uses[i],116), t=u[0]||''; doc.text(u.length>1?t.replace(/,?\s*$/,'')+'…':t,xs[1]-W2-96,y0+11*Q); } });
  if(y+20*Q>X.BOTTOM){ X.np(); X.chrome(label,doc.getNumberOfPages()); y=46; } row(G.foot,'f'); return y;
}
function bksDrawCmd(X,lay){ bksTable(X,bksCmdRows(X.b,lay),'COMMANDE',120); }
function bksDrawBon(X){ var y=bksTable(X,bksBonRows(X.b),'BON D’ÉCONOMAT',74), doc=X.doc; if(y+60<X.BOTTOM){ y+=44; doc.setFont(X.F,'normal'); doc.setFontSize(9); X.rgb('setTextColor',X.GREY); var w=(X.R-X.L)/3; ['Préparé le','Par','Visa'].forEach(function(t,i){ var x=X.L+i*w; doc.text(t,x,y); X.rgb('setDrawColor',X.GREY); doc.setLineWidth(.5); doc.line(x+doc.getTextWidth(t)+6,y+1,x+w-16,y+1); }); } }
(function(){
  // place des pages : commande après le sommaire, intercalaires par catégorie, bon à la fin
  var _k=bkCanon; bkCanon=function(b,items){
    var c=_k.apply(this,arguments), sh=b.show||{}, i;
    if(sh.fam===true&&!bkChaps(b).length){ var o=[], last=null; c.forEach(function(e){ if(e.k==='rec'){ var r=bkR(e.id), g=r?bkCatOf(r):''; if(g&&g!==last){ last=g; o.push({k:'fam',id:g}); } } o.push(e); }); c=o; }
    if(sh.cmd===true){ i=c.findIndex(function(e){ return e.k!=='cover'&&e.k!=='toc'; }); c.splice(i<0?c.length:i,0,{k:'cmd'}); }
    if(sh.bon===true){ i=c.findIndex(function(e){ return e.k==='index'; }); c.splice(i<0?c.length:i,0,{k:'bon'}); }
    return c;
  };
  var _l=boLabel; boLabel=function(e){ return e.k==='cmd'?'Commande':e.k==='bon'?'Bon d’économat':e.k==='fam'?'Intercalaire · '+e.id:_l.apply(this,arguments); };
  // Word et Excel : couleurs du style du livre
  var _x=exBook; exBook=function(id,fmt){ if(fmt==='pdf') return _x.apply(this,arguments); var o=BK_ST; try{ BK_ST=bksStyle(bkAll().find(function(b){ return b.id===id; })); return _x.apply(this,arguments); } finally { BK_ST=o; } };
})();
// Word et Excel : mêmes colonnes de quantités que le PDF
function exColsRows(f,np){
  var s=f.sections[0], base=!f.noBase, many=f.cols.length>1; if(many) np=true;
  var q=function(r){ return f.cols.map(function(c){ return r.kg>0?bksQty(r.kg*c.k,f.dec):/^Q/.test(r.qty)?'Q.S.':'—'; }); };
  return {b:(base?1:0)+1, head:['Ingrédients'].concat(base?[f.baseH||'Base']:[],f.cols.map(function(c){ return c.h; }),np?[]:['Coût TTC']),
    rows:s.rows.map(function(r){ var n=r.name+(r.sub?' (sous-recette)':''); return [r.pct?n+' '+r.pct:n].concat(base?[r.qty]:[],q(r),np?[]:[r.noPrice?'—':fEur(r.cost)]); }),
    foot:['TOTAL'].concat(base?[fQtyNice(s.weight)]:[],f.cols.map(function(c){ return bksQty(s.weight*c.k,f.dec); }),np?[]:[fEur(f.cost)])};
}
function exColsSheet(f,np){
  var T=exColsRows(f,np), rows=[[{v:f.name,s:'h'}],[{v:f.subt||ficheSubtitle(f),s:'sub'}],[],{f:'ink',r:T.head.map(function(h,i){ return {v:h,s:i?'br':'b'}; })}];
  T.rows.forEach(function(r,i){ rows.push({f:i%2?'alt':'',r:r.map(function(c,j){ return j?exNum(c,j===T.b?'q':'qs'):c; })}); }); rows.push({f:'ink',r:T.foot.map(function(c,j){ return j?exNum(c,'br'):{v:c,s:'b'}; })});
  var al=f.noAlg?[]:exAlg(f); if(al.length){ rows.push([],[{v:'Allergènes',s:'h2'}]); al.forEach(function(l){ rows.push([{v:l.t,s:l.i?'sub':l.b?'b':''}]); }); }
  if(f.process&&f.process.length){ rows.push([],[{v:'Procédé',s:'h2'}]); f.process.forEach(function(p){ exProcText(p).split('\n').forEach(function(l){ if(l.trim()) rows.push([l.trim()]); }); }); }
  rows.band='FICHE TECHNIQUE'; return rows;
}

// ══ ÉTAPE CONTENU ══════════════════════════════════════════════════════
bksCntHTML=function(b){
  var sh=b.show||{}, ph=bksPhoto(b), rd=Number(sh.round)||0, ch=bkChaps(b).length;
  function seg(k,L,cur,lab){ return '<div class="bka-lb">'+lab+'</div><div class="seg bka-seg" role="group" aria-label="'+lab+'">'+L.map(function(x){ return '<button type="button" class="'+(cur===x[0]?'on':'')+'" aria-pressed="'+(cur===x[0])+'" onclick="bksSet(\''+k+'\','+(typeof x[0]==='number'?x[0]:'\''+x[0]+'\'')+')">'+x[1]+'</button>'; }).join('')+'</div>'; }
  function ck(k,on,t,s){ return '<label class="bka-ck"><input type="checkbox"'+(on?' checked':'')+' onchange="bksSet(\''+k+'\',this.checked)"><span><b>'+t+'</b><small>'+s+'</small></span></label>'; }
  var def=function(k){ return bksShow(b,k); }, opt=function(k){ return sh[k]===true; };
  return '<h4 class="bka-h">Quantités à réaliser</h4>'+seg('round',[[0,'Exact'],[10,'Aux 10 g'],[100,'Aux 100 g']],rd,'Arrondir la pâte au-dessus')+
      ck('dec',def('dec'),'Une décimale','327,3 g au lieu de 327 g')+ck('base',def('base'),'Garder la recette de base','Colonne « Base » à côté de « À réaliser »')+ck('sep',opt('sep'),'Détailler les préparations communes','Une crème utilisée par trois recettes : une colonne par recette')+
    '<h4 class="bka-h">Sur les fiches</h4>'+(bksStyle(b).tbl?seg('size',[['','Le plus grand possible'],['n','Normal']],sh.size||'','Taille du texte'):'')+seg('photo',[['n','Aucune'],['s','Petite'],['b','Grande']],ph,'Photo de la recette')+
      ck('pct',def('pct'),'Pourcentages du boulanger','La farine vaut 100 %')+ck('th',def('th'),'Hydratation','Eau ÷ farine, pour les pâtes')+ck('proc',def('proc'),'Procédé','Les étapes de fabrication')+ck('alg',def('alg'),'Allergènes','Sous le tableau des ingrédients')+ck('cost',def('cost')&&bkFm(b)!=='atelier','Prix et coûts','À enlever pour des stagiaires')+
    '<h4 class="bka-h">Pages du livre</h4>'+ck('toc',def('toc'),'Sommaire','Avec les numéros de page')+
      ck(ch?'chap':'fam',ch?b.chapPages!==false:opt('fam'),'Pages intercalaires',ch?'Une avant chaque chapitre':'Une avant chaque catégorie')+
      ck('cmd',opt('cmd'),'Page « Commande »','Au début : ce qu’il faut produire, recette par recette')+
      (opt('cmd')?'<label class="bka-f"><span class="re-lb">Informations de commande</span><textarea class="fi" id="bka-order" rows="2" placeholder="Client, livraison, remarques…" oninput="bksOrder(this.value)">'+esc(b.order||'')+'</textarea></label>':'')+
      ck('bon',opt('bon'),'Bon d’économat','À la fin : tous les ingrédients additionnés')+
    '<h4 class="bka-h">Textes et quantités</h4><p class="bka-hint">Touche un titre, une quantité ou un procédé dans l’aperçu pour le changer. Seul ce livre est modifié.</p><button type="button" class="btn btn-ghost btn-sm" onclick="bksReset()"'+(b.items.some(function(x){ return x.ov; })?'':' disabled')+'>'+ic('undo')+' Reprendre les recettes d’origine</button>';
};
bksSet=function(k,v){
  if(bk2Frozen()) return bksRe0(); var b=bkGet(); if(!b.id) return; b.show=Object.assign({},b.show||{});
  if(k==='chap') b.chapPages=!!v;
  else if(k==='fam'||k==='cmd'||k==='bon'||k==='sep'){ if(v) b.show[k]=true; else delete b.show[k]; }
  else if(k==='size'){ if(v) b.show.size=v; else delete b.show.size; }
  else if(k==='round'){ if(v) b.show.round=v; else delete b.show.round; }
  else if(k==='cost'){ if(v){ delete b.show.cost; if(b.fiche==='atelier') delete b.fiche; } else b.show.cost=false; }
  else if(v===true) delete b.show[k]; else b.show[k]=v;
  if(v&&b.layout) b.layoutKnown=(b.layoutKnown||['cover:','toc:']).filter(function(x){ return x.split(':')[0]!==k; });   // page remise : à sa place habituelle
  bkSave(b); if(k==='chap') bk2Changed(b); bksRe0();
};
function bksRe0(){ var b=bkGet(), e=document.getElementById('bka-cnt'), a=document.activeElement; if(e&&!(a&&a.id==='bka-order')) e.innerHTML=bksCntHTML(b); e=document.getElementById('bk-fm'); if(e) e.innerHTML=bkFmHTML(b); }
function bksOrder(v){ var b=bkGet(); if(!b.id) return; if(v.trim()) b.order=v; else delete b.order; bkSave(b); }
function bksReset(){
  var b=bkGet(), L=b.items.filter(function(x){ return x.ov; }); if(!L.length||bk2Frozen()) return;
  gfAsk({title:'Reprendre les recettes d’origine ?',html:'<p>'+(L.length>1?'Ces recettes ont été adaptées':'Cette recette a été adaptée')+' pour le livre :</p>'+gfNames(L.map(function(x){ return bkR(x.id)||{}; }))+'<p>Leurs titres, quantités et procédés redeviendront ceux de ton carnet.</p>',btn:[{t:'Reprendre l’origine',c:'btn-gold',f:function(){ var z=bkGet(); z.items.forEach(function(x){ delete x.ov; }); bkSave(z); renderLivre(true); toast('Recettes d’origine reprises','ok'); }},{t:'Annuler'}]});
}
(function(){ var _f=bkFmSet; bkFmSet=function(v){ var b=bkGet(); if(b.id&&v==='full'&&b.show&&b.show.cost===false){ delete b.show.cost; bkSave(b); } var r=_f.apply(this,arguments); bksRe0(); return r; }; })();

// ══ MODIFIER DANS L'APERÇU ═════════════════════════════════════════════
// barre « À réaliser » et zones à toucher, posées sur les pages dessinées
function bksTools(x,p,e){
  var t=x.querySelector('.bka-tl'), h=x.querySelector('.bka-hs'), b=bkGet(), g=(BKS.ranges||[]).find(function(r){ return p===r.from&&BKS.lay[r.e]===e; });
  if(!t.contains(document.activeElement)){
    var it=BKS.fm!=='duo'&&e&&e.k==='rec'&&g?bkItem(b,e.id):null, pc=it&&(it.pcs||[])[0], J=it&&"'"+escJS(it.id)+"'";
    t.innerHTML=it?'<span>À réaliser</span><input type="text" inputmode="decimal" value="'+(pc&&pc.n?String(pc.n).replace('.',','):'')+'" placeholder="pièces" aria-label="Nombre de pièces" onchange="bksTlSet('+J+',\'n\',this.value)">×<input type="text" inputmode="decimal" value="'+(pc&&pc.w?String(pc.w).replace('.',','):'')+'" placeholder="poids" aria-label="Poids d’une pièce en grammes" onchange="bksTlSet('+J+',\'w\',this.value)">g'+((it.pcs||[]).length>1?' <em>+ '+(it.pcs.length-1)+' format'+(it.pcs.length>2?'s':'')+'</em>':'')+(bksPcsKg(it)>0?'<b>'+fQtyNice(bksPcsKg(it))+'</b>':''):'';
  }
  if(h.querySelector('input')) return; var LB={name:'Changer le titre',qty:'Changer la quantité',proc:'Changer le procédé',bt:'Changer le titre du livre',bs:'Changer le sous-titre'};
  h.innerHTML=(BKS.hits||[]).map(function(z,i){ return z.p!==p?'':'<button type="button" class="h-'+z.t+'" style="left:'+(z.x/5.9528).toFixed(2)+'%;top:'+(z.y/8.4189).toFixed(2)+'%;width:'+(z.w/5.9528).toFixed(2)+'%;height:'+(z.h/8.4189).toFixed(2)+'%" title="'+LB[z.t]+'" aria-label="'+LB[z.t]+(z.t==='qty'||z.t==='name'?' : '+esc(z.v):'')+'" onclick="bksEditAt('+i+',this)"></button>'; }).join('');
}
function bksTlSet(id,k,v){ var b=bkGet(), it=bkItem(b,id); if(!it) return; var n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'))||0; bksPcPut(id,function(l){ if(!l.length) l.push({n:0,w:0}); l[0]=Object.assign({},l[0]); l[0][k]=n>0?n:0; if(!l[0].n&&!l[0].w) l.shift(); }); }
function bksEditAt(i,el){
  var z=BKS.hits[i], b=bkGet(); if(!z||bk2Frozen()) return;
  if(z.t==='proc'){ bkEdit(z.id); setTimeout(function(){ var n=document.querySelector('#m-bkedit .rte-ed,#m-bkedit [contenteditable]'); if(n){ n.scrollIntoView({block:'center'}); n.focus(); } },150); return; }
  var inp=document.createElement('input'), done=false; inp.type='text'; inp.value=z.v; inp.className='h-in h-'+z.t; inp.setAttribute('aria-label',el.getAttribute('aria-label')); ['left','top','width','height'].forEach(function(k){ inp.style[k]=el.style[k]; }); inp.style.fontSize=Math.max(11,(z.t==='name'?21:z.t==='bt'?28:z.t==='bs'?12:9)*BKS.w/595)+'px';
  function end(ok){ if(done) return; done=true; var v=inp.value.trim(); inp.remove(); if(ok&&v!==String(z.v).trim()) bksEditSave(z,v); }
  inp.onblur=function(){ end(true); }; inp.onkeydown=function(e){ e.stopPropagation(); if(e.key==='Enter') end(true); else if(e.key==='Escape') end(false); }; el.parentNode.appendChild(inp); inp.focus(); inp.select();
}
function bksEditSave(z,v){
  var b=bkGet(), it;
  if(z.t==='bt'||z.t==='bs'){ bkField(z.t==='bt'?'title':'sub',v); var f=document.getElementById(z.t==='bt'?'bk-title':'bk-sub'); if(f) f.value=v; return; }
  it=bkItem(b,z.id); if(!it) return; var r=bkR(z.id);
  if(z.t==='name'){ var ov=Object.assign({},it.ov||{}); if(v&&v!==r.name) ov.name=v; else delete ov.name; if(Object.keys(ov).length) it.ov=ov; else delete it.ov; bkSave(b); renderLivre(true); return; }
  var m=/^([\d\s.,]+)\s*([a-zA-Zéè]*)/.exec(v), n=m?parseFloat(m[1].replace(/\s/g,'').replace(',','.')):NaN, qs=/^q\.?\s*s/i.test(v), u=(m&&m[2]||'').toLowerCase(); if(!qs&&!(n>=0)){ toast('Écris une quantité, par exemple 850 g ou 1,2 kg','err'); bksLive(true); return; }
  var L=bkiItems(z.id), x=L[z.i], M=Number(it.m)>0?Number(it.m):1; if(!x) return; if(qs) n=0;
  if(x.type==='ingredient'){ var k={g:'g',gr:'g',kg:'kg',ml:'ml',cl:'cl',l:'L'}[u]; if(k) x.unit=k; else if(!u&&/^(g|kg)$/.test(x.unit)){ var ou=/\bkg\b/.test(z.v)?'kg':'g'; x.unit=ou; } x.qty=Math.round(n/M*1e6)/1e6; }
  else { var w=bkWith(b,function(){ return recWeight(x.refId); }), kg=u==='kg'||(!u&&/\bkg\b/.test(z.v))?n:n/1000; x.qty=w>0?Math.round(kg/w/M*1e6)/1e6:n; }
  bkiPut(z.id,L); renderLivre(true);
}

// ══ MES STYLES ═════════════════════════════════════════════════════════
var BKS_MY='v4_bkstyles';
function bksMine(){ try{ var a=JSON.parse(LS.getItem(BKS_MY)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function bksMinePut(a){ LS.setItem(BKS_MY,JSON.stringify(a)); }
(function(){ CL_KEYS[BKS_MY]=['cfg']; if(CL_CFG_KEYS.indexOf(BKS_MY)<0) CL_CFG_KEYS.push(BKS_MY); if(ACCT_KEYS.indexOf(BKS_MY)<0) ACCT_KEYS.push(BKS_MY); if(BK_EXTRA_KEYS.indexOf(BKS_MY)<0) BK_EXTRA_KEYS.push(BKS_MY); })();
function bksGalHTML(cur){
  function one(s,my){ return '<div class="bka-sw"><button type="button" class="bka-s'+(cur===s.k?' on':'')+'" aria-pressed="'+(cur===s.k)+'" onclick="bksPick(\''+s.k+'\')">'+bksThumb(s)+'<b>'+esc(s.n)+'</b><small>'+esc(s.d||'')+'</small></button>'+(my?'<button type="button" class="bka-se" onclick="bksMk(\''+s.k+'\')" aria-label="Modifier le style '+esc(s.n)+'">'+ic('edit')+'</button>':'')+'</div>'; }
  var gs=BKD_GR;
  return '<h4 class="bka-h">Mes styles</h4><div class="bka-gal"><button type="button" class="bka-s bka-new" onclick="bksMk()"><span class="bka-th">'+ic('plus')+'</span><b>Nouveau style</b><small>À partir du PDF ou d’une photo de ton livre, ou de zéro</small></button>'+bksMine().map(function(s){ return one(s,true); }).join('')+'</div>'+
    gs.map(function(g){ return '<h4 class="bka-h">'+g+'</h4><div class="bka-gal">'+BK_STYLES.filter(function(s){ return s.g===g; }).map(function(s){ return one(s); }).join('')+'</div>'; }).join('');
}
function bksHexOf(c){ return '#'+bonHex(c); }
function bksPal(ink,beige,acc){ return {ink:ink,beige:beige,acc:acc,alt:bksMix(beige,[255,255,255],.62),sep:bksMix(beige,[0,0,0],.08)}; }
var BKM2=null;
function bksMk(k){
  var b=bkGet(), base=k?bksMine().find(function(s){ return s.k===k; }):bksDef(b), p=base.pal||bksStyle({style:base.k}).pal;
  BKM2=JSON.parse(JSON.stringify(Object.assign({band:'none',head:'plain',cover:'full'},base,{k:k||'',n:k?base.n:'Mon style',d:'Créé par moi',cover:base.cover==='rules'?'frame':base.cover,pal:{ink:p.ink,beige:p.beige,alt:p.alt,sep:p.sep,acc:p.acc||p.ink}}))); delete BKM2.g; if(p.bleu) BKM2.pal.bleu=p.bleu; if(p.ht&&BKM2.page) BKM2.pal.ht=p.ht; if(BKD_CV[BKM2.cover]) BKM2.cv0=BKM2.cover;
  var ov=document.getElementById('m-bksty'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bksty'; document.body.appendChild(ov); }
  ov.innerHTML='<div class="modal bka-mk" role="dialog" aria-modal="true" aria-labelledby="bka-mt"><div class="m-grip"></div><div class="m-hdr"><h3 id="bka-mt">'+(k?'Modifier le style':'Nouveau style')+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bksty\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bka-mb"></div><div class="m-foot">'+(k?'<button type="button" class="btn btn-ghost" onclick="bksMkDel()">'+ic('trash')+' Supprimer</button>':'<button type="button" class="btn btn-ghost" onclick="closeMod(\'m-bksty\')">Annuler</button>')+'<button type="button" class="btn btn-gold btn-full" onclick="bksMkSave()">'+ic('check')+' Enregistrer et utiliser</button></div></div>';
  bksMkPaint(); openMod('m-bksty');
}
function bksMkPaint(msg){
  var s=BKM2, e=document.getElementById('bka-mb'); if(!e) return;
  function seg(k,l,L){ return '<div class="bka-lb">'+l+'</div><div class="seg bka-seg" role="group" aria-label="'+l+'">'+L.map(function(x){ var on=(s[k]||'')===x[0]; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="BKM2.'+k+'=\''+x[0]+'\';bksMkPaint()">'+x[1]+'</button>'; }).join('')+'</div>'; }
  function col(k,l){ return '<label class="bka-co"><input type="color" value="'+bksHexOf(s.pal[k]).toLowerCase()+'" oninput="bksMkCol(\''+k+'\',this.value)"><span>'+l+'</span></label>'; }
  e.innerHTML='<button type="button" class="bka-im" onclick="document.getElementById(\'bka-mf\').click()">'+ic('upload')+'<span><b>Partir de mon livre</b><small>Choisis son PDF ou une photo d’une page : l’appli reprend ses couleurs et sa mise en page</small></span></button><input type="file" id="bka-mf" accept="application/pdf,image/*" style="display:none" onchange="bksMkFile(this)">'+(msg?'<div class="bka-hint" role="status">'+esc(msg)+'</div>':'')+
    '<div class="bka-mg"><div class="bka-mp">'+bksThumb(s)+'</div><div><label class="bka-f"><span class="re-lb">Nom du style</span><input class="fi" id="bka-mn" value="'+esc(s.n)+'" maxlength="30" oninput="BKM2.n=this.value"></label><div class="bka-cs">'+col('ink','Principale')+col('beige','Fond')+col('acc','Accent')+'</div></div></div>'+
    (s.tbl?seg('tbl','Tableau des ingrédients',[['axe','Autour d’un axe'],['filets','Filets fins'],['panneau','Panneau'],['grille','Quadrillé'],['liste','Liste centrée'],['cahier','Cahier']])+seg('foot','Décor des pages',[['simple','Simple'],['bande','Sur le côté'],['haut','Numéro en haut'],['ruban','Ruban'],['bandeau','Bandeau décoré'],['etoiles','Étoiles'],['cahier','Cahier']]).replace(/BKM2\.foot='(\w+)';bksMkPaint\(\)/g,"bkdFoot('$1')")+seg('al','Titre des fiches',[['l','À gauche'],['c','Au centre']]):seg('band','Bandeau',[['none','Aucun'],['top','En haut'],['side','Sur le côté']])+seg('head','Titre des fiches',[['plain','Avec un filet'],['bar','Dans un bloc']]))+seg('tf','Police des titres',BKD_TF)+seg('cover','Couverture',(BKM2.cv0?[[BKM2.cv0,'Dessinée']]:[]).concat([['full','Pleine'],['panel','Photo'],['frame','Cadre']]))+
    seg('motif','Motif',[['cercles','Cercles'],['epis','Épis'],['vichy','Carreaux'],['damier','Damier'],['grille','Quadrillé'],['diag','Grignes'],['croissant','Croissants'],['croute','Croûte'],['feuillete','Feuilletage'],['rosace','Rosace'],['galettes','Galettes'],['tissage','Tissage'],['etoiles','Étoiles'],['lune','Lune']])+seg('photo','Photo des fiches',[['s','Petite'],['b','Grande']])+seg('info','Informations de la recette',[['','En une ligne'],['row',s.tbl?'Mise en avant':'En cases']]);
}
function bksMkCol(k,v){ var o=BKM2.pal; BKM2.pal=bksPal.apply(null,['ink','beige','acc'].map(function(x){ return x===k?bkHex(v):BKM2.pal[x]; })); if(o.bleu) BKM2.pal.bleu=o.bleu; if(BKM2.page){ BKM2.pal.ht=BKM2.page; BKM2.pal.alt=bksMix(BKM2.pal.beige,BKM2.page,.5); BKM2.pal.sep=bksMix(BKM2.pal.beige,[255,255,255],.24); } var t=document.querySelector('#bka-mb .bka-mp'); if(t) t.innerHTML=bksThumb(BKM2); }
function bksMkSave(){
  var s=BKM2; s.n=(s.n||'').trim()||'Mon style'; if(!s.tf) delete s.tf; if(!s.info) delete s.info; if(s.photo!=='b') delete s.photo; if(!s.k) s.k='my:'+uid();
  var a=bksMine(), i=a.findIndex(function(x){ return x.k===s.k; }); if(i>=0) a[i]=s; else a.unshift(s); bksMinePut(a); closeMod('m-bksty'); bksPick(s.k); toast('Style « '+s.n+' » enregistré','ok');
}
function bksMkDel(){ var k=BKM2.k, old=bksMine(), n=BKM2.n; bksMinePut(old.filter(function(x){ return x.k!==k; })); closeMod('m-bksty'); var b=bkGet(); bksRe(b); toastUndo('Style « '+n+' » supprimé',function(){ bksMinePut(old); bksRe(bkGet()); }); }
// ── lire les couleurs et la mise en page d'un livre existant (tout reste sur l'appareil) ──
function bksMkFile(inp){
  var f=inp.files&&inp.files[0]; inp.value=''; if(!f) return; bksMkPaint('Lecture de « '+f.name+' »…');
  bksReadDoc(f).then(function(r){ var s=BKM2; if(!s) return; ['tbl','foot','al','up','ttl','ts','pas','page','palL','sec','cv0','info'].forEach(function(k){ delete s[k]; }); Object.assign(s,r); if(!s.k){ var n=f.name.replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim().slice(0,30); if(n) s.n=n; } bksMkPaint('Couleurs et mise en page reprises. Ajuste ce que tu veux, puis enregistre.'); },function(e){ if(window.console) console.warn(e); bksMkPaint('Ce fichier n’a pas pu être lu. Essaie avec une photo bien droite d’une page.'); });
}
function bksReadDoc(f){
  var pdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);
  function cv(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
  if(!pdf) return new Promise(function(ok,ko){ var u=URL.createObjectURL(f), im=new Image(); im.onload=function(){ var s=420/Math.max(im.naturalWidth,im.naturalHeight), c=cv(im.naturalWidth*s,im.naturalHeight*s); c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); ok(bksAnalyse([c],null,false)); }; im.onerror=function(){ URL.revokeObjectURL(u); ko(new Error('image')); }; im.src=u; });
  return poLibs().then(function(){ return f.arrayBuffer(); }).then(function(b){ return pdfjsLib.getDocument({data:b}).promise; }).then(function(doc){
    var n=doc.numPages, want=[1,2,3,4,Math.ceil(n/2)].filter(function(p,i,a){ return p<=n&&a.indexOf(p)===i; }), pages=[], big={h:0,serif:null}, ch=Promise.resolve();
    want.forEach(function(p){ ch=ch.then(function(){ return doc.getPage(p); }).then(function(pg){ var v0=pg.getViewport({scale:1}), v=pg.getViewport({scale:420/Math.max(v0.width,v0.height)}), c=cv(v.width,v.height), x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
      return pg.render({canvasContext:x,viewport:v}).promise.then(function(){ pages.push(c); return pg.getTextContent(); }).then(function(t){ t.items.forEach(function(i){ var h=Math.abs(i.transform[3])||i.height||0, st=t.styles[i.fontName]; if(i.str.trim().length>2&&h>big.h&&st){ big.h=h; big.serif=/(^|[^-])serif/.test((st.fontFamily||'').replace('sans-serif','')); } }); }); }); });
    return ch.then(function(){ var r=bksAnalyse(pages,big.serif,n>1); doc.destroy(); return r; });
  });
}
function bksAnalyse(pages,serif,hasCover){
  var bins={}, tot=0, lum=function(c){ return c[0]*.299+c[1]*.587+c[2]*.114; }, sat=function(c){ var a=Math.max.apply(null,c), b=Math.min.apply(null,c); return a?(a-b)/a:0; }, dist=function(a,b){ return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]); };
  var D=pages.map(function(c){ return {w:c.width,h:c.height,d:c.getContext('2d').getImageData(0,0,c.width,c.height).data}; });
  D.forEach(function(p){ for(var i=0;i<p.d.length;i+=8){ var r=p.d[i],g=p.d[i+1],b=p.d[i+2], k=(r>>4)+','+(g>>4)+','+(b>>4), o=bins[k]||(bins[k]=[0,0,0,0]); o[0]++; o[1]+=r; o[2]+=g; o[3]+=b; tot++; } });
  var L=Object.keys(bins).map(function(k){ var o=bins[k]; return {n:o[0]/tot,c:[o[1]/o[0],o[2]/o[0],o[3]/o[0]].map(Math.round)}; }).sort(function(a,b){ return b.n-a.n; });
  function best(f,w){ var m=null, s=0; L.forEach(function(x){ if(f(x)){ var v=w(x); if(v>s){ s=v; m=x.c; } } }); return m; }
  var ink=best(function(x){ return lum(x.c)<125&&x.n>.0008; },function(x){ return x.n*(sat(x.c)>.25&&lum(x.c)>18?3:1); })||[30,30,30];
  var beige=best(function(x){ return lum(x.c)>178&&lum(x.c)<249&&x.n>.004&&(sat(x.c)>.02||lum(x.c)<244); },function(x){ return x.n*(sat(x.c)>.04?2:1); })||bksMix(ink,[255,255,255],.88);
  var acc=best(function(x){ return sat(x.c)>.38&&lum(x.c)>45&&lum(x.c)<190&&dist(x.c,ink)>90&&x.n>.0004; },function(x){ return x.n*sat(x.c); })||ink;
  while(lum(ink)>105) ink=bksMix(ink,[0,0,0],.15); var a2=acc; while(lum(a2)>125) a2=bksMix(a2,[0,0,0],.12);
  // une zone unie et colorée (bandeau, bloc de titre)
  function zone(p,x0,y0,x1,y1){ var n=0,s=[0,0,0],q=0,x,y,i,k; for(y=Math.round(y0*p.h);y<y1*p.h;y+=2) for(x=Math.round(x0*p.w);x<x1*p.w;x+=2){ i=(y*p.w+x)*4; for(k=0;k<3;k++) s[k]+=p.d[i+k]; n++; } if(!n) return null; var m=s.map(function(v){ return v/n; }); for(y=Math.round(y0*p.h);y<y1*p.h;y+=2) for(x=Math.round(x0*p.w);x<x1*p.w;x+=2){ i=(y*p.w+x)*4; if(dist([p.d[i],p.d[i+1],p.d[i+2]],m)<48) q++; } return {c:m.map(Math.round),u:q/n}; }
  var inner=hasCover&&D.length>1?D.slice(1):D, vote={side:0,top:0,bar:0};
  inner.forEach(function(p){ var mid=zone(p,.3,.5,.7,.9)||{c:[255,255,255]}, si=zone(p,.94,.3,.985,.95), t=zone(p,.05,.002,.95,.012), b=zone(p,.04,.02,.5,.035); if(si&&si.u>.75&&dist(si.c,mid.c)>14&&lum(si.c)<250) vote.side++; if(t&&t.u>.8&&lum(t.c)<200&&dist(t.c,mid.c)>60) vote.top++; if(b&&b.u>.75&&lum(b.c)<150) vote.bar++; });
  var q=inner.length/2, bar=vote.bar>=q&&vote.bar>0, r={pal:bksPal(ink,beige,a2),band:vote.side>=q&&vote.side>0?'side':vote.top>=q&&vote.top>0&&!bar?'top':'none',head:bar?'bar':'plain',motif:'cercles'};
  if(hasCover){ var c0=zone(D[0],.04,.05,.96,.95), up=zone(D[0],.05,.05,.95,.45), dn=zone(D[0],.05,.6,.95,.95); r.cover=c0&&c0.u>.6&&lum(c0.c)<225?'full':up&&dn&&dn.u>.5&&lum(dn.c)<225&&(up.u<.45||dist(up.c,dn.c)>150)?'panel':'frame'; }
  if(serif!=null) r.tf=serif?'times':''; return r;
}
