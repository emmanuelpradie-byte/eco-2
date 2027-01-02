// ══ IMPORT : LECTURE PAR LA POSITION DES MOTS ═════════════════════════
// Un tableau de recette se reconnaît à sa colonne de quantités : une suite de
// lignes « nom … quantité » alignées, le plus souvent fermée par TOTAL. On lit
// les tableaux à partir des coordonnées (PDF, Word, photo), le nom de la recette
// à partir des gros titres, et on vérifie la somme avec le total du document.
var LP={
  U:'kgs?|kilos?|kilogrammes?|g|gr|grs|grammes?|mg|l|litres?|ml|cl|dl|pi[èe]ces?|pcs?|pce|p|u|unit[ée]s?|enti[èe]re?s?|bottes?|feuilles?|gousses?|œufs?|oeufs?|sachets?|tranches?|pinc[ée]es?',
  N:'(?:\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(?:[.,]\\d+)?',
  QS:/^(q\.?\s?s\.?|quantit[ée] suffisante)$/i, PCT:/^\d+(?:[.,]\d+)?\s*%$/, EUR:/€|\beuros?\b/i,
  GEN:/^(i?ngr[ée]dients?\b|mati[èe]res? premi|mati[èe]res?\s*$|d[ée]signation|produits?\s*:?$|quantit[ée]s?\b|qt[ée]s?\b|poids\b|masses?\b|grammages?\b|grammes?\s*:?$|(la )?commande\s*:?$|mise en (œ|oe)uvre|recettes?(\s*(de base|au kilo))?\s*:?$|recette pour\b|base\s*:?$|garnitures?\s*:?$|compositions?\b|pour \d|pour une?\b|pour\s*$|\d+\s?pi[èe]ces?$|\(?\s*[×x*+«»]\s*\d|en (g|kg|grammes)\b|proc[ée]d[ée]r?\b|m[ée]thode|unit[ée]s?\s*$|prix\b|co[ûu]t\b|%|fiche technique|\d+([.,]\d+)? recettes?\s*$|pr[ée]parations?\s*:?$|notes?\b)/i,
  MAIN:/^(i?ngr[ée]dients?|p[ée]trissage|p[âa]te finale|montage|assemblage|composition|garnitures?$|garniture (pour|\())/i,
  MERGE:/^(fin de p[ée]trissage|p[ée]trissage|bassinage|incorporation|tourage|beurrage)\b/i,
  STEP:/^(autolyse|p[ée]trissage|frasage|pointage|pesage|pes[ée]e|division|d[ée]tente|fa[çc]onnage|appr[êe]t|cuisson|dorage|ressuage|tourage|d[ée]taillage|laminage|lamage|fermentation|conservation|mise en forme|incorporation|temp[ée]rature|consistance|rabat|d[ée]taillage et fa[çc]onnage|proc[ée]d[ée]r?|m[ée]thode|mode op[ée]ratoire|pr[ée]paration|recette)( de travail)?\s*:?$/i,
  RESET:/^(m[ée]thode|montage|proc[ée]d|mode op|p[ée]trissage|temp[ée]rature de base|mat[ée]riel|allerg|argument|d[ée]taillage|fa[çc]onnage|finitions?\b)/i,
  HDR:/^(ingr[ée]dients?|mati[èe]res?( premi[èe]res?)?|produits?|d[ée]signations?|grammes?|recettes?( de base| au kilo)?|quantit[ée]s?|total (de )?farines?|poids (bac|pi[èe]ce|cru|cuit)|mise en (œ|oe)uvre|temps|dur[ée]e|cuisson|temp[ée]rature.*|t°.*|tb|base)\s*:?$/i,
  TOT:/^(?:(?:poids|masse|sous)[- ]?\s*totale?|totale?|masses?(?:\s+de\s+la\s+p[âa]te(?:\s+crue)?)?)\s*[:.·]?\s*/i,
  BASE:/^(sucre( semoule| glace| cristal| roux| inverti)?|sel( fin)?|eau( froide| de cuisson)?|farine( .{0,24})?T\s?\w\d{1,2}|beurre( doux| pommade)?|lait( entier)?|levure( fraîche)?|(œ|oe)ufs?|miel|glucose|cr[èe]me liquide)\s*:?$/i,
  SKIP:/^(sommaire|table des mati|index\b|bon d.{0,3}[ée]conomat|commandes?\b|taille des|tableau|valeurs? (nutri|[ée]nerg))/i
};
LP.QTY=new RegExp('^('+LP.N+')\\s*('+LP.U+')?\\.?$','i');
LP.UNIT=new RegExp('^('+LP.U+')\\.?$','i');
LP.RNG=new RegExp('^('+LP.N+')\\s*('+LP.U+')?\\s*(?:à|a|-|–|—)\\s*('+LP.N+')\\s*('+LP.U+')$','i');
LP.SUM=new RegExp('^('+LP.N+')\\s*('+LP.U+')\\s*\\+\\s*('+LP.N+')\\s*('+LP.U+')$','i');
LP.MUL=new RegExp('^(\\d+)\\s*[x×*]\\s*('+LP.N+')\\s*('+LP.U+')$','i');
LP.ALT=new RegExp('^('+LP.N+')\\s*('+LP.U+')\\s*/\\s*('+LP.N+')\\s*('+LP.U+')$','i');
LP.FRA=new RegExp('^(\\d+\\s+)?([1-7])\\s?/\\s?([2-8])\\s*('+LP.U+')?$','i');
function lpKey(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim(); }
function lpMed(a){ if(!a.length) return 0; var s=a.slice().sort(function(x,y){ return x-y; }); return s[Math.floor(s.length/2)]; }

function lpNum(x){ return parseFloat(String(x).replace(/[ \u00a0\u202f]/g,'').replace(',','.')); }
// « 1,5 kg » → {q, u} ; « 4 » → {q, u:''} ; « Q.S. » → {q:0, qs:true}
// « 50 à 80 g » → 65 g (la fourchette est gardée en note) ; « 150 g + 75 g » → 225 g ;
// « 2 x 230 g » → 460 g ; « ½ U », « 1/4 » ; « 500 g / 2500 g » → la première
function lpQty(t){
  t=String(t).trim(); if(!t||t.length>40) return null; if(LP.QS.test(t)) return {q:0,u:'g',qs:true};
  t=t.replace(/^(?:\+\s?\/\s?-|±|≈|~|env(?:iron|\.)?)\s*/i,'').replace(/^(\d.*?)\s*\([^)]*\)$/,'$1').replace(/^(\d.*?[a-z])\s*[-–\/]$/i,'$1');
  if(!/^[\d½¼¾⅓⅔]/.test(t)) return null;
  // livre scanné : le « g » lu « s », « & », « 8 » ou « 9 » (« 18 8 », « 1000 s »)
  var om=/^(\d{1,2}[ .]?\d{3}|\d{1,4})\s+[s&89§]$/.exec(t); if(om) return {q:lpNum(om[1].replace('.','')),u:'g',fix:1};
  var m, F={'½':'1/2','¼':'1/4','¾':'3/4','⅓':'1/3','⅔':'2/3'}; t=t.replace(/\s*([½¼¾⅓⅔])/,function(a,c,i){ return (i?' ':'')+F[c]; });
  if((m=LP.QTY.exec(t))) return {q:lpNum(m[1]),u:m[2]?lpUnit(m[2]):''};
  if((m=LP.FRA.exec(t))&&+m[2]<+m[3]) return {q:Math.round(((m[1]?+m[1]:0)+m[2]/m[3])*1000)/1000,u:m[4]?lpUnit(m[4]):'pièce'};
  if((m=LP.RNG.exec(t))){ var a=lpNum(m[1]), b=lpNum(m[3]), u=lpUnit(m[4]), ua=m[2]?lpUnit(m[2]):u; if(ua!==u||b<=a) return b<=a&&ua===u?{q:a,u:u}:null; return {q:Math.round((a+b)/2*1000)/1000,u:u,rng:m[1]+' à '+m[3]+' '+u}; }
  if((m=LP.SUM.exec(t))&&lpUnit(m[2])===lpUnit(m[4])) return {q:lpNum(m[1])+lpNum(m[3]),u:lpUnit(m[2])};
  if((m=LP.MUL.exec(t))) return {q:+m[1]*lpNum(m[2]),u:lpUnit(m[3])};
  if((m=LP.ALT.exec(t))) return {q:lpNum(m[1]),u:lpUnit(m[2]),alt:[{q:lpNum(m[1]),u:lpUnit(m[2])},{q:lpNum(m[3]),u:lpUnit(m[4])}]};
  return null;
}
// « 500 g de farine T65 », « 2 citrons jaunes », « 1 gousse de vanille », « QS de beurre »
function lpQF(t){
  t=String(t).replace(/^[-•·–]\s*/,'').trim(); if(t.length>95||!/^(\d|q\.?\s?s|½|¼|zestes?)/i.test(t)) return null;
  var z=/^(zestes?) (?:de |d['’])(\d+) ([a-zà-ÿ].*)$/i.exec(t); if(z) return {v:{q:+z[2],u:'pièce'},n:'Zestes '+(/^[aeiouhéè]/i.test(z[3])?'d’':'de ')+z[3]};
  var w=t.split(/\s+/);
  for(var k=Math.min(5,w.length-1);k>=1;k--){
    var v=lpQty(w.slice(0,k).join(' ')); if(!v) continue; var r=w.slice(k).join(' '), m, last=w[k-1].replace(/^[\d.,]+/,'');
    if(v.u==='pièce'&&/^(gousse|feuille|botte|sachet|tranche|pinc)/i.test(last)) r=last+' '+r;
    else if(v.u&&!v.qs){ m=/^(?:de\s+la\s+|de\s+l['’]\s*|de\s+|du\s+|des\s+|d\s?['’]\s*)(?:d['’]\s*)?(.+)$/i.exec(r); if(!m) return null; r=m[1]; }
    else if(v.qs) r=r.replace(/^(?:de\s+|du\s+|des\s+|d['’]\s*)/i,'');
    else if(!/^(œufs?|oeufs?|jaunes?|blancs?|gousses?|feuilles?|citrons?|oranges?|pommes?|poires?|bananes?|oignons?|zestes?|b[âa]tons?|gros|petits?|pinc[ée]es?|bottes?)\b/i.test(r)) { if(v.q>=20&&v.q%5===0&&/^(de\s|d['’])/i.test(r)){ v={q:v.q,u:'g'}; r=r.replace(/^(de\s+(la\s+)?|d['’]\s*)/i,''); } else return null; } else v={q:v.q,u:'pièce'};
    if(/\d\s?(g|kg|gr)\b/i.test(r.replace(/\([^)]*\)?/g,'').replace(/^sachet.*/i,''))) return null;
    if(r.split(/\s+/).length>10||!/[A-Za-zÀ-ÿ]{2}/.test(r)||/[.;!?]$/.test(r)&&!/\bm\.?\s?g\.?$/i.test(r)||/,/.test(r.replace(/\([^)]*\)?/g,'').replace(/\d,\d/g,''))||/\s(puis|sont|est|prélevée?s?|dans|afin|pendant|et mélanger|jusqu)\b/i.test(r)) return null;
    return {v:v,n:r.charAt(0).toUpperCase()+r.slice(1)};
  }
  return null;
}
function lpUnit(u){
  u=lpKey(u); if(/^(kg|kgs|kilo|kilos)$/.test(u)) return 'kg'; if(/^(g|gr|grs|gramme|grammes)$/.test(u)) return 'g'; if(u==='mg') return 'mg'; if(u==='kilogramme'||u==='kilogrammes') return 'kg';
  if(/^(l|litre|litres)$/.test(u)) return 'L'; if(/^(ml|cl|dl)$/.test(u)) return u; return 'pièce';
}
function lpG(q,u){ return u==='kg'||u==='L'?q*1000:u==='g'||u==='ml'?q:u==='cl'?q*10:u==='dl'?q*100:u==='mg'?q/1000:0; }

// texte écrit deux fois au même endroit (ombre) ; « 1 » + « ère » en exposant → « 1ère »
function lpPrep(W,ocr){
  var seen={}; W=W.filter(function(w){ var k=w.text+'|'+Math.round(w.x0)+'|'+Math.round(w.y1); if(seen[k]) return false; return seen[k]=1; });
  if(ocr) return W;
  var sup=W.filter(function(w){ return /^(ère|ére|ème|éme|er|re|nd|nde|è|e|th|st)[.,;]?$/i.test(w.text); }); if(!sup.length) return W;
  var dig=W.filter(function(w){ return /\d$/.test(w.text); }), drop=[];
  sup.forEach(function(s){ var h=s.y1-s.y0, b=dig.find(function(w){ var H=w.y1-w.y0, d=w.y1-s.y1, g=s.x0-w.x1; return d>=-1&&d<H*.75&&g>-H*.25&&g<H*.4&&(h<H*.92||d>H*.12); }); if(b){ b=W[W.indexOf(b)]; b.text+=s.text; b.x1=Math.max(b.x1,s.x1); drop.push(s); } });
  return W.filter(function(w){ return drop.indexOf(w)<0; });
}
// lignes visuelles → cellules séparées par un vrai blanc
function lpRows(words,ocr){
  var W=words.filter(function(w){ return w.text&&!w.rot&&!/^[|│┃¦]+$/.test(w.text); }); if(!W.length) return [];
  W=lpPrep(W,ocr).sort(function(a,b){ return a.y1-b.y1||a.x0-b.x0; });
  var med=lpMed(W.map(function(w){ return w.y1-w.y0; }))||10, rows=[], cur=null; rows.ocr=!!ocr; rows.xls=!!words.xls;
  // photo : bruit de marge écarté (onglets de côté, taches lues comme des lettres)
  if(ocr) W=W.filter(function(w){ var h=w.y1-w.y0; if(h>med*9||(h>med*4&&(w.text.length<=2||w.conf<60))) return false; return !((w.conf<35&&!/\d/.test(w.text)&&w.text.length<=3&&!LP.UNIT.test(w.text)&&!LP.QS.test(w.text))||/^[^A-Za-zÀ-ÿ0-9(×%]+$/.test(w.text)&&w.text.length>1||/^[—_#=.:]$/.test(w.text)); });
  W.forEach(function(w){
    var c=ocr?(w.y0+w.y1)/2:w.y1, tol=ocr?med*.55:Math.max(2,med*.3);
    if(cur&&Math.abs(c-cur.c)<=tol){ cur.w.push(w); if(ocr) cur.c=cur.c*.7+c*.3; } else { cur={c:c,w:[w]}; rows.push(cur); }
  });
  // hauteur d'un mot lu sur une photo : ramenée à celle de la police (« eau » est plus bas que « Ail »)
  function H(w){ var h=w.y1-w.y0; if(!ocr) return h; var a=/[A-ZÀ-Ýbdfhklt0-9éèêàâîïôûù'’(]/.test(w.text), d=/[gjpqyçQ,;()]/.test(w.text); return h/((a?.72:.52)+(d?.2:0)); }
  rows.forEach(function(r){
    r.w.sort(function(a,b){ return a.x0-b.x0; }); r.cells=[]; var c=null;
    r.w.forEach(function(w){
      var h=H(w), gap=c?w.x0-c.x1:0, hh=c?Math.max(ocr?med*1.2:Math.min(h,c.h),4):h;
      // une quantité complète ferme sa cellule plus vite qu'un mot ordinaire
      var closed=c&&(LP.QS.test(c.t)||LP.PCT.test(c.t)||(/\d/.test(c.t)&&(lpQty(c.t)||{}).u))&&gap>hh*.5;
      if(c&&!closed&&gap<=hh*(ocr?1.15:.95)&&!(gap>hh*.6&&lpNumStart(r.w,w))){ c.t+=(gap<hh*.12&&!ocr?'':' ')+w.text; c.x1=w.x1; c.hs.push(h); c.h=lpMed(c.hs); c.w.push(w); }
      else { c={t:w.text,x0:w.x0,x1:w.x1,h:h,hs:[h],w:[w],br:w.br}; r.cells.push(c); }
    });
    // « L E V A I N   D U R » → « LEVAIN DUR »
    r.cells.forEach(function(c){ if(c.w.length<4||c.w.filter(function(w){ return w.text.length===1; }).length<c.w.length*.7) return; var g=c.w.slice(1).map(function(w,i){ return w.x0-c.w[i].x1; }), md=lpMed(g), t=c.w[0].text; c.w.slice(1).forEach(function(w,i){ t+=(g[i]>Math.max(md*1.7,md+c.h*.12)?' ':'')+w.text; }); c.gl=t.indexOf(' ')<0; c.t=c.gl?lpUnglue(t):t; });
    r.y=r.c; r.h=lpMed(r.cells.map(function(x){ return x.h; }));
  });
  // quantités écrites un peu plus haut que le nom (cellules de tableau mal alignées)
  for(var ri=rows.length-1;ri>=0;ri--){ var R0=rows[ri]; if(!R0.cells.length||!R0.cells.every(function(c){ return lpQty(c.t); })) continue;
    var nb=[rows[ri+1],rows[ri-1]].filter(function(x){ return x&&Math.abs(x.y-R0.y)<=med*.6&&x.cells.some(function(c){ return !lpQty(c.t); })&&!x.cells.some(function(c){ return R0.cells.some(function(q){ return Math.min(c.x1,q.x1)-Math.max(c.x0,q.x0)>0; }); }); })[0];
    if(nb){ nb.cells=nb.cells.concat(R0.cells).sort(function(a,b){ return a.x0-b.x0; }); rows.splice(ri,1); } }
  // quantité collée au nom (« TOTAL 2460 g ») : séparée si elle tombe dans la colonne des quantités
  var ed=[]; rows.forEach(function(r){ r.cells.forEach(function(c){ if(/\d/.test(c.t)&&lpQty(c.t)) ed.push(c); }); });
  // deux colonnes de quantités dont la première est collée aux noms
  rows.forEach(function(r){ r.cells.forEach(function(c,i){ var n=r.cells[i+1], l=c.w[c.w.length-1]; if(c.w.length>1&&n&&lpQty(n.t)&&/^\d+(?:[.,]\d+)?(kg|g|ml|cl|l)$/i.test(l.text)) ed.push({x1:c.x1}); }); });
  function mkc(c,ws){ return {t:ws.map(function(w){ return w.text; }).join(' '),x0:ws[0].x0,x1:ws[ws.length-1].x1,h:c.h,hs:c.hs,w:ws,br:ws===c.w?c.br:ws[0].br}; }
  rows.forEach(function(r){ for(var i=r.cells.length-1;i>=0;i--){ var c=r.cells[i], N=c.w.length, cut=null; if(N<2||lpQty(c.t)||!/\d|q\.?s/i.test(c.t)) continue;
    for(var k=1;k<N&&!cut;k++) for(var n=Math.min(3,N-k);n>=1;n--){ var q=c.w.slice(k,k+n), tt=q.map(function(w){ return w.text; }).join(' '); if(!lpQty(tt)) continue;
      var end=k+n===N, tot=end&&LP.TOT.test(c.w.slice(0,k).map(function(w){ return w.text; }).join(' '))&&!c.w.slice(0,k).map(function(w){ return w.text; }).join(' ').replace(LP.TOT,''), b=q[n-1].x1;
      // au milieu d'une phrase (photo seulement), il faut que la quantité soit pile dans la colonne
      if(!tot&&(!/[a-z]/i.test(tt)||(!end&&(!ocr||k>6))||ed.filter(function(e){ return Math.abs(e.x1-b)<=Math.max(2,c.h*.3); }).length<2)) continue;
      cut=[k,k+n]; break; }
    if(!cut) continue; var out=[mkc(c,c.w.slice(0,cut[0])),mkc(c,c.w.slice(cut[0],cut[1]))]; out[0].br=c.br; if(cut[1]<N) out.push(mkc(c,c.w.slice(cut[1]))); r.cells.splice.apply(r.cells,[i,1].concat(out)); } });
  return rows;
}
// ce mot commence-t-il une quantité isolée (« 1500 g ») ?
function lpUnglue(t){ return t.replace(/^(PAIN|ROI|MAIN|TARTE|CRÈME|PÂTE|LEVAIN|GÂTEAU)(DE|DU|DES|AU|AUX|À)$/,'$1 $2').replace(/^(LEVAIN|PAINS?|BAGUETTE|BRIOCHE|TARTE|TRESSE|CAKE|POMPE|POGNE|ROI|FAR|CANNELÉ|GALETTE|GÂTEAU|COURONNE|TOURTE|PAVÉ|CROISSANT|CRÈME|PÂTE|SAUCE|MAIN)(?=[A-ZÀ-Ý'’]{3,})/,'$1 ').replace(/ (DE|DU|DES|AU|AUX|À|LA|LE)(?=[A-ZÀ-Ý]{3,})/,' $1 '); }
function lpNumStart(ws,w){ var i=ws.indexOf(w), n=ws[i+1]; return /^\d+([.,]\d+)?$/.test(w.text)&&(!n||LP.UNIT.test(n.text)||n.x0-w.x1>(w.y1-w.y0)*.8); }

// une page → tableaux [{rows, cols, total, x0, x1, y0, y1}]
function lpTables(rows,med){
  var LN=0; rows.forEach(function(r){ r.cells.forEach(function(c){ var m=/^.{2,70}?\s*:\s*(\d.*)$/.exec(c.t); if(m&&(lpQty(m[1])||{}).u) LN++; }); });
  var ent=[], hdr={}, BIG=rows.ocr?1.26:1.12;
  rows.forEach(function(r,ri){
    if(r.cells.length>1&&/^(i?ngr[ée]dients?|mati[èe]res?( premi[èe]res?)?|d[ée]signations?|produits?)\s*:?$/i.test(r.cells[0].t)&&r.cells.slice(1).every(function(c){ return lpQty(c.t)||lpQF(c.t)||LP.GEN.test(c.t)||LP.HDR.test(c.t)||/^\d+([.,]\d+)?\s?(kg|g)\b/i.test(c.t)||/^\W*$/.test(c.t); })){ r.cells.forEach(function(c){ c.hdr=1; }); hdr[ri]=[[r.cells[0].x0,r.cells[r.cells.length-1].x1]]; return; }
    if(rows.xls&&r.cells.some(function(c){ return /^(poids (bac|pi[èe]ce)|nbr|nb )/i.test(c.t); })){ r.cells.forEach(function(c){ c.hdr=1; }); r.dim=1; return; }
    var eur=r.cells.some(function(x){ return LP.EUR.test(x.t); });
    for(var i=0;i<r.cells.length;i++){
      var c=r.cells[i], n=r.cells[i+1], qf=null, cs=[c];
      // la quantité d'abord : « 500 g de farine »
      if(/^[-•·–]?\s*(\d|q\.?\s?s|½|¼|zestes?)/i.test(c.t)){
        var nd=n&&n.x0-c.x1<med*2.6&&/^(de |du |des |d['’])/i.test(n.t)&&lpQty(c.t); qf=nd?null:lpQF(c.t);
        if(!qf&&n&&n.x0-c.x1<med*2.6&&(lpQty(c.t)||/^\d/.test(c.t)&&c.w.length<4)&&/^(de |du |des |d['’]|[a-zà-ÿœ])/i.test(n.t)&&!(i&&/[A-Za-zÀ-ÿ]{2}/.test(r.cells[i-1].t)&&c.x0-r.cells[i-1].x1<med*6&&!lpQF(r.cells[i-1].t))){ qf=lpQF(c.t+' '+n.t); if(qf) cs=[c,n]; else qf=lpQF(c.t); }
      }
      if(qf){ ent.push({ri:ri,y:r.y,qf:true,name:qf.n,cell:c,x1:cs[cs.length-1].x1,all:cs,q:[{v:qf.v,x0:c.x0,x1:c.x0+med,c:c}],eur:eur}); i+=cs.length-1; continue; }
      var ln=/^(.{2,70}?)\s*:\s*(\S.*)$/.exec(c.t), lv=ln&&lpQty(ln[2]); if(lv&&(lv.u||lv.qs)&&/[A-Za-zÀ-ÿŒœ]{2}|^T\s?\d{2,3}/.test(ln[1])&&!LP.STEP.test(ln[1])&&!LP.HDR.test(ln[1])&&!LP.TOT.test(ln[1])&&!/^(note|par pi|soit|environ|pour)/i.test(ln[1])){ ent.push({ri:ri,y:r.y,qf:true,ln:true,name:ln[1],cell:c,x1:c.x1,all:[c],q:[{v:lv,x0:c.x0,x1:c.x0+med,c:c}],eur:eur}); continue; }
      if(!/[A-Za-zÀ-ÿŒœ]{2}|^T\s?\d{2,3}\b/.test(c.t)||lpQty(c.t)) continue;
      var q=[], k=i+1;
      while(k<r.cells.length){ var t=r.cells[k].t; if(LP.PCT.test(t)){ k++; continue; } if(t==='/'&&q.length){ k++; continue; } var v=lpQty(t.replace(/^\/\s*/,'')); if(!v) break; q.push({v:v,x0:r.cells[k].x0,x1:r.cells[k].x1,c:r.cells[k]}); k++; }
      if(LP.HDR.test(c.t)||LP.HDR.test(c.t.replace(/\s+\d[\d ,.]*\s?(k?g|gr)?(\s\S+)?$/i,''))){ if(q.length){ c.hdr=1; q.forEach(function(x){ x.c.hdr=1; }); i=k-1; } (hdr[ri]=hdr[ri]||[]).push([c.x0,q.length?q[q.length-1].x1:c.x1]); continue; }
      if(q.length&&/^pour\s*$/i.test(c.t)&&q[0].v.u==='pièce'){ rows.pour=q[0].v.q; c.hdr=1; q[0].c.hdr=1; i=k-1; continue; }
      if(!q.length||/^(garniture|finition|information|pr[ée]paration|m.{1,3}thode de.*|\d\s?er?\s?rafra.*|.*p.trissage)$/i.test(c.t)||c.t===c.t.toUpperCase()&&/[A-Z]{4}/.test(c.t)&&!rows.xls&&q[0].v.q<=2&&!/^T\d/.test(c.t)&&(!q[0].v.u||q[0].v.u==='pièce')||/^(mise en (œ|oe)uvre|\(?\s*[×x+*]|\(|pour \d|1\s?pi[èe]ce)/i.test(c.t)||/(\s[àa]|[(*×=]|\s[x]|\b(peser|diviser|d[ée]tailler|pendant))\s*:?$/i.test(c.t)||(LP.STEP.test(c.t)&&!/^tourage|^incorp/i.test(c.t))) continue;
      if(LN>=3&&q.length===1&&/:\s*$/.test(c.t)&&q[0].x0-c.x1<med*3&&!LP.TOT.test(c.t)){ ent.push({ri:ri,y:r.y,qf:true,ln:true,name:c.t,cell:c,x1:q[0].x1,all:[c,q[0].c],q:[{v:q[0].v,x0:c.x0,x1:c.x0+med,c:c}],eur:eur}); i=k-1; continue; }
      ent.push({ri:ri,y:r.y,name:c.t,cell:c,x1:c.x1,all:[c],q:q,total:LP.TOT.test(c.t)&&c.t.length<34,eur:eur}); i=k-1;
    }
    // ligne d'en-tête sans nom : « 1 kg | 4,6 kg », « 12 pièces | 24 pièces »
    if(r.cells.length>1&&r.cells.every(function(c){ return lpQty(c.t); })) hdr[ri]=[[r.cells[0].x0,r.cells[r.cells.length-1].x1]];
  });
  var tabs=[], took={}; ent.forEach(function(e){ took[e.ri]=(took[e.ri]||[]).concat(e.all); });
  ent.forEach(function(e){
    var best=null;
    tabs.forEach(function(t){
      if(t.dead||!!t.qf!==!!e.qf||!!t.ln!==!!e.ln) return; var pitch=t.pitch||med*2.4;
      if(e.y-t.y1>(t.closed?Math.max(pitch*1.6,med*2):Math.max(pitch*2.4,med*4.2))) return;
      if(e.ln){ if(Math.min(e.x1,t.lx1)-Math.max(e.cell.x0,t.nx0)<=0) return; }
      else if(e.qf){ if(Math.abs(e.cell.x0-t.nx0)>med*1.3) return; }
      else if(!e.q.some(function(a){ return t.cq.some(function(b){ return Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>=Math.min(a.x1-a.x0,b.x1-b.x0)*.5; }); })) return;
      // un titre, un en-tête ou une phrase entre les deux lignes, du côté des noms, sépare deux tableaux
      var brk=false; for(var i=t.lastRi+1;i<e.ri&&!brk;i++){ if(!e.qf&&hdr[i]&&hdr[i].some(function(h){ return h[1]>t.nx0&&h[0]<t.qx1; })){ brk=true; break; }
        brk=rows[i].cells.some(function(c){ if((took[i]||[]).indexOf(c)>=0) return false;
          var side=e.qf?c.x0<t.qx1&&c.x1>t.nx0-med:c.x1<=t.qx1+2&&c.x1>t.nx0-med; if(!side) return false;
          if(c.h>med*BIG||t.closed) return true; if(e.ln) return /^[A-ZÀ-ÝŒ]/.test(c.t)||/:$/.test(c.t);
          if(e.qf) return Math.abs(c.x0-t.nx0)<med*.7&&/^[A-ZÀ-ÝŒ]/.test(c.t)&&!/\b(de|d’|d'|du|des|à|au|aux|en|et|la|le)$/i.test(t.rows.length?t.rows[t.rows.length-1].name:'')||/:$/.test(c.t);
          if(/^[-–•]\s*[A-ZÀ-Ý]/.test(c.t)||(e.y-t.y1>pitch*2.2&&/^[A-ZÀ-ÝŒ]/.test(c.t)&&!/^[a-zà-ÿœ(]/.test(e.name))) return true;
          return /[^\s]\s*:$/.test(c.t)&&!lpQty(c.t); }); }
      if(!brk) best=t;
    });
    if(!best){ if(e.total) return; best={rows:[],qf:e.qf,ln:e.ln,lx1:e.x1,cq:[],nx0:e.cell.x0,qx1:0,y0:e.y,y1:e.y,lastRi:e.ri}; tabs.push(best); }
    else { var p=e.y-best.y1; if(p>med*.6) best.pitch=best.pitch?Math.min(best.pitch,p):p; }
    e.q.forEach(function(a){ var h=best.cq.filter(function(b){ return Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>=Math.min(a.x1-a.x0,b.x1-b.x0)*.4; })[0]; if(h){ h.x0=Math.min(h.x0,a.x0); h.x1=Math.max(h.x1,a.x1); h.n++; } else best.cq.push({x0:a.x0,x1:a.x1,n:1}); });
    if(e.ln) best.lx1=Math.max(best.lx1,e.x1); best.nx0=Math.min(best.nx0,e.cell.x0); best.qx1=Math.max(best.qx1,e.qf?e.x1:e.q[0].x1); best.y1=e.y; best.lastRi=e.ri;
    if(e.total&&!best.closed){ best.total=e; best.closed=true; } else if(!e.total){ if(best.closed) e.after=true; best.rows.push(e); }
  });
  tabs.forEach(function(t){
    t.cq.sort(function(a,b){ return a.x0-b.x0; }); t.qx0=t.qf?t.nx0:t.cq[0].x0;
    t.x0=t.nx0; t.x1=Math.max.apply(null,t.rows.concat(t.total||[]).map(function(e){ return Math.max(e.x1,e.qf?0:e.q[e.q.length-1].x1); }));
    t.rows.concat(t.total||[]).forEach(function(e){ e.all.forEach(function(c){ c.used=1; }); e.q.forEach(function(q){ q.c.used=1; }); e.col=[]; e.q.forEach(function(q){ var bi=0, bo=-1e9; t.cq.forEach(function(c,i){ var o=Math.min(q.x1,c.x1)-Math.max(q.x0,c.x0); if(o>bo){ bo=o; bi=i; } }); if(!e.col[bi]) e.col[bi]=q; }); });
  });
  // deux colonnes d'ingrédients pour la même préparation
  tabs.forEach(function(b){ if(!b.qf||b.dead) return; var a=tabs.find(function(a){ return a!==b&&a.qf&&!a.dead&&b.nx0>a.x1-med&&b.y0>=a.y0-med*1.5&&b.y0<=a.y1+med&&a.rows.length>=2; }); if(!a) return;
    var own=rows.some(function(r){ return r.y<b.y0-1&&b.y0-r.y<med*3&&r.cells.some(function(c){ return !c.used&&c.x0<b.x1&&c.x1>b.nx0&&c.t.split(' ').length<9&&!lpQty(c.t); }); }); if(own) return;
    a.rows=a.rows.concat(b.rows); a.x1=Math.max(a.x1,b.x1); a.y1=Math.max(a.y1,b.y1); a.wide=1; b.dead=1; });
  tabs=tabs.filter(function(t){ return !t.dead; });
  // tableur : ligne de totaux sans nom, juste sous le tableau
  tabs.forEach(function(t){ var nr=rows[t.lastRi+1]; if(t.qf||t.total||!nr||nr.y-t.y1>(t.pitch||med*2)*1.6||!nr.cells.every(function(c){ return lpQty(c.t); })) return;
    t.soft=[]; nr.cells.forEach(function(c){ t.cq.forEach(function(q,i){ if(Math.min(q.x1,c.x1)-Math.max(q.x0,c.x0)>0&&!t.soft[i]) t.soft[i]={v:lpQty(c.t)}; }); }); if(t.soft.length) nr.cells.forEach(function(c){ c.hdr=1; }); });
  // noms sur plusieurs lignes : le début est écrit au-dessus de la quantité, ou la suite en dessous
  tabs.forEach(function(t){
    var P=/\b(de|d’|d'|du|des|à|au|aux|en|et|la|le|avec|sans)$/i;
    if(!t.qf) t.rows.forEach(function(e,i){ if(!/^[a-zà-ÿœ(]/.test(e.name)) return; var pv=t.rows[i-1];
      for(var k=e.ri-1;k>=0&&e.y-rows[k].y<med*1.9;k--){ if(pv&&rows[k].y<=pv.y+1&&!(i===0)) break; var c=rows[k].cells.filter(function(c){ return !c.used&&!c.hdr&&c.x1<=t.qx0+2&&c.x1>t.nx0-2&&c.h<=med*BIG&&!LP.GEN.test(c.t)&&c.t.split(' ').length<=6&&!/[.:]$/.test(c.t)&&/^[A-ZÀ-ÝŒ]/.test(c.t); })[0]; if(c){ e.name=c.t+' '+e.name; c.used=1; t.y0=Math.min(t.y0,rows[k].y); break; } } });
    t.rows.forEach(function(e,i){ var nx=t.rows.concat(t.total||[]).filter(function(o){ return o.y>e.y+1&&(!t.wide||Math.abs(o.cell.x0-e.cell.x0)<med*2); })[0], end=nx?nx.y:e.y+Math.min(med*3.6,Math.max(med*1.95,(t.pitch||med*1.9)*(t.qf?2.3:1.05))), ly=e.y, n=0;
      rows.forEach(function(r){ if(r.y<=e.y+1||r.y>=end-1||r.y-ly>med*1.95) return; r.cells.forEach(function(c){
        if(c.used||c.hdr||c.h>med*BIG||n>=3) return;
        if(t.qf){ if(c.x0<e.cell.x0-2||c.x0>e.cell.x0+med*5||c.x1>Math.max(t.x1+med*3,e.x1+med*2)||c.t.split(' ').length>6||LP.TOT.test(c.t)||lpQty(c.t)||/[:.]$/.test(c.t)) return;
          if(!(c.x0>e.cell.x0+med*.7||/^[a-zà-ÿœ(]/.test(c.t)||P.test(e.name))) return; }
        else { if(c.x0<t.nx0-2||c.x1>t.qx0+2) return; if(!(/^[a-zà-ÿœ(]/.test(c.t)||P.test(e.name))) return; }
        e.name+=' '+c.t; c.used=1; n++; ly=r.y; }); });
    });
    var a=t.rows.filter(function(e){ return !e.qf; }), v=a.map(function(e){ return e.q[0].v; });
    t.idx=v.length>=5&&v.every(function(x,i){ return !x.u&&x.q%1===0&&(!i||x.q>=v[i-1].q); });
    t.nut=t.rows.filter(function(e){ return /^(prot[ée]ines|lipides|glucides|dont (sucres|acides)|fibres|valeur|[ée]nergie)/i.test(e.name); }).length>=2;
  });
  // tableau recopié à l'identique, sommaire, valeurs nutritionnelles, bon de commande
  var seen={};
  return tabs.filter(function(t){
    if(t.idx||t.nut) return false; if(rows.xls){ var hr=rows.filter(function(r){ return r.dim&&r.y<t.y0; }).pop(); if(hr&&t.y0-hr.y<med*2.6){ t.rows.forEach(function(e){ e.all.forEach(function(c){ c.hdr=1; }); e.q.forEach(function(q){ q.c.hdr=1; }); }); return false; } } if(!rows.xls&&t.rows.length>=6&&!t.total&&t.rows.filter(function(e){ var v=e.q[0].v; return !v.u&&!v.qs&&v.q%1===0&&v.q<=60; }).length>=t.rows.length*.85) return false; if(!rows.xls&&!t.rows.some(function(e){ return e.q.some(function(q){ return q.v.u||q.v.qs||q.v.q%1||q.v.q>60; }); })) return false; var k=JSON.stringify(t.rows.map(function(e){ return [e.name,e.q[0].v.q]; })); if(t.rows.length>2&&seen[k]) return false; seen[k]=1;
    var u=t.rows.filter(function(e){ return e.q.some(function(q){ return q.v.u||q.v.qs; }); }).length;
    t.few=t.rows.length<(t.total?1:3); if(t.few&&u<t.rows.length) return false;
    return t.rows.filter(function(e){ return e.eur; }).length<t.rows.length*.5||(t.total&&(lpItems(t,{k:0}).check||{}).ok);
  });
}

// colonne à garder : la recette de base (jamais les % du boulanger), sauf « 1 pièce | × 15 pièces »
function lpColumn(t,head){
  if(t.qf||t.cq.length<2) return {k:0};
  var ks=[]; t.cq.forEach(function(c,k){ var v=t.rows.map(function(e){ return e.col[k]; }).filter(Boolean); if(v.length<t.rows.length*.4) return; ks.push({k:k,n:v.length,nu:v.filter(function(q){ return !q.v.u&&!q.v.qs; }).length/v.length,pct:head.some(function(h){ return /^%$|^en %|pourcent/i.test(h.t)&&h.x1>c.x0-4&&h.x0<c.x1+4; })}); });
  if(!ks.length) return {k:0};
  var K=ks.filter(function(c){ return !c.pct&&!(c.nu>=.8&&ks.some(function(o){ return o.nu<.4; })); }); if(!K.length) K=ks;
  var A=K[0], B=K[1]; if(!B) return {k:A.k};
  var one=head.some(function(c){ return /^(1\s?pi[èe]ce|pour 1\b|unitaire|la pi[èe]ce)/i.test(c.t); }), mx=null;
  head.forEach(function(c){ var m=/[×x+*«»]\s*(\d+)\s*(pi[èe]ces?|sandwichs?|portions?)?/i.exec(c.t); if(m) mx=+m[1]; });
  if(!one&&mx>1) one=t.rows.filter(function(e){ var a=(e.col[A.k]||{}).v, b=(e.col[B.k]||{}).v; return a&&b&&a.q&&Math.abs(lpG(b.q,b.u||'g')/lpG(a.q,a.u||'g')/mx-1)<.05; }).length>=t.rows.length*.5;
  if(one) return {k:B.k,pcs:mx};
  // « 1 recette », « 1 kg » au-dessus d'une colonne
  var r1=K.find(function(c){ return head.some(function(h){ return /^1\s?(recettes?|kg|kilo)\b/i.test(h.t)&&h.x1>t.cq[c.k].x0-3&&h.x0<t.cq[c.k].x1+3; }); }), pc=null, k=(r1||A).k;
  head.forEach(function(h){ var m=/^(\d+) (?:pi[èe]ces?|pains?)$/i.exec(h.t); if(m&&h.x1>t.cq[k].x0-3&&h.x0<t.cq[k].x1+3) pc=+m[1]; });
  var a=t.total&&t.total.col[k], b=t.total&&t.total.col[B.k];
  return {k:k,pcs:pc,work:b&&!b.v.qs&&a&&B.k!==k?b.c.t:''};
}
function lpClean(s){
  var pg=/\((?:voir\s+)?p(?:age|\.)?\s*(\d+)\)?|\bvoir p(?:age|\.)?\s*(\d+)/i.exec(s);
  return {page:pg?+(pg[1]||pg[2]):0, out:/hors total/i.test(s), name:s.replace(/\s*\((?:voir\s+)?p(?:age|\.)?\s*\d+\)?/ig,'').replace(/\s*\bvoir p(?:age|\.)?\s*\d+\)?/ig,'').replace(/\s*\((?:hors total|topping|sous-recette[^)]*|)\)/ig,'').replace(/\s*\((bottes?|pi[èe]ces?|feuilles?|gousses?|unit[ée]s?)\)/i,'')
    .replace(/^\s*[-•·–*]+\s*/,'').replace(/^gel( fin)?$/i,'Sel$1').replace(/^Girop\b/,'Sirop').replace(/[\s:.…\/]+$/,'').replace(/\bT\s?[S5]\s?[S5]\b/g,'T55').replace(/\bT\s?6[S5]\b/g,'T65').replace(/^T\s?(\d{2,3})\b/,'Farine T$1').replace(/\b(d|l|D|L) (?=[aeiouhéèêœ])/g,'$1’').replace(/\s+/g,' ').trim()};
}
function lpItems(t,col){
  var notes=[], raw=[];
  t.rows.forEach(function(e){ var c=lpClean(e.name), pc=/\((bottes?|pi[èe]ces?|feuilles?|gousses?|unit[ée]s?)\)/i.test(e.name), q=e.qf?e.q[0]:(e.col&&e.col[col.k]); if(!q){ q=e.q[0]; if(e.col) for(var k=col.k;k<e.col.length;k++) if(e.col[k]){ q=e.col[k]; break; } }
    q=q.v; if(e.after) c.out=true; if(q.rng) notes.push(c.name+' : '+q.rng);
    var nm=c.name.split(/\s*\/\s*/); if(q.alt&&nm.length===2&&q.alt.length===2) nm.forEach(function(n,i){ raw.push({c:{name:/^tourage$/i.test(n)?'Beurre de tourage':n,page:0,out:c.out},q:q.alt[i],pc:pc}); }); else raw.push({c:c,q:q,pc:pc}); });
  // « 475 g » lu « 4759 » : photo, ou livre scanné dont toute la colonne a perdu son « g »
  var fr=raw.filter(function(r){ return !r.q.u&&!r.q.qs&&r.q.q>=19&&r.q.q%1===0; }), n9=fr.filter(function(r){ return r.q.q%10===9; }).length;
  if(!t.ocr&&fr.length>=3&&fr.length>=raw.length*.55&&n9>=fr.length*.5) raw.forEach(function(r){ if(!r.q.u&&r.q.q>=19&&(r.q.q%10===9||r.q.q%10===0)) r.q={q:Math.floor(r.q.q/10),u:'g',fix:1}; });
  else if(t.ocr&&fr.length&&(raw.filter(function(r){ return r.q.u==='g'&&!r.q.qs; }).length>=raw.length*.25||fr.filter(function(r){ return /[389]$/.test(r.q.q); }).length>=fr.length*.6)) raw.forEach(function(r){ if(!r.q.u&&r.q.q>=100&&/[389]$/.test(r.q.q)) r.q={q:Math.floor(r.q.q/10),u:'g',fix:1}; else if(!r.q.u&&r.q.q>=19&&r.q.q%10===9) r.q={q:(r.q.q-9)/10,u:'g',fix:1}; });
  else if((t.ocr||n9)&&raw.filter(function(r){ return (r.q.u==='g'&&!r.q.qs); }).length>=raw.length*.4) raw.forEach(function(r){ if(!r.q.u&&r.q.q>=19&&r.q.q%10===9) r.q={q:(r.q.q-9)/10,u:'g',fix:1}; });
  var withU=raw.filter(function(r){ return r.q.u&&!r.q.qs; }).length, free=raw.filter(function(r){ return !r.q.u; });
  // aucune unité dans la colonne : des kilos si tout est petit et décimal, sinon des grammes
  var small=!withU&&free.length&&free.every(function(r){ return r.q.q<=30; })&&free.some(function(r){ return r.q.q%1!==0; });
  var items=raw.map(function(r){ var u=r.q.u||(r.pc||(withU&&r.q.q<=60)?'pièce':small?'kg':'g');
    return {detectedName:r.c.name,quantity:r.q.q,unit:u,unitDetected:true,unitGuessedKg:!r.q.u&&!withU,confidence:r.q.fix?80:95,rng:r.q.rng?r.q.rng.match(/\d+(?:[.,]\d+)?/g).slice(0,2).map(lpNum):null,refPage:r.c.page,out:r.c.out}; }).filter(function(i){ return i.detectedName; });
  var chk=null, T=t.total&&((t.total.col&&t.total.col[col.k])||t.total.q[Math.min(col.k,t.total.q.length-1)]).v, good=function(a,b){ return Math.abs(a-b)<=Math.max(2,b*.006); }, sum=0;
  items.forEach(function(i){ if(!i.out) sum+=lpG(i.quantity,i.unit); });
  if(!T&&t.tots){ var F=t.tots.map(function(f){ return {g:lpG(f.v.q,f.v.u||(small?'kg':'g')),f:f}; }).filter(function(f){ return f.g>0; }), ok=F.filter(function(f){ return good(sum,f.g); })[0]; if(ok) T=ok.f.v; else { var h=F.filter(function(f){ return f.f.sure; }); if(h.length===1) T=h[0].f.v; } }
  if(!T&&t.soft&&t.soft[col.k]&&good(sum,lpG(t.soft[col.k].v.q,t.soft[col.k].v.u||(small?'kg':'g')))) T=t.soft[col.k].v;
  if(T){
    var tg=lpG(T.q,T.u||(small?'kg':'g'));
    // photo : virgule perdue (« 1,5 kg » lu « 15 kg ») — le total du document permet de la remettre
    if(t.ocr&&tg>0&&!good(sum,tg)) (function(){
      var ts=T.u==='kg'&&T.q%1===0?[tg,tg/10,tg/100,tg/1000]:[tg];
      for(var a=0;a<ts.length;a++) for(var b=-1;b<items.length;b++) for(var dv=10;dv<=100;dv*=10){ var it=items[b]; if(b>=0&&(it.unit!=='kg'||it.quantity%1||it.quantity<10)) continue;
        var ns=b<0?sum:sum-lpG(it.quantity,it.unit)*(1-1/dv); if(!good(ns,ts[a])) continue; if(b>=0){ it.quantity/=dv; it.confidence=80; } sum=ns; tg=ts[a]; return; }
    })();
    if(tg>0) chk={ok:good(sum,tg),sum:Math.round(sum*10)/10,total:tg};
  }
  return {items:items,check:chk,notes:notes};
}

// titres au-dessus d'un tableau : grand titre, titre local, lignes d'en-tête
function lpHead(t,rows,floor,med,ocr){
  var big=null, local=null, head=[], pcs=0, lim=ocr?1.26:1.13, ref=t.y0;
  for(var i=rows.length-1;i>=0;i--){
    var r=rows[i]; if(r.y>=t.y0-1||r.y<=floor) continue; var ry=ref;
    r.cells.forEach(function(c,ci){
      if(c.used) return; var mid=(c.x0+c.x1)/2, near=c.x1>t.x0-med*(r.cells.length===1&&!t.qf?9:2)&&c.x0<t.x1+med*2, m=/^(?:recette )?pour (\d+) ([a-zà-ÿ]{4,})/i.exec(c.t);
      if(m&&!/^(gramme|kilo|minute|heure)/i.test(m[2])&&+m[1]<1000){ if(!pcs) pcs=+m[1]; head.push(c); if(near&&t.y0-r.y<=med*10) ref=r.y; return; }
      if(c.hdr||lpQty(c.t)){ if(near&&t.y0-r.y<=med*6){ head.push(c); ref=r.y; } return; }
      if(c.h>=med*lim&&!LP.GEN.test(c.t)&&!LP.STEP.test(c.t)&&/[A-Za-zÀ-ÿ]{3}/.test(c.t)&&c.t.length<100&&!lpQF(c.t)){ var tl=c.h>med*2.5?.35:.05, sm=big&&Math.abs(c.h-big.c.h)<=big.c.h*tl&&(tl<.1||big.r.y-r.y<=Math.max(c.h,big.c.h)*1.35); if(!big||c.h>big.c.h*1.05||(sm&&big.r.y-r.y<=c.h*1.7&&!big.end)) big=sm?{c:c,r:r,sub:big,part:big.part}:{c:c,r:r,sub:big&&c.h>big.c.h?null:big&&big.sub,part:big&&c.h>big.c.h?big.c:null}; return; }
      if(!near||t.y0-r.y>med*12) return;
      var ig=/^i?ngr[ée]dients? (?:pour |du |de |des )+(?:l['’]|la |le |les )?(.{3,})$/i.exec(c.t);
      if(ig&&!/^(p[ée]trissage|pr[ée]paration|base|\d)/i.test(ig[1])&&(!local||/^(de|du|des|d['’]|à|au|aux)\b/i.test(local.c.t))){ var lt=ig[1]+(local?' '+local.c.t:''); if(local) local.c.used=1; c.used=1; local={c:{t:lt,h:c.h},y:r.y}; ref=r.y; return; }
      if(LP.GEN.test(c.t)&&!/^masses?\s+[a-zà-ÿ]{5}/i.test(c.t)){ head.push(c); if(ry-r.y<=med*3.6) ref=r.y; return; }
      if(local||ry-r.y>med*3.6||LP.STEP.test(c.t)||LP.TOT.test(c.t)||LP.BASE.test(c.t)||/^\d+ d[e'’]/.test(c.t)||lpQF(c.t)||c.t.split(' ').length>9||/[;,]$/.test(c.t)||(/\.$/.test(c.t)&&!/^pr[ée]paration /i.test(c.t))||/:\s*\S/.test(c.t)||!/[A-Za-zÀ-ÿ]{3}/.test(c.t)||/^[a-zà-ÿ]/.test(c.t)) return;
      if(t.qf?Math.abs(c.x0-t.x0)<med*4:(r.cells.length===1||mid>t.x0-med*1.5)&&mid<(!t.qf&&r.cells.filter(function(o){ return !o.used&&o.x0>=t.x0-med&&o.x1<=t.x1+med*2; }).length>1?t.qx0:t.x1)+med) { local={c:c,y:r.y}; var pv=r.cells.slice(0,ci).filter(function(o){ return !o.used&&!lpQty(o.t)&&/[A-Za-zÀ-ÿ]/.test(o.t); }), nxt=c, pre=''; for(var z=pv.length-1;z>=0&&nxt.x0-pv[z].x1<med*2.5&&Math.abs(pv[z].h-c.h)<c.h*.2;z--){ pre=pv[z].t+' '+pre; pv[z].used=1; nxt=pv[z]; } if(pre) local.c={t:pre+c.t,h:c.h,o:c}; }
    });
  }
  var title='', caps=function(s){ return s===s.toUpperCase()&&/[A-ZÀ-Ý]{3}/.test(s); };
  if(big){ title=big.c.t; var s=big.sub, len=title.length; if(s&&caps(title)!==caps(s.c.t)) title=lpTitle(title); while(s){ if(s.c.gl) s.c.t=s.c.t.replace(/^(DE|DU|DES|AUX|AU|À|À L['’])(?=[A-ZÀ-Ý]{4,})/,'$1 ').replace(/^(À)(L['’])/,'$1 $2'); title+=/^[a-zà-ÿ]/.test(s.c.t)||/\b(de|du|des|à|au|aux|en|et|la|le|d['’])$/i.test(title)||(caps(title)&&caps(s.c.t))||len>30||s.c.t.length>len*1.25?' '+s.c.t:' – '+s.c.t.charAt(0).toLowerCase()+s.c.t.slice(1); len=s.c.t.length; s=s.sub; } }
  return {title:lpTitle(title),h:big?big.c.h:0,ty:big?big.r.y:null,bigc:big,local:local,head:head,pcs:pcs};
}
// « PAIN DE SEIGLE T130 » → « Pain de seigle T130 »
function lpTitle(t){
  t=String(t||'').replace(/^[^A-Za-zÀ-ÿŒœ0-9«(]+|\s+[^A-Za-zÀ-ÿ0-9»).!%]+$/g,'').replace(/\s*:$/,'').replace(/\s*[-–—_]{2,}[\s\-–—_]*$/,'').replace(/^(?:recette|pr[ée]paration)\s+(?:de\s+(?:la\s+|l['’]\s*)?|du\s+)?(?=[a-zà-ÿ]{4})/i,'').replace(/(\S)\.$/,'$1').replace(/\s+/g,' ').trim();
  if(t.length>3&&t===t.toUpperCase()&&/[A-ZÀ-Ý]{3}/.test(t)) t=t.toLowerCase().replace(/\bt(\d{2,3})\b/g,'T$1').replace(/\b(crc|aop|aoc|igp|bio|nh)\b/g,function(m){ return m==='bio'?m:m.toUpperCase(); });
  t=t.replace(/\b(de |d['’]|en )(nice|bordeaux|lod[èe]ve|beaucaire|romans|bretagne|lyon|paris|alsace|provence|nantes|auvergne|bourgogne|dijon|espelette|savoie|normandie|vienne|brest|tours)\b/g,function(m,a,b){ return a+b.charAt(0).toUpperCase()+b.slice(1); }).replace(/\bnoël\b/g,'Noël');
  return t.charAt(0).toUpperCase()+t.slice(1);
}

// procédé : « Pétrissage : 8 minutes… », paragraphes, et texte écrit à côté du tableau
function lpSteps(rows,y0,y1,med,subs,secs){
  var out=[], last=null, V=null, section='', hold={}, right={}, si=0; subs=subs||[]; secs=secs||[];
  var key=function(x){ return Math.round(x/med/1.5); };
  rows.forEach(function(r){ if(r.y>y0&&r.y<y1) r.cells.forEach(function(c){ if(!c.used&&!c.hdr) right[key(c.x0)]=Math.max(right[key(c.x0)]||0,c.x1); }); });
  // la ligne d'avant va-t-elle jusqu'au bord ? sinon la phrase est finie
  function full(L){ return L.x1===undefined||L.x1>=L.x+(right[key(L.x)]-L.x)*.72; }
  rows.forEach(function(r){
    if(r.y<=y0||r.y>=y1) return;
    while(si<secs.length&&r.y>=secs[si].y-1){ section=secs[si].nm; si++; last=null; hold={}; }
    var cs=r.cells.filter(function(c){ return !c.used&&!c.hdr&&!/^[-•·–*|]+$/.test(c.t); }); if(!cs.length) return;
    if(cs.length===1&&/^\W*\d{1,3}\W*$/.test(cs[0].t)) return;
    var c=cs[0], v=cs[1];
    if(LP.RESET.test(c.t)) section='';
    if(cs.length===1&&(c.h>=med*1.08||LP.STEP.test(c.t))&&c.t.split(' ').length<=8&&!/[.;,]$/.test(c.t)){
      var k=lpKey(c.t), hit=subs.find(function(s){ return lpKey(s).split(' ').filter(function(w){ return w.length>3; }).some(function(w){ return k.indexOf(w)>=0; }); });
      if(hit) section=hit; last=null; hold={}; if(!hit&&!/^(m[ée]thode( de travail)?|recette|proc[ée]d[ée]r?)\s*:?$/i.test(c.t)) out.push(last={t:c.t.replace(/\s*:$/,'')+' :',x:c.x0,s:section,lab:1,y:r.y}); return;
    }
    if(v&&v.x0-c.x1<med*4&&c.t.split(' ').length<=6&&c.x1<=v.x0&&!/[.,;]$/.test(c.t)){ V=v.x0; last={t:c.t.replace(/\s*:$/,'')+' : '+cs.slice(1).map(function(x){ return x.t; }).join(' '),x:v.x0,s:section,y:r.y}; out.push(last); return; }
    cs.forEach(function(x){
      var L=last&&(Math.abs(x.x0-last.x)<=med*1.2||last.lab)?last:(hold[key(x.x0)]||null), low=/^[a-zà-ÿœ(]/.test(x.t);
      if(!L&&last&&cs.length===1&&r.y-last.y<med*2.2&&low&&!/[.!?:]$/.test(last.t)) L=last;
      var bul=/^[-•·–]\s*\S|^\d{1,2}[.)]\s/.test(x.t), join=L&&!x.br&&!bul&&(L.lab||(V!==null&&Math.abs(x.x0-V)<=2&&L.x===V)||(!/[.!?:]$/.test(L.t)&&(low||full(L)))&&r.y-L.y<med*3);
      if(join){ L.t+=(/-$/.test(L.t)?'':' ')+x.t; last=L; L.lab=0; L.x=x.x0; L.x1=x.x1; L.y=r.y; }
      else { last={t:x.t,x:x.x0,x1:x.x1,s:section,y:r.y}; out.push(last); }
      hold[key(x.x0)]=last;
    });
  });
  var al=out.filter(function(s){ return /^(allerg[èe]nes?|argument)/i.test(s.t); }); if(al.length) out=out.filter(function(s){ return al.indexOf(s)<0; }).concat(al);
  return out.filter(function(s){ return /[A-Za-zÀ-ÿ]{3}/.test(s.t)&&!/^\W*(\(|fournisseurs\))/.test(s.t)&&!/^[a-zà-ÿ]+( [a-zà-ÿ]+)?$/.test(s.t)&&!/^\d+([.,]\d+)? recettes?$/i.test(s.t); }).map(function(s){ return {type:'process_step',text:s.t.replace(/\s+/g,' ').replace(/ : :/g,' :').trim(),confidence:.9,section:s.s}; });
}
function lpCore(k){ return lpKey(k).split(' ').filter(function(w){ return w.length>2&&!/^(les|des|aux|une?|pour|avec|sur|dans)$/.test(w); }).map(function(w){ return w.replace(/s$/,''); }); }

// une page entière → recettes
function lpPage(words,ocr,pageNo){
  var rows=lpRows(words,ocr); if(rows.length<3) return {docs:[],rows:rows,top:lpTop(rows)};
  var body=lpMed([].concat.apply([],rows.map(function(r){ return r.cells.map(function(c){ return c.h; }); }))), top=lpTop(rows,body);
  // page de présentation (CV) ou de tarifs : pas une recette
  var cv=0; rows.forEach(function(r){ r.cells.forEach(function(c){ if(/^(formations?|exp[ée]riences?( professionnelles?)?|comp[ée]tences|dipl[ôo]mes|qualit[ée]s)\b/i.test(c.t)) cv++; }); });
  var tabs=LP.SKIP.test(top.t)||cv>=2?[]:lpTables(rows,body); if(!tabs.length) return {docs:[],rows:rows,med:body,top:top};
  var ph=Math.max.apply(null,rows.map(function(r){ return r.y; })), foot=rows.map(function(r){ return r.cells.length===1&&/^\d{1,3}$/.test(r.cells[0].t)&&(r.y>ph*.9||r.y<ph*.06)?+r.cells[0].t:0; }).filter(Boolean)[0]||0;
  tabs.sort(function(a,b){ return a.y0-b.y0||a.x0-b.x0; });
  function heads(){ tabs.forEach(function(t){ t.ocr=ocr; t.tots=[];
    // on remonte jusqu'au tableau précédent de la même zone (deux tableaux côte à côte ont le même titre)
    var fl=-1; tabs.forEach(function(o){ if(o!==t&&o.y1<t.y0-1) fl=Math.max(fl,o.y1); }); t.fl=fl;
    var m=lpMed(t.rows.map(function(e){ return e.cell.h; })); t.H=lpHead(t,rows,fl,m,ocr); t.col=lpColumn(t,t.H.head);
  }); }
  heads();
  // une ou deux lignes seulement : il faut un titre juste au-dessus
  var nt0=tabs.length; tabs=tabs.filter(function(t){ if(!t.few) return true; var bp=t.H.bigc&&(t.H.bigc.part||t.H.bigc.c), L=t.H.local||(bp&&{y:bp.w[0].y1,c:bp}), hd=t.H.head.some(function(h){ return h.hdr||LP.HDR.test(h.t); }), ok=L&&t.y0-L.y<body*(hd?10:5)&&(tabs.length>1||t.rows.length>1); if(!ok) t.rows.forEach(function(e){ e.all.forEach(function(c){ c.used=0; }); e.q.forEach(function(q){ q.c.used=0; }); }); return ok; });
  if(!tabs.length) return {docs:[],rows:rows,med:body,top:top};
  if(tabs.length<nt0) heads();
  // totaux écrits à part : « MASSE DE LA PÂTE CRUE » / « 1832 grammes », « Total : 5580 g » dans la colonne d'à côté
  rows.forEach(function(r,ri){ r.cells.forEach(function(c,ci){ if(c.used) return; var m=/^d[ée]trempe\s*:/i.exec(c.t)||LP.TOT.exec(c.t); if(!m) return;
    var rest=c.t.slice(m[0].length).trim(), v=lpQty(rest), cc=[c]; if(rest&&!v) return;
    if(!v){ var n=r.cells[ci+1]; if(n&&!n.used&&(v=lpQty(n.t))) cc.push(n); }
    for(var k=ri+1;!v&&k<rows.length&&rows[k].y-r.y<body*2.6;k++) rows[k].cells.forEach(function(x){ if(!v&&!x.used&&Math.abs(x.x0-c.x0)<body*6&&(v=lpQty(x.t))) cc.push(x); });
    if(!v||!v.u||v.u==='pièce') return; var o=null; tabs.forEach(function(t){ if(t.y0<=r.y+body&&!t.total&&(!o||t.y0>o.y0+1||(Math.abs(t.y0-o.y0)<=1&&Math.abs(t.x0-c.x0)<Math.abs(o.x0-c.x0)))) o=t; });
    if(o){ o.tots.push({v:v,sure:/total|crue/i.test(m[0])}); cc.forEach(function(x){ x.used=1; }); } }); });
  // un total qui correspond à un autre tableau de la page lui est rendu ; sinon, avec plusieurs tableaux, on ne juge pas
  tabs.forEach(function(t){ t.sum=lpItems(t,t.col).items.reduce(function(a,i){ return a+(i.out?0:lpG(i.quantity,i.unit)); },0); });
  if(tabs.length>1) tabs.forEach(function(t){ t.tots=t.tots.filter(function(f){ var g=lpG(f.v.q,f.v.u), ok=function(x){ return Math.abs(x.sum-g)<=Math.max(2,g*.006); }; if(ok(t)) return true; var o=tabs.find(function(x){ return x!==t&&!x.total&&ok(x); }); if(o) o.tots.push(f); return false; }); });
  var groups=[];
  tabs.forEach(function(t){
    var g=groups[groups.length-1], H=t.H;
    var same=g&&(H.ty!==null&&g.ty===H.ty||H.title===''||(g.h>0&&H.h>0&&H.h<=g.h*.8));
    if(same){ if(H.title&&g.ty!==H.ty) t.part=H.title; g.t.push(t); if(!g.pcs) g.pcs=H.pcs; } else { g={t:[t],title:H.title,h:H.h,ty:H.ty,pcs:H.pcs}; groups.push(g); }
    if(H.bigc&&H.bigc.part&&g.ty===H.ty) t.part=lpTitle(H.bigc.part.t);
  });
  var docs=[], SUB=/^(cr[èe]me|craquelin|p[âa]te|sabl[ée]|caramel|financier|brownie|macaronn?ade|d[ôo]me|insert|g[ée]lifi[ée]|gel[ée]e|confit|pesto|glac[çc]?age|sirop|appareil|garniture|ganache|streusel|crumble|nappage|dorure|sauce|marinade|compot[ée]e|cr[ée]meux|mousse|frangipane|beurre|empois|poolish|levain)/i;
  groups.forEach(function(g,gi){
    var nextY=groups[gi+1]?(groups[gi+1].ty!==null?groups[gi+1].ty:groups[gi+1].t[0].H.local?groups[gi+1].t[0].H.local.y:groups[gi+1].t[0].y0)-1:1e9;
    if(LP.SKIP.test(g.title)) return;
    if(docs.length&&/^(finitions?|garnitures?|dorure|d[ée]cors?|montage)\b/i.test(g.title)){ var D0=docs[docs.length-1]; g.t.forEach(function(t){ var S=lpItems(t,t.col); D0.parsed.subRecipes.push({name:g.title,items:S.items}); D0.count+=S.items.length; }); return; }
    g.t.forEach(function(t){ var L=t.H.local; t.nm=L?lpTitle(L.c.t):(t.part||''); if(t.nm&&(LP.MAIN.test(t.nm)||/^(ingr|p)[a-z]*(dients|trissage)/.test(lpKey(t.nm).replace(/ /g,'')))) t.nm=''; t.sy=L?L.y:t.part&&t.H.bigc&&t.H.bigc.part?t.y0-body*3:t.y0-1; if(L){ L.c.used=1; if(L.c.o) L.c.o.used=1; } t.H.head.forEach(function(c){ c.used=1; }); for(var bg=t.H.bigc;bg;bg=bg.sub){ bg.c.used=1; if(bg.part&&t.part===lpTitle(bg.part.t)) bg.part.used=1; } });
    var ttl=lpCore(g.title);
    // « Rafraîchis des levains » : chaque tableau est une variante du titre, donc une recette à part
    var named=g.t.filter(function(t){ return t.nm; });
    if(g.title&&named.length===g.t.length&&named.length>1&&named.every(function(t){ return lpCore(t.nm).filter(function(w){ return w.length>4&&ttl.indexOf(w)>=0; }).length; })&&/s\b/i.test(g.title.split(' ')[0])){
      g.t.forEach(function(t,i){ var S=lpItems(t,t.col), e=g.t[i+1]?g.t[i+1].sy:nextY; docs.push(mk(t.nm,S.items,[],notes(S).concat(lpSteps(rows,t.sy-1,e,body)),S.check,t,{h:g.h,pcs:0})); }); return; }
    // les ajouts de fin de pétrissage font partie de la recette
    var main=g.t.find(function(t){ return !t.nm; });
    var names=g.t.map(function(t){ return lpCore(t.nm); }), cites=g.t.map(function(t,i){ return names.map(function(n,j){ return i!==j&&n.length&&t.rows.some(function(e){ var k=lpCore(lpClean(e.name).name); return n.every(function(w){ return k.indexOf(w)>=0; })||(k.length&&k.every(function(w){ return n.indexOf(w)>=0; })&&k.length>1); }); }); });
    if(!main&&g.title) main=g.t.find(function(t,i){ return names[i].length&&names[i].every(function(w){ return ttl.indexOf(w)>=0; })&&!/^(d[ée]trempe|cr[èe]me)/i.test(t.nm); });
    if(!main) main=g.t.find(function(t,i){ return cites[i].filter(Boolean).length>=(g.t.length===2?1:Math.max(2,(g.t.length-1)/2))&&!cites.some(function(c,j){ return j!==i&&c[i]; }); });
    if(!main&&(g.t.length===1&&!(g.title&&SUB.test(g.t[0].nm))||!g.title)) main=g.t[0];
    if(main&&!g.title&&main.nm) g.title=main.nm;
    var M=main?lpItems(main,main.col):{items:[],notes:[]}, subs=[], extra=[], chk=[M.check], nt=notes(M);
    g.t.forEach(function(t){ if(t===main) return; var S=lpItems(t,t.col), nm=t.nm||('Préparation '+(subs.length+1));
      // la même recette recalculée pour une autre quantité : on garde la première
      if(main&&S.items.length>=3&&S.items.length>=M.items.length*.7){ var rt=[], eq=S.items.filter(function(i){ var o=M.items.find(function(x){ return lpKey(x.detectedName)===lpKey(i.detectedName); }); if(!o) return false; if(o.quantity&&i.quantity) rt.push(i.quantity/o.quantity); return true; }).length, mr=lpMed(rt); if(eq>=S.items.length*.8&&(!t.nm||lpKey(t.nm)===lpKey(g.title)||/^\d/.test(t.nm))&&rt.filter(function(x){ return Math.abs(x/mr-1)<.05; }).length>=rt.length*.7&&Math.abs(mr-1)>.05) return; }
      nt=nt.concat(notes(S));
      if(main&&(LP.MERGE.test(nm)||(!t.nm&&(t.few||(!t.H.head.length&&t.y0-main.y1<body*6&&Math.abs(t.qx0-main.qx0)<body*3&&t.y0>main.y1&&!main.total))))){ M.items=M.items.concat(S.items); return; } chk.push(S.check);
      // « Ciabatta aux olives », faite avec la pâte du tableau voisin : une recette à part
      var cited=M.items.some(function(i){ return lpKey(i.detectedName)===lpKey(nm); });
      if(main&&t.nm&&!/^(finitions?|garnitures?|dorure|d[ée]cor)/i.test(t.nm)&&!cited&&t.y0<main.y1&&t.y1>main.y0&&S.items.some(function(i){ var k=lpKey(i.detectedName); return ttl.some(function(w){ return w.length>4&&k.indexOf(w)>=0; }); })) extra.push({nm:nm,S:S,t:t}); else subs.push({name:nm,items:S.items}); });
    var y0=g.ty!==null?g.ty:g.t[0].sy-1, secs=g.t.map(function(t){ return {y:t.sy,nm:t===main||LP.MERGE.test(t.nm)?'':t.nm}; }).sort(function(a,b){ return a.y-b.y; });
    var side=g.t.some(function(t){ return g.t.some(function(o){ return o!==t&&Math.abs(o.y0-t.y0)<body*2; }); });
    var proc=nt.concat(lpSteps(rows,y0,nextY,body,subs.map(function(s){ return s.name; }),side?[]:secs));
    if(main&&main.col.work) proc.unshift({type:'process_step',text:'Mise en œuvre du document : '+main.col.work+' au total',confidence:.9,section:''});
    var bad=chk.filter(function(c){ return c&&!c.ok; })[0], all=chk.filter(Boolean);
    docs.push(mk(g.title,M.items,subs,proc,bad||(main?M.check:all.length===subs.length&&all[0]?{ok:true,sum:all.reduce(function(a,c){ return a+c.sum; },0),total:all.reduce(function(a,c){ return a+c.total; },0)}:null)||null,main||g.t[0],g));
    extra.forEach(function(x){ docs.push(mk(x.nm,x.S.items,[],proc.filter(function(p){ return lpKey(p.text).indexOf(lpKey(x.nm))===0; }),x.S.check,x.t,g)); });
  });
  function notes(S){ return (S.notes||[]).map(function(n){ return {type:'process_step',text:n+' (la moyenne est reprise dans la recette)',confidence:.9,section:''}; }); }
  function mk(title,S,sb,pr,ck,t,g){ return {page:pageNo,printed:foot,name:title||('Recette page '+pageNo),auto:!title,th:g?g.h:0,lp:true,count:S.length+sb.reduce(function(a,s){ return a+s.items.length; },0),check:ck||null,
    parsed:{recipeName:title,main:S,subRecipes:sb,process:pr,pcs:(t&&t.col&&t.col.pcs)||(g&&g.pcs)||rows.pour||0}}; }
  // titre écrit sous le tableau (zone de texte Word) : le plus gros de la page
  if(docs.length===1&&docs[0].auto&&top.t&&top.h>=body*1.4&&!LP.GEN.test(top.t)&&!LP.STEP.test(top.t)){ docs[0].name=docs[0].parsed.recipeName=top.t; docs[0].auto=false; docs[0].th=top.h; }
  return {docs:docs,rows:rows,med:body,foot:foot,top:top};
}
// plus gros titre d'une page
function lpTop(rows,med){
  var b=null; rows.forEach(function(r){ r.cells.forEach(function(c){ if(/[A-Za-zÀ-ÿ]{3}/.test(c.t)&&c.t.length<100&&(!b||c.h>b.h*1.05)) b=c; }); });
  return b&&(!med||b.h>=med*1.13)?{t:lpTitle(b.t),h:b.h}:{t:'',h:0};
}

// tout le document, comparé page par page avec l'ancienne lecture
function lpDocs(res,old){
  var P=res.pageWords||[], out=[], covered={}, nl=function(ds){ return ds.reduce(function(a,d){ return a+(d.count||0); },0); };
  var byP={}; old.forEach(function(d){ var p=d.page||1; (byP[p]=byP[p]||[]).push(d); });
  function addProc(L,pr){ L.parsed.process=L.parsed.process.concat(pr); }
  P.forEach(function(ws,i){
    var no=(res.pageOffset||0)+i+1, r; try{ r=lpPage(ws||[],!!res.ocr,no); }catch(e){ console.warn('Lecture page '+no,e); return; }
    var od=byP[no]||[], own=od.some(function(d){ return d.own; }), L=out[out.length-1], near=L&&L.lp&&(L.last||L.page)===no-1, same=near&&r.top.t&&lpKey(r.top.t)===lpKey(L.name.split(' – ')[0]);
    if(own) return;
    if(!r.docs.length){
      // suite d'une recette sur la page d'après : du procédé seul, sans nouveau titre
      if(near&&r.rows.length>1&&!LP.SKIP.test(r.top.t)&&(same||(!od.length||L.th)&&r.top.h<=Math.max((r.med||10)*1.4,(L.th||0)*.8))){ addProc(L,lpSteps(r.rows,same?r.rows[0].y:-1,1e9,r.med||10,L.parsed.subRecipes.map(function(s){ return s.name; }))); L.last=no; covered[no]=1; }
      return;
    }
    var good=r.docs.some(function(d){ return d.check&&d.check.ok; });
    if(!good&&nl(r.docs)<3&&nl(od)>nl(r.docs)) return;
    covered[no]=1;
    var cont=true;
    r.docs.forEach(function(d){
      // titre plus petit que celui de la recette d'avant, ou même titre : c'est la suite de cette recette
      if(cont&&near&&L.th&&(d.auto?r.top.h<L.th*.8:lpKey(d.name)===lpKey(L.name)||(d.th?d.th:r.med)<L.th*.8)&&d!==L){
        var again=lpKey(d.name)===lpKey(L.name);
        if(again&&JSON.stringify(d.parsed.main.map(function(x){ return x.quantity; }))===JSON.stringify(L.parsed.main.map(function(x){ return x.quantity; }))&&d.parsed.main.length) return;
        var nm=again||d.auto?'Préparation '+(L.parsed.subRecipes.length+2):d.name;
        if(d.parsed.main.length) L.parsed.subRecipes.push({name:nm,items:d.parsed.main}); d.parsed.process.forEach(function(p){ if(!p.section&&!LP.RESET.test(p.text)) p.section=d.parsed.main.length?nm:''; });
        L.parsed.subRecipes=L.parsed.subRecipes.concat(d.parsed.subRecipes); addProc(L,d.parsed.process); L.count+=d.count; L.last=no; if(d.check&&!d.check.ok||!L.check) L.check=d.check&&!d.check.ok?d.check:L.check; return; }
      cont=false; out.push(d);
    });
  });
  // une page sans tableau reconnu garde l'ancienne lecture, sauf sommaire et couverture d'un livre bien lu
  var sure=out.filter(function(d){ return d.check&&d.check.ok; }).length>=3||out.filter(function(d){ return d.count>=3; }).length>=6;
  old.forEach(function(d){ if(!covered[d.page||1]&&!(d.pages||[]).some(function(p){ return covered[p]; })&&!(sure&&!d.own&&!d.direct)) out.push(d); });
  // la même fiche imprimée deux fois
  var seen={}; out=out.filter(function(d){ var k=lpKey(d.name)+JSON.stringify(d.parsed.main.map(function(i){ return [i.detectedName,i.quantity]; }).concat(d.parsed.subRecipes.map(function(s){ return [s.name,s.items.length]; }))); if(seen[k]&&!d.own) return false; return seen[k]=1; });
  out.sort(function(a,b){ return (a.page||0)-(b.page||0); });
  return lpLinks(out.length?out:old);
}

// « Pâte de tradition (page 4) », « Béchamel » : une autre recette du même document
function lpLinks(docs){
  if(docs.length<2) return docs;
  var W={pate:1,sauce:1,appareil:1,francaise:1,francais:1,de:1,du:1,des:1,la:1,le:1,au:1,aux:1,a:1,l:1,d:1,et:1,maison:1,nature:1};
  var keys=docs.map(function(d){ return lpKey(d.name); });
  docs.forEach(function(d,di){
    var all=d.parsed.main.concat.apply(d.parsed.main,d.parsed.subRecipes.map(function(s){ return s.items; })), own={}; d.parsed.subRecipes.forEach(function(s){ own[lpKey(s.name)]=1; });
    all.forEach(function(it){
      var k=lpKey(it.detectedName), hit=-1; if(own[k]||/^levain/.test(k)) return;
      if(it.refPage){ var c=docs.map(function(x,i){ return i!==di&&(x.printed===it.refPage||(!x.printed&&x.page===it.refPage))?i:-1; }).filter(function(i){ return i>=0; }); if(c.length) hit=c[0]; }
      if(hit<0) hit=keys.findIndex(function(x,i){ return i!==di&&x===k; });
      if(hit<0){ var core=k.split(' ').filter(function(w){ return !W[w]; }), gen=k.split(' ').some(function(w){ return /^(pate|sauce|appareil)$/.test(w); });
        if(gen&&core.length){ var m=keys.map(function(x,i){ return i!==di&&x.split(' ').filter(function(w){ return !W[w]; }).slice(0,core.length).join(' ')===core.join(' ')?i:-1; }).filter(function(i){ return i>=0; }); var ex=m.filter(function(i){ return keys[i].split(' ').filter(function(w){ return !W[w]; }).length===core.length; }); if(ex.length) m=ex.slice(0,1); var sp=m.filter(function(i){ return docs[i].page===d.page; }); if(sp.length) m=sp; if(m.length===1||sp.length) hit=m.sort(function(a,b){ return keys[a].length-keys[b].length; })[0]; } }
      if(hit>=0) it.link=hit;
    });
  });
  return docs;
}
// texte « e s p a c é » : pdf.js perd les espaces entre les mots, on relit les glyphes un à un
function lpSpaced(words){ var n=words.length; if(n<40) return false; return words.filter(function(w){ return w.text.length===1; }).length>n*.55; }
function lpGlyphWords(page,H){
  return page.getOperatorList().then(function(op){
    var O=pdfjsLib.OPS, st={m:[1,0,0,1,0,0],fs:10,tc:0,tw:0,hs:1,ld:0}, stack=[], T=[1,0,0,1,0,0], L=[1,0,0,1,0,0], out=[], cur=null;
    function mul(a,b){ return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]; }
    function flush(){ if(cur&&cur.text.trim()) out.push(cur); cur=null; }
    function adv(d){ T=mul(T,[1,0,0,1,d,0]); }
    function show(g){ g.forEach(function(x){
      if(typeof x==='number'){ adv(-x/1000*st.fs*st.hs); return; } if(!x) return;
      var u=x.unicode||'', w=(x.width||0)/1000*st.fs, M=mul(st.m,T), sp=/^\s*$/.test(u);
      if(sp) flush(); else { var h=Math.hypot(M[2],M[3])*st.fs, sx=Math.hypot(M[0],M[1])*st.hs; if(cur&&(Math.abs(cur.y1-(H-M[5]))>h*.2||M[4]-cur.x1>h*.55||M[4]<cur.x1-h*.6)) flush();
        if(!cur) cur={text:'',x0:M[4],x1:M[4],y0:H-M[5]-h,y1:H-M[5],rot:Math.abs(M[1])>Math.abs(M[0])}; cur.text+=u; cur.x1=M[4]+w*sx; }
      adv((w+st.tc+(u===' '?st.tw:0))*st.hs); }); }
    function mv(x,y){ L=mul(L,[1,0,0,1,x,y]); T=L.slice(); }
    op.fnArray.forEach(function(f,i){ var a=op.argsArray[i]; switch(f){
      case O.save: stack.push(Object.assign({},st)); break; case O.restore: if(stack.length) st=stack.pop(); break;
      case O.transform: st.m=mul(st.m,a); break; case O.beginText: T=[1,0,0,1,0,0]; L=T.slice(); break; case O.endText: break;
      case O.setFont: st.fs=a[1]; break; case O.setCharSpacing: st.tc=a[0]; break; case O.setWordSpacing: st.tw=a[0]; break; case O.setHScale: st.hs=a[0]/100; break; case O.setLeading: st.ld=-a[0]; break;
      case O.setTextMatrix: L=(a.length===1?a[0]:a).slice(); T=L.slice(); break; case O.moveText: mv(a[0],a[1]); break; case O.setLeadingMoveText: st.ld=a[1]; mv(a[0],a[1]); break; case O.nextLine: mv(0,st.ld); break;
      case O.showText: show(a[0]); break; case O.showSpacedText: show(a[0]); break; case O.nextLineShowText: mv(0,st.ld); show(a[0]); break; } });
    flush(); return out;
  });
}

// feuille de tableur → mots placés comme sur une page
function lpSheetWords(sh){
  var W=[], X=[], x=40, out=[]; out.xls=true;
  function txt(c){ if(c.num==null) return c.text; var n=Math.round(c.num*1e4)/1e4; return c.pct?String(Math.round(c.num*1000)/10).replace('.',',')+' %':String(n).replace('.',','); }
  sh.rows.forEach(function(r){ (r||[]).forEach(function(c){ if(c.end>c.c&&c.num==null) return; if(c.num==null&&c.text.length>34&&!(r.some(function(o){ return o.c>c.c&&o.num!=null; }))) return; W[c.c]=Math.max(W[c.c]||0,txt(c).length*(c.sz||11)*.5); }); });
  for(var i=0;i<W.length+30;i++){ X[i]=x; x+=(W[i]||20)+34; }
  var y=0; sh.rows.forEach(function(r){ var z=r&&r.length?Math.max.apply(null,r.map(function(c){ return c.sz||11; })):11; y+=z*1.5; if(!r) return;
    r.forEach(function(c){ var s=c.sz||11, cx=c.num!=null?X[c.c]+(W[c.c]||0)-txt(c).length*s*.5:X[c.c], f=true;
      txt(c).split(/(\s+)/).forEach(function(w){ if(!w) return; var ww=w.length*s*.5; if(!/^\s+$/.test(w)){ out.push({text:w,x0:cx,x1:cx+ww,y0:y-s,y1:y,br:f?1:0}); f=false; } else ww=s*.5; cx+=ww; }); }); });
  return out;
}
