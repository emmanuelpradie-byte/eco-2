# « Vu par » et « Qui est en ligne » : pour tous les comptes actifs
import sys, os, json
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
RPC="([f,a])=>clRpc(f,a).then(r=>r,e=>'ERR '+e.message)"
with sync_playwright() as p:
    b=p.chromium.launch(); P={}
    for n,mob in (('Emma',False),('Ben',True),('Chloe',False)):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); m='%s@v.fr'%n.lower(); signup(pg,n,m)
        db("update profiles set status='active' where id=(select id from auth.users where email='%s')"%m); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2000)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        wait_sync(pg,15000); P[n]=pg
    E,B,C=P['Emma'],P['Ben'],P['Chloe']; U={n:pg.evaluate("clUid()") for n,pg in P.items()}
    for pg in P.values(): pg.evaluate("goPage('home')")
    g=E.evaluate(RPC,['chat_group_create',{'p_name':'Équipe','p_members':[U['Ben'],U['Chloe']]}])['channel']
    m1=E.evaluate(RPC,['chat_send',{'p_channel':g,'p_body':'Commande à passer avant midi'}])['id']
    who=lambda: {x['name']:x['read'] for x in E.evaluate(RPC,['chat_readers',{'p_id':m1}])}
    ok(who()=={'Ben':False,'Chloe':False},'envoyé : personne n’a lu, l’auteur n’est pas compté')
    B.evaluate("goPage('chat')"); B.wait_for_timeout(5500); ok(who()['Ben']==False,'téléphone : ouvrir la liste des discussions ne compte pas comme lu')
    n0=B.evaluate("chUnread()"); ok(n0>=1,'la pastille « non lu » reste sur la liste')
    B.evaluate("g=>chOpen(g)",g); B.wait_for_timeout(1500); ok(who()=={'Ben':True,'Chloe':False},'Ben ouvre la discussion : lu')
    m2=C.evaluate(RPC,['chat_send',{'p_channel':g,'p_body':'C’est fait'}])['id']; ok(who()['Chloe'],'répondre compte comme avoir lu')
    m3=E.evaluate(RPC,['chat_send',{'p_channel':g,'p_body':'Merci à tous'}])['id']
    E.evaluate("goPage('chat')"); E.wait_for_timeout(1500); E.evaluate("g=>chOpen(g)",g); E.wait_for_timeout(1500)
    E.evaluate("goPage('chat')"); E.wait_for_timeout(1200); E.evaluate("g=>chOpen(g)",g); E.wait_for_timeout(5500)
    E.click('#chm-%d'%m3); E.wait_for_timeout(200); E.click('.ch-act button:has-text("Vu par")'); E.wait_for_timeout(700)
    t=E.inner_text('#vu-body'); ok('Lu · 1\n' in t and 'Pas encore lu · 1' in t and t.index('Ben')<t.index('Pas encore')<t.index('Chloe'),'fenêtre « Vu par » : '+t.replace('\n',' | ')[:120]); E.screenshot(path=OUT+'vu_par.png'); E.evaluate("vuClose()")
    # en ligne
    for pg in P.values(): pg.evaluate("VU.ping=0")
    E.wait_for_timeout(5600); db("update presence set last_at=now()-interval '3 hours' where user_id='%s'"%U['Chloe']); E.evaluate("vuLoad()"); E.wait_for_timeout(600)
    ok('En ligne · 2' in E.inner_text('#vu-btn'),'bouton : '+E.inner_text('#vu-btn')); E.click('#vu-btn'); E.wait_for_timeout(600)
    t=E.inner_text('#vu-body'); ok('En ligne · 2' in t and 'Hors ligne · 1' in t and 'vu il y a 3 h' in t and 'Emma (toi)' in t,'fenêtre « Qui est en ligne » : '+t.replace('\n',' | ')[:140]); E.screenshot(path=OUT+'vu_ligne.png')
    E.evaluate("goPage('admin')"); E.wait_for_timeout(1500); ok('En ligne · 2' in E.inner_text('#vu-adm') and not E.is_visible('#m-vu'),'administration : carte « En ligne »'); E.evaluate("ADM.open.accts=true;renderAdmin()"); ok('vu il y a 3 h' in E.inner_text('#adm-wrap'),'administration : dernière visite par compte')
    # un simple membre a les mêmes options, pas la page Administration
    B.evaluate("goPage('chat')"); B.wait_for_timeout(1500); ok(B.is_visible('#vu-btn') and not B.evaluate("clIsAdmin()"),'Ben (membre) : ligne « En ligne »'); B.click('#vu-btn'); B.wait_for_timeout(600); ok('Emma' in B.inner_text('#vu-body') and 'vu il y a 3 h' in B.inner_text('#vu-body'),'Ben : liste des personnes en ligne'); B.screenshot(path=OUT+'vu_390d.png'); B.evaluate("vuClose()")
    B.evaluate("g=>chOpen(g)",g); B.wait_for_timeout(900); B.click('#chm-%d'%m1); B.wait_for_timeout(200); ok('Supprimer' not in B.inner_text('#chat-wrap'),'Ben : pas de Supprimer sur le message d’Emma'); B.click('.ch-act button:has-text("Vu par")'); B.wait_for_timeout(700); ok('Lu · 2' in B.inner_text('#vu-body'),'Ben : « Vu par » sur le message d’Emma'); B.evaluate("vuClose()")
    ok(B.locator('#vu-adm').count()==0,'Ben : rien de la page Administration')
    db("update profiles set status='blocked' where id='%s'"%U['Chloe']); ok('ERR' in str(C.evaluate(RPC,['admin_online',{}])) and 'ERR' in str(C.evaluate(RPC,['chat_readers',{'p_id':m1}])),'serveur : compte bloqué refusé'); db("update profiles set status='active' where id='%s'"%U['Chloe'])
    r=B.evaluate("clAuthed(()=>clFetch('/rest/v1/chat_reads?select=*')).then(r=>JSON.stringify(r),e=>'ERR')"); ok(r in('ERR','[]'),'serveur : tables illisibles directement '+r)
    dm=B.evaluate(RPC,['chat_send',{'p_channel':B.evaluate("u=>chDm(u)",U['Chloe']),'p_body':'privé'}])['id']; ok('inaccessible' in str(E.evaluate(RPC,['chat_readers',{'p_id':dm}])),'admin : pas d’accès aux conversations privées des autres')
    B.evaluate(RPC,['chat_read',{'p_channel':g,'p_id':999999}]); m4=E.evaluate(RPC,['chat_send',{'p_channel':g,'p_body':'suite'}])['id']; ok(not {x['name']:x['read'] for x in E.evaluate(RPC,['chat_readers',{'p_id':m4}])}['Chloe'],'pas de lecture déclarée d’avance')
    # admin sur téléphone
    db("update profiles set is_admin=true where id='%s'"%U['Ben']); B.evaluate("clAuthed(clMe).then(()=>goPage('chat'))"); B.wait_for_timeout(2500); ok(B.evaluate("(()=>{var h=document.querySelector('.ch-lh');return h.scrollWidth<=h.clientWidth&&document.getElementById('vu-btn').getBoundingClientRect().right<innerWidth&&document.documentElement.scrollWidth<=innerWidth})()") and B.is_visible('#vu-btn'),'390 px : en-tête sans débordement'); B.screenshot(path=OUT+'vu_390.png')
    B.evaluate("g=>chOpen(g)",g); B.wait_for_timeout(900); B.click('#chm-%d'%m1); B.wait_for_timeout(200); B.screenshot(path=OUT+'vu_390b.png'); B.click('.ch-act button:has-text("Vu par")'); B.wait_for_timeout(700); B.screenshot(path=OUT+'vu_390c.png')
    for n,pg in P.items(): ok(not pg.errs,n+' : pas d’erreur JS '+str(pg.errs[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
