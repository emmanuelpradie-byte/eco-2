// ══ UNE SEULE FAÇON DE CHERCHER, TOUJOURS DANS UNE FENÊTRE ═════════════
// Partout où l'on choisit un ingrédient, une recette, un bon ou un document :
// la barre, les lettres A-Z et les filtres de la page Recettes. On ne quitte
// plus la page en cours : la recherche s'ouvre par-dessus.
var CZ_SORTS={az:'Nom : A → Z',za:'Nom : Z → A','new':'Plus récents',old:'Plus anciens',cheap:'Coût croissant',dear:'Coût décroissant',use:'Les plus utilisés'};
function czSortDef(keys,def){ return {k:'sort',title:'Trier',keep:true,def:def,opts:keys.map(function(k){ return {v:k,l:CZ_SORTS[k]}; })}; }
function czAlgDef(word){ return {k:'alg',title:'Allergènes',multi:true,hint:'Masquer les '+word+' contenant :',opts:ALLERGENS.map(function(a){ return {v:a.k,l:a.n,short:'Sans '+a.n.toLowerCase()}; }),chip:function(l){ return 'Sans '+l.toLowerCase(); }}; }
function czDateDef(){ return {k:'date',title:'Dates',all:'Toutes les dates',opts:FB_DATES.map(function(d){ return {v:d[0],l:d[1]}; })}; }
function czIngName(id){ var i=ingredients.find(function(x){ return x.id===id; }); return i?i.name:'?'; }
function czCatOk(ctx,x){ var a=fbA(ctx,'cat'); return !a.length||a.some(function(v){ return v.indexOf('s:')===0?x.sub===v.slice(2):(x.cat||'')===v.slice(2); }); }
function czSup(i){ return typeof supById==='function'&&supById(i.supplierId)?i.supplierId:'__none__'; }
var CZK={
  rec:{one:'recette',all:function(){ return recipes.filter(function(r){ return !r._imp; }); },
    defs:function(){ return [
      {k:'cat',title:'Catégories',multi:true,search:true,opts:bpCatOpts('rec')}, czAlgDef('recettes'),
      {k:'tags',title:'Tags',multi:true,search:true,icon:'tag',opts:fbCountOpts(recipes,function(r){ return r.tags||[]; }),empty:'Aucun tag pour l’instant.'},
      {k:'ing',title:'Ingrédients',multi:true,search:true,hint:'Recettes qui contiennent :',opts:fbCountOpts(recipes,function(r){ return Object.keys(recIngIds(r)); },czIngName),chip:function(l){ return 'Avec '+l; }},
      czDateDef(), czSortDef(['az','za','new','old','cheap','dear'],'az')]; },
    match:function(r,q){ return ecoMatchRec(r,q); }, rank:'rec',
    ok:function(c,r){
      if(!czCatOk(c,r)) return false; var t=fbA(c,'tags'), a=fbA(c,'alg'), g=fbA(c,'ing'), k;
      if(t.length&&!(r.tags||[]).some(function(x){ return t.indexOf(x)>=0; })) return false;
      if(a.length){ k=recAlgKeys(r); if(a.some(function(x){ return k.indexOf(x)>=0; })) return false; }
      if(g.length){ k=recIngIds(r); if(!g.every(function(x){ return k[x]; })) return false; }
      return fbDateOk(c,'date',recDate(r)); },
    date:recDate, cost:recCostOf },
  ing:{one:'ingrédient',all:function(){ return ingredients.filter(function(i){ return !i._imp; }); },
    defs:function(){
      var sup=fbCountOpts(ingredients,czSup,function(k){ return k==='__none__'?'Sans fournisseur':supName(k); });
      var d=[{k:'cat',title:'Catégories',multi:true,search:true,opts:bpCatOpts('ing')}, czAlgDef('ingrédients')];
      if(sup.some(function(o){ return o.v!=='__none__'; })) d.push({k:'sup',title:'Fournisseurs',multi:true,search:sup.length>8,icon:'truck',opts:sup});
      d.push(czSortDef(['az','za','cheap','dear','use'],'az')); return d; },
    match:function(i,q){ return ecoMatchIng(i,q); }, rank:'ing',
    ok:function(c,i){ var s=fbA(c,'sup'), a=fbA(c,'alg'); return czCatOk(c,i)&&(!s.length||s.indexOf(czSup(i))>=0)&&!a.some(function(x){ return (i.allergens||[]).indexOf(x)>=0; }); },
    date:function(i){ return i.updatedAt||i.createdAt||''; }, cost:function(i){ return i.price||0; } },
  bon:{one:'bon',all:function(){ return orders.slice(); },
    defs:function(){ return [
      {k:'st',title:'Statut',all:'Tous',opts:[{v:'draft',l:'Brouillons',n:orders.filter(function(o){ return o.status!=='validated'; }).length},{v:'validated',l:'Validés',n:orders.filter(function(o){ return o.status==='validated'; }).length}]},
      {k:'ing',title:'Ingrédients',multi:true,search:true,hint:'Bons qui contiennent :',opts:fbCountOpts(orders,function(o){ var s={}; (o.items||[]).forEach(function(i){ s[i.ingId]=1; }); return Object.keys(s); },czIngName),chip:function(l){ return 'Avec '+l; }},
      czDateDef(), czSortDef(['new','old','az','za','cheap','dear'],'new')]; },
    match:function(o,q){ return ecoHas(o.name,q); },
    ok:function(c,o){ var s=fbV(c,'st'), g=fbA(c,'ing'); if(s&&(o.status==='validated')!==(s==='validated')) return false;
      return g.every(function(id){ return (o.items||[]).some(function(i){ return i.ingId===id; }); })&&fbDateOk(c,'date',o.date||o.createdAt); },
    date:function(o){ return o.createdAt||o.date||''; }, cost:function(o){ return orderCost(o); } },
  doc:{one:'document',all:function(){ return chDocList(); },
    defs:function(L){ return [
      {k:'type',title:'Type',all:'Tous',opts:[{v:'pdf',l:'PDF',n:L.filter(function(d){ return attIsPdf(d.att); }).length},{v:'img',l:'Images',n:L.filter(function(d){ return !attIsPdf(d.att); }).length}]},
      {k:'from',title:'Rangé dans',multi:true,search:true,opts:fbCountOpts(L,function(d){ return d.from; }),empty:'Aucun document.'}, czSortDef(['az','za'],'az')]; },
    match:function(d,q){ return ecoHas(d.name+' '+(d.from||''),q); },
    ok:function(c,d){ var t=fbV(c,'type'), f=fbA(c,'from'); return (!t||attIsPdf(d.att)===(t==='pdf'))&&(!f.length||f.indexOf(d.from)>=0); },
    date:function(d){ return d.createdAt||''; }, cost:function(){ return 0; } },
  ref:{one:'ingrédient',all:function(){ return refList(); }, name:function(r){ return r.data.name; },
    defs:function(L){ return [
      {k:'cat',title:'Catégories',multi:true,search:true,opts:fbCountOpts(L,function(r){ return r.data.cat||'Autre'; }).map(function(o){ o.html=catDot(o.v)+esc(o.l); return o; })}, czAlgDef('ingrédients'), czSortDef(['az','za','cheap','dear'],'az')]; },
    match:function(r,q){ return ecoScore(r.data.name,ecoNorm(r.data.name+' '+(r.data.cat||'')),ecoWords(q))>=0; },
    ok:function(c,r){ var g=fbA(c,'cat'), a=fbA(c,'alg'); return (!g.length||g.indexOf(r.data.cat||'Autre')>=0)&&!a.some(function(x){ return (r.data.allergens||[]).indexOf(x)>=0; }); },
    date:function(){ return ''; }, cost:function(r){ return refBP(r.data)||0; } }
};
function czName(kind,x){ return String((CZK[kind].name?CZK[kind].name(x):x.name)||''); }

