// ══ LIVRE : L'ATELIER (étapes à gauche, vrai livre à droite) ═══════════
// L'éditeur du livre se fait en cinq étapes (Recettes, Contenu, Style,
// Couverture, Finir). À droite, les vraies pages du PDF se redessinent toutes
// seules après chaque changement. Tout ce qui existait (chapitres, textes,
// planning, index, contrôle, édition figée, à plusieurs) est rangé dans ces étapes.
var BKS={step:'rec',seq:0,off:false,node:null,doc:null,lay:null,ranges:null,gray:{},back:{},ui:(function(){ try{ return JSON.parse(LS.getItem('v4_bkstudio')||'{}')||{}; }catch(e){ return {}; } })()};
var BK_ST=null;                                   // style du livre en cours de dessin (null : bon, fiche seule…)
var BKS_STEPS=[['rec','book','Recettes'],['cnt','list','Contenu'],['sty','sparkle','Style'],['cov','image','Couverture'],['fin','check-circle','Finir']];
function bksUi(){ try{ LS.setItem('v4_bkstudio',JSON.stringify(BKS.ui)); }catch(e){} }

// ── styles : palette, bandeau (side | top | none), titre de fiche (plain | bar), couverture (rules | full | panel | frame) ──
var BK_STYLES=[
  {k:'',g:'Simples',n:'Mon thème',d:'Bandeau et couleurs de tes Réglages',band:'side',head:'plain',cover:'rules'},
  {k:'epure',g:'Simples',n:'Épure',d:'Blanc, filets fins, grande photo',band:'none',head:'plain',cover:'frame',photo:'b',info:'row',pal:{ink:[24,24,24],beige:[243,243,243],alt:[250,250,250],sep:[226,226,226],acc:[24,24,24]}},
  {k:'ardoise',g:'Simples',n:'Ardoise',d:'Titre dans un bloc foncé, net',band:'none',head:'bar',cover:'full',motif:'diag',info:'row',pal:{ink:[38,50,56],beige:[225,232,234],alt:[245,248,248],sep:[212,220,223],acc:[0,112,100]}},
  {k:'concours',g:'Simples',n:'Concours',d:'Bleu nuit et or, bandeau latéral',band:'side',head:'plain',cover:'frame',tf:'times',pal:{ink:[24,40,72],beige:[231,235,244],alt:[246,248,252],sep:[216,222,234],acc:[142,102,26]}},
  {k:'fournil',g:'Boulangerie',n:'Fournil',d:'Papier kraft, titres à empattements',band:'top',head:'plain',cover:'panel',motif:'cercles',tf:'times',pal:{ink:[74,48,28],beige:[239,228,208],alt:[250,245,236],sep:[224,210,186],acc:[166,88,30]}},
  {k:'moisson',g:'Boulangerie',n:'Moisson',d:'Épis de blé et ocre',band:'top',head:'plain',cover:'panel',motif:'epis',tf:'times',info:'row',pal:{ink:[92,66,20],beige:[250,237,200],alt:[254,249,234],sep:[236,220,176],acc:[158,104,10]}},
  {k:'moulin',g:'Boulangerie',n:'Moulin',d:'Bleu de travail et blé, classique',band:'top',head:'plain',cover:'full',motif:'epis',tf:'times',pal:{ink:[44,66,94],beige:[240,233,214],alt:[250,247,238],sep:[222,214,194],acc:[150,108,28]}},
  {k:'bistrot',g:'Boulangerie',n:'Bistrot',d:'Nappe à carreaux, brique',band:'top',head:'plain',cover:'panel',motif:'vichy',info:'row',pal:{ink:[128,44,34],beige:[250,232,226],alt:[254,247,244],sep:[240,216,208],acc:[60,60,60]}},
  {k:'marche',g:'En couleur',n:'Marché',d:'Vert potager, grande photo',band:'none',head:'bar',cover:'panel',motif:'damier',photo:'b',info:'row',pal:{ink:[38,82,50],beige:[225,236,218],alt:[245,249,242],sep:[210,224,202],acc:[182,74,34]}},
  {k:'agrumes',g:'En couleur',n:'Agrumes',d:'Miel et orange, lumineux',band:'top',head:'plain',cover:'full',motif:'cercles',pal:{ink:[132,72,0],beige:[255,236,194],alt:[255,249,236],sep:[245,222,176],acc:[190,88,0]}},
  {k:'plan',g:'En couleur',n:'Plan de travail',d:'Quadrillage bleu, esprit technique',band:'none',head:'bar',cover:'full',motif:'grille',info:'row',pal:{ink:[18,74,122],beige:[221,234,245],alt:[243,248,252],sep:[200,218,234],acc:[196,92,16]}},
  {k:'vitrine',g:'En couleur',n:'Vitrine',d:'Prune et rose poudré, grande photo',band:'side',head:'plain',cover:'panel',motif:'diag',photo:'b',tf:'times',pal:{ink:[84,40,84],beige:[246,230,240],alt:[252,246,250],sep:[234,214,226],acc:[176,64,104]}}
];
var BK_PRINTS=[['c','Couleur'],['l','Clair'],['n','Noir et blanc']];
function bksDef(b){ var k=(b&&b.style)||''; return BK_STYLES.concat(bksMine()).find(function(s){ return s.k===k; })||(b&&b.styleDef&&b.styleDef.k===k?b.styleDef:BK_STYLES[0]); }
function bksGrey(c){ var v=Math.round(c[0]*.299+c[1]*.587+c[2]*.114); return [v,v,v]; }
function bksDark(c){ return c[0]*.299+c[1]*.587+c[2]*.114<150; }
function bksStyle(b){
  var s=Object.assign({},bksDef(b)), was=BK_ST, p, pr=(b&&b.print)||'c'; BK_ST=null; try{ p=Object.assign({},s.pal||bonPal()); } finally { BK_ST=was; }
  if(!p.acc) p.acc=[30,150,85];
  if(pr==='n') Object.keys(p).forEach(function(k){ if(Array.isArray(p[k])) p[k]=bksGrey(p[k]); });
  if(pr==='l'){ p.hf=[238,238,238]; p.ht=p.ink; p.beige=[250,250,250]; p.alt=[255,255,255]; if(s.cover!=='rules') s.cover='frame'; }
  s.pal=p; s.print=pr; s.title=((b&&b.title)||'').trim()||'Livre de recettes'; s.logo=b&&b.cover&&b.cover.foot?bkCov(b).logo:'';
  return s;
}
// police des titres : Times pour les styles à empattements (sauf caractère qu'elle n'a pas)
function bkTF(doc,F,st,txt){ if(BK_ST&&BK_ST.tf&&!/[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u0152\u0153]/.test(txt||'')) doc.setFont(BK_ST.tf,st); else doc.setFont(F,st); }
(function(){
  var _p=bonPal; bonPal=function(){ return BK_ST?BK_ST.pal:_p.apply(this,arguments); };
  var _pdf=bkPdf; bkPdf=function(b){ var o=BK_ST, cr=BON_CREST, cm=BON_CMARK; BK_ST=bksStyle(b); if(BK_ST.print==='n'){ BON_CREST=BKS.gray[cr]||cr; BON_CMARK=BKS.gray[cm]||cm; } try{ return _pdf.apply(this,arguments); } finally { BK_ST=o; BON_CREST=cr; BON_CMARK=cm; } };
  // noir et blanc : photos converties avant le dessin
  function grey(src){
    if(!src||BKS.gray[src]) return Promise.resolve();
    return new Promise(function(ok){ var im=new Image(); im.onload=function(){ try{ var c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; var x=c.getContext('2d'); x.drawImage(im,0,0); var d=x.getImageData(0,0,c.width,c.height), a=d.data; for(var i=0;i<a.length;i+=4){ a[i]=a[i+1]=a[i+2]=a[i]*.299+a[i+1]*.587+a[i+2]*.114; } x.putImageData(d,0,0); var o=/^data:image\/png/.test(src)?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.88); BKS.gray[src]=o; BKS.back[o]=src; }catch(e){} ok(); }; im.onerror=function(){ ok(); }; im.src=src; });
  }
  var _x=bkExtImages; bkExtImages=function(b){
    return _x.apply(this,arguments).then(function(ext){
      if(b.print!=='n') return ext;
      var L=[BON_CREST,BON_CMARK,(b.cover||{}).img,(b.cover||{}).logo]; bkWith(b,function(){ bkExpand(b,bkSorted(b)).forEach(function(x){ var r=bkR(x.id); if(r&&recHasPhoto(r)) L.push(r.image); }); BK_AUTO={}; });
      var out=Object.assign({},ext), ch=Promise.resolve(); L.forEach(function(s){ ch=ch.then(function(){ return grey(s); }); });
      Object.keys(ext).forEach(function(k){ ch=ch.then(function(){ return grey(ext[k].src); }).then(function(){ out[k]=Object.assign({},ext[k],{src:BKS.gray[ext[k].src]||ext[k].src}); }); });
      return ch.then(function(){ return out; });
    });
  };
  var _c=bkCov; bkCov=function(){ var c=_c.apply(this,arguments); if(BK_ST&&BK_ST.print==='n'){ c.img=BKS.gray[c.img]||c.img; c.logo=BKS.gray[c.logo]||c.logo; if(c.color){ var h=bkHex(c.color); if(h) c.color='#'+bonHex(bksGrey(h)); } } return c; };
  var _s=bkImgSize; bkImgSize=function(src){ var a=[].slice.call(arguments); a[0]=BKS.back[src]||src; return _s.apply(this,a); };
  // sommaire facultatif
  var _k=bkCanon; bkCanon=function(b){ var c=_k.apply(this,arguments); return bksShow(b,'toc')?c:c.filter(function(e){ return e.k!=='toc'; }); };
})();

