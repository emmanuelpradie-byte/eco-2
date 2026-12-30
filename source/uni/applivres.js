// ══ LIVRES DE L'APPLI + STYLE « COUPE DE FRANCE » ══════════════════════
// Un livre « de base » est un partage de type « book » : il n'appartient à
// aucun compte. Il ne garde que la liste des recettes (elles aussi de base,
// dans Partage), le style et les chapitres. L'ouvrir crée un exemplaire à soi
// dans Livres : on peut le modifier, l'original ne bouge pas. Les recettes de
// l'exemplaire sont lues dans Partage, sans remplir le carnet.
var AB={key:'',snap:{rec:{},ing:{}},ids:{}};
function abRows(){ return (typeof sharedList==='function'?sharedList():[]).filter(function(x){ return shType(x)==='book'; }); }
function abN(s){ return normTxt(String(s||'')); }
// recettes de Partage → recettes lisibles par le livre (une sous-recette de même nom qu'une fiche du livre est cette fiche)
function abSnap(b){
  var S=(typeof CLOUD!=='undefined'&&CLOUD.shared)||{}, sids=(b.items||[]).map(function(x){ return String(x.id||''); }).filter(function(i){ return i.indexOf('ab:')===0; }).map(function(i){ return i.slice(3); }).filter(function(i){ return i.indexOf('s:')!==0; });
  (b.abSids||[]).forEach(function(i){ if(sids.indexOf(i)<0) sids.push(i); });
  var key=ingredients.length+'|'+sids.map(function(i){ return i+(S[i]?S[i].updated_at:'-'); }).join('|'); if(AB.key===key) return AB.snap;
  var out={rec:{},ing:{}}, by={};
  sids.forEach(function(i){ var x=S[i]; if(x&&!x.deleted&&x.data) by[abN(x.data.name)]='ab:'+i; });
  function ing(it){ var own=ingredients.find(function(g){ return abN(g.name)===abN(it.n); }); if(own) return own.id; var id='abi:'+abN(it.n); if(!out.ing[id]) out.ing[id]={id:id,name:it.n,cat:it.cat||'Autre',unit:it.u||'kg',price:it.price||0,buyPrice:it.buyPrice!=null?it.buyPrice:(it.price||0),unitWeight:it.unitWeight||null,allergens:(it.allergens||[]).slice(),allergensSet:!!it.allergensSet,priceHistory:[]}; return id; }
  function rec(id,d,at,sub){
    if(out.rec[id]) return id; var r=out.rec[id]={id:id,name:d.name,cat:d.cat||'',image:sub?'⊛':(d.image||''),notes:d.notes||'',items:[],createdAt:at,updatedAt:at}; if(d.notesHtml&&typeof rteClean==='function') r.notesHtml=rteClean(d.notesHtml); if(d.pcs) r.pcs=d.pcs;
    r.items=(d.items||[]).map(function(it,n){ if(it.t==='i') return {id:id+'#'+n,type:'ingredient',refId:ing(it),qty:it.qty,unit:it.unit}; var k=abN(it.sub&&it.sub.name), t=by[k]||('ab:s:'+k); if(!by[k]) rec(t,it.sub,at,true); return {id:id+'#'+n,type:'recipe',refId:t,qty:it.qty,unit:it.unit||'x'}; }); return id;
  }
  sids.forEach(function(i){ var x=S[i]; if(x&&!x.deleted&&x.data) rec('ab:'+i,x.data,x.updated_at,false); });
  // pas encore reçue de Partage : la recette garde sa place dans le livre
  (b.items||[]).forEach(function(x){ if(/^ab:/.test(x.id)&&!out.rec[x.id]) out.rec[x.id]={id:x.id,name:(x.ov&&x.ov.name)||x.n||'Recette de Partage',cat:'',image:'',notes:'',items:[],updatedAt:''}; });
  AB.key=key; AB.snap=out; return out;
}
function abOpen(id){
  var x=((typeof CLOUD!=='undefined'&&CLOUD.shared)||{})[id]; if(!x||!x.data||!x.data.book) return;
  if(!bkUnlocked()){ goPage('livre'); return; }
  try{ closeMod('m-shr'); }catch(e){}
  var l=bkAll(), b=l.find(function(z){ return z.app===id; });
  if(!b){ b=JSON.parse(JSON.stringify(x.data.book)); b.id=uid(); b.app=id; b.createdAt=b.updatedAt=now(); b.abSids=(b.items||[]).map(function(i){ return i.sid; });
    b.items=(b.items||[]).map(function(i){ var o=Object.assign({},i,{id:'ab:'+i.sid}); delete o.sid; return o; }); l.unshift(b); bkPutAll(l); toast('« '+(b.title||'Livre')+' » est dans tes livres : tu peux le modifier','ok'); }
  bkOpen(b.id);
}
function abCard(x){
  var d=x.data, n=(d.book.items||[]).length;
  return '<div class="rt sh-book" role="button" tabindex="0" onclick="abOpen(\''+escJS(x.id)+'\')" onkeydown="if(event.key===\'Enter\')this.click()"><div class="rt-ph'+(d.image?' img':'')+'" style="--ch:35">'+(d.image?'<img src="'+esc(d.image)+'" alt="" loading="lazy">':'<span class="rt-em rt-ic">'+ic('book')+'</span>')+'</div>'+
    '<div class="rt-b"><div class="rt-n">'+esc(d.name)+'</div><div class="rt-m">'+n+' recettes</div><div class="rt-c">'+ic('book')+' Livre de l’appli</div></div></div>';
}
(function(){
  var _s=bkSnapOf; bkSnapOf=function(b){ var r=_s.apply(this,arguments); return r||!b||!b.app?r:{s:abSnap(b),over:false}; };
  var _g=bkGone; bkGone=function(id){ return /^ab:/.test(String(id))?false:_g.apply(this,arguments); };
  // un bon tiré du livre : ses ingrédients entrent au catalogue (sans doublon), comme pour un bon copié de Partage
  function cat(b){ if(!b||!b.app) return; var S=abSnap(b), n=0; Object.keys(S.ing).forEach(function(id){ if(!ingredients.some(function(g){ return g.id===id; })){ ingredients.push(JSON.parse(JSON.stringify(S.ing[id]))); n++; } }); if(n){ if(typeof memoClear==='function') memoClear(); persist(); } }
  var _mb=bkMakeBon; bkMakeBon=function(){ cat(bkGet()); return _mb.apply(this,arguments); };
  var _bs=bkdBonSave; bkdBonSave=function(){ cat(bkGet()); return _bs.apply(this,arguments); };
  // ordre du livre d'origine : celui de la liste, chapitre par chapitre
var _o=bkSortList; bkSortList=function(){ var L=_o.apply(this,arguments), b=BK_CTX; return b&&b.natOrder?nat(b,L):L; };
  var _so=bkSorted; bkSorted=function(b){ var c=BK_CTX; BK_CTX=b; try{ return _so.apply(this,arguments); } finally{ BK_CTX=c; } };
  function nat(b,L){ var p={}; (b.items||[]).forEach(function(x,i){ p[x.id]=i+1; }); return L.map(function(x,i){ return {x:x,c:bkCatOf(bkR(x.id)),n:p[x.id]||1e4+i}; }).sort(function(u,v){ return bkCmpCat(u.c,v.c)||u.n-v.n; }).map(function(z){ return z.x; }); }
  // quantités du livre d'origine tant qu'on n'a rien demandé à produire ; dès qu'une recette est multipliée, les besoins s'additionnent
  var _e=bkExpand; bkExpand=function(b){ var L=_e.apply(this,arguments); if(!b||!b.app||(b.items||[]).some(function(x){ return Number(x.m||1)!==1||bksTodo(b,x); })) return L; BK_SUMS={}; return L.map(function(x){ return x.m===1?x:Object.assign({},x,{m:1}); }); };
  // Livres : ceux de l'appli sous les siens
  var _l=renderLivres; renderLivres=function(){ var r=_l.apply(this,arguments), w=document.getElementById('bk-wrap'); if(!w||BK.cur) return r;
    var q=normTxt(BKL.q||''), L=abRows().filter(function(x){ return !q||ecoHas(x.data.name,q); }); if(!L.length) return r;
    w.insertAdjacentHTML('beforeend','<div class="ab-sec"><div class="sh"><div class="sh-t">Livres de l’appli</div></div><div class="rgrid tiles">'+L.map(abCard).join('')+'</div></div>'); return r; };
  // les partages arrivent après l'ouverture de la page
  var _p=clPull; clPull=function(){ var n=abRows().length; return _p.apply(this,arguments).then(function(v){ try{ if(CUR==='livre'&&!BK.cur&&abRows().length!==n&&!(document.activeElement&&document.activeElement.id==='bkl-q')) renderLivres(); }catch(e){} return v; }); };
  // style : celui des livrets de concours (titres Futura, bande beige, photo en face)
  var i=BKD_L.findIndex(function(s){ return s.k==='ble'; }), o=BKD_L[i], c=Object.assign({},o,{k:'coupe',m:'ble',n:'Coupe de France',d:'Livret de concours : photo en face, bande beige, chapitres en travers',ts:26,sec:null,trav:1,photo:'p',cover:'coupe',pal:{ink:[35,31,32],beige:[240,221,189],alt:[250,245,236],sep:[190,180,164],acc:[35,31,32]}});
  BKD_L.splice(i+1,0,c); BK_STYLES.splice(BK_STYLES.indexOf(o)+1,0,c);
  // photos laissées telles quelles, chapitre dans la bande, source déjà dite sur la couverture
  var _k=bkdTk; bkdTk=function(s){ return s&&s.trav&&s.tn!=='acc'?'':_k.apply(this,arguments); };
  var _f=bkFiche; bkFiche=function(b,r){ var f=_f.apply(this,arguments); if(b&&b.app) f.process.forEach(function(p){ if(/^\s*Source : /.test(p.text||'')){ p.text=String(p.text).replace(/^\s*Source : [^\n]*\n*/,''); if(p.html) p.html=p.html.replace(/^\s*(<(p|div)[^>]*>)?\s*Source : [^<]*(<\/\2>)?(\s*<br\s*\/?>)*/,''); } });
    if(bksDef(b).trav&&bkChaps(b).length&&!/^__/.test(bkGroupOf(b,r.id))) f.cat=bkCatOf(r); return f; };
  // page de chapitre : le nom en travers, sur fond blanc
  var _x=bkdSection; bkdSection=function(X,name,recs){ var S=BK_ST; if(!S||!S.trav) return _x.apply(this,arguments); var doc=X.doc, T=String(name), PW=595.28, PH=841.89, fs=64, a=38*Math.PI/180, w; bksPaper(doc); doc.setFillColor(255,255,255); doc.rect(0,0,PW,PH,'F'); bkTF(doc,X.F,'bold',T); for(;fs>24;fs-=2){ doc.setFontSize(fs); if(doc.getTextWidth(T)<=560) break; } w=doc.getTextWidth(T); doc.setTextColor.apply(doc,S.pal.ink); doc.text(T,PW/2-Math.cos(a)*w/2,PH/2-Math.sin(a)*w/2+fs*.3,{angle:-38}); };
})();
