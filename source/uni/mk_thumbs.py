# Vignettes des styles de livre : haut d'une vraie fiche de chaque style → bookthumbs.js
# À relancer après un changement dans bookdesigns.js ou BK_STYLES, puis recompiler.
import base64,io,json,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
APP=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/economat-pro/index.html'
MK="""()=>{ LS.setItem('v4_bk_ok','1'); var c=document.createElement('canvas');c.width=600;c.height=450;var x=c.getContext('2d');x.fillStyle='#d8cbb8';x.fillRect(0,0,600,450);for(var i=0;i<3;i++){x.save();x.translate(160+i*140,225);x.rotate(.3);x.fillStyle='#b8702c';x.beginPath();x.ellipse(0,0,54,160,0,0,7);x.fill();x.strokeStyle='#f3d8ab';x.lineWidth=10;for(var k=-2;k<3;k++){x.beginPath();x.moveTo(-26,k*54+20);x.lineTo(26,k*54-20);x.stroke()}x.restore()}
 var I=[['a','Farine T65',1.1,1000],['b','Eau',.01,670],['c','Levain liquide',.6,150],['d','Sel',.9,18]];I.forEach(i=>ingredients.push({id:'x'+i[0],name:i[1],price:i[2],unit:'kg'}));
 recipes.push({id:'zv1',name:'Pain au levain',cat:'Pain',image:c.toDataURL('image/jpeg',.85),items:I.map(i=>({type:'ingredient',refId:'x'+i[0],qty:i[3],unit:'g'})),notes:'Autolyse : 30 minutes.\\nPétrissage : 10 min en 1re vitesse.\\nPointage : 30 min puis 12 h à 4 °C.\\nFaçonnage : en baguette.\\nApprêt : 1 heure.\\nCuisson : 20 min à 260 °C.'});persist();
 var b=bkNew('Mon livre',false);b.sub='Recettes';b.items=[{id:'zv1',m:1}];b.show={toc:false,photo:'n',cost:false};bkSave(b);bkOpen(b.id);BKS.off=true}"""
R="""async k=>{var b=bkGet();if(k)b.style=k;bkSave(b);var r=await bkBuildBytes();await poLibs();var d=await pdfjsLib.getDocument({data:r.bytes}).promise,o=[];for(var i=1;i<3;i++){var g=await d.getPage(i),v=g.getViewport({scale:2}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;o.push(c.toDataURL('image/png'))}return o}"""
out={}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto('file://'+APP); pg.wait_for_timeout(1500); pg.evaluate(MK)
    for k in pg.evaluate("BK_STYLES.map(s=>s.k).filter(Boolean)"):
        vif=pg.evaluate("k=>!!BK_STYLES.find(x=>x.k===k).vif",k)
        if vif: pg.evaluate("u=>{bkR('zv1').image=u;var b=bkGet();b.show.photo='b';bkSave(b)}",'data:image/jpeg;base64,'+base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vignette.jpg'),'rb').read()).decode())
        u=pg.evaluate(R,k)[1]; m=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); w,h=m.size; z=w/595.28
        T,S=pg.evaluate("k=>{var s=BK_STYLES.find(x=>x.k===k);return [s.tbl,s.foot==='bande']}",k); # haut de la recette, assez grand pour être lu
        x0,cw={'ble':(110,485),'coupe':(100,495),'nuit':(34,527),'feuillete':(26,543),'gouter':(34,527),'stage':(34,480),'livret':(34,527),'cahier':(22,551)}.get(k,(110,375)); ch=cw/1.414
        g=m.convert('L'); bg=g.getpixel((int(x0*z)+4,int(64*z))); y0=next(y for y in range(int(56*z),h) if any(abs(g.getpixel((x,y))-bg)>60 for x in range(int(x0*z),int((x0+cw-(66 if S else 4))*z),2)))/z-26
        if vif: x0,cw,y0,ch={'cosmos':(34,527,60),'carnet':(30,535,60),'encres':(30,535,60)}[k]+(0,); ch=cw/1.414
        W=m.crop((int(x0*z),int(y0*z),int((x0+cw)*z),int((y0+ch)*z))).resize((424,300),Image.LANCZOS)
        f=io.BytesIO(); W.save(f,'WEBP',quality=62,method=6); out[k]=base64.b64encode(f.getvalue()).decode()
    b.close()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bookthumbs.js'),'w').write('// Vignettes des styles de livre, faites par mk_thumbs.py\nvar BK_THUMBS='+json.dumps(out)+';\n')
print(len(out),'vignettes',sum(map(len,out.values())),'octets')
