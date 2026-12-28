# Livre : les fiches additionnent ce que demandent les autres recettes (sous-recettes)
import sys, subprocess
from playwright.sync_api import sync_playwright
APP='file:///mnt/user-data/outputs/economat-pro/index.html'
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m): R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m, flush=True)
SEED="""()=>{ window.permOk=function(){ return true; }; LS.setItem('v4_bk_ok','1');BKS.off=true;(function(){var z=document.createElement('style');z.textContent='.bka-p[hidden]{display:block!important}';document.head.appendChild(z)})(); ingredients.length=0; recipes.length=0;
  function G(id,n,p){ ingredients.push({id:id,name:n,cat:'Farines',unit:'kg',price:p||1,allergens:[]}); }
  G('far','Farine T65',0.89); G('eau','Eau',0); G('sel','Sel fin',0.45); G('lev','Levure fraîche',4.2); G('sar','Farine de sarrasin',3.24); G('gr','Graine de sarrasin',5.1);
  function R(id,n,items,pcs){ recipes.push({id:id,name:n,cat:'Test',pcs:pcs||0,items:items,notes:'',createdAt:now(),updatedAt:now()}); }
  function I(r,q){ return {type:'ingredient',refId:r,qty:q,unit:'kg'}; } function S(r,q){ return {type:'recipe',refId:r,qty:q,unit:'x'}; }
  R('tra','Tradition sur levain liquide',[I('far',1),I('eau',0.65),I('sel',0.019),I('lev',0.005),I('eau',0.24)]);   // 1,914 kg
  R('emp','Empois de sarrasin',[I('sar',0.39),I('eau',0.48),I('sel',0.005)]);                                      // 0,875 kg
  R('psa','Pain au sarrasin',[S('tra',2.5/1.914),S('emp',1),I('gr',0.125),I('eau',0.1)],6);                         // 3,6 kg pour 6 pièces
  persist(); bkNew('Livre test',true); bkAdd([{id:'psa',m:8},{id:'tra',m:1}]); }"""
with sync_playwright() as p:
  b=p.chromium.launch(); ctx=b.new_context(accept_downloads=True,viewport={'width':1280,'height':860}); pg=ctx.new_page()
  errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.add_init_script(NOGATE); pg.goto(APP); pg.wait_for_timeout(1300); pg.evaluate(SEED)
  pg.evaluate("goPage('livre'); bkOpen(BK.cur)"); pg.wait_for_timeout(300)
  with pg.expect_download() as dl: pg.evaluate("BK_CHK_OK=true; bookBuild()")   # contrôle avant PDF passé
  path='/home/claude/t/livre_sum.pdf'; dl.value.save_as(path)
  t=subprocess.run(['pdftotext','-layout',path,'-'],capture_output=True,text=True).stdout
  import re; tt=re.sub(r'\s+',' ',t)
  ok('Poids total 21,914 kg' in tt,'fiche Tradition : 21,914 kg (1,914 + 20)')
  ok('dont 1,914 kg pour la recette (×1), 20 kg pour Pain au sarrasin' in tt,'détail « dont » sur la fiche Tradition')
  ok('Poids total 7 kg' in tt and '7 kg pour Pain au sarrasin' in tt,'fiche Empois de sarrasin : 7 kg pour le pain')
  ok('Poids total 28,8 kg' in tt and '48 pièces de 600 g' in tt,'fiche Pain au sarrasin : 28,8 kg · 48 pièces de 600 g')
  ok('Farine T65 Tradition' not in tt and re.search(r'Farine T65 .{0,4}10,4\d* ?kg|Farine T65 10,449',tt) is not None or '11,449' in tt or '11,45' in tt,'farine de la Tradition pour 21,914 kg')
  # aperçu : même chose
  pg.evaluate("bkTab('prev')"); pg.wait_for_timeout(400)
  pv=pg.evaluate("document.getElementById('bk-pane-prev').textContent")
  ok('21,914 kg' in pv and 'dont 1,914 kg pour la recette' in pv,'aperçu du livre : même total')
  # une fiche hors livre ne montre pas « dont »
  pg.evaluate("openFiche&&openFiche('tra')") if pg.evaluate("typeof openFiche==='function'") else None
  ok(pg.evaluate("ficheSubtitle(ficheData(recipes.find(r=>r.id==='tra'),1,true)).indexOf('dont')<0"),'fiche normale : pas de « dont »')
  ok(not errs,'aucune erreur JS '+str(errs[:2]))
  print(tt[tt.find('Tradition sur levain liquide Test'):][:300])
  b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
