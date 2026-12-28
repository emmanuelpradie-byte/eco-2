// ══ PARTAGE : QUI VOIT CE DOSSIER ? ═══════════════════════════════════
// L'auteur d'un dossier (ou un administrateur) choisit les membres qui le
// voient. La règle est appliquée par le serveur (table share_viewers) :
// un membre non choisi ne reçoit ni le contenu ni le nom du dossier.
// Pas de réglage = tous les membres. Le catalogue commun suit la même règle.
var PV_REF='00000000-0000-0000-0000-000000000000';
var PV={o:null,users:null};
function pvGet(owner,folder){ return (CLOUD.viewers||[]).find(function(v){ return v.owner===owner&&v.folder===folder; })||null; }
function pvCan(owner){ return typeof clActive==='function'&&clActive()&&(owner===clUid()||clIsAdmin()); }
function pvLabel(users){ return !users?'Tous les membres':!users.length?'Personne d’autre':users.length+' membre'+(users.length>1?'s':''); }
function pvText(owner,folder){ var v=pvGet(owner,folder); return pvLabel(v&&v.users); }
function pvSet(owner,folder,users){
  return clRpc('set_share_viewers',{p_owner:owner,p_folder:folder,p_users:users}).then(function(){
    CLOUD.viewers=(CLOUD.viewers||[]).filter(function(v){ return !(v.owner===owner&&v.folder===folder); }); if(users) CLOUD.viewers.push({owner:owner,folder:folder,users:users});
  });
}
// o = {owner, folder, title, users (réglage de départ), cb (dossier pas encore créé : rien n'est envoyé)}
function pvOpen(o){
  var ov=document.getElementById('m-pv'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-pv'; }
  document.body.appendChild(ov);                       // toujours au-dessus de la fenêtre du dossier
  var cur=o.users!==undefined?o.users:(pvGet(o.owner,o.folder)||{}).users||null, sel={}; (cur||[]).forEach(function(id){ sel[id]=1; });
  PV.o=Object.assign({},o,{some:!!cur,sel:sel,q:''});
  ov.innerHTML='<div class="modal pv-m" role="dialog" aria-modal="true" aria-labelledby="pv-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="pv-t">Qui voit « '+esc(o.title||o.folder)+' » ?</h3><button type="button" class="m-x" onclick="pvClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
    '<div class="m-body" id="pv-b"></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="pvClose()">Annuler</button><button type="button" class="btn btn-gold btn-full" id="pv-ok" onclick="pvSave()"></button></div></div>';
  pvRender(); openMod('m-pv');
  clRpc('chat_users',{}).then(function(u){ PV.users=(u||[]).slice().sort(function(a,b){ return a.name.localeCompare(b.name,'fr',{sensitivity:'base'}); }); if(PV.o) pvList(); },function(e){ if(!PV.users&&PV.o){ PV.o.err=e.message||String(e); pvList(); } });
}
function pvClose(){ closeMod('m-pv'); PV.o=null; }
function pvMode(some){ PV.o.some=some; pvRender(); }
function pvRender(){
  var o=PV.o, b=document.getElementById('pv-b'); if(!o||!b) return;
  function opt(some,t,s){ var on=o.some===some; return '<button type="button" class="pv-o'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" onclick="pvMode('+some+')"><span class="pv-tx"><b>'+t+'</b><small>'+s+'</small></span><span class="pk-ck">'+ic('check')+'</span></button>'; }
  b.innerHTML='<div class="pv-os" role="radiogroup" aria-label="Qui voit ce dossier">'+opt(false,'Tous les membres','Chaque compte de l’appli le voit')+opt(true,'Seulement les personnes choisies','Les autres ne voient ni le dossier ni son contenu')+'</div>'+
    (o.some?'<div class="pv-top"><input class="fi" id="pv-q" type="search" placeholder="Chercher un membre…" aria-label="Chercher un membre" value="'+esc(o.q)+'" oninput="PV.o.q=this.value;pvList()"><button type="button" class="btn btn-ghost btn-sm" id="pv-all" onclick="pvAll()"></button></div><div class="pk-gb flat pv-l" id="pv-l"></div>':'')+
    '<div class="pv-note">'+ic('info')+'<span>Les administrateurs voient toujours tous les dossiers. Une recette déjà copiée par quelqu’un reste chez lui.</span></div>';
  pvList();
}
function pvPeople(){ var o=PV.o; return (PV.users||[]).filter(function(u){ return u.id!==o.owner; }); }
function pvCount(){ var o=PV.o; return Object.keys(o.sel).filter(function(k){ return o.sel[k]; }).length; }
function pvFoot(){
  var o=PV.o, b=document.getElementById('pv-ok'), n=pvCount(); if(!b) return;
  b.textContent=o.some?(n?'Montrer à '+n+' membre'+(n>1?'s':''):'Ne montrer à personne'):'Montrer à tous';
  var a=document.getElementById('pv-all'), L=pvPeople(); if(a){ var all=L.length&&L.every(function(u){ return o.sel[u.id]; }); a.textContent=all?'Tout décocher':'Tout cocher'; a.setAttribute('data-v',all?'0':'1'); a.disabled=!L.length; }
}
function pvList(){
  var o=PV.o, l=document.getElementById('pv-l'); if(!o) return; pvFoot(); if(!l) return;
  if(!PV.users){ l.innerHTML='<div class="pk-none">'+(o.err?esc(o.err):'Chargement des membres…')+'</div>'; return; }
  var q=normTxt(o.q), L=pvPeople().filter(function(u){ return !q||ecoHas(u.name,q); });
  l.innerHTML=L.length?L.map(function(u){ var on=!!o.sel[u.id];
    return '<label class="pk-it'+(on?' on':'')+'"><input type="checkbox"'+(on?' checked':'')+' onchange="pvTog(this,\''+escJS(u.id)+'\')"><span class="pv-av">'+esc((u.name||'?').charAt(0).toUpperCase())+'</span><span class="pk-tx"><b>'+esc(u.name)+'</b></span><span class="pk-ck">'+ic('check')+'</span></label>'; }).join(''):'<div class="pk-none">Aucun membre trouvé</div>';
}
function pvTog(el,id){ PV.o.sel[id]=el.checked?1:0; el.parentNode.classList.toggle('on',el.checked); pvFoot(); }
function pvAll(){ var v=document.getElementById('pv-all').getAttribute('data-v')==='1'?1:0; pvPeople().forEach(function(u){ PV.o.sel[u.id]=v; }); pvList(); }
function pvSave(){
  var o=PV.o, users=o.some?Object.keys(o.sel).filter(function(k){ return o.sel[k]; }):null, b=document.getElementById('pv-ok');
  if(o.cb){ pvClose(); o.cb(users); return; }
  b.disabled=true;
  pvSet(o.owner,o.folder,users).then(function(){
    pvClose(); pvPick(); if(CUR==='partage') renderPartage();
    toast('« '+(o.title||o.folder)+' » : '+(users?(users.length?'visible par '+pvLabel(users):'visible par toi seul et les administrateurs'):'visible par tous les membres'),'ok');
  },function(e){ b.disabled=false; toast(e.message||String(e),'err'); });
}
function pvFolder(owner,folder){ pvOpen({owner:owner,folder:folder}); }
function pvCatalogue(){ pvOpen({owner:PV_REF,folder:'',title:'Catalogue commun'}); }
function pvBtn(owner,folder,cls){ return pvCan(owner)?'<button type="button" class="btn btn-ghost btn-sm'+(cls?' '+cls:'')+'" onclick="'+(owner===PV_REF?'pvCatalogue()':'pvFolder(\''+escJS(owner)+'\',\''+escJS(folder)+'\')')+'">'+ic('eye')+' Qui le voit : '+esc(pvText(owner,folder))+'</button>':''; }

// ── dans la fenêtre d'un de mes dossiers (nouveau ou existant) ──
function pvPick(){
  var e=document.getElementById('pk-view'); if(!e) return;
  var v=PICK.view!==undefined?PICK.view:(pvGet(clUid(),PICK.folder)||{}).users||null;
  e.innerHTML=ic('eye')+'<span>Visible par <b>'+esc(pvLabel(v))+'</b></span><em>Changer</em>';
}
function pvPickGo(){
  if(!PICK.isNew) return pvFolder(clUid(),PICK.folder);
  pvOpen({owner:clUid(),folder:PICK.folder,users:PICK.view!==undefined?PICK.view:undefined,cb:function(u){ PICK.view=u; pvPick(); }});
}
(function(){
  var _p=partPick; partPick=function(){
    var r=_p.apply(this,arguments), t=document.getElementById('pk-tabs');
    if(t&&typeof clActive==='function'&&clActive()){ t.insertAdjacentHTML('beforebegin','<button type="button" class="pv-row" id="pk-view" onclick="pvPickGo()"></button>'); pvPick(); }
    return r;
  };
  // dossier vidé ou retiré : le réglage n'est effacé qu'une fois le contenu retiré du serveur
  function clear(f){
    var me=clUid(); if(!pvGet(me,f)||partMyFolders().some(function(x){ return x.name===f; })) return;
    clSync().then(function(){
      if(CLOUD.status!=='ok'||Object.keys(CLOUD.st.queue).length) return;
      return clSharedRefresh().then(function(){ if(sharedList().some(function(x){ return x.owner===me&&(x.data.folder||'')===f; })) return; return pvSet(me,f,null); });
    }).catch(function(e){ console.warn(e); });
  }
  var _s=partPickSave, busy=false; partPickSave=function(){
    var f=PICK.folder, a=arguments, some=Object.keys(PICK.sel).some(function(k){ return PICK.sel[k]; });
    if(PICK.isNew&&some&&PICK.view!==undefined){            // d'abord qui le voit, ensuite seulement le contenu
      if(busy) return; busy=true;
      pvSet(clUid(),f,PICK.view).then(function(){ busy=false; _s.apply(null,a); },function(e){ busy=false; toast('Dossier pas encore partagé : '+(e.message||e),'err'); });
      return;
    }
    var r=_s.apply(this,a); clear(f); return r;
  };
  var _x=partStopFolder; partStopFolder=function(f){ var r=_x.apply(this,arguments); clear(f); return r; };
})();
