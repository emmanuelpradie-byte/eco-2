// ══ RECHERCHE D'INGRÉDIENTS : LA MÊME PARTOUT ═══════════════════════════
// La fenêtre « Ingrédient de la recette » (éditeur de recette) utilise la
// même recherche et les mêmes filtres que « Ajouter un ingrédient » du bon
// d'économat : moteur commun d'eco.js, classement par pertinence, filtres
// catégories / fournisseurs / allergènes / tri.
fbReg('bring',{box:'ring-filters',active:'ring-active',q:'ring-s',render:function(){ filterRIng(); },onReset:function(){},defs:function(){ return FB_CFG.bing.defs(); }});
fbS('bring').v.sort='az';
filterRIng=function(){
  var box=document.getElementById('ring-list'); if(!box) return;
  var q=((document.getElementById('ring-s')||{}).value||'').trim(), sp=fbA('bring','sup'), a=fbA('bring','alg');
  var f=ingredients.filter(function(i){
    if(i._imp) return false;
    if(q&&!ecoMatchIng(i,q)) return false;
    if(!bpCatOk('ring',i)) return false;
    if(sp.length){ var k=(typeof supById==='function'&&supById(i.supplierId))?i.supplierId:'__none__'; if(sp.indexOf(k)<0) return false; }
    if(a.length&&a.some(function(x){ return (i.allergens||[]).indexOf(x)>=0; })) return false;
    return true;
  });
  bpSort('ring',f,function(i){ return i.price; }); f=ecoRank(f,q,'ing');
  fbRender('bring');
  if(!ingredients.length){ box.innerHTML='<div class="empty-s" style="padding:8px 2px">Catalogue vide — ajoutez des ingrédients</div>'; return; }
  box.innerHTML=f.length?bpGroup('ring',f,function(i){
    return '<div class="pi2'+(selRIng&&selRIng.id===i.id?' sel':'')+'" onclick="pickRIng(\''+i.id+'\')"><div><div class="pi2-n">'+esc(i.name)+'</div><div class="pi2-m">'+catDot(i.cat||'')+esc(i.cat||'')+' · '+unitLabel(i)+' · '+dispPrice(i)+'</div></div><span class="badge bd-g">'+esc(i.unit)+'</span></div>';
  },q):'<div class="empty-s" style="padding:8px 2px">Aucun ingrédient trouvé'+(fbCount('bring')?' — <button class="lnk" onclick="fbReset(\'bring\')">effacer les filtres</button>':'')+'</div>';
};
