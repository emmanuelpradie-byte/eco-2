// ══ PETITES CORRECTIONS D'INTERFACE ═══════════════════════════════════
// - bouton + flottant : toujours à jour, quelle que soit la page (Livre compris)
// - téléphone : le bouton d'action de l'en-tête ne garde que son icône, pour
//   que le titre de la page reste lisible (« Livre », « Catalogue »…)
// - boutons « fermer » / « retour » sans nom : nommés pour les lecteurs d'écran
(function(){
  var _gp=goPage;
  goPage=function(p){ var r=_gp.apply(this,arguments); try{ if(typeof uxFab==='function') uxFab(CUR); }catch(e){} return r; };
  if(typeof bkOpen==='function'){ var _bo=bkOpen; bkOpen=function(){ var r=_bo.apply(this,arguments); try{ uxFab('livre-edit'); }catch(e){} return r; }; }

  var narrow=window.matchMedia?matchMedia('(max-width: 430px)'):null;
  function tbCompact(){
    var act=document.getElementById('tb-act'); if(!act) return;
    var on=!!(narrow&&narrow.matches);
    act.querySelectorAll('.tbtn').forEach(function(b){
      if(on){
        if(!b.getAttribute('data-lbl')){ var t=b.textContent.replace(/[＋+]/g,'').trim(); if(!t) return; b.setAttribute('data-lbl',t); if(!b.getAttribute('aria-label')) b.setAttribute('aria-label',t); if(!b.title) b.title=t; }
        if(!b.querySelector('svg')){ b.innerHTML=ic('plus')+'<span class="tb-lbl">'+esc(b.getAttribute('data-lbl'))+'</span>'; }
        else if(!b.querySelector('.tb-lbl')){ [].slice.call(b.childNodes).forEach(function(n){ if(n.nodeType===3&&n.textContent.trim()){ var s=document.createElement('span'); s.className='tb-lbl'; s.textContent=n.textContent.replace(/[＋+]/g,'').trim(); b.replaceChild(s,n); } }); }
      }
      b.classList.toggle('tb-ico',on);
    });
  }
  function names(root){
    (root||document).querySelectorAll('.m-x:not([aria-label]),.ch-pb-x:not([aria-label])').forEach(function(b){ b.setAttribute('aria-label','Fermer'); if(!b.title) b.title='Fermer'; });
    var bk=document.getElementById('tb-back'); if(bk&&!bk.getAttribute('aria-label')){ bk.setAttribute('aria-label','Retour'); bk.title='Retour'; }
  }
  var T=null;
  function tick(){ T=null; try{ tbCompact(); names(); }catch(e){} }
  try{
    new MutationObserver(function(){ if(!T) T=setTimeout(tick,60); }).observe(document.body,{childList:true,subtree:true});
    if(narrow&&narrow.addEventListener) narrow.addEventListener('change',tick);
  }catch(e){}
  setTimeout(tick,300);
})();
