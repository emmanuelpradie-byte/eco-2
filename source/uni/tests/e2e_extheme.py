import sys, os, zipfile
exec(open('/tmp/claude-0/-home-claude/68738804-a68f-5f46-9b52-b8b51de84108/scratchpad/cloud/e2e_partage2.py',encoding='utf-8').read().split("PDF=D+")[0])
import docx, openpyxl
T='/home/claude/t/exth/'; os.makedirs(T,exist_ok=True)
def dl(pg,js,name):
    with pg.expect_download(timeout=90000) as d: pg.evaluate(js)
    p=T+name; d.value.save_as(p); return p
with sync_playwright() as p:
    b=p.chromium.launch()
    for mob in (False,True):
        tag='390' if mob else 'bureau'
        pg=newpage(b,mob); pg.goto(APP); pg.wait_for_timeout(1200); gate_server(pg); signup(pg,'Emmanuel','xt%d@test.fr'%mob)
        if mob:
            db("update profiles set status='active' where id=(select id from auth.users where email='xt1@test.fr')"); pg.evaluate("clAuthed(clMe).then(()=>clAfterLogin&&clAfterLogin())"); pg.wait_for_timeout(2500)
        if 'sont-elles' in pg.inner_text('#gate').lower(): pg.click("text=Oui, ce sont les miennes")
        ok(wait_sync(pg,15000),'connecté '+tag)
        pg.evaluate("setThemeAccent('ocean')"); pg.wait_for_timeout(300)
        P=pg.evaluate("exPal()"); ok(P['ink']=='14213D' and P['acc']=='3B5BDB','thème Océan : encre et accent du thème '+str(P))
        pg.evaluate("""(()=>{ LS.setItem('v4_bk_ok','1'); var b=bkNew('Stage',false); b.items=[{id:'r1',m:1}]; b.index={ing:true}; bkSave(b); bkOpen(b.id); BK_CHK_OK=true; })()""")
        ok(pg.locator('#bk-cov .bkc-th.on').count()==1,'couverture : « couleurs du thème » choisi par défaut')
        bid=pg.evaluate("bkGet().id")
        f=dl(pg,"exBook('%s','docx')"%bid,'b_%s.docx'%tag); z=zipfile.ZipFile(f); names=z.namelist(); hd=''.join(z.read(n).decode() for n in names if n.startswith('word/header'))
        ok('FICHE TECHNIQUE' in hd and 'SOMMAIRE' in hd and 'INDEX' in hd,'Word : bandeaux Sommaire / Fiche technique / Index')
        ok(P['beige'] in hd and P['ink'] in hd,'Word : bandeau aux couleurs du thème')
        dx=z.read('word/document.xml').decode(); ok('w:fill="'+P['ink']+'"' in dx and 'w:fill="'+P['alt']+'"' in dx,'Word : en-tête de tableau encre, une ligne sur deux teintée')
        d=docx.Document(f); ok(len(d.sections)>=4,'Word : une section par page (%d)'%len(d.sections))
        f=dl(pg,"exBook('%s','xlsx')"%bid,'b_%s.xlsx'%tag); wb=openpyxl.load_workbook(f); ws=wb[wb.sheetnames[1]]
        ok(any('FICHE TECHNIQUE'==c.value for r in ws.iter_rows() for c in r) and ws.merged_cells.ranges,'Excel : bandeau vertical « FICHE TECHNIQUE »')
        fills=set(c.fill.fgColor.rgb for r in ws.iter_rows() for c in r if c.fill and c.fill.fill_type=='solid'); ok('FF'+P['ink'] in fills and 'FF'+P['beige'] in fills and 'FF'+P['alt'] in fills,'Excel : couleurs du thème (encre, beige, une ligne sur deux)')
        ok(not ws.sheet_view.showGridLines,'Excel : sans quadrillage, comme le PDF')
        f=dl(pg,"exBon(orders[0]||{id:'x',name:'Test',items:[]},'docx')",'bon_%s.docx'%tag) if pg.evaluate("orders.length")>0 else None
        if f: ok('ÉCONOMAT' in ''.join(zipfile.ZipFile(f).read(n).decode() for n in zipfile.ZipFile(f).namelist() if 'header' in n and n.endswith('.xml')),'bon Word : bandeau « ÉCONOMAT »')
        ok(not pg.errs,'pas d’erreur JS '+str(pg.errs[:2]))
        pg.ctx.close()
    b.close()
print('%d PASS %d FAIL'%(res.count(True),res.count(False)))