// ── contenu des fiches ──
function bksShow(b,k){ var s=(b&&b.show)||{}; return s[k]!==false; }
function bksPhoto(b){ var p=(b&&b.show&&b.show.photo)||bksDef(b).photo||'s'; return p; }
function bksPcs(it){ return ((it&&it.pcs)||[]).filter(function(p){ return p&&p.n>0&&p.w>0; }); }
function bksPcsKg(it){ return bksPcs(it).reduce(function(s,p){ return s+p.n*p.w/1000; },0); }
function bksPcsTxt(it){ return bksPcs(it).map(function(p){ return String(fQ(p.n)).replace('.',',')+' × '+String(fQ(p.w)).replace('.',',')+' g'; }).join(' + '); }
// nombre de réalisations, pièces à réaliser et arrondi de la pâte compris (à appeler dans bkWith)
function bksStepKg(b){ var r=b&&b.show&&Number(b.show.round); return r>0?r/1000:0; }
function bksMult(it,b){
  var m=Number(it.m)>0?Number(it.m):1, pc=bksPcsKg(it), st=bksStepKg(b); if(!(pc>0)&&!st) return m;
  var w=recWeight(it.id); if(!(w>0)) return m; var kg=pc>0?pc:w*m; if(st) kg=Math.ceil(kg/st-1e-6)*st; return kg/w;
}
function bksTodo(b,it){ return bksPcsKg(it)>0||(bksStepKg(b)>0&&!!bkGetItem(b,it.id)); }
function bkGetItem(b,id){ return (b.items||[]).find(function(x){ return x.id===id; }); }
// quantité à réaliser : une décimale en grammes, ou des grammes entiers
function bksQty(kg,dec){ if(dec!==false) return fQtyNice(kg); var g=Math.round(kg*1000); return g<1000?fNum(g,0)+' g':fNum(g/1000,3)+' kg'; }
function bkFiche(b,r,it){
  var f=ficheData(r,it.m,true), own=bkGetItem(b,r.id), M=Number(it.m)>0?Number(it.m):1, dec=bksShow(b,'dec'); f.cols=[]; f.dec=dec;
  if(own) f.hid=r.id; var n=0, rs=f.sections[0].rows; (r.items||[]).forEach(function(x,i){ if(x.type!=='ingredient'&&!recipes.some(function(y){ return y.id===x.refId; })) return; if(rs[n]) rs[n].ix=i; n++; });
  f.photo=bksPhoto(b); if(f.photo==='n') f.image='';
  if(b.print==='n'&&f.image) f.image=BKS.gray[f.image]||f.image;
  if(bksShow(b,'pct')||bksShow(b,'th')){ try{ var L=bpLines(r.items,M).filter(function(l){ return !l.missing; }), bp=bpCalc(L); if(bp&&bpOn(bp)){ if(bksShow(b,'th')) f.bp=bp; if(bksShow(b,'pct')) rs.forEach(function(x,i){ if(bp.rows[i]!=null) x.pct=bpF(bp.rows[i]); }); } }catch(e){} }
  if(!bksShow(b,'proc')) f.process=[];
  if(!bksShow(b,'alg')) f.noAlg=true;
  var S=BK_SUMS&&BK_SUMS[r.id];
  if(b.show&&b.show.sep===true&&S&&S.parts.length>1){       // préparation commune : une colonne par recette qui l'utilise
    var P=S.parts.slice(0,S.parts.length>4?3:4), rest=S.parts.slice(P.length), tot=S.batches/M;
    P.forEach(function(p){ f.cols.push({h:p.n==='__own'?'Pour elle-même':p.n,k:p.m/M}); }); if(rest.length) f.cols.push({h:'Autres',k:rest.reduce(function(s,p){ return s+p.m; },0)/M});
    f.baseH='Total'; f.dont=''; if(Math.abs(tot-1)>.004) f.cols.push({h:'Total',k:tot});
  } else if(bksTodo(b,it)&&f.weight>0){
    var k=it.tot>0?it.tot/M:bksMult(it,b)/M;
    if(bksPcsKg(it)>0||Math.abs(k-1)>1e-6){
      f.todo={k:k,kg:f.weight*k,own:bksMult(it,b)*f.weight/M,txt:bksPcsTxt(it)}; f.cols.push({h:'À réaliser',k:k}); f.noBase=!bksShow(b,'base');
      f.cost*=k; f.sections.forEach(function(s){ s.cost*=k; s.rows.forEach(function(x){ x.cost*=k; }); });
    }
  }
  return f;
}
(function(){ var _s=window.ficheSubtitle; window.ficheSubtitle=function(f){ var t=_s.apply(this,arguments); return f&&f.todo?'À réaliser : '+(f.todo.txt?f.todo.txt+' = ':'')+bksQty(f.todo.own,f.dec)+' · '+t:t; }; })();

