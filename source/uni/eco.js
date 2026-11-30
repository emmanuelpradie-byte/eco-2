// ══ MOTEUR COMMUN : RECHERCHE + CALCUL DES BONS ═══════════════
// Une seule recherche pour le Livre, les bons d'économat et la page Recettes,
// et un seul calcul de quantités pour l'ajout d'une recette à un bon comme pour
// la génération d'un bon depuis le Livre.

// ── 1. Recherche ──
// Chaque mot tapé doit se retrouver (début de mot ou morceau de mot, accents
// et majuscules ignorés, pluriel toléré) dans le nom, la catégorie, la
// sous-catégorie, les tags (recettes) ou le fournisseur (ingrédients).
function ecoNorm(s){ return normTxt(s||'').replace(/[’'`]/g,' ').replace(/[^a-z0-9]+/g,' ').trim(); }
function ecoWords(q){ return ecoNorm(q).split(' ').filter(Boolean); }
function ecoStem(w){ return w.length>3?w.replace(/(aux|eaux|x|s)$/,''):w; }
function ecoHayIng(g){
  var sup=''; try{ var s=typeof supById==='function'&&supById(g.supplierId); if(s) sup=s.name||''; }catch(e){}
  return ecoNorm([g.name,g.cat,g.sub,sup].join(' '));
}
function ecoHayRec(r){ return ecoNorm([r.name,r.cat,r.sub,(r.tags||[]).join(' ')].join(' ')); }
// -1 = ne correspond pas ; sinon rang (0 = meilleur)
function ecoScore(name,hay,words){
  if(!words.length) return 0;
  var hw=hay.split(' ');
  // mot tapé = début d'un mot (« far » → farine) ; à partir de 4 lettres il peut
  // aussi être au milieu (« gruau » dans « farinedegruau ») ; la phrase entière compte aussi
  var phrase=hay.indexOf(words.join(' '))>=0;
  var all=phrase||words.every(function(w){ var st=ecoStem(w); return hw.some(function(x){ return x.indexOf(st)===0; })||(w.length>=4&&hay.indexOf(w)>=0); });
  if(!all) return -1;
  var n=ecoNorm(name), q=words.join(' ');
  if(n===q) return 0;
  if(n.indexOf(q)===0) return 1;
  var nw=n.split(' ');
  if(words.every(function(w){ var st=ecoStem(w); return nw.some(function(x){ return x.indexOf(st)===0; }); })) return 2;
  if(words.every(function(w){ return n.indexOf(ecoStem(w))>=0; })) return 3;
  return 4;
}
function ecoMatchIng(g,q){ return ecoScore(g.name,ecoHayIng(g),ecoWords(q))>=0; }
function ecoMatchRec(r,q){ return ecoScore(r.name,ecoHayRec(r),ecoWords(q))>=0; }
// classe une liste déjà filtrée : pertinence d'abord, l'ordre reçu ensuite
function ecoRank(list,q,kind){
  var w=ecoWords(q); if(!w.length) return list;
  var sc=list.map(function(x,i){ return {x:x,i:i,s:ecoScore(x.name,kind==='rec'?ecoHayRec(x):ecoHayIng(x),w)}; });
  return sc.filter(function(o){ return o.s>=0; }).sort(function(a,b){ return a.s-b.s||a.i-b.i; }).map(function(o){ return o.x; });
}
function ecoFindIngs(q,max){ return ecoRank(ingredients.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name),'fr',{sensitivity:'base'}); }),q,'ing').slice(0,max||1e9); }
function ecoFindRecs(q,max,exclude){ return ecoRank(recipes.filter(function(r){ return r.id!==exclude; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name),'fr',{sensitivity:'base'}); }),q,'rec').slice(0,max||1e9); }

