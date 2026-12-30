// ══ LIVRE : OPTIONS D'UNE PHOTO ════════════════════════════════════════
// Menu ouvert par un appui long sur la photo, dans la fenêtre d'une recette
// (bookpage.js) ou de la couverture (bookcover.js). La place est gardée dans
// ph.r = {x, y, w, h}, en points de la page.
var BPT={mn:null,up:0}, BPT_HOLE=false, BPT_W=595.28, BPT_H=841.89;
function bptBox(r){ var w=Math.max(64,Math.min(BPT_W,r.w)), h=Math.max(64,Math.min(BPT_H,r.h)), f=function(v){ return Math.round(v*10)/10; }; return {x:f(Math.max(0,Math.min(BPT_W-w,r.x))),y:f(Math.max(0,Math.min(BPT_H-h,r.y))),w:f(w),h:f(h)}; }
// « Annuler » ne remet que ce que le geste a changé : le reste, modifié entre-temps, est gardé
function bptBack(was,aft,cur){
  var J=JSON.stringify, P=function(o){ return !!o&&typeof o==='object'&&!Array.isArray(o); }, cl=function(v){ return JSON.parse(J(v)); };
  function kid(x){ return P(x)?(x.k||'')+'|'+(x.id||''):J(x); }
  function list(w,a,c){ var M={}; a.forEach(function(x){ M[kid(x)]=x; }); w.forEach(function(x,i){ var k=kid(x), y=M[k], z=c.find(function(q){ return kid(q)===k; }); if(y&&z&&P(x)) obj(x,y,z); else if(!y&&!z) c.splice(Math.min(i,c.length),0,cl(x)); }); for(var i=c.length-1;i>=0;i--){ var k=kid(c[i]); if(M[k]&&!w.some(function(x){ return kid(x)===k; })) c.splice(i,1); } }
  function obj(w,a,c){ Object.keys(Object.assign({},w,a)).forEach(function(k){ if(k==='updatedAt'||J(w[k])===J(a[k])) return; if(P(w[k])&&P(a[k])&&P(c[k])) return obj(w[k],a[k],c[k]); if((k==='items'||k==='layout'||k==='chapters'||k==='texts')&&Array.isArray(w[k])&&Array.isArray(a[k])&&Array.isArray(c[k])) return list(w[k],a[k],c[k]); if(w[k]===undefined) delete c[k]; else c[k]=cl(w[k]); }); }
  obj(was,aft,cur); return cur;
}
function bptUndo(t,was,id){ if(window.BPE&&BPE.on&&!/copiée/.test(t)) return;   // dans la fenêtre de la recette, les flèches annulent
  var g=function(){ return bkAll().find(function(x){ return x.id===id; }); }, aft=JSON.stringify(g()||null); toastUndoIc(t,function(){ var c=g(); if(!c) return; bkSave(bptBack(JSON.parse(was),JSON.parse(aft)||{},c)); if(BK.cur===id){ bksRe0(); bksLive(true); } },'check'); }
function bptRec(id){ return bkWith(bkGet(),function(){ return bkR(id); }); }