// ── dessin : pages sans bandeau latéral, image recadrée, couvertures ──
function bksImg(doc,src,x,y,w,h){
  try{ var p=doc.getImageProperties(src), s=Math.max(w/p.width,h/p.height), iw=p.width*s, ih=p.height*s;
    doc.saveGraphicsState(); doc.rect(x,y,w,h,null); doc.clip(); doc.discardPath(); doc.addImage(src,p.fileType,x+(w-iw)/2,y+(h-ih)/2,iw,ih,undefined,'FAST'); doc.restoreGraphicsState(); return true; }catch(e){ return false; }
}
function bksLogo(doc,x,y){ var S=BK_ST; if(!S||!S.logo) return 0; try{ var z=bkImgSize(S.logo,60,20); doc.addImage(S.logo,/^data:image\/png/.test(S.logo)?'PNG':'JPEG',x,y-z.h/2,z.w,z.h,'bkFootLogo','FAST'); return z.w+8; }catch(e){ return 0; } }
function bksChrome(doc,F,L,R,label,num){
  var S=BK_ST, P=S.pal, PW=595.28, PH=841.89;
  if(S.band==='top'){ doc.setFillColor.apply(doc,P.hf||P.ink); doc.rect(0,0,PW,12,'F'); doc.setFillColor.apply(doc,P.acc); doc.rect(0,12,PW,2.5,'F'); }
  doc.setDrawColor.apply(doc,P.sep); doc.setLineWidth(.6); doc.line(L,PH-42,R,PH-42);
  var lw=bksLogo(doc,L,PH-27);
  doc.setFont(F,'normal'); doc.setFontSize(8); doc.setTextColor(110,110,110); doc.text(doc.splitTextToSize(S.title,R-L-160)[0]||'',L+lw,PH-25);
  if(label){ doc.setFont(F,'medium'); doc.setTextColor.apply(doc,P.acc); doc.text(label,(L+R)/2+60,PH-25,{align:'left'}); }
  if(num){ doc.setFont(F,'bold'); doc.setFontSize(9); doc.setTextColor.apply(doc,P.ink); doc.text(String(num),R,PH-25,{align:'right'}); }
}
function bksCoverInfo(b){ var c=b.cover||{}, shop=''; try{ shop=c.shop?(loadProfile().shop||'').trim():''; }catch(e){} return {tag:(c.tag||'').trim(),foot:[(c.team||'').trim(),shop,(c.year||'').trim()].filter(Boolean).join('  ·  ')}; }
function bksCover(doc,F,b,foot){
  var S=BK_ST, P=S.pal, CV=bkCov(b), C=S.print==='l'?P.ink:(bkHex(CV.color)||P.ink), PW=595.28, PH=841.89, cx=PW/2, I=bksCoverInfo(b), sub=(b.sub||'').trim(), T=S.title;
  function fill(c){ doc.setFillColor.apply(doc,c); } function col(c){ doc.setTextColor.apply(doc,c); }
  function logo(y,mh){ if(!CV.logo) return 0; try{ var z=bkImgSize(CV.logo,120,mh); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',cx-z.w/2,y,z.w,z.h,undefined,'FAST'); return z.h; }catch(e){ return 0; } }
  function block(y,c,soft,w){   // mention, titre, filet, sous-titre
    if(I.tag){ doc.setFont(F,'medium'); doc.setFontSize(10.5); col(soft); doc.text(I.tag.toUpperCase(),cx,y,{align:'center'}); y+=T.length>34?44:52; }
    var fs=T.length>40?36:T.length>22?46:58, hy; bkTF(doc,F,'bold',T); for(;;fs-=2){ doc.setFontSize(fs); if(fs<=24||doc.splitTextToSize(T,w).length<=3&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w; })) break; } y+=(fs-40)*.6; hy=y; col(c); doc.splitTextToSize(T,w).slice(0,4).forEach(function(t){ doc.text(t,cx,y,{align:'center'}); y+=fs*1.14; }); bksHit(doc,'bt',cx-w/2,hy-fs*.85,w,y-hy-fs*.2,b.title);
    doc.setDrawColor.apply(doc,soft); doc.setLineWidth(1.4); doc.line(cx-34,y-fs*.55,cx+34,y-fs*.55); y+=12;
    if(sub){ bkTF(doc,F,S.tf?'italic':'normal',sub); doc.setFontSize(17); col(c); y+=3; hy=y; doc.splitTextToSize(sub,w-40).slice(0,3).forEach(function(t){ doc.text(t,cx,y,{align:'center'}); y+=23; }); bksHit(doc,'bs',cx-w/2+20,hy-16,w-40,y-hy+2,b.sub); }
    return y;
  }
  function low(c,soft,y){ if(I.foot){ doc.setFont(F,'bold'); doc.setFontSize(11); col(c); doc.text(I.foot,cx,y,{align:'center'}); } doc.setFont(F,'normal'); doc.setFontSize(9); col(soft); doc.text(foot,cx,y+17,{align:'center'}); }
  var W=[255,255,255], dk=bksDark(C), on=dk?W:[30,30,30], onS=dk?C.map(function(v){ return Math.round(v+(255-v)*.72); }):[80,80,80];
  if(S.cover==='full'){
    fill(C); doc.rect(0,0,PW,PH,'F'); if(S.motif) bksMotif(doc,S.motif,0,PH*.62,PW,PH*.38,C,dk?.15:-.1); doc.setDrawColor.apply(doc,onS); doc.setLineWidth(.9); doc.rect(28,28,PW-56,PH-56,'S');
    logo(62,70); var y=PH/2-60; if(CV.img&&bksImg(doc,CV.img,cx-150,170,300,220)) y=450;
    block(y,on,onS,PW-140); low(on,onS,PH-78);
  } else if(S.cover==='panel'){
    var h=Math.round(PH*.54); if(!(CV.img&&bksImg(doc,CV.img,0,0,PW,h))){ fill(P.beige); doc.rect(0,0,PW,h,'F'); bksMotif(doc,S.motif||'cercles',0,0,PW,h,P.beige,-.16); }
    fill(C); doc.rect(0,h,PW,PH-h,'F'); fill(P.acc); doc.rect(0,h,PW,5,'F');
    if(!CV.img) logo(h/2-45,90); block(h+(I.tag?54:86),on,onS,PW-110); low(on,onS,PH-62);
  } else {
    if(S.band==='side'){ fill(P.beige); doc.rect(539,0,PW-539,PH,'F'); cx=(24+539)/2; }
    var x1=S.band==='side'?515:PW-24;
    doc.setDrawColor.apply(doc,C); doc.setLineWidth(2.2); doc.rect(24,24,x1-24,PH-48,'S'); doc.setDrawColor.apply(doc,P.acc); doc.setLineWidth(.8); doc.rect(32,32,x1-40,PH-64,'S');
    logo(64,70); var y2=PH/2-50; if(CV.img&&bksImg(doc,CV.img,cx-150,168,300,220)) y2=450;
    block(y2,C,P.acc,x1-120); low(C,[110,110,110],PH-76);
  }
}