// ── moteur : texte + filtres + lettre + tri ; ctx = une barre de recherche ──
var CZC={};
// o = {q,box,active : identifiants ; kind : type ou fonction ; list : fonction ; render ; noSort}
function czReg(ctx,o){
  CZC[ctx]=o; o.q=o.q||ctx+'-q'; o.box=o.box||ctx+'-filters'; o.active=o.active||ctx+'-active'; o.az=ctx+'-az';
  fbReg(ctx,{box:o.box,active:o.active,q:o.q,render:function(){ o.render(); },onReset:function(){ fbS(ctx).letter=''; if(o.onReset) o.onReset(); },
    defs:function(){ var d=CZK[czKind(ctx)].defs(czList(ctx)); return o.noSort?d.filter(function(x){ return x.k!=='sort'; }):d; }});
}
function czKind(ctx){ var k=CZC[ctx].kind; return typeof k==='function'?k():k; }
function czList(ctx){ var o=CZC[ctx]; return o.list?o.list():CZK[czKind(ctx)].all(); }
function czBar(ctx,ph,val){
  var o=CZC[ctx];
  return '<label class="cn-srch bp-srch"><input id="'+o.q+'" type="search" placeholder="'+(ph||'Rechercher …')+'" value="'+esc(val||'')+'" oninput="CZC[\''+ctx+'\'].render()" autocomplete="off" enterkeyhint="search">'+
    '<span class="cn-srch-x" onclick="czClear(\''+ctx+'\')" title="Effacer">'+ic('x')+'</span>'+ic('search')+'</label>'+
    '<div class="cn-az cz-az" id="'+o.az+'"></div><div class="cn-filters bp-filters" id="'+o.box+'"></div><div class="cn-active" id="'+o.active+'" style="display:none"></div>';
}
function czClear(ctx){ var i=document.getElementById(CZC[ctx].q); if(i){ i.value=''; i.focus(); } CZC[ctx].render(); }
function czReset0(ctx){ var S=fbS(ctx); S.v={}; S.open=''; S.letter=''; }
function czLetter(ctx,l){ var S=fbS(ctx); S.letter=S.letter===l?'':l; CZC[ctx].render(); }
function czLetOf(n){ var c=normTxt(n).replace(/^[^a-z0-9]+/,'').charAt(0).toUpperCase(); return /[A-Z]/.test(c)?c:'#'; }
function czRun(ctx){
  var o=CZC[ctx], kind=czKind(ctx), K=CZK[kind], S=fbS(ctx), q=((document.getElementById(o.q)||{}).value||'').trim();
  var defs=FB_CFG[ctx].defs(), sd=defs.find(function(d){ return d.k==='sort'; });
  if(sd&&!sd.opts.some(function(x){ return x.v===S.v.sort; })) S.v.sort=sd.def;
  var list=czList(ctx).filter(function(x){ return (!q||K.match(x,q))&&K.ok(ctx,x); });
  // lettres
  var has={}; list.forEach(function(x){ has[czLetOf(czName(kind,x))]=1; });
  if(S.letter&&!has[S.letter]) S.letter='';
  var az=document.getElementById(o.az);
  if(!az){ var inp=document.getElementById(o.q), lab=inp&&inp.closest('label'); if(lab){ az=document.createElement('div'); az.id=o.az; az.className='cn-az cz-az'; lab.parentNode.insertBefore(az,lab.nextSibling); } }
  if(az) az.innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(has['#']?['#']:[]).map(function(l){ return '<button type="button" class="cn-l'+(S.letter===l?' on':'')+(has[l]?'':' off')+'"'+(has[l]?'':' disabled')+' onclick="czLetter(\''+ctx+'\',\''+l+'\')">'+l+'</button>'; }).join('')+
    '<button type="button" class="cn-l cn-l0'+(S.letter?'':' on')+'" onclick="czLetter(\''+ctx+'\',\'\')" title="Toutes les lettres" aria-label="Toutes les lettres">'+ic('refresh')+'</button>';
  if(S.letter) list=list.filter(function(x){ return czLetOf(czName(kind,x))===S.letter; });
  // tri
  var s=S.v.sort||'az', cmp=function(a,b){ return czName(kind,a).localeCompare(czName(kind,b),'fr',{sensitivity:'base'}); };
  if(s==='za') list.sort(function(a,b){ return cmp(b,a); });
  else if(s==='new') list.sort(function(a,b){ return String(K.date(b)).localeCompare(String(K.date(a))); });
  else if(s==='old') list.sort(function(a,b){ return String(K.date(a)).localeCompare(String(K.date(b))); });
  else if(s==='cheap'||s==='dear'){ var c=new Map(); list.forEach(function(x){ c.set(x,K.cost(x)||0); }); list.sort(function(a,b){ return s==='cheap'?c.get(a)-c.get(b):c.get(b)-c.get(a); }); }
  else if(s==='use'){ var u=typeof catUseCount==='function'?catUseCount():{}; list.sort(function(a,b){ return (u[b.id]||0)-(u[a.id]||0)||cmp(a,b); }); }
  else { list.sort(cmp); if(q&&K.rank) list=ecoRank(list,q,K.rank); }
  fbRender(ctx);
  return list;
}
function czQ(ctx){ return ((document.getElementById(CZC[ctx].q)||{}).value||'').trim(); }
function czNone(ctx,txt){ return '<div class="empty-s cz-none">'+txt+(fbCount(ctx)||fbS(ctx).letter?' <button type="button" class="lnk" onclick="fbReset(\''+ctx+'\')">Effacer la recherche et les filtres</button>':'')+'</div>'; }