// ══ AJOUTER UNE PHOTO ══ cadre en pointillés, sur l'écran seulement, dans la place libre de la page
function bptPlus(id,t,r){ var n=document.createElement('button'); n.type='button'; n.className='bpt-add'+(r.w?'':' s'); n.innerHTML=ic(t?'image':'imgplus')+(r.w?'<span>'+(t||'Ajouter une photo')+'</span>':''); n.title=t||'Ajouter une photo'; n.setAttribute('aria-label',n.title); n.style.left=(r.x/BPT_W*100).toFixed(3)+'%'; n.style.top=(r.y/BPT_H*100).toFixed(3)+'%'; if(r.w) n.style.width=(r.w/BPT_W*100).toFixed(3)+'%'; if(r.h) n.style.height=(r.h/BPT_H*100).toFixed(3)+'%'; n.onclick=function(e){ e.stopPropagation(); if(t) bptShow(id); else bktAdd(id); }; return n; }
// y : bas du texte, bot : bas de la page utile, c : milieu du texte
function bptFree(y,bot,c){ var h=Math.min(190,bot-y-36); return h>=74?{x:c-125,y:y+26,w:250,h:h}:{x:14,y:14,w:0,h:0}; }
// null : la recette a déjà sa photo ; '' : à ajouter ; sinon texte pour la remettre
function bptMiss(b,id){ var R=bkR(id), has=R&&bkdHasPh(R); if(!R||R.image==='⊛'||!recipes.some(function(q){ return q.id===id; })) return null; if(!has) return ''; return bksDef(b).tbl&&bkGetItem(b,id)&&bkdPlc(b,id).t==='n'?'Remettre la photo':null; }
(function(){
  var _t=bksTools; bksTools=function(x,p,e){
    var r=_t.apply(this,arguments), hs=x.querySelector('.bka-hs'), b=bkGet(), A=BKS.hits||[], g, t, z; if(!hs) return r; hs.querySelectorAll('.bpt-add').forEach(function(n){ n.remove(); }); if(!e||b.frozen||BKS.fm==='duo'||!A.length) return r;
    if(e.k==='cover'){ if(p===1&&!(b.cover||{}).img&&!bkdBook(b).length) hs.appendChild(bptPlus('','',{x:20,y:20,w:0,h:0})); return r; }
    g=bmvG(p); if(e.k!=='rec'||!g||g.to!==p) return r; t=bptMiss(b,e.id); if(t===null) return r; z=A.filter(function(q){ return q.p===p&&q.t==='end'; }).pop(); hs.appendChild(bptPlus(e.id,t,z&&!g.rot?bptFree(z.y,z.bot,z.x+z.w/2):bksDef(b).tbl||g.rot?{x:14,y:14,w:0,h:0}:{x:462,y:26,w:0,h:0})); return r; };
})();

