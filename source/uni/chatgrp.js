// ══ MESSAGERIE : FICHIERS JOINTS ET GROUPES PRIVÉS ═════════════
// Les fichiers sont envoyés sur le serveur (chat_file_put) dans la conversation
// où ils sont postés ; on ne peut les relire (chat_file_get) que si l'on a
// accès à cette conversation. Groupes : « grp:<id> », membres et rôles gardés
// par le serveur (supabase-update-v14.sql). Une personne retirée d'un groupe
// n'accède plus ni aux messages ni aux fichiers.
var CH_EXT=['pdf','jpg','jpeg','png','webp','gif','heic','heif','bmp','svg','doc','docx','odt','rtf','txt','md','csv','xls','xlsx','xlsm','ods','ppt','pptx','odp','key','pages','numbers','zip','7z','rar','json','xml'];
var CH_ACCEPT=CH_EXT.map(function(e){ return '.'+e; }).join(',')+',image/*';
var CH_MAXF=10*1024*1024, CH_MAXN=10;
function chIsGrp(ch){ return /^grp:/.test(String(ch||'')); }
function chGroup(ch){ var id=String(ch).slice(4); return (CHAT.groups||[]).find(function(g){ return g.id===id; }); }
function chGroupSub(ch){ var g=chGroup(ch); var n=g&&g.members?g.members.length:0; return 'Groupe privé · '+n+' membre'+(n>1?'s':''); }
// sans la mise à jour v14 du serveur : groupes et fichiers masqués, le reste marche comme avant
function chV14(on){ CHAT.v14=on; document.body.classList.toggle('ch-nov14',!on); }
function chLoadGroups(){ return clRpc('chat_groups_mine',{}).then(function(g){ chV14(true); CHAT.groups=g||[]; return CHAT.groups; },function(e){ if(/chat_groups_mine|function|schema cache|404/i.test((e&&e.message)||'')) chV14(false); CHAT.groups=[]; return []; }); }
function chLostGroup(ch){
  CHAT.busy=false; delete CHAT.msgs[ch];
  chLoadGroups().then(function(){ if(CHAT.ch===ch){ CHAT.open=false; CHAT.ch='general'; } toast('Tu ne fais plus partie de ce groupe','info'); if(CUR==='chat') chRender(); });
}
function chExt(n){ var m=/\.([a-z0-9]+)$/i.exec(String(n||'')); return m?m[1].toLowerCase():''; }
function chIsImg(f){ return /^image\//.test(f.mime||'')||/^(jpe?g|png|webp|gif|bmp|svg)$/.test(chExt(f.name)); }
function chIsPdf(f){ return f.mime==='application/pdf'||chExt(f.name)==='pdf'; }
function chFIcon(f){ return chIsImg(f)?'image':(chIsPdf(f)?'pdf':(/^(xls|xlsx|xlsm|ods|csv|numbers)$/.test(chExt(f.name))?'sheet':'file')); }
function chFSize(n){ n=Number(n)||0; return n<1024?n+' o':(n<1048576?Math.round(n/1024)+' Ko':(Math.round(n/104857.6)/10).toString().replace('.',',')+' Mo'); }

// ── choix des fichiers ──
function chFilePick(){ CHAT.pick=null; chRenderPick(); var f=document.getElementById('ch-file'); if(f) f.click(); }
function chFilesAdd(list){
  var bad=[];
  Array.prototype.forEach.call(list||[],function(f){
    if(CH_EXT.indexOf(chExt(f.name))<0){ bad.push('« '+f.name+' » : format non accepté'); return; }
    if(f.size>CH_MAXF){ bad.push('« '+f.name+' » : trop gros (10 Mo maximum)'); return; }
    if(!f.size){ bad.push('« '+f.name+' » est vide'); return; }
    if(CHAT.files.length>=CH_MAXN){ bad.push('10 fichiers au maximum par message'); return; }
    CHAT.files.push({name:f.name,mime:f.type||'',size:f.size,file:f});
  });
  if(bad.length) toast(bad[0]+(bad.length>1?' (+'+(bad.length-1)+')':''),'err');
  chRenderAtt();
}
function chFileDel(i){ CHAT.files.splice(i,1); chRenderAtt(); }
function chPendingHTML(){
  var fl=CHAT.files||[]; if(!fl.length) return '';
  return '<div class="ch-pend">'+fl.map(function(f,i){
    var th=''; if(chIsImg(f)&&f.file){ try{ f.url=f.url||URL.createObjectURL(f.file); th='<img src="'+f.url+'" alt="">'; }catch(e){} }
    return '<div class="ch-pf">'+(th||ic(chFIcon(f)))+'<span><b>'+esc(f.name)+'</b><small>'+esc((chExt(f.name)||'?').toUpperCase())+' · '+chFSize(f.size)+'</small></span><button type="button" class="ch-del" aria-label="Retirer '+esc(f.name)+'" onclick="chFileDel('+i+')">'+ic('x')+'</button></div>';
  }).join('')+'</div>';
}
function chReadFile(f){
  if(f.data) return Promise.resolve(f.data);
  if(f.attId) return attGet(f.attId);
  return new Promise(function(res,rej){ var r=new FileReader(); r.onload=function(){ res(r.result); }; r.onerror=function(){ rej(new Error('Lecture impossible : '+f.name)); }; r.readAsDataURL(f.file); });
}
// envoie les fichiers un par un, puis renvoie leurs fiches (id, nom, format, taille)
function chUploadAll(ch,fl){
  var out=[], p=Promise.resolve();
  fl.forEach(function(f,i){
    p=p.then(function(){
      if(fl.length>1) toast('Envoi des fichiers '+(i+1)+' / '+fl.length+'…','info');
      return chReadFile(f).then(function(d){
        var id='cf'+uid()+uid();
        return clRpc('chat_file_put',{p_channel:ch,p_id:id,p_name:f.name,p_mime:f.mime||'',p_size:f.size,p_data:d}).then(function(r){
          out.push({id:id,name:f.name,mime:f.mime||'',size:f.size}); CHAT.fc[id]=d; return r;
        });
      });
    });
  });
  return p.then(function(){ return out; });
}

// ── affichage dans la conversation ──
function chFilesHTML(m){
  var fl=m.attach.files||[], imgs=fl.filter(chIsImg), docs=fl.filter(function(f){ return !chIsImg(f); });
  return (imgs.length?'<div class="ch-imgs n'+Math.min(imgs.length,4)+'">'+imgs.map(function(f){
      return '<button type="button" class="ch-img" onclick="event.stopPropagation();chFileOpen(\''+f.id+'\','+m.id+')" aria-label="Voir '+esc(f.name)+'"><img data-cf="'+f.id+'" alt="'+esc(f.name)+'"'+(CHAT.fc[f.id]?' src="'+CHAT.fc[f.id]+'"':'')+'></button>';
    }).join('')+'</div>':'')+
    docs.map(function(f){
      return '<div class="ch-att ch-file">'+ic(chFIcon(f))+'<div class="ch-att-t"><b>'+esc(f.name)+'</b><small>'+esc((chExt(f.name)||'?').toUpperCase())+' · '+chFSize(f.size)+'</small></div>'+
        (chIsPdf(f)?'<button type="button" class="btn btn-sm btn-ghost ch-fo" onclick="event.stopPropagation();chFileOpen(\''+f.id+'\','+m.id+')">'+ic('eye')+' Aperçu</button>':'')+
        '<button type="button" class="btn btn-sm btn-ghost ch-fd" aria-label="Télécharger '+esc(f.name)+'" onclick="event.stopPropagation();chFileDl(\''+f.id+'\','+m.id+')">'+ic('download')+'</button></div>';
    }).join('');
}
function chFileMeta(id,mid){ var m=chMsg(mid); return m&&m.attach&&(m.attach.files||[]).find(function(f){ return f.id===id; }); }
function chFileData(id){
  if(CHAT.fc[id]) return Promise.resolve(CHAT.fc[id]);
  return clRpc('chat_file_get',{p_id:id}).then(function(r){ if(!r||!r.data) throw new Error('Fichier inaccessible'); CHAT.fc[id]=r.data; return r.data; });
}
function chFileOpen(id,mid){ var f=chFileMeta(id,mid); if(!f) return; attOpen({id:id,name:f.name,mime:f.mime||(chIsPdf(f)?'application/pdf':''),size:f.size},chFileData); }
function chFileDl(id,mid){
  var f=chFileMeta(id,mid); if(!f) return;
  chFileData(id).then(function(d){ return fetch(d).then(function(r){ return r.blob(); }); }).then(function(bl){
    var a=document.createElement('a'); a.href=URL.createObjectURL(bl); a.download=f.name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500);
  }).catch(function(e){ toast(e.message||'Téléchargement impossible','err'); });
}
// miniatures : chargées une fois affichées
function chLoadThumbs(){
  document.querySelectorAll('#ch-msgs img[data-cf]:not([src])').forEach(function(im){
    var id=im.getAttribute('data-cf'); if(im._ld) return; im._ld=1;
    chFileData(id).then(function(d){ im.src=d; },function(){ im.alt='Image inaccessible'; im.parentNode.classList.add('err'); });
  });
}
(function(){ var _t=chRenderThread; chRenderThread=function(){ var r=_t.apply(this,arguments); try{ chLoadThumbs(); }catch(e){} return r; }; })();

