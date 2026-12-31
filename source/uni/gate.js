// ══ ÉCRAN DE CONNEXION ═══════════════════════════════════════
// Tant que personne n'est connecté (ou que le compte attend sa validation),
// l'appli est cachée derrière cet écran : se connecter, créer un compte,
// ou — la toute première fois — renseigner le serveur.
var GATE={mode:'login',step:'',err:'',busy:false,eye:false,last:''};

function gateState(){
  if(!CLOUD.cfg) return 'server';
  if(LS.getItem('v4_authlink')) return 'loading';
  if(!CLOUD.sess) return 'auth';
  if(LS.getItem('v4_recovery')) return 'recovery';
  var ui=CLOUD.ui||{};
  if(ui.reloading) return 'loading';
  if(ui.claim) return 'claim';
  var st=ui.wait||(CLOUD.me&&CLOUD.me.status!=='active'&&!CLOUD.me.legacy?CLOUD.me.status:'');
  if(st) return 'wait:'+st;
  return '';
}
function gateRender(force){
  var g=document.getElementById('gate'); if(!g) return;
  var st=gateState();
  document.documentElement.classList.toggle('gated',!!st);
  if(!st){ g.innerHTML=''; GATE.last=''; return; }
  var key=st+'|'+GATE.mode+'|'+GATE.step+'|'+(CLOUD.pendingInvite?'i':'');
  if(!force&&key===GATE.last&&g.firstChild){ gateErr(GATE.err); return; }
  GATE.last=key;
  var keep={}; ['g-name','g-email'].forEach(function(id){ var e=document.getElementById(id); if(e) keep[id]=e.value; });
  g.innerHTML='<div class="gate-art">'+
      '<div class="gate-brand"><svg class="eb-mark gate-mark" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M114.5 144.6L113.8 142L112.9 139.3L112 136.7L110.9 134.2L109.7 131.7L108.4 129.3L107.1 126.9L105.6 124.6L104 122.4L102.4 120.2L100.6 118.2L98.8 116.2L96.8 114.3L94.9 112.5L92.8 110.8L90.6 109.2L88.4 107.7L86.2 106.3L83.8 105L81.5 103.9L79 102.8L76.6 101.9L74.1 101L71.5 100.3L69 99.8L66.4 99.3L63.8 99L61.2 98.8L58.6 98.7L56 98.8L53.3 98.9L50.7 99.2L48.2 99.7L45.6 100.2L43 100.9L40.5 101.6L38.1 102.6L35.6 103.6L33.2 104.7L30.9 106L28.6 107.3L26.4 108.8L24.2 110.4L22.1 112L20.1 113.8L18.2 115.7L16.3 117.6L14.6 119.7L12.9 121.8L11.3 124L9.8 126.3L8.4 128.7L7.1 131.1L5.9 133.6L4.8 136.1L3.8 138.7L2.9 141.3L2.2 144L1.5 146.7L1 149.4L0.6 152.1L0.3 154.9L0.1 157.7L0 160.5L0 163.2L0.2 166L0.5 168.8L0.9 171.5L1.4 174.3L2.1 177L2.8 179.6L3.6 182.3L4.6 184.9L5.7 187.4L6.9 189.9L8.2 192.3L9.5 194.7L11 197L12.6 199.2L14.3 201.3L16.1 203.4L17.9 205.3L19.8 207.2L21.8 209L23.9 210.7L26.1 212.3L28.3 213.8L30.5 215.2L32.9 216.4L35.2 217.6L37.7 218.6L40.1 219.6L42.7 220.4L45.2 221.1L47.8 221.6L50.3 222.1L52.9 222.4L55.5 222.6L58.2 222.6L60.8 222.6L63.4 222.4L66 222.1L68.6 221.6L71.1 221.1L73.7 220.4L76.2 219.6L78.7 218.7L81.1 217.7L83.5 216.5L85.8 215.3L88.1 213.9L90.3 212.4L92.5 210.8L94.5 209.1L96.5 207.3L98.5 205.5L100.3 203.5L102.1 201.4L103.8 199.3L105.4 197.1L105.4 197.1L103.4 199L101.4 200.8L99.4 202.6L97.3 204.2L95.2 205.7L93 207.1L90.7 208.3L88.4 209.4L86.1 210.4L83.8 211.2L81.4 211.9L79 212.4L76.6 212.9L74.2 213.1L71.8 213.3L69.5 213.3L67.1 213.1L64.8 212.9L62.6 212.5L60.4 212L58.2 211.4L56.1 210.6L54 209.8L52 208.9L50.1 207.9L48.3 206.8L46.5 205.7L44.8 204.4L43.2 203.2L41.6 201.8L40.1 200.5L38.7 199.1L37.4 197.6L36.1 196.2L34.9 194.7L33.7 193.2L32.7 191.7L31.6 190.2L30.6 188.6L29.7 187.1L28.8 185.5L28 183.9L27.3 182.3L26.6 180.7L25.9 179L25.4 177.4L24.9 175.7L24.4 174.1L24 172.4L23.7 170.7L23.4 169L23.2 167.3L23 165.6L22.8 163.9L22.8 162.2L22.7 160.5L22.8 158.8L22.9 157.1L23 155.5L23.2 153.8L23.4 152.1L23.7 150.4L24.1 148.7L24.5 147L24.9 145.4L25.5 143.7L26 142L26.7 140.4L27.4 138.8L28.1 137.2L28.9 135.6L29.8 134L30.8 132.5L31.8 131L32.9 129.5L34 128L35.2 126.6L36.5 125.2L37.8 123.9L39.2 122.6L40.7 121.4L42.2 120.2L43.8 119.1L45.5 118.1L47.2 117.1L48.9 116.2L50.8 115.4L52.6 114.7L54.5 114L56.5 113.5L58.5 113L60.5 112.7L62.6 112.4L64.7 112.3L66.8 112.2L68.9 112.3L71 112.5L73.2 112.8L75.3 113.2L77.4 113.7L79.5 114.4L81.6 115.2L83.7 116.1L85.7 117L87.7 118.2L89.6 119.4L91.5 120.7L93.3 122.2L95.1 123.7L96.8 125.4L98.4 127.1L99.9 128.9L101.3 130.9L102.7 132.9L103.9 135L105.1 137.1L106.1 139.3L107.1 141.6L107.9 143.9L108.6 146.3Z"/><path d="M139.5 160.7L139.6 163.9L139.8 167.1L140.2 170.4L140.8 173.6L141.5 176.7L142.4 179.8L143.4 182.9L144.6 185.9L145.9 188.8L147.3 191.6L148.9 194.4L150.6 197.1L152.5 199.7L154.5 202.1L156.6 204.5L158.8 206.7L161.1 208.8L163.5 210.8L166 212.6L168.6 214.3L171.3 215.9L174.1 217.3L176.9 218.5L179.8 219.6L182.7 220.5L185.6 221.3L188.7 221.9L191.7 222.3L194.7 222.5L197.8 222.6L200.8 222.5L203.8 222.3L206.9 221.9L209.9 221.3L212.8 220.5L215.8 219.6L218.6 218.5L221.4 217.3L224.2 215.9L226.9 214.3L229.5 212.6L232 210.8L234.4 208.8L236.7 206.7L238.9 204.5L241 202.1L243 199.7L244.9 197.1L246.6 194.4L248.2 191.6L249.6 188.8L251 185.9L252.1 182.9L253.2 179.8L254 176.7L254.7 173.6L255.3 170.4L255.7 167.1L255.9 163.9L256 160.7L255.9 157.4L255.7 154.2L255.3 151L254.7 147.8L254 144.6L253.2 141.5L252.1 138.5L251 135.5L249.6 132.5L248.2 129.7L246.6 126.9L244.9 124.3L243 121.7L241 119.2L238.9 116.9L236.7 114.6L234.4 112.5L232 110.5L229.5 108.7L226.9 107L224.2 105.5L221.4 104.1L218.6 102.8L215.8 101.7L212.8 100.8L209.9 100.1L206.9 99.5L203.8 99.1L200.8 98.8L197.8 98.7L194.7 98.8L191.7 99.1L188.7 99.5L185.6 100.1L182.7 100.8L179.8 101.7L176.9 102.8L174.1 104.1L171.3 105.5L168.6 107L166 108.7L163.5 110.5L161.1 112.5L158.8 114.6L156.6 116.9L154.5 119.2L152.5 121.7L150.6 124.3L148.9 126.9L147.3 129.7L145.9 132.5L144.6 135.5L143.4 138.5L142.4 141.5L141.5 144.6L140.8 147.8L140.2 151L139.8 154.2L139.6 157.4L139.5 160.7ZM145.4 160.7L145.5 157.8L145.7 154.9L146.1 152L146.7 149.1L147.4 146.3L148.2 143.5L149.2 140.9L150.4 138.2L151.7 135.7L153.1 133.2L154.7 130.9L156.3 128.7L158.1 126.5L160.1 124.6L162.1 122.7L164.2 121L166.4 119.4L168.6 118L170.9 116.7L173.3 115.6L175.7 114.7L178.2 113.9L180.6 113.2L183.1 112.8L185.6 112.4L188.1 112.3L190.5 112.2L193 112.4L195.4 112.7L197.8 113.1L200.1 113.6L202.3 114.3L204.5 115.1L206.7 116L208.7 117.1L210.7 118.2L212.6 119.4L214.5 120.7L216.2 122.1L217.9 123.6L219.4 125.1L220.9 126.7L222.3 128.4L223.6 130.1L224.8 131.9L226 133.7L227 135.5L228 137.3L228.8 139.2L229.6 141.1L230.3 143L230.9 144.9L231.5 146.9L232 148.9L232.4 150.8L232.7 152.8L232.9 154.7L233.1 156.7L233.2 158.7L233.3 160.7L233.2 162.6L233.1 164.6L232.9 166.6L232.7 168.6L232.4 170.5L232 172.5L231.5 174.4L230.9 176.4L230.3 178.3L229.6 180.2L228.8 182.1L228 184L227 185.9L226 187.7L224.8 189.5L223.6 191.2L222.3 192.9L220.9 194.6L219.4 196.2L217.9 197.7L216.2 199.2L214.5 200.6L212.6 201.9L210.7 203.2L208.7 204.3L206.7 205.3L204.5 206.2L202.3 207L200.1 207.7L197.8 208.3L195.4 208.7L193 209L190.5 209.1L188.1 209.1L185.6 208.9L183.1 208.6L180.6 208.1L178.2 207.5L175.7 206.7L173.3 205.7L170.9 204.6L168.6 203.3L166.4 201.9L164.2 200.4L162.1 198.6L160.1 196.8L158.1 194.8L156.3 192.7L154.7 190.4L153.1 188.1L151.7 185.7L150.4 183.1L149.2 180.5L148.2 177.8L147.4 175L146.7 172.2L146.1 169.4L145.7 166.5L145.5 163.6L145.4 160.7Z"/><path d="M117.4 48.6Q116.5 45.3 120.2 43.4L150.2 30.6Q154.2 29.6 154.2 35.2L154.2 211.2C148.7 214.4 132.2 220.4 124.4 225.6Q120.2 224.8 123 221.7Q135.8 213.4 135.8 191.4L135.8 61.8Q135.8 45.3 117.4 48.6Z"/><path d="M12.1 178.1C46.9 147.5 100.4 132.7 146 141.3C106.1 153.5 52.6 168.2 12.1 178.1Z"/></svg><img class="gate-crest" data-crest alt=""><div class="gate-name"><svg class="eb-word" viewBox="0 -76 237 108" fill="currentColor" role="img" aria-label="eblyte"><path d="M22.9 1.2Q16.6 1.2 12.2 -1.5Q7.8 -4.2 5.5 -8.7Q3.3 -13.1 3.3 -18.1Q3.3 -24.1 6.2 -28.9Q9.1 -33.7 14.1 -36.6Q19.1 -39.5 25.4 -39.5Q31.3 -39.5 34.6 -36.7Q37.9 -33.9 37.9 -28Q37.9 -26.7 37.7 -25.9Q37.5 -25.1 36.8 -25.1H28.6Q28.9 -30.9 27.2 -34.2Q25.6 -37.5 21.8 -37.5Q17.3 -37.5 14.8 -33.4Q12.2 -29.2 12.2 -22.3Q12.2 -16.5 14 -12.2Q15.8 -8 19.3 -5.6Q22.8 -3.2 27.9 -3.2Q31 -3.2 33.1 -4Q35.2 -4.9 37.6 -6.2Q37.8 -6.4 38.1 -6Q38.5 -5.6 38.3 -5.3Q34.7 -1.8 30.9 -0.3Q27.2 1.2 22.9 1.2ZM9.3 -25 9.2 -26.7 31.4 -27.1V-25.1ZM67.7 1.3Q63.5 1.3 59.5 -0.1Q55.5 -1.6 52.2 -4.6L58 -15.3Q58 -9.9 60.1 -6.7Q62.2 -3.4 65.1 -2Q68 -0.7 70.3 -0.7Q75.2 -0.7 77.8 -5.1Q80.4 -9.5 80.4 -17.6Q80.4 -26.7 77.2 -31Q74 -35.3 68.8 -35.3Q65.3 -35.3 62.2 -33.5Q59.2 -31.8 56.7 -29.5L55.8 -30.3Q57.9 -32.5 60.4 -34.7Q62.8 -36.9 66 -38.4Q69.1 -39.9 73 -39.9Q77.4 -39.9 81.1 -37.9Q84.8 -35.8 87.1 -31.7Q89.4 -27.6 89.4 -21.3Q89.4 -13.8 86.2 -8.8Q83.1 -3.7 78.1 -1.2Q73.1 1.3 67.7 1.3ZM45.2 0.6Q44.8 0.7 44.6 0.2Q44.4 -0.2 44.7 -0.3Q47.2 -1.9 48.5 -4.1Q49.9 -6.3 49.9 -10.3V-59.2Q49.9 -62.6 49.2 -64.2Q48.6 -65.8 46.9 -65.8Q45.4 -65.8 42.9 -64.6Q42.5 -64.5 42.2 -65.1Q42 -65.7 42.2 -65.8L56.1 -72.4Q56.4 -72.5 56.6 -72.5Q57 -72.5 57.5 -72.1Q58 -71.7 58 -71.4V-5.3ZM96.5 0Q96.2 0 96.2 -0.6Q96.2 -1.2 96.5 -1.2Q99.8 -1.2 101 -2.6Q102.2 -4 102.2 -8.1V-59.2Q102.2 -62.7 101.6 -64.2Q101 -65.8 99.3 -65.8Q97.9 -65.8 95.2 -64.6Q94.9 -64.5 94.6 -65.1Q94.3 -65.7 94.5 -65.8L108.6 -72.4Q108.8 -72.5 109 -72.5Q109.4 -72.5 109.9 -72.1Q110.4 -71.7 110.4 -71.4V-8.1Q110.4 -4 111.5 -2.6Q112.7 -1.2 116.1 -1.2Q116.4 -1.2 116.4 -0.6Q116.4 0 116.1 0Q114.2 0 111.7 -0.1Q109.1 -0.2 106.3 -0.2Q103.5 -0.2 101 -0.1Q98.4 0 96.5 0ZM163.1 -38.6Q163.3 -38.6 163.3 -38Q163.3 -37.4 163.1 -37.4Q160 -37.4 157.8 -34.9Q155.7 -32.4 154 -27.7L142.5 2.8Q138.9 12.4 135.6 17.9Q132.2 23.5 128.8 25.8Q125.3 28.1 121.4 28.1Q118.7 28.1 117.1 26.9Q115.5 25.8 115.5 23.5Q115.5 21.5 116.8 20.4Q118.1 19.4 119.8 19.4Q121.5 19.4 122.5 20.1Q123.6 20.7 124.5 21.4Q125.5 22 127.1 22Q129.6 22 131.7 19.9Q133.7 17.7 136.1 12.6Q138.5 7.5 141.8 -1.3L141.5 3.3L125 -30.3Q122.8 -34.7 121.5 -36Q120.3 -37.4 118.4 -37.4Q118.2 -37.4 118.2 -38Q118.2 -38.6 118.4 -38.6Q120.3 -38.6 122.3 -38.5Q124.4 -38.4 126.3 -38.4Q129.8 -38.4 132.4 -38.5Q135.1 -38.6 137.2 -38.6Q137.5 -38.6 137.5 -38Q137.5 -37.4 137.2 -37.4Q133.8 -37.4 132.6 -36.6Q131.3 -35.8 132.5 -33.5L145.5 -6.8L142.4 -1.5L151.5 -27.7Q153.1 -32.5 151.6 -35Q150.1 -37.4 145.6 -37.4Q145.4 -37.4 145.4 -38Q145.4 -38.6 145.6 -38.6Q148 -38.6 150.2 -38.5Q152.3 -38.4 155.7 -38.4Q158 -38.4 159.5 -38.5Q161 -38.6 163.1 -38.6ZM180.8 1.2Q178.4 1.2 176.1 0.4Q173.7 -0.4 172.2 -2.3Q170.6 -4.2 170.6 -7.7V-30.3Q170.6 -32.5 170.2 -33.7Q169.7 -34.9 168.6 -35.4Q167.5 -35.8 165.5 -35.8Q165.1 -35.8 165.1 -36.6Q165.1 -37.4 165.5 -37.4Q170.2 -37.6 173.2 -39.6Q176.1 -41.7 177.3 -45.5Q177.4 -45.9 178.1 -45.9Q178.8 -45.9 178.8 -45.5V-11Q178.8 -6.9 180.8 -5.1Q182.9 -3.3 186.2 -3.3Q188.6 -3.3 190.7 -4.2Q192.7 -5.2 194.1 -6.3Q194.4 -6.5 194.8 -6Q195.2 -5.6 194.8 -5.3Q191.1 -1.9 187.8 -0.3Q184.6 1.2 180.8 1.2ZM191.7 -33.6Q187.7 -34.5 183.9 -34.9Q180.2 -35.2 175.9 -35.2V-37.6Q180 -37.6 183.8 -37.9Q187.7 -38.2 192.1 -38.6Q192.3 -38.6 192.6 -37.9Q192.8 -37.2 192.8 -36.2Q192.8 -35.3 192.4 -34.4Q192.1 -33.5 191.7 -33.6ZM218.9 1.2Q212.6 1.2 208.2 -1.5Q203.8 -4.2 201.6 -8.7Q199.3 -13.1 199.3 -18.1Q199.3 -24.1 202.2 -28.9Q205.1 -33.7 210.1 -36.6Q215.1 -39.5 221.4 -39.5Q227.3 -39.5 230.6 -36.7Q233.9 -33.9 233.9 -28Q233.9 -26.7 233.7 -25.9Q233.5 -25.1 232.8 -25.1H224.6Q224.9 -30.9 223.2 -34.2Q221.6 -37.5 217.8 -37.5Q213.3 -37.5 210.8 -33.4Q208.2 -29.2 208.2 -22.3Q208.2 -16.5 210 -12.2Q211.8 -8 215.3 -5.6Q218.8 -3.2 223.9 -3.2Q227 -3.2 229.1 -4Q231.2 -4.9 233.6 -6.2Q233.8 -6.4 234.2 -6Q234.5 -5.6 234.3 -5.3Q230.7 -1.8 226.9 -0.3Q223.2 1.2 218.9 1.2ZM205.3 -25 205.2 -26.7 227.4 -27.1V-25.1Z"/></svg></div><div class="gate-sub">Boulangerie · Pâtisserie</div></div>'+
      '<div class="gate-card"><div class="gate-q">Bons d’économat, recettes et fiches techniques, catalogue et fournisseurs : tout ton laboratoire au même endroit.</div>'+
        '<ul class="gate-pts"><li>'+ic('book')+'Recettes avec sous-recettes, coûts et allergènes</li><li>'+ic('bon')+'Bons d’économat en PDF en un geste</li><li>'+ic('users')+'Dossiers de recettes partagés avec ton équipe</li></ul></div>'+
    '</div>'+
    '<div class="gate-side"><div class="gate-form">'+gateBody(st)+'</div></div>';
  try{ g.querySelectorAll('[data-crest]').forEach(function(e){ if(typeof BON_CREST!=='undefined') e.src=BON_CREST; }); }catch(e){}
  Object.keys(keep).forEach(function(id){ var e=document.getElementById(id); if(e&&!e.value) e.value=keep[id]; });
  gateErr(GATE.err);
  var f=g.querySelector('.gate-form input:not([type=checkbox])'); if(f&&!f.value&&window.innerWidth>820) setTimeout(function(){ try{ f.focus(); }catch(e){} },50);
}
function gateHead(kicker,title){
  return '<div class="gate-logo">'+ic('book')+'</div><div class="gate-kick">'+kicker+'</div><h1 class="gate-h">'+title+'</h1>';
}
function gateBody(st){
  var pi=CLOUD.pendingInvite;
  if(st==='loading') return gateHead('Connexion','Ouverture de ton espace…')+'<div class="gate-spin"><div class="inv-spin"></div></div>';
  if(st==='server'){
    if(GATE.step==='invite') return gateHead('Invitation','Rejoindre eblyte')+
      '<p class="gate-p">Colle le lien d’invitation que tu as reçu par message.</p>'+
      '<input class="gate-in" id="g-inv" placeholder="https://…#rejoindre=…" autocapitalize="off" spellcheck="false">'+
      '<button class="gate-btn" onclick="gateInvite()">'+ic('arrow-right')+' Continuer</button>'+
      '<div class="gate-err" id="g-err"></div><button class="gate-lnk" onclick="GATE.step=\'\';GATE.err=\'\';gateRender(true)">Retour</button>';
    return gateHead('Première ouverture','Bienvenue sur eblyte')+
      '<p class="gate-p">Pour utiliser l’appli, ouvre le <b>lien d’invitation</b> que tu as reçu. Si c’est toi qui installes l’appli pour ton équipe, renseigne l’adresse de ton serveur Supabase.</p>'+
      '<button class="gate-btn" onclick="GATE.step=\'invite\';GATE.err=\'\';gateRender(true)">'+ic('link')+' J’ai reçu une invitation</button>'+
      '<details class="gate-det"'+(GATE.step==='server'?' open':'')+'><summary>Je configure le serveur (1re fois)</summary>'+
        '<input class="gate-in" id="g-url" placeholder="https://xxxx.supabase.co" autocapitalize="off" spellcheck="false">'+
        '<input class="gate-in" id="g-key" placeholder="Clé publique (sb_publishable_…)" autocapitalize="off" spellcheck="false">'+
        '<button class="gate-btn ghost" onclick="gateServer()">'+ic('check')+' Enregistrer le serveur</button></details>'+
      '<div class="gate-err" id="g-err"></div>';
  }
  if(st==='auth'){
    var sign=GATE.mode==='signup';
    return gateHead(sign?'Créer un compte':'Connexion','Bienvenue sur eblyte')+
      (pi?'<div class="gate-inv">'+ic('users')+'<span>'+(pi.by?'<b>'+esc(pi.by)+'</b> t’invite. ':'Tu as reçu une invitation. ')+'Crée ton compte pour rejoindre l’équipe.</span></div>':'')+
      '<button class="gate-sw" onclick="gateMode(\''+(sign?'login':'signup')+'\')">'+(sign?'J’ai déjà un compte':'Créer un compte')+'</button>'+
      (sign?'<input class="gate-in" id="g-name" placeholder="Prénom" autocomplete="given-name" value="'+esc(loadProfile().name||'')+'">':'')+
      '<input class="gate-in" id="g-email" type="email" placeholder="Adresse email" autocomplete="email" autocapitalize="off" spellcheck="false">'+
      '<div class="gate-pw"><input class="gate-in" id="g-pw" type="'+(GATE.eye?'text':'password')+'" placeholder="Mot de passe'+(sign?' (6 caractères minimum)':'')+'" autocomplete="'+(sign?'new-password':'current-password')+'" onkeydown="if(event.key===\'Enter\')gateGo()">'+
        '<button class="gate-eye" type="button" onclick="gateEye()" aria-label="'+(GATE.eye?'Masquer':'Afficher')+' le mot de passe">'+ic(GATE.eye?'eye-off':'eye')+'</button></div>'+
      (sign?'':'<button class="gate-lnk u" onclick="gateForgot()">Mot de passe oublié ?</button>')+
      '<button class="gate-btn" id="g-go" onclick="gateGo()">'+(sign?'Créer mon compte':'Se connecter')+'</button>'+
      '<div class="gate-err" id="g-err"></div>'+
      '<div class="gate-foot">Chacun a son espace perso : tes recettes, ton catalogue et tes bons ne sont visibles que par toi.<span class="droits">© 2026 Emmanuel Pradié. Tous droits réservés.</span>'+(CLOUD.cfg&&!CLOUD.cfg.builtin?' <button class="gate-lnk" onclick="gateForget()">Changer de serveur</button>':'')+'</div>';
  }
  if(st==='recovery'){
    return gateHead('Mot de passe oublié','Choisis un nouveau mot de passe')+
      '<p class="gate-p">Compte : <b>'+esc(CLOUD.sess&&CLOUD.sess.user.email||'')+'</b> · 6 caractères minimum</p>'+
      '<div class="gate-pw"><input class="gate-in" id="g-npw" type="'+(GATE.eye?'text':'password')+'" placeholder="Nouveau mot de passe" autocomplete="new-password">'+
        '<button class="gate-eye" type="button" onclick="gateEyeN()" aria-label="Afficher le mot de passe">'+ic(GATE.eye?'eye-off':'eye')+'</button></div>'+
      '<input class="gate-in" id="g-npw2" type="'+(GATE.eye?'text':'password')+'" placeholder="Encore une fois" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')gateNewPw()">'+
      '<button class="gate-btn" id="g-go" onclick="gateNewPw()">'+ic('check')+' Enregistrer le mot de passe</button>'+
      '<div class="gate-err" id="g-err"></div>'+
      '<button class="gate-lnk" onclick="gateRecSkip()">Garder mon ancien mot de passe</button>';
  }
  if(st==='claim'){
    var nr=recipes.length;
    return gateHead('Ton espace','Ces recettes sont-elles à toi ?')+
      '<p class="gate-p">Cet appareil contient déjà <b>'+nr+' recette'+(nr>1?'s':'')+'</b> qui ne sont liées à aucun compte.</p>'+
      '<button class="gate-btn" onclick="clClaim(true)">'+ic('check')+' Oui, ce sont les miennes</button>'+
      '<button class="gate-btn ghost" onclick="clClaim(false)">'+ic('user')+' Non, ouvrir mon espace</button>'+
      '<div class="gate-foot">« Oui » les ajoute à ton compte. « Non » les laisse de côté sur l’appareil, sans les mettre dans ton compte.</div>';
  }
  if(st.indexOf('wait:')===0){
    var w=st.slice(5), email=CLOUD.sess&&CLOUD.sess.user.email||'';
    return gateHead(w==='pending'?'Inscription':'Accès',w==='pending'?'Ton compte attend sa validation':(w==='blocked'?'Ton compte est bloqué':'Ton compte a été supprimé'))+
      '<p class="gate-p">'+(w==='pending'?'L’administrateur doit valider ton inscription (<b>'+esc(email)+'</b>). Cette page s’ouvrira toute seule dès que ce sera fait.':'Contacte l’administrateur de l’appli si tu penses que c’est une erreur.')+'</p>'+
      (w==='pending'?'<div class="gate-spin"><div class="inv-spin"></div></div><button class="gate-btn ghost" onclick="gateCheck()">'+ic('refresh')+' Vérifier maintenant</button>':'')+
      '<button class="gate-lnk" onclick="gateLogout()">'+ic('logout')+' Se déconnecter</button>';
  }
  return '';
}
function gateErr(m){ GATE.err=m||''; var e=document.getElementById('g-err'); if(e){ e.textContent=GATE.err; e.style.display=GATE.err?'block':'none'; } }
function gateBusy(on){ GATE.busy=!!on; document.querySelectorAll('#gate .gate-btn').forEach(function(b){ b.disabled=!!on; }); var b=document.getElementById('g-go'); if(b) b.classList.toggle('busy',!!on); }
function gateMode(m){ GATE.mode=m; GATE.err=''; gateRender(true); }
function gateEye(){ var p=document.getElementById('g-pw'), v=p?p.value:''; GATE.eye=!GATE.eye; gateRender(true); var q=document.getElementById('g-pw'); if(q){ q.value=v; q.focus(); } }
function gateGo(){
  if(GATE.busy) return;
  var email=(document.getElementById('g-email').value||'').trim(), pw=document.getElementById('g-pw').value||'';
  var n=document.getElementById('g-name'), name=n?n.value.trim():'';
  if(!/^\S+@\S+\.\S+$/.test(email)){ gateErr('Adresse email invalide'); return; }
  if(pw.length<6){ gateErr('Mot de passe trop court (6 caractères minimum)'); return; }
  if(GATE.mode==='signup'&&!name){ gateErr('Indique ton prénom'); return; }
  gateErr(''); gateBusy(true);
  clAuthDo(GATE.mode==='signup'?'signup':'login',email,pw,name).then(function(){ gateBusy(false); gateRender(true); },function(e){
    gateBusy(false);
    if(e.confirm){ GATE.mode='login'; gateRender(true); var em=document.getElementById('g-email'); if(em) em.value=email; }
    gateErr(e.message||String(e));
  });
}
function gateForgot(){
  var e=(document.getElementById('g-email').value||'').trim();
  if(!/^\S+@\S+\.\S+$/.test(e)){ gateErr('Entre ton adresse email, puis touche à nouveau « Mot de passe oublié ? »'); return; }
  clFetch('/auth/v1/recover'+clRedirectQS(),{method:'POST',auth:false,body:{email:e}}).then(function(){ gateErr(''); toast('Email envoyé à '+e+' : ouvre le lien qu’il contient pour choisir un nouveau mot de passe','ok'); },function(er){ gateErr(er.message); });
}
// ── Liens reçus par email (mot de passe oublié, confirmation d'adresse) ──
// Supabase renvoie vers l'appli avec #access_token=…&type=recovery (ou une erreur).
function recParseHash(){
  var h=location.hash||''; if(h.length<2||h.indexOf('rejoindre=')>=0) return null;
  var q; try{ q=new URLSearchParams(h.slice(1)); }catch(e){ return null; }
  if(q.get('error_code')||q.get('error')) return {err:q.get('error_code')||q.get('error'),desc:q.get('error_description')||''};
  if(!q.get('access_token')) return null;
  return {access_token:q.get('access_token'),refresh_token:q.get('refresh_token')||'',expires_in:+q.get('expires_in')||3600,expires_at:+q.get('expires_at')||0,type:q.get('type')||''};
}
function recCheckHash(){
  var o=recParseHash(); if(!o) return false;
  try{ history.replaceState(null,'',location.href.split('#')[0]); }catch(e){}
  if(o.err){
    GATE.mode='login';
    GATE.err=/expired|invalid|otp/i.test(o.err+' '+o.desc)?'Ce lien a expiré ou a déjà servi. Entre ton email puis touche « Mot de passe oublié ? » pour en recevoir un nouveau.':'Lien refusé : '+(o.desc||o.err);
    return true;
  }
  LS.setItem('v4_authlink',JSON.stringify(o));
  return true;
}
function recResume(){
  var o=null; try{ o=JSON.parse(LS.getItem('v4_authlink')||'null'); }catch(e){}
  if(!o||!CLOUD.cfg) return;
  fetch(CLOUD.cfg.url.replace(/\/+$/,'')+'/auth/v1/user',{headers:{apikey:CLOUD.cfg.key,Authorization:'Bearer '+o.access_token}})
    .then(function(r){ if(!r.ok) throw new Error('lien'); return r.json(); })
    .then(function(u){
      if(CLOUD.sess&&CLOUD.sess.user&&CLOUD.sess.user.id!==u.id){ clLogoutDo(); return; }   // un autre compte était ouvert : on le range, puis on reprend
      LS.removeItem('v4_authlink');
      clSetSession({access_token:o.access_token,refresh_token:o.refresh_token,expires_in:o.expires_in,expires_at:o.expires_at||undefined,user:{id:u.id,email:u.email}});
      if(typeof clPendingName==='function') clPendingName();
      if(o.type==='recovery'){ LS.setItem('v4_recovery','1'); GATE.err=''; gateRender(true); return; }
      toast(o.type==='email_change'?'Nouvelle adresse email confirmée':'Adresse email confirmée','ok');
      gateRender(true);
      if(clLive()) clSync(); else clAfterLogin().catch(function(e){ console.warn(e); });
    },function(){
      LS.removeItem('v4_authlink'); GATE.mode='login';
      GATE.err='Ce lien a expiré ou a déjà servi. Entre ton email puis touche « Mot de passe oublié ? » pour en recevoir un nouveau.';
      gateRender(true);
    });
}
function gateEyeN(){ var a=document.getElementById('g-npw'), b=document.getElementById('g-npw2'), va=a?a.value:'', vb=b?b.value:''; GATE.eye=!GATE.eye; gateRender(true); var x=document.getElementById('g-npw'), y=document.getElementById('g-npw2'); if(x) x.value=va; if(y) y.value=vb; }
function gateRecDone(){ LS.removeItem('v4_recovery'); GATE.err=''; gateRender(true); if(clLive()) clSync(); else clAfterLogin().catch(function(e){ console.warn(e); }); }
function gateNewPw(){
  if(GATE.busy) return;
  var p1=(document.getElementById('g-npw')||{}).value||'', p2=(document.getElementById('g-npw2')||{}).value||'';
  if(p1.length<6){ gateErr('Mot de passe trop court (6 caractères minimum)'); return; }
  if(p1!==p2){ gateErr('Les deux mots de passe ne sont pas identiques'); return; }
  gateErr(''); gateBusy(true);
  clAuthed(function(){ return clFetch('/auth/v1/user',{method:'PUT',body:{password:p1}}); }).then(function(){
    gateBusy(false); toast('Mot de passe modifié : tu es connecté','ok'); gateRecDone();
  },function(e){ gateBusy(false); gateErr(e.message||String(e)); });
}
function gateRecSkip(){ gateRecDone(); }
(function(){ var _ci=cloudInit; cloudInit=function(){ recCheckHash(); var r=_ci.apply(this,arguments); recResume(); gateRender(true); return r; }; })();

