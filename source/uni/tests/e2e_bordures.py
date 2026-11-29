# Contrôle des débordements : textes longs partout, mobile + PC, clair + sombre
import sys, json
from playwright.sync_api import sync_playwright
URL='http://localhost:8811/economat-v4.html'
L='Pain de campagne au levain naturel de seigle bio et graines torréfiées (version longue du concours)'
LI='Farine de blé tradition française Label Rouge T65 moulue à la meule de pierre'
SEED=r"""()=>{
 document.getElementById('gate')&&document.getElementById('gate').remove(); document.documentElement.classList.remove('gated');
 window.clIsAdmin=()=>true;
 CLOUD.sess={user:{id:'me'},access_token:'t'}; CLOUD.me={status:'active',admin:true}; window.clActive=()=>true; window.clUid=()=>'me';
 var LONG=__L__, LI=__LI__;
 window.clRpc=function(f,a){ if(f==='chat_users') return Promise.resolve([{id:'u2',name:'Benoît-Alexandre de la Grande Boulangerie du Centre'},{id:'u3',name:'manuweshoklm'}]);
  if(f==='chat_threads') return Promise.resolve([{channel:'general',last_id:5,last_author:'me',last_body:'salut, si mais il faut que moi ou un autre admin valide ton compte avant que tu puisses tout utiliser correctement',last_at:new Date().toISOString()},{channel:'dm:me:u2',last_id:4,last_author:'u2',last_body:'Envoi les moi en photo stp je veut le procédé complet de la recette',last_at:new Date().toISOString()}]);
  if(f==='chat_list') return Promise.resolve([{id:1,author:'u2',name:'Benoît',body:'Unmotsansespacetreslongpourverifierlacoupuredesbullesdemessagesquinedoiventjamaisdepasser '+LONG,at:new Date().toISOString()},{id:2,author:'me',name:'Moi',body:'https://exemple-de-lien-tres-long.fr/recettes/pain-de-campagne-au-levain-naturel-de-seigle-bio',at:new Date().toISOString(),attach:{t:'rec',name:LONG,data:{name:LONG,cat:'Viennoiserie et pâtisserie fine'}}}]);
  return Promise.resolve([]); };
 function ing(id,n,c,p,x){ return Object.assign({id:id,name:n,cat:c,unit:'kg',price:p,buyPrice:p,priceHistory:[]},x||{}); }
 ingredients.length=0;
 [ing('f1',LI,'Farines et semoules spéciales',0.89),ing('e1','Sel','Épicerie',0.67),ing('e2','Levure fraîche de boulangerie (pain de 500 g, marque Lesaffre)','Épicerie',3.75),ing('c1','Beurre AOP Charentes-Poitou doux 82 % de matière grasse en plaque','Crèmerie et œufs',9.1),ing('w','Eau','Épicerie',0)].forEach(function(i){ingredients.push(i);});
 recipes.length=0;
 recipes.push({id:'r1',name:LONG,cat:'Boulangerie',items:[{type:'ingredient',refId:'f1',qty:1000,unit:'g'},{type:'ingredient',refId:'e1',qty:20,unit:'g'},{type:'ingredient',refId:'w',qty:700,unit:'g'},{type:'ingredient',refId:'e2',qty:5,unit:'g'}],notes:'Pétrissage 5 min en 1re vitesse puis 6 min en 2e. '+LONG});
 recipes.push({id:'r2',name:'Croissant pur beurre feuilletage inversé',cat:'Viennoiserie',items:[{type:'ingredient',refId:'c1',qty:500,unit:'g'},{type:'recipe',refId:'r1',qty:0.5,unit:'x'}],notes:''});
 recipes.push({id:'r3',name:'Brioche',cat:'Viennoiserie',items:[{type:'ingredient',refId:'f1',qty:500,unit:'g'}],notes:''});
 suppliers&&(suppliers.length=0); try{ suppliers.push({id:'s1',name:'Grands Moulins de Paris — dépôt régional Île-de-France Sud',contact:'Jean-Christophe Dupont-Lefebvre',phone:'+33 1 23 45 67 89',email:'commandes.idf-sud@grands-moulins-de-paris-exemple.fr',cats:['Farines et semoules spéciales']}); }catch(e){}
 orders.length=0; var o=mkOrder(); o.name='Bon pour le stage national de boulangerie Tours — semaine du 19 octobre'; orders.push(o); addRecToOrder('r1',o,3); addRecToOrder('r2',o,2);
 var sd=shareSnapshot(recipes[1]); sd.folder='Le grand livre de la boulangerie'; sd.attachments=[{id:'A1',name:'Grand Livre de la Boulangerie – p. 200-203.pdf',mime:'application/pdf',size:125263}];
 CLOUD.shared={'b_1':{id:'b_1',owner:'zz',owner_name:'Économat Pro',base:true,deleted:false,updated_at:new Date().toISOString(),data:sd},
   'b_2':{id:'b_2',owner:'me',owner_name:'Moi',base:false,deleted:false,updated_at:new Date().toISOString(),data:Object.assign({},sd,{name:LONG})}};
 persist(); return 0; }""".replace("__L__",json.dumps(L)).replace("__LI__",json.dumps(LI))