// ── bons et documents de l'appli ──
function chPickSeg(){
  var t=CHAT.pick; function b(k,l){ return '<button type="button" class="'+(t===k?'on':'')+'" onclick="chPickTab(\''+k+'\')">'+l+'</button>'; }
  return '<div class="seg ch-seg">'+b('rec','Recette')+b('bon','Bon')+(CHAT.v14===false?'':b('doc','Document'))+b('ing','Ingrédient')+'</div>';
}
function chDocList(){
  var out=[];
  try{ shDocs().forEach(function(d){ if(d&&d.att) out.push({key:'s:'+d.id,name:d.name||d.att.name,att:d.att,from:'Partage'}); }); }catch(e){}
  recipes.forEach(function(r){ (r.attachments||[]).forEach(function(a){ out.push({key:'r:'+a.id,name:a.name,att:a,from:r.name}); }); });
  var seen={}; return out.filter(function(x){ if(seen[x.att.id]) return false; seen[x.att.id]=1; return true; });
}
function chRenderPick2(el,keepFocus){
  var q=normTxt(CHAT.pq||''), bon=CHAT.pick==='bon', list;
  if(bon) list=orders.slice().sort(function(a,b){ return String(b.updatedAt||b.date||'').localeCompare(String(a.updatedAt||a.date||'')); }).filter(function(o){ return !q||normTxt(o.name).indexOf(q)>=0; }).slice(0,60);
  else list=chDocList().filter(function(d){ return !q||normTxt(d.name+' '+d.from).indexOf(q)>=0; }).slice(0,80);
  el.innerHTML=chPickSeg()+'<input class="fi" id="ch-pq" type="search" placeholder="Chercher…" value="'+esc(CHAT.pq)+'" oninput="chPickQ(this.value)" aria-label="Chercher">'+
    '<div class="ch-pl">'+(list.length?list.map(function(x){
      return bon?'<button type="button" class="ch-pi" onclick="chAttachBon(\''+x.id+'\')">'+ic('bon')+'<span>'+esc(x.name)+'<small> · '+esc(fDate(x.date||''))+' · '+x.items.length+' article'+(x.items.length>1?'s':'')+'</small></span></button>'
        :'<button type="button" class="ch-pi" onclick="chAttachDoc(\''+esc(x.key)+'\')">'+ic(attIsPdf(x.att)?'pdf':'image')+'<span>'+esc(x.name)+'<small> · '+esc(x.from)+'</small></span></button>';
    }).join(''):'<div class="ch-none">'+(bon?'Aucun bon.':'Aucun document dans l’appli.')+'</div>')+'</div>';
  if(keepFocus){ var i=document.getElementById('ch-pq'); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length,i.value.length); }catch(e){} } }
}
function chAttachBon(id){
  var o=orders.find(function(x){ return x.id===id; }); if(!o) return;
  var a={t:'bon',name:o.name||'Bon',data:shOrderSnap(o)};
  if(JSON.stringify(a).length>190000){ toast('Ce bon est trop volumineux pour être envoyé','err'); return; }
  CHAT.att=a; CHAT.pick=null; chRenderPick(); chRenderAtt();
}
function chAttachDoc(key){
  var d=chDocList().find(function(x){ return x.key===key; }); if(!d) return;
  if(CHAT.files.length>=CH_MAXN){ toast('10 fichiers au maximum par message','err'); return; }
  if((d.att.size||0)>CH_MAXF){ toast('Document trop gros (10 Mo maximum)','err'); return; }
  var nm=d.att.name||d.name; if(!chExt(nm)) nm+=attIsPdf(d.att)?'.pdf':'.jpg';
  CHAT.files.push({name:nm,mime:d.att.mime||'',size:d.att.size||0,attId:d.att.id}); CHAT.pick=null; chRenderPick(); chRenderAtt();
}
function chBonHTML(m){
  var a=m.attach, d=a.data||{}, mine=m.author===chMe();
  return '<div class="ch-att">'+ic('bon')+'<div class="ch-att-t"><b>'+esc(a.name||'Bon')+'</b><small>Bon d’économat · '+(d.items||[]).length+' article'+((d.items||[]).length>1?'s':'')+(d.cost?' · '+fEur(d.cost):'')+'</small></div>'+
    (mine?'':'<button type="button" class="btn btn-sm btn-ghost" onclick="event.stopPropagation();chTakeBon('+m.id+')">Copier</button>')+'</div>';
}
function chTakeBon(id){
  var m=chMsg(id); if(!m||!m.attach||m.attach.t!=='bon') return;
  var r=shrCopyBon({id:'chat_'+m.id,data:m.attach.data,owner_name:m.name||'',updated_at:m.at});
  persist(); try{ updBadges(); }catch(e){}
  toast('« '+r.bon.name+' » copié dans tes bons'+(r.ing?' · '+r.ing+' ingrédient'+(r.ing>1?'s':'')+' ajouté'+(r.ing>1?'s':'')+' au catalogue':''),'ok');
}