// ══ ÉCRAN ══════════════════════════════════════════════════════════════
function bksWide(){ var e=document.getElementById('bk-wrap'); return !!e&&e.clientWidth>=980; }
function bksStep(k,keep){
  BKS.step=k; var rt=document.getElementById('bk-wrap'); if(rt) rt.setAttribute('data-step',k); document.querySelectorAll('#bka .bka-p').forEach(function(p){ p.hidden=p.getAttribute('data-s')!==k; });
  document.querySelectorAll('#bka .bka-st button').forEach(function(x){ var on=x.getAttribute('data-s')===k; x.classList.toggle('on',on); x.setAttribute('aria-selected',on?'true':'false'); x.tabIndex=on?0:-1; });
  var m=document.getElementById('bka-ed'); if(keep) return; for(;m;m=m.parentElement) m.scrollTop=0; if(BK.tab==='prev'&&!bksWide()) bkTab('items');
}
function bksGo(d){ var i=BKS_STEPS.findIndex(function(s){ return s[0]===BKS.step; })+d; if(BKS_STEPS[i]) bksStep(BKS_STEPS[i][0]); }
function bksBuild(){
  var body=document.getElementById('bkx-body'), b=bkGet(); if(!body||!b.id||document.getElementById('bka')) return;
  var sec=function(id){ var e=document.getElementById(id); return e&&e.closest('details'); }, L=document.getElementById('bk-l'), mid=document.getElementById('bk-mid');
  var root=document.createElement('div'); root.id='bka'; root.className='bka'; if(BKS.ui.sp) root.style.setProperty('--sp',BKS.ui.sp+'%');
  root.innerHTML='<section class="bka-ed" id="bka-ed"><div class="bka-st" role="tablist" aria-label="Étapes du livre">'+BKS_STEPS.map(function(s){ return '<button type="button" role="tab" data-s="'+s[0]+'" onclick="bksStep(\''+s[0]+'\')">'+ic(s[1])+'<span>'+s[2]+'</span></button>'; }).join('')+'</div>'+
    BKS_STEPS.map(function(s,i){ return '<div class="bka-p" role="tabpanel" aria-label="'+s[2]+'" data-s="'+s[0]+'"><div class="bka-c"></div><div class="bka-nx">'+(i?'<button type="button" class="btn btn-ghost btn-sm" onclick="bksGo(-1)">'+ic('chev-left')+' '+BKS_STEPS[i-1][2]+'</button>':'<span></span>')+(BKS_STEPS[i+1]?'<button type="button" class="btn btn-beige btn-sm" onclick="bksGo(1)">'+BKS_STEPS[i+1][2]+' '+ic('chev-right')+'</button>':'')+'</div></div>'; }).join('')+'</section>'+
    '<div class="bka-dv" id="bka-dv" role="separator" aria-orientation="vertical" aria-label="Largeur de l’aperçu" tabindex="0" title="Glisse pour agrandir ou réduire l’aperçu"></div>';
  var P={}; root.querySelectorAll('.bka-p').forEach(function(p){ P[p.getAttribute('data-s')]=p.firstChild; });
  function put(k,e){ if(e) P[k].appendChild(e); }
  function box(k,title,id,html){ var d=document.createElement('section'); d.className='re-card bka-card'; d.innerHTML='<div class="re-card-t">'+title+'</div><div id="'+id+'">'+html+'</div>'; P[k].appendChild(d); }
  var auto=document.getElementById('bk-auto'), info=document.getElementById('bk-sub');
  put('rec',mid.querySelector('.re-head')); put('rec',document.getElementById('bk-pane-items')); put('rec',document.getElementById('bk-pane-prev')); put('rec',sec('bk-chx')); put('rec',auto&&auto.closest('details'));
  box('cnt','Contenu du livre','bka-cnt',bksCntHTML(b)); put('cnt',sec('bk-fm')); put('cnt',sec('bk-txt')); put('cnt',sec('bk-plan')); put('cnt',sec('bk-idx'));
  box('sty','Style du livre','bka-sty',bksStyHTML(b));
  put('cov',info&&info.closest('details')); put('cov',sec('bk-cov')); bksCovMore(b);
  put('fin',document.getElementById('bk-side'));
  body.innerHTML=''; body.className='bka-body'; body.appendChild(root);
  root.appendChild(bksPane()); var dock=document.querySelector('#bk-wrap .re-dock'); if(dock) dock.classList.add('bka-dock');
  var t=document.getElementById('bk-t-items'); if(t) t.textContent='Modifier';
  bksPieces(); bksStep(BKS.step,true); bksDivider(); bksTabs();
  function bksCovMore(){ var c=document.getElementById('bk-cov'); }
}
function bksTabs(){ var r=document.getElementById('bka'); if(r) r.classList.toggle('pv',BK.tab==='prev'&&!BKS.off); ['items','prev'].forEach(function(k){ var x=document.getElementById('bk-t-'+k); if(x){ x.classList.toggle('on',BK.tab===k); x.setAttribute('aria-selected',BK.tab===k?'true':'false'); } }); }
// séparation entre l'édition et l'aperçu : souris, doigt ou flèches du clavier
function bksDivider(){
  var d=document.getElementById('bka-dv'), r=document.getElementById('bka'); if(!d) return;
  function set(v){ v=Math.max(34,Math.min(70,Math.round(v))); BKS.ui.sp=v; r.style.setProperty('--sp',v+'%'); d.setAttribute('aria-valuenow',v); }
  d.setAttribute('aria-valuemin',34); d.setAttribute('aria-valuemax',70); d.setAttribute('aria-valuenow',BKS.ui.sp||54);
  d.onpointerdown=function(e){ e.preventDefault(); try{ d.setPointerCapture(e.pointerId); }catch(x){} d.classList.add('on'); d.onpointermove=function(m){ var q=r.getBoundingClientRect(); set((m.clientX-q.left)/q.width*100); }; d.onpointerup=d.onpointercancel=function(){ d.onpointermove=null; d.classList.remove('on'); bksUi(); bksSize(); }; };
  d.onkeydown=function(e){ var k=e.key==='ArrowLeft'?-3:e.key==='ArrowRight'?3:0; if(k){ e.preventDefault(); set((BKS.ui.sp||54)+k); bksUi(); bksSize(); } };
  d.ondblclick=function(){ set(54); bksUi(); bksSize(); };
}
// ── étape Contenu ──
var BKS_SHOW=[['toc','Sommaire','Avec les numéros de page'],['pct','Pourcentages du boulanger','À côté des ingrédients, si la recette les affiche'],['proc','Procédé','Les étapes de fabrication'],['alg','Allergènes','Sous le tableau des ingrédients']];
function bksCntHTML(b){
  var ph=bksPhoto(b);
  return '<div class="bka-lb">Photo de la recette</div><div class="seg bka-seg" role="group" aria-label="Photo de la recette">'+[['n','Aucune'],['s','Petite'],['b','Grande']].map(function(x){ return '<button type="button" class="'+(ph===x[0]?'on':'')+'" aria-pressed="'+(ph===x[0])+'" onclick="bksSet(\'photo\',\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'+
    BKS_SHOW.map(function(x){ return '<label class="bka-ck"><input type="checkbox"'+(bksShow(b,x[0])?' checked':'')+' onchange="bksSet(\''+x[0]+'\',this.checked)"><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></label>'; }).join('');
}
function bksSet(k,v){
  var b=bkGet(); if(!b.id) return; b.show=Object.assign({},b.show||{}); if(v===true) delete b.show[k]; else b.show[k]=v;
  if(k==='toc'){ if(v&&b.layout) b.layoutKnown=(b.layoutKnown||['cover:','toc:']).filter(function(x){ return x!=='toc:'; }); }
  bkSave(b); var e=document.getElementById('bka-cnt'); if(e&&k==='photo') e.innerHTML=bksCntHTML(b);
}
// ── étape Style ──
function bksStyHTML(b){
  var cur=bksDef(b).k, pr=b.print||'c', c=function(a){ return 'rgb('+a.join(',')+')'; };
  return '<div class="bka-lb">Impression</div><div class="seg bka-seg" role="group" aria-label="Impression">'+BK_PRINTS.map(function(x){ return '<button type="button" class="'+(pr===x[0]?'on':'')+'" aria-pressed="'+(pr===x[0])+'" onclick="bksPrint(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'+
    '<div class="bka-hint">'+({c:'Toutes les couleurs du style.',l:'Fonds presque blancs : beaucoup moins d’encre.',n:'Couleurs et photos en gris.'})[pr]+'</div>'+
    bksGalHTML(cur);
}
function bksThumb(s){ var p=s.pal||bksStyle({style:s.k}).pal, c=function(a){ return 'rgb('+a.join(',')+')'; };
  return '<span class="bka-th b-'+s.band+' h-'+s.head+(s.tf==='times'?' tf':'')+(s.photo==='b'?' ph':'')+(s.info==='row'?' ir':'')+'" style="--k:'+c(p.ink)+';--b:'+c(p.beige)+';--a:'+c(p.acc||p.ink)+';--l:'+c(p.alt)+'" aria-hidden="true"><i class="t">Brioche</i><i class="p"></i><i class="r"></i><i class="h"></i><i></i><i></i><i></i></span>'; }
function bksRe(b){ bkSave(b); var e=document.getElementById('bka-sty'); if(e) e.innerHTML=bksStyHTML(b); e=document.getElementById('bka-cnt'); if(e) e.innerHTML=bksCntHTML(b); }
function bksPick(k){ var b=bkGet(); if(!b.id) return; if(k) b.style=k; else delete b.style; var m=bksMine().find(function(s){ return s.k===k; }); if(m) b.styleDef=m; else delete b.styleDef; bksRe(b); }
function bksPrint(k){ var b=bkGet(); if(!b.id) return; if(k!=='c') b.print=k; else delete b.print; bksRe(b); }
// ── étape Couverture : mention, équipe, année, logo sur chaque page ──
(function(){
  var _h=bkCovHTML; bkCovHTML=function(b){ var c=b.cover||{};
    function f(k,l,p){ return '<label class="bka-f"><span class="re-lb">'+l+'</span><input class="fi" id="bka-'+k+'" value="'+esc(c[k]||'')+'" placeholder="'+p+'" oninput="bksCovTxt(\''+k+'\',this.value)"></label>'; }
    return '<div class="bka-g">'+f('tag','Au-dessus du titre','Ex. Stage de Tours')+f('team','Équipe ou auteur','Ex. Promotion 2026')+f('year','Année','Ex. 2026')+'</div>'+_h.apply(this,arguments)+
      '<label class="bk-ck"><input type="checkbox"'+(c.foot?' checked':'')+(c.logo?'':' disabled')+' onchange="bkCovSet(\'foot\',this.checked)"> Logo en bas de chaque page'+(c.logo?'':' <small>(ajoute d’abord un logo)</small>')+'</label>'; };
})();
function bksCovTxt(k,v){ var b=bkGet(); if(!b.id) return; b.cover=b.cover||{}; if(v) b.cover[k]=v; else delete b.cover[k]; bkSave(b); }
// ── pièces à réaliser, sous chaque recette ──
function bksPcHTML(it){
  var L=(it.pcs||[]), id=it.id;
  if(!L.length) return '<button type="button" class="bka-pa" onclick="bksPcAdd(\''+id+'\')">'+ic('plus')+' Pièces à réaliser</button>';
  return '<span class="bka-pl">À réaliser</span>'+L.map(function(p,i){ return '<span class="bka-pp"><input type="text" inputmode="decimal" value="'+(p.n?String(p.n).replace('.',','):'')+'" placeholder="pièces" aria-label="Nombre de pièces" onchange="bksPc(\''+id+'\','+i+',\'n\',this.value)">×<input type="text" inputmode="decimal" value="'+(p.w?String(p.w).replace('.',','):'')+'" placeholder="poids" aria-label="Poids d’une pièce en grammes" onchange="bksPc(\''+id+'\','+i+',\'w\',this.value)">g<button type="button" class="bk-x" aria-label="Retirer ce format" onclick="bksPcDel(\''+id+'\','+i+')">'+ic('x')+'</button></span>'; }).join('')+
    '<button type="button" class="bka-pa" onclick="bksPcAdd(\''+id+'\')">'+ic('plus')+' Autre format</button>'+(bksPcsKg(it)>0?'<b class="bka-pk">= '+fQtyNice(bksPcsKg(it))+'</b>':'');
}
function bksPieces(){ var b=bkGet(); document.querySelectorAll('#bk-pane-items .bk-sel[data-id]').forEach(function(row){ var it=bkItem(b,row.getAttribute('data-id')); if(!it) return; var d=document.createElement('div'); d.className='bka-pc'; d.setAttribute('data-pc',it.id); d.innerHTML=bksPcHTML(it); row.insertAdjacentElement('afterend',d); }); }
function bksPcPut(id,fn){ var b=bkGet(), it=bkItem(b,id); if(!it) return; if(b.frozen){ toast('Édition figée : défige-la pour la modifier','err'); return; } it.pcs=(it.pcs||[]).slice(); fn(it.pcs); if(!it.pcs.length) delete it.pcs; bkSave(b); var e=document.querySelector('.bka-pc[data-pc="'+id+'"]'); if(e) e.innerHTML=bksPcHTML(it); return e; }
function bksPcAdd(id){ var r=recipes.find(function(x){ return x.id===id; }), w=0; try{ if(r&&r.pcs>0) w=Math.round(recWeight(id)/r.pcs*1000); }catch(e){} var e=bksPcPut(id,function(l){ l.push({n:0,w:l.length?0:w}); }); if(e){ var i=e.querySelectorAll('.bka-pp input'); if(i.length) i[i.length-2].focus(); } }
function bksPc(id,i,k,v){ var n=parseFloat(String(v).replace(/\s/g,'').replace(',','.')); bksPcPut(id,function(l){ l[i]=Object.assign({},l[i]); l[i][k]=n>0?n:0; }); }
function bksPcDel(id,i){ bksPcPut(id,function(l){ l.splice(i,1); }); }

// ══ APERÇU EN DIRECT ═══════════════════════════════════════════════════
function bksPane(){
  if(!BKS.node){
    var d=document.createElement('section'); d.className='bka-pv'; d.id='bka-pv'; d.setAttribute('aria-label','Aperçu du livre');
    d.innerHTML='<div class="bka-ph"><b>Aperçu</b><span id="bka-n" aria-live="polite"></span><label class="bka-z">'+ic('search')+'<input type="range" id="bka-z" min="50" max="200" step="10" aria-label="Zoom de l’aperçu" oninput="bksZoom(this.value)"><output id="bka-zo"></output></label></div><div class="bka-pg" id="bka-pg" tabindex="0"></div>';
    BKS.node=d; BKS.book=null;
  }
  var z=BKS.ui.z||100; BKS.node.querySelector('#bka-z').value=z; BKS.node.querySelector('#bka-zo').textContent=z+' %'; return BKS.node;
}
function bksZoom(v){ BKS.ui.z=+v; bksUi(); document.getElementById('bka-zo').textContent=v+' %'; clearTimeout(BKS.zt); bksSize(true); BKS.zt=setTimeout(bksSize,180); }
function bksVisible(){ return !BKS.off&&CUR==='livre'&&!!BK.cur&&!!document.getElementById('bka-pg')&&(bksWide()||BK.tab==='prev'); }
function bksLive(now){ clearTimeout(BKS.t); BKS.t=setTimeout(bksDraw,now?0:Math.max(350,Math.min(2500,(BKS.ms||0)*1.5))); }
function bksMsg(t){ var p=document.getElementById('bka-pg'), n=document.getElementById('bka-n'); if(n) n.textContent=''; if(p) p.innerHTML='<div class="bka-em">'+t+'</div>'; BKS.pages=0; }
function bksDraw(){
  if(!bksVisible()) return; var b=bkGet(), sq=++BKS.seq, id=b.id, t0;
  if(!b.items.length){ BKS.book=id; bksMsg(ic('book')+'<b>Ton livre apparaîtra ici</b><span>Ajoute une première recette.</span>'); return; }
  if(BKS.book!==id){ BKS.book=id; bksMsg('<span>Préparation des pages…</span>'); }
  var js=window.jspdf?Promise.resolve():loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  js.then(poLibs).then(function(){ return bkExtImages(b); }).then(function(ext){
    if(sq!==BKS.seq) return; t0=performance.now();
    window.BK_HITS=[]; try{ var rr=bkWith(b,function(){ return bkPdf(b,bkExpand(b,bkSorted(b)),{ret:true,final:true,ext:ext}); }); BKS.nh=window.BK_HITS; return rr; } finally { BK_AUTO={}; window.BK_HITS=null; }
  }).then(function(r){ if(!r||sq!==BKS.seq) return; BKS.ms=performance.now()-t0; return pdfjsLib.getDocument({data:r.bytes,disableAutoFetch:true,disableStream:true}).promise.then(function(doc){
      if(sq!==BKS.seq||!document.getElementById('bka-pg')){ doc.destroy(); return; }
      return doc.getPage(1).then(function(p1){ var old=BKS.doc; BKS.doc=doc; BKS.lay=r.layout; BKS.ranges=r.ranges; BKS.fm=bkFm(b); BKS.hits=BKS.fm==='duo'||r.ranges.some(function(x){ return x.rot; })?[]:BKS.nh; bksPages(doc,p1.getViewport({scale:1})); if(old) setTimeout(function(){ try{ old.destroy(); }catch(e){} },1500); }); });
  }).catch(function(e){ if(sq!==BKS.seq) return; if(window.console) console.warn('Aperçu du livre :',e); bksMsg('<b>Aperçu indisponible</b><span>Il a besoin d’internet la première fois. Ton livre est bien enregistré.</span><button type="button" class="btn btn-ghost btn-sm" onclick="bksLive(true)">Réessayer</button>'); });
}
function bksEntry(p){ if(BKS.fm==='duo'||!BKS.ranges) return null; var g=BKS.ranges.find(function(x){ return p>=x.from&&p<=x.to; }); return g&&BKS.lay[g.e]; }
function bksPages(doc,v1){
  var box=document.getElementById('bka-pg'), n=doc.numPages; document.getElementById('bka-n').textContent=n+' page'+(n>1?'s':'');
  var L=[].slice.call(box.querySelectorAll('.bka-1')); if(!L.length) box.innerHTML='';
  for(var i=L.length;i<n;i++){ var d=document.createElement('div'); d.className='bka-1'; d.innerHTML='<div class="bka-tl"></div><div class="bka-sh"><canvas></canvas><button type="button" class="bka-go" onclick="bksOpen('+(i+1)+')"></button><div class="bka-hs"></div></div><small>'+(i+1)+'</small>'; box.appendChild(d); }
  L=[].slice.call(box.querySelectorAll('.bka-1')); L.slice(n).forEach(function(x){ x.remove(); });
  L.slice(0,n).forEach(function(x,k){ x._d=0; x._ar=x._ar||v1.height/v1.width; var e=bksEntry(k+1), nm=e?(typeof boLabel==='function'?boLabel(e):''):'', a='Page '+(k+1)+(nm?' : '+nm:''); var bt=x.querySelector('.bka-go'); bt.title=a; bt.setAttribute('aria-label',a); bksTools(x,k+1,e); });
  BKS.pages=n; bksSize();
}
function bksSize(quick){
  var box=document.getElementById('bka-pg'); if(!box||!BKS.pages) return; var w=Math.round(Math.min(760,box.clientWidth-36)*(BKS.ui.z||100)/100); if(w<40) return;
  if(BKS.w!==w){ BKS.w=w; box.querySelectorAll('.bka-1').forEach(function(x){ x._d=0; }); }
  box.style.setProperty('--w',w+'px'); box.querySelectorAll('.bka-1').forEach(function(x){ x.style.setProperty('--h',Math.round(w*x._ar)+'px'); });
  if(quick) return; if(BKS.io) BKS.io.disconnect();
  BKS.io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) bksPaint(e.target); }); },{root:bksWide()?box:null,rootMargin:'500px 0px'});
  box.querySelectorAll('.bka-1').forEach(function(x){ BKS.io.observe(x); });
}
function bksPaint(x){
  if(x._d||!BKS.doc) return; x._d=1; var doc=BKS.doc, w=BKS.w, p=[].indexOf.call(x.parentNode.children,x)+1;
  doc.getPage(p).then(function(pg){ var v=pg.getViewport({scale:1}), dpr=Math.min(2,window.devicePixelRatio||1), s=w/v.width*dpr, vp=pg.getViewport({scale:s}), c=document.createElement('canvas'); c.width=Math.ceil(vp.width); c.height=Math.ceil(vp.height);
    var ar=v.height/v.width; if(Math.abs(ar-x._ar)>.01){ x._ar=ar; x.style.setProperty('--h',Math.round(w*ar)+'px'); }
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){ if(doc!==BKS.doc||w!==BKS.w) return; var o=x.querySelector('canvas'); if(o) o.replaceWith(c); x.classList.add('ok'); });
  }).catch(function(e){ x._d=0; });
}
// toucher une page : aller là où elle se modifie
function bksOpen(p){
  var e=bksEntry(p); if(!e) return;
  if(e.k==='rec'){ var b=bkGet(); if(bkHas(b,e.id)) bkEdit(e.id); else toast('Sous-recette ajoutée automatiquement : elle suit ta recette du carnet','info'); return; }
  var s={cover:'cov',toc:'cnt',plan:'cnt',index:'cnt',chap:'rec'}[e.k]; if(e.k==='text'){ bk2TxtEdit(e.id); return; }
  if(e.k==='blank'||e.k==='ext'){ bkOrgOpen(); return; } if(s) bksStep(s);
}

