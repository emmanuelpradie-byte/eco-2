// ══ LIVRE : LE BON SUIT LE LIVRE ═══════════════════════════════════════
// Le bon garde les quantités du livre au moment où il a été fait (fromBook.q).
// Si le livre change ensuite (recette, quantité, multiplicateur), l'appli le
// signale dans l'aperçu, dans Contenu et sur le bon lui-même.
var BBN={no:{}};
function bbnQ(items){ var q={}; (items||[]).forEach(function(i){ var k=i.ingId||i.name; q[k]=Math.round(((q[k]||0)+(Number(i.qty)||0))*1000)/1000; }); return q; }
// null : rien à signaler ; sinon ce qui a changé
function bbnDiff(b){
  var o=b&&b.id&&b.items.length?bkdBonOf(b):null; if(!o) return null; var n; try{ n=bbnQ(bkWith(b,function(){ return bkdBonNew(b); }).items); }catch(e){ return null; }
  var a=o.fromBook&&o.fromBook.id===b.id&&o.fromBook.q||bbnQ(o.items), d={o:o,add:[],del:[],chg:[]}; function nm(k){ var i=ingredients.find(function(x){ return x.id===k; }); return i?i.name:k; }
  Object.keys(n).forEach(function(k){ if(!(k in a)) d.add.push(nm(k)); else if(Math.abs(n[k]-a[k])>Math.max(.0015,n[k]*.0005)) d.chg.push(nm(k)); }); Object.keys(a).forEach(function(k){ if(!(k in n)) d.del.push(nm(k)); });
  if(!d.add.length&&!d.del.length&&!d.chg.length) return null; d.k=JSON.stringify(n); return d;
}
function bbnTxt(d){ function p(L,u,v){ return !L.length?'':L.length<3?L.join(' et ')+' '+(L.length>1?v:u):L.length+' ingrédients '+v; } var t=[p(d.add,'ajouté','ajoutés'),p(d.del,'retiré','retirés'),p(d.chg,'à une autre quantité','à une autre quantité')].filter(Boolean).join(', '); return t.charAt(0).toUpperCase()+t.slice(1)+'.'; }
function bbnStrip(){
  var box=document.getElementById('bka-pv'), e=document.getElementById('bbn'); if(!box) return; var b=bkGet(), d=b.id&&!b.frozen?bbnDiff(b):null; if(!d||BBN.no[b.id]===d.k){ if(e) e.remove(); return; }
  if(!e){ e=document.createElement('div'); e.id='bbn'; e.className='bbn'; e.setAttribute('role','status'); box.insertBefore(e,document.getElementById('bka-pg')); } var val=d.o.status==='validated';
  e.innerHTML='<span><b>'+(val?'Le livre a changé depuis ce bon':'Ton bon n’est plus à jour')+'</b><small>'+esc(bbnTxt(d))+'</small></span><button type="button" class="btn btn-gold btn-sm" onclick="bbnUp()">'+(val?'Refaire un bon':'Mettre à jour')+'</button><button type="button" class="m-x" onclick="bbnNo()" aria-label="Masquer">'+ic('x')+'</button>'; BBN.k=d.k;
}
function bbnNo(){ BBN.no[bkGet().id]=BBN.k; bbnStrip(); }
function bbnUp(id){
  var cur=BK.cur; if(id) BK.cur=id; try{ var o=bkdBonSave(); } finally{ if(id&&!cur) BK.cur=cur; } if(!id){ bbnStrip(); } else if(o) openEditBon(o.id); }
(function(){
  function mark(o,b){ if(!o||!b||!b.id) return; o.fromBook=Object.assign({},o.fromBook||{},{id:b.id,title:(b.title||'').trim(),q:bbnQ(bkWith(b,function(){ return bkdBonNew(b); }).items)}); persist(); }
  var _s=bkdBonSave; bkdBonSave=function(){ var b=bkGet(), k=bkdBonOf(b), q=k&&k.status!=='validated'&&k.fromBook&&k.fromBook.q, own=q?k.items.filter(function(i){ return !((i.ingId||i.name) in q); }):[], o=_s.apply(this,arguments); if(!o) return o;
    own.forEach(function(i){ if(o===k&&!o.items.some(function(x){ return x.ingId?x.ingId===i.ingId:x.name===i.name; })) o.items.push(i); });   // ce que tu as ajouté toi-même au bon reste
    mark(o,b); return o; };
  var _m=bkMakeBon; bkMakeBon=function(){ var b=bkGet(), o=_m.apply(this,arguments); if(o&&o.id) mark(o,b); return o; };
  var _d=bksDraw; bksDraw=function(){ var r=_d.apply(this,arguments); try{ if(bksVisible()) bbnStrip(); }catch(e){ if(window.console) console.warn(e); } return r; };
  var _h=bksCntHTML; bksCntHTML=function(b){ var h=_h.apply(this,arguments), d=b.show&&b.show.bon===true&&!b.frozen?bbnDiff(b):null, i=h.indexOf('<div class="bkd-bon">'); return d&&i>=0?h.slice(0,i)+'<p class="bbn-n">'+ic('info')+' Le livre a changé depuis ce bon. '+esc(bbnTxt(d))+'</p>'+h.slice(i):h; };
  // sur le bon : il vient d'un livre qui a changé
  var _r=beRecap; beRecap=function(){ var r=_r.apply(this,arguments); try{ var f=curBon&&curBon.fromBook, b=f&&!f.day&&bkAll().find(function(x){ return x.id===f.id; }), box=document.getElementById('be-recap'); if(!box||!b||b.bonId!==curBon.id||curBon.status==='validated'||b.frozen) return r; var d=bbnDiff(bkNorm(b)); if(!d) return r;
    var e=document.createElement('div'); e.className='bbn in'; e.innerHTML='<span><b>Le livre a changé depuis ce bon</b><small>'+esc(bbnTxt(d))+'</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="bbnUp(\''+b.id+'\')">Mettre à jour</button>'; box.insertBefore(e,box.firstChild); }catch(x){ if(window.console) console.warn(x); } return r; };
})();