// ── groupes privés ──
var CHG={mode:null,sel:{},q:''};
function chGrpModal(){
  var m=document.getElementById('m-chgrp');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-chgrp"><div class="modal"><div class="m-grip"></div><div class="m-hdr"><h3 id="chg-title">Groupe</h3><button class="m-x" onclick="closeMod(\'m-chgrp\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="chg-body"></div><div class="m-foot" id="chg-foot"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  return m;
}
function chgUsersHTML(exclude){
  var q=normTxt(CHG.q||''), ex={}; (exclude||[]).forEach(function(id){ ex[id]=1; });
  var list=CHAT.users.filter(function(u){ return !ex[u.id]&&(!q||normTxt(u.name).indexOf(q)>=0); });
  return '<label class="cn-srch chg-q"><input type="search" placeholder="Chercher une personne…" value="'+esc(CHG.q)+'" oninput="CHG.q=this.value;chgPaintUsers()" aria-label="Chercher une personne">'+ic('search')+'</label>'+
    '<div class="chg-users" id="chg-users">'+(list.length?list.map(function(u){
      return '<label class="chg-u"><input type="checkbox"'+(CHG.sel[u.id]?' checked':'')+' onchange="CHG.sel[\''+u.id+'\']=this.checked?1:0;chgCount()">'+chAv(u.name,'sm')+'<span>'+esc(u.name)+'</span></label>';
    }).join(''):'<div class="ch-none">Personne à ajouter.</div>')+'</div>';
}
function chgPaintUsers(){ var b=document.getElementById('chg-users'); if(!b) return; var g=CHG.mode==='add'?chGroup(CHAT.ch):null; var tmp=document.createElement('div'); tmp.innerHTML=chgUsersHTML(g?(g.members||[]).map(function(x){ return x.id; }):[]); b.replaceWith(tmp.querySelector('#chg-users')); }
function chgSel(){ return Object.keys(CHG.sel).filter(function(k){ return CHG.sel[k]; }); }
function chgCount(){ var b=document.getElementById('chg-go'); if(b&&CHG.mode==='add'){ var n=chgSel().length; b.disabled=!n; b.textContent=n?'Ajouter '+n+' personne'+(n>1?'s':''):'Ajouter'; } }
function chGrpNew(){
  CHG={mode:'new',sel:{},q:''}; chGrpModal();
  document.getElementById('chg-title').textContent='Nouveau groupe privé';
  document.getElementById('chg-body').innerHTML='<label class="fl">Nom du groupe</label><input class="fi" id="chg-name" maxlength="80" placeholder="Ex. : Équipe viennoiserie">'+
    '<div class="chg-info">'+ic('lock')+'<span>Seuls les membres voient les messages et les fichiers du groupe. Tu en seras administrateur.</span></div>'+
    '<label class="fl" style="margin-top:12px">Membres</label>'+chgUsersHTML([]);
  document.getElementById('chg-foot').innerHTML='<button class="btn btn-ghost" onclick="closeMod(\'m-chgrp\')">Annuler</button><button class="btn btn-gold" id="chg-go" onclick="chGrpCreate()">'+ic('check')+' Créer le groupe</button>';
  openMod('m-chgrp'); setTimeout(function(){ var n=document.getElementById('chg-name'); if(n) n.focus(); },50);
}
function chGrpCreate(){
  var n=(document.getElementById('chg-name').value||'').trim(); if(!n){ toast('Donne un nom au groupe','err'); return; }
  var b=document.getElementById('chg-go'); if(b) b.disabled=true;
  clRpc('chat_group_create',{p_name:n,p_members:chgSel()}).then(function(r){
    return chLoadGroups().then(function(){ closeMod('m-chgrp'); toast('Groupe « '+n+' » créé','ok'); chOpen(r.channel); });
  }).catch(function(e){ toast(chErr(e),'err'); if(b) b.disabled=false; });
}
function chGrpOpen(){
  var g=chGroup(CHAT.ch); if(!g) return; CHG={mode:'info',sel:{},q:''}; chGrpModal();
  var me=chMe(), adm=g.my_role==='admin', canAdd=adm||g.members_invite;
  document.getElementById('chg-title').textContent=g.name;
  document.getElementById('chg-body').innerHTML=
    (adm?'<label class="fl">Nom du groupe</label><input class="fi" id="chg-name" maxlength="80" value="'+esc(g.name)+'">'+
      '<label class="fl" style="margin-top:10px">Description</label><textarea class="fi" id="chg-descr" rows="2" maxlength="400" placeholder="Facultatif">'+esc(g.descr||'')+'</textarea>'+
      '<label class="chg-ck"><input type="checkbox" id="chg-inv"'+(g.members_invite?' checked':'')+'><span>Les membres peuvent ajouter des personnes</span></label>'
      :(g.descr?'<p class="chg-descr">'+esc(g.descr)+'</p>':''))+
    '<div class="chg-info">'+ic('lock')+'<span>Groupe privé : seuls ses membres voient les messages et les fichiers.</span></div>'+
    '<div class="chg-h">'+(g.members||[]).length+' membre'+((g.members||[]).length>1?'s':'')+(canAdd?'<button type="button" class="btn btn-ghost btn-sm" onclick="chGrpAdd()">'+ic('plus')+' Ajouter</button>':'')+'</div>'+
    '<div class="chg-mem">'+(g.members||[]).map(function(x){
      var self=x.id===me;
      return '<div class="chg-m">'+chAv(x.name,'sm')+'<span class="chg-mn"><b>'+esc(x.name)+(self?' (toi)':'')+'</b>'+(x.role==='admin'?'<small class="chg-adm">Administrateur</small>':'<small>Membre</small>')+'</span>'+
        (adm&&!self?'<span class="chg-ma"><button type="button" class="btn btn-ghost btn-sm" onclick="chGrpRole(\''+x.id+'\',\''+(x.role==='admin'?'member':'admin')+'\')">'+(x.role==='admin'?'Retirer admin':'Rendre admin')+'</button><button type="button" class="btn btn-ghost btn-sm chg-rm" onclick="chGrpRemove(\''+x.id+'\')" aria-label="Retirer '+esc(x.name)+' du groupe">'+ic('x')+'</button></span>':'')+'</div>';
    }).join('')+'</div>';
  document.getElementById('chg-foot').innerHTML='<button class="btn btn-ghost chg-leave" onclick="chGrpLeave()">'+ic('logout')+' Quitter le groupe</button>'+(adm?'<button class="btn btn-gold" onclick="chGrpSave()">'+ic('check')+' Enregistrer</button>':'<button class="btn btn-ghost" onclick="closeMod(\'m-chgrp\')">Fermer</button>');
  openMod('m-chgrp');
}
function chGrpAfter(msg){ return chLoadGroups().then(function(){ if(msg) toast(msg,'ok'); if(CUR==='chat'){ chRender(); chFetch(false); } if(CHG.mode==='info'&&document.getElementById('m-chgrp').classList.contains('show')) chGrpOpen(); }); }
function chGrpSave(){
  var g=chGroup(CHAT.ch); if(!g) return;
  clRpc('chat_group_update',{p_id:g.id,p_name:document.getElementById('chg-name').value,p_descr:document.getElementById('chg-descr').value,p_invite:document.getElementById('chg-inv').checked})
    .then(function(){ closeMod('m-chgrp'); return chGrpAfter('Groupe enregistré'); }).catch(function(e){ toast(chErr(e),'err'); });
}
function chGrpAdd(){
  var g=chGroup(CHAT.ch); if(!g) return; CHG={mode:'add',sel:{},q:''};
  document.getElementById('chg-title').textContent='Ajouter au groupe';
  document.getElementById('chg-body').innerHTML=chgUsersHTML((g.members||[]).map(function(x){ return x.id; }));
  document.getElementById('chg-foot').innerHTML='<button class="btn btn-ghost" onclick="chGrpOpen()">Retour</button><button class="btn btn-gold" id="chg-go" disabled onclick="chGrpAddGo()">Ajouter</button>';
}
function chGrpAddGo(){
  var g=chGroup(CHAT.ch), ids=chgSel(); if(!g||!ids.length) return;
  clRpc('chat_group_add',{p_id:g.id,p_users:ids}).then(function(n){ CHG.mode='info'; return chGrpAfter((n||0)+' personne'+(n>1?'s':'')+' ajoutée'+(n>1?'s':'')); }).catch(function(e){ toast(chErr(e),'err'); });
}
function chGrpRole(uid2,role){
  var g=chGroup(CHAT.ch); if(!g) return;
  clRpc('chat_group_role',{p_id:g.id,p_user:uid2,p_role:role}).then(function(){ return chGrpAfter(role==='admin'?'Nouvel administrateur':'Droits retirés'); }).catch(function(e){ toast(chErr(e),'err'); });
}
function chGrpRemove(uid2){
  var g=chGroup(CHAT.ch); if(!g) return; var x=(g.members||[]).find(function(m){ return m.id===uid2; });
  if(!confirm('Retirer '+(x?x.name:'cette personne')+' du groupe ? Elle n’aura plus accès aux messages ni aux fichiers.')) return;
  clRpc('chat_group_remove',{p_id:g.id,p_user:uid2}).then(function(){ return chGrpAfter('Membre retiré'); }).catch(function(e){ toast(chErr(e),'err'); });
}
function chGrpLeave(){
  var g=chGroup(CHAT.ch); if(!g) return;
  var last=(g.members||[]).length===1;
  if(!confirm(last?'Tu es le dernier membre : le groupe, ses messages et ses fichiers seront supprimés. Continuer ?':'Quitter « '+g.name+' » ? Tu n’auras plus accès à ses messages.')) return;
  clRpc('chat_group_remove',{p_id:g.id,p_user:chMe()}).then(function(){
    closeMod('m-chgrp'); delete CHAT.msgs['grp:'+g.id]; CHAT.ch='general'; CHAT.open=false;
    return chLoadGroups().then(function(){ toast('Tu as quitté « '+g.name+' »','ok'); chRender(); });
  }).catch(function(e){ toast(chErr(e),'err'); });
}
// la liste des groupes se met à jour avec les fils (ajout par quelqu'un d'autre)
(function(){
  var _f=chFetch, n=0;
  chFetch=function(first){ n++; if(first||n%4===0) chLoadGroups().then(function(){ if(CUR==='chat') chRenderList(); }); return _f.apply(this,arguments); };
})();
