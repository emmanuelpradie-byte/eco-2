// ══ FICHIERS DANS LE STOCKAGE DE SUPABASE ══════════════════════════════
// Les PDF et photos ne sont plus rangés dans la base de données : le fichier
// va dans le stockage de fichiers (dossier « att », un sous-dossier par
// compte) et la table « attachments » ne garde que sa fiche (nom, type,
// taille, chemin). La base reste légère, et les fichiers arrivent plus vite.
// Les anciens fichiers rangés dans la base restent lisibles. Si le serveur
// n'a pas encore le stockage, on garde l'ancienne méthode.
var ST_BUCKET='att';
function stUrl(p){ return CLOUD.cfg.url.replace(/\/+$/,'')+'/storage/v1/'+p; }
function stEnc(path){ return path.split('/').map(encodeURIComponent).join('/'); }
function stBlob(d){
  var i=d.indexOf(','), head=d.slice(5,i), mime=head.split(';')[0]||'application/octet-stream', body=d.slice(i+1);
  if(!/;base64/.test(head)) return new Blob([decodeURIComponent(body)],{type:mime});
  var bin=atob(body), a=new Uint8Array(bin.length); for(var k=0;k<bin.length;k++) a[k]=bin.charCodeAt(k);
  return new Blob([a],{type:mime});
}
function stToData(b){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(r.result); }; r.onerror=function(){ ko(new Error('Lecture impossible')); }; r.readAsDataURL(b); }); }
function stErr(r){
  return r.text().then(function(t){
    var j=null; try{ j=JSON.parse(t); }catch(e){}
    var m=(j&&(j.message||j.error))||('Erreur '+r.status), code=Number(j&&j.statusCode)||r.status;
    var e=new Error(m); e.status=/jwt|token/i.test(m)&&/exp|invalid/i.test(m)?401:code;
    e.noStorage=/bucket not found/i.test(m)||r.status===404&&!j;
    if(/payload too large|maximum allowed size|too large/i.test(m)){ e.status=413; e.message='Document trop gros pour le serveur'; }
    throw e;
  });
}
function stHeaders(extra){ var h={apikey:CLOUD.cfg.key,Authorization:'Bearer '+CLOUD.sess.access_token}; Object.keys(extra||{}).forEach(function(k){ h[k]=extra[k]; }); return h; }
function stUpload(path,data){
  return clAuthed(function(){
    var b=stBlob(data);
    return fetch(stUrl('object/'+ST_BUCKET+'/'+stEnc(path)),{method:'POST',headers:stHeaders({'x-upsert':'true','Content-Type':b.type||'application/octet-stream','cache-control':'3600'}),body:b})
      .then(function(r){ if(!r.ok) return stErr(r); },function(){ var e=new Error('Pas de connexion au serveur'); e.net=true; throw e; });
  });
}
function stDownload(path){
  return clAuthed(function(){
    return fetch(stUrl('object/authenticated/'+ST_BUCKET+'/'+stEnc(path)),{headers:stHeaders()})
      .then(function(r){ if(!r.ok) return stErr(r); return r.blob(); },function(){ var e=new Error('Pas de connexion au serveur'); e.net=true; throw e; });
  }).then(stToData);
}
// fiche d'un document (avec son contenu)
clFetchAtt=function(id){
  var q='/rest/v1/attachments?id=eq.'+encodeURIComponent(id);
  return clAuthed(function(){
    return clFetch(q+'&select=id,name,mime,data,path').catch(function(e){ if(e.status===400&&/path/.test(e.message)) return clFetch(q+'&select=id,name,mime,data'); throw e; });
  }).then(function(r){
    var row=r&&r[0]; if(!row||row.data||!row.path) return row;
    return stDownload(row.path).then(function(d){ row.data=d; return row; });
  });
};
// métadonnées connues de tous les documents de l'appareil (recettes, partages, livres)
function stMetas(){
  var m={};
  recipes.forEach(function(r){ (r.attachments||[]).forEach(function(a){ m[a.id]=a; }); });
  if(typeof shDocs==='function') shDocs().forEach(function(d){ if(d.att) m[d.att.id]=d.att; });
  if(typeof bkAll==='function') bkAll().forEach(function(b){ (b.layout||[]).forEach(function(e){
    if(e.k==='ext'&&e.att&&!m[e.att.id]){ var d=attLocal(e.att.id); m[e.att.id]={id:e.att.id,name:e.att.name||'PDF',mime:'application/pdf',size:d?Math.round(d.length*0.75):0}; }
  }); });
  return m;
}
clPushAtt=function(){
  var st=CLOUD.st; st.attDone=st.attDone||{};
  // pages PDF ajoutées dans un livre : envoyées une fois
  try{ bkAll().forEach(function(b){ (b.layout||[]).forEach(function(e){ if(e.k==='ext'&&e.att&&!st.attDone[e.att.id]&&attLocal(e.att.id)) st.attUp[e.att.id]=1; }); }); }catch(e){}
  // une fois : les fichiers de l'appareil déjà en ligne dans la base sont renvoyés dans le stockage
  st.attMig=st.attMig||{};
  if(!st.v15s&&!CLOUD.noStorage){ st.v15s=1; try{ Object.keys(attReferenced()).forEach(function(id){ if(attLocal(id)&&!st.attUp[id]){ st.attUp[id]=1; st.attMig[id]=1; } }); }catch(e){} clSaveState(); }
  var up=Object.keys(st.attUp), del=Object.keys(st.attDel), metas=stMetas(), uid=clUid();
  var p=Promise.resolve();
  function legacy(id,d,m){ return clUpsert('attachments','id',[{id:id,owner:uid,name:m.name,mime:m.mime,size:m.size,data:d}]); }
  up.forEach(function(id){
    p=p.then(function(){
      var d=attLocal(id), m=metas[id];
      if(!d||!m){ delete st.attUp[id]; clSaveState(); return; }
      var path=uid+'/'+id;
      var go=CLOUD.noStorage?legacy(id,d,m):stUpload(path,d).then(function(){
        return clUpsert('attachments','id',[{id:id,owner:uid,name:m.name,mime:m.mime||'application/octet-stream',size:m.size||0,data:null,path:path}]);
      }).catch(function(e){
        if(e.net||e.status===413) throw e;
        if(e.noStorage||(e.status===400&&/path|null value/i.test(e.message))){ CLOUD.noStorage=1; return legacy(id,d,m); }
        throw e;
      });
      return go.then(function(){ delete st.attUp[id]; delete st.attMig[id]; st.attDone[id]=1; clSaveState(); },
        function(e){ if(e.net) throw e;
          if(st.attMig[id]){ delete st.attUp[id]; delete st.attMig[id]; clSaveState(); return; }   /* fichier d'un autre compte : on le laisse */
          console.warn('Document non envoyé',id,e); if(e.status===413||/trop gros/.test(e.message)){ delete st.attUp[id]; clSaveState(); toast('« '+m.name+' » : '+e.message,'err'); } else throw e; });
    });
  });
  var inShare=clSharedAttIds();
  del.forEach(function(id){
    // une fiche encore jointe à un partage n'est jamais effacée ; le serveur garde une copie des fiches effacées
    if(inShare[id]){ delete st.attDel[id]; clSaveState(); return; }
    p=p.then(function(){ return clFetch('/rest/v1/attachments?id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:{'Prefer':'return=minimal'}}).then(function(){ delete st.attDel[id]; delete st.attDone[id]; clSaveState(); }); });
  });
  return p;
};
