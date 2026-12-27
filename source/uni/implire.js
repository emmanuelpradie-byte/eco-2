// ══ IMPORT : LECTURE PAR LA POSITION DES MOTS ═════════════════════════
// Un tableau de recette se reconnaît à sa colonne de quantités : une suite de
// lignes « nom … quantité » alignées, le plus souvent fermée par TOTAL. On lit
// les tableaux à partir des coordonnées (PDF, Word, photo), le nom de la recette
// à partir des gros titres, et on vérifie la somme avec le total du document.
var LP={
  QTY:/^(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,](\d+))?\s*(kgs?|kilos?|g|gr|grs|grammes?|mg|l|litres?|ml|cl|dl|pi[èe]ces?|pcs?|pce|unit[ée]s?|bottes?|feuilles?|gousses?|œufs?|oeufs?|sachets?|tranches?)?\.?$/i,
  QS:/^(q\.?\s?s\.?|quantit[ée] suffisante)$/i, PCT:/^\d+(?:[.,]\d+)?\s*%$/, EUR:/€|\beuros?\b/i,
  UNIT:/^(kgs?|kilos?|g|gr|grs|grammes?|mg|l|litres?|ml|cl|dl|pi[èe]ces?|pcs?|pce|unit[ée]s?|bottes?|feuilles?|gousses?|sachets?|tranches?)\.?$/i,
  GEN:/^(ingr[ée]dients?|mati[èe]res?( premi[èe]res?)?|d[ée]signation|produits?|quantit[ée]s?|qt[ée]s?|poids|masse|grammages?|mise en (œ|oe)uvre|recette( de base)?|base|garnitures?|compositions?|pour \d|pour une?\b|\d+\s?pi[èe]ces?$|\(?\s*[×x*+]\s*\d|en (g|kg|grammes)|proc[ée]d[ée]|m[ée]thode|unit[ée]|prix|co[ûu]t|% ?|fiche technique)/i,
  MAIN:/^(ingr[ée]dients?|p[ée]trissage|p[âa]te finale|montage|assemblage|composition|garniture)/i,
  SKIP:/^(sommaire|table des mati|bon d.{0,3}[ée]conomat|commandes?\b|valeurs? nutri|index\b)/i
};
function lpKey(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim(); }
function lpMed(a){ if(!a.length) return 0; var s=a.slice().sort(function(x,y){ return x-y; }); return s[Math.floor(s.length/2)]; }

// « 1,5 kg » → {q, u} ; « 4 » → {q, u:''} ; « Q.S. » → {q:0, qs:true}
function lpQty(t){
  t=String(t).trim(); if(LP.QS.test(t)) return {q:0,u:'g',qs:true};
  var m=LP.QTY.exec(t); if(!m) return null;
  return {q:parseFloat(m[1].replace(/[ \u00a0\u202f]/g,'')+(m[2]?'.'+m[2]:'')),u:m[3]?lpUnit(m[3]):''};
}
function lpUnit(u){
  u=lpKey(u); if(/^(kg|kgs|kilo|kilos)$/.test(u)) return 'kg'; if(/^(g|gr|grs|gramme|grammes)$/.test(u)) return 'g'; if(u==='mg') return 'mg';
  if(/^(l|litre|litres)$/.test(u)) return 'L'; if(/^(ml|cl|dl)$/.test(u)) return u; return 'pièce';
}
function lpG(q,u){ return u==='kg'||u==='L'?q*1000:u==='g'||u==='ml'?q:u==='cl'?q*10:u==='dl'?q*100:u==='mg'?q/1000:0; }

