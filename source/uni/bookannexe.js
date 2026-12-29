// ══ LIVRE : L'ANNEXE ═══════════════════════════════════════════════════
// Le bon d'économat et l'index forment la dernière partie du livre, « Annexe » :
// son titre dans le sommaire et, si le livre a des pages intercalaires, la sienne.
var BK_ANX='Annexe';
function bkAnxK(e){ return e.k==='bon'||e.k==='index'; }
// première page d'annexe : bon ou index placé après la dernière recette
function bkAnxAt(lay){ var l=-1, i; lay.forEach(function(e,j){ if(e.k==='rec') l=j; }); for(i=l+1;i<lay.length;i++) if(bkAnxK(lay[i])) return i; return 1e9; }
function bkAnxDraw(X,lay){
  var a=bkAnxAt(lay), N=lay.filter(function(e,i){ return i>=a&&bkAnxK(e); }).map(function(e){ return {name:e.k==='bon'?'Bon d’économat':'Index'}; });
  if(BK_ST&&BK_ST.tbl){ bkdSection(X,BK_ANX,N); return; }
  var doc=X.doc, F=X.F, y=X.PH/2-80; X.chrome('ANNEXE',0); bkTF(doc,F,'bold',BK_ANX); doc.setFontSize(30); X.rgb('setTextColor',X.INK); doc.text(BK_ANX,X.cx,y,{align:'center'}); X.rgb('setDrawColor',X.INK); doc.setLineWidth(2); doc.line(X.cx-40,y+24,X.cx+40,y+24); y+=56; doc.setFont(F,'normal'); doc.setFontSize(11); N.forEach(function(n){ doc.text(n.name,X.cx,y,{align:'center'}); y+=17; });
}
(function(){
  var _k=bkCanon; bkCanon=function(b,items){
    var c=_k.apply(this,arguments), ch=bkChaps(b).length, on=ch?b.chapPages!==false:!!(b.show&&b.show.fam===true), i=on?bkAnxAt(c):1e9; if(i<c.length) c.splice(i,0,{k:'anx'}); return c; };
  var _l=boLabel; boLabel=function(e){ return e.k==='anx'?'Intercalaire · '+BK_ANX:_l.apply(this,arguments); };
})();