// ── cartes et lignes ──
function czRecCard(r,click,on,attr){
  var flat=flatten(r.id), nsub=(r.items||[]).filter(function(i){ return i.type==='recipe'; }).length, a=allergensOfFlat(flat), w=recWeight(r.id);
  return '<div class="rc cz-rc'+(on?' bk-s':'')+'"'+(attr||'')+' role="button" tabindex="0" onclick="'+click+'"><span class="bk-ckm" aria-hidden="true">'+ic('check')+'</span><div class="rc-body"><div class="rc-hd"><div class="rc-em">'+recThumb(r)+'</div>'+
    '<div style="min-width:0"><div class="rc-name">'+esc(r.name)+'</div><div class="rc-cat">'+esc(r.cat||'')+(nsub?' · '+ic('sub')+' '+nsub+' sous-recette'+(nsub>1?'s':''):'')+'</div></div></div>'+
    '<div class="rc-stats"><div class="rs"><span class="rs-v">'+(w>0?fKg(w):'Q.S.')+'</span><div class="rs-l">Poids</div></div><div class="rs"><span class="rs-v">'+fEur(recCostOf(r))+'</span><div class="rs-l">Coût TTC</div></div><div class="rs"><span class="rs-v">'+(r.items||[]).length+'</span><div class="rs-l">Compos.</div></div></div>'+
    '<div class="rc-alg">'+algChips(a.keys,'sm')+(a.unknown.length?'<span class="alg sm unk">'+a.unknown.length+' allergène'+(a.unknown.length>1?'s':'')+' ?</span>':'')+'</div></div></div>';
}
function czIngRow(i,click,on){ return '<div class="pi2 cz-i'+(on?' sel':'')+'" role="button" tabindex="0" onclick="'+click+'"><div><div class="pi2-n">'+esc(i.name)+'</div><div class="pi2-m">'+catDot(i.cat||'')+esc(i.cat||'')+' · '+unitLabel(i)+' · '+dispPrice(i)+'</div></div><span class="badge bd-g">'+esc(i.unit)+'</span></div>'; }
function czRow(icon,name,meta,end,click){ return '<div class="pi2 cz-i" role="button" tabindex="0" onclick="'+click+'"><span class="cz-ic">'+ic(icon)+'</span><div class="cz-t"><div class="pi2-n">'+esc(name)+'</div><div class="pi2-m">'+meta+'</div></div>'+(end||'')+'</div>'; }
var CZ_MORE={};
function czCards(ctx,list,card){
  var max=CZ_MORE[ctx]||60;
  return '<div class="cz-g">'+list.slice(0,max).map(card).join('')+'</div>'+(list.length>max?'<button type="button" class="btn btn-ghost btn-full cz-more" onclick="CZ_MORE[\''+ctx+'\']='+(max+120)+';CZC[\''+ctx+'\'].render()">Voir la suite ('+(list.length-max)+')</button>':'');
}

