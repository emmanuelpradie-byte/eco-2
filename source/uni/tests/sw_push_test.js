// teste les gestionnaires push / notificationclick du vrai sw.js
const fs=require('fs'); const src=fs.readFileSync('/mnt/user-data/outputs/economat-pro/sw.js','utf8');
function run(clients, ua){
  const L={}, shown=[], posted=[], opened=[], focused=[];
  const self={ addEventListener:(t,f)=>L[t]=f, skipWaiting(){}, registration:{ scope:'https://x.github.io/eco-2/', showNotification:(t,o)=>{shown.push({t,o});return Promise.resolve();} },
    clients:{ matchAll:()=>Promise.resolve(clients.map(c=>Object.assign(c,{postMessage:m=>posted.push(m),focus:()=>{focused.push(c.url);return c;}}))), openWindow:u=>{opened.push(u);return Promise.resolve();}, claim(){} },
    navigator:{ userAgent:ua||'Chrome', setAppBadge:()=>Promise.resolve() } };
  new Function('self','caches','location','fetch',src)(self,{},{origin:'https://x.github.io'},null);
  return {L,shown,posted,opened,focused};
}
let res=[]; const ok=(c,n)=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n);};
(async()=>{
  const ev=(d)=>{ let w=[]; return {e:{data:{json:()=>d,text:()=>JSON.stringify(d)},waitUntil:p=>w.push(p)},w}; };
  let r=run([]); let x=ev({title:'Bob',body:'Tu as le levain ?',ch:'dm:a:b',tag:'chat-dm:a:b',id:9}); r.L.push(x.e); await Promise.all(x.w);
  ok(r.shown.length===1&&r.shown[0].t==='Bob'&&r.shown[0].o.body==='Tu as le levain ?'&&r.shown[0].o.data.ch==='dm:a:b','appli fermée : notification affichée');
  ok(/icons\/icon-192\.png$/.test(r.shown[0].o.icon),'icône de l’appli : '+r.shown[0].o.icon);
  r=run([{url:'https://x.github.io/eco-2/index.html',visibilityState:'visible'}]); x=ev({title:'Bob',body:'2',ch:'general'}); r.L.push(x.e); await Promise.all(x.w);
  ok(r.shown.length===0&&r.posted[0].type==='chat-push','PC/Android, appli à l’écran : pas de doublon, l’appli se met à jour');
  r=run([{url:'https://x.github.io/eco-2/index.html',visibilityState:'visible'}],'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5)'); x=ev({title:'Bob',body:'3',ch:'general'}); r.L.push(x.e); await Promise.all(x.w);
  ok(r.shown.length===1,'iPhone : toujours affichée (exigé par iOS)');
  r=run([]); let w=[]; r.L.notificationclick({notification:{close(){},data:{ch:'dm:a:b'}},waitUntil:p=>w.push(p)}); await Promise.all(w);
  ok(r.opened[0]==='https://x.github.io/eco-2/index.html#chat=dm%3Aa%3Ab','toucher (appli fermée) : ouvre l’appli sur la conversation');
  r=run([{url:'https://x.github.io/eco-2/index.html',visibilityState:'hidden'}]); w=[]; r.L.notificationclick({notification:{close(){},data:{ch:'general'}},waitUntil:p=>w.push(p)}); await Promise.all(w);
  ok(r.focused.length===1&&r.posted[0].type==='chat-open'&&r.posted[0].ch==='general','toucher (appli ouverte) : la remet devant et ouvre la conversation');
  console.log(res.every(Boolean)?'ALL OK':'ECHEC',res.filter(Boolean).length,'/',res.length);
})();