CHECK=r"""(()=>{
 var out=[], W=document.documentElement.clientWidth;
 if(document.documentElement.scrollWidth>W+1) out.push('PAGE déborde '+document.documentElement.scrollWidth+'>'+W);
 function vis(e){ var r=e.getBoundingClientRect(), cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'; }
 function path(e){ var p=[]; for(var i=0;i<3&&e&&e!==document.body;i++){ p.unshift(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')); e=e.parentElement; } return p.join('>'); }
 function scroller(e){ var p=e.parentElement; while(p&&p!==document.body){ var cs=getComputedStyle(p); if(/(auto|scroll)/.test(cs.overflowX)) return true; p=p.parentElement; } return false; }
 function clipper(e){ var p=e.parentElement; while(p&&p!==document.body){ var cs=getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return p; p=p.parentElement; } return null; }
 document.querySelectorAll('body *').forEach(function(e){
   if(!vis(e)||e.closest('.ov:not(.show)')||e.closest('#bnav')) return; if(document.querySelector('.ov.show')&&!e.closest('.ov.show')) return;
   var r=e.getBoundingClientRect(), cs=getComputedStyle(e);
   if(cs.position==='fixed') return;
   // dépasse de l'écran
   if(r.right>W+1.5&&!scroller(e)) out.push('HORS-ÉCRAN '+path(e)+' →'+Math.round(r.right));
   if(r.left<-1.5&&!scroller(e)) out.push('HORS-ÉCRAN-GAUCHE '+path(e)+' ←'+Math.round(r.left));
   // coupé par un cadre (overflow hidden) sans ellipsis
   var c=clipper(e); if(c&&!scroller(e)&&e.children.length===0&&e.textContent.trim()){ var cr=c.getBoundingClientRect(); if((r.right>cr.right+2&&r.left<cr.right)||(r.left<cr.left-2&&r.right>cr.left)) out.push('COUPÉ '+path(e)+' «'+e.textContent.trim().slice(0,25)+'» dans '+path(c)); }
   // texte qui sort de sa propre boîte
   if(e.children.length===0&&e.textContent.trim().length>3&&cs.overflowX==='visible'&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&cs.display!=='inline'&&!scroller(e)) out.push('TEXTE-DÉBORDE '+path(e)+' «'+e.textContent.trim().slice(0,25)+'» '+e.scrollWidth+'>'+e.clientWidth);
 });
 return Array.from(new Set(out)).slice(0,25);
})()"""
PAGES=[('accueil',"goPage('home')"),('bons',"goPage('bons')"),('bon-edit',"openEditBon(orders[0].id)"),
 ('recettes',"goPage('recettes')"),('recettes-liste',"goPage('recettes'); try{ setRecView('list') }catch(e){}"),('rec-edit',"openEditRec('r1')"),
 ('catalogue',"goPage('catalogue')"),('fournisseurs',"goPage('fournisseurs')"),('partage',"goPage('partage')"),
 ('livres',"goPage('livre'); if(!bkAll().length){ BK.cur=bkNew(%s,false).id; bkToggle('r1'); bkToggle('r2'); BK.cur=null; } renderLivre()"%json.dumps('Livre de recettes de la boulangerie — édition 2026 complète')),
 ('livre-ed',"goPage('livre'); bkOpen(bkAll()[0].id)"),('livre-inl',"goPage('livre'); bkOpen(bkAll()[0].id); bkInl('r1')"),
 ('messages',"goPage('chat')"),('conversation',"goPage('chat'); setTimeout(()=>chOpen('dm:me:u2'),200)"),
 ('shr-base',"goPage('partage'); openShared('b_1')"),('shr-mine',"goPage('partage'); openShared('b_2')"),('reglages',"goPage('backup')"),('fiche',"ficheFromCard('r1')"),('selection',"goPage('recettes'); selStart('rec','r1')")]
only=sys.argv[1:]
rep={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for dev,vp in (('mob',{'width':393,'height':852}),('se',{'width':375,'height':667}),('tab',{'width':820,'height':1180}),('tabl',{'width':1180,'height':820}),('pc',{'width':1366,'height':860})):
      for th in (('light','dark') if dev in ('mob','pc') else ('light',)):
        if th=='dark' and dev=='pc' and not only: pass
        ctx=b.new_context(viewport=vp,has_touch=dev in ('mob','se','tab','tabl'),is_mobile=dev in ('mob','se')); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
        pg.goto(URL); pg.wait_for_timeout(400)
        pg.evaluate("()=>new Promise(r=>{localStorage.clear(); var q=indexedDB.deleteDatabase('economat-pro'); q.onsuccess=q.onerror=q.onblocked=()=>r();})")
        pg.evaluate("localStorage.setItem('v4_theme',JSON.stringify({accent:'blanc',mode:'%s'}))"%th); pg.reload(); pg.wait_for_timeout(700)
        pg.evaluate(SEED)
        for name,js in PAGES:
            if only and name not in only: continue
            try:
                pg.evaluate("()=>{ document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show')); if(window.SEL&&SEL.on) selEnd(); return 0; }")
                pg.evaluate("()=>{ "+js+"; return 0; }"); pg.wait_for_timeout(700)
                iss=pg.evaluate(CHECK)
            except Exception as e: iss=['ERR '+str(e)[:150]]
            k='%s-%s-%s'%(dev,th,name); rep[k]=iss; pg.screenshot(path='/root/w/audit/'+k+'.png')
        if errs: rep['%s-%s-JS'%(dev,th)]=errs[:4]
        ctx.close()
    b.close()
json.dump(rep,open('/root/w/audit/rep.json','w'),ensure_ascii=False,indent=1)
for k,v in rep.items():
    if v: print(k); [print('   ',x) for x in v[:14]]