// ══ LES FENÊTRES QUI EXISTAIENT DÉJÀ ══════════════════════════════════
czReg('bing',{kind:'ing',q:'ing-s',render:function(){ filterIng(); }});
czReg('bring',{kind:'ing',q:'ring-s',box:'ring-filters',active:'ring-active',render:function(){ filterRIng(); }});
czReg('brec',{kind:'rec',q:'rec-mod-s',render:function(){ buildRecList(); }});
czReg('bsub',{kind:'rec',q:'subrec-s',list:function(){ return recipes.filter(function(r){ return r.id!==editRecId&&swpRecOk(r); }); },render:function(){ filterSubRec(); }});
filterIng=function(){
  var box=document.getElementById('ing-list'), emp=document.getElementById('ing-empty'); if(!box) return;
  var f=czRun('bing'); if(!ingredients.length){ box.innerHTML=''; emp.style.display='block'; return; } emp.style.display='none';
  box.innerHTML=f.length?bpGroup('ing',f,function(i){ return czIngRow(i,'pickIng(\''+i.id+'\')',selIng&&selIng.id===i.id); },czQ('bing')):czNone('bing','Aucun ingrédient trouvé.');
};
filterRIng=function(){
  var box=document.getElementById('ring-list'); if(!box) return; var f=czRun('bring');
  box.innerHTML=!ingredients.length?'<div class="empty-s cz-none">Catalogue vide — ajoutez des ingrédients</div>':f.length?bpGroup('ring',f,function(i){ return czIngRow(i,'pickRIng(\''+i.id+'\')',selRIng&&selRIng.id===i.id); },czQ('bring')):czNone('bring','Aucun ingrédient trouvé.');
};
buildRecList=function(){
  var box=document.getElementById('rec-list-m'); if(!box) return;
  if(document.getElementById('rec-pick').style.display==='none'){ return; }   // recette déjà choisie : la liste est cachée
  var f=czRun('brec'); box.innerHTML=f.length?czCards('brec',f,function(r){ return czRecCard(r,'pickRec(\''+r.id+'\')',selRec&&selRec.id===r.id); }):czNone('brec','Aucune recette trouvée.');
};
filterSubRec=function(){
  var box=document.getElementById('subrec-list-m'); if(!box) return; var f=czRun('bsub');
  box.innerHTML=f.length?czCards('bsub',f,function(r){ return czRecCard(r,'pickSubRec(\''+r.id+'\')',SR.sel&&SR.sel.id===r.id); }):czNone('bsub','Aucune recette trouvée.');
};

