# aucun bouton ne doit dépasser de sa carte, à toutes les largeurs (voir /tmp/ov.py)
import sys
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
SCAN="""()=>{var o=[];document.querySelectorAll('#scroll .pg button,#scroll .pg .btn').forEach(b=>{if(!b.offsetWidth)return;var c=b.closest('.rt,.bc,.catcard,.rc,.cw,.bk-c,.re-card');if(!c)return;for(var p=b.parentElement;p&&p!==c;p=p.parentElement){var x=getComputedStyle(p).overflowX;if(x==='auto'||x==='scroll')return;}var r=b.getBoundingClientRect(),k=c.getBoundingClientRect();if(r.right>k.right+1||r.left<k.left-1)o.push((b.title||b.getAttribute('aria-label')||b.innerText).slice(0,25)+' +'+Math.round(r.right-k.right));});return [...new Set(o)].slice(0,8)}"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=newpage(b,False); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'E','ov@test.fr')
    if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
    wait_sync(pg,15000)
    pg.evaluate("""()=>{LS.setItem('v4_bk_ok','1');LS.setItem('v4_recfolders','0');LS.setItem('v4_catfolders','0');for(var i=0;i<5;i++)recipes.push(Object.assign({},JSON.parse(JSON.stringify(recipes[0])),{id:'k'+i,name:'Copie — Empois de sarrasin '+i}));var o=mkOrder();addRecToOrder('r1',o,2);orders.push(o);persist();var k=bkNew('Livre test',false);k.items=[{id:'r1',m:1}];bkSave(k);}""")
    bad=0
    for w in (360,390,430,600,768,821,900,1000,1100,1200,1280,1366,1440,1536,1600,1920,2560):
        pg.set_viewport_size({'width':w,'height':800})
        for P in ('home','recettes','bons','catalogue','livre','partage','fournisseurs','backup'):
            for v in ((['grid','big','list']) if P=='recettes' else ['']):
                pg.evaluate("([P,v])=>{if(v)LS.setItem('v4_recview',v);if(P==='livre'){try{BK.cur=null}catch(e){}}goPage(P);if(v){try{RV=v}catch(e){}renderRec()}}",[P,v]); pg.wait_for_timeout(120)
                r=pg.evaluate(SCAN)
                if r: bad+=1; print(w,P,v,r)
        if w==1280 or w==1366: pg.evaluate("goPage('recettes')"); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/ov_%d.png'%w)
    print('ANOMALIES',bad); b.close()