// lignes visuelles → cellules séparées par un vrai blanc
function lpRows(words,ocr){
  var W=words.filter(function(w){ return w.text&&!w.rot&&!/^[|│┃¦]+$/.test(w.text); }); if(!W.length) return [];
  W=W.slice().sort(function(a,b){ return a.y1-b.y1||a.x0-b.x0; });
  var med=lpMed(W.map(function(w){ return w.y1-w.y0; }))||10, rows=[], cur=null; rows.ocr=!!ocr;
  // photo : bruit de marge écarté (onglets de côté, taches lues comme des lettres)
  if(ocr) W=W.filter(function(w){ var h=w.y1-w.y0; if(h>med*4) return false; return !((w.conf<35&&!/\d/.test(w.text)&&w.text.length<=3&&!LP.UNIT.test(w.text)&&!LP.QS.test(w.text))||/^[^A-Za-zÀ-ÿ0-9(×%]+$/.test(w.text)&&w.text.length>1||/^[—_#=.:]$/.test(w.text)); });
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
      var closed=c&&(LP.QS.test(c.t)||LP.PCT.test(c.t)||(/\d/.test(c.t)&&LP.QTY.test(c.t)&&(LP.QTY.exec(c.t)[3]||'')))&&gap>hh*.5;
      if(c&&!closed&&gap<=hh*(ocr?1.15:.95)&&!(gap>hh*.6&&lpNumStart(r.w,w))){ c.t+=(gap<hh*.12&&!ocr?'':' ')+w.text; c.x1=w.x1; c.hs.push(h); c.h=lpMed(c.hs); c.w.push(w); }
      else { c={t:w.text,x0:w.x0,x1:w.x1,h:h,hs:[h],w:[w],br:w.br}; r.cells.push(c); }
    });
    r.y=r.c; r.h=lpMed(r.cells.map(function(x){ return x.h; }));
  });
  // quantité collée au nom (« TOTAL 2460 g ») : séparée si elle tombe dans la colonne des quantités
  var ed=[]; rows.forEach(function(r){ r.cells.forEach(function(c){ if(/\d/.test(c.t)&&lpQty(c.t)) ed.push(c); }); });
  // deux colonnes de quantités dont la première est collée aux noms
  rows.forEach(function(r){ r.cells.forEach(function(c,i){ var n=r.cells[i+1], l=c.w[c.w.length-1]; if(c.w.length>1&&n&&lpQty(n.t)&&/^\d+(?:[.,]\d+)?(kg|g|ml|cl|l)$/i.test(l.text)) ed.push({x1:c.x1}); }); });
  function mkc(c,ws){ return {t:ws.map(function(w){ return w.text; }).join(' '),x0:ws[0].x0,x1:ws[ws.length-1].x1,h:c.h,hs:c.hs,w:ws,br:ws===c.w?c.br:ws[0].br}; }
  rows.forEach(function(r){ for(var i=r.cells.length-1;i>=0;i--){ var c=r.cells[i], N=c.w.length, cut=null; if(N<2||lpQty(c.t)||!/\d|q\.?s/i.test(c.t)) continue;
    for(var k=1;k<N&&!cut;k++) for(var n=Math.min(3,N-k);n>=1;n--){ var q=c.w.slice(k,k+n), tt=q.map(function(w){ return w.text; }).join(' '); if(!lpQty(tt)) continue;
      var end=k+n===N, tot=k===1&&end&&/^total$/i.test(c.w[0].text), b=q[n-1].x1;
      // au milieu d'une phrase (photo seulement), il faut que la quantité soit pile dans la colonne
      if(!tot&&(!/[a-z]/i.test(tt)||(!end&&(!ocr||k>6))||ed.filter(function(e){ return Math.abs(e.x1-b)<=Math.max(2,c.h*.3); }).length<2)) continue;
      cut=[k,k+n]; break; }
    if(!cut) continue; var out=[mkc(c,c.w.slice(0,cut[0])),mkc(c,c.w.slice(cut[0],cut[1]))]; out[0].br=c.br; if(cut[1]<N) out.push(mkc(c,c.w.slice(cut[1]))); r.cells.splice.apply(r.cells,[i,1].concat(out)); } });
  return rows;
}
// ce mot commence-t-il une quantité isolée (« 1500 g ») ?
function lpNumStart(ws,w){ var i=ws.indexOf(w), n=ws[i+1]; return /^\d+([.,]\d+)?$/.test(w.text)&&(!n||LP.UNIT.test(n.text)||n.x0-w.x1>(w.y1-w.y0)*.8); }

// une page → tableaux [{rows, cols, total, x0, x1, y0, y1}]
function lpTables(rows,med){
  var ent=[], BIG=rows.ocr?1.26:1.12;
  rows.forEach(function(r,ri){
    for(var i=0;i<r.cells.length;i++){
      var c=r.cells[i]; if(!/[A-Za-zÀ-ÿŒœ]{2}/.test(c.t)||lpQty(c.t)) continue;
      var q=[], k=i+1, pct='';
      while(k<r.cells.length){ var t=r.cells[k].t; if(LP.PCT.test(t)){ pct=t; k++; continue; } var v=lpQty(t); if(!v) break; q.push({v:v,x0:r.cells[k].x0,x1:r.cells[k].x1,c:r.cells[k]}); k++; }
      if(!q.length||/^(mise en (œ|oe)uvre|\(?\s*[×x+*]|\(|pour \d|1\s?pi[èe]ce)/i.test(c.t)) continue;
      ent.push({ri:ri,y:r.y,name:c.t,cell:c,q:q,total:/^(sous[- ])?total\b/i.test(c.t),eur:r.cells.some(function(x){ return LP.EUR.test(x.t); }),pct:pct}); i=k-1;
    }
  });
  var tabs=[];
  ent.forEach(function(e){
    var a=e.q[0], best=null;
    tabs.forEach(function(t){
      if(t.closed) return; var ov=Math.min(a.x1,t.qx1)-Math.max(a.x0,t.qx0), w=Math.min(a.x1-a.x0,t.qx1-t.qx0), pitch=t.pitch||med*2.4;
      if(ov<w*.5||e.y-t.y1>Math.max(pitch*2.4,med*3.4)) return;
      // un titre ou une phrase entre les deux lignes, du côté des noms, sépare deux tableaux
      var brk=rows.slice(t.lastRi+1,e.ri).some(function(r){ return r.cells.some(function(c){ return c.x1<=t.qx1+2&&c.x1>t.nx0-med&&c.h>med*BIG; }); });
      if(!brk) best=t;
    });
    if(!best){ if(e.total) return; best={rows:[],qx0:a.x0,qx1:a.x1,nx0:e.cell.x0,y0:e.y,y1:e.y,lastRi:e.ri}; tabs.push(best); }
    else { var p=e.y-best.y1; if(p>0) best.pitch=best.pitch?Math.min(best.pitch,p):p; }
    best.qx0=Math.min(best.qx0,a.x0); best.qx1=Math.max(best.qx1,a.x1); best.nx0=Math.min(best.nx0,e.cell.x0); best.y1=e.y; best.lastRi=e.ri;
    if(e.total){ best.total=e; best.closed=true; } else best.rows.push(e);
  });
  tabs.forEach(function(t){
    t.x0=t.nx0; t.x1=Math.max.apply(null,t.rows.concat(t.total||[]).map(function(e){ return e.q[e.q.length-1].x1; }));
    t.set={}; t.rows.concat(t.total||[]).forEach(function(e){ e.cell.used=1; e.q.forEach(function(q){ q.c.used=1; }); });
    // nom trop long : la suite est écrite dessous, sans quantité
    t.rows.forEach(function(e,i){ var nx=t.rows[i+1]||t.total, end=nx?nx.y:e.y+med*1.9;
      rows.forEach(function(r){ if(r.y<=e.y+1||r.y>=end-1) return; r.cells.forEach(function(c){
        if(c.used||c.x0<t.nx0-2||c.x1>t.qx0+2||c.h>med*BIG) return;
        if(/^[a-zà-ÿ(]/.test(c.t)||/\b(de|d’|d'|du|des|à|au|aux|en|et|la|le)$/i.test(e.name)){ e.name+=' '+c.t; c.used=1; } }); });
    });
  });
  return tabs.filter(function(t){ return t.rows.length>=(t.total?1:3)&&(t.rows.filter(function(e){ return e.eur; }).length<t.rows.length*.5||(t.total&&(lpItems(t,{k:0}).check||{}).ok)); });
}

// colonne à garder : la recette de base, sauf « 1 pièce | × 15 pièces »
function lpColumn(t,head){
  var n=lpMed(t.rows.map(function(e){ return e.q.length; })); if(n<2) return {k:0};
  var one=head.some(function(c){ return /^(1\s?pi[èe]ce|pour 1\b|unitaire|la pi[èe]ce)/i.test(c.t); }), mx=null;
  head.forEach(function(c){ var m=/[×x+*]\s*(\d+)\s*(pi[èe]ces?|sandwichs?|portions?)?/i.exec(c.t); if(m) mx=+m[1]; });
  if(!one&&mx>1) one=t.rows.filter(function(e){ var a=e.q[0].v, b=e.q[1]&&e.q[1].v; return b&&a.q&&Math.abs(lpG(b.q,b.u||'g')/lpG(a.q,a.u||'g')/mx-1)<.05; }).length>=t.rows.length*.5;
  if(one) return {k:1,pcs:mx};
  var a=t.total&&t.total.q[0], b=t.total&&t.total.q[1];
  return {k:0,work:b&&!b.v.qs&&a?b.c.t:''};
}
function lpClean(s){
  var pg=/\((?:voir\s+)?p(?:age|\.)?\s*(\d+)\)|\bvoir p(?:age|\.)?\s*(\d+)/i.exec(s);
  return {page:pg?+(pg[1]||pg[2]):0, out:/hors total/i.test(s), name:s.replace(/\s*\((?:voir\s+)?p(?:age|\.)?\s*\d+\)/ig,'').replace(/\s*\bvoir p(?:age|\.)?\s*\d+/ig,'').replace(/\s*\((?:hors total|topping|sous-recette[^)]*)\)/ig,'').replace(/\s*\((bottes?|pi[èe]ces?|feuilles?|gousses?|unit[ée]s?)\)/i,'').replace(/[\s:.…]+$/,'').trim()};
}
function lpItems(t,col){
  var raw=t.rows.map(function(e){ var c=lpClean(e.name), q=(e.q[Math.min(col.k,e.q.length-1)]).v, pc=/\((bottes?|pi[èe]ces?|feuilles?|gousses?|unit[ée]s?)\)/i.test(e.name); return {c:c,q:q,pc:pc}; });
  // photo : « 475 g » lu « 4759 » quand le reste de la colonne est en grammes
  if(t.ocr&&raw.filter(function(r){ return r.q.u==='g'&&!r.q.qs; }).length>=raw.length*.4) raw.forEach(function(r){ if(!r.q.u&&r.q.q>=19&&r.q.q%10===9) r.q={q:(r.q.q-9)/10,u:'g',fix:1}; });
  var withU=raw.filter(function(r){ return r.q.u&&!r.q.qs; }).length, free=raw.filter(function(r){ return !r.q.u; });
  // aucune unité dans la colonne : des kilos si tout est petit et décimal, sinon des grammes
  var small=!withU&&free.length&&free.every(function(r){ return r.q.q<=10; })&&free.some(function(r){ return r.q.q%1!==0; });
  var items=raw.map(function(r){ var u=r.q.u||(r.pc||(withU&&r.q.q<=60)?'pièce':small?'kg':'g');
    return {detectedName:r.c.name,quantity:r.q.q,unit:u,unitDetected:true,unitGuessedKg:!r.q.u&&!withU,confidence:r.q.fix?80:95,refPage:r.c.page,out:r.c.out}; });
  var chk=null;
  if(t.total){
    var T=(t.total.q[Math.min(col.k,t.total.q.length-1)]).v, tg=lpG(T.q,T.u||(small?'kg':'g')), sum=0;
    items.forEach(function(i){ if(!i.out) sum+=lpG(i.quantity,i.unit); });
    var good=function(a,b){ return Math.abs(a-b)<=Math.max(2,b*.006); };
    // photo : virgule perdue (« 1,5 kg » lu « 15 kg ») — le total du document permet de la remettre
    if(t.ocr&&tg>0&&!good(sum,tg)) (function(){
      var ts=T.u==='kg'&&T.q%1===0?[tg,tg/10,tg/100,tg/1000]:[tg];
      for(var a=0;a<ts.length;a++) for(var b=-1;b<items.length;b++) for(var dv=10;dv<=100;dv*=10){ var it=items[b]; if(b>=0&&(it.unit!=='kg'||it.quantity%1||it.quantity<10)) continue;
        var ns=b<0?sum:sum-lpG(it.quantity,it.unit)*(1-1/dv); if(!good(ns,ts[a])) continue; if(b>=0){ it.quantity/=dv; it.confidence=80; } sum=ns; tg=ts[a]; return; }
    })();
    if(tg>0) chk={ok:Math.abs(sum-tg)<=Math.max(2,tg*.006),sum:Math.round(sum*10)/10,total:tg};
  }
  return {items:items,check:chk};
}

// titres au-dessus d'un tableau : grand titre, titre local, lignes d'en-tête
function lpHead(t,rows,floor,med,ocr){
  var big=null, local=null, head=[], pcs=0, lim=ocr?1.26:1.13;
  for(var i=rows.length-1;i>=0;i--){
    var r=rows[i]; if(r.y>=t.y0-1||r.y<=floor) continue;
    r.cells.forEach(function(c){
      if(c.used) return; var mid=(c.x0+c.x1)/2, near=c.x1>t.x0-med*2&&c.x0<t.x1+med*2, m=/^pour (\d+) (pi[èe]ces?|pains?|personnes?|portions?)/i.exec(c.t);
      if(m){ pcs=+m[1]; head.push(c); return; }
      if(c.h>=med*lim&&!LP.GEN.test(c.t)&&/[A-Za-zÀ-ÿ]{3}/.test(c.t)){ if(!big||c.h>big.c.h*1.05||(Math.abs(c.h-big.c.h)<=big.c.h*.05&&big.r.y-r.y<=c.h*1.6&&!big.end)) big=big&&Math.abs(c.h-big.c.h)<=big.c.h*.05?{c:c,r:r,sub:big}:{c:c,r:r,sub:big&&c.h>big.c.h?null:big&&big.sub,part:big&&c.h>big.c.h?big.c:null}; return; }
      if(near&&t.y0-r.y<=med*10){ if(LP.GEN.test(c.t)) head.push(c); else if(t.y0-r.y<=med*5&&!local&&t.y0-r.y<=med*3.2&&c.t.split(' ').length<=8&&!/[.;,]$/.test(c.t)&&!/:/.test(c.t)&&mid>t.x0-med&&mid<t.x1+med) local={c:c,y:r.y}; }
    });
  }
  var title='';
  if(big){ title=big.c.t; var s=big.sub; while(s){ title+=/^[a-zà-ÿ]/.test(s.c.t)||/\b(de|du|des|à|au|aux|en|et|la|le)$/i.test(title)?' '+s.c.t:' – '+s.c.t.charAt(0).toLowerCase()+s.c.t.slice(1); s=s.sub; } }
  title=title.replace(/^[^A-Za-zÀ-ÿŒœ0-9«(]+|\s+[^A-Za-zÀ-ÿ0-9»).!%]+$/g,'');
  return {title:title,h:big?big.c.h:0,ty:big?big.r.y:null,bigc:big,local:local,head:head,pcs:pcs};
}

// procédé : « Pétrissage : 8 minutes… », paragraphes, et texte écrit à côté du tableau
function lpSteps(rows,y0,y1,med,subs){
  var out=[], last=null, V=null, section='', hold={};
  rows.forEach(function(r){
    if(r.y<=y0||r.y>=y1) return;
    var cs=r.cells.filter(function(c){ return !c.used; }); if(!cs.length) return;
    if(cs.length===1&&/^\d{1,3}$/.test(cs[0].t)) return;
    var c=cs[0], v=cs[1];
    if(cs.length===1&&c.h>=med*1.08&&c.t.split(' ').length<=8&&!/[.;,]$/.test(c.t)){
      var k=lpKey(c.t), hit=subs.find(function(s){ return lpKey(s).split(' ').filter(function(w){ return w.length>3; }).some(function(w){ return k.indexOf(w)>=0; }); });
      section=hit||''; last=null; if(!hit) out.push(last={t:c.t+' :',x:c.x0,s:''}); return;
    }
    if(v&&v.x0-c.x1<med*4&&c.t.split(' ').length<=6&&c.x1<=v.x0&&!/[.,;]$/.test(c.t)){ V=v.x0; section=''; last={t:c.t.replace(/\s*:$/,'')+' : '+cs.slice(1).map(function(x){ return x.t; }).join(' '),x:v.x0,s:'',y:r.y}; out.push(last); return; }
    cs.forEach(function(x){
      if(/^allerg[èe]nes?\b/i.test(x.t)) section='';
      var L=last&&Math.abs(x.x0-last.x)<=med*1.2?last:(hold[Math.round(x.x0/med)]||null);
      if(!L&&last&&cs.length===1&&r.y-last.y<med*2.2&&/^[a-zà-ÿ(]/.test(x.t)&&!/[.!?:]$/.test(last.t)) L=last;
      if(L&&!x.br&&(Math.abs(x.x0-V)<=2&&L.x===V||!/[.!?:]$/.test(L.t))) { L.t+=(/-$/.test(L.t)?'':' ')+x.t; last=L; last.y=r.y; }
      else { last={t:x.t,x:x.x0,s:section,y:r.y}; out.push(last); }
      hold[Math.round(x.x0/med)]=last;
    });
  });
  var al=out.filter(function(s){ return /^allerg[èe]nes?\b/i.test(s.t); }); if(al.length) out=out.filter(function(s){ return al.indexOf(s)<0; }).concat(al);
  return out.filter(function(s){ return /[A-Za-zÀ-ÿ]{3}/.test(s.t)&&!/^\W*(\(|fournisseurs\))/.test(s.t); }).map(function(s){ return {type:'process_step',text:s.t.replace(/\s+/g,' ').trim(),confidence:.9,section:s.s}; });
}

// une page entière → recettes
function lpPage(words,ocr,pageNo){
  var rows=lpRows(words,ocr); if(rows.length<3) return {docs:[],rows:rows};
  var body=lpMed([].concat.apply([],rows.map(function(r){ return r.cells.map(function(c){ return c.h; }); }))), tabs=lpTables(rows,body); if(!tabs.length) return {docs:[],rows:rows,med:body};
  var ph=Math.max.apply(null,rows.map(function(r){ return r.y; })), foot=rows.map(function(r){ return r.cells.length===1&&/^\d{1,3}$/.test(r.cells[0].t)&&(r.y>ph*.9||r.y<ph*.06)?+r.cells[0].t:0; }).filter(Boolean)[0]||0;
  tabs.sort(function(a,b){ return a.y0-b.y0||a.x0-b.x0; });
  tabs.forEach(function(t){ t.ocr=ocr;
    // on remonte jusqu'au tableau précédent de la même zone (deux tableaux côte à côte ont le même titre)
    var fl=-1; tabs.forEach(function(o){ if(o!==t&&o.y1<t.y0-1) fl=Math.max(fl,o.y1); }); t.fl=fl;
    var m=lpMed(t.rows.map(function(e){ return e.cell.h; })); t.H=lpHead(t,rows,fl,m,ocr); t.col=lpColumn(t,t.H.head);
  });
  var groups=[];
  tabs.forEach(function(t){
    var g=groups[groups.length-1], H=t.H;
    var same=g&&(H.ty!==null&&g.ty===H.ty||H.title===''||(g.h>0&&H.h>0&&H.h<=g.h*.8));
    if(same){ if(H.title&&g.ty!==H.ty) t.part=H.title; g.t.push(t); } else { g={t:[t],title:H.title,h:H.h,ty:H.ty,pcs:H.pcs}; groups.push(g); }
    if(H.bigc&&H.bigc.part&&g.ty===H.ty) t.part=H.bigc.part.t;
  });
  var docs=[];
  groups.forEach(function(g,gi){
    var nextY=groups[gi+1]?(groups[gi+1].ty!==null?groups[gi+1].ty:groups[gi+1].t[0].y0)-1:1e9;
    if(LP.SKIP.test(g.title)) return;
    g.t.forEach(function(t){ t.nm=t.H.local?t.H.local.c.t:(t.part||''); if(t.nm&&LP.MAIN.test(t.nm)) t.nm=''; if(t.H.local) t.H.local.c.used=1; t.H.head.forEach(function(c){ c.used=1; }); for(var bg=t.H.bigc;bg;bg=bg.sub){ bg.c.used=1; if(bg.part&&t.part===bg.part.t) bg.part.used=1; } });
    var main=g.t.find(function(t){ return !t.nm; })||g.t[0]; if(!g.title&&main.nm) g.title=main.nm;
    var M=lpItems(main,main.col), subs=[], extra=[], chk=[M.check];
    var ttl=lpKey(g.title).split(' ').filter(function(w){ return w.length>4; });
    g.t.forEach(function(t){ if(t===main) return; var S=lpItems(t,t.col), nm=t.nm||('Préparation '+(subs.length+1)); chk.push(S.check);
      // « Ciabatta aux olives », faite avec la pâte du tableau voisin : une recette à part
      var cited=M.items.some(function(i){ return lpKey(i.detectedName)===lpKey(nm); });
      if(!cited&&t.y0<main.y1&&S.items.some(function(i){ var k=lpKey(i.detectedName); return ttl.some(function(w){ return k.indexOf(w)>=0; }); })) extra.push({nm:nm,S:S,t:t}); else subs.push({name:nm,items:S.items}); });
    var y0=g.ty!==null?g.ty:main.y0-1, proc=lpSteps(rows,y0,nextY,body,subs.map(function(s){ return s.name; }));
    if(main.col.work) proc.unshift({type:'process_step',text:'Mise en œuvre du document : '+main.col.work+' au total',confidence:.9,section:''});
    var bad=chk.filter(function(c){ return c&&!c.ok; })[0], good=chk.filter(Boolean).length;
    function mk(title,S,sb,pr,ck){ return {page:pageNo,printed:foot,name:title||('Recette page '+pageNo),lp:true,count:S.length+sb.reduce(function(a,s){ return a+s.items.length; },0),check:ck,
      parsed:{recipeName:title,main:S,subRecipes:sb,process:pr,pcs:main.col.pcs||g.pcs||0}}; }
    docs.push(mk(g.title,M.items,subs,proc,bad||(good?M.check:null)));
    extra.forEach(function(x){ docs.push(mk(x.nm,x.S.items,[],proc.filter(function(p){ return lpKey(p.text).indexOf(lpKey(x.nm))===0; }),x.S.check)); });
  });
  return {docs:docs,rows:rows,med:body,foot:foot};
}

// tout le document, comparé page par page avec l'ancienne lecture
function lpDocs(res,old){
  var P=res.pageWords||[], out=[], covered={}, nl=function(ds){ return ds.reduce(function(a,d){ return a+(d.count||0); },0); };
  var byP={}; old.forEach(function(d){ var p=d.page||1; (byP[p]=byP[p]||[]).push(d); });
  P.forEach(function(ws,i){
    var no=(res.pageOffset||0)+i+1, r; try{ r=lpPage(ws||[],!!res.ocr,no); }catch(e){ console.warn('Lecture page '+no,e); return; }
    var od=byP[no]||[], own=od.some(function(d){ return d.own; });
    if(!r.docs.length){
      // suite d'une recette sur la page d'après : du procédé seul, sans nouveau titre
      var L=out[out.length-1]; if(L&&L.lp&&L.page===no-1&&!od.length&&r.rows.length&&!r.rows.some(function(x){ return x.cells.some(function(c){ return c.h>(r.med||10)*1.4; }); })){ L.parsed.process=L.parsed.process.concat(lpSteps(r.rows,-1,1e9,r.med||10,[])); covered[no]=1; }
      return;
    }
    var good=r.docs.some(function(d){ return d.check&&d.check.ok; });
    if(own||(!good&&nl(r.docs)<nl(od)*.7)) return;
    covered[no]=1; out=out.concat(r.docs);
  });
  // une page sans tableau reconnu garde l'ancienne lecture, sauf sommaire et couverture d'un livre bien lu
  var sure=out.filter(function(d){ return d.check&&d.check.ok; }).length>=3;
  old.forEach(function(d){ if(!covered[d.page||1]&&!(d.pages||[]).some(function(p){ return covered[p]; })&&!(sure&&!d.own&&!d.direct)) out.push(d); });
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
        if(gen&&core.length){ var m=keys.map(function(x,i){ return i!==di&&x.split(' ').filter(function(w){ return !W[w]; }).slice(0,core.length).join(' ')===core.join(' ')?i:-1; }).filter(function(i){ return i>=0; }); if(m.length) hit=m.sort(function(a,b){ return (docs[b].page===d.page)-(docs[a].page===d.page)||keys[a].length-keys[b].length; })[0]; } }
      if(hit>=0) it.link=hit;
    });
  });
  return docs;
}
