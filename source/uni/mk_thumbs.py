# Vignettes des styles de livre : vraie couverture + vraie fiche de chaque style → bookthumbs.js
# À relancer après un changement dans bookdesigns.js ou BK_STYLES, puis recompiler.
import base64,io,json,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
APP=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/economat-pro/index.html'
MK="""()=>{ LS.setItem('v4_bk_ok','1'); var c=document.createElement('canvas');c.width=600;c.height=450;var x=c.getContext('2d');x.fillStyle='#d8cbb8';x.fillRect(0,0,600,450);for(var i=0;i<3;i++){x.save();x.translate(160+i*140,225);x.rotate(.3);x.fillStyle='#b8702c';x.beginPath();x.ellipse(0,0,54,160,0,0,7);x.fill();x.strokeStyle='#f3d8ab';x.lineWidth=10;for(var k=-2;k<3;k++){x.beginPath();x.moveTo(-26,k*54+20);x.lineTo(26,k*54-20);x.stroke()}x.restore()}
 var I=[['a','Farine T65',1.1,1000],['b','Eau',.01,670],['c','Levain liquide',.6,150],['d','Sel',.9,18]];I.forEach(i=>ingredients.push({id:'x'+i[0],name:i[1],price:i[2],unit:'kg'}));
 recipes.push({id:'zv1',name:'Pain au levain',cat:'Pain',image:c.toDataURL('image/jpeg',.85),items:I.map(i=>({type:'ingredient',refId:'x'+i[0],qty:i[3],unit:'g'})),notes:'Autolyse : 30 minutes.\\nPétrissage : 10 min en 1re vitesse.\\nPointage : 30 min puis 12 h à 4 °C.\\nFaçonnage : en baguette.\\nApprêt : 1 heure.\\nCuisson : 20 min à 260 °C.'});persist();
 var b=bkNew('Mon livre',false);b.sub='Recettes';b.items=[{id:'zv1',m:1}];b.show={toc:false,th:true};bkSave(b);bkOpen(b.id);BKS.off=true}"""
R="""async k=>{var b=bkGet();if(k)b.style=k;bkSave(b);var r=await bkBuildBytes();await poLibs();var d=await pdfjsLib.getDocument({data:r.bytes}).promise,o=[];for(var i=1;i<3;i++){var g=await d.getPage(i),v=g.getViewport({scale:1}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;o.push(c.toDataURL('image/png'))}return o}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto('file://'+APP); pg.wait_for_timeout(1500); pg.evaluate(MK)
    for k in pg.evaluate("BK_STYLES.map(s=>s.k).filter(Boolean)"):
        W=Image.new('RGB',(340,240),(214,212,206))
        for i,u in enumerate(pg.evaluate(R,k)):
            m=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); m=m.resize((166,235),Image.LANCZOS) if i==0 else m.crop((0,0,595,842)).resize((166,235),Image.LANCZOS); W.paste(m,(2+i*170,3))
        f=io.BytesIO(); W.save(f,'WEBP',quality=62,method=6); out[k]=base64.b64encode(f.getvalue()).decode()
    b.close()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bookthumbs.js'),'w').write('// Vignettes des styles de livre, faites par mk_thumbs.py\nvar BK_THUMBS='+json.dumps(out)+';\n')
print(len(out),'vignettes',sum(map(len,out.values())),'octets')