// ── 2. Calcul des quantités ──
// list : [{id, m}] (m = nombre de réalisations). Les sous-recettes sont
// reconnues par leur identifiant : une même sous-recette utilisée par
// plusieurs recettes (ou plusieurs fois) est cumulée une seule fois, puis ses
// ingrédients sont calculés pour la quantité totale. Deux préparations de même
// nom mais d'identifiants différents restent séparées.
function ecoRecById(id){ return recipes.find(function(r){ return r.id===id; }); }
function ecoPlan(list){
  var batches={}, order=[], parents={}, roots={};
  function walk(id,m,stack,depth,parent){
    if(stack[id]||depth>8) return;
    var r=ecoRecById(id); if(!r) return;
    if(!(id in batches)){ batches[id]=0; order.push(id); }
    batches[id]+=m;
    if(parent){ parents[id]=parents[id]||{}; parents[id][parent]=1; }
    var st=Object.assign({},stack); st[id]=1;
    (r.items||[]).forEach(function(it){ if(it.type!=='ingredient') walk(it.refId,(Number(it.qty)||0)*m,st,depth+1,r.id); });
  }
  (list||[]).forEach(function(x){ var m=Number(x.m)>0?Number(x.m):1; roots[x.id]=(roots[x.id]||0)+m; walk(x.id,m,{},0,null); });
  var flat=[];
  order.forEach(function(id){
    var r=ecoRecById(id), b=batches[id];
    (r.items||[]).forEach(function(it){
      if(it.type!=='ingredient') return;
      var g=ingredients.find(function(x){ return x.id===it.refId; });
      flat.push({ingId:it.refId,qty:rnd(toKg(it.qty,it.unit,g)*b),from:r.name,node:id});
    });
  });
  var preps=order.filter(function(id){ return parents[id]; }).map(function(id){
    var r=ecoRecById(id), w=0; try{ w=recWeight(id); }catch(e){}
    return {id:id,name:r.name,batches:rnd(batches[id]),kg:rnd(w*batches[id]),
      users:Object.keys(parents[id]).map(function(p){ var x=ecoRecById(p); return x?x.name:'?'; })};
  });
  return {flat:flat,preps:preps,batches:batches,roots:roots};
}
// même forme que flatten(recId,mult) : utilisé pour l'ajout d'une recette
function ecoFlat(recId,mult){ return ecoPlan([{id:recId,m:mult||1}]).flat; }
// ajoute les lignes au bon (fusion par ingrédient, comme un ajout manuel)
function ecoApplyFlat(order,flat){
  flat.forEach(function(fi){
    var ing=ingredients.find(function(i){ return i.id===fi.ingId; });
    var ex=order.items.find(function(oi){ return oi.ingId===fi.ingId; });
    if(ex){ ex.qty=rnd(ex.qty+fi.qty); ex.cost=rnd(ex.qty*(ing?ing.price:0)); bonAddUse(ex,fi.from,fi.qty); }
    else order.items.push({id:uid(),ingId:fi.ingId,qty:fi.qty,cost:rnd(fi.qty*(ing?ing.price:0)),uses:[{n:fi.from,q:fi.qty}]});
  });
}
// garde dans le bon les recettes d'origine (avec leur nombre de réalisations)
// et les préparations intermédiaires fusionnées
// (order.recs = [{id,m}] : la liste déjà utilisée par le bon pour joindre les
// fiches ; l'ajout d'une recette depuis le bon la tient déjà à jour lui-même)
function ecoNoteSrc(order,list,plan,withRecs){
  order.recipesUsed=order.recipesUsed||[];
  list.forEach(function(x){
    var r=ecoRecById(x.id); if(!r) return; var m=Number(x.m)>0?Number(x.m):1;
    if(withRecs){ order.recs=order.recs||[]; var e=order.recs.find(function(s){ return s.id===x.id; }); if(e) e.m=Math.round((e.m+m)*1000)/1000; else order.recs.push({id:x.id,m:m}); }
    if(order.recipesUsed.indexOf(r.name)<0) order.recipesUsed.push(r.name);
  });
  order.preps=order.preps||[];
  (plan.preps||[]).forEach(function(p){
    var e=order.preps.find(function(s){ return s.id===p.id; });
    if(e){ e.kg=rnd(e.kg+p.kg); e.batches=rnd((e.batches||0)+p.batches); p.users.forEach(function(u){ if(e.users.indexOf(u)<0) e.users.push(u); }); }
    else order.preps.push({id:p.id,name:p.name,kg:p.kg,batches:p.batches,users:p.users.slice()});
  });
}
// ajoute un ensemble de recettes à un bon (Livre → bon, ou bon existant)
function ecoAddRecipes(order,list){
  var plan=ecoPlan(list);
  ecoApplyFlat(order,plan.flat);
  ecoNoteSrc(order,list,plan,true);
  return plan;
}

