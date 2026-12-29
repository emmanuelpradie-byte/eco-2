// ══ LIVRE : LES PHOTOS DES RECETTES ════════════════════════════════════
// Le livre prend vie avec les photos des recettes qu'il contient : couverture,
// pages de catégorie, sommaire, photo en face de la fiche ou en haut de page.
// Une recette sans photo garde sa fiche en texte seul, sans vide.
var BKD_IM={}, BKD_SZ={};
var BKD_PHO={edition:'p',ble:'p',nuit:'p',gouter:'p',feuillete:'b',stage:'b',livret:'b',gerbe:'b',cahier:'s'};
(function(){ BKD_L.forEach(function(s){ s.photo=BKD_PHO[s.k]; }); })();
function bkdHasPh(r){ return !!r&&/^data:image\//.test(r.image||''); }
// photo redressée (téléphone) et ramenée à une taille raisonnable, une seule fois
function bkdLoad(src){
  if(BKD_IM[src]) return Promise.resolve();
  return new Promise(function(ok){ var im=new Image(); im.onerror=function(){ ok(); }; im.onload=function(){ try{
    var w=im.naturalWidth, h=im.naturalHeight, s=Math.min(1,1700/Math.max(w,h)), c=document.createElement('canvas'), x=c.getContext('2d'); c.width=w=Math.max(1,Math.round(w*s)); c.height=h=Math.max(1,Math.round(h*s)); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.imageSmoothingQuality='high'; x.drawImage(im,0,0,w,h);
    var o=c.toDataURL('image/jpeg',.86); BKD_IM[src]={s:o}; BKD_SZ[o]={w:w,h:h}; c.width=c.height=0; }catch(e){} ok(); }; im.src=src; });
}
function bkdGris(src){ var e=BKD_IM[src]; if(!e||e.g) return Promise.resolve(); return new Promise(function(ok){ var im=new Image(); im.onerror=function(){ ok(); }; im.onload=function(){ try{ var c=document.createElement('canvas'), x=c.getContext('2d'); c.width=im.naturalWidth; c.height=im.naturalHeight; x.drawImage(im,0,0); var d=x.getImageData(0,0,c.width,c.height), a=d.data; for(var i=0;i<a.length;i+=4) a[i]=a[i+1]=a[i+2]=a[i]*.299+a[i+1]*.587+a[i+2]*.114; x.putImageData(d,0,0); e.g=c.toDataURL('image/jpeg',.86); BKD_SZ[e.g]={w:c.width,h:c.height}; }catch(z){} ok(); }; im.src=e.s; }); }
function bkdIm(src){ var e=BKD_IM[src]; return e?(BK_ST&&BK_ST.print==='n'&&e.g||e.s):''; }
(function(){
  var _x=bkExtImages; bkExtImages=function(b){ var a=arguments, t=this; if(!bksDef(b).tbl) return _x.apply(t,a); var L=[]; try{ bkWith(b,function(){ bkExpand(b,bkSorted(b)).forEach(function(x){ var r=bkR(x.id); if(bkdHasPh(r)) L.push(r.image); }); }); }catch(e){} if(b.covOnly){ var ca=(b.cover||{}).auto, cr=ca&&bkR(ca); L=bkdBook(b).slice(0,8).map(function(r){ return r.image; }); if(bkdHasPh(cr)&&L.indexOf(cr.image)<0) L.push(cr.image); }
    var ch=Promise.resolve(); L.forEach(function(s){ ch=ch.then(function(){ return bkdLoad(s); }).then(function(){ return b.print==='n'?bkdGris(s):0; }); }); return ch.then(function(){ return _x.apply(t,a); }); };
  var _b=bkFiche; bkFiche=function(b,r,it,pdf){ var f=_b.apply(this,arguments); if(f.photo!=='n'&&bkdHasPh(r)&&bkdIm(r.image)) f.image=bkdIm(r.image); if(bksDef(b).tbl) f.process.forEach(function(p){ var t=String(p.text||''), n=bkdNet(t); if(n!==t){ p.text=n; if(p.html) p.html=p.html.replace(/<(p|div|li)[^>]*>\s*(Importée depuis [^<]*|Procédé\s*:?\s*)<\/\1>/g,'').replace(/(^|<br\s*\/?>)\s*(Importée depuis [^<]*|Procédé\s*:?\s*)(?=<br|$)/g,'$1'); } }); return f; };
  var _p=bksPhoto; bksPhoto=function(b){ var p=_p(b); return p==='p'&&!bksDef(b).tbl?'b':p; };
  var _k=soinKey; soinKey=function(b){ return _k(b)+'|'+((b.cover||{}).auto||'')+'|'+bkdBook(b).map(function(r){ return r.id+(r.image||'').length; }).join(); };
})();
// lignes laissées par l'import, sans intérêt dans un livre
function bkdNet(t){ return t.split('\n').filter(function(l){ return !/^\s*(Importée depuis .*|Procédé\s*:?\s*)$/.test(l); }).join('\n').replace(/^\s+/,''); }
// recettes du livre qui ont une photo ; ids : seulement celles-là
function bkdBook(b){ return ((b&&b.items)||[]).map(function(x){ return bkR(x.id); }).filter(bkdHasPh); }
function bkdPh(L){ return L.filter(bkdHasPh).map(function(r){ return {id:r.id,n:r.name,s:bkdIm(r.image)}; }).filter(function(x){ return x.s; }); }
function bkdCovPh(b){ var a=(b&&b.cover&&b.cover.auto)||''; if(a==='non') return []; var L=bkdPh(bkdBook(b)), i=L.findIndex(function(x){ return x.id===a; }); return i>0?L.slice(i).concat(L.slice(0,i)):L; }
function bkdGrid(doc,L,x,y,w,h,g){   // 1 à 4 photos dans un cadre
  var n=L.length>=4?4:L.length>=2?2:1; if(n===1) return bksImg(doc,L[0].s,x,y,w,h); if(n===2){ var v=h>w*1.05, a=v?w:(w-g)/2, c=v?(h-g)/2:h; bksImg(doc,L[0].s,x,y,a,c); bksImg(doc,L[1].s,v?x:x+a+g,v?y+c+g:y,a,c); return; }
  var W=(w-g)/2, H=(h-g)/2; L.slice(0,4).forEach(function(p,i){ bksImg(doc,p.s,x+(i%2)*(W+g),y+(i>1?H+g:0),W,H); });
}
var BKD_VL={};
function bkdVeil(doc,c,y0,mx){ var k=c.join()+mx, PH=841.89; if(!BKD_VL[k]){ var v=document.createElement('canvas'), x=v.getContext('2d'), d, i, j; v.width=8; v.height=360; d=x.createImageData(8,360); for(i=0;i<360;i++) for(j=0;j<8;j++){ var o=(i*8+j)*4; d.data[o]=c[0]; d.data[o+1]=c[1]; d.data[o+2]=c[2]; d.data[o+3]=Math.round(255*mx*Math.pow(i/359,1.1)); } x.putImageData(d,0,0); BKD_VL[k]=v.toDataURL('image/png'); } doc.addImage(BKD_VL[k],'PNG',0,y0,595.28,PH-y0+1,undefined,'FAST'); }

// ── couvertures avec photo ──
(function(){
  var _c=bksCover; bksCover=function(doc,F,b,foot){
    var S=BK_ST, CV=bkCov(b); if(!S||!S.tbl||CV.img&&CV.full) return _c.apply(this,arguments);
    var A=CV.img?[{s:CV.img}]:bkdCovPh(b); if(!A.length) return _c.apply(this,arguments); try{ if(!doc.getImageProperties(A[0].s)) throw 0; }catch(e){ return _c.apply(this,arguments); }
    bksPaper(doc); var M=S.m||S.k, P=S.pal, I=bksCoverInfo(b), T=S.up?S.title.toUpperCase():S.title, sub=(b.sub||'').trim(), PW=595.28, PH=841.89, X=PW/2, usr=bkHex(CV.color), ft=I.foot.replace(/\s+·\s+/g,', '), W3=[255,255,255];
    function fill(c){ doc.setFillColor.apply(doc,c); } function col(c){ doc.setTextColor.apply(doc,c); } function rule(x,y,x2,w,c){ doc.setDrawColor.apply(doc,c); doc.setLineWidth(w); doc.line(x,y,x2,y); }
    function fit(w,fs,mx){ bkTF(doc,F,'bold',T); for(;;fs-=1){ doc.setFontSize(fs); var k=(fs*.64)/(fs*.64+(S.sp||0)*fs/24), L=doc.splitTextToSize(T,w*k); if(fs<=16||L.length<=mx&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w*k; })) return {L:bkdBal(doc,T,w*k).slice(0,5),fs:fs}; } }
    function title(q,x,y,al,lh,c,w){ var y0=y; col(c); q.L.forEach(function(t,i){ bkTF(doc,F,S.two&&i&&q.L.length>1?'normal':'bold',t); doc.setFontSize(q.fs); bkdSp(doc,t,x,y,(S.sp||0)*q.fs/24,al); y+=q.fs*lh; }); bksHit(doc,'bt',al==='center'?x-w/2:x,y0-q.fs,w,y-y0+4,b.title); return y; }
    function small(t,x,y,fs,al,st,c,w,hit){ if(!t) return y; var y0=y; doc.setFont(F,st||'normal'); doc.setFontSize(fs); col(c); doc.splitTextToSize(t,w||400).forEach(function(l){ doc.text(l,x,y,{align:al||'left'}); y+=fs*1.36; }); if(hit) bksHit(doc,'bs',al==='center'?x-(w||400)/2:x,y0-fs,w||400,y-y0+4,b.sub); return y; }
    function logo(x,y,mw,mh,al){ if(CV.logo) try{ var z=bkImgSize(CV.logo,mw,mh); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',al==='right'?x-z.w:al==='center'?x-z.w/2:x,y,z.w,z.h,undefined,'FAST'); }catch(e){} }
    var bg=S.page||(M==='feuillete'?(usr||P.beige):W3), on=bksDark(bg)?(S.page?P.ink:W3):P.ink, q, y, hs; fill(bg); doc.rect(0,0,PW,PH,'F');
    if(M==='edition'){ bksImg(doc,A[0].s,0,0,PW,PH); bkdVeil(doc,usr&&bksDark(usr)?usr:[8,9,12],PH*.42,.94); q=fit(PW-96,62,3); hs=sub?doc.setFont(F,'normal').setFontSize(15).splitTextToSize(sub,440).length*20.4:0; q=fit(PW-96,62,3); y=PH-86-hs-(q.L.length-1)*q.fs; if(I.tag) small(I.tag,48,y-q.fs-6,12,'left','bold',W3); y=title(q,46,y,'left',1,W3,PW-96); small(sub,48,y-q.fs+26,15,'left','normal',W3,440,1); small(ft,48,PH-44,11.5,'left','normal',W3); logo(PW-48,44,96,58,'right'); }
    else if(M==='ble'){ var bx=475, bc=usr||P.beige, ic=bksDark(bc)?W3:P.ink; bksImg(doc,A[0].s,0,0,bx,PH); fill(bc); doc.rect(bx,0,PW-bx,PH,'F'); var room=PH-88-(ft||I.tag?120:0), fs=58, L; bkTF(doc,F,'bold',T); for(;fs>38;fs--){ doc.setFontSize(fs); if(doc.getTextWidth(T)<=room) break; } L=[T]; if(doc.getTextWidth(T)>room) for(fs=38;fs>18;fs--){ doc.setFontSize(fs); L=bkdBal(doc,T,room); if(L.length<=2) break; }
      col(ic); L=L.slice(0,2); L.forEach(function(t,i){ doc.text(t,(L.length>1?535-fs*.62+i*fs*1.08:535)+fs*.34,PH-44,{angle:90}); }); bksHit(doc,'bt',bx,PH-44-room,PW-bx,room,b.title); y=54; [I.tag,ft].forEach(function(t,i){ if(!t) return; doc.setFont(F,i?'normal':'bold'); doc.setFontSize(11.5); doc.splitTextToSize(t,104).slice(0,4).forEach(function(l){ doc.text(l,535,y,{align:'center'}); y+=15; }); y+=5; }); if(sub){ doc.setFont(F,'normal'); doc.setFontSize(12); var sw=doc.splitTextToSize(sub,bx-90), sh=sw.length*16+22; fill(W3); doc.rect(0,PH-44-sh,Math.max.apply(null,sw.map(function(l){ return doc.getTextWidth(l); }))+62,sh,'F'); col(P.ink); sw.forEach(function(l,i){ doc.text(l,32,PH-44-sh+20+i*16); }); bksHit(doc,'bs',30,PH-44-sh,300,sh,b.sub); } logo(32,36,96,58); }
    else if(M==='nuit'){ if(I.tag) small(I.tag.toUpperCase(),X,60,11.5,'center','normal',on); q=fit(PW-130,32,3); y=title(q,X,94,'center',1.22,on,PW-130); y-=q.fs*1.22-20; rule(120,y,PW-120,.9,on); y=small(sub,X,y+26,16,'center','italic',on,400,1); y+=sub?4:24; var h=PH-y-(ft?96:60); bksImg(doc,A[0].s,X-Math.min(355,h*.74)/2,y,Math.min(355,h*.74),h); small(ft,X,PH-52,15,'center','normal',on); logo(40,PH-70,90,44); }
    else if(M==='feuillete'){ if(I.tag) small(I.tag,44,46,12,'left','bold',on); q=fit(PW-88,50,3); y=title(q,44,I.tag?92:84,'left',1.1,on,PW-88); y=small(sub,46,y-q.fs*1.1+30,14.5,'left','normal',on,430,1); if(ft) y=small(ft,46,y+2,12,'left','normal',on); y+=14; bksImg(doc,A[0].s,44,y,PW-44,PH-y); logo(PW-40,40,90,54,'right'); }
    else if(M==='gouter'){ bksImg(doc,A[0].s,0,0,PW,PH); q=fit(430,40,3); var sl=sub?doc.setFont(F,'normal').setFontSize(14).splitTextToSize(sub,400).length:0; q=fit(430,40,3); var bh=62+(I.tag?22:0)+q.L.length*q.fs*1.18+sl*19+(ft?26:0)+22, by=PH*.47-bh/2; fill(W3); doc.rect(0,by,PW,bh,'F'); y=by+40; if(I.tag) y=small(I.tag,X,y,12,'center','normal',P.ink)+8; y=title(q,X,y+q.fs*.62,'center',1.18,P.ink,430)-q.fs*.5; y=small(sub,X,y+8,14,'center','normal',P.ink,400,1); small(ft,X,y+9,12.5,'center','bold',P.ink); logo(X,40,110,64,'center'); }
    else if(M==='stage'||M==='gerbe'){ q=fit(470,31,3); y=title(q,X,84,'center',1.2,usr||P.acc,470); y=small(sub,X,y-4,15,'center','normal',M==='gerbe'?(P.bleu||P.ink):P.ink,400,1)+6; var z=Math.min(431,PH-y-190); bkdGrid(doc,A,X-z/2,y,z,z,3.5); y+=z+42; var al=M==='gerbe'?'center':'left', xx=al==='left'?X-z/2:X; y=small(I.tag,xx,y,18,al,'normal',P.ink); small(ft,xx,y,18,al,'normal',P.ink); logo(PW-54,PH-104,84,70,'right'); }
    else if(M==='livret'){ if(I.tag) small(I.tag,X,70,13.5,'center','normal',P.ink); q=fit(440,33,3); y=title(q,X,116,'center',1.34,usr||P.ink,440); bkTF(doc,F,'bold'); doc.setFontSize(q.fs); q.L.forEach(function(t,i){ var w=doc.getTextWidth(t), Y=116+i*q.fs*1.34+5; rule(X-w/2,Y,X+w/2,1.3,usr||P.ink); }); y=small(sub,X,y+4,14.5,'center','normal',P.ink,400,1); y=small(ft,X,y+8,13.5,'center','bold',P.ink)+14; var h2=PH-y-(A.length>2?190:70); bksImg(doc,A[0].s,70,y,455,h2); if(A.length>2) A.slice(1,4).forEach(function(p,i,a){ var w=(455-7*(a.length-1))/a.length; bksImg(doc,p.s,70+i*(w+7),y+h2+7,w,116); }); logo(X,PH-54,90,40,'center'); }
    else { small(I.tag,40,46,11,'left','normal',P.ink); small(ft,40,60,11,'left','normal',P.ink); rule(40,72,PW-40,1.6,P.ink); q=fit(480,38,3); y=title(q,X,122,'center',1.16,usr||P.ink,480); y=small(sub,X,y-4,15,'center','normal',P.ink,400,1); rule(40,y+4,PW-40,1.6,P.ink); bksImg(doc,A[0].s,40,y+22,PW-80,PH-y-70); logo(PW-40,30,90,36,'right'); }
  };
  // étape Couverture : quelle photo du livre
  var _h=bkCovHTML; bkCovHTML=function(b){
    var h=_h.apply(this,arguments), c=bkCov(b), D=bksDef(b), L=bkdBook(b), a=(b.cover||{}).auto||''; if(c.img||!D.tbl) return h; if(!L.length) return h.replace('<div class="re-lb">Logo</div>','<div class="bka-hint">Ajoute une photo à tes recettes : la couverture et les pages de catégorie s’en servent toutes seules.</div><div class="re-lb">Logo</div>');
    var cur=a==='non'?'non':L.some(function(r){ return r.id===a; })?a:L[0].id;
    return h.replace('<div class="re-lb">Logo</div>','<div class="re-lb">Photo prise dans le livre</div><div class="bkd-ph" role="group" aria-label="Photo prise dans le livre"><button type="button" class="'+(cur==='non'?'on':'')+'" aria-pressed="'+(cur==='non')+'" onclick="bkCovSet(\'auto\',\'non\')">Aucune</button>'+L.slice(0,24).map(function(r){ return '<button type="button" class="'+(cur===r.id?'on':'')+'" aria-pressed="'+(cur===r.id)+'" aria-label="'+esc(r.name)+'" title="'+esc(r.name)+'" onclick="bkCovSet(\'auto\',\''+r.id+'\')"><img src="'+r.image+'" alt="" loading="lazy" decoding="async"></button>'; }).join('')+'</div><div class="re-lb">Logo</div>'); };
})();

// ── pages de catégorie avec photos ──
(function(){
  var _s=bkdSection; bkdSection=function(X,name,recs){
    var S=BK_ST, A=bkdPh(recs), doc=X.doc, F=X.F; if(!A.length||bksPhoto(X.b)==='n') return _s.apply(this,arguments);
    var P=S.pal, M=S.m||S.k, PW=595.28, PH=841.89, lt=S.print==='l', T=S.up?name.toUpperCase():name, one=A[A.length-1], dk=M==='edition'&&!lt, bg=S.page||(dk?[12,12,12]:M==='feuillete'?P.beige:[255,255,255]), on=dk?[255,255,255]:P.ink, N=recs.map(function(r){ return r.name; }), y;
    bksPaper(doc); doc.setFillColor.apply(doc,bg); doc.rect(0,0,PW,PH,'F');
    function fit(fs,w,mx){ bkTF(doc,F,'bold',T); for(;;fs-=2){ doc.setFontSize(fs); var L=doc.splitTextToSize(T,w); if(fs<=18||L.length<=(mx||2)&&T.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w; })) return {L:L.slice(0,3),fs:fs}; } }
    function head(x,y,fs,w,al,c,ul){ var sp=S.sp||0, q=fit(fs,w/(1+sp*.05)); doc.setTextColor.apply(doc,c||on); q.L.forEach(function(t){ bkTF(doc,F,'bold',t); doc.setFontSize(q.fs); bkdSp(doc,t,x,y,sp*q.fs/22,al); if(ul){ var z=doc.getTextWidth(t); doc.setDrawColor.apply(doc,c||on); doc.setLineWidth(1.2); doc.line(x-z/2,y+5,x+z/2,y+5); } y+=q.fs*1.06; }); return y-q.fs*1.06; }
    function list(x,y,w,y2,al,fs,cols){ cols=cols||1; var st, n; for(;;){ st=fs*1.6; n=Math.floor((y2-y)/st)+1; if(n*cols>=N.length||fs<=9.5) break; if(cols<2&&w>=300&&fs<=12) cols=2; else fs-=.5; } var k=Math.min(n,Math.max(cols>1?Math.ceil(N.length/cols):N.length,1)); doc.setFont(F,'normal'); doc.setFontSize(fs); doc.setTextColor.apply(doc,on); N.slice(0,k*cols).forEach(function(t,i){ var c=Math.floor(i/k), cw=w/cols, xx=cols>1?x+c*cw:x; doc.text(doc.splitTextToSize(t,cw-8)[0],xx,y+(i%k)*st,{align:cols>1?'left':al}); }); }
    if(M==='edition'){ y=head(36,132,104,PW-80,'left'); y+=34; var gh=Math.min(470,PH-y-130); bkdGrid(doc,A,40,y,PW-80,gh,11); list(40,y+gh+32,PW-80,PH-36,'left',13,2); }
    else if(M==='ble'){ X.chrome(name,0); bksImg(doc,one.s,0,0,533,560); var q=fit(48,N.length>5||name.length<12?230:450); y=head(44,628,q.fs,name.length<12?230:450,'left'); if(name.length<12) list(300,614,225,PH-40,'left',14); else list(44,y+34,470,PH-40,'left',13,2); }
    else if(M==='nuit'){ bksImg(doc,one.s,0,0,PW,500); y=head(PW/2,574,34,PW-110,'center'); doc.setDrawColor.apply(doc,on); doc.setLineWidth(.9); doc.line(PW/2-76,y+22,PW/2+76,y+22); if(N.length>7) list(90,y+52,PW-160,PH-40,'left',14,2); else list(PW/2,y+52,440,PH-40,'center',16); }
    else if(M==='feuillete'){ y=head(44,92,50,PW-88,'left'); var rows=Math.ceil(N.length/2), li=Math.min(rows*22,230); list(46,y+38,PW-92,y+38+li,'left',14,2); y+=38+li+6; bksImg(doc,one.s,44,y,PW-44,PH-y); }
    else if(M==='gouter'){ bksImg(doc,one.s,0,0,PW,PH); var c2=N.length>7, rw=c2?Math.ceil(N.length/2):N.length, bh=Math.min(520,104+rw*21), by=(PH-bh)*.56; doc.setFillColor(255,255,255); doc.rect(0,by,PW,bh,'F'); y=head(PW/2,by+58,34,PW-120,'center'); if(c2) list(90,y+36,PW-150,by+bh-14,'left',12.5,2); else list(PW/2,y+36,440,by+bh-14,'center',13); }
    else if(M==='stage'){ bkdStrip(doc,A,370,225); y=head(54,78,28,300,'left',P.acc); list(54,y+36,300,PH-60,'left',14); }
    else if(M==='livret'){ y=head(PW/2,96,30,PW-120,'center',null,1); bksImg(doc,one.s,97,y+36,401,330); y+=36+330+36; if(N.length>9) list(97,y,401,PH-50,'left',13,2); else list(PW/2,y,420,PH-50,'center',14); }
    else if(M==='gerbe'){ bksImg(doc,one.s,0,0,PW,430); y=head(PW/2,498,28,PW-120,'center',P.acc); if(N.length>9) list(97,y+36,401,PH-50,'left',13,2); else list(PW/2,y+36,440,PH-50,'center',14); }
    else { doc.setDrawColor.apply(doc,P.ink); doc.setLineWidth(1.6); y=head(40,86,34,PW-80,'left'); doc.line(40,y+16,PW-40,y+16); bksImg(doc,one.s,40,y+32,PW-80,360); list(40,y+32+360+30,PW-80,PH-40,'left',13,2); }
  };
  // sommaire : une colonne de photos dans deux styles
  var _t=bkdToc; bkdToc=function(X,list,i,num){ var S=BK_ST, M=S.m||S.k, A=bkdPh(bkdBook(X.b)); if((M!=='stage'&&M!=='gouter')||A.length<3||bksPhoto(X.b)==='n') return _t.apply(this,arguments); X.doc.setFillColor(255,255,255); X.doc.rect(370,0,226,842,'F'); bkdStrip(X.doc,A.slice(i*3%A.length).concat(A),370,225); BKD_TX=[54,330]; try{ _t.apply(this,arguments); } finally { BKD_TX=null; } X.doc.setFont(X.F,'normal'); X.doc.setFontSize(9.5); if(!window.FICHE_NONUM) X.doc.text(String(X.doc.getCurrentPageInfo().pageNumber),54,806); };
})();
var BKD_TX=null;
function bkdStrip(doc,A,x,w){ var n=Math.min(3,A.length), g=3.5, h=(841.89-g*(n-1))/n; for(var i=0;i<n;i++) bksImg(doc,A[i].s,x,i*(h+g),w+1,h); }