// ══ LA FENÊTRE DE RECHERCHE COMMUNE ═══════════════════════════════════
// czOpen({title, tabs:['rec','bon','doc','ing'], tab, only:{rec:fn}, onPick:function(type,id)})
var CZ={o:null,tab:'rec',bk:false,use:false,list:[]}, CZ_TABS={rec:['book','Recette'],bon:['bon','Bon'],doc:['pdf','Document'],ing:['box','Ingrédient']};
czReg('cz',{kind:function(){ return CZ.tab; },list:function(){ var l=CZK[CZ.tab].all(), f=CZ.o&&CZ.o.only&&CZ.o.only[CZ.tab]; return f?l.filter(f):l; },render:function(){ czRender(); }});
function czOpen(o){
  CZ.o=o; CZ.tab=o.tab||o.tabs[0]; CZ_MORE.cz=0; czReset0('cz');
  var m=document.getElementById('m-cz');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-cz"><div class="modal cz-m"><div class="m-grip"></div><div class="m-hdr"><h3 id="cz-title"></h3><button type="button" class="m-x" onclick="czClose()" aria-label="Fermer">'+ic('x')+'</button></div><div class="cz-top"><div class="seg cz-seg" id="cz-seg"></div>'+czBar('cz')+'</div><div class="m-body" id="cz-list"></div><div class="m-foot cz-foot" id="cz-foot" style="display:none"></div></div></div>';
    m=d.firstChild; document.body.appendChild(m);
    m.addEventListener('click',function(e){ if(e.target===m) czClose(); });
    // fermée par Échap ou autrement : on termine proprement le choix en cours
    new MutationObserver(function(){ if(m.classList.contains('show')) return; document.getElementById('cz-list').innerHTML=''; if(CZ.bk&&BKP.on) bkPickDone(); }).observe(m,{attributes:true,attributeFilter:['class']});
  }
  document.getElementById('cz-title').textContent=o.title||'Rechercher'; document.getElementById('cz-q').value='';
  m.classList.toggle('cz-wide',o.tabs.indexOf('rec')>=0);
  var ft=document.getElementById('cz-foot'); ft.style.display=o.foot?'':'none'; ft.innerHTML=o.foot||'';
  m.classList.add('show'); czRender(); document.getElementById('cz-list').scrollTop=0;
  if(isWide()) setTimeout(function(){ var i=document.getElementById('cz-q'); if(i) i.focus(); },60);
}
function czClose(){ var m=document.getElementById('m-cz'); if(m) m.classList.remove('show'); }
function czTab(t){ if(CZ.tab===t) return; CZ.tab=t; CZ_MORE.cz=0; czReset0('cz'); czRender(); document.getElementById('cz-list').scrollTop=0; }
function czPick(id){ var o=CZ.o, t=CZ.tab; czClose(); if(o&&o.onPick) o.onPick(t,id); }
function czRender(){
  var o=CZ.o, box=document.getElementById('cz-list'), seg=document.getElementById('cz-seg'); if(!o||!box) return;
  seg.style.display=o.tabs.length>1?'':'none'; seg.innerHTML=o.tabs.map(function(t){ return '<button type="button" class="'+(t===CZ.tab?'on':'')+'" onclick="czTab(\''+t+'\')">'+CZ_TABS[t][1]+'</button>'; }).join('');
  document.getElementById('cz-q').placeholder='Rechercher un'+(CZ.tab==='rec'?'e':'')+' '+CZK[CZ.tab].one+'…';
  var f=CZ.list=czRun('cz'), t=CZ.tab, click=function(id){ return 'czPick(\''+escJS(id)+'\')'; };
  if(!f.length){ box.innerHTML=czNone('cz',czList('cz').length?'Aucun résultat.':t==='rec'?'Aucune recette pour l’instant.':t==='bon'?'Aucun bon pour l’instant.':t==='doc'?'Aucun document dans l’appli.':'Catalogue vide.'); }
  else if(t==='rec') box.innerHTML=czCards('cz',f,function(r){ return CZ.bk?czRecCard(r,'bkPick(\''+r.id+'\')',bkpHas(r.id),' data-bk="'+r.id+'"'):czRecCard(r,click(r.id)); });
  else if(t==='ing') box.innerHTML=(fbS('cz').v.sort==='az'&&!czQ('cz')?czGroup(f):f).map(function(i){ return i.h!=null?'<div class="bp-h">'+catDot(i.h)+esc(i.h||'Sans catégorie')+'<span>'+i.n+'</span></div>':czIngRow(i,click(i.id)); }).join('');
  else if(t==='bon') box.innerHTML=f.map(function(b){ var n=(b.items||[]).length; return czRow('bon',b.name,fDate(b.date||'')+' · '+n+' article'+(n>1?'s':'')+' · '+fEur(orderCost(b)),'<span class="badge '+(b.status==='validated'?'bd-ok">Validé':'bd-d">Brouillon')+'</span>',click(b.id)); }).join('');
  else box.innerHTML=f.map(function(d){ return czRow(attIsPdf(d.att)?'pdf':'image',d.name,esc(d.from||'')+(d.att.size?' · '+attSize(d.att.size):''),'<span class="badge bd-g">'+(attIsPdf(d.att)?'PDF':'Image')+'</span>',click(d.key)); }).join('');
  if(CZ.bk&&BKP.on) bkPickSync();
}
function czGroup(list){
  var by={}, out=[]; if(list.length<6) return list; list.forEach(function(i){ (by[i.cat||'']=by[i.cat||'']||[]).push(i); });
  catAll('ing').forEach(function(c){ if(by[c]){ out.push({h:c,n:by[c].length}); out=out.concat(by[c]); } }); return out;
}

