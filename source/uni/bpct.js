// ══ POURCENTAGES BOULANGER ════════════════════════════════════════════
// La farine de la recette vaut 100 % ; chaque ingrédient est donné par
// rapport à elle. TH = eau ÷ farine. Les ingrédients sont reconnus par
// leur nom (les catégories du catalogue ne sont pas assez régulières).
var BP_KEY='v4_bkpct';
function bpKind(name){
  var s=normTxt(name).replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
  if(/^(melange (de )?)?farines?\b/.test(s)||/^gruau\b/.test(s)||/^ble (de|dur|tendre|ancien|khorasan)\b/.test(s)||/^semoule\b/.test(s)||/\bt ?(45|55|65|80|110|130|150|170)\b/.test(s)) return /\bmalt/.test(s)?'':'farine';
  if((/^eau\b/.test(s)&&!/(fleur|rose|vie)/.test(s))||/^bassinage\b/.test(s)||/^glacons?\b/.test(s)) return 'eau';
  if(/^(gros |fleur de )?sel\b/.test(s)) return 'sel';
  if(/^levure\b/.test(s)&&!/chimique/.test(s)) return 'levure';
  if(/^lait\b/.test(s)&&!/(concentre|poudre)/.test(s)) return 'lait';
  if(/^(oeufs?)\b/.test(s)&&!/(poudre|dorure)/.test(s)) return 'oeuf';
  if(/^blancs?( d)? oeufs?\b/.test(s)) return 'blanc';
  if(/^jaunes?( d)? oeufs?\b/.test(s)) return 'jaune';
  return '';
}
var BP_WATER={eau:1,lait:.88,oeuf:.75,blanc:.88,jaune:.5};   // part d'eau (approximative)
function bpF(p){ if(p==null||!isFinite(p)) return ''; var d=p>0&&p<1?2:1; return String(+p.toFixed(d)).replace('.',',')+' %'; }
// lignes : [{name, kg, sub, items, m}] → totaux et % de chaque ligne ; null s'il n'y a pas de farine
function bpCalc(lines){
  var t={farine:0,eau:0,sel:0,levure:0,liq:0,kg:0}, all={farine:0,eau:0}, sub=false;
  lines.forEach(function(l){
    t.kg+=l.kg||0; if(l.sub) return;
    var k=bpKind(l.name); if(t[k]!=null&&k!=='kg'&&k!=='liq') t[k]+=l.kg; if(BP_WATER[k]) t.liq+=l.kg*BP_WATER[k];
  });
  if(!(t.farine>0)) return null;
  // farine et eau cachées dans les sous-recettes (levain, poolish, pâte…)
  all.farine=t.farine; all.eau=t.eau;
  lines.forEach(function(l){ if(!l.sub) return; (function walk(items,m,d){
    (items||[]).forEach(function(it){
      if(it.type==='ingredient'){ var g=ingredients.find(function(x){ return x.id===it.refId; }); if(!g) return; var k=bpKind(g.name), q=toKg(it.qty,it.unit,g)*m; if(k==='farine'||k==='eau'){ all[k]+=q; if(q>0) sub=true; } }
      else if(d<5){ var r=recipes.find(function(x){ return x.id===it.refId; }); if(r) walk(r.items,m*(Number(it.qty)||0),d+1); }
    }); })(l.items,l.m,0); });
  var p=function(x){ return x/t.farine*100; };
  return {farine:t.farine, share:t.kg?t.farine/t.kg:0, th:t.eau>0?p(t.eau):null, thAll:sub&&all.eau>0?all.eau/all.farine*100:null, liq:t.liq-t.eau>0.0005?p(t.liq):null,
    sel:t.sel>0?p(t.sel):null, levure:t.levure>0?p(t.levure):null, rows:lines.map(function(l){ return l.kg>0?p(l.kg):null; })};
}
function bpLines(items,mult){
  mult=mult||1;
  return (items||[]).map(function(it){
    if(it.type==='ingredient'){ var g=ingredients.find(function(x){ return x.id===it.refId; }); return {name:g?g.name:'?',kg:ingNoW(g)?0:toKg(it.qty,it.unit,g)*mult}; }
    var r=recipes.find(function(x){ return x.id===it.refId; }), m=(Number(it.qty)||0)*mult;
    return {name:r?r.name:'?',missing:!r,sub:true,items:r?r.items:[],m:m,kg:r?recWeight(r.id)*m:0};
  });
}
// affichage : automatique pour les pâtes (farine ≥ 25 % du poids), sinon au choix
function bpPref(){ try{ return LS.getItem(BP_KEY); }catch(e){ return null; } }
function bpOn(b){ var p=bpPref(); return !!b&&(p==='1'||(p!=='0'&&b.share>=.25)); }
function bpToggle(){ var b=bpCalc(bpLines(recItems)); try{ LS.setItem(BP_KEY,bpOn(b)?'0':'1'); }catch(e){} bpPaint(); }

