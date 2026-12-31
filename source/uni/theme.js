/* Apparence : mode clair / sombre et couleur de l'application.
   Lu de façon synchrone au chargement pour éviter un flash de couleur. */
(function(){
  var PAL={
    blanc:{n:'Épuré blanc',h:0,s:0,sty:1,sw:'#FFFFFF'},
    creme:{n:'Crème & Encre',h:40,s:14,sty:1,sw:'#C2603A'}, sauge2:{n:'Sauge moderne',h:135,s:14,sty:1,sw:'#2F6B4F'},
    ocean:{n:'Océan',h:222,s:48,sty:1,sw:'#3B5BDB'}, terra:{n:'Terracotta lin',h:20,s:50,sty:1,sw:'#C2603A'},
    graphite:{n:'Graphite',h:0,s:0,sty:1,sw:'#1A1A1A'}, poudre:{n:'Rose poudré',h:350,s:45,sty:1,sw:'#B84A62'},
    minuit:{n:'Minuit',h:226,s:35,sty:1,dk:1,sw:'#161B2D'},
    ble:{n:'Blé',h:36,s:72}, sauge:{n:'Sauge',h:105,s:24}, ardoise:{n:'Ardoise',h:212,s:32},
    terre:{n:'Terre cuite',h:16,s:56}, lavande:{n:'Lavande',h:262,s:34}, framboise:{n:'Framboise',h:340,s:48},
    pistache:{n:'Pistache',h:78,s:38}, farine:{n:'Farine',h:30,s:7},
    chocolat:{n:'Chocolat',h:22,s:30}, anthracite:{n:'Anthracite',h:215,s:9}, moutarde:{n:'Moutarde',h:46,s:68}, menthe:{n:'Menthe',h:158,s:34},
    canard:{n:'Bleu canard',h:186,s:42}, bleuet:{n:'Bleuet',h:222,s:52}, prune:{n:'Prune',h:292,s:28}, cerise:{n:'Cerise',h:354,s:58}
  };
  var STY={"epure": {"--p":"#FFFFFF","--p2":"#F7F7F6","--p3":"#EDEDEC","--card":"#FFFFFF","--alt":"#F7F7F6","--beige":"#F1F1EF","--beige2":"#E4E4E2","--am":"#F1F1EF","--am2":"#444444","--g2":"#444444","--bd":"#E8E8E6","--bd2":"#D6D6D3","--i":"#111111","--i2":"#2A2A2A","--i3":"#555555","--i4":"#666666","--g":"#111111","--i-h":"#000000","--on-i":"#FFFFFF","--ink-rgb":"17,17,17","--on-rgb":"255,255,255","--sh":"rgba(20,20,30,.06)"}, "creme": {"--p": "#FAFAF7", "--p2": "#F3F2EC", "--p3": "#E4DECB", "--card": "#FFFFFF", "--alt": "#F3F2EC", "--beige": "#EFEBDD", "--beige2": "#E4DECB", "--am": "#EFEBDD", "--am2": "#B4532E", "--g2": "#B4532E", "--bd": "#E7E5DC", "--bd2": "#E7E5DC", "--i": "#1A1A1A", "--i2": "#333333", "--i3": "#5C5A55", "--i4": "#6B6862", "--g": "#1A1A1A", "--i-h": "#C2603A", "--on-i": "#fff", "--ink-rgb": "26,26,26", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "sauge2": {"--p": "#F5F7F3", "--p2": "#ECF0E8", "--p3": "#D2DDC9", "--card": "#FFFFFF", "--alt": "#ECF0E8", "--beige": "#E2EADC", "--beige2": "#D2DDC9", "--am": "#E2EADC", "--am2": "#2F6B4F", "--g2": "#2F6B4F", "--bd": "#DDE4D7", "--bd2": "#DDE4D7", "--i": "#1D2B24", "--i2": "#2F4036", "--i3": "#55665B", "--i4": "#64756A", "--g": "#1D2B24", "--i-h": "#2F6B4F", "--on-i": "#fff", "--ink-rgb": "29,43,36", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "ocean": {"--p": "#F3F6FA", "--p2": "#E9EFF7", "--p3": "#CFDBF0", "--card": "#FFFFFF", "--alt": "#E9EFF7", "--beige": "#E1E9F6", "--beige2": "#CFDBF0", "--am": "#E1E9F6", "--am2": "#3B5BDB", "--g2": "#3B5BDB", "--bd": "#DCE4EF", "--bd2": "#DCE4EF", "--i": "#14213D", "--i2": "#27395E", "--i3": "#4A5B7B", "--i4": "#5A6B8A", "--g": "#14213D", "--i-h": "#3B5BDB", "--on-i": "#fff", "--ink-rgb": "20,33,61", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "terra": {"--p": "#F8F2EB", "--p2": "#F0E7DC", "--p3": "#E7CDB0", "--card": "#FFFDFA", "--alt": "#F0E7DC", "--beige": "#F1DFCB", "--beige2": "#E7CDB0", "--am": "#F1DFCB", "--am2": "#B5522E", "--g2": "#B5522E", "--bd": "#E8DCCB", "--bd2": "#E8DCCB", "--i": "#2B1F1A", "--i2": "#432F27", "--i3": "#6A564C", "--i4": "#76624F", "--g": "#2B1F1A", "--i-h": "#C2603A", "--on-i": "#fff", "--ink-rgb": "43,31,26", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "graphite": {"--p": "#F4F4F3", "--p2": "#EBEBEA", "--p3": "#D8D8D5", "--card": "#FFFFFF", "--alt": "#EBEBEA", "--beige": "#E6E6E4", "--beige2": "#D8D8D5", "--am": "#E6E6E4", "--am2": "#444444", "--g2": "#444444", "--bd": "#DEDEDC", "--bd2": "#DEDEDC", "--i": "#111111", "--i2": "#2A2A2A", "--i3": "#555555", "--i4": "#666666", "--g": "#111111", "--i-h": "#111111", "--on-i": "#fff", "--ink-rgb": "17,17,17", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "poudre": {"--p": "#FBF5F3", "--p2": "#F5EAE7", "--p3": "#EBCFCF", "--card": "#FFFFFF", "--alt": "#F5EAE7", "--beige": "#F4E0E0", "--beige2": "#EBCFCF", "--am": "#F4E0E0", "--am2": "#A83F57", "--g2": "#A83F57", "--bd": "#EBDAD5", "--bd2": "#EBDAD5", "--i": "#2E1F24", "--i2": "#47303A", "--i3": "#6E5560", "--i4": "#7A606B", "--g": "#2E1F24", "--i-h": "#B84A62", "--on-i": "#fff", "--ink-rgb": "46,31,36", "--on-rgb": "255,255,255", "--sh": "rgba(20,20,30,.07)"}, "minuit": {"--p": "#0F1320", "--p2": "#151A2B", "--p3": "#1B2136", "--card": "#161B2D", "--alt": "#1B2136", "--beige": "#242B45", "--beige2": "#2E3757", "--am": "#242B45", "--am2": "#F2B35E", "--g2": "#F2B35E", "--bd": "#252C45", "--bd2": "#323A5C", "--i": "#ECEFF8", "--i2": "#CDD3E6", "--i3": "#9AA3C0", "--i4": "#8089A8", "--g": "#ECEFF8", "--on-i": "#0F1320", "--i-h": "#FFFFFF", "--ink-rgb": "236,239,248", "--on-rgb": "15,19,32", "--sh": "rgba(0,0,0,.4)", "--re": "#EF7D6E", "--gr": "#6CC592", "--gr2": "#6CC592", "--bl": "#8DB4DA", "--warn": "#E2A55E", "--gr-bg": "rgba(108,197,146,.14)", "--gr-bd": "rgba(108,197,146,.32)", "--gr-bg2": "rgba(108,197,146,.09)", "--re-bg": "rgba(239,125,110,.14)", "--re-bd": "rgba(239,125,110,.34)", "--re-bg2": "rgba(239,125,110,.22)", "--warn-bg": "rgba(226,165,94,.12)", "--warn-bd": "rgba(226,165,94,.32)", "--bl-bg": "rgba(141,180,218,.15)"}};
  STY.blanc=STY.epure;
  var KEYS=['--p','--p2','--p3','--card','--alt','--beige','--beige2','--am','--am2','--g2','--bd','--bd2','--i','--i2','--i3','--i4','--g','--on-i','--i-h','--ink-rgb','--on-rgb','--sh',
    '--re','--gr','--gr2','--bl','--warn','--gr-bg','--gr-bd','--gr-bg2','--re-bg','--re-bd','--re-bg2','--warn-bg','--warn-bd','--bl-bg'];
  function hsl(h,s,l){ return 'hsl('+h+','+(Math.round(s*10)/10)+'%,'+l+'%)'; }
  function get(){ try{ return JSON.parse(localStorage.getItem('v4_theme'))||{}; }catch(e){ return {}; } }
  // Épuré devient le thème général : passage unique de tout le monde en « Épuré blanc »
  // (les autres couleurs restent au choix dans les Réglages).
  try{ if(!localStorage.getItem('v4_theme_epure1')){ var _t=get(); _t.accent='blanc'; localStorage.setItem('v4_theme',JSON.stringify(_t)); localStorage.setItem('v4_theme_epure1','1'); } }catch(e){}
  function mq(){ try{ return window.matchMedia('(prefers-color-scheme: dark)'); }catch(e){ return null; } }
  function isDark(m){ if(m==='dark') return true; if(m==='light') return false; var q=mq(); return !!(q&&q.matches); }
  function vars(key,p,dark){
    var h=p.h, s=p.s, v={};
    if(p.sty&&(p.dk||!dark)) return STY[key];
    if(!dark){
      if(key==='ble') return v;
      v['--p']=hsl(h,Math.min(s*.78,60),97); v['--p2']=hsl(h,s*.72,93); v['--p3']=hsl(h,s*.67,89);
      v['--beige']=hsl(h,s,84); v['--beige2']=hsl(h,s*.89,77); v['--alt']=hsl(h,s*.89,95);
      v['--g2']=hsl(h,Math.max(Math.min(s,64),30),33); v['--bd']=hsl(h,s*.5,88); v['--bd2']=hsl(h,s*.46,80);
      v['--am']=v['--beige']; v['--am2']=v['--g2'];
      return v;
    }
    var sd=Math.min(s,40);
    v['--p']=hsl(h,sd*.3,8.5); v['--p2']=hsl(h,sd*.3,12); v['--p3']=hsl(h,sd*.3,16); v['--card']=hsl(h,sd*.3,12.5);
    v['--alt']=hsl(h,sd*.4,15.5); v['--beige']=hsl(h,sd*.7,22); v['--beige2']=hsl(h,sd*.7,29);
    v['--g2']=hsl(h,Math.min(Math.max(sd,25)*1.3,55),72); v['--bd']=hsl(h,sd*.25,20); v['--bd2']=hsl(h,sd*.25,28);
    v['--am']=v['--beige']; v['--am2']=v['--g2'];
    v['--i']=hsl(h,20,92); v['--i2']=hsl(h,12,82); v['--i3']=hsl(h,8,66); v['--i4']=hsl(h,6,52); v['--g']=v['--i'];
    v['--on-i']=hsl(h,10,9); v['--i-h']='#fff'; v['--ink-rgb']='240,233,225'; v['--on-rgb']='20,18,18'; v['--sh']='rgba(0,0,0,.35)';
    v['--re']='#EF7D6E'; v['--gr']='#6CC592'; v['--gr2']='#6CC592'; v['--bl']='#8DB4DA'; v['--warn']='#E2A55E';
    v['--gr-bg']='rgba(108,197,146,.14)'; v['--gr-bd']='rgba(108,197,146,.32)'; v['--gr-bg2']='rgba(108,197,146,.09)';
    v['--re-bg']='rgba(239,125,110,.14)'; v['--re-bd']='rgba(239,125,110,.34)'; v['--re-bg2']='rgba(239,125,110,.22)';
    v['--warn-bg']='rgba(226,165,94,.12)'; v['--warn-bd']='rgba(226,165,94,.32)'; v['--bl-bg']='rgba(141,180,218,.15)';
    return v;
  }
  /* Thèmes verrouillés : ouverts par un lien « ?theme=<nom> ». Le choix est
     gardé sur l'appareil et ne peut plus être changé dans les Réglages. */
  var LOCKS={
    compagnons:{n:'Compagnons du Devoir',cls:'th-cdd',logo:'__CDD_LOGO__',bg:'#F7FAFD',acc:'#EC952F',bon:{beige:[220,232,244],alt:[242,246,251],sep:[201,215,229],ink:[15,59,102]},vars:{
      '--p':'#F7FAFD','--p2':'#EEF3F9','--p3':'#E3ECF5','--card':'#fff','--alt':'#F2F6FB',
      '--beige':'#DCE8F4','--beige2':'#C5D7EA','--am':'#DCE8F4','--am2':'#C46F0E','--g2':'#C46F0E',
      '--bd':'#E1E9F2','--bd2':'#CAD7E5','--i':'#0F3B66','--i2':'#294A6D','--i3':'#4F6A86','--i4':'#586D84',
      '--g':'#0F3B66','--i-h':'#0F5A99','--on-i':'#fff','--ink-rgb':'15,59,102','--on-rgb':'255,255,255','--sh':'rgba(15,59,102,.07)',
      '--bl':'#0F5A99','--bl-bg':'#E4EEF8'}}
  };
  LOCKS.epure={n:'Épuré · blanc',cls:'th-epure',logo:'',nl:1,bg:'#FFFFFF',acc:'#111111',bon:{beige:[241,241,239],alt:[247,247,246],sep:[228,228,226],ink:[17,17,17]},vars:STY.epure};
  // Épuré : thème verrouillé qui propose TOUTES les couleurs du thème de base
  // (+ « Blanc », sa couleur d’origine), avec le mode clair / sombre.
  var EPALS={}, EORDER=[], EPAL='blanc', EALIAS={sable:'creme',sauge:'sauge2',rose:'poudre',nuit:'minuit'};
  (function(){
    EPALS.blanc={n:'Blanc',sw:'#FFFFFF'}; EORDER.push('blanc');
    Object.keys(PAL).forEach(function(k){ EPALS[k]={n:PAL[k].n,sw:null,pal:k}; EORDER.push(k); });
  })();
  function epureSync(){
    var k=EPALS[EPAL]?EPAL:'blanc', L=LOCKS.epure, t=get(), P=PAL[k];
    L.n='Épuré'; L.palKey=k==='blanc'?null:k;
    if(k==='blanc'){
      var dk=isDark(t.mode);
      L.vars=dk?vars('graphite',PAL.graphite,true):STY.epure; L.dk=dk; L.bg=L.vars['--p']||'#FFFFFF'; L.acc='#111111';
      L.bon={beige:[241,241,239],alt:[247,247,246],sep:[228,228,226],ink:[17,17,17]};
    } else {
      var d2=P.dk?true:isDark(t.mode);
      L.vars=vars(k,P,d2); L.dk=d2; L.bg=L.vars['--p']||'#FBF8F3'; L.acc=L.vars['--i-h']||'#231F20'; L.bon=null;
    }
  }
  function epureSet(k,save){ k=EALIAS[k]||k; if(!EPALS[k]) return false; EPAL=k; if(save){ try{ localStorage.setItem('v4_epure_pal',k); }catch(e){} } epureSync(); return true; }
  try{ var _ep=window.__EPURE_PAL||localStorage.getItem('v4_epure_pal'); if(_ep) epureSet(_ep,false); }catch(e){}
  epureSync();
  function epOk(k){ k=EALIAS[k]||k; return !!EPALS[k]; }
  function lockKey(){
    try{
      var fx=window.__THEME_LOCK; if(fx&&/^epure-/.test(fx)&&epOk(fx.slice(6))){ epureSet(fx.slice(6),false); fx='epure'; }
      if(fx&&LOCKS[fx]){ try{ localStorage.setItem('v4_theme_lock',fx); }catch(e){} return fx; }
      var m=/[?&#]theme=([a-z0-9-]+)/i.exec(location.search+location.hash), k=m&&m[1].toLowerCase();
      var mp=/[?&#]pal=([a-z0-9]+)/i.exec(location.search+location.hash); if(mp&&epOk(mp[1].toLowerCase())) epureSet(mp[1].toLowerCase(),true);
      var al=k&&/^epure-([a-z0-9]+)$/.exec(k); if(al&&epOk(al[1])){ epureSet(al[1],true); k='epure'; }
      if(k&&LOCKS[k]){ localStorage.setItem('v4_theme_lock',k); return k; }
      k=localStorage.getItem('v4_theme_lock'); var a2=k&&/^epure-([a-z0-9]+)$/.exec(k); if(a2&&epOk(a2[1])){ epureSet(a2[1],true); k='epure'; localStorage.setItem('v4_theme_lock',k); } return LOCKS[k]?k:null;
    }catch(e){ return null; }
  }
  var LOCK=lockKey();
  function apply(t){
    t=t||get(); var key=PAL[t.accent]?t.accent:'blanc', p=PAL[key], dark=p.dk?true:isDark(t.mode);
    var root=document.documentElement, v=vars(key,p,dark);
    if(LOCK==='epure') epureSync();
    if(LOCK){ dark=!!LOCKS[LOCK].dk; v=LOCKS[LOCK].vars; }
    Object.keys(LOCKS).forEach(function(k){ root.classList.toggle(LOCKS[k].cls,k===LOCK); });
    root.classList.toggle('th-nologo',!crestOn(t));
    root.setAttribute('data-theme',dark?'dark':'light');
    KEYS.forEach(function(k){ if(v[k]) root.style.setProperty(k,v[k]); else root.style.removeProperty(k); });
    var bg=v['--p']||'#FBF8F3';
    var m=document.querySelector('meta[name=theme-color]'); if(m) m.setAttribute('content',bg);
  }
  // Blason : option à cocher (comme clair / sombre). Par défaut affiché sur le
  // thème de base, masqué sur Épuré ; le thème Compagnons garde son logo.
  // Blason et « C » : options à cocher (comme clair / sombre), masqués par défaut.
  // Droits donnés par l’administrateur (blason, « C », livres) : un admin a tout.
  window.permOk=function(k){
    try{
      if(typeof clIsAdmin==='function'&&clIsAdmin()) return true;
      var me=null;
      if(typeof CLOUD!=='undefined'&&CLOUD){ if(!CLOUD.sess) return false; me=CLOUD.me; }
      else me=JSON.parse(localStorage.getItem('v4_cloud_me')||'null');
      return !!(me&&me.status==='active'&&(me.admin||(me.perms&&me.perms[k]===true)));
    }catch(e){ return false; }
  };
  function crestOn(t){ t=t||get(); return LOCK==='compagnons'||(t.crest===true&&permOk('crest')); }
  window.themeCmark=function(){ return get().cmark===true&&permOk('cmark'); };
  window.themeCrest=function(){ return crestOn(); };
  window.themeCrestKey=function(){ return LOCK?'crest_'+LOCK:'crest'; };
  window.THEME_PAL=PAL;
  // Couleurs pour l'impression (PDF, Word, Excel) : encre et accent du thème, sur papier clair
  window.themePrint=function(k){ var p=PAL[k]; if(!p) return null;
    if(k==='minuit') return {ink:'#161B2D',acc:'#A8681C'};
    if(p.sty){ var v=STY[k]||{}; return {ink:v['--i']||'#111111',acc:v['--am2']||v['--i-h']||'#444444'}; }
    return null; };
  window.themeNoLogo=function(){ return LOCK!=='compagnons'&&!crestOn(); };
  window.loadTheme=get;
  window.applyTheme=apply;
  window.themeLock=function(){ return LOCK?{key:LOCK,n:LOCKS[LOCK].n,logo:LOCKS[LOCK].logo,nl:!!LOCKS[LOCK].nl,bon:LOCKS[LOCK].bon,palKey:LOCKS[LOCK].palKey||null,pals:LOCK==='epure'?EORDER.map(function(k){ return {k:k,n:EPALS[k].n,sw:EPALS[k].sw||window.themeSwatch(k,false),on:k===EPAL}; }):null}:null; };
  window.themeEpurePal=function(k){ if(LOCK!=='epure'||!epureSet(k,true)) return false; themeAnim(); window.applyTheme(); return true; };
  window.themeLocks=function(){ return Object.keys(LOCKS).map(function(k){ var L=LOCKS[k]; return {key:k,n:L.n,logo:L.logo,nl:!!L.nl,bg:L.bg,colors:[L.vars['--i']||'#231F20',L.vars['--i-h']||L.acc||'#231F20',L.acc,L.vars['--beige']||'#EFE6D6']}; }); };
  window.themeUnlock=function(){ try{ localStorage.removeItem('v4_theme_lock'); }catch(e){} LOCK=null; themeAnim(); window.applyTheme(); };
  window.themeSetLock=function(k){ if(!LOCKS[k]) return false; try{ localStorage.setItem('v4_theme_lock',k); }catch(e){} LOCK=k; themeAnim(); window.applyTheme(); return true; };
  // Changement de thème en fondu (couleurs qui glissent de l'une à l'autre)
  function themeAnim(){
    var r=document.documentElement; r.classList.add('th-anim');
    clearTimeout(themeAnim.t); themeAnim.t=setTimeout(function(){ r.classList.remove('th-anim'); },600);
  }
  window.themeAnim=themeAnim;
  // Appli installée sur l'écran d'accueil : elle rouvre avec le même lien et le logo
  if(LOCK&&!window.__THEME_LOCK) document.addEventListener('DOMContentLoaded',function(){
    try{
      var L=LOCKS[LOCK], base=location.origin+location.pathname.replace(/[^\/]*$/,''), url=base+'index.html?theme='+LOCK;
      if(!/[?&]theme=/.test(location.search)&&history.replaceState) history.replaceState(null,'',location.pathname+(location.search?location.search+'&':'?')+'theme='+LOCK+location.hash);
      var img=new Image();
      img.onload=function(){
        function icon(n){
          var c=document.createElement('canvas'); c.width=c.height=n; var g=c.getContext('2d');
          g.fillStyle='#fff'; g.fillRect(0,0,n,n);
          if(L.logo){ var s=n*.8/Math.max(img.width,img.height); g.drawImage(img,(n-img.width*s)/2,(n-img.height*s)/2,img.width*s,img.height*s); } else { g.fillStyle='#111'; var s=n*.7/256; g.setTransform(s,0,0,s,n*.15,n*.15); document.querySelectorAll('.sb-mark path').forEach(function(p){ g.fill(new Path2D(p.getAttribute('d'))); }); g.setTransform(1,0,0,1,0,0); }
          return c.toDataURL('image/png');
        }
        var at=document.querySelector('link[rel=apple-touch-icon]'); if(at) at.href=icon(180);
        var ml=document.querySelector('link[rel=manifest]');
        if(ml) ml.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify({
          name:'eco-byte · '+L.n, short_name:'eco-byte', start_url:url, scope:base, display:'standalone',
          background_color:L.bg, theme_color:L.bg, lang:'fr',
          icons:[{src:icon(192),sizes:'192x192',type:'image/png'},{src:icon(512),sizes:'512x512',type:'image/png'}]}));
      };
      if(L.logo) img.src=L.logo; else img.onload();
    }catch(e){}
  });
  window.themeSwatch=function(key,dark){ var p=PAL[key]||PAL.creme; if(p.sw&&!dark) return p.sw; if(p.dk) return '#161B2D'; return dark?hsl(p.h,Math.min(p.s,40)*.7+10,40):(key==='ble'?'#F2DCBA':hsl(p.h,p.s,80)); };
  apply();
  var q=mq(); if(q){ var f=function(){ if((get().mode||'auto')==='auto') apply(); }; if(q.addEventListener) q.addEventListener('change',f); else if(q.addListener) q.addListener(f); }
})();

/* Affichage : automatique (selon la largeur), ordinateur ou mobile, choisi par appareil. */
(function(){
  var vp=document.querySelector('meta[name=viewport]'), VP0=vp?vp.getAttribute('content'):'';
  function get(){ try{ return localStorage.getItem('v4_layout')||'auto'; }catch(e){ return 'auto'; } }
  function apply(m){
    m=m||get(); var h=document.documentElement;
    h.classList.toggle('lay-mob',m==='mob');
    h.classList.toggle('lay-desk',m==='desk');
    // « Ordinateur » sur un téléphone : on affiche la page comme sur un écran large
    if(vp) vp.setAttribute('content',m==='desk'&&screen.width<=820?'width=1280':VP0);
  }
  window.applyLayout=apply; window.getLayout=get;
  apply();
})();

/* Écran de connexion : l'appli reste cachée tant que personne n'est connecté */
(function(){ try{ if(!localStorage.getItem('v4_cloud_sess')||localStorage.getItem('v4_cloud_sess')==='null') document.documentElement.classList.add('gated'); }catch(e){} })();