// ── choisir des recettes pour un bon, un livre ou un partage : dans la fenêtre ──
function czStartPick(kind){
  BKP.on=true; BKP.kind=kind; CZ.bk=true;
  czOpen({title:kind==='bon'?'Ajouter une recette au bon':kind==='share'?'Choisir mes recettes':'Ajouter des recettes au livre',tabs:['rec'],only:{rec:function(r){ return r.image!=='⊛'; }},
    foot:'<div class="cz-n"><span id="bkp-n"></span></div><button type="button" class="btn btn-ghost" id="bkp-all" onclick="bkPickAll()"></button><button type="button" class="btn btn-gold" onclick="bkPickDone()">'+ic('check')+' Terminer</button>'});
}
(function(){
  beStartPick=function(){ if(typeof curBon==='undefined'||!curBon) return; var m=document.getElementById('m-rec'); if(m&&m.classList.contains('show')) closeMod('m-rec'); czStartPick('bon'); };
  bkStartPick=function(){ var m=document.getElementById('m-bkrec'); if(m) closeMod('m-bkrec'); czStartPick('book'); };
  partPickRecs=function(){ czStartPick('share'); };
  bkPickBar=function(){};
  // « tout sélectionner » et le compteur portent sur la liste de la fenêtre
  var _f=recFiltered; recFiltered=function(){ return CZ.use?CZ.list.slice():_f.apply(this,arguments); };
  ['bkPickSync','bkPickAll'].forEach(function(n){ var _x=window[n]; window[n]=function(){ var was=CZ.use; CZ.use=CZ.bk; try{ return _x.apply(this,arguments); } finally { CZ.use=was; } }; });
  bkPickDone=function(){
    var k=BKP.kind; BKP.on=false; CZ.bk=false; czClose();
    if(k==='share'){ PICK.tab='rec'; partPickList(); return; }
    if(k==='bon'){ if(CUR!=='edit') goPage('edit'); try{ renderItems(); }catch(e){} return; }
    if(CUR==='livre') renderLivre(true); else { BK.keep=1; goPage('livre'); BK.keep=0; }
  };
  var _o=czOpen; czOpen=function(o){ if(!o.foot) CZ.bk=false; return _o(o); };

  // ── messagerie : joindre une recette, un bon, un document, un ingrédient ──
  chPickTab=function(t){
    CHAT.pick=null; chRenderPick();
    czOpen({title:'Joindre au message',tab:t,tabs:['rec','bon'].concat(CHAT.v14===false?[]:['doc'],['ing']),only:{rec:function(r){ return r.image!=='⊛'; }},
      onPick:function(k,id){ if(k==='bon') chAttachBon(id); else if(k==='doc') chAttachDoc(id); else chAttach(k,id); }});
  };
})();

