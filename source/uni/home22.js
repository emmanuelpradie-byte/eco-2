// ══ MENU DU TÉLÉPHONE : 4 BOUTONS + « PLUS » ══════════════════════════
function navMore(){
  function vis(id){ var e=document.getElementById(id); return !!e&&e.style.display!=='none'; }
  var un=0; try{ un=chUnread(); }catch(e){}
  var L=[]; if(vis('nav-chat')) L.push(['chat','chat','Messages',un?(un>9?'9+':un):'']);
  if(vis('nav-livre')) L.push(['livre','list','Livre','']);
  L.push(['partage','users','Partage',''],['fournisseurs','truck','Fournisseurs','']);
  if(vis('nav-admin')) L.push(['admin','shield','Administration','']);
  L.push(['backup','settings','Réglages',typeof backupDue==='function'&&backupDue()?'!':'']);
  var m=document.getElementById('m-more');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-more"><div class="modal" style="max-width:480px"><div class="m-grip"></div><div class="m-hdr"><h3>Plus</h3><button type="button" class="m-x" onclick="closeMod(\'m-more\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="more-b"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); m.addEventListener('click',function(e){ if(e.target===m) closeMod('m-more'); }); }
  document.getElementById('more-b').innerHTML='<div class="mo-g">'+L.map(function(x){ return '<button type="button" class="mo-b'+(CUR===x[0]?' on':'')+'" onclick="closeMod(\'m-more\');goPage(\''+x[0]+'\')"><span class="mo-i">'+ic(x[1])+(x[3]?'<i>'+x[3]+'</i>':'')+'</span>'+x[2]+'</button>'; }).join('')+'<button type="button" class="mo-b" onclick="closeMod(\'m-more\');instPage()"><span class="mo-i">'+ic('download')+'</span>Télécharger l’appli</button></div>'+
    '<div class="mo-l"><button type="button" class="lnk" onclick="closeMod(\'m-more\');newsOpen(true)">'+ic('star')+' Quoi de neuf</button><button type="button" class="lnk" onclick="closeMod(\'m-more\');onbOpen()">'+ic('info')+' Présentation de l’appli</button></div>';
  m.classList.add('show');
}
function navBadge(){
  var b=document.getElementById('bnd-plus'), p=document.getElementById('bn-plus'); if(!b) return;
  var un=0; try{ var e=document.getElementById('bn-chat'); un=e&&e.style.display!=='none'?chUnread():0; }catch(e){}
  var due=false; try{ due=backupDue(); }catch(e){}
  b.textContent=un?(un>9?'9+':un):'!'; b.classList.toggle('on',!!(un||due)); b.classList.toggle('warn',!un&&due);
  p.setAttribute('aria-label','Plus'+(un?', '+un+' message'+(un>1?'s':'')+' non lu'+(un>1?'s':''):''));
}
(function(){
  var MAIN=['home','bons','edit','recettes','rec-edit','rec-import','catalogue'];
  var _g=goPage; goPage=function(p){ var r=_g.apply(this,arguments), e=document.getElementById('bn-plus'); if(e){ var on=MAIN.indexOf(p)<0; e.classList.toggle('on',on); if(on) e.setAttribute('aria-current','page'); else e.removeAttribute('aria-current'); } navBadge(); return r; };
  var _u=updBadges; updBadges=function(){ var r=_u.apply(this,arguments); navBadge(); return r; };
  if(typeof chBadge==='function'){ var _c=chBadge; chBadge=function(){ var r=_c.apply(this,arguments); navBadge(); return r; }; }
})();

// ══ ACCUEIL PERSONNALISABLE ═══════════════════════════════════════════
var HM_BLOCKS=[['h-gsb','Rechercher partout'],['h-today','Aujourd’hui'],['h-qa','Raccourcis'],['h-cur','Bon en cours'],['h-week','Coût de la semaine'],['h-todo','Ingrédients sans prix'],['h-recrec','Recettes récentes'],['h-dl','Télécharger'],['h-fav','Favoris'],['h-price','Variations de prix'],['h-last','Derniers bons']];
function hmCfg(){
  var c=null; try{ c=JSON.parse(LS.getItem('v4_home')||'null'); }catch(e){}
  var ids=HM_BLOCKS.map(function(b){ return b[0]; }), o=(c&&Array.isArray(c.o)?c.o:[]).filter(function(x){ return ids.indexOf(x)>=0; });
  // un bloc ajouté par une mise à jour garde sa place d'origine
  ids.forEach(function(x,i){ if(o.indexOf(x)<0){ var prev=i?o.indexOf(ids[i-1]):-1; o.splice(prev+1,0,x); } });
  return {o:o,h:(c&&Array.isArray(c.h)?c.h:[]).filter(function(x){ return ids.indexOf(x)>=0; })};
}
function hmSet(c){ try{ LS.setItem('v4_home',JSON.stringify(c)); }catch(e){} hmApply(); hmRows(); }
function hmApply(){
  var g=document.getElementById('h-grid'); if(!g) return; var c=hmCfg();
  var want=c.o.map(function(id){ return document.getElementById(id); }).filter(Boolean);
  want.forEach(function(e){ var id=e.id; e.classList.toggle('hm-hide',c.h.indexOf(id)>=0); if(['h-gsb','h-today','h-qa','h-last'].indexOf(id)>=0) e.classList.add('h-full'); });
  var cur=[].slice.call(g.children); if(cur.length!==want.length||cur.some(function(e,i){ return e!==want[i]; })) want.forEach(function(e){ g.appendChild(e); });
  var b=document.getElementById('h-perso');
  if(!b){ b=document.createElement('button'); b.type='button'; b.id='h-perso'; b.className='btn btn-ghost btn-sm h-perso'; b.setAttribute('onclick','hmOpen()'); b.innerHTML=ic('settings')+' Personnaliser l’accueil'; g.parentNode.appendChild(b); }
}
function hmOpen(){
  var m=document.getElementById('m-home');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-home"><div class="modal" style="max-width:460px"><div class="m-grip"></div><div class="m-hdr"><h3>Personnaliser l’accueil</h3><button type="button" class="m-x" onclick="closeMod(\'m-home\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body"><div class="bp-n" style="margin:0 0 8px">Coche ce que tu veux voir, et change l’ordre avec les flèches.</div><div id="hm-rows"></div></div><div class="m-foot"><button type="button" class="btn btn-ghost" onclick="hmReset()">Remettre comme avant</button><button type="button" class="btn btn-gold" onclick="closeMod(\'m-home\')">Terminé</button></div></div></div>'; m=d.firstChild; document.body.appendChild(m); m.addEventListener('click',function(e){ if(e.target===m) closeMod('m-home'); }); }
  hmRows(); m.classList.add('show');
}
function hmRows(){
  var box=document.getElementById('hm-rows'); if(!box) return; var c=hmCfg(), names={}; HM_BLOCKS.forEach(function(b){ names[b[0]]=b[1]; });
  box.innerHTML=c.o.map(function(id,i){ var n=names[id], on=c.h.indexOf(id)<0;
    return '<div class="hm-r'+(on?'':' off')+'"><label><input type="checkbox" '+(on?'checked':'')+' onchange="hmTog(\''+id+'\')"><span>'+n+'</span></label>'+
      '<button type="button" id="hm-u-'+id+'" onclick="hmMove(\''+id+'\',-1)" aria-label="Monter « '+n+' »" '+(i?'':'disabled')+'>'+'<span class="hm-up">'+ic('chev-down')+'</span></button><button type="button" id="hm-d-'+id+'" onclick="hmMove(\''+id+'\',1)" aria-label="Descendre « '+n+' »" '+(i<c.o.length-1?'':'disabled')+'>'+ic('chev-down')+'</button></div>'; }).join('');
}
function hmTog(id){ var c=hmCfg(), k=c.h.indexOf(id); if(k>=0) c.h.splice(k,1); else c.h.push(id); hmSet(c); }
function hmMove(id,d){ var c=hmCfg(), i=c.o.indexOf(id), j=i+d; if(i<0||j<0||j>=c.o.length) return; c.o[i]=c.o[j]; c.o[j]=id; hmSet(c); var b=document.getElementById('hm-'+(d<0?'u-':'d-')+id); if(b&&!b.disabled) b.focus(); }
function hmReset(){ hmSet({o:[],h:[]}); toast('Accueil d’origine remis','ok'); }
(function(){ var _h=renderHome; renderHome=function(){ var r=_h.apply(this,arguments); try{ hmApply(); }catch(e){ console.warn(e); } return r; }; })();

// ══ PREMIÈRE OUVERTURE GUIDÉE ═════════════════════════════════════════
// Une seule fois, pour les comptes créés après cette mise à jour.
var ONB={i:0,wait:true,n:0}, ONB_SINCE=Date.parse('2026-12-22T00:00:00Z');
function onbSteps(){
  var nm=''; try{ nm=(loadProfile().name||'').trim(); }catch(e){}
  return [
    {ic:'home',t:'Bienvenue'+(nm?' '+nm:''),p:'Économat Pro garde tes recettes, tes bons et ton catalogue au même endroit. Tout est enregistré dans ton compte : tu les retrouves sur ton téléphone et sur ton ordinateur.'},
    {ic:'book',t:'Tes recettes',p:'Crée une recette, ou importe une fiche (PDF, photo ou Excel). Le coût, les allergènes et les pourcentages boulanger se calculent tout seuls.'},
    {ic:'bon',t:'Tes bons d’économat',p:'Choisis les recettes à produire : le bon additionne les ingrédients et calcule le coût. Tu peux garder un bon comme modèle et le refaire en un geste.'},
    {ic:'users',t:'Avec les autres',p:'Partage une recette et discute dans la messagerie. Active les notifications pour être prévenu quand on t’écrit.',push:true}
  ];
}
function onbPushHTML(){
  var st=typeof PUSH!=='undefined'?PUSH.st:null;
  if(st==='on') return '<div class="onb-ok">'+ic('check-circle')+' Notifications activées</div>';
  if(st==='off') return '<button type="button" class="btn btn-ghost" onclick="pushEnable()">'+ic('bell')+' Activer les notifications</button>';
  if(st==='ios-install') return '<button type="button" class="btn btn-ghost" onclick="onbClose();pushSheet()">'+ic('bell')+' Activer sur iPhone : voir comment</button>';
  return '';
}
function onbPaint(){
  var S=onbSteps(), s=S[ONB.i], last=ONB.i===S.length-1;
  document.getElementById('onb-b').innerHTML='<div class="onb-i">'+ic(s.ic)+'</div><h2 tabindex="-1" id="onb-h">'+esc(s.t)+'</h2><p>'+esc(s.p)+'</p>'+(s.push?'<div id="onb-push">'+onbPushHTML()+'</div>':'')+
    '<div class="onb-d" aria-label="Écran '+(ONB.i+1)+' sur '+S.length+'">'+S.map(function(x,i){ return '<i class="'+(i===ONB.i?'on':'')+'"></i>'; }).join('')+'</div>';
  document.getElementById('onb-f').innerHTML=last?'<button type="button" class="btn btn-ghost" onclick="onbClose();goPage(\'rec-import\')">'+ic('upload')+' Importer une recette</button><button type="button" class="btn btn-gold" onclick="onbClose()">Commencer</button>'
    :'<button type="button" class="btn btn-ghost" onclick="'+(ONB.i?'onbGo(-1)':'onbClose()')+'">'+(ONB.i?'Retour':'Passer')+'</button><button type="button" class="btn btn-gold" onclick="onbGo(1)">Suivant</button>';
  if(s.push&&typeof pushRefresh==='function') pushRefresh().then(onbPush,function(){});
}
function onbPush(){ var e=document.getElementById('onb-push'); if(e) e.innerHTML=onbPushHTML(); }
function onbGo(d){ ONB.i=Math.max(0,Math.min(onbSteps().length-1,ONB.i+d)); onbPaint(); var h=document.getElementById('onb-h'); if(h) h.focus(); }
function onbOpen(){
  var m=document.getElementById('m-onb');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-onb"><div class="modal onb" style="max-width:440px" role="dialog" aria-modal="true" aria-labelledby="onb-h"><div class="m-grip"></div><div class="m-body" id="onb-b"></div><div class="m-foot" id="onb-f"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  ONB.i=0; onbPaint(); m.classList.add('show');
}
function onbClose(){ ONB.wait=false; var m=document.getElementById('m-onb'); if(m) m.classList.remove('show'); try{ LS.setItem('v4_onb',JSON.stringify(now())); LS.setItem('v4_news_seen',NEWS[0].id); }catch(e){} }
// vrai tant qu'on ne sait pas encore si la présentation doit s'ouvrir (« Quoi de neuf » attend)
function onbPending(){ return ONB.wait; }
function onbAuto(){
  try{
    if(!ONB.wait) return;
    if(LS.getItem('v4_onb')||(navigator.webdriver&&!window.ONB_FORCE)){ ONB.wait=false; return; }
    if(++ONB.n>200){ ONB.wait=false; return; }
    if(document.documentElement.classList.contains('gated')||!clActive()||!CLOUD.me||(!CLOUD.lastOk&&CLOUD.status!=='offline')){ setTimeout(onbAuto,1500); return; }
    if(!(Date.parse(CLOUD.me.created||'')>ONB_SINCE)){ ONB.wait=false; return; }
    if(LS.getItem('v4_onb')){ ONB.wait=false; return; }
    if(CUR!=='home'||document.querySelector('.ov.show')){ setTimeout(onbAuto,1500); return; }
    onbOpen();
  }catch(e){ ONB.wait=false; }
}
(function(){
  if(typeof pushPaint==='function'){ var _p=pushPaint; pushPaint=function(){ var r=_p.apply(this,arguments); try{ onbPush(); }catch(e){} return r; }; }
  setTimeout(onbAuto,1200);
})();
