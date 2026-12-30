// ══ LIVRE : CHOIX DES POLICES ══════════════════════════════════════════
// b.font = {t: police des titres, x: police du texte} ; sans réglage, celles du
// style. Une police peut aussi être donnée à un seul bloc (bookblocs.js).
//  k clé · n nom · g genre · t taille des titres · x taille du texte (0 : titres seulement) · s écriture liée (pas de capitales)
var BKP_L=[
  {k:'poppins',n:'Poppins',g:'Simple',x:.92},{k:'archivo',n:'Archivo',g:'Simple',x:.97},{k:'jost',n:'Jost',g:'Simple',x:1},{k:'source',n:'Source Sans',g:'Simple',x:1.05},{k:'carlito',n:'Carlito',g:'Simple',x:1.07},{k:'raleway',n:'Raleway',g:'Simple',x:1},{k:'josefin',n:'Josefin',g:'Simple',x:1.05},{k:'brico',n:'Bricolage',g:'Simple',x:1},{k:'oswald',n:'Oswald',g:'Simple',t:1.08,x:1},
  {k:'garamond',n:'Garamond',g:'Classique',t:1.08,x:1.13},{k:'playfair',n:'Playfair',g:'Classique',x:1},{k:'lora',n:'Lora',g:'Classique',x:1},{k:'marcellus',n:'Marcellus',g:'Classique',x:1.03},
  {k:'abril',n:'Abril',g:'Affiche',x:0},{k:'limelight',n:'Limelight',g:'Affiche',x:0},{k:'amatic',n:'Amatic',g:'Affiche',t:1.45,x:0},
  {k:'caveat',n:'Caveat',g:'À la main',t:1.3,x:1.3,s:1},{k:'covered',n:'Covered',g:'À la main',t:1.2,x:0,s:1},{k:'reenie',n:'Reenie',g:'À la main',t:1.5,x:0,s:1},{k:'dancing',n:'Dancing',g:'À la main',t:1.12,x:0,s:1},{k:'pacifico',n:'Pacifico',g:'À la main',x:0,s:1}
];
function bkpOf(k){ return BKP_L.find(function(p){ return p.k===k; })||null; }
(function(){
  Object.assign(BKD_FAM,{playfair:['playfair','playfair-b'],oswald:['oswald','oswald-b'],abril:['abril','abril'],caveat:['caveat','caveat'],dancing:['dancing','dancing'],pacifico:['pacifico','pacifico'],amatic:['amatic','amatic'],lora:['lora','lora-b']});
  var _f=bkdFont; bkdFont=function(doc,k){ return k==='poppins'?'Poppins':_f.apply(this,arguments); };
  // titres : police choisie, même dans « Mon thème »
  var _t=bkTF; bkTF=function(doc,F,st,txt){ if(BK_ST&&!BK_ST.tbl&&BK_ST.tf&&bkpOf(BK_ST.tf)){ doc.setFont(bkdFont(doc,BK_ST.tf)||F,st); return; } return _t.apply(this,arguments); };
  var _s=bksStyle; bksStyle=function(b){ return bkpPut(_s.apply(this,arguments),(b&&b.font)||{}); };
  var _k=soinKey; soinKey=function(b){ return _k(b)+'|'+JSON.stringify(b.font||''); };
  var _h=bksStyHTML; bksStyHTML=function(b){ return _h.apply(this,arguments)+bkpHTML(b); };
})();
// applique les polices choisies à un style
function bkpPut(s,f){
  var t=f.t&&bkpOf(f.t), x=f.x&&bkpOf(f.x), t0=bkpOf(s.tf||s.body||'poppins')||{}; if(!t&&!x) return s;
  if(x&&x.x){ s.tf=s.tf||s.body||'poppins'; s.body=x.k; s.bs=x.x; }
  if(t){ s.tf=t.k; if(s.ts) s.ts=Math.round(s.ts*(t.t||1)/(s.hand?1.2:t0.t||1)*10)/10; if(t.s){ s.up=0; s.sp=0; } }
  return s;
}
function bkpDef(b){ var s=bksDef(b); return {t:s.tf&&s.tf!=='times'?s.tf:s.body||'poppins',x:s.body||'poppins'}; }
function bkpNm(k){ var p=bkpOf(k==='bricox'?'brico':k); return p?p.n:'Poppins'; }
function bkpFam(k){ if(k==='poppins'||!k) return 'Poppins'; k=k==='bricox'?'brico':k; bkdWeb(k); return "'bk-"+k+"',Poppins"; }
function bkpHTML(b){
  var f=b.font||{}, D=bkpDef(b); function row(k,l){ var c=f[k]||D[k]; return '<button type="button" class="bkp-r" onclick="bkpBook(\''+k+'\')"><small>'+l+'</small><b style="font-family:'+bkpFam(c)+'">'+(k==='t'?'Pain au levain':'Farine, eau, sel, levain')+'</b><span>'+bkpNm(c)+(f[k]?'':' · du style')+'</span>'+ic('chev-right')+'</button>'; }
  return '<div class="bkp-w"><h4 class="bka-h">Polices</h4>'+row('t','Titres')+row('x','Texte')+(f.t||f.x?'<button type="button" class="btn btn-ghost btn-sm bkt-b" onclick="bkpBack()">'+ic('undo')+' Remettre les polices du style</button>':'')+'</div>';
}
function bkpBook(k){ if(bk2Frozen()) return; var b=bkGet(), f=b.font||{}, D=bkpDef(b); bkpAsk({t:k==='t'?'Police des titres':'Police du texte',x:k==='x',cur:f[k]||'',def:D[k],smp:k==='t'?(bkWith(b,function(){ var r=b.items.length&&bkR(b.items[0].id); return r&&r.name; })||'Pain au levain'):'',f:function(v){ var z=bkGet(); z.font=Object.assign({},z.font||{}); if(v) z.font[k]=v; else delete z.font[k]; if(!Object.keys(z.font).length) delete z.font; bksRe(z); }}); }
function bkpBack(){ if(bk2Frozen()) return; var b=bkGet(); delete b.font; bksRe(b); }
// fenêtre de choix. o : {t titre, x texte seulement, cur, def, smp exemple, f(clé ou '')}
function bkpAsk(o){
  bkpAsk.o=o; var ov=document.getElementById('m-bkpol'); if(!ov){ ov=document.createElement('div'); ov.className='ov'; ov.id='m-bkpol'; document.body.appendChild(ov); } document.body.appendChild(ov);
  var L=BKP_L.filter(function(p){ return !o.x||p.x; }), G=[]; L.forEach(function(p){ if(G.indexOf(p.g)<0) G.push(p.g); }); var smp=esc(String(o.smp||(o.x?'850 g Farine T65':'Pain au levain')).slice(0,26));
  function one(k,n,fam,on){ return '<button type="button" class="bkp-o'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="bkpGo(\''+k+'\')"><b style="font-family:'+fam+'">'+smp+'</b><small>'+n+'</small></button>'; }
  ov.innerHTML='<div class="modal bkp-m" role="dialog" aria-modal="true" aria-labelledby="bkp-t"><div class="m-grip"></div><div class="m-hdr"><h3 id="bkp-t">'+esc(o.t)+'</h3><button type="button" class="m-x" onclick="closeMod(\'m-bkpol\')" aria-label="Fermer">'+ic('x')+'</button></div><div class="m-body"><div class="bkp-g">'+one('','Celle du style : '+bkpNm(o.def),bkpFam(o.def),!o.cur)+'</div>'+G.map(function(g){ return '<h4 class="bka-h">'+g+'</h4><div class="bkp-g">'+L.filter(function(p){ return p.g===g; }).map(function(p){ return one(p.k,p.n,bkpFam(p.k),o.cur===p.k); }).join('')+'</div>'; }).join('')+'</div></div>';
  openMod('m-bkpol'); try{ boTop('m-bkpol'); }catch(e){}
}
function bkpGo(k){ var o=bkpAsk.o; closeMod('m-bkpol'); if(o) o.f(k); }
