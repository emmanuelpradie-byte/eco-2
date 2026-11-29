import sys
from playwright.sync_api import sync_playwright
NOGATE="document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html.gated #shell{visibility:visible!important}html.gated #gate{display:none!important}';document.head.appendChild(s);});"
R=[0,0]
def ok(c,m):
    R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(NOGATE); pg.goto('file:///mnt/user-data/outputs/economat-pro/index.html'); pg.wait_for_timeout(1200)
    res=pg.evaluate("""()=>{
      var out={};
      ingredients.push({id:'gF',name:'Farine T',unit:'kg',price:1});
      recipes.push({id:'sub1',name:'Macaronade – Test',items:[{type:'ingredient',refId:'gF',qty:0.2,unit:'kg'}]});
      recipes.push({id:'main1',name:'Brioche Test',shared:true,items:[{type:'ingredient',refId:'gF',qty:1,unit:'kg'},{type:'recipe',refId:'sub1',qty:1,unit:'x'}]});
      var r=recipes.find(x=>x.id==='main1');
      var s1=shareSnapshot(r); out.normal=s1.items[1].sub.name;
      // publié
      CLOUD.shared=CLOUD.shared||{}; CLOUD.shared[clSharedId('main1')]={id:clSharedId('main1'),data:JSON.parse(JSON.stringify(s1)),deleted:false};
      // la sous-recette disparaît localement
      recipes.splice(recipes.findIndex(x=>x.id==='sub1'),1);
      var s2=shareSnapshot(r); out.kept=s2.items[1].sub.name; out.keptItems=s2.items[1].sub.items.length;
      out.noQ=JSON.stringify(s2).indexOf('"name":"?"')<0;
      // rien de publié : erreur, pas de « ? »
      delete CLOUD.shared[clSharedId('main1')];
      try{ shareSnapshot(r); out.thrown=false; }catch(e){ out.thrown=!!e.missingSub; }
      // envoi par message : pas d'exception
      try{ out.sel=selAtt('rec','main1'); }catch(e){ out.sel='EXC'; }
      return out; }""")
    print(res)
    ok(res['normal']=='Macaronade – Test','instantané normal')
    ok(res['kept']=='Macaronade – Test' and res['keptItems']==1,'sous-recette manquante : reprend la version publiée')
    ok(res['noQ'],'aucun « ? » publié')
    ok(res['thrown'],'rien de publié : instantané interrompu (pas de « ? »)')
    ok(res['sel'] is None,'envoi par message : refusé proprement')
    ok(not errs,'aucune erreur JS '+str(errs))
    b.close()
print('%d PASS %d FAIL'%tuple(R)); sys.exit(1 if R[1] else 0)
