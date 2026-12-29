// ══ SOIN DU DESIGN ═════════════════════════════════════════════════════
// - couvertures : photo en pleine page, banque de photos, étagère de vraies couvertures
// - dossiers vides rangés à la fin, accueil sans doublon
var SOIN_PH=[['croissants','Croissants',1],['campagne','Pains de campagne',0],['charbon','Pains au charbon',0],['croute','Croûte',0]];
(function(){
  var _c=bkCov; bkCov=function(b){ var c=_c.apply(this,arguments); c.full=!!(b&&b.cover&&b.cover.full); c.light=!!(b&&b.cover&&b.cover.light); c.solo=c.full&&b.cover.full==='seul'; return c; };
  // photo en pleine page : titre dans le bas de l'image, sur un voile qui assure la lecture
  var _k=bksCover; bksCover=function(doc,F,b,foot){
    var CV=bkCov(b), S=BK_ST; if(!CV.img||!CV.full||!S) return _k.apply(this,arguments);
    var PW=595.28, PH=841.89, lt=CV.light, ink=lt?[24,22,20]:[255,255,255], veil=lt?[255,252,246]:[8,10,14], I=bksCoverInfo(b), T=S.up?S.title.toUpperCase():S.title, c=S.al==='c', x=c?PW/2:48, al={align:c?'center':'left'}, sub=(b.sub||'').trim(), i;
    bksPaper(doc); doc.setFillColor.apply(doc,veil); doc.rect(0,0,PW,PH,'F'); if(!bksImg(doc,CV.img,0,0,PW,PH)) return _k.apply(this,arguments); if(CV.solo) return;   // image déjà finie (couverture faite dans Canva, par exemple)
    doc.setFillColor.apply(doc,veil); for(i=0;i<44;i++){ var t=i/43; doc.setGState(new doc.GState({opacity:Math.pow(t,1.25)*(lt?.9:.82)})); doc.rect(0,PH*.46+i*PH*.54/44,PW,PH*.54/44+.4,'F'); } doc.setGState(new doc.GState({opacity:1}));
    var fs=58, L; bkTF(doc,F,'bold',T); for(;;fs-=2){ doc.setFontSize(fs); L=doc.splitTextToSize(T,PW-96); if(fs<=22||(L.length<=3&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=PW-96; }))) break; } L=L.slice(0,4);
    doc.setFont(F,'normal'); doc.setFontSize(17); var sl=sub?doc.splitTextToSize(sub,PW-110).slice(0,3):[], y=PH-96-sl.length*23-(L.length-1)*fs*1.06-(I.foot?14:0), y0=y;
    if(I.tag){ doc.setFont(F,'medium'); doc.setFontSize(12.5); doc.setTextColor.apply(doc,ink); doc.text(I.tag,x,y-fs*.95-8,al); }
    bkTF(doc,F,'bold',T); doc.setFontSize(fs); doc.setTextColor.apply(doc,ink); L.forEach(function(t){ doc.text(t,x,y,al); y+=fs*1.06; }); bksHit(doc,'bt',48,y0-fs*.85,PW-96,y-y0,b.title);
    y+=17-fs*.72; var y1=y; doc.setFont(F,'normal'); doc.setFontSize(17); doc.setTextColor.apply(doc,ink); sl.forEach(function(t){ doc.text(t,x,y+6,al); y+=23; }); if(sub) bksHit(doc,'bs',48,y1-12,PW-96,y-y1+4,b.sub);
    if(I.foot){ doc.setFont(F,'bold'); doc.setFontSize(12); doc.text(I.foot.replace(/\s+·\s+/g,'   '),x,PH-52,al); } doc.setFont(F,'normal'); doc.setFontSize(9); doc.text(foot,x,PH-34,al);
    if(CV.logo) try{ var z=bkImgSize(CV.logo,96,58); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',PW-z.w-40,38,z.w,z.h,undefined,'FAST'); }catch(e){}
  };
  // étape Couverture : photos prêtes et place de la photo
  var _h=bkCovHTML; bkCovHTML=function(b){
    var c=bkCov(b), h=_h.apply(this,arguments), bank='';
    if(/^https?:/.test(location.protocol)) bank='<div class="re-lb">Photos prêtes à l’emploi</div><div class="so-bk">'+SOIN_PH.map(function(p){ return '<button type="button" onclick="soinPick(\''+p[0]+'\')" aria-label="Mettre la photo : '+p[1]+'"><img src="photos/'+p[0]+'-m.jpg" alt="" loading="lazy" width="90" height="127"><span>'+p[1]+'</span></button>'; }).join('')+'</div>';
    var pos=c.img?'<div class="re-lb">Place de la photo</div><div class="seg bka-seg" role="group" aria-label="Place de la photo"><button type="button" class="'+(c.full?'':'on')+'" aria-pressed="'+!c.full+'" onclick="bkCovSet(\'full\',\'\')">Dans le style</button><button type="button" class="'+(c.full&&!c.solo?'on':'')+'" aria-pressed="'+(c.full&&!c.solo)+'" onclick="bkCovSet(\'full\',true)">Pleine page</button><button type="button" class="'+(c.solo?'on':'')+'" aria-pressed="'+!!c.solo+'" onclick="bkCovSet(\'full\',\'seul\')">Image seule</button></div>'+(c.solo?'<div class="bka-hint">L’image remplace toute la couverture, sans texte ajouté. Pratique pour une couverture faite dans Canva.</div>':''):'';
    return h.replace('<div class="re-lb">Logo</div>',pos+bank+'<div class="re-lb">Logo</div>');
  };
})();
function soinPick(k){
  var P=SOIN_PH.find(function(p){ return p[0]===k; }); if(!P||bk2Frozen()) return;
  fetch('photos/'+k+'.jpg').then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ return attReadFile(b); }).then(function(d){ var b=bkGet(); if(!b.id) return; b.cover=Object.assign({},b.cover||{},{img:d,imgW:1040,imgH:1471,full:true}); if(P[2]) b.cover.light=true; else delete b.cover.light; bkSave(b); bkCovRefresh(); toast('Photo posée sur la couverture','ok'); }).catch(function(){ toast('Photo indisponible : connecte-toi à Internet une première fois','err'); });
}
(function(){
  // une photo choisie par l'utilisateur : claire ou foncée ? mesuré sur le bas de l'image
  var _f=bkSave; bkSave=function(b){
    var c=b&&b.cover, r=_f.apply(this,arguments); if(c&&c.img&&c.img!==SO.lum&&c.full){ SO.lum=c.img; var im=new Image(); im.onload=function(){ try{ var v=document.createElement('canvas'); v.width=24; v.height=34; var x=v.getContext('2d'); x.drawImage(im,0,0,24,34); var d=x.getImageData(0,18,24,16).data, s=0; for(var i=0;i<d.length;i+=4) s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11; var lt=s/(d.length/4)>150, z=bkGet(); if(z.id===b.id&&z.cover&&z.cover.img===im.src&&!!z.cover.light!==lt){ if(lt) z.cover.light=true; else delete z.cover.light; bkSave(z); } }catch(e){} }; im.src=c.img; } return r; };
})();
var SO={lum:'',cv:{},q:Promise.resolve()};
// ── étagère : la vraie couverture de chaque livre, dessinée une fois puis gardée ──
function soinKey(b){ var c=b.cover||{}; return b.id+'|'+[b.title,b.sub,b.style,b.print,JSON.stringify(b.styleDef||''),c.color,(c.img||'').length,c.full,c.light,(c.logo||'').length,c.tag,c.team,c.year,c.shop,(b.items||[]).length,bonHex(bonPal().ink)].join('|'); }
function soinCover(b){
  var k=soinKey(b); if(SO.cv[k]) return Promise.resolve(SO.cv[k]);
  return SO.q=SO.q.catch(function(){}).then(function(){ if(SO.cv[k]) return SO.cv[k]; return poLibs().then(function(){ return window.jspdf?0:loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); }).then(function(){ return bkExtImages(b); }).then(function(){
    var z=Object.assign({},b,{show:Object.assign({},b.show||{},{toc:false,cmd:false,bon:false,fam:false}),chapters:[],texts:[],layout:null,index:null,plan:false,atts:[],fiche:''}); delete z.layout; var n=(b.items||[]).length;
    return bkWith(z,function(){ return bkPdf(Object.assign(z,{nCov:n}),[],{ret:true}); }); }).then(function(r){ return pdfjsLib.getDocument({data:r.bytes}).promise; }).then(function(d){ return d.getPage(1).then(function(p){ var v=p.getViewport({scale:.46}), c=document.createElement('canvas'); c.width=v.width; c.height=v.height; return p.render({canvasContext:c.getContext('2d'),viewport:v}).promise.then(function(){ d.destroy(); return SO.cv[k]=c.toDataURL('image/jpeg',.86); }); }); }); });
}
function soinShelf(){ document.querySelectorAll('#bk-wrap .so-cv[data-b]').forEach(function(e){ var b=bkAll().find(function(x){ return x.id===e.getAttribute('data-b'); }); if(!b) return; soinCover(bkNorm(b)).then(function(u){ if(e.isConnected){ e.style.backgroundImage='url('+u+')'; e.classList.add('ok'); } }).catch(function(x){ if(window.console) console.warn('couverture',x); }); }); }
(function(){
  var _k=bkCard; bkCard=function(b){ var h=_k.apply(this,arguments); return h.replace(/<div class="bka-mini[\s\S]*?<\/div>/,function(m){ return '<div class="so-cv" data-b="'+b.id+'" aria-hidden="true">'+m+'</div>'; }).replace('class="bc"','class="bc so-bc"'); };
  var _r=renderLivres; renderLivres=function(){ var r=_r.apply(this,arguments), l=bkAll(), s=document.querySelector('#bk-wrap>.sbar'); if(s&&l.length<3) s.remove(); var q=document.querySelector('#bk-wrap>.bp-srch'); if(q&&l.length<2&&!BKL.q) q.style.display='none'; soinShelf(); return r; };
})();
// ── dossiers vides : rangés dans une ligne à ouvrir ──
var SO_V={};
function soinVides(box,k){
  if(!box) return; var g=box.querySelector('.rf-grid:not(.sub)'); if(!g) return; var L=Array.prototype.filter.call(g.children,function(e){ var s=e.querySelector&&e.querySelector('small'); return s&&s.textContent.trim()==='Vide'; });
  if(L.length<3||L.length===g.children.length) return; var d=document.createElement('details'), v=document.createElement('div'); d.className='so-v'; d.open=!!SO_V[k]; d.innerHTML='<summary>'+ic('folder')+' '+L.length+' dossiers vides'+ic('chev-right')+'</summary>'; v.className='rf-grid'; L.forEach(function(e){ v.appendChild(e); }); d.appendChild(v); d.addEventListener('toggle',function(){ SO_V[k]=d.open; }); g.parentNode.insertBefore(d,g.nextSibling);
}
(function(){
  var _r=renderRec; renderRec=function(){ var r=_r.apply(this,arguments); soinVides(document.getElementById('rec-folders'),'r'); return r; };
  var _c=renderCat; renderCat=function(){ var r=_c.apply(this,arguments); soinVides(document.getElementById('cat-folders')||document.querySelector('#p-catalogue .rf-grid')&&document.querySelector('#p-catalogue .rf-grid').parentNode,'c'); return r; };
  // accueil : le bon en cours est déjà dans « Aujourd'hui »
  var _h=renderHome; renderHome=function(){ var r=_h.apply(this,arguments), c=document.getElementById('h-cur'), t=document.getElementById('h-today'); if(c&&t){ var n=orders.filter(function(o){ return o.status!=='validated'; }).length; c.classList.toggle('so-dup',n<2&&t.offsetParent!==null&&/Bon (en cours|du jour)/.test(t.textContent)); } return r; };
})();