// ══ CHANGER / AJOUTER UN ÉLÉMENT (éditeur, import, livre) ═════════════
czReg('swp',{kind:function(){ return SWP.tab||'ing'; },list:function(){ return SWP.tab==='rec'?recipes.filter(swpRecOk):CZK.ing.all(); },render:function(){ SWP.q=czQ('swp'); swpRender(); }});
(function(){
  var _o=swapOpen;
  swapOpen=function(o){
    SWP.tab=o.cur&&o.cur.type==='recipe'?'rec':'ing'; czReset0('swp'); CZ_MORE.swp=0;
    var m=document.getElementById('m-swap');
    if(!m){ _o(o); m=document.getElementById('m-swap'); m.querySelector('.modal').classList.add('cz-m'); m.classList.add('cz-wide'); m.querySelector('.swp-s').outerHTML='<div class="cz-top"><div class="seg cz-seg" id="swp-seg"></div>'+czBar('swp','Rechercher un ingrédient ou une recette…')+'</div>'; }
    m.querySelector('.m-hdr h3').textContent=o.title||'Changer l’ingrédient';
    return _o(o);
  };
})();
function swpTab(t){ SWP.tab=t; czReset0('swp'); swpRender(); }
swpRender=function(){
  var o=SWP.o, box=document.getElementById('swp-list'), seg=document.getElementById('swp-seg'); if(!o||!box||!seg) return;
  var q=czQ('swp'), cur=o.cur||{}, html='', f=czRun('swp'), rec=SWP.tab==='rec';
  var nR=recipes.filter(function(r){ return swpRecOk(r)&&(!q||ecoMatchRec(r,q)); }).length, nI=CZK.ing.all().filter(function(i){ return !q||ecoMatchIng(i,q); }).length;
  seg.innerHTML=[['ing','Ingrédients',nI],['rec','Sous-recettes',nR]].map(function(t){ return '<button type="button" class="'+((rec?'rec':'ing')===t[0]?'on':'')+'" onclick="swpTab(\''+t[0]+'\')">'+t[1]+' ('+t[2]+')</button>'; }).join('');
  if(!rec){
    if(o.allowNew&&!q) html+='<div class="swp-h">Nouveau</div>'+swpRow('',cur.type==='new','＋ Nouvel ingrédient « '+esc(o.name||'')+' »','Créé dans le catalogue à l’enregistrement','swp-new');
    if(!q&&o.name&&!fbCount('swp')&&!fbS('swp').letter){
      var sug=[]; try{ sug=findMatches(o.name).filter(function(x){ return !x.ing._imp; }).slice(0,5); }catch(e){}
      if(sug.length) html+='<div class="swp-h">Suggestions pour « '+esc(o.name)+' »</div>'+sug.map(function(x){ return swpRow('ing:'+x.ing.id,cur.type==='ingredient'&&cur.id===x.ing.id,esc(x.ing.name),Math.round(x.score*100)+' % · '+esc(x.ing.cat||'')+' · '+dispPrice(x.ing)); }).join('')+'<div class="swp-h">Tout le catalogue</div>';
    }
    html+=f.map(function(i){ return swpRow('ing:'+i.id,cur.type==='ingredient'&&cur.id===i.id,esc(i.name),catDot(i.cat||'')+esc(i.cat||'')+' · '+dispPrice(i)); }).join('');
  } else if(f.length) html+=czCards('swp',f,function(r){ return czRecCard(r,'swpPick(\'rec:'+r.id+'\')',cur.type==='recipe'&&cur.id===r.id); });
  if(!f.length) html+=czNone('swp','Aucun résultat'+(q?' pour « '+esc(q)+' »':'')+'.')+(q&&(rec?nI:nR)?'<div class="cz-none"><button type="button" class="btn btn-ghost btn-sm" onclick="swpTab(\''+(rec?'ing':'rec')+'\')">Voir les '+(rec?nI+' ingrédient(s)':nR+' sous-recette(s)')+'</button></div>':'')+
    (o.allowNew&&q&&!rec?'<div class="cz-none"><button type="button" class="btn btn-ghost btn-sm" onclick="swpPick(\'new:\'+encodeURIComponent(SWP.q.trim()))">＋ Créer « '+esc(q)+' »</button></div>':'');
  box.innerHTML=html;
};
// livre : « Ajouter un ingrédient ou une sous-recette » ouvre la même fenêtre
function czBookAdd(id){
  var bke=id===undefined, rid=bke?BKE.id:id, prev=editRecId; editRecId=rid;
  swapOpen({title:'Ajouter à la recette',cur:{},name:'',allowNew:false,onPick:function(val){ var p=String(val).split(':'), t=p.shift()==='rec'?'recipe':'ingredient', ref=p.join(':'); if(bke) bkeAdd(t,ref); else bkiAdd(id,t,ref); }});
  var sw=document.getElementById('m-swap'), _c=swapClose; if(sw) document.body.appendChild(sw);
  swapClose=function(){ editRecId=prev; swapClose=_c; return _c.apply(this,arguments); };
}

