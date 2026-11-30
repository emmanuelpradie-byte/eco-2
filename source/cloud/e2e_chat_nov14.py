# À lancer avec une base SANS supabase-update-v14.sql (retirer v14 de reset.sh) : vérifie que la messagerie reste normale
import sys
src=open('/home/claude/eco-2/source/cloud/e2e_chat_grp.py').read().split("with sync_playwright() as p:")[0]
exec(src)
with sync_playwright() as p:
    b=p.chromium.launch()
    A=make(b,'Emmanuel','emmanuel@test.fr'); B=make(b,'Ben','ben@test.fr',True)
    chat(A); dm=A.evaluate("u=>chDm(u)",uid_of('ben@test.fr')); thread(A,dm)
    ok(not A.is_visible('.ch-newg'),'sans v14 : bouton Groupe masqué')
    A.evaluate("chPickToggle()"); A.wait_for_timeout(100)
    ok(A.locator('.ch-menu .v14').count()==2 and not A.is_visible('.ch-menu .v14') and A.is_visible('.ch-menu button:has-text("Recette")'),'sans v14 : Fichiers/Document masqués, Recette visible')
    A.evaluate("chPickToggle()"); A.fill('#ch-in','Bonjour Ben'); A.evaluate("chSend()"); A.wait_for_timeout(1500)
    ok(db("select count(*) from chat_messages")=='1','sans v14 : messages normaux OK')
    ok(not A.errs,'pas d’erreur JS '+str(A.errs[:2]))
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