// ── éditeur de recette ──
function bpPaint(){
  var wrap=document.getElementById('r-items'); if(!wrap) return;
  var card=document.getElementById('bp-card');
  if(!card){ card=document.createElement('div'); card.id='bp-card'; wrap.parentNode.insertBefore(card,wrap.nextSibling); }
  var b=bpCalc(bpLines(recItems)), on=bpOn(b);
  wrap.querySelectorAll('.ir-pct').forEach(function(e){ e.remove(); });
  if(!b){ card.innerHTML=''; card.className=''; return; }
  card.className='bp-card'+(on?'':' off');
  if(!on){ card.innerHTML='<button type="button" class="lnk" onclick="bpToggle()">'+ic('percent')+' Afficher les % boulanger</button>'; return; }
  recItems.forEach(function(it,i){
    var x=wrap.querySelector('.idel[onclick="remRI('+i+')"]'), row=x&&x.closest('.ir'), c=row&&row.querySelector('.ir-c'); if(!c||b.rows[i]==null) return;
    var s=document.createElement('span'); s.className='ir-pct'+(bpKind(bpLines([it])[0].name)==='farine'&&it.type==='ingredient'?' f':''); s.textContent=bpF(b.rows[i]); s.title='Par rapport à la farine'; c.insertBefore(s,c.firstChild);
  });
  function chip(l,v,t){ return v==null?'':'<div class="bp-c"'+(t?' title="'+t+'"':'')+'><small>'+l+'</small><b>'+v+'</b></div>'; }
  card.innerHTML='<div class="bpct-t"><b>'+ic('percent')+' % boulanger</b><button type="button" class="lnk" onclick="bpToggle()">Masquer</button></div><div class="bp-r">'+
    chip('Farine',fQtyNice(b.farine))+chip('TH',b.th==null?'—':bpF(b.th),'Eau ÷ farine')+chip('Sel',b.sel==null?'—':bpF(b.sel))+(b.levure!=null?chip('Levure',bpF(b.levure)):'')+
    (b.thAll!=null?chip('TH avec sous-recettes',bpF(b.thAll),'Avec la farine et l’eau des sous-recettes (levain, poolish…)'):'')+
    (b.liq!=null?chip('Avec lait et œufs','≈ '+bpF(b.liq),'Hydratation estimée en comptant l’eau du lait et des œufs'):'')+'</div>'+
    '<div class="bp-n">Farine de la recette = 100 %.</div>';
}
(function(){
  if(typeof ICONS!=='undefined'&&!ICONS.percent) ICONS.percent='<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>';
  var _r=renderRItems; renderRItems=function(){ var r=_r.apply(this,arguments); try{ bpPaint(); }catch(e){ console.warn(e); } return r; };
  var _c=calcRecTots; calcRecTots=function(){ var r=_c.apply(this,arguments); try{ bpPaint(); }catch(e){} return r; };

  // ── fiche d'une recette de l'appli (pas le livre) : ficheSplit seulement ──
  function add(f,rec,mult){
    if(!f||!rec) return; var L=bpLines(rec.items,mult).filter(function(l){ return !l.missing; }), b=bpCalc(L); if(!bpOn(b)) return;
    f.bp=b; (f.sections[0].rows||[]).forEach(function(r,i){ if(b.rows[i]!=null) r.pct=bpF(b.rows[i]); });
  }
  var _fs=ficheSplit; ficheSplit=function(rec,mult){
    var f=_fs.apply(this,arguments);
    try{ add(f,rec,1); (f.subs||[]).forEach(function(s){ add(s,recipes.find(function(r){ return r.id===s.id; }),1); }); }catch(e){ console.warn(e); }
    return f;
  };
  var _st=ficheSubtitle; ficheSubtitle=function(f){
    var s=_st.apply(this,arguments), b=f&&f.bp; if(!b) return s;
    return s+(b.th!=null?' · TH '+bpF(b.th):'')+(b.thAll!=null?' ('+bpF(b.thAll)+' avec les sous-recettes)':'')+(b.sel!=null?' · Sel '+bpF(b.sel):'');
  };
})();
