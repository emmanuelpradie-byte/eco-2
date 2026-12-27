# salon général d'information : lecture pour tous, écriture admins, annonces de l'appli
import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
G="select body from chat_messages where channel='general' order by id"
with sync_playwright() as p:
    b=p.chromium.launch(); P={}
    for n,mob in (('Emma',False),('Ben',True)):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); m='%s@g.fr'%n.lower(); signup(pg,n,m)
        db("update profiles set status='active' where id=(select id from auth.users where email='%s')"%m); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2000)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        wait_sync(pg,15000); P[n]=pg
    E,B=P['Emma'],P['Ben']; ok(E.evaluate("clIsAdmin()") and not B.evaluate("clIsAdmin()"),'Emma admin, Ben non')
    def share(i,n,f,extra=''): db("insert into shared_recipes(id,owner,owner_name,data,base,deleted) select '%s',id,'x','%s'::jsonb,false,false from auth.users where email='emma@g.fr'"%(i,json.dumps({'name':n,'folder':f}).replace("'","''"))); E.evaluate("i=>clRpc('admin_share_base',{p_id:i,p_on:true})",i)
    share('s0','Avant','Stage'); ok(db(G).strip()=='','sans le réglage : aucune annonce')
    db("insert into settings(key,value) values('chat_general','{\"write\":\"admins\",\"news\":\"2026-12-22d\"}')")
    r=B.evaluate("clRpc('chat_news',{p_id:'2027-01-01',p_date:'x',p_items:[['a','Faux','x']]})"); ok(r is False and db(G).strip()=='','un non-admin ne peut pas publier d’annonce')
    for pg in (E,B): pg.evaluate("window.NEWS_POST=true; clAuthed(clMe).then(()=>{CHAT.loaded=false;goPage('chat')})"); pg.wait_for_timeout(1800); pg.evaluate("chOpen('general')"); pg.wait_for_timeout(900)
    ok(db(G).count("Mise à jour")==E.evaluate("Math.min(5,NEWS.filter(n=>n.id>\"2026-12-22d\").length)") and E.evaluate('NEWS[0].items[0][1]') in db(G),'mise à jour annoncée une seule fois'); E.evaluate("clRpc('chat_news',{p_id:NEWS[0].id,p_date:'x',p_items:NEWS[0].items})"); ok(db(G).count("Mise à jour")==E.evaluate("Math.min(5,NEWS.filter(n=>n.id>\"2026-12-22d\").length)"),'pas de doublon')
    ok('Mise à jour de l’appli' in B.text_content('#ch-msgs') and 'Économat Pro' in B.text_content('#ch-msgs'),'Ben lit l’annonce')
    ok(not B.is_visible('#ch-in') and 'Seuls les admins' in B.text_content('#chat-wrap'),'Ben : pas de zone de message'); ok(E.is_visible('#ch-in'),'Emma : peut écrire')
    r=B.evaluate("clRpc('chat_send',{p_channel:'general',p_body:'hop'}).then(()=>'ok',e=>e.message)"); ok('Seuls les admins' in r,'serveur : Ben refusé, même en forçant'); r=B.evaluate("clRpc('chat_send',{p_channel:'general',p_body:'hop',p_attach:{t:'app',k:'news'}}).then(()=>'ok',e=>e.message)"); ok(r!='ok','serveur : fausse annonce refusée')
    r=B.evaluate("clRpc('chat_file_put',{p_channel:'general',p_id:'abcdefgh1',p_name:'a.pdf',p_mime:'application/pdf',p_size:10,p_data:'data:x'}).then(()=>'ok',e=>e.message)"); ok('Seuls les admins' in r,'serveur : fichier de Ben refusé')
    E.fill('#ch-in','Info admin'); E.evaluate("chSend()"); E.wait_for_timeout(900); B.evaluate("chFetch(false)"); B.wait_for_timeout(900); ok('Info admin' in B.text_content('#ch-msgs'),'Ben lit le message d’Emma')
    B.click('.ch-m >> nth=1'); B.wait_for_timeout(150); ok('Répondre' not in B.text_content('#ch-msgs'),'Ben : pas de « Répondre »')
    for i,n in enumerate(['Brioche','Babka','Focaccia']): share('s%d'%(i+1),n,'Stage Tours'); E.wait_for_timeout(300); B.evaluate("chFetch(false)"); B.wait_for_timeout(600)
    ok(db(G).count('Nouveau dans Partage')==1 and 'Brioche, Babka, Focaccia' in db(G),'3 ajouts à la suite : une seule annonce'); ok(B.locator('.ch-app:has-text("ajouts dans Partage")').count()==1 and '3 ajouts' in B.text_content('#ch-msgs'),'Ben voit une seule carte, complète')
    share('s9','Pain secret','Coffre'); n0=db(G).count('Pain secret'); db("delete from chat_messages where body like '%%Pain secret%%'")
    db("insert into share_locks(owner,folder,pw_hash) select id,'Coffre','x' from auth.users where email='emma@g.fr'"); share('s10','Pain caché','Coffre'); ok(n0==1 and 'Pain caché' not in db(G),'dossier protégé : jamais annoncé')
    db("insert into shared_recipes(id,owner,owner_name,data,base,deleted) select 'b1',id,'Ben','{\"name\":\"De Ben\"}',false,false from auth.users where email='ben@g.fr'"); ok('De Ben' not in db(G),'partage d’un membre : pas annoncé')
    db("update shared_recipes set data=data||'{\"notes\":\"x\"}' where id='s1'"); ok(db(G).count('Brioche')==1,'recette modifiée : pas annoncée comme un ajout')
    ok(db("select count(*) from shared_recipes where base")=='6' or int(db("select count(*) from shared_recipes where base"))==6,'tous les partages enregistrés')
    E.evaluate("chFetch(false)"); E.wait_for_timeout(700); E.screenshot(path=OUT+'gen_bureau.png'); B.wait_for_timeout(200); B.screenshot(path=OUT+'gen_390.png')
    B.click('.ch-app .btn'); B.wait_for_timeout(300); ok(B.evaluate("CUR")=='partage','bouton « Voir dans Partage »')
    for n,pg in P.items(): ok(not pg.errs,n+' : pas d’erreur JS '+str(pg.errs[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
