"""Construit l'appli et met à jour les fichiers du site (à la racine du dépôt).
Usage (depuis la racine du dépôt) : python3 source/publier.py"""
import os, shutil, subprocess, tempfile, sys
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
out=tempfile.mkdtemp()+'/'
for d in ['economat-pro/icons','economat-pwa','pwa-pc','pwa-iphone']: os.makedirs(out+d,exist_ok=True)
env=dict(os.environ,ECO_OUT=out)
r=subprocess.run([sys.executable,'build.py'],cwd=os.path.join(here,'uni'),env=env)
if r.returncode: sys.exit('Échec de la construction')
site=out+'economat-pro/'
# appli préconfigurée : on garde l'adresse du serveur déjà présente dans le site
import re
old=os.path.join(root,'index.html'); keep=None
if os.path.exists(old):
    m=re.search(r'window\.ECO_SERVER=\{[^}]*\};',open(old,encoding='utf-8').read())
    if m and '"url":"http' in m.group(0): keep=m.group(0)
if keep:
    h=open(site+'index.html',encoding='utf-8').read()
    h=re.sub(r'window\.ECO_SERVER=\{[^}]*\};',lambda _:keep,h,count=1)
    open(site+'index.html','w',encoding='utf-8').write(h); print('Serveur intégré conservé')
for f in ['index.html','sw.js','manifest.json']: shutil.copy(site+f,os.path.join(root,f))
# page d'installation (Windows, Mac, Android), avec la police de l'appli
h=open(os.path.join(here,'uni','installer.html'),encoding='utf-8').read()
f=dict(re.findall(r"(\w+):'([A-Za-z0-9+/=]{5000,})'",re.search(r'var BON_FONTS=\{(.*?)\};',open(os.path.join(here,'uni','m.js'),encoding='utf-8').read(),re.S).group(1)))
h=h.replace('__FONTS__',''.join("@font-face{font-family:Poppins;font-weight:%d;font-display:swap;src:url(data:font/ttf;base64,%s)}\n"%(w,f[k]) for w,k in((400,'regular'),(700,'bold'))))
h=h.replace('__DL__','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 20h16"/></svg>')
open(os.path.join(root,'installer.html'),'w',encoding='utf-8').write(h)
os.makedirs(os.path.join(root,'icons'),exist_ok=True)
for f in os.listdir(site+'icons'): shutil.copy(site+'icons/'+f,os.path.join(root,'icons',f))
shutil.copytree(site+'photos',os.path.join(root,'photos'),dirs_exist_ok=True)
print('Site mis à jour : index.html, sw.js, manifest.json, icons/')