// ── 3. Bon d'économat généré depuis le Livre ──
function bkMakeBon(){
  var b=bkGet(), list=(b.items||[]).map(function(x){ return {id:x.id,m:Number(x.m)>0?Number(x.m):1}; });
  if(!list.length){ toast('Ajoute au moins une recette au livre','err'); return null; }
  var o=mkOrder(), plan;
  o.name='Bon – '+((b.title||'').trim()||'Livre de recettes');
  // recettes telles qu'adaptées dans le livre (ingrédients propres au livre)
  try{ plan=bkWith(b,function(){ return ecoAddRecipes(o,list); }); }
  catch(e){ if(window.console) console.error(e); toast('Impossible de générer le bon','err'); return null; }
  o.fromBook={id:b.id,title:(b.title||'').trim()};
  o.history.push({ts:now(),desc:'Généré depuis le livre « '+(o.fromBook.title||'Livre')+' » : '+o.recs.map(function(s){ var r=ecoRecById(s.id); return (r?r.name:'?')+' ×'+fQ(s.m); }).join(', ')});
  orders.unshift(o); persist(); try{ updBadges(); }catch(e){}
  var np=plan.preps.filter(function(p){ return p.users.length>1; }).length;
  toast('Bon créé : '+o.items.length+' ingrédient'+(o.items.length>1?'s':'')+' pour '+list.length+' recette'+(list.length>1?'s':'')+(np?' · '+np+' préparation'+(np>1?'s':'')+' commune'+(np>1?'s':''):''),'ok');
  openEditBon(o.id);
  return o;
}

// ── 4. Récapitulatif du bon : recettes d'origine et préparations ──
(function(){
  var _r=window.beRecap; if(typeof _r!=='function') return;
  window.beRecap=function(){
    var res=_r.apply(this,arguments);
    try{
      var box=document.getElementById('be-recap'); if(!box||!curBon) return res;
      var adm=typeof permOk==='function'&&permOk('book');
      var src=adm?[]:(curBon.recs||[]).map(function(x){ var r=ecoRecById(x.id); return r?{name:r.name,m:x.m}:null; }).filter(Boolean), pr=(curBon.preps||[]).filter(function(p){ return p.kg>0||p.batches>0; });
      if(!src.length&&!pr.length) return res;
      var recs=box.querySelector('.be-recs'); if(recs&&src.length){ var lab=recs.previousElementSibling; if(lab&&lab.classList.contains('re-lb')) lab.remove(); recs.remove(); }
      var h='';
      if(src.length) h+='<div class="re-lb" style="margin-top:12px">Recettes du bon</div><div class="be-recs eco-src">'+src.map(function(s){ return '<span>'+ic('book')+esc(s.name)+' <b>×'+esc(String(fQ(s.m)).replace('.',','))+'</b></span>'; }).join('')+'</div>';
      if(pr.length) h+='<div class="re-lb" style="margin-top:12px">Préparations intermédiaires</div><div class="eco-preps">'+pr.map(function(p){
        return '<div class="be-rr"><span class="be-rn">'+ic('sub')+esc(p.name)+'<small>'+esc(p.users.join(' · '))+'</small></span><b>'+(p.kg>0?fQtyNice(p.kg):'×'+String(fQ(p.batches)).replace('.',','))+'</b></div>';
      }).join('')+'</div>';
      if(curBon.fromBook) h+='<div class="re-hint" style="margin-top:8px">'+ic('book')+' Généré depuis le livre « '+esc(curBon.fromBook.title||'Livre')+' »</div>';
      var d=document.createElement('div'); d.className='eco-recap'; d.innerHTML=h; box.appendChild(d);
    }catch(e){ if(window.console) console.warn(e); }
    return res;
  };
})();

