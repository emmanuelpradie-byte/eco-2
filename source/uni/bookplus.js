// ══ LIVRE : COUVERTURE, MISE EN PAGE DES FICHES, PARTAGE ═══════════════
// - couverture : couleur, photo, logo, nom de la boulangerie
// - fiches : complètes (prix et coûts), « atelier » (sans prix ni coûts) ou
//   deux fiches par feuille (A4 paysage)
// - partager le livre : dans Partage (un dossier) ou dans une conversation
// - organiser les pages au téléphone : un seul bouton « ⋯ » par page
var BK_COLORS=[['#231F20','Encre'],['#7A1F2B','Bordeaux'],['#1F5A3A','Vert'],['#1F3F6E','Bleu'],['#9A6B1F','Or'],['#5A5A5A','Gris']];
function bkCov(b){ var c=(b&&b.cover)||{}; return {color:c.color||'',img:c.img||'',imgW:c.imgW||0,imgH:c.imgH||0,logo:c.logo||'',logoW:c.logoW||0,logoH:c.logoH||0,shop:!!c.shop}; }
function bkHex(h){ var m=/^#?([0-9a-f]{6})$/i.exec(h||''); if(!m) return null; var n=parseInt(m[1],16); return [n>>16&255,n>>8&255,n&255]; }
function bkFm(b){ var f=b&&b.fiche; return f==='atelier'||f==='duo'?f:'full'; }
// taille d'une image de couverture dans un cadre (dimensions gardées à l'envoi)
function bkImgSize(src,maxW,maxH){
  var w=0,h=0; try{ bkAll().some(function(b){ var c=b.cover||{}; if(c.img===src){ w=c.imgW; h=c.imgH; return true; } if(c.logo===src){ w=c.logoW; h=c.logoH; return true; } }); }catch(e){}
  if(!w||!h){ w=4; h=3; }
  var s=Math.min(maxW/w,maxH/h); return {w:w*s,h:h*s};
}
function bkCovHTML(b){
  var c=bkCov(b), shop=''; try{ shop=(loadProfile().shop||'').trim(); }catch(e){}
  var col=c.color||'';
  function pic(k,label){
    var v=c[k];
    return '<div class="re-lb">'+label+'</div><div class="bkc-pic">'+(v?'<img src="'+v+'" alt="">':'<span class="bkc-none">'+ic('image')+'</span>')+
      '<button type="button" class="btn btn-ghost btn-sm" onclick="bkCovPick(\''+k+'\')">'+ic('upload')+' '+(v?'Changer':'Choisir')+'</button>'+
      (v?'<button type="button" class="btn btn-ghost btn-sm" onclick="bkCovSet(\''+k+'\',\'\')" aria-label="Retirer '+label.toLowerCase()+'">'+ic('trash')+'</button>':'')+'</div>';
  }
  return '<div class="re-lb">Couleur</div><div class="bkc-sw"><button type="button" class="bkc-c bkc-th'+(!col?' on':'')+'" style="--c:#'+bonHex(bonPal().ink)+';--c2:rgb('+bonPal().beige.join(',')+')" title="Couleurs du thème" aria-label="Couleurs du thème (Réglages)" onclick="bkCovSet(\'color\',\'\')"></button>'+BK_COLORS.map(function(x){
      return '<button type="button" class="bkc-c'+(col.toLowerCase()===x[0].toLowerCase()?' on':'')+'" style="--c:'+x[0]+'" title="'+x[1]+'" aria-label="Couleur '+x[1]+'" onclick="bkCovSet(\'color\',\''+x[0]+'\')"></button>'; }).join('')+'</div>'+
    pic('img','Photo')+pic('logo','Logo')+
    '<label class="bk-ck"><input type="checkbox"'+(c.shop?' checked':'')+(shop?'':' disabled')+' onchange="bkCovSet(\'shop\',this.checked)"> '+(shop?'Afficher « '+esc(shop)+' »':'Nom de la boulangerie <small>(à indiquer dans Réglages)</small>')+'</label>'+
    '<input type="file" id="bk-cov-file" accept="image/*" style="display:none" onchange="bkCovFile(this)">';
}
var BK_COVK='img';
function bkCovPick(k){ BK_COVK=k; var i=document.getElementById('bk-cov-file'); if(i) i.click(); }
function bkCovFile(input){
  var f=input.files&&input.files[0]; input.value=''; if(!f) return;
  if(!/^image\//.test(f.type)){ toast('Choisis une image','err'); return; }
  var k=BK_COVK;
  attReadFile(f).then(function(d){ return attShrinkImage(d,k==='logo'?600:1400,0.85); }).then(function(d){
    var im=new Image(); im.onload=function(){ var b=bkGet(); if(!b.id) return; b.cover=b.cover||{}; b.cover[k]=d; b.cover[k==='logo'?'logoW':'imgW']=im.naturalWidth; b.cover[k==='logo'?'logoH':'imgH']=im.naturalHeight; bkSave(b); bkCovRefresh(); toast(k==='logo'?'Logo ajouté':'Photo ajoutée','ok'); };
    im.onerror=function(){ toast('Image illisible','err'); }; im.src=d;
  },function(){ toast('Image illisible','err'); });
}
function bkCovSet(k,v){ var b=bkGet(); if(!b.id) return; b.cover=b.cover||{}; if(v===''||v===false) delete b.cover[k]; else b.cover[k]=v; bkSave(b); bkCovRefresh(); }
function bkCovRefresh(){ var b=bkGet(), e=document.getElementById('bk-cov'); if(e) e.innerHTML=bkCovHTML(b); if(BK.tab==='prev') bkPrev(); }
function bkCovPrev(b,n){
  var c=bkCov(b), col=c.color||('#'+bonHex(bonPal().ink)), shop=''; try{ shop=c.shop?(loadProfile().shop||'').trim():''; }catch(e){}
  return '<div class="bkv-p bkv-cover" style="--cc:'+col+'">'+(c.logo?'<img class="bkv-logo" src="'+c.logo+'" alt="">':'')+(c.img?'<img class="bkv-img" src="'+c.img+'" alt="">':'')+
    '<div class="bkv-rule"></div><h1>'+esc(b.title||'Livre de recettes')+'</h1>'+(b.sub?'<p>'+esc(b.sub)+'</p>':'')+'<div class="bkv-rule"></div>'+(shop?'<b class="bkv-shop">'+esc(shop)+'</b>':'')+'<small>'+n+' fiche'+(n>1?'s':'')+'</small></div>';
}
var BK_FMS=[['full','Complètes','Ingrédients, prix et coûts'],['atelier','Atelier','Sans prix ni coûts, pour les stagiaires'],['duo','2 par feuille','A4 à l’italienne, texte plus petit']];
function bkFmHTML(b){
  var f=bkFm(b);
  return '<div class="bkf-opts">'+BK_FMS.map(function(x){ return '<button type="button" class="bkf-o'+(f===x[0]?' on':'')+'" aria-pressed="'+(f===x[0])+'" onclick="bkFmSet(\''+x[0]+'\')"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'; }).join('')+'</div>';
}
function bkFmSet(v){ var b=bkGet(); if(!b.id) return; if(v==='full') delete b.fiche; else b.fiche=v; bkSave(b); var e=document.getElementById('bk-fm'); if(e) e.innerHTML=bkFmHTML(b); if(BK.tab==='prev') bkPrev(); }

// ── deux fiches par feuille ──
// feuilles : chaque page seule, sauf les pages de fiches qui se suivent, mises par deux
function bkSheets(lay,ranges,total){
  var kind={}; ranges.forEach(function(rg){ var e=lay[rg.e]; for(var p=rg.from;p<=rg.to;p++) kind[p]=e&&e.k; });
  var list=[], of={}, cur=null;
  for(var p=1;p<=total;p++){
    if(kind[p]==='rec'){ if(cur&&cur.pages.length<2){ cur.pages.push(p); } else { cur={pages:[p],duo:true}; list.push(cur); } }
    else { cur=null; list.push({pages:[p]}); }
    of[p]=list.length;
  }
  return {list:list,of:of};
}
function bkDuo(bytes,sh){
  return loadScript(CDN_PDFLIB).then(function(){ return PDFLib.PDFDocument.load(bytes); }).then(function(src){
    return PDFLib.PDFDocument.create().then(function(out){
      return out.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
        var pages=src.getPages(), chain=Promise.resolve(), W=841.89, H=595.28, s=H/841.89, grey=PDFLib.rgb(.43,.43,.43);
        sh.list.forEach(function(sht,i){
          chain=chain.then(function(){
            if(!sht.duo) return out.copyPages(src,[sht.pages[0]-1]).then(function(cp){ var pg=out.addPage(cp[0]); if(i&&sht.pages[0]>2) pg.drawText(String(i+1),{x:pg.getWidth()-48,y:24,size:9,font:font,color:grey}); });
            return out.embedPages(sht.pages.map(function(p){ return pages[p-1]; })).then(function(emb){
              var pg=out.addPage([W,H]);
              emb.forEach(function(e,j){ pg.drawPage(e,{x:j*W/2,y:0,xScale:s,yScale:s}); });
              pg.drawLine({start:{x:W/2,y:18},end:{x:W/2,y:H-18},thickness:.5,color:PDFLib.rgb(.8,.8,.8)});
              pg.drawText(String(i+1),{x:W-40,y:16,size:9,font:font,color:grey});
            });
          });
        });
        return chain.then(function(){ return out.save(); });
      });
    });
  });
}

