// Essai d'une appli fabriquée : lit l'état de la page, enregistre un fichier, vérifie la fenêtre de confirmation.
import fs from 'fs';
const [,, port, sortie] = process.argv; let page;
for (let i = 0; i < 40 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(p => p.type === 'page' && /eco-2/.test(p.url)); } catch (e) {} if (!page) await new Promise(r => setTimeout(r, 1500)); }
if (!page) { fs.writeFileSync(sortie, 'PAGE INTROUVABLE'); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const att = {};
ws.onmessage = m => { const d = JSON.parse(m.data); if (att[d.id]) att[d.id](d); };
const ev = x => new Promise(r => { const id = ++n; att[id] = r; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); }).then(d => d.result?.result?.value ?? JSON.stringify(d));
await new Promise(r => setTimeout(r, 9000));
const etat = await ev(`(async()=>{ var sw=navigator.serviceWorker?await Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),8000))]):null;
  return JSON.stringify({natif:NAT,build:ECO_BUILD,titre:document.title,connexion:!!document.getElementById('g-go'),horsligne:sw,push:pushOk(),retour:typeof natBack==='function'?natBack():null,lien:!!document.querySelector('.gate-inst'),largeur:innerWidth}); })()`);
await ev(`(()=>{ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([new Uint8Array(1500000).fill(65)],{type:'application/pdf'})); a.download='essai-économat.pdf'; a.click(); URL.revokeObjectURL(a.href); })()`);
await new Promise(r => setTimeout(r, 7000));
const toast = await ev(`(document.getElementById('toast')||{}).textContent||''`);
fs.writeFileSync(sortie, etat + '\ntoast: ' + toast + '\n'); console.log(etat, toast); process.exit(0);