function gateInvite(){
  var o=clParseInvite(document.getElementById('g-inv').value);
  if(!o){ gateErr('Ce n’est pas un lien d’invitation eblyte'); return; }
  clUseInvite(o); GATE.mode='signup'; GATE.step=''; GATE.err=''; gateRender(true);
}
function gateServer(){
  var url=clNormUrl(document.getElementById('g-url').value), key=document.getElementById('g-key').value.trim();
  GATE.step='server';
  if(!/^https?:\/\/.+/.test(url)||key.length<20){ gateErr('Adresse ou clé incomplète'); return; }
  CLOUD.cfg={url:url,key:key}; gateBusy(true);
  clFetch('/auth/v1/settings',{auth:false}).then(function(){
    clSave('v4_cloud_cfg',CLOUD.cfg); GATE.mode='signup'; GATE.step=''; GATE.err=''; gateBusy(false); gateRender(true); toast('Serveur enregistré','ok'); recResume();
  },function(e){ CLOUD.cfg=null; gateBusy(false); gateErr(e.net?'Serveur injoignable : vérifie l’adresse':'Clé refusée : '+e.message); });
}
function gateForget(){ if(!confirm('Changer de serveur ?')) return; CLOUD.cfg=null; CLOUD.pendingInvite=null; clSave('v4_cloud_cfg',null); GATE.step=''; gateRender(true); }
function gateCheck(){ clAuthed(clMe).then(function(me){ if(me.status==='active'){ CLOUD.ui={}; gateRender(true); toast('Ton compte est validé','ok'); clAfterLogin().catch(function(e){ console.warn(e); }); } else toast('Pas encore validé','info'); },function(e){ toast(e.message,'err'); }); }
function gateLogout(){ GATE.mode='login'; clLogoutDo(); }

// L'écran suit chaque changement d'état de l'espace en ligne
(function(){
  var _u=clUI; clUI=function(){ _u.apply(this,arguments); gateRender(); };
  var _o=clSignedOut; clSignedOut=function(){ var r=_o.apply(this,arguments); gateRender(true); return r; };
  var _i=clUseInvite; clUseInvite=function(){ var r=_i.apply(this,arguments); GATE.mode='signup'; gateRender(true); return r; };
  if(CLOUD.ui&&CLOUD.ui.mode==='signup') GATE.mode='signup';
  if(CLOUD.pendingInvite) GATE.mode='signup';
  gateRender(true);
})();