// ── 5. Livre : même fenêtre « Ajouter un ingrédient » que les bons ──
var ECO_PICK=null;
function ecoPickIngFor(kind,id){ openMod('m-ing'); ECO_PICK={kind:kind,id:id}; try{ var h=document.querySelector('#m-ing .m-hdr h3'); if(h) h.textContent='Ajouter un ingrédient à la recette du livre'; }catch(e){} }
(function(){
  var _c=window.confirmIng, _x=window.closeMod, _o=window.openMod;
  window.openMod=function(id){ if(id==='m-ing') ECO_PICK=null; return _o.apply(this,arguments); };
  window.confirmIng=function(){
    if(ECO_PICK&&CUR!=='livre') ECO_PICK=null;
    if(!ECO_PICK) return _c.apply(this,arguments);
    if(!selIng){ toast('Sélectionnez un ingrédient','err'); return; }
    var qty=parseFloat(String(document.getElementById('ing-q').value).replace(',','.'))||0, unit=document.getElementById('ing-u').value, P=ECO_PICK, g=selIng;
    if(P.kind==='book'){ var l=bkiItems(P.id); l.push({type:'ingredient',refId:g.id,qty:qty,unit:unit}); bkiPut(P.id,l,true); }
    else if(P.kind==='bke'&&window.BKE){ BKE.items.push({type:'ingredient',refId:g.id,qty:qty,unit:unit}); bkeRender(); }
    closeMod('m-ing'); toast('✓ '+g.name+' ajouté au livre','ok');
  };
  window.closeMod=function(id){
    var r=_x.apply(this,arguments);
    if(id==='m-ing'&&ECO_PICK){ ECO_PICK=null; try{ var h=document.querySelector('#m-ing .m-hdr h3'); if(h) h.textContent='Ajouter un ingrédient'; }catch(e){} }
    return r;
  };
})();

// ── 6. Fenêtres superposées : la dernière ouverte passe devant ──
// Toutes les fenêtres (.ov) ont le même z-index : jusqu'ici c'était leur place
// dans la page qui décidait. Le lecteur de documents (#m-att) est placé avant
// la fenêtre « Recette partagée » (#m-shr), la fiche, l'adaptation du livre…
// et s'ouvrait donc derrière elles. On tient maintenant une pile d'ouverture :
// chaque fenêtre qui s'ouvre reçoit le rang au-dessus de celles déjà ouvertes,
// et le reprend en se fermant. Rien ne dépend plus de l'ordre dans la page.
var OV_STACK=[];
function ovRestack(){ OV_STACK=OV_STACK.filter(function(el){ return el.isConnected&&el.classList.contains('show'); }); OV_STACK.forEach(function(el,i){ el.style.zIndex=String(1000+i); }); }
function ovFront(el){ OV_STACK=OV_STACK.filter(function(x){ return x!==el; }); OV_STACK.push(el); ovRestack(); }
function ovDrop(el){ OV_STACK=OV_STACK.filter(function(x){ return x!==el; }); el.style.zIndex=''; ovRestack(); }
(function(){
  if(typeof MutationObserver!=='function') return;
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      var el=m.target; if(!el.classList||!el.classList.contains('ov')) return;
      var on=el.classList.contains('show'), was=(' '+(m.oldValue||'')+' ').indexOf(' show ')>=0;
      if(on&&!was) ovFront(el); else if(!on&&was) ovDrop(el);
    });
  }).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
  document.querySelectorAll('.ov.show').forEach(ovFront);
})();