// ══ CATALOGUE COMMUN, PARTAGE, FOURNISSEURS ═══════════════════════════
czReg('ref',{kind:'ref',render:function(){ REF.q=czQ('ref'); refRenderList(); },onReset:function(){ REF.q=''; }});
(function(){
  var _o=refOpen; refOpen=function(){ czReset0('ref'); return _o.apply(this,arguments); };
  refRenderList=function(){
    var box=document.getElementById('ref-list'); if(!box) return; if(!document.getElementById('ref-q')){ box.innerHTML=''; return; }
    var adm=typeof clIsAdmin==='function'&&clIsAdmin(), az=(fbS('ref').v.sort||'az')==='az'&&!czQ('ref');
    var list=czRun('ref').map(function(r){ return {r:r,m:refMatch(r)}; }).filter(function(o){ return REF.f==='all'||(REF.f==='new'&&!o.m)||(REF.f==='diff'&&o.m&&refDiff(o.r,o.m)&&refBP(o.r.data)>0); });
    if(az) list.sort(function(a,b){ return String(a.r.data.cat).localeCompare(String(b.r.data.cat),'fr')||a.r.data.name.localeCompare(b.r.data.name,'fr'); });
    if(!list.length){ box.innerHTML=refList().length?czNone('ref','Aucun ingrédient ici.'):''; return; }
    var cat=null;
    box.innerHTML=list.map(function(o){
      var d=o.r.data, bp=refBP(d), h='', act;
      if(az&&d.cat!==cat){ cat=d.cat; h='<div class="bp-h">'+catDot(cat)+esc(cat||'Autre')+'<span>'+list.filter(function(x){ return x.r.data.cat===cat; }).length+'</span></div>'; }
      if(!o.m) act='<button class="btn btn-gold btn-sm" onclick="refAddOne(\''+o.r.id+'\')">'+ic('plus')+' Ajouter</button>';
      else if(refDiff(o.r,o.m)&&bp>0) act='<button class="btn btn-ghost btn-sm" onclick="refUpdOne(\''+o.r.id+'\')" title="Ton prix : '+esc(fEur(refBP(o.m)))+' / '+esc(o.m.unit||'kg')+'">'+ic('refresh')+' Prendre ce prix</button>';
      else act='<span class="ref-ok">'+ic('check')+' Déjà chez toi</span>';
      return h+'<div class="ref-r pi2"><div class="ref-i"><div class="pi2-n">'+esc(d.name)+'</div><div class="pi2-m">'+catDot(d.cat||'')+esc(d.cat||'Autre')+' · '+(bp>0?fEur(bp)+' / '+esc(d.unit||'kg'):'sans prix')+
        (o.m&&refDiff(o.r,o.m)&&bp>0?' · <span class="ref-was">toi : '+fEur(refBP(o.m))+' / '+esc(o.m.unit||'kg')+'</span>':'')+'</div></div><div class="ref-a">'+act+(adm?'<button class="cat-d" onclick="refRemove(\''+o.r.id+'\')" title="Retirer du catalogue commun" aria-label="Retirer du catalogue commun">'+ic('x')+'</button>':'')+'</div></div>';
    }).join('');
  };
})();
czReg('pick',{kind:function(){ return PICK.tab==='bon'?'bon':PICK.tab==='rec'?'rec':'doc'; },q:'pk-q',box:'pk-filters',active:'pk-active',
  list:function(){ var t=PICK.tab; return t==='bon'?orders.slice():t==='rec'?[]:pkDocs().filter(function(d){ return attIsPdf(d.att)===(t==='pdf'); }); },
  render:function(){ PICK.q=czQ('pick'); partPickList(); },onReset:function(){ PICK.q=''; }});
czReg('supa',{kind:'ing',noSort:true,render:function(){ filterSupAssign(); }});
filterSupAssign=function(){ var ok={}; czRun('supa').forEach(function(i){ ok[i.id]=1; }); document.querySelectorAll('#supas-list .pi2').forEach(function(e){ e.style.display=ok[e.querySelector('input').value]?'':'none'; }); };
(function(){ var _o=openSupAssign; openSupAssign=function(){ czReset0('supa'); var r=_o.apply(this,arguments); if(document.getElementById('supa-q')) filterSupAssign(); return r; }; })();

// ══ PAGE BONS : même barre que la page Recettes ═══════════════════════
czReg('bonp',{kind:'bon',q:'bon-srch',render:function(){ renderBons(); }});
