# le salon général devient un groupe : membres, historique, personnes hors du groupe
import sys, os
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); P={}
    for n,mob in (('Emma',False),('Ben',True),('Charlie',False),('Noah',True)):
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); m='%s@g.fr'%n.lower(); signup(pg,n,m)
        db("update profiles set status='active' where id=(select id from auth.users where email='%s')"%m); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2000)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        wait_sync(pg,15000); P[n]=pg
    for n in ('Emma','Ben'):
        P[n].evaluate("goPage('chat')"); P[n].wait_for_timeout(700); P[n].evaluate("chOpen('general')"); P[n].wait_for_timeout(500); P[n].fill('#ch-in','Bonjour de '+n); P[n].evaluate("chSend()"); P[n].wait_for_timeout(900)
    ok('Salon général' in P['Ben'].text_content('#ch-list'),'avant : salon général visible'); P['Emma'].evaluate("chFetch(false)"); P['Emma'].wait_for_timeout(700)
    db(open('/home/claude/t/conv.sql').read().replace('@@ADMIN','emma@g.fr').replace('@@OUT',"'charlie@g.fr','noah@g.fr'"))
    for n,pg in P.items():
        pg.evaluate("goPage('home'); clAuthed(clMe).then(()=>{CHAT.ch='general';CHAT.open=false;goPage('chat')})"); pg.wait_for_timeout(1800)
        l=pg.text_content('#ch-list'); inn=n in('Emma','Ben')
        ok('Salon général' not in l,n+' : plus de salon général'); ok(('CBRFAD' in l)==inn,n+(' : groupe CBRFAD' if inn else ' : ne voit pas CBRFAD'))
        if inn:
            pg.evaluate("chOpen('general')"); pg.wait_for_timeout(800); t=pg.text_content('#ch-msgs'); ok('Bonjour de Emma' in t and 'Bonjour de Ben' in t,n+' : anciens messages gardés'); ok('CBRFAD' in pg.text_content('.ch-rh'),n+' : titre du groupe')
            pg.fill('#ch-in','Suite de '+n); pg.evaluate("chSend()"); pg.wait_for_timeout(900); ok('Suite de '+n in pg.text_content('#ch-msgs'),n+' : écrit dans le groupe')
        else:
            ok(n=='Noah' or 'Choisis une discussion' in pg.text_content('.ch-r'),n+' : pas d’erreur, invite à choisir'); r=pg.evaluate("clRpc('chat_list',{p_channel:'general',p_after:0,p_limit:9}).then(()=>'lu',e=>'refus')"); ok(r=='refus',n+' : salon général fermé côté serveur')
            g=db("select 'grp:'||id from chat_groups").strip(); r=pg.evaluate("g=>clRpc('chat_list',{p_channel:g,p_after:0,p_limit:9}).then(()=>'lu',e=>'refus')",g); ok(r=='refus',n+' : groupe illisible, même en forçant')
            pg.evaluate("chOpen(chDm(CHAT.users[0].id))"); pg.wait_for_timeout(600); ok(pg.is_visible('#ch-in'),n+' : messages privés toujours possibles')
        pg.evaluate("pushSheetHTML&&(PUSH.st='on')"); ok('Salon général' not in pg.evaluate("pushSheetHTML()"),n+' : réglage du salon retiré'); ok(not pg.errs,n+' : pas d’erreur JS '+str(pg.errs[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