// ══ OPTIONS (appui long) ══
function bptMenu(id,r,x,y){
  var up=BPT.up; bptMenuX(); BPT.up=up; try{ document.getElementById('toast').classList.remove('show'); }catch(e){} var b=bkGet(), c=b.cover||{}, D=bksDef(b), L=[], own=!id&&c.img, src, it, R, m, pid=id; if(bk2Frozen()) return;
  if(id){ it=bkGetItem(b,id); R=bptRec(id); if(!it||!R) return; src=R.image; m=(it.ph||{}).m; } else if(own){ src=c.img; m=c.m; } else { pid=bptCovId(b); R=pid&&bptRec(pid); it=pid&&bkGetItem(b,pid); src=R&&R.image; m=it&&(it.ph||{}).m; }
  m=bktOf(m,src); var us=bktUses(b), nk=D.k==='encres'&&b.print==='n', cut=us?!(m&&m.no)&&bptCk(src,function(){ if(BPT.mn&&BPT.mk===src) bptMenu(id,r,x,y); })!==false:!!(m&&m.y), solo=!id&&/^(plein|seul)$/.test(bkcK(b)), J=function(s){ return "'"+escJS(s||'')+"'"; }, add=function(i,t,f,cl){ L.push('<button type="button" role="menuitem" class="'+(cl||'')+'" onclick="bptMenuX();'+f+'"><span>'+t+'</span>'+ic(i)+'</button>'); }, seg=function(t,A){ L.push('<div class="sg"><small>'+t+'</small><div role="group" aria-label="'+t+'">'+A.map(function(a){ return '<button type="button" class="'+(a[2]?'on':'')+'" aria-pressed="'+!!a[2]+'" onclick="bptMenuX();'+a[1]+'">'+a[0]+'</button>'; }).join('')+'</div></div>'); };
  BPT.mr=r; BPT.mk=src; if(id&&BPE.on){ var lk=(it.ph||{}).k; add(lk?'unlock':'lock',lk?'Libérer la photo':'Fixer à cette place','bpeLock()'); } if(src){ add('crop','Recadrer et régler',own?"bcrOpen('')":'bcrOpen('+J(pid)+(id?',BPT.mr':'')+')'); if(!solo&&!nk){ add(cut?'image':'cutb',cut?'Remettre le fond':'Enlever le fond','bptCut('+J(own?'':pid)+','+!cut+')'); if(!cut&&id&&b.items.length>1) add('sparkle','Enlever le fond partout','bsgAll()'); if(cut) add('edit','Retoucher le détourage','bktOpen('+J(own?'':pid)+')'); } }
  if(id){ add('upload','Remplacer la photo','bktAdd('+J(id)+')'); var t=bkdPlc(b,id), fr=!!t.r; seg('Taille',[['Petite',"bptSize("+J(id)+",'s')",!fr&&t.t==='s'],['Grande',"bptSize("+J(id)+",'b')",!fr&&t.t==='b'],['Page entière',"bptSize("+J(id)+",'p')",!fr&&t.t==='p']]); if(fr){ add('undo','Remettre la place du style','bptAuto('+J(id)+')'); } add('trash','Retirer du livre','bptHide('+J(id)+')','del'); }
  else { add('upload',own?'Remplacer la photo':'Choisir une autre photo','bktAdd(\'\')'); var tp=bkcTps(b).split('').filter(Boolean); if(tp.length>1) seg(tp[0]==='g'?'Bandeau du titre':'Titre',tp.map(function(q){ return [BKC_N[q],"bptTp('"+q+"')",bkvTp(b)===q]; })); if(c.z) add('undo','Recentrer la photo','bptTp(\'\',1)'); add('trash','Retirer la photo','bptHide(\'\')','del'); }
  var w=document.createElement('div'); w.className='bpt-mw'; w.innerHTML='<div class="bpt-mn" role="menu" aria-label="Options de la photo">'+L.join('')+'</div>'; document.body.appendChild(w); BPT.mn=w; var n=w.firstChild, h=n.offsetHeight, W=innerWidth, H=innerHeight; n.style.left=Math.max(10,Math.min(W-n.offsetWidth-10,x-n.offsetWidth/2))+'px'; var hi=y+h+14>H; n.style.top=Math.max(10,hi?Math.min(H-h-12,y-h-14>10?y-h-14:H-h-12):y+10)+'px';
  w.oncontextmenu=function(e){ e.preventDefault(); }; w.addEventListener('pointerdown',function(e){ if(e.target===w&&!BPT.up) bptMenuX(); }); w.onkeydown=function(e){ var q=[].slice.call(n.querySelectorAll('button')), i=q.indexOf(document.activeElement); if(e.key==='Escape'){ e.stopPropagation(); bptMenuX(); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); q[(i+(e.key==='ArrowDown'?1:-1)+q.length)%q.length].focus(); } }; n.querySelector('button').focus({preventScroll:true});
  // le doigt encore posé après l'appui long ne choisit rien
  if(BPT.up){ n.style.pointerEvents='none'; var free=function(){ setTimeout(function(){ BPT.up=0; n.style.pointerEvents=''; },60); window.removeEventListener('pointerup',free,true); window.removeEventListener('pointercancel',free,true); window.removeEventListener('touchend',free,true); }; window.addEventListener('pointerup',free,true); window.addEventListener('pointercancel',free,true); window.addEventListener('touchend',free,true); }
}
// produit trouvé sur cette photo ? Regardé dès que le doigt se pose ; false : le fond est encore là
function bptCk(src,fn){ var e=BKD_IM[src], k=e&&(e.mk||'')+e.s.length+e.s.slice(-60), C=BPT.ck||(BPT.ck={}); if(!e) return; if(k in C) return C[k]; bkvImg(e.s0||e.s).then(function(im){ var m=null; try{ m=im&&bkvMask(im); }catch(x){} C[k]=!!m; if(!m&&fn) fn(); }); }
function bptMenuX(){ if(BPT.mn){ BPT.mn.remove(); BPT.mn=null; } BPT.up=0; }
// recette dont la photo est en couverture
function bptCovId(b){ var L=bkdBook(b), a=(b.cover||{}).auto, r=a&&L.find(function(x){ return x.id===a; }), S; if(!r&&L[0]) try{ S=BK_ST; BK_ST=bksStyle(b); var q=bkdCovPh(b)[0]; r=q&&L.find(function(x){ return x.id===q.id; }); }catch(e){} finally{ BK_ST=S; } return (r||L[0]||{}).id||''; }
function bptChg(t,fn){ var b=bkGet(), was=JSON.stringify(b); if(bk2Frozen()||fn(b)===false) return; bkSave(b); bksRe0(); bksLive(true); if(t) bptUndo(t,was,b.id); }
function bptPh(b,id,fn){ var o=bkGetItem(b,id); if(!o) return false; o.ph=Object.assign({},o.ph||{}); fn(o.ph); if(!Object.keys(o.ph).length) delete o.ph; }
function bptSize(id,t){ bptChg('Taille de la photo changée',function(b){ var o=bkGetItem(b,id), r=o&&(o.ph||{}).r; if(t==='p'&&o&&o.ly&&o.ly.b&&r) bpeUp(o.ly,r); return bptPh(b,id,function(p){ p.t=t; delete p.r; }); }); }
function bptAuto(id){ bptChg('Place du style remise',function(b){ return bptPh(b,id,function(p){ delete p.r; delete p.p; }); }); }
function bptShow(id){ bptChg('',function(b){ return bptPh(b,id,function(p){ var g=(b.show||{}).photo; if(g==='n'||!bksPhoto(b)||bksPhoto(b)==='n') p.t='b'; else delete p.t; }); }); }
function bptHide(id){ bptChg(id?'Photo retirée du livre':'Photo retirée de la couverture',function(b){ if(id) return bptPh(b,id,function(p){ p.t='n'; }); b.cover=Object.assign({},b.cover||{}); if(b.cover.img) ['img','imgW','imgH','m','e','z','full'].forEach(function(k){ delete b.cover[k]; }); b.cover.auto='non'; }); bkCovRefresh(); }
function bptTp(k,z){ bptChg('Couverture modifiée',function(b){ b.cover=Object.assign({},b.cover||{}); if(k) b.cover.tp=k; if(z) delete b.cover.z; }); }
// fond enlevé ou remis d'un geste ; si l'appli ne trouve pas le produit, on l'entoure au doigt
function bptCut(id,on){
  var b=bkGet(), us=bktUses(b), own=!id, c=b.cover||{}, src=own?c.img:(bptRec(id)||{}).image; if(!src) return; function put(m){ bptChg(on?'Fond enlevé':'Fond remis',function(b){ var s=bktSig(src); if(m) m.s=s; if(own){ b.cover=Object.assign({},b.cover||{}); if(m) b.cover.m=m; else delete b.cover.m; } else return bptPh(b,id,function(p){ if(m) p.m=m; else delete p.m; }); }); }
  if(!on) return put(us?{no:1}:null); toast('Je cherche le produit…','info'); bsgWait(id,true); var auto=function(){ return bkdLoad(src).then(function(){ var e=BKD_IM[src]; return e&&bkvImg(e.s0||e.s); }).then(function(im){ var m=null; try{ m=im&&BKT.auto(im); }catch(e){} if(m) return put(us?null:{y:1,t:[]}); toast('Fais le tour du produit avec ton doigt','info'); setTimeout(function(){ bktOpen(id); },500); }); };
  bsgPhoto(b,id).then(function(m){ bsgWait('',false); if(bkGet().id!==b.id) return; if(m) put(m); else auto(); },function(e){ bsgWait('',false); bsgErr(e); auto(); });
}
