// ══ IMPORT : LISTE DES RECETTES TROUVÉES, TOUT ENREGISTRER, TEXTE COLLÉ, WORD ══

// ── texte collé → recettes ──
var LT={
  U:'kgs?|kilos?|grs?|g|grammes?|mg|l|litres?|ml|cl|dl|pi[èe]ces?|pcs?|bottes?|feuilles?|gousses?|sachets?|tranches?|unit[ée]s?', N:'\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?',
  SUB:/^(poolish|biga|sponge|levains?|rafra[îi]chi|autolyse|empois|tangzhong|d[ée]trempe|p[âa]te|p[âa]ton|garnitures?|cr[èe]me|appareil|sirop|gla[çc]age|finition|dorure|streusel|insert|sauce|b[ée]chamel|ganache|nappage|croustillant|mousse|compot[ée]e|pr[ée]paration|pour (la|le|les|l['’])|p[ée]trissage|montage|beurrage|tourage)/i,
  VERB:/^(\S+(er|ir)|mettre|cuire|[ée]tendre|fondre|battre|descendre|prendre|r[ée]duire|faire|laisser|puis|ensuite|enfin)\b/i,
  NOT:/^(poids|temp[ée]rature|t°|temps|dur[ée]e|cuisson|pesage|division|portion|rendement|pour|repos|pointage|appr[êe]t|d[ée]tente|four|total des pi)\b/i,
  STEP:/^(proc[ée]d[ée]s?|pr[ée]parations?|m[ée]thode|[ée]tapes?|r[ée]alisation|progression|d[ée]roul[ée]|mode op[ée]ratoire|recette|instructions?)\s*:?$/i
};
LT.A=new RegExp('^(.*?[A-Za-zÀ-ÿœŒ].*?)\\s*(?:[:=\\t|;…]|\\.{2,}|\\s[-–]\\s|\\s)\\s*('+LT.N+')\\s*('+LT.U+')?\\.?\\s*(?:\\(.*\\)|[\\t|;]?\\s*\\d+(?:[.,]\\d+)?\\s*%)?$','i');
LT.B=new RegExp('^('+LT.N+')\\s*('+LT.U+')\\b\\.?\\s*[\\t|:;]?\\s*(?:de\\s+la\\s+|de\\s+l[\'’]\\s*|de\\s+|du\\s+|des\\s+|d[\'’]\\s*)?(.*[A-Za-zÀ-ÿ]{2}.*)$','i');
LT.C=new RegExp('^('+LT.N+')\\s+((?:œufs?|oeufs?|jaunes?|blancs?|gousses?|feuilles?|citrons?|oranges?|pommes?|oignons?|gros|petits?|pinc[ée]es?)\\b.*)$','i');
LT.Q=/^(.*?[A-Za-zÀ-ÿ].*?)\s*[:\t|]?\s+(q\.?\s?s\.?|quantit[ée] suffisante|une pinc[ée]e)$/i;
function ltIng(s){
  s=s.replace(/\u00a0/g,' ').trim(); if(!s||s.length>110) return null;
  var m, num=function(x){ return parseFloat(x.replace(/[ \u202f](?=\d{3})/g,'').replace(',','.')); }, mk=function(n,q,u){
    n=n.replace(/[\s:=|;.…\t–-]+$/,'').replace(/^[\s|]+/,'').trim(); if(!n||n.split(/\s+/).length>9) return null; return {n:n,q:q,u:u}; };
  if((m=LT.Q.exec(s))&&!LT.VERB.test(s)) return mk(m[1],0,'g');
  if((m=LT.B.exec(s))) return m[3].split(/\s+/).length<=9?mk(m[3],num(m[1]),lpUnit(m[2])):null;
  if((m=LT.C.exec(s))) return mk(m[2],num(m[1]),'pièce');
  if(LT.NOT.test(s)||(LT.VERB.test(s)&&!/[\t|]/.test(s))) return null;
  if((m=LT.A.exec(s))&&!/[.!?]\s/.test(m[1])){ if(!m[3]&&!/[\t|:=;]\s*[\d]/.test(s)&&num(m[2])>20&&/\b(t|n°|type)\s?$/i.test(m[1])) return null; if(!m[3]&&/\bT$/.test(m[1])) return null; return mk(m[1],num(m[2]),m[3]?lpUnit(m[3]):''); }
  return null;
}
function lpTextDocs(text){
  var L=String(text||'').replace(/\r/g,'').split('\n').map(function(s){ return s.replace(/^\s*(?:[-•*·▪◦–●]|\d{1,2}[.)](?=\s))\s*/,'').replace(/[*_#]{2,}|^#+\s*/g,'').trimEnd(); });
  var I=L.map(ltIng), docs=[], d=null, part=null, blank=true, proc=false, wait=null;
  function doc(n){ d={page:1,name:n,lp:true,count:0,check:null,parsed:{recipeName:n,main:[],subRecipes:[],process:[],pcs:0}}; d.tot=[]; docs.push(d); part=null; proc=false; }
  function nextIng(i){ for(var k=i+1,n=0;k<L.length&&n<4;k++){ if(!L[k].trim()) continue; if(I[k]&&!/^total\b/i.test(I[k].n)) return true; if(!/^(ingr[ée]dients?|quantit|poids|pour \d)/i.test(L[k].trim())&&L[k].trim().split(/\s+/).length>8) return false; n++; if(n>=3) return false; } return false; }
  L.forEach(function(raw,i){
    var s=raw.trim(), m; if(!s){ blank=true; return; }
    if((m=/^(?:pour|rendement\s*:?|quantit[ée]\s*:)\s*(\d+)\s*(?:pi[èe]ces?|pains?|personnes?|portions?|sandwichs?)\s*:?$/i.exec(s))){ if(!d) wait=+m[1]; else d.parsed.pcs=+m[1]; blank=false; return; }
    if(/^(ingr[ée]dients?|quantit[ée]s?|poids|mati[èe]res? premi[èe]res?)(\s*[\t|:]?\s*(quantit[ée]s?|poids|grammages?))?\s*:?$/i.test(s)){ blank=false; return; }
    var g=I[i];
    if(g){
      if(!d) doc(''); if(wait){ d.parsed.pcs=wait; wait=null; }
      if(/^(sous[- ]?)?total\b/i.test(g.n)){ d.tot.push({p:part,q:g.q,u:g.u}); return; }
      var it={detectedName:lpClean(g.n).name,quantity:g.q,unit:g.u||'',unitDetected:!!g.u,confidence:g.u||g.q===0?95:75}; (part?part.items:d.parsed.main).push(it); d.count++; blank=false; return;
    }
    var words=s.split(/\s+/).length, head=words<=10&&!/[.;,!]$/.test(s)&&!LT.STEP.test(s)&&!LT.NOT.test(s)&&nextIng(i);
    if(LT.STEP.test(s)){ if(d&&(!LT.SUB.test(s)||!nextIng(i))){ proc=true; blank=false; return; } }
    if(head){
      var nm=s.replace(/\s*:$/,'').trim(), sub=LT.SUB.test(nm), empty=d&&!d.count;
      if(!d) doc(nm);
      else if(empty&&!part&&!sub&&!d.parsed.process.length){ if(!d.name){ d.name=d.parsed.recipeName=nm; } else doc(nm); }
      else if(sub||!(blank||proc||d.parsed.process.length)){ if(/^(p[ée]trissage|p[âa]te finale|montage)/i.test(nm)) part=null; else { part={name:nm,items:[]}; d.parsed.subRecipes.push(part); } }
      else doc(nm);
      blank=false; return;
    }
    // titre seul, tout en haut, avant une phrase de présentation
    if(!d){ doc(words<=10&&!/[.;]$/.test(s)?s.replace(/\s*:$/,''):''); if(d.name){ blank=false; return; } }
    proc=true; d.parsed.process.push({type:'process_step',text:s,confidence:.9,section:part?part.name:''}); blank=false;
  });
  docs=docs.filter(function(x){ return x.count>0; });
  docs.forEach(function(x){
    x.parsed.subRecipes=x.parsed.subRecipes.filter(function(p){ return p.items.length; });
    var P=[{items:x.parsed.main,p:null}].concat(x.parsed.subRecipes.map(function(p){ return {items:p.items,p:p}; }));
    P.forEach(function(o){ var a=o.items, u=a.filter(function(i){ return i.unit&&i.quantity; }).length, fr=a.filter(function(i){ return !i.unit; }), kg=!u&&fr.length&&fr.every(function(i){ return i.quantity<=10; })&&fr.some(function(i){ return i.quantity%1; });
      fr.forEach(function(i){ i.unit=u&&i.quantity<=60?'pièce':kg?'kg':'g'; }); });
    x.tot.forEach(function(t){ var o=P.find(function(y){ return y.p===t.p; }); if(!o) return; var sum=o.items.reduce(function(a,i){ return a+lpG(i.quantity,i.unit); },0), tg=lpG(t.q,t.u||'g'); if(tg>0&&(!x.check||x.check.ok)) x.check={ok:Math.abs(sum-tg)<=Math.max(2,tg*.006),sum:Math.round(sum*10)/10,total:tg}; });
    // rien dans la liste principale : la première partie est la recette
    if(!x.parsed.main.length&&x.parsed.subRecipes.length===1){ var s=x.parsed.subRecipes.shift(); x.parsed.main=s.items; if(!x.name) x.name=x.parsed.recipeName=s.name; x.parsed.process.forEach(function(p){ p.section=''; }); }
  });
  return docs;
}
function impTextRes(text,name){ return {text:text,pageTexts:[text],rawText:text,blocks:[],confs:[],pages:1,thumb:null,native:true,lpText:text,fileName:name}; }
function impPasteOpen(){
  var ov=document.getElementById('m-paste');
  if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-paste';
    ov.innerHTML='<div class="modal"><div class="m-grip"></div><div class="m-hdr"><h3>Coller un texte</h3><button type="button" class="m-x" onclick="closeMod(\'m-paste\')" aria-label="Fermer">'+ic('x')+'</button></div>'+
      '<div class="m-body"><div class="lot-h">Colle une ou plusieurs recettes copiées d’un message, d’un site ou d’une note : le nom, puis un ingrédient par ligne.</div>'+
      '<textarea class="fi" id="paste-t" rows="11" placeholder="Brioche&#10;Farine T45 1 kg&#10;500 g d’œufs&#10;Sel 20 g&#10;&#10;Pétrir 12 minutes."></textarea></div>'+
      '<div class="m-foot"><button type="button" class="btn btn-ghost" onclick="closeMod(\'m-paste\')">Annuler</button><button type="button" class="btn btn-gold btn-full" onclick="RIMP.pasteGo()">Analyser</button></div></div>';
    document.body.appendChild(ov); }
  document.getElementById('paste-t').value=''; openMod('m-paste'); setTimeout(function(){ var t=document.getElementById('paste-t'); if(t) t.focus(); },80);
}
function impPasteGo(){
  var t=document.getElementById('paste-t').value; if(t.trim().length<8){ toast('Colle d’abord le texte de la recette','err'); return; }
  closeMod('m-paste'); runImport([{name:'Texte collé',lpRes:impTextRes(t,'Texte collé')}]);
}

// ── Word (.docx) → mots placés comme sur une page, lus par le même moteur que le PDF ──
function isWordDoc(f){ return /\.(docx|docm|doc|dotx)$/i.test(f.name||'')||/wordprocessingml|msword/i.test(f.type||''); }
function readWord(file){
  step('lecture du document Word'); logLine('  '+esc(file.name)+' : document Word');
  return file.arrayBuffer().then(function(buf){
    var h=new Uint8Array(buf,0,2); if(h[0]!==0x50||h[1]!==0x4B) throw new Error('Ancien format Word (.doc) : ouvre-le dans Word et enregistre-le en .docx ou en PDF, puis réimporte-le.');
    var z=__impT.zipReader(buf); return Promise.all([z.get('word/document.xml'),z.get('word/styles.xml')]);
  }).then(function(r){
    if(!r[0]) throw new Error('Document Word illisible');
    var pages=wdWords(r[0],r[1]), pt=pages.map(function(w){ return w.length?__impT.pageLinesFromWords(w).join('\n'):''; });
    return {text:pt.join('\n'),pageTexts:pt,rawText:pt.join('\n'),blocks:[],confs:[],pages:pages.length,thumb:null,native:true,pageWords:pages,fileName:file.name};
  });
}
function wdWords(xml,sty){
  var P=new DOMParser(), doc=P.parseFromString(xml,'application/xml'), ST={}, def=11;
  function kid(e,n){ for(var c=e&&e.firstElementChild;c;c=c.nextElementSibling) if(c.localName===n) return c; return null; }
  function kids(e,n){ var o=[]; for(var c=e&&e.firstElementChild;c;c=c.nextElementSibling) if(c.localName===n) o.push(c); return o; }
  function val(e){ return e?(e.getAttribute('w:val')||''):''; }
  function sz(rp){ var s=kid(rp,'sz'); return s?parseFloat(val(s))/2:0; }
  if(sty){ var sd=P.parseFromString(sty,'application/xml'), dd=sd.getElementsByTagName('w:docDefaults')[0]; if(dd){ var q=dd.getElementsByTagName('w:sz')[0]; if(q) def=parseFloat(val(q))/2||11; }
    [].forEach.call(sd.getElementsByTagName('w:style'),function(s){ ST[s.getAttribute('w:styleId')]={z:sz(kid(s,'rPr')),b:val(kid(s,'basedOn')),n:val(kid(s,'name')),d:s.getAttribute('w:default')==='1'&&s.getAttribute('w:type')==='paragraph'}; }); }
  Object.keys(ST).forEach(function(k){ if(ST[k].d&&ST[k].z) def=ST[k].z; });
  function styZ(id){ for(var n=0;id&&ST[id]&&n<12;n++){ if(ST[id].z) return ST[id].z; if(/^(title|titre)$/i.test(ST[id].n)) return def*2; if(/^heading 1$/i.test(ST[id].n)) return def*1.6; if(/^heading [23]$/i.test(ST[id].n)) return def*1.3; id=ST[id].b; } return 0; }
  // le type d'une section dit comment ELLE commence : la coupure se lit sur la suivante
  var SEC=[].slice.call(doc.getElementsByTagName('w:sectPr'));
  // paragraphe → morceaux {t,z} et sauts de ligne
  function par(p){
    var pp=kid(p,'pPr'), base=styZ(val(kid(pp,'pStyle')))||def, lines=[[]], brk=!!kid(pp,'pageBreakBefore'), extra=[], sec=kid(pp,'sectPr'), cont=sec&&SEC[SEC.indexOf(sec)+1]&&val(kid(SEC[SEC.indexOf(sec)+1],'type'))==='continuous', some=false, late=false;
    (function walk(e){ for(var c=e.firstElementChild;c;c=c.nextElementSibling){ var n=c.localName;
      if(n==='pPr'||n==='Fallback'||n==='del'||n==='instrText') continue;
      if(n==='txbxContent'){ extra.push(c); continue; }
      if(n==='r'){ var z=sz(kid(c,'rPr'))||styZ(val(kid(kid(c,'rPr'),'rStyle')))||base;
        for(var t=c.firstElementChild;t;t=t.nextElementSibling){ var k=t.localName;
          if(k==='t') lines[lines.length-1].push({t:t.textContent,z:z}); else if(k==='tab') lines[lines.length-1].push({t:'\t',z:z}); else if(k==='noBreakHyphen') lines[lines.length-1].push({t:'-',z:z});
          else if(k==='br'||k==='cr'){ if(t.getAttribute('w:type')==='page'){ if(lines.some(function(l){ return l.some(function(x){ return x.t.trim(); }); })) late=true; else brk=true; } else lines.push([]); } else if(k!=='rPr') walk({firstElementChild:t}); }
      } else walk(c); } })(p);
    return {lines:lines,brk:brk,extra:extra,end:late||(!!sec&&!cont)};
  }
  function blocks(e){ var o=[]; for(var c=e.firstElementChild;c;c=c.nextElementSibling){ var n=c.localName; if(n==='p'){ var p=par(c); o.push(p); p.extra.forEach(function(x){ o=o.concat(blocks(x)); }); } else if(n==='tbl') o.push({tbl:tbl(c)}); else if(n==='sdt') o=o.concat(blocks(kid(c,'sdtContent')||c)); else if(n==='ins'||n==='customXml') o=o.concat(blocks(c)); } return o; }
  function tbl(t){ return kids(t,'tr').map(function(r){ var c=0; return kids(r,'tc').concat(kids(r,'sdt').map(function(s){ return kid(kid(s,'sdtContent'),'tc'); }).filter(Boolean)).map(function(tc){ var pr=kid(tc,'tcPr'), s=parseInt(val(kid(pr,'gridSpan')),10)||1, o={c:c,s:s,b:blocks(tc)}; c+=s; return o; }); }); }
  function lineW(l){ return l.reduce(function(a,s){ return a+(s.t==='\t'?s.z*3:s.t.length*s.z*.5); },0); }
  function colsOf(T){ var W=[]; T.forEach(function(r){ r.forEach(function(c){ if(c.s===1) W[c.c]=Math.max(W[c.c]||0,wOf(c.b)); }); }); for(var i=0;i<W.length;i++) W[i]=W[i]||0; T.forEach(function(r){ r.forEach(function(c){ if(c.s>1){ var h=0; for(var k=c.c;k<c.c+c.s;k++) h+=(W[k]||0)+30; if(wOf(c.b)>h&&r.length>1) W[c.c+c.s-1]=(W[c.c+c.s-1]||0)+wOf(c.b)-h; } }); }); return W; }
  function wOf(bs){ return bs.reduce(function(m,b){ return Math.max(m,b.tbl?colsOf(b.tbl).reduce(function(a,x){ return a+(x||0)+30; },0):b.lines.reduce(function(a,l){ return Math.max(a,lineW(l)); },0)); },0); }
  var pages=[[]], Y=0;
  function put(bs,x,y,top){
    bs.forEach(function(b){
      if(top) y=Y;
      if(b.tbl){ var W=colsOf(b.tbl), X=[], a=x; for(var i=0;i<W.length+8;i++){ X[i]=a; a+=(W[i]||0)+30; }
        b.tbl.forEach(function(r){ var m=y; r.forEach(function(c){ m=Math.max(m,put(c.b,X[c.c],y,false)); }); y=m+2; }); y+=8; if(top) Y=y; return; }
      if(top&&b.brk&&pages[pages.length-1].length){ pages.push([]); y=0; }
      b.lines.forEach(function(l){ var z=l.reduce(function(m,s){ return s.t.trim()?Math.max(m,s.z):m; },0); if(!z){ y+=6; return; } y+=z*1.45; var cx=x, first=true, glue=null;
        l.forEach(function(s){ if(s.t==='\t'){ cx+=s.z*3; glue=null; return; }
          s.t.split(/(\s+)/).forEach(function(w){ if(!w) return; var ww=w.length*s.z*.5; if(/^\s+$/.test(w)){ cx+=Math.min(ww,s.z*.5); if(w.length>3) cx+=s.z*2; glue=null; return; }
            if(glue&&Math.abs(glue.y1-y)<.1){ glue.text+=w; glue.x1=cx+ww; } else { glue={text:w,x0:cx,x1:cx+ww,y0:y-s.z,y1:y,br:first?1:0}; pages[pages.length-1].push(glue); first=false; } cx+=ww; }); }); });
      if(top){ Y=y+3; if(b.end){ pages.push([]); Y=0; } } else y+=1;
    }); return y;
  }
  put(blocks(kid(doc.documentElement,'body')),40,0,true);
  return pages;
}

// ── « 2 citrons », « 1 gousse de vanille » : une pièce ne pèse pas 1 kg ──
var PIECE_W=[[/gousses? d.ail|^ail/,5],[/gousse|vanille/,3],[/feuilles? de g[ée]latine|g[ée]latine/,2],[/zeste.*(citron|orange)/,4],[/jaunes? d/,18],[/blancs? d/,32],[/(œ|oe)uf/,50],[/citrons? vert|^limes?/,70],[/citron/,110],[/orange|pamplemousse/,180],[/pomme|poire/,170],[/banane/,120],[/oignon/,100],[/[ée]chalot/,25],[/avocat/,160],[/botte/,80]];
function impPiece(l){
  if(!isCountable(l.unit)||l.useRecipeId) return; var n=String(l.originalName||l.name).toLowerCase(), m=PIECE_W.find(function(x){ return x[0].test(n); }), ing=l.matchId&&ingredients.find(function(i){ return i.id===l.matchId; });
  if(!ing){ if((l.newUnit||'kg')==='kg'){ l.newUnit='pièce'; l.newUnitWeight=m?m[1]/1000:0; } return; }
  if(isCountable(ing.unit)) return;
  // l'ingrédient du catalogue s'achète au poids : on convertit avec un poids moyen
  if(m){ l.qty=Math.round(l.qty*m[1]*10)/10; l.unit='g'; l.confidence=Math.min(l.confidence||80,80); } else l.confidence=Math.min(l.confidence||50,50);
}

// ── recettes du document qui s'utilisent entre elles ──
function impQueueLinks(q){
  q.forEach(function(d,i){ d.qid='q'+i+'_'+uid(); });
  q.forEach(function(d){ d.lines.forEach(function(l){ if(typeof l.link==='number'){ var t=q[l.link]; l.link=t&&t!==d?t.qid:null; } }); });
  var out=[], st={};
  (function(){ function go(d){ if(st[d.qid]) return; st[d.qid]=1; d.lines.forEach(function(l){ var t=l.link&&q.find(function(x){ return x.qid===l.link; }); if(t) go(t); }); out.push(d); } q.forEach(go); })();
  return out;
}
function impDup(d){ var k=rslug(impPretty(d.name)); return k?recipes.find(function(r){ return !r._imp&&!r.trashed&&rslug(r.name)===k; }):null; }
function impLinkTarget(l){ return l.link&&draftQueue?draftQueue.find(function(x){ return x.qid===l.link; }):null; }
function impLinkRec(l){
  var t=impLinkTarget(l); if(!t) return null;
  var r=(t.savedId&&recipes.find(function(x){ return x.id===t.savedId; }))||impDup(t);
  return r&&!r._imp&&recWeight(r.id)>0?r:null;
}
function impMissing(d){ var o=[]; d.lines.forEach(function(l){ var t=l.sel&&!l.useRecipeId&&impLinkTarget(l); if(t&&!impLinkRec(l)&&o.indexOf(t)<0) o.push(t); }); return o; }
(function(){
  var _i=impItem;
  impItem=function(l){
    if(!l.useRecipeId&&l.link){ var r=impLinkRec(l), kg=r?toKg(l.qty,l.unit,{unit:l.unit}):0;
      if(r&&kg>0){ l.ingQty=l.qty; l.ingUnit=l.unit; l.useRecipeId=r.id; l.qty=Math.round(kg/recWeight(r.id)*1e6)/1e6; } }
    return _i(l);
  };
})();
function impCheckTxt(c,sh){ if(!c) return ''; var f=function(g){ return fQtyNice(g/1000); }; return c.ok?(sh?'Total vérifié':'La somme des ingrédients tombe juste avec le total du document ('+f(c.total)+').'):(sh?'Total : '+f(c.sum)+' au lieu de '+f(c.total):'Le document annonce '+f(c.total)+', la somme des ingrédients lus fait '+f(c.sum)+(c.twice?'. Relu deux fois : l’écart vient sans doute du document.':' : vérifie les quantités.')); }

// ── la liste ──
var LOT={on:null,cat:'',busy:false};
function lotIs(){ return !!(draftQueue&&draftQueue.length>1&&draftQueue[0].lot); }
function lotSel(d){ if(d.pick===undefined) d.pick=!d.queueDone&&!impDup(d)&&d.lines.some(function(l){ return l.sel; }); return !d.queueDone&&d.pick; }
function impLot(){
  if(IMPQ.active) impLeave();
  goPage('rec-valid');
  ['ri-loading','ri-result','ri-fail'].forEach(function(id){ var e=document.getElementById(id); if(e) e.style.display='none'; });
  var pg=document.getElementById('p-rec-valid'), box=document.getElementById('ri-lot'); if(!box){ box=document.createElement('div'); box.id='ri-lot'; pg.appendChild(box); }
  var st=pg.querySelector('.ri-step'); if(st) st.style.display='none'; box.style.display='block'; document.getElementById('tb-title').textContent='Recettes trouvées';
  lotDraw(); persistDraft();
}
function lotHide(){ var b=document.getElementById('ri-lot'); if(b) b.style.display='none'; }
function lotDraw(){
  var box=document.getElementById('ri-lot'); if(!box||!draftQueue) return;
  var q=draftQueue, sel=q.filter(lotSel), left=q.filter(function(d){ return !d.queueDone; }), ok=q.filter(function(d){ return d.check&&d.check.ok; }).length, nw={};
  sel.forEach(function(d){ d.lines.forEach(function(l){ if(l.sel&&!l.matchId&&!l.useRecipeId&&!l.link&&!d.subs.some(function(s){ return rslug(s.name)===rslug(l.name); })) nw[rslug(l.name)]=1; }); });
  var n=Object.keys(nw).length, cats=loadCats('rec'), all=left.length&&left.every(function(d){ return lotSel(d); });
  box.innerHTML='<div class="cw lot-top"><b>'+q.length+' recettes trouvées</b><span>'+esc(q[0].src.fileName||'')+(q[0].ai?' · lu par l’IA':'')+(ok?' · '+ok+' total'+(ok>1?'s vérifiés':' vérifié'):'')+'</span>'+
      '<div class="lot-bar"><label class="lot-all"><input type="checkbox" '+(all?'checked ':'')+'onchange="RIMP.lotAll(this.checked)"> Tout cocher</label>'+
      '<label class="lot-cat">Catégorie <select class="fi sm" onchange="RIMP.lotCat(this.value)"><option value="">Automatique</option>'+cats.map(function(c){ return '<option'+(LOT.cat===c?' selected':'')+'>'+esc(c)+'</option>'; }).join('')+'</select></label></div>'+aiLotBar(q)+'</div>'+
    '<div class="lot-l">'+q.map(function(d,i){
      var li=d.lines.filter(function(l){ return l.sel; }), main=li.filter(function(l){ return !l.subName; }), kg=main.reduce(function(a,l){ var ig=l.ingQty!=null; return a+toKg(ig?l.ingQty:l.qty,ig?l.ingUnit:l.unit,{unit:ig?l.ingUnit:l.unit}); },0);
      d.subs.forEach(function(s){ if(s.mult!=null){ var b=0; li.forEach(function(l){ if(l.subName===s.name) b+=toKg(l.qty,l.unit,{unit:l.unit}); }); kg+=b*s.mult; } });
      var use=[]; d.lines.forEach(function(l){ var t=impLinkTarget(l); if(t&&use.indexOf(impPretty(t.name))<0) use.push(impPretty(t.name)); });
      var ig=d.lines.length-li.length, dup=!d.queueDone&&impDup(d), b='';
      if(d.queueDone) b+='<span class="ri-badge b-ok2">✓ Enregistrée</span>'; else {
        if(dup) b+='<span class="ri-badge b-warn">Existe déjà</span>';
        if(d.check) b+='<span class="ri-badge '+(d.check.ok?'b-ok2':'b-warn')+'">'+esc(impCheckTxt(d.check,true))+'</span>';
        var vq=vuAsk(d).length; if(vq) b+='<span class="ri-badge b-warn">'+vq+' quantité'+(vq>1?'s':'')+' à confirmer</span>';
        if(d.ia) b+='<span class="ri-badge '+(d.ia===2?'b-ok2">Relu par l’IA':'b-new">Relu, sans changement')+'</span>';
        if(ig) b+='<span class="ri-badge b-warn">'+ig+' ligne'+(ig>1?'s':'')+' à vérifier</span>'; }
      return '<div class="lot-r'+(d.queueDone?' done':'')+'"><label class="lot-ck"><input type="checkbox" aria-label="Choisir '+esc(d.name||'')+'" '+(d.queueDone?'disabled ':'')+(lotSel(d)||d.queueDone?'checked ':'')+'onchange="RIMP.lotPick('+i+',this.checked)"></label>'+
        '<button type="button" class="lot-b"'+(d.queueDone?' disabled':'')+' onclick="RIMP.lotOpen('+i+')"><span class="lot-n">'+esc(impPretty(d.name)||'Recette sans nom')+'</span>'+
        '<span class="lot-s">'+(main.length||!d.subs.length?main.length+' ingrédient'+(main.length>1?'s':''):d.subs.length+' préparation'+(d.subs.length>1?'s':''))+(kg>0?' · '+fQtyNice(kg):'')+(d.pcs?' · '+d.pcs+' pièces':'')+(d.subs.length?(main.length?' · avec ':' · ')+esc(d.subs.map(function(s){ return impPretty(s.name); }).join(', ')):'')+(use.length?' · utilise '+esc(use.join(', ')):'')+'</span>'+
        (b?'<span class="lot-g">'+b+'</span>':'')+'</button>'+(d.queueDone?'':ic('chev-right'))+'</div>'; }).join('')+'</div>'+
    (n?'<div class="lot-h">'+n+' ingrédient'+(n>1?'s':'')+' absent'+(n>1?'s':'')+' de ton catalogue '+(n>1?'seront ajoutés':'sera ajouté')+', sans prix. Touche une recette pour la vérifier avant d’enregistrer.</div>':'<div class="lot-h">Touche une recette pour la vérifier avant d’enregistrer.</div>')+
    '<div class="lot-f"><button type="button" class="btn btn-gold btn-full" id="lot-go"'+(sel.length?'':' disabled')+' onclick="RIMP.lotSave()">'+ic('check')+' Enregistrer '+(sel.length>1?'les '+sel.length+' recettes':sel.length?'la recette':'')+'</button>'+
    '<div class="lot-f2"><button type="button" class="btn btn-ghost btn-sm" onclick="RIMP.lotPause()">Mettre de côté</button><button type="button" class="btn btn-ghost btn-sm" onclick="RIMP.abandon()">Abandonner</button></div></div>';
}
function lotOpen(i){ if(LOT.busy) return; lotHide(); draftQueueIdx=i; draft=draftQueue[i]; impOpen(); }
// enregistre une liste de recettes sans quitter l'écran, dans l'ordre (les bases d'abord)
function lotRun(list,done){
  var made={r:0,i:ingredients.filter(function(x){ return !x._imp; }).length}, k=0, bad=[], go=document.getElementById('lot-go'); LOT.busy=true;
  function next(){
    if(k>=list.length){ LOT.busy=false; IMPQ.batch=false; done({n:made.r,ing:ingredients.filter(function(x){ return !x._imp; }).length-made.i,bad:bad}); return; }
    var d=list[k++]; if(go) go.textContent='Enregistrement '+k+' / '+list.length+'…';
    if(!d.queueDone){ try{
      if(!d.name) d.name='Recette importée '+k;
      if(LOT.cat&&!d.edited) d.cat=LOT.cat;
      draftQueueIdx=draftQueue.indexOf(d); draft=d; IMPQ.batch=true; impOpen(); saveRecipe();
    }catch(e){ console.error(e); } IMPQ.batch=false; if(d.queueDone) made.r++; else bad.push(d.name); }
    setTimeout(next,k%4?0:16);
  }
  next();
}
function lotSave(){
  if(LOT.busy) return; var list=draftQueue.filter(lotSel); if(!list.length) return;
  var sc=document.createElement('div'); sc.className='lot-wait'; sc.innerHTML='<div class="cw"><div class="inv-spin"></div><b>Enregistrement des recettes…</b></div>'; document.body.appendChild(sc);
  lotRun(list,function(r){
    sc.remove(); var left=draftQueue.filter(function(d){ return !d.queueDone; }).length, dup=draftQueue.filter(function(d){ return !d.queueDone&&impDup(d); }).length;
    var msg='✓ '+r.n+' recette'+(r.n>1?'s':'')+' enregistrée'+(r.n>1?'s':'')+(r.ing>0?' · '+r.ing+' ingrédient'+(r.ing>1?'s':'')+' ajouté'+(r.ing>1?'s':'')+' au catalogue':'');
    IMPQ.cur=null; impLeave();
    if(r.bad.length||left>dup){ impLot(); toast(msg+(r.bad.length?' · non enregistrée : '+r.bad.join(', '):''),r.bad.length?'err':'ok'); return; }
    draft=null; draftQueue=null; draftQueueIdx=0; persistDraft(); lotHide(); goPage('recettes'); toast(msg,'ok');
  });
}
// depuis l'éditeur : enregistrer d'abord les recettes dont celle-ci a besoin
function lotNeeds(){
  var d=draft, need=[]; (function add(x){ impMissing(x).forEach(function(t){ if(need.indexOf(t)<0&&t!==d){ add(t); need.push(t); } }); })(d); if(!need.length) return;
  IMPQ.cur=null; lotRun(need,function(r){ draft=d; draftQueueIdx=draftQueue.indexOf(d); delete d.edited; IMPQ.cur=null; impOpen(); toast('✓ '+need.map(function(x){ return impPretty(x.name); }).join(', ')+' : enregistrée'+(r.n>1?'s':'')+' et reliée'+(r.n>1?'s':''),'ok'); });
}
(function(){
  var _r=renderDraft; renderDraft=function(){ if(lotIs()&&!IMPQ.active) return impLot(); lotHide(); return _r.apply(this,arguments); };
  var _g=goPage; goPage=function(p){ if(IMPQ.batch) return p==='rec-edit'?_g.apply(this,arguments):undefined; if(p!=='rec-valid') lotHide(); else { var s=document.querySelector('#p-rec-valid .ri-step'); if(s) s.style.display=''; lotHide(); } return _g.apply(this,arguments); };
})();
(function(){ var _b=goBack; goBack=function(){ if(CUR==='rec-valid'&&lotIs()&&!LOT.busy){ persistNow(); lotHide(); goPage('rec-import'); return; } return _b.apply(this,arguments); }; })();
RIMP.lotAll=function(v){ draftQueue.forEach(function(d){ if(!d.queueDone) d.pick=v; }); lotDraw(); persistDraft(); };
RIMP.lotPick=function(i,v){ draftQueue[i].pick=v; lotDraw(); persistDraft(); };
RIMP.lotCat=function(c){ LOT.cat=c; };
RIMP.lotOpen=lotOpen; RIMP.lotSave=lotSave; RIMP.lotNeeds=lotNeeds; RIMP.lotShow=impLot;
RIMP.lotPause=function(){ persistDraft(); lotHide(); goPage('recettes'); toast('Import mis de côté — reprends-le depuis « Importer une recette »','info'); };
RIMP.pasteOpen=impPasteOpen; RIMP.pasteGo=impPasteGo;

// ── boutons de l'écran d'import ──
(function init(){
  var x=document.getElementById('ri-xls'); if(!x){ init.n=(init.n||0)+1; if(init.n<40) setTimeout(init,init.n<3?0:120); return; }
  x.insertAdjacentHTML('beforebegin','<button type="button" class="ri-opt" id="ri-doc"><span class="ri-opt-ic">'+ic('file')+'</span><div><div class="ri-opt-t">Importer un fichier Word</div><div class="ri-opt-s">Document .docx, une ou plusieurs recettes</div></div></button><input type="file" id="ri-f-doc" accept=".docx,.docm,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" style="display:none">'+
    '<button type="button" class="ri-opt" id="ri-txt"><span class="ri-opt-ic">'+ic('copy')+'</span><div><div class="ri-opt-t">Coller un texte</div><div class="ri-opt-s">Recette copiée d’un message, d’un site ou d’une note</div></div></button>');
  document.getElementById('ri-doc').onclick=function(){ document.getElementById('ri-f-doc').click(); };
  document.getElementById('ri-f-doc').onchange=function(){ if(this.files[0]) runImport([this.files[0]]); this.value=''; };
  document.getElementById('ri-txt').onclick=impPasteOpen;
})();
