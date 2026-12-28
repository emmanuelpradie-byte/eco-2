# lecture par IA : clé, photos, livre scanné, limites, relecture (services simulés)
import os, json, time, glob, shutil, base64
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
from PIL import Image, ImageDraw
import subprocess
T='/tmp/ia/'; os.makedirs(T,exist_ok=True)
def mkpdf(n,name):
    I=[]
    for k in range(n):
        im=Image.new('RGB',(900,1200),'white'); ImageDraw.Draw(im).text((80,80),'Page %d'%(k+1),fill='black'); I.append(im)
    I[0].save(T+name,save_all=True,append_images=I[1:])
mkpdf(8,'livre.pdf'); mkpdf(2,'deux.pdf'); Image.new('RGB',(3000,4000),'#eee').save(T+'photo.jpg')
ing=lambda n,q,u='g',s=True:{'name':n,'quantity':q,'unit':u,'sure':s}
def rec(t,p,I,tot=0,parts=[],steps=[],cont=False,pcs=0): return {'title':t,'page':p,'continued':cont,'pieces':pcs,'ingredients':I,'total_g':tot,'parts':parts,'steps':steps}
LOG=[]; MODE={'m':'ok','n':0}
def answer(pages):
    o=[]
    for p in pages:
        if p==3: continue
        if p==4 and pages[0]==4: o.append(rec('BRIOCHE 2',4,[],0,[{'name':'Dorure','ingredients':[ing('Œufs',50)],'total_g':0}],[{'part':'','text':'Cuire à 170 °C.'}],True)); continue
        o.append(rec('BRIOCHE %d'%p,p,[ing('Farine T45',1000),ing('Lait',.5,'l'),ing('Œufs',4,'piece'),ing('Sel',20),ing('Vanille',0,'QS'),ing('Beurre ?',500,'g',p!=5)],2020 if p!=6 else 2500,[{'name':'Sirop','ingredients':[ing('Eau',100),ing('Sucre',130)],'total_g':230}],[{'part':'Sirop','text':'Bouillir.'},{'part':'','text':'Pétrir 12 min.'}],pcs=20))
    return {'recipes':o}