// ══ RACCORDEMENT ═══════════════════════════════════════════════════════
(function(){
  var _r=renderLivre; renderLivre=function(){
    var ed=document.getElementById('bka-ed'), pg=document.getElementById('bka-pg'), a=ed?ed.scrollTop:0, c=pg?pg.scrollTop:0, y=(document.getElementById('scroll')||{}).scrollTop, same=BKS.last===BK.cur; BKS.last=BK.cur; if(!same) BKS.step='rec';
    var r=_r.apply(this,arguments);
    try{ bksBuild(); if(same){ ed=document.getElementById('bka-ed'); if(ed) ed.scrollTop=a; pg=document.getElementById('bka-pg'); if(pg) pg.scrollTop=c; var s=document.getElementById('scroll'); if(s&&y) s.scrollTop=y; } bksLive(!same); }catch(e){ if(window.console) console.error(e); }
    return r;
  };
  var _p=bkPrev; bkPrev=function(){ if(BKS.off) return _p.apply(this,arguments); bksLive(true); };
  var _t=bkTab; bkTab=function(t){ if(BKS.off){ BKS.step='rec'; var r=_t.apply(this,arguments); bksStep('rec',true); bksTabs(); return r; } BK.tab=t; bksTabs(); if(t==='prev'){ bksSize(); bksLive(true); } };
  var _s=bkSave; bkSave=function(b){ var r=_s.apply(this,arguments); if(b&&b.id===BK.cur) bksLive(); return r; };
  var T; window.addEventListener('resize',function(){ clearTimeout(T); T=setTimeout(function(){ if(!bksVisible()) return; if(BKS.pages) bksSize(); else bksLive(true); },200); });
  // liste des livres : petite couverture aux couleurs du livre
  var _c=bkCard; bkCard=function(b){ var h=_c.apply(this,arguments); try{ var s=bksStyle(b), cv=bkCov(b), k=bkHex(cv.color)||s.pal.ink, full=s.cover==='full'||s.cover==='panel', bg=full?k:[255,255,255], fg=full?(bksDark(k)?[255,255,255]:[30,30,30]):k;
    h=h.replace(/<div class="bc-ico">[\s\S]*?<\/div>/,'<div class="bka-mini'+(s.tf==='times'?' tf':'')+'" aria-hidden="true" style="background:'+(cv.img?'linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.55)),url('+cv.img+') center/cover':'rgb('+bg.join(',')+')')+';color:'+(cv.img?'#fff':'rgb('+fg.join(',')+')')+';border-color:rgb('+k.join(',')+')">'+esc((b.title||'Livre').slice(0,28))+'</div>'); }catch(e){} return h; };
})();