// ── partager le livre ──
function bkBuildBytes(){
  var b=bkGet(), items=bkSorted(b);
  return new Promise(function(ok,ko){
    withJsPDF(function(){ bkExtImages(b).then(function(ext){
      try{ var r=bkWith(b,function(){ return bkPdf(b,bkExpand(b,items),{ret:true,final:true,ext:ext}); }); BK_AUTO={}; Promise.resolve(r).then(ok,ko); }catch(e){ BK_AUTO={}; ko(e); }
    },ko); });
  });
}
function bkShare(){
  var b=bkGet(); if(!b.items.length){ toast('Ajoute d’abord des recettes au livre','err'); return; }
  var on=typeof clActive==='function'&&clActive();
  var m=document.getElementById('m-bkshare');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bkshare"><div class="modal" style="max-width:440px"><div class="m-grip"></div><div class="m-hdr"><h3>Partager le livre</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkshare\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bks-body"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  document.getElementById('bks-body').innerHTML='<p class="bks-p">Le livre est créé en PDF, puis envoyé là où tu veux.</p>'+
    '<button type="button" class="bks-o" onclick="bkShareGo(\'part\')"'+(on?'':' disabled')+'>'+ic('users')+'<span><b>Dans Partage</b><small>Dans un de tes dossiers partagés, pour que les autres l’ouvrent</small></span></button>'+
    '<button type="button" class="bks-o" onclick="bkShareGo(\'chat\')"'+(on?'':' disabled')+'>'+ic('chat')+'<span><b>Dans une conversation</b><small>Joint à un message, à une personne ou à un groupe</small></span></button>'+
    '<button type="button" class="bks-o" onclick="closeMod(\'m-bkshare\');bookBuild()">'+ic('download')+'<span><b>Télécharger le PDF</b><small>Pour l’envoyer par e-mail ou l’imprimer</small></span></button>'+
    (on?'':'<p class="bks-p">'+ic('info')+' Connecte-toi à ton compte pour partager.</p>');
  openMod('m-bkshare');
}
var BK_CHAT_FILE=null;
function bkShareGo(where){
  closeMod('m-bkshare'); toast('Création du livre…','info');
  bkBuildBytes().then(function(res){
    var file=new File([res.bytes],res.name||'livre.pdf',{type:'application/pdf'});
    if(where==='part'){
      if(file.size>ATT_MAX){ toast('Livre trop gros pour Partage (15 Mo maximum) : télécharge-le plutôt','err'); return; }
      bkClose(); PART.tab='mine'; goPage('partage');
      setTimeout(function(){ partDocFiles({files:[file],value:''}); },250);
    } else {
      if(file.size>(typeof CH_MAXF!=='undefined'?CH_MAXF:10485760)){ toast('Livre trop gros pour un message (10 Mo maximum) : télécharge-le plutôt','err'); return; }
      BK_CHAT_FILE=file; bkClose(); goPage('chat');
      setTimeout(function(){ toast('Choisis la conversation : le livre y sera joint','info'); },300);
    }
  },function(e){ if(window.console) console.error(e); toast('Impossible de créer le livre','err'); });
}