def goog(route):
    r=route.request; key=r.headers.get('x-goog-api-key'); LOG.append((r.method,r.url,key)); J=lambda s,b:route.fulfill(status=s,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps(b))
    if r.method=='OPTIONS': return route.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
    if 'BAD' in key: return J(401,{'error':{'code':401,'message':'API key not valid. Please pass a valid API key.','status':'UNAUTHENTICATED'}})
    if r.method=='GET': return J(200,{'models':[{'name':'models/gemini-3.8-flash'},{'name':'models/gemini-3.6-flash'},{'name':'models/gemini-3.5-flash-lite'}]})
    b=json.loads(r.post_data); P=b['contents'][0]['parts']; small='Quel nombre' in P[0].get('text',''); img=[p for p in P if 'inlineData' in p]; pages=[int(p['text'].split()[1]) for p in P if p.get('text','').startswith('PAGE ')]
    LOG[-1]+=(pages,len(img),b['generationConfig']); m=MODE['m']; MODE['n']+=1
    if small: return J(200,{'candidates':[{'content':{'parts':[{'text':'500'}]},'finishReason':'STOP'}]})
    if m=='day': return J(429,{'error':{'code':429,'message':'You exceeded your current quota','details':[{'violations':[{'quotaId':'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}]}})
    if m=='day2' and pages[0]>3: return J(429,{'error':{'code':429,'message':'quota','details':[{'violations':[{'quotaId':'GenerateRequestsPerDay'}]}]}})
    if m=='rate' and MODE['n']==1: return J(429,{'error':{'code':429,'message':'slow down','details':[{'@type':'type.googleapis.com/google.rpc.RetryInfo','retryDelay':'2s'}]}})
    if m=='fallback' and 'gemini-3.8' in r.url: return J(429,{'error':{'code':429,'message':'limit: 0, model: gemini-3.8-flash'}})
    if m=='noschema' and 'responseJsonSchema' in b['generationConfig']: return J(400,{'error':{'code':400,'message':'Invalid JSON payload'}})
    if m=='block' and len(pages)>1: return J(200,{'candidates':[{'finishReason':'RECITATION'}]})
    a=answer(pages)
    if m=='empty': a={'recipes':[]}
    if m=='fix': a={'recipes':[rec(FIX[0],pages[0],[ing(x[0],x[1],x[2]) for x in FIX[1]],FIX[2])]}
    J(200,{'candidates':[{'content':{'parts':[{'text':'réflexion','thought':True},{'text':'```json\n'+json.dumps(a)+'\n```'}]},'finishReason':'STOP'}]})
def compat(route):
    r=route.request; u=r.url; H=r.headers; J=lambda s,b:route.fulfill(status=s,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps(b))
    if r.method=='OPTIONS': return route.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
    LOG.append((r.method,u,H.get('x-ia-key') or H.get('authorization')))
    if r.method=='GET': return J(200,{'data':[{'id':'gpt-6-luna'},{'id':'mistral-small-latest','capabilities':{'vision':True}},{'id':'codestral','capabilities':{'vision':False}},{'id':'zz/new-vl:free','architecture':{'input_modalities':['text','image']}},{'id':'zz/text:free','architecture':{'input_modalities':['text']}}]})
    b=json.loads(r.post_data); C=b['messages'][0]['content']; LOG[-1]+=(b,sum(len(c['image_url']['url']) for c in C if c['type']=='image_url')); img=[c for c in C if c['type']=='image_url']; pages=[int(c['text'].split()[1]) for c in C if c.get('text','').startswith('PAGE ')]
    if 'BAD' in LOG[-1][2]: return J(403,{'status':403,'title':'Forbidden','detail':'Authorization failed'})
    if MODE['m']=='down': return J(503,{'error':{'message':'content safety screening is temporarily unavailable'}})
    if pages and MODE['m']=='heavy' and (LOG[-1][4]>MODE['max'] or 'response_format' in b): return J(422,{'detail':'too large'})
    J(200,{'choices':[{'message':{'content':'<think>voyons {1}</think>'+(json.dumps(answer(pages)) if pages else '500')},'finish_reason':'stop'}]})
def anth(route):
    r=route.request; LOG.append((r.method,r.url,r.headers.get('x-api-key')))
    if r.method=='OPTIONS': return route.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
    b=json.loads(r.post_data); C=b['messages'][0]['content']; LOG[-1]+=(b,); img=[c for c in C if c['type']=='image']; pages=[int(c['text'].split()[1]) for c in C if c.get('text','').startswith('PAGE ')]
    t='500' if not pages else json.dumps(answer(pages)); route.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps({'content':[{'type':'thinking','thinking':''},{'type':'text','text':t}],'stop_reason':'end_turn'}))
Q="(__impT.state().q||[__impT.state().d]).map(d=>({n:d.name,ok:d.check?d.check.ok:null,pcs:d.pcs,m:d.lines.filter(l=>!l.subName).map(l=>(l.originalName||l.name)+'|'+l.qty+'|'+l.unit),s:d.subs.map(s=>s.name),p:d.process.map(x=>x.section+'>'+x.text),w:d.aiWarning||'',ai:d.ai,ia:d.ia}))"
with sync_playwright() as p:
    b=p.chromium.launch(); pg=newpage(b,False); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.route('https://generativelanguage.googleapis.com/**',goog); pg.route('https://api.anthropic.com/**',anth); [pg.route(x,compat) for x in ('https://openrouter.ai/**','https://api.openai.com/**','https://api.mistral.ai/**','**/functions/v1/ia-relais**')]
    pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','ia@test.fr'); ok(wait_sync(pg,15000),'connecté')
    pg.evaluate("goPage('rec-import')"); pg.wait_for_timeout(300); ok('Gratuite avec une clé Google' in pg.inner_text('#ri-ai'),'carte sans clé'); pg.locator('#ri-ai').scroll_into_view_if_needed(); pg.screenshot(path=OUT+'ia_carte.png')
    pg.click('#ri-ai .btn'); pg.wait_for_timeout(300); pg.screenshot(path=OUT+'ia_cle.png'); ok(pg.get_attribute('#m-ai a.btn','href')=='https://aistudio.google.com/apikey','lien Google')
    def key(k): pg.fill('#ai-k',k); pg.click('#ai-go'); pg.wait_for_timeout(700)
    key('abc'); ok('en entier' in pg.inner_text('#m-ai .ai-err'),'clé trop courte'); key('gsk_aaaaaaaaaaaaaaaaaaaaaaaa'); ok('pas pris en charge' in pg.inner_text('#m-ai .ai-err'),'clé d’un autre service')
    key('AQ.BAD-aaaaaaaaaaaaaaaaaaaaaaaaa'); ok('refuse cette clé' in pg.inner_text('#m-ai .ai-err') and not pg.evaluate("localStorage.getItem('v4_aikey')"),'clé refusée non enregistrée')
    key(' "AQ.good-aaaaaaaaaaaaaaaaaaaaaaa1234" '); ok('Active · Gemini' in pg.inner_text('#m-ai') and '1234' in pg.inner_text('#m-ai code') and 'good-aaa' not in pg.inner_text('#m-ai'),'clé acceptée, masquée'); pg.screenshot(path=OUT+'ia_active.png'); pg.click('#m-ai .btn-gold'); pg.wait_for_timeout(200)
    def imp(f,mode='ok',sel='#ri-f-pdf',t=60000):
        MODE.update(m=mode,n=0); LOG.clear(); pg.evaluate("(()=>{var o=JSON.parse(localStorage.getItem('v4_aiopt'));o.model='gemini-3.8-flash';localStorage.setItem('v4_aiopt',JSON.stringify(o)); goPage('rec-import')})()"); pg.set_input_files(sel,f); pg.wait_for_function("(()=>{var s=__impT.state(),l=document.getElementById('ri-loading');return s.d&&l.style.display==='none'})()",timeout=t); pg.wait_for_timeout(900); return pg.evaluate(Q)
    drop=lambda:(pg.evaluate("RIMP.abandon()"),pg.wait_for_timeout(200)); post=lambda:[x for x in LOG if x[0]=='POST']
    q=imp(T+'livre.pdf'); N=[x['n'] for x in q]; ok(N==['Brioche 1','Brioche 2','Brioche 5','Brioche 6','Brioche 7','Brioche 8'],'livre scanné de 8 pages '+str(N))
    ok(sorted(x[3][0] for x in post())==[1,4,7] and all(x[4]==len(x[3]) for x in post()),'pages envoyées par 3, en images'); g=post()[0][5]; ok(g['thinkingConfig']=={'thinkingLevel':'LOW'} and 'temperature' not in g and g['responseMimeType']=='application/json','réglages Gemini 3')
    x=q[0]; ok(x['ok'] is True and x['pcs']==20 and 'Vanille|0|g' in x['m'] and 'Lait|0.5|L' in x['m'] and x['s']==['Sirop'] and x['p'][0]=='Sirop>Bouillir.','recette complète '+str(x)); ok(q[1]['s']==['Sirop','Dorure'] and any('170' in s for s in q[1]['p']),'suite de la page 4 rattachée'); ok(q[3]['ok'] is False,'total faux signalé'); ok('lu par l’IA' in pg.inner_text('.lot-top'),'mention'); pg.screenshot(path=OUT+'ia_lot.png')
    pg.click('#lot-go'); pg.wait_for_function("CUR==='recettes'",timeout=60000); ok(pg.evaluate("recipes.some(r=>r.name==='Brioche 1'&&r.items.length>=6)") and pg.evaluate("recipes.filter(r=>r._imp).length")==0,'recettes enregistrées')
    q=imp(T+'livre.pdf','day2'); ok(len(q)==2 and 'Pages 4 à 8 non lues' in q[0]['w'],'limite du jour en cours de livre : le début est gardé '+q[0]['w']); ok(len(set(x[1].split('/')[-1] for x in post()))==3,'les trois modèles essayés'); drop()
    q=imp(T+'deux.pdf','rate'); ok(len(q)==2 and len(post())==2,'limite par minute : attend et reprend'); drop()
    q=imp(T+'deux.pdf','fallback'); ok(len(q)==2 and 'gemini-3.6-flash' in post()[-1][1],'modèle suivant'); drop()
    q=imp(T+'deux.pdf','noschema'); ok(len(q)==2 and 'responseJsonSchema' not in post()[-1][5],'sans schéma si refusé'); drop()
    q=imp(T+'deux.pdf','block'); ok(len(q)==2 and len(post())==3,'réponse bloquée : page par page'); drop()
    q=imp(T+'photo.jpg','ok','#ri-f-img'); ok(len(q)==1 and q[0]['n']=='Brioche 1' and pg.input_value('#r-name')=='Brioche 1' and 'Lue par l’IA' in pg.inner_text('#imp-bar') and pg.locator('#imp-bar img.imp-th').count()==1,'photo seule → éditeur, vignette'); pg.screenshot(path=OUT+'ia_photo.png'); drop()
    # document avec texte : lu sans IA, puis relecture des douteuses
    U='/mnt/user-data/uploads/'; f=glob.glob(U+'78d7*.pdf')[0]; shutil.copyfile(f,T+'Occitanie.pdf'); q=imp(T+'Occitanie.pdf'); ok(len(q)>=26 and not post() and not q[0]['ai'],'PDF avec texte : aucune demande à l’IA')
    bad=[x for x in q if x['ok'] is False]; n=pg.evaluate("__impT.state().q.filter(d=>d.check&&!d.check.ok).map(d=>[d.page,d.last,d.qid])"); ok(pg.locator('.ai-lot button').count()==1 and bad,'bouton relire '+pg.inner_text('.ai-lot')); pg.screenshot(path=OUT+'ia_relire.png')
    FIX=(bad[0]['n'],[('Farine',600,'g'),('Eau',400,'g')],1000); MODE.update(m='fix',n=0); LOG.clear(); pg.click('.ai-lot button'); pg.wait_for_function("!document.querySelector('.lot-wait')",timeout=60000); pg.wait_for_timeout(300); q2=pg.evaluate(Q); r=[x for x in q2 if x['n']==bad[0]['n']][0]; ok(r['ok'] is True and r['ia']==2 and r['m']==['Farine|600|g','Eau|400|g'] and len(q2)==len(q),'recette corrigée par l’IA '+str((r,len(post())))); ok(pg.locator('.lot-r:has-text("Relu par l’IA")').count()>=1,'badge'); drop()
    # livre photographié avec texte caché, texte normal
    f=[x for x in glob.glob(U+'*viennoiserie*') if 'Balleste' in x][0]; shutil.copyfile(f,T+'Livre photo.pdf'); pg.evaluate("goPage('rec-import');document.getElementById('ri-pg-from').value=100;document.getElementById('ri-pg-to').value=104"); q=imp(T+'Livre photo.pdf'); ok(len(post())==2 and post()[0][3][0]==100,'livre photographié : pages montrées à l’IA, plage respectée '+str([x[3] for x in post()])); pg.evaluate("document.getElementById('ri-pg-from').value='';document.getElementById('ri-pg-to').value=''"); drop()
    # échec complet : lecture par l'appareil
    pg.evaluate("window.__loc=0"); q=imp(T+'photo.jpg','day','#ri-f-img',120000) if os.environ.get('OCR') else None
    # pause et retrait
    pg.evaluate("goPage('backup')"); pg.wait_for_timeout(400); ok('Active · Gemini' in pg.inner_text('#bk-ai'),'carte dans les réglages'); pg.locator('#bk-ai').scroll_into_view_if_needed(); pg.screenshot(path=OUT+'ia_reglages.png'); pg.click('#bk-ai .btn'); pg.wait_for_timeout(200); pg.click('#m-ai input[type=checkbox]'); ok('En pause' in pg.inner_text('#bk-ai'),'pause')
    pg.click('#ai-test'); pg.wait_for_timeout(500); pg.click('#m-ai input[type=checkbox]'); pg.click('#m-ai button:has-text("Changer de clé")'); pg.select_option('#ai-svc','c'); ok('platform.claude.com' in pg.get_attribute('#m-ai a.btn','href'),'lien Claude'); key('sk-ant-api03-aaaaaaaaaaaaaaaaaaaaaaaa'); ok('Active · Claude' in pg.inner_text('#m-ai'),'clé Claude'); pg.click('#m-ai .btn-gold')
    LOG.clear(); pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-pdf',T+'deux.pdf'); pg.wait_for_function("(()=>{var e=document.getElementById('ri-lot');return e&&e.style.display==='block'})()",timeout=30000); B=[x for x in LOG if x[0]=='POST'][-1][3]; ok(B['model']=='claude-haiku-5-5' and B['output_config']['format']['type']=='json_schema' and 'temperature' not in B and len(pg.evaluate(Q))==2,'lecture par Claude'); drop()
    for k,name,url,model in (('nvapi-aaaaaaaaaaaaaaaaaaaaaaaaaaaa','NVIDIA','/functions/v1/ia-relais','nvidia/nemotron-3.5-super-vl-120b-a12b'),('sk-or-v1-aaaaaaaaaaaaaaaaaaaaaaaa','OpenRouter','openrouter.ai','zz/new-vl:free'),('sk-proj-aaaaaaaaaaaaaaaaaaaaaaaa','OpenAI','api.openai.com','gpt-6-luna'),('a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6','Mistral','api.mistral.ai','mistral-small-latest')):
        pg.evaluate("goPage('rec-import');RIMP.aiOpen();RIMP.aiEdit()"); pg.wait_for_timeout(150); LOG.clear(); key(k); ok('Active · '+name in pg.inner_text('#m-ai'),'clé '+name+' reconnue '+pg.inner_text('#m-ai')[:160].replace('\n',' ')); 
        if name=='NVIDIA': ok(LOG[-1][2]==k,'relais : la clé part dans l’en-tête prévu')
        pg.click('#m-ai .btn-gold'); MODE.update(m='ok',n=0); LOG.clear(); pg.set_input_files('#ri-f-pdf',T+'deux.pdf'); pg.wait_for_function("(()=>{var e=document.getElementById('ri-lot');return e&&e.style.display==='block'})()",timeout=30000); X=[x for x in LOG if x[0]=='POST']; ok(url in X[0][1] and X[0][3]['model']==model and len(X)==(2 if name=='NVIDIA' else 1) and len(pg.evaluate(Q))==2,'lecture par '+name); drop()
    pg.evaluate("goPage('rec-import');RIMP.aiOpen();RIMP.aiEdit()"); key('nvapi-BADaaaaaaaaaaaaaaaaaaaaaaaaa'); ok('NVIDIA refuse cette clé' in pg.inner_text('#m-ai .ai-err'),'clé NVIDIA refusée'); pg.screenshot(path=OUT+'ia_nvidia.png'); key('nvapi-aaaaaaaaaaaaaaaaaaaaaaaaaaaa'); pg.click('#m-ai .btn-gold')
    MODE.update(m='down',n=0); LOG.clear(); t0=time.time(); pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-img',T+'photo.jpg'); pg.wait_for_function("document.getElementById('ri-loading').style.display==='none'",timeout=60000); pg.wait_for_timeout(900); ok(len([x for x in LOG if x[0]=='POST'])==1 and 'panne de leur côté' in pg.evaluate(Q)[0]['w'] and 'À vérifier' in pg.inner_text('#ri-ai',timeout=2000) if pg.evaluate("goPage('rec-import')||1") else False,'panne NVIDIA : une seule demande, repli immédiat %.0f s'%(time.time()-t0)); pg.evaluate("RIMP.abandon()"); pg.evaluate("goPage('rec-import');RIMP.aiOpen()"); pg.click('#ai-test'); pg.wait_for_timeout(700); ok('panne de leur côté' in pg.inner_text('#m-ai'),'le test de clé le dit aussi'); pg.screenshot(path=OUT+'ia_panne.png'); MODE['m']='ok'; pg.click('#ai-test'); pg.wait_for_timeout(700); ok('Active · NVIDIA' in pg.inner_text('#m-ai'),'réactivée quand ça remarche'); pg.click('#m-ai .btn-gold')
    MODE.update(m='heavy',n=0,max=30000); LOG.clear(); import random; im=Image.effect_noise((1500,2000),60).convert('RGB'); im.save(T+'lourd.jpg'); MODE['max']=10**9; pg.set_input_files('#ri-f-img',T+'lourd.jpg'); pg.wait_for_timeout(3500); a=[x[4] for x in LOG if x[0]=='POST']; drop(); MODE['max']=a[0]-1; LOG.clear(); pg.evaluate("goPage('rec-import')"); pg.set_input_files('#ri-f-img',T+'lourd.jpg'); pg.wait_for_timeout(4500); c=[x[4] for x in LOG if x[0]=='POST']; ok(len(c)==3 and c[-1]<c[0] and pg.evaluate(Q)[0]['n']=='Brioche 1','photo trop lourde : réduite et relue '+str(c)); drop(); MODE['m']='ok'
    ok(pg.evaluate("JSON.stringify(collectData()).search(/sk-ant|nvapi/)")==-1,'la clé n’est pas dans les sauvegardes'); pg.evaluate("RIMP.aiDel()"); ok(not pg.evaluate("localStorage.getItem('v4_aikey')"),'clé retirée'); ok(not errs,'aucune erreur '+str(errs[:3]))
    m=newpage(b,True); m.goto(APP); m.wait_for_timeout(1200); gate_server(m); signup(m,'Mob','ia2@test.fr'); db("update profiles set status='active'"); m.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); m.wait_for_timeout(2500); m.evaluate("goPage('rec-import')"); m.wait_for_timeout(300); m.locator('#ri-ai').scroll_into_view_if_needed(); m.screenshot(path=OUT+'ia_m0.png'); m.click('#ri-ai .btn'); m.wait_for_timeout(400); m.screenshot(path=OUT+'ia_m.png'); ok(m.evaluate("document.documentElement.scrollWidth")<=391,'390 px'); b.close()
print('%d/%d PASS'%(res['p'],res['p']+res['f']) if 'p' in res else res)
