// ══ DEUX FENÊTRES OUVERTES EN MÊME TEMPS ═══════════════════════════════
// Chaque fenêtre garde les données en mémoire : sans ceci, la dernière qui
// enregistre efface ce que l'autre vient de changer. Dès qu'une fenêtre
// enregistre, elle prévient les autres (même appareil, même compte).
var FEN={n:0,rx:0,p:{},t:0,ch:null};
(function(){
  if(typeof BroadcastChannel==='undefined') return;
  var K={v4_ing:'ing',v4_rec:'rec',v4_ord:'ord',v4_suppliers:'sup'}; K[BKS_KEY]='bk';
  var ch; try{ ch=new BroadcastChannel('economat-pro'); }catch(e){ return; } FEN.ch=ch;
  function own(){ try{ return acctOwner(); }catch(e){ return ''; } }
  function post(m){ m.o=own(); try{ ch.postMessage(m); }catch(e){} }
  function send(){ clearTimeout(FEN.t); FEN.t=0; var L=Object.keys(FEN.p); FEN.p={}; L.forEach(function(k){ post({t:'set',k:k,v:LS.getItem(k)}); }); }
  var _s=LS.setItem; LS.setItem=function(k,v){ var was=FEN.n&&K[k]&&!FEN.rx?LS.getItem(k):null; _s.apply(LS,arguments); if(FEN.n&&K[k]&&!FEN.rx&&was!==String(v)){ FEN.p[k]=1; if(!FEN.t) FEN.t=setTimeout(send,30); } };
  ch.onmessage=function(e){
    var m=e.data||{}; if(m.t==='hi'){ FEN.n=1; post({t:'yo'}); return; } if(m.t==='yo'){ FEN.n=1; return; }
    if(m.t!=='set'||!K[m.k]||m.o!==own()||m.v==null||LS.getItem(m.k)===m.v) return;
    var a; try{ a=JSON.parse(m.v); }catch(x){ return; } if(!Array.isArray(a)) return; var was=CLOUD.applying; delete FEN.p[m.k];
    FEN.rx=1; CLOUD.applying=true; try{ LS.setItem(m.k,m.v); if(K[m.k]==='ing') ingredients=a; else if(K[m.k]==='rec') recipes=a; else if(K[m.k]==='ord') orders=a; else if(K[m.k]==='sup') suppliers=a; }finally{ FEN.rx=0; CLOUD.applying=was; }
    try{ if(typeof memoClear==='function') memoClear(); }catch(x){} clearTimeout(FEN.u); FEN.u=setTimeout(fenShow,80);
  };
  window.addEventListener('pagehide',function(){ if(FEN.t) send(); }); post({t:'hi'});
})();
// l'écran suit, sans gêner une saisie en cours
function fenShow(){
  var a=document.activeElement, typ=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&document.hasFocus(); if(typ||document.querySelector('.ov.show')){ clearTimeout(FEN.u); FEN.u=setTimeout(fenShow,1500); return; }
  try{ clAfterRemote(1,0); if(CUR==='livre'){ renderLivre(true); if(BK.cur) bksLive(true); } }catch(e){ if(window.console) console.warn('fenêtres',e); }
}