// ── photo en face de la fiche ──
function bkdPhotoPage(doc,F,f){
  var S=BK_ST, M=S.m||S.k, P=S.pal, PW=595.28, PH=841.89, z=BKD_SZ[f.image]||{w:3,h:4}, r=z.h/z.w, lt=S.print==='l', bg=S.page||(M==='edition'&&!lt?[12,12,12]:M==='ble'?P.beige:[255,255,255]), on=bksDark(bg)&&!S.page?[255,255,255]:P.ink;
  bksPaper(doc); doc.setFillColor.apply(doc,bg); doc.rect(0,0,PW,PH,'F');
  if(r>=1.2&&!S.page&&Math.max(z.w,z.h)>=640){ bksImg(doc,f.image,0,0,PW,PH); return; }
  var mw=S.page?455:Math.max(z.w,z.h)<640?400:M==='edition'?PW:M==='ble'?PW:487, w=mw, h=w*r; if(h>600){ h=600; w=h/r; } var y=(PH-h)*.45; bksImg(doc,f.image,(PW-w)/2,y,w,h); doc.setFont(F,S.page?'italic':'normal'); doc.setFontSize(S.page?16:12); doc.setTextColor.apply(doc,on); doc.text(doc.splitTextToSize(f.name,480).slice(0,2),PW/2,y+h+32,{align:'center'});
}
function bkdFit(doc,F,f,z){ var X=bkdProbe(doc); try{ bkdFiche(X,F,f,true,z,true); }catch(e){ if(window.console) console.warn(e); return true; } return X.__n()===1; }
var BKD_DEC=0;
(function(){
  var _f=ficheDrawPDF; ficheDrawPDF=function(doc,F,f,first){
    BKD_DEC=0; if(!BK_ST||!BK_ST.tbl||!f.image||f.photo==='n') return _f.apply(this,arguments); var M=BK_ST.m||BK_ST.k;
    if(f.photo==='p'){ var nx=first?1:doc.getNumberOfPages()+1;   // photo à gauche, fiche à droite ; sinon tout sur une page
      if(nx%2===0||window.FICHE_FACE===false){ if(!first) doc.addPage(); bkdPhotoPage(doc,F,f); BKD_DEC=1; var img=f.image; f.image=''; try{ return _f.call(this,doc,F,f,false); } finally { f.image=img; } } f.photo='b'; }
    if(f.photo==='b'&&(BK_ST.tbl==='axe'||BK_ST.tbl==='duo'||BK_ST.tbl==='lignes'||BK_ST.tbl==='panneau'||M==='gerbe')){ var H=BK_ST.k==='cosmos'?[330,230]:[330,290,250,210,170], Zs=BKD_SIZE==='n'?[1]:BK_ST.vif?[1.26,1.16,1.08,1]:[1.04,.98], i, j; for(i=0;i<H.length;i++) for(j=0;j<Zs.length;j++){ f.hb=H[i]; if(bkdFit(doc,F,f,Zs[j])) return bkdFiche(doc,F,f,first,Zs[j]); } f.hb=BK_ST.k==='cosmos'?230:170; if(BKD_SIZE!=='n') for(j=0;j<2;j++) if(bkdFit(doc,F,f,[.92,.86][j])) return bkdFiche(doc,F,f,first,[.92,.86][j]); f.hb=BK_ST.k==='cosmos'?230:210; return bkdFiche(doc,F,f,first,1); }
    return _f.apply(this,arguments); };
})();
