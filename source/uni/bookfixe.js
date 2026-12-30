// ══ BOOKFIXE — hauteur de chaque bloc, notée pendant que la page du style se dessine (la recette ouverte seulement) ══
// Sert à savoir plus tard si un texte a changé : tant que non, aucun bloc ne bouge (bookblocs.js, bklSolve)
(function(){
  var _d=ficheDrawPDF; ficheDrawPDF=function(doc,F,f){ var r=_d.apply(this,arguments), R=window.BKL_REC, old=CP.old; if(!R||!R.box||R.free||!BK_ST||!BK_ST.tbl) return r;
    CP.old=f.image&&!/^[np]$/.test(f.photo)?1:0; try{ R.sg=null; var ly=bklFreeze(R), X={doc:doc,F:F,f:f,ly:ly,S:BK_ST,c:{}}, sg={}; BKL_KN.forEach(function(k){ var c=ly.b[k], q=c&&bklH(X,k,c.w); if(q&&!q.no) sg[k]=+q.h.toFixed(1); }); R.sg=sg; }catch(e){ if(window.console) console.warn('hauteurs',e); } finally{ CP.old=old; } return r; };
})();
