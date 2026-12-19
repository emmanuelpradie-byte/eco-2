// ══ TÉLÉCHARGER DEPUIS CHAQUE PAGE (Bons, Recettes, Livre) ═════════════
// Un bouton « Télécharger » sur chaque carte de bon, de recette et de livre,
// et dans chaque éditeur : PDF, Word ou Excel, comme sur l'accueil.
var EXP={kind:'',id:''};
function exPick(kind,id){
  EXP={kind:kind,id:id};
  var name='';
  if(kind==='bon'){ var o=orders.find(function(x){ return x.id===id; }); name=o?o.name:''; }
  else if(kind==='livre'){ var b=bkAll().find(function(x){ return x.id===id; }); name=b?(b.title||'Livre sans titre'):''; }
  else if(kind==='rec'){ var r=recipes.find(function(x){ return x.id===id; }); name=r?r.name:''; }
  else if(kind==='rec-ed'){ name=((document.getElementById('r-name')||{}).value||'').trim()||'Recette'; }
  var m=document.getElementById('m-expick');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-expick"><div class="modal" style="max-width:420px"><div class="m-grip"></div><div class="m-hdr"><h3 id="exp-t">Télécharger</h3><button type="button" class="m-x" onclick="closeMod(\'m-expick\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="exp-b"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  document.getElementById('exp-t').textContent='Télécharger'+(name?' « '+name+' »':'');
  function opt(f,cls,t,s){ return '<button type="button" class="bks-o exp-o" onclick="exPickGo(\''+f+'\')"><span class="exp-i '+cls+'">'+(f==='pdf'?'PDF':f==='docx'?'W':'X')+'</span><span><b>'+t+'</b><small>'+s+'</small></span></button>'; }
  document.getElementById('exp-b').innerHTML=opt('pdf','pdf','PDF','Pour imprimer ou envoyer, mise en page de l’appli')+opt('docx','doc','Word','Document modifiable (Word, Pages, Google Docs)')+opt('xlsx','xls','Excel','Tableau modifiable, quantités et coûts en nombres');
  openMod('m-expick');
}
function exPickGo(fmt){
  closeMod('m-expick'); var k=EXP.kind, id=EXP.id;
  if(k==='bon'){ var o=orders.find(function(x){ return x.id===id; }); if(o) exBon(o,fmt); }
  else if(k==='livre') exBook(id,fmt);
  else if(k==='rec'){ var r=recipes.find(function(x){ return x.id===id; }); if(r) exRec(r,fmt); }
  else if(k==='rec-ed') exRecEditor(fmt);
}
// recette en cours de modification (même si elle n'est pas encore enregistrée)
function exRecEditor(fmt){
  if(!recItems.length){ toast('Ajoutez au moins un ingrédient','err'); return; }
  if(fmt==='pdf'){ ficheFromEditor('pdf'); return; }
  var tmp={id:editRecId||'__fiche__', name:document.getElementById('r-name').value.trim()||'Recette', cat:document.getElementById('r-cat').value, sub:(document.getElementById('r-sub')||{}).value||'',
    image:'', notes:document.getElementById('r-notes').value.trim(), notesHtml:(typeof rteGet==='function'?rteGet('r-notes-rte'):''), items:recItems, pcs:(typeof REC_ED!=='undefined'&&REC_ED.pcs)||0, time:(typeof REC_ED!=='undefined'&&REC_ED.time)||0};
  tmp.image=(typeof curRecImg!=='undefined'&&curRecImg)||'';
  var orig=recipes; recipes=orig.filter(function(x){ return x.id!==tmp.id; }).concat([tmp]);
  try{ exRec(tmp,fmt); } finally { recipes=orig; }
}
function exBtn(kind,id,cls){ return '<button type="button" class="'+cls+'" onclick="event.stopPropagation();exPick(\''+kind+'\',\''+id+'\')" title="Télécharger (PDF, Word, Excel)" aria-label="Télécharger">'+ic('download')+'</button>'; }
(function(){
  var MARK='<div class="bc-btns" onclick="event.stopPropagation()">';
  var _bc=bonCard; bonCard=function(o,withBtns){ var h=_bc.apply(this,arguments); return withBtns&&o?h.replace(MARK,MARK+exBtn('bon',o.id,'btn btn-ghost btn-xs')):h; };
  if(typeof bkCard==='function'){ var _bk=bkCard; bkCard=function(b){ var h=_bk.apply(this,arguments); return b?h.replace(MARK,MARK+exBtn('livre',b.id,'btn btn-ghost btn-xs')):h; }; }
  var TM='<div class="rt-tools" onclick="event.stopPropagation()">';
  var _rt=recTile; recTile=function(r){ var h=_rt.apply(this,arguments); return r?h.replace(TM,TM+exBtn('rec',r.id,'rt-tb')):h; };
  var FM='<div class="rc-foot">'+'';
  var _rr=recRow; recRow=function(r){ var h=_rr.apply(this,arguments); if(!r) return h; var i=h.indexOf('title="Fiche technique">'); if(i<0) return h; var j=h.indexOf('</button>',i)+9; return h.slice(0,j)+exBtn('rec',r.id,'btn btn-ghost btn-sm')+h.slice(j); };
  // livre ouvert : « Télécharger » dans Exporter
  if(typeof renderLivre==='function'){ var _rl=renderLivre; renderLivre=function(){ var r=_rl.apply(this,arguments); try{ var side=document.getElementById('bk-side'); if(side&&BK.cur&&!side.querySelector('.exp-ed')){ var sh=side.querySelector('button[onclick="bkShare()"]'), host=sh?sh.parentNode:null; if(host) host.insertAdjacentHTML('afterbegin','<button class="re-add exp-ed" onclick="exPick(\'livre\',BK.cur)"><span>Télécharger (PDF, Word, Excel)</span>'+ic('download')+'</button>'); } }catch(e){} return r; }; }
})();