(function(){
  // une conversation ouverte reçoit le livre en pièce jointe
  if(typeof chOpen==='function'){ var _o=chOpen; chOpen=function(){ var r=_o.apply(this,arguments); if(BK_CHAT_FILE){ var f=BK_CHAT_FILE; BK_CHAT_FILE=null; setTimeout(function(){ try{ chFilesAdd([f]); toast('Livre joint : écris un mot si tu veux, puis envoie','ok'); }catch(e){} },150); } return r; }; }
  if(typeof goPage==='function'){ var _g=goPage; goPage=function(p){ if(p!=='chat') BK_CHAT_FILE=null; return _g.apply(this,arguments); }; }
  // aperçu en mode atelier : pas de « coût matière » dans les sous-titres
  if(typeof bkPrev==='function'){ var _p=bkPrev; bkPrev=function(){ var w=window.FICHE_NOPRICE; try{ window.FICHE_NOPRICE=bkFm(bkGet())==='atelier'; return _p.apply(this,arguments); } finally { window.FICHE_NOPRICE=w; } }; }
  // organiser les pages : au téléphone, un bouton « ⋯ » par page
  if(typeof boRender==='function'){
    var _r=boRender; boRender=function(){
      var r=_r.apply(this,arguments);
      try{ document.querySelectorAll('#bo-side .po-act').forEach(function(b){ var t=(b.textContent||'').trim(); if(t&&!b.getAttribute('aria-label')){ b.setAttribute('aria-label',t); b.title=t; } }); }catch(e){}
      try{ document.querySelectorAll('#bo-grid .po-pg').forEach(function(el,i){ var pa=el.querySelector('.po-pa'); if(pa&&!pa.querySelector('.bo-more')) pa.insertAdjacentHTML('beforeend','<button type="button" class="bo-more" onclick="boPgMenu('+i+')" aria-label="Actions sur cette page">'+ic('dots')+'</button>'); }); }catch(e){}
      return r;
    };
  }
})();
function boPgMenu(i){
  if(!BO||!BO.lay[i]) return; var L=BO.lay.length, lab=boLabel(BO.lay[i]);
  var m=document.getElementById('m-bopg');
  if(!m){ var d=document.createElement('div'); d.innerHTML='<div class="ov" id="m-bopg"><div class="modal" style="max-width:380px"><div class="m-grip"></div><div class="m-hdr"><h3 id="bopg-t"></h3><button type="button" class="m-x" onclick="closeMod(\'m-bopg\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body" id="bopg-b"></div></div></div>'; m=d.firstChild; document.body.appendChild(m); }
  document.getElementById('bopg-t').textContent=lab;
  function a(fn,icn,l,dis){ return '<button type="button" class="bks-o"'+(dis?' disabled':'')+' onclick="closeMod(\'m-bopg\');'+fn+'">'+ic(icn)+'<span><b>'+l+'</b></span></button>'; }
  document.getElementById('bopg-b').innerHTML=a('boMoveOne('+i+',-1)','chev-left','Avancer d’une place',!i)+a('boMoveOne('+i+',1)','chev-right','Reculer d’une place',i>=L-1)+
    a('boRotOne('+i+',-90)','undo','Pivoter à gauche')+a('boRotOne('+i+',90)','redo','Pivoter à droite')+a('boInsMenu('+i+')','plus-circle','Insérer une page avant')+a('boDelOne('+i+')','trash','Retirer du livre');
  openMod('m-bopg');
}
