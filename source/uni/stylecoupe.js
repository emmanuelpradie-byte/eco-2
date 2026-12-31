// ══ STYLE « COUPE DE FRANCE » ══════════════════════════════════════════
// Le livret de concours, aux mesures du vrai : photo pleine page à gauche, fiche
// à droite autour d'un axe, bande beige avec le chapitre en travers, numéro en bas. Les préparations d'une recette sont sur sa page,
// chacune sous son titre ; ce qui ne tient pas passe sur la page suivante, bande à
// gauche. « Argumentation commerciale : … » dans la méthode → cadre du bas de page.
//  item.pg  pages d'un livre de l'appli : [{g:[{s préparation, t titre, r:[[rang,nom,quantité]], x consigne à côté}], m:[[[préparation|'', …]]]}]
//  item.mg  à la suite de la recette d'avant, sur la même page   item.tb tableau du bas
var CP={off:0,bon:0,pg:0,y:0};
function cpOn(){ return !!(BK_ST&&BK_ST.trav&&!CP.off); }
function cpDef(b){ var s=bksDef(b); return !!(s&&s.trav); }
// images du livre d'origine (logo, pages) : lues dans Partage, pas recopiées
function cpIm(b,k){ if(!k) return ''; if(/^data:/.test(k)) return k; var S=(typeof CLOUD!=='undefined'&&CLOUD.shared)||{}, x=b&&b.app&&S[b.app], m=x&&x.data&&x.data.book&&x.data.book.im; return m&&m[k]||''; }
function cpGr(g){ g=Math.round(g*10)/10; return g>=1e4?fNum(g/1000,3)+' kg':String(g).replace('.',',')+' g'; }
function cpQ(r,k,dec){ if(r.pc&&r.pc[0]>0) return ficheQty(r.pc[0]*k,r.pc[1],r.kg*k); if(!(r.kg>0)) return 'Q.S'; var g=r.kg*1000*k; return cpGr(dec===false||g>=100?Math.round(g):g); }

// ── contenu ──
// une phrase par ligne, comme dans le livret ; « 60 °C » et « : » jamais coupés
function cpNb(t){ return String(t).replace(/(\d) (°C|g|kg|h|cm|mm|%|×)(?![a-zà-ÿ])/g,'$1\u00a0$2').replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'); }
function cpPh(L){ var o=[]; (L||[]).forEach(function(t){ var c=0, re=/[.!]\s+(?=[A-ZÀÂÇÉÈÊÎÔŒ])/g, m; while((m=re.exec(t))){ if(m.index-c<4) continue; o.push(cpNb(t.slice(c,m.index+1))); c=m.index+m[0].length; } o.push(cpNb(t.slice(c))); }); return o; }
function cpSteps(P,hide){
  var o=[], arg=[], rich=[]; (P||[]).forEach(function(pr){
    var t=String(pr.text||''); if(pr.html&&/<(img|table)\b/i.test(pr.html)){ rich.push(pr); return; }
    var iA=t.search(/^[ \t]*argumentation( commerciale)?\s*:/im); if(iA>=0){ arg=t.slice(iA).replace(/^[^:]*:\s*/,'').split(/\n+/).map(function(x){ return cpNb(x.trim()); }).filter(Boolean); t=t.slice(0,iA); }
    var L=t.split(/\n+/).map(function(s){ return s.trim(); }).filter(function(s){ return s&&(hide||[]).indexOf(s)<0; }), s=bkdSteps({text:L.join('\n')});
    if(!s) s=L.length?[['',L]]:[];
    s.forEach(function(q){ o.push([q[0],cpPh(q[1])]); }); });
  return {st:o,arg:arg,rich:rich};
}
function cpBuild(b,r,f,mk){
  var own=bkGetItem(b,r.id)||{}, app=!!b.app, cur=null; try{ cur=bkGet(); }catch(e){} var M=Number(f.cpm)>0?Number(f.cpm):1, kk=f.todo?f.todo.k:1, subs=[], by={}, hide=b.hide;
  function mine(id){ return bkGetItem(b,id)||cur&&cur.id===b.id&&bkGetItem(cur,id); }
  function walk(rec,m,d){ (rec.items||[]).forEach(function(it){ if(it.type==='ingredient'||d>5||mine(it.refId)) return; var s=recipes.find(function(x){ return x.id===it.refId; }); if(!s) return; var q=(Number(it.qty)||0)*m; walk(s,q,d+1); if(by[s.id]){ by[s.id].k+=q; return; } subs.push(by[s.id]={id:s.id,name:s.name,k:q}); }); }
  if(b.autoSubs!==false) walk(r,M*kk,0); var asIs=app&&M===1&&!f.todo;   // livre de l'appli : la fournée imprimée dans le livre
  subs.forEach(function(s){ var g=mk(s.id,asIs||!(s.k>0)?1:s.k), p=cpSteps(g.process,hide); s.rows=g.sections[0].rows; s.st=p.st; s.rich=p.rich; s.t=subShort(s.name,r.name); });
  var p=cpSteps(f.process,hide), st=p.st, R=f.sections[0].rows, by2={}, C={arg:p.arg,rich:p.rich,tb:own.tb||null,pages:null,app:app};
  R.forEach(function(x){ if(x.ix!=null) by2[x.ix]=x; }); subs.forEach(function(s){ s.by={}; s.rows.forEach(function(x){ if(x.ix!=null) s.by[x.ix]=x; }); });
  function cell(x,n,q){ var c=[], F=f.cols||[]; if(x.top&&(!F.length||!f.noBase)||!x.top) c.push(q&&asIs?q:cpQ(x,1,f.dec)); if(x.top) F.forEach(function(z){ c.push(cpQ(x,z.k,f.dec)); }); return {n:n||x.name,q:c,ix:x.top?x.ix:null,v:x.qty}; }
  R.forEach(function(x){ x.top=1; });
  function flat(s){ return s.reduce(function(a,q){ return a.concat(q[0]?[q[0]+' : '+q[1].join(' ')]:q[1]); },[]); }
  function find(n){ var k=normTxt(n); return subs.find(function(s){ return normTxt(s.name)===k; }); }
  if(own.pg&&app){ var ok=true, seen={}, pg=own.pg.map(function(p){ return {g:p.g.map(function(g){ var s=g.s?find(g.s):null; if(g.s&&!s){ ok=false; return null; } var B=s?s.by:by2, G={t:g.t||'',rows:[],id:s?s.id:r.id}; g.r.forEach(function(z){ var x=B[z[0]]; if(!x) return; if(!s) seen[z[0]]=1; G.rows.push(cell(x,z[1],z[2])); }); G.main=!s; G.o=g.o||0; if(g.x){ var fl=flat(s?s.st:st); G.x=g.x===1?fl:fl.slice(g.x[0],g.x[1]); } return G; }),
      m:p.m.map(function(bl){ var o=[]; bl.forEach(function(e){ var s=e[0]?find(e[0]):null; if(e[0]&&!s){ ok=false; return; } if(!s){ if(typeof e[1]==='string') o.push([e[1],flat(st)]); else o=o.concat(st.slice(e[1]||0,e[2]==null?1e3:e[2])); } else if(e[1]) o.push([e[1],flat(s.st)]); else o=o.concat(s.st); }); return o; }).filter(function(x){ return x.length; })}; });
    if(ok){ R.forEach(function(x){ if(x.ix==null||seen[x.ix]) return; var s=subs.find(function(z){ return z.id===x.id; }); if(s&&pg.some(function(p,i){ return own.pg[i].g.some(function(g){ return g.s&&find(g.s)===s; }); })) return; for(var i=pg.length-1;i>=0;i--){ var G=pg[i].g.filter(function(g){ return g.main; }).pop(); if(G){ if(!own.pg[i].skip) G.rows.push(cell(x)); break; } } }); C.pages=pg; C.plan=1; } }
  if(!C.pages){ var g=subs.map(function(s){ return {t:s.t,id:s.id,rows:s.rows.map(function(x){ return cell(x); })}; }); if(R.length) g.push({t:subs.length?(R.every(function(x){ return x.sub; })?'Montage':'Recette'):'',rows:R.map(function(x){ return cell(x); }),main:true,id:r.id});
    var m1=subs.filter(function(s){ return s.st.length; }).map(function(s){ return [s.t,flat(s.st)]; }); m1.ids=subs.filter(function(s){ return s.st.length; }).map(function(s){ return s.id; }); C.subs=subs.map(function(s){ return {id:s.id,t:s.t}; }); C.pages=[{g:g,m:[m1,st].filter(function(x){ return x.length; })}]; }
  // réglages « Sur les fiches » : rien de tout ça dans le livret d'origine, au choix ici
  var ex=[]; if(f.time) ex.push(['Durée',[fDur(f.time)]]); if(b.show&&b.show.th===true&&f.bp&&f.bp.th!=null) ex.push(['Hydratation',[bpF(f.bp.th)]]);
  if(!f.noAlg){ var al=f.allergens; ex.push(['Allergènes',[al.keys.length?al.keys.map(algLabel).join(', '):al.unknown.length?'—':'Aucun des 14 allergènes réglementaires']]); } if(b.show&&b.show.cost===true&&bkFm(b)!=='atelier') ex.push(['Coût',[fiT(f.sections[0]).replace(/ \*$/,'')+(fiNote(f)?' (incomplet)':'')]]);
  if(ex.length){ var last=C.pages[C.pages.length-1]; last.m.push(ex); }
  if(!app&&!f.todo&&f.pcs) C.yd='Pour '+f.pcs+' pièce'+(f.pcs>1?'s':''); if(f.todo&&f.todo.txt) C.yd='Pour '+f.todo.txt; C.heads=(f.cols||[]).length?(f.noBase?[]:[f.baseH||'Base']).concat(f.cols.map(function(c){ return c.h; })):null;
  C.lg=cpIm(b,'lg'); C.logo=''; var ch=bkChaps(b).find(function(c){ return c.id===bkGroupOf(b,r.id); }); C.lab=ch?ch.bl||ch.name:f.cat||''; C.mg=own.mg||0; C.tight=own.tight||0; return C;
}

// ── dessin ──
function cpK(k,ix){ return ix?k+Math.min(ix,7):k; }
function cpDot(doc,x,y){ doc.setFillColor.apply(doc,BK_ST.pal.ink); doc.circle(x,y-3.1,1.25,'F'); }
var CPM={PW:595.28,PH:841.89,B:57};
function cpSp(doc,t,x,y,w,last){   // ligne justifiée
  var W=t.split(' '), n=W.length-1; if(last||n<1){ doc.text(t,x,y); return; } var s=W.reduce(function(a,m){ return a+doc.getTextWidth(m); },0), g=(w-s)/n; if(g>9){ doc.text(t,x,y); return; } W.forEach(function(m){ doc.text(m,x,y); x+=doc.getTextWidth(m)+g; }); }
function cpPara(doc,t,x,y,w,lh,brk){ var L=doc.splitTextToSize(t,w); L.forEach(function(l,i){ if(brk) y=brk(y); cpSp(doc,l,x,y,w,i===L.length-1); y+=lh; }); return y; }
// bande : c {lab, num, side 'l'|'r', lg}
function cpBand(doc,F,c){
  var S=BK_ST, P=S.pal, PW=CPM.PW, PH=CPM.PH, B=CPM.B, x=c.side==='l'?0:PW-B, cx=x+B/2; bksPaper(doc); doc.setFillColor.apply(doc,S.print==='l'?[250,246,238]:P.beige); doc.rect(x,0,B,PH,'F'); doc.setTextColor.apply(doc,P.ink);
  var v=String(c.lab||'').toUpperCase(); if(v){ doc.setFont(F,'bold'); var fs=40, cs, w; for(;fs>14;fs--){ doc.setFontSize(fs); cs=fs*.115; w=doc.getTextWidth(v)+cs*(v.length-1); if(w<=(v.length>14?520:372)) break; } doc.text(v,cx+fs*.35,PH*.462+w/2,{angle:90,charSpace:cs}); }
  var lg=c.lg||S.logo; if(lg) try{ var q=doc.getImageProperties(lg), m=Math.min(44/q.width,34/q.height); if(c.lg) m=Math.min(31/q.width,30/q.height); doc.addImage(lg,/^data:image\/png/.test(lg)?'PNG':'JPEG',cx-q.width*m/2,PH-97-q.height*m/2,q.width*m,q.height*m,'cpl'+bk2Hash(lg),'FAST'); }catch(e){}
  if(c.num) cpNum(doc,F,c.num,c.side);
}
function cpNum(doc,F,n,side){ doc.setFont(F,'bold'); doc.setFontSize(14); doc.setTextColor.apply(doc,BK_ST.pal.ink); doc.text(String(n),side==='l'?CPM.B/2:CPM.PW-CPM.B/2,CPM.PH-27,{align:'center'}); }
function cpFiche(doc,F,f,first,Z,probe,o){
  o=o||{}; var S=BK_ST, P=S.pal, C=f.cp, INK=P.ink, PW=CPM.PW, PH=CPM.PH, OB=f.ob||null, REC=!probe&&!OB&&window.BKL_REC||null, y0t=o.top||0; if(REC) doc=bklRecDoc(doc,REC);
  var pg, side, L, R, y=0, fs=1, last, FP, BOT=PH-58, cont=!!o.top;
  function geo(){ if(OB){ var d=OB.k==='t'?0:8; L=OB.x+d; R=OB.x+OB.w-d; return; } L=side==='l'?124:74; R=L+397; }
  function col(c){ doc.setTextColor.apply(doc,c); } function ft(st,sz){ doc.setFont(F,st); doc.setFontSize(sz*fs); } function rule(w){ doc.setDrawColor.apply(doc,INK); doc.setLineWidth(w); doc.line(L,y+w/2,R,y+w/2); y+=w; } function bar(x,a,b){ doc.setDrawColor.apply(doc,INK); doc.setLineWidth(1.5); doc.line(x,a,x,b); }
  var z0=null; function tag(k){ if(!REC) return; REC.tag(k,L-8,R+8,pg-FP+1); if(k&&z0&&!REC.box[k].z) REC.box[k].z=z0; } function hit(t,x,yy,w,h,q){ if(!probe&&window.BK_HITS&&f.hid) BK_HITS.push(Object.assign({p:pg,t:t,id:f.hid,x:x,y:yy,w:w,h:h},q||{})); }
  function chrome(){ if(probe) return; doc.setFillColor(255,255,255); doc.rect(0,0,PW,PH,'F'); cpBand(doc,F,{lab:C.lab,num:window.FICHE_NONUM?0:pg,side:side,lg:C.lg}); }
  function newPage(){ var n0=doc.getCurrentPageInfo().pageNumber; if(OB&&!probe&&n0<doc.getNumberOfPages()) doc.setPage(n0+1); else doc.addPage(); pg=probe?pg+1:doc.getCurrentPageInfo().pageNumber; last=pg; side=side==='l'?'r':'l'; BOT=BOTR=PH-58; if(OB){ OB=Object.assign({},OB,{x:OB.x+(side==='l'?50:-50)}); AX=(OB.x*2+OB.w)/2-.5; } geo(); chrome(); y=78; }
  var BR=!OB||OB.cut&&!probe;   // un bloc libre plus long que la page continue sur la suivante
  function room(h){ if(OB||y+h<=BOT) return false; newPage(); return true; }
  // titre
  function title(c,w){
    var ts=(OB?24*(OB.sz||1)*Z:24.5), T, A=OB&&OB.al||'center', x=A==='left'?L:A==='right'?R:OB?(L+R)/2:(side==='l'?321:269.5); w=w||(OB?R-L:402); bkTF(doc,F,'bold',f.name); if(!OB||R-L>=408&&(OB.sz||1)*Z===1) for(var t1=24.5;t1>=21;t1-=.5){ doc.setFontSize(t1); if(doc.getTextWidth(f.name)-f.name.length*t1*.018<=408){ ts=t1; w=440; break; } } for(;ts>13;ts-=1){ doc.setFontSize(ts); T=doc.splitTextToSize(f.name,w); if(T.length<=2&&f.name.split(/\s+/).every(function(m){ return doc.getTextWidth(m)<=w; })) break; } T=bkdBal(doc,f.name,w).slice(0,3); if(REC) REC.tag('t',x-206.5,x+206.5,pg-FP+1);
    var y1=y; col(INK); T.forEach(function(t,i){ if(i) y+=ts; doc.setFontSize(ts); bkdSp(doc,t,x,y,-ts*.018,A); }); hit('name',L,y1-ts,R-L,y-y1+ts+4,{v:f.name}); if(C.yd){ y+=15; doc.setFont(F,'normal'); doc.setFontSize(10); doc.text(C.yd,x,y,{align:A}); } tag('');
  }
  var thick=true, AX;
  function rows(G,q,q0){   // un groupe d'ingrédients
    var ax=AX, i, n=G.x?1:0, h0; if(n){ ft('normal',10); var mx=G.rows.reduce(function(m,r){ return Math.max(m,doc.getTextWidth(r.n)); },0), sw=G.x.reduce(function(m,t){ return Math.max(m,doc.getTextWidth(t)); },0); ax=L+182; if(mx+7>182&&R-L-mx-49>=sw) ax=L+mx+7; if(R-ax-42<sw-1) ax=Math.max(L+Math.min(mx+10,182),R-42-sw); }
    if(room((G.t?20*fs:0)+q0+3*q)) thick=true; tag(cpK('i',G.ix)); rule(thick?2.8:1.6); thick=false; if(G.t){ ft(G.x?'bold':'normal',G.x?10:12); col(INK); doc.text(cut(G.t,R-L),(L+R)/2,y+(G.x?14.2:14.7)*fs,{align:'center'}); y+=18.4*fs; rule(1.6); }
    var a=y+(G.t?6.5:q0-11.2)*fs, by=y+(G.t?17.4:q0)*fs; if(C.heads&&G.main){ ft('normal',7.5); C.heads.forEach(function(h,j){ doc.text(cut(h,66*fs),ax+7.5+j*70*fs,by-2*fs); }); by+=10*fs; } y=by-q+(G.o||0)*q;
    var xl=[]; if(G.x){ ft('normal',10); G.x.forEach(function(t){ xl=xl.concat(doc.splitTextToSize(t,R-ax-42)); }); }
    G.rows.forEach(function(r,j){ ft('normal',10); var nl=doc.splitTextToSize(r.n,ax-(n?6:8.5)-L); if(BR&&y+q+(nl.length-1)*11.5*fs+8>BOT){ bar(ax,a,y+3.7); newPage(); rule(2.8); a=y+6; y+=17-q; } y+=q; col(INK); ft('normal',10); nl.forEach(function(t,k){ if(k) y+=11.5*fs; doc.text(t,ax-(n?6:8.5),y,{align:'right'}); }); r.q.forEach(function(v,k){ ft(k&&C.heads?'bold':'normal',10); var x=ax+7.5+k*70*fs; doc.text(v,x,y); if(!k&&r.ix!=null) hit('qty',x-4,y-10,64*fs,13,{i:r.ix,v:r.v}); }); });
    if(xl.length){ ft('normal',10); xl.forEach(function(t,j){ doc.text(t,ax+44,by+j*q); }); y=Math.max(y,by+(xl.length-1)*q); }
    bar(ax,a,y+3.8*fs); y+=(3.8+(G.t?6.3:8.7))*fs; tag('');
  }
  function cut(t,w){ if(doc.getTextWidth(t)<=w) return t; while(t.length>3&&doc.getTextWidth(t+'…')>w) t=t.slice(0,-1); return t.trim()+'…'; }
  function meth(B,p,end){   // un bloc d'étapes
    if(!B.length) return; if(room(60)) thick=true; tag(cpK('m',B.ix)); var y0=y, p0=pg; rule(thick?2.8:1.6); thick=false; var a=y+8.7*fs, x=AX+7.5, lw=AX-8.5-L; y+=19.3*fs-p;
    B.forEach(function(q){ ft('bold',10); var ll=q[0]?doc.splitTextToSize(q[0],lw):[], tl=[], i; ft('normal',10); q[1].forEach(function(t){ tl=tl.concat(doc.splitTextToSize(t,R-x+3)); }); var nn=Math.max(ll.length,tl.length); for(i=0;i<nn;i++){ if(BR&&(y+p+8>BOT||!i&&nn<8&&y+p*nn+8>BOT)){ bar(AX,a,y+2.8); newPage(); rule(2.8); a=y+7; y+=18-p; } y+=p; col(INK); if(ll[i]){ ft('bold',10); doc.text(ll[i],AX-8.5,y,{align:'right'}); } if(tl[i]){ ft('normal',10); doc.text(tl[i],x,y); } } });
    bar(AX,a,y+2.8*fs); y+=(2.8+7.5)*fs; if(p0===pg) hit('proc',L-6,y0,R-L+12,y-y0); tag('');
  }
  function argH(z){ if(!C.arg.length) return 0; doc.setFont(F,'italic'); doc.setFontSize(10.4*z); return 20+13*z*C.arg.reduce(function(n,t){ return n+doc.splitTextToSize(t,R-L).length; },0); }
  function arg(yy,z){ if(!C.arg.length) return; var h=argH(z), l=L-8.5, r=R+8, tw; tag('a'); doc.setFont(F,'bold'); doc.setFontSize(10.5*z); var t='Argumentation commerciale'; tw=doc.getTextWidth(t); doc.setDrawColor.apply(doc,INK); doc.setLineWidth(1.6); doc.line(l,yy,l+31,yy); doc.line(l+52+tw,yy,r,yy); doc.line(r,yy,r,yy+h); doc.line(r,yy+h,l,yy+h); doc.line(l,yy+h,l,yy); col(INK); doc.text(t,l+41.5,yy+3.4); doc.setFont(F,'italic'); doc.setFontSize(10.4*z); var b=yy+20*z; C.arg.forEach(function(s){ b=cpPara(doc,s,L,b,R-L,13*z); }); tag(''); return yy+h; }
  function table(T){ var W=[136,66,65.5], h=14.17, x0=(L+R)/2-134, k; tag('n'); y+=34; doc.setFont(F,'bold'); doc.setFontSize(10); col(INK); doc.text(T.t,(L+R)/2,y,{align:'center'}); y+=10; T.r.forEach(function(r,i){ var hd=!i||i===T.r.length-1, x=x0; if(hd){ doc.setFillColor.apply(doc,S.print==='c'?[241,214,178]:[240,240,240]); doc.rect(x0,y,267.5,h,'F'); } var c=r.length<3?[r[0],'',r[1]]:r; c.forEach(function(t,j){ doc.setFont(F,!j||hd?'bold':'normal'); doc.setFontSize(8); if(t) doc.text(t,x+W[j]/2,y+9.8,{align:'center'}); x+=W[j]; if(j<2){ doc.setDrawColor.apply(doc,INK); doc.setLineWidth(.5); doc.line(x,y,x,y+h); } }); doc.setDrawColor.apply(doc,INK); doc.setLineWidth(i&&!hd?.5:.9); doc.line(x0,y,x0+267.5,y); y+=h; doc.line(x0,y,x0+267.5,y); }); tag(''); }
  function rich(X){ if(!X.length) return; tag(cpK('m',NB-1)); X.forEach(function(pr){ y+=4; y=rtePdf(doc,F,pr.html,{L:L,R:R,y:y,ink:INK,size:10*fs,brk:function(h,yy){ y=yy; room(h); return y; }}); }); tag(''); }
  function content(D,q,p){ D.g.forEach(function(G){ var q0=G.x||C.mg===1||C.tight||D.g.length>4||D.g.length>1&&q<14?14.8:22.4; z0=[q,p,fs,q0]; rows(G,q,q0); }); z0=[q,p,fs,22.4]; D.m.forEach(function(B){ meth(B,p); }); var e=D.m[D.m.length-1], g1=D.g[D.g.length-1]; tag(e?cpK('m',e.ix):g1?cpK('i',g1.ix):''); if(D.g.length||D.m.length) rule(D.m.length||D.g.length>1?3:1.6); tag(''); }

  // numéro des blocs : i, i1, i2… une préparation chacun ; m, m1… un bloc de méthode chacun
  var NG=0, NB=0, BOTR=PH-58; C.pages.forEach(function(D){ D.g.forEach(function(G){ G.ix=NG++; }); D.m.forEach(function(B){ if(B.length) B.ix=NB++; }); });
  if(OB){ pg=probe?1:doc.getCurrentPageInfo().pageNumber; side=OB.sd||'r'; geo(); var cz=OB.z||[14,12,1,22.4], ZZ=Z||1, own=function(k,ix){ return OB.cut?cpK(k,ix)===OB.k:OB.k===k; }, no=true; fs=cz[2]*ZZ; AX=(L+R)/2-.5;
    if(OB.k==='base'){ if(!first&&!probe){ doc.addPage(); pg=doc.getNumberOfPages(); } side=OB.sd||(CP.after||pg%2?'r':'l'); geo(); chrome(); return {y:0}; } y=OB.y; function top(){ if(no&&OB.nt){ thick=false; y+=1.2; } no=false; }
    if(OB.k==='t'){ y+=24*(OB.sz||1)*ZZ; title(1); }
    if(/^i/.test(OB.k)){ C.pages.forEach(function(D){ D.g.forEach(function(G){ if(own('i',G.ix)){ top(); rows(G,cz[0]*ZZ,cz[3]); } }); }); if(!no&&(!OB.cut||OB.cl)) rule(OB.cut?3:1.6); if(C.tb&&!OB.cut&&OB.k==='i') table(C.tb); }
    if(/^m/.test(OB.k)){ C.pages.forEach(function(D){ D.m.forEach(function(B){ if(B.length&&own('m',B.ix)){ top(); meth(B,cz[1]*ZZ); } }); }); if(!no&&(!OB.cut||OB.cl)) rule(2.8); if(OB.cut?cpK('m',Math.max(0,NB-1))===OB.k:OB.k==='m') rich(C.rich); }
    if(OB.k==='n'&&OB.cut&&C.tb) table(C.tb); if(OB.k==='a') arg(OB.y+4,fs); return {y:y,pages:pg,pg:pg}; }
  if(!first&&!probe&&!cont) doc.addPage(); pg=probe?(o.pg||1):doc.getNumberOfPages(); FP=last=pg; side=o.side||(o.after||pg%2?'r':'l'); geo(); if(REC){ REC.z=1; REC.ls=1; REC.fp=FP; REC.cut=1; REC.sd=side; } if(!cont) chrome();
  // la plus grande taille qui tient : celle du livret, puis plus serré, puis sur deux pages
  function lay(Dp,big,nt){ var A=[[14,12,1],[13.4,11.7,1],[12.8,11.2,.96],[12,10.6,.9],[11.2,9.9,.84],[10.6,9.3,.79]], s=[doc,probe,y,pg,last,side,thick,window.BK_HITS,REC,BOTR], i, ok=null, x, lim, y1; doc=bkdProbe(doc); probe=true; REC=null; BOT=1e6; try{ if(!C.plan) A.length=Dp.g.length?5:4; for(i=0;i<A.length;i++){ x=A[i]; if(big&&!Dp.g.length&&!i) x=[14,13.9,1]; fs=x[2]; y=s[2]; thick=true; content(Dp,x[0],x[1]); if(C.tb&&big!==2) table(C.tb); y1=y; if(big&&!Dp.g.length&&!i&&y1>BOTR){ x=A[0]; y=s[2]; thick=true; content(Dp,x[0],x[1]); y1=y; } lim=nt?BOTR-17-argH(x[2]<.9?.92:1):BOTR; if(y1<=lim){ ok=x; break; } } } finally{ doc=s[0]; probe=s[1]; y=s[2]; pg=s[3]; last=s[4]; side=s[5]; thick=s[6]; REC=s[8]; BOT=BOTR=s[9]; geo(); fs=1; } return ok; }
  var pages=C.pages, hasA=C.arg.length>0, z, done=false, i, D, k0;
  if(o.fit){ doc=bkdProbe(doc); probe=true; }
  // photo sur la page : en haut (ou en bas), le texte prend la place qui reste
  var pr=null, up=true, HS; if(f.image&&!/^[np]$/.test(f.photo)&&!cont&&!o.fit){ pr=f.fr?{x:f.fr.x,y:f.fr.y,w:f.fr.w,h:f.fr.h}:f.photo==='b'?{x:side==='l'?CPM.B:0,y:0,w:PW-CPM.B,h:300}:{x:f.pos==='g'?L:f.pos==='d'?R-190:(L+R)/2-95,y:48,w:190,h:142}; if(!f.fr&&f.pos==='b') pr.y=f.photo==='b'?PH-pr.h:PH-pr.h-48; up=pr.y<=PH-pr.y-pr.h; }
  function head(){ y=y0t?y0t+16.5:pr&&up?pr.y+pr.h+(pr.h>250?36:32):96.5; var y9=y; title(); y+=y-y9>.5&&!C.yd?21:C.yd?16:24.5; }
  if(pr){ HS=!f.fr&&f.photo==='b'?[300,250,205]:[pr.h]; var hh=function(P){ return HS.some(function(h,i){ if(!f.fr&&f.photo==='b'){ pr.h=h; if(!up) pr.y=PH-h; } if(!up) BOT=BOTR=pr.y-14; var d0=doc, p0=probe, r0=REC, k; doc=bkdProbe(doc); probe=true; REC=null; try{ head(); } finally{ doc=d0; probe=p0; REC=r0; } AX=(L+R)/2-.5; k=lay(P,0,hasA); return !!k; }); };
    if(!hh(pages[0])&&pages.length===1&&pages[0].g.length&&pages[0].m.length&&!C.plan){ pages=[{g:pages[0].g,m:[]},{g:[],m:pages[0].m}]; hh(pages[0]); }
    if(REC){ REC.ph={x:pr.x,y:pr.y,w:pr.w,h:pr.h,s:'r',p:1}; REC.cur=null; } if(!probe) CP.pic(doc,F,Object.assign({},f,{fr:pr,ob:{k:'ph'}}),true,1); }
  AX=(L+R)/2-.5; if(!o.notitle) head(); if(!pages[0].g.length&&!pages[0].m.length&&!C.rich.length) thick=true;
  if(pages.length===1){ z=lay(pages[0],0,hasA); if(!z&&!C.plan&&pages[0].g.length&&pages[0].m.length) pages=[{g:pages[0].g,m:[]},{g:[],m:pages[0].m}]; }
  if(o.fit){ content(pages[0],14,12); return {y:y}; }
  for(i=0;i<pages.length;i++){ D=pages[i]; if(i){ newPage(); thick=true; } AX=(L+R)/2-.5; k0=i?lay(D,2,0):z||lay(D,0,hasA); if(!k0) k0=D.g.length&&!D.m.length?[12,10.6,.9]:[14,12,1]; fs=k0[2]; content(D,k0[0],k0[1]); fs=1; if(i===pages.length-1) rich(C.rich);
    if(!i&&C.tb) table(C.tb); if(!i&&hasA){ var za=k0[2]<.9?.92:1, h=argH(za), ya=BOTR-5-h; z0=[14,12,za,22.4]; if(y+10<=ya){ arg(ya,za); done=true; } } }
  if(hasA&&!done){ z0=[14,12,1,22.4]; var h2=argH(1); if(y+14+h2>BOTR+18) newPage(); arg(Math.max(y+14,BOTR-5-h2),1); }
  tag(''); if(REC){ REC.so=0; REC.np=last-FP+1; } hit('end',L,y,R-L,1,{bot:BOT}); return {y:y,pages:last,first:pg,sw:0,solo:false,spl:0,gap:0,side:side};
}

// nom de chaque bloc de la page, et la ou les recettes qu'il montre (pour les modifier)
function cpNames(f){
  var R=BKL_REC, C=f.cp, nm={}, id={}, n=0, m=0, main=f.id||BPE.id, multi=C.subs&&C.subs.length; if(!multi&&C.pages.every(function(p){ return p.g.every(function(g){ return g.main; }); })) multi=0; else multi=1;
  C.pages.forEach(function(p){ p.g.forEach(function(g){ var k=cpK('i',n++); if(nm[k]) nm[k]='Ingrédients (suite)'; else if(multi) nm[k]='Ingrédients : '+(g.main?'Montage':g.t||'Recette'); (id[k]=id[k]||[]).push(g.id||main); }); p.m.forEach(function(B){ if(!B.length) return; var k=cpK('m',m++); if(B.ids&&B.ids.length) nm[k]='Méthode des préparations'; id[k]=(id[k]||[]).concat(B.ids&&B.ids.length?B.ids:[main]); }); });
  id.a=[main]; R.nm=nm; R.rid=id; R.all=[main].concat((C.subs||[]).map(function(s){ return s.id; }));
}
// ── branchements ──
(function(){
  // le style : à côté de « Dossier », dont il garde les réglages généraux
  var i=BKD_L.findIndex(function(s){ return s.k==='ble'; }), o=BKD_L[i], c=Object.assign({},o,{k:'coupe',m:'ble',n:'Coupe de France',d:'Livret de concours : photo en face, bande beige, préparations sur la page',body:'futura',ts:24,sec:null,trav:1,photo:'p',cover:'coupe',pal:{ink:[29,29,27],beige:[240,220,187],alt:[250,245,236],sep:[190,180,164],acc:[29,29,27]}});
  BKD_L.splice(i+1,0,c); BK_STYLES.splice(BK_STYLES.indexOf(o)+1,0,c);
  var _k=bkdTk; bkdTk=function(s){ return s&&s.trav&&s.tn!=='acc'?'':_k.apply(this,arguments); };   // photos laissées telles quelles
  // prix, allergènes, hydratation : absents du livret, à cocher si on les veut
  var _sh=bksShow; bksShow=function(b,k){ if(!CP.bon&&(k==='cost'||k==='alg'||k==='th')&&cpDef(b)) return !!(b.show&&b.show[k]===true); return _sh.apply(this,arguments); };
  var _st=bksSet; bksSet=function(k,v){ var b=bkGet(); if((k==='cost'||k==='alg'||k==='th')&&b.id&&cpDef(b)&&!bk2Frozen()){ b.show=Object.assign({},b.show||{}); b.show[k]=!!v; if(k==='cost'&&v&&b.fiche==='atelier') delete b.fiche; bkSave(b); bksRe0(); return; } return _st.apply(this,arguments); };
  // le bon d'économat garde ses prix
  function bon(fn){ return function(){ CP.bon++; var w=window.FICHE_NOPRICE, b=(arguments[0]&&arguments[0].b)||null; if(b&&cpDef(b)) window.FICHE_NOPRICE=bkFm(b)==='atelier'||!!(b.show&&b.show.cost===false); try{ return fn.apply(this,arguments); } finally{ CP.bon--; window.FICHE_NOPRICE=w; } }; }
  bksDrawBon=bon(bksDrawBon); bksBonRows=bon(bksBonRows);
  // Word : mise en page « Dossier », en vrais textes modifiables
  var _w=bkwCap; bkwCap=function(){ CP.off++; var p; try{ p=_w.apply(this,arguments); }catch(e){ CP.off--; throw e; } return p.then(function(r){ CP.off--; return r; },function(e){ CP.off--; throw e; }); };

  // préparations : sur la page de leur recette, pas en fin de livre
  var _p=bkPdf; bkPdf=function(b,items){ if(!CP.off&&cpDef(b)){ var a=[].slice.call(arguments); a[1]=items.filter(function(x){ return !BK_AUTO[x.id]||bkGetItem(b,x.id); }); CP.pg=0; return _p.apply(this,a); } return _p.apply(this,arguments); };
  var _b=bkFiche; bkFiche=function(b,r,it,pdf){ var f=_b.apply(this,arguments); if(CP.in||CP.off||!cpDef(b)) return f; var t=this; CP.in=1; try{ f.cpm=it&&it.m; f.cp=cpBuild(b,r,f,function(id,m){ return _b.call(t,b,recipes.find(function(x){ return x.id===id; }),{id:id,m:m}); }); }catch(e){ if(window.console) console.warn('fiche',r&&r.name,e); f.cp=null; } finally{ CP.in=0; } return f; };
  var _c=CP.pic=bkdFiche; bkdFiche=function(doc,F,f,first,Z,probe){ if(!cpOn()||!f.cp||f.ob&&f.ob.k==='ph') return _c.apply(this,arguments); return cpFiche(doc,F,f,first,Z,probe,{after:CP.after}); };
  var _z=bkdZoom; bkdZoom=function(doc,F,f){ return cpOn()&&f.cp?1:_z.apply(this,arguments); };
  var _d=ficheDrawPDF; ficheDrawPDF=function(doc,F,f,first){
    if(!cpOn()||!f.cp) return _d.apply(this,arguments); CP.after=0; if(window.BKL_REC&&BPE.on&&(f.id===BPE.id||!f.id)) cpNames(f); var n=doc.getNumberOfPages(), fr=!!(f.ly&&f.ly.b), r;
    if(f.image&&f.photo==='p'){ var bl=0; if(!first&&(n+1)%2===1&&window.FICHE_FACE!==false){ doc.addPage(); bl=1; }   // la photo reste à gauche, la fiche en face
      if(!first) doc.addPage(); bkdPhotoPage(doc,F,f); if(window.BK_HITS&&f.hid) BK_HITS.push(Object.assign({p:doc.getNumberOfPages(),t:'ph',id:f.hid},f.fr?{x:f.fr.x,y:f.fr.y,w:f.fr.w,h:f.fr.h}:window.BKD_PR||{x:0,y:0,w:595.28,h:841.89},{pp:1})); var im=f.image, q=f.fr; f.image=''; f.fr=null; CP.after=1; try{ if(fr) r=bklDraw(doc,F,f,false); else r=cpFiche(doc,F,f,false,1,false,{after:1}); } finally{ f.image=im; f.fr=q; CP.after=0; } BKD_DEC=1+bl; }
    else { if(fr) r=bklDraw(doc,F,f,first); else { BKD_DEC=0; var mg=f.cp.mg, top=0;
        if(mg&&!first&&CP.pg===n&&CP.doc===doc&&!CP.a&&!f.cp.arg.length&&f.cp.pages.length===1&&!(f.image&&f.photo!=='n')){ top=mg>10?Math.max(CP.y+30,mg):CP.y+46; if(cpFiche(doc,F,f,true,1,true,{top:top,pg:n,side:CP.side,fit:1}).y>CPM.PH-58) top=0; }
        r=cpFiche(doc,F,f,first,1,false,top?{top:top,side:CP.side}:{}); if(top) BKD_DEC=-1; } }
    CP.doc=doc; CP.pg=r&&r.y?doc.getNumberOfPages():0; CP.y=r&&r.y||0; CP.side=r&&r.side; CP.a=f.cp.arg.length; return r; };

  // ── pages du livre ──
  var _h=bkdChrome; bkdChrome=function(doc,F,L,R,label,num){ if(!cpOn()) return _h.apply(this,arguments); var n=doc.getCurrentPageInfo?doc.getCurrentPageInfo().pageNumber:1; bksPaper(doc); doc.setFillColor(255,255,255); doc.rect(0,0,CPM.PW,CPM.PH,'F'); if(!label||/^sommaire$/i.test(label)){ if(num) cpNum(doc,F,num,n%2?'r':'l'); return; } cpBand(doc,F,{lab:label,num:num,side:'r',lg:CP.lg}); };
  var _th=bkdTocH; bkdTocH=function(l){ return cpOn()?(l.cat?38.5:12.6):_th.apply(this,arguments); };
  var _t=bkdToc; bkdToc=function(X,list,i){ if(!cpOn()) return _t.apply(this,arguments); var doc=X.doc, F=X.F, P=BK_ST.pal, y=145, ch=bkChaps(X.b); doc.setTextColor.apply(doc,P.ink); doc.setFont(F,'bold'); doc.setFontSize(i?28:42); doc.text(i?'Sommaire (suite)':'Sommaire',228,y); y+=i?10:4;
    list.forEach(function(l,j){ if(l.cat){ var c=ch.find(function(z){ return z.name===l.cat; }); y+=j?18.5:39; doc.setFont(F,'bold'); doc.setFontSize(14); doc.text(c&&c.toc||l.cat,228,y); if(l.go) l.go(228,y-12,300,16); y+=20; return; } if(!j) y+=30; doc.setFont(F,'normal'); doc.setFontSize(10); var n=l.t; while(n.length>4&&doc.getTextWidth(n)>262) n=n.slice(0,-1); if(n!==l.t) n=n.trim()+'…'; cpDot(doc,245,y); doc.text(n,250,y); if(l.p) doc.text(l.p,532,y,{align:'right'}); if(l.go) l.go(243,y-9,290,12.4); y+=12.6; }); };
  function big(doc,F,T,a){ var fs=62, w, r=a*Math.PI/180; doc.setFont(F,'bold'); for(;fs>24;fs-=2){ doc.setFontSize(fs); w=doc.getTextWidth(T); if(w<=(a?470:470)) break; } doc.setTextColor.apply(doc,BK_ST.pal.ink); if(!a){ doc.text(T,CPM.PW/2,CPM.PH*.5+fs*.2,{align:'center'}); return; } doc.text(T,CPM.PW/2-Math.cos(r)*w/2-fs*.1,CPM.PH/2-Math.sin(r)*w/2+fs*.28,{angle:-a}); }
  var _x=bkdSection; bkdSection=function(X,name,recs){ if(!cpOn()) return _x.apply(this,arguments); var doc=X.doc, F=X.F, y=262; bksPaper(doc); doc.setFillColor(255,255,255); doc.rect(0,0,CPM.PW,CPM.PH,'F'); if(name===BK_ANX){ big(doc,F,'Annexes',0); return; }
    doc.setTextColor.apply(doc,BK_ST.pal.ink); doc.setFont(F,'bold'); doc.setFontSize(20); doc.splitTextToSize(String(name),460).slice(0,3).forEach(function(t){ doc.text(t,CPM.PW/2,y,{align:'center'}); y+=24; }); y+=26; doc.setFont(F,'normal'); doc.setFontSize(10); recs.slice(0,34).forEach(function(r){ doc.text(doc.splitTextToSize(r.name,440)[0],CPM.PW/2,y,{align:'center'}); y+=14; }); };
  // texte libre : titre centré, paragraphes justifiés ; t.img page image, t.dg grand titre en travers
  var _q=bk2DrawText; bk2DrawText=function(X,id){ var t=(X.b.texts||[]).find(function(x){ return x.id===id; }), im=t&&cpIm(X.b,t.img), doc=X.doc, F=X.F; if(t&&im){ bksPaper(doc); if(!bksImg(doc,im,0,0,CPM.PW,CPM.PH)){} if(t.num){ var pn=doc.getNumberOfPages(); if(!window.FICHE_NONUM) cpNum(doc,F,pn,pn%2?'r':'l'); } return; } if(!t||!cpOn()) return _q.apply(this,arguments);
    if(t.dg){ bksPaper(doc); big(doc,F,t.title,35); return; } var L=57, R=541, L2=String(t.body||'').replace(/\r/g,'').split('\n'), h=0, y, n0;
    function pg(){ X.chrome('',window.FICHE_NONUM?0:doc.getNumberOfPages()); } pg(); doc.setFont(F,'normal'); doc.setFontSize(10); L2.forEach(function(s){ h+=14*Math.max(1,s.trim()?doc.splitTextToSize(s,R-L).length:1); });
    y=t.y||(h<300?238:h<430?176:h<560?100:61); y+=16; doc.setTextColor.apply(doc,BK_ST.pal.ink); doc.setFont(F,'bold'); doc.setFontSize(20); doc.splitTextToSize(t.title||'',470).forEach(function(s,i){ if(i) y+=24; doc.text(s,CPM.PW/2,y,{align:'center'}); }); y+=t.dy||54;
    function brk(yy){ if(yy<=CPM.PH-52) return yy; X.np(); pg(); doc.setTextColor.apply(doc,BK_ST.pal.ink); doc.setFont(F,st); doc.setFontSize(10); return 72; } var st;
    L2.forEach(function(s){ if(!s.trim()){ y+=14; return; } var hd=/^##\s+/.test(s), bu=/^\s*[-•]\s+/.test(s)&&!hd; st=hd?'bold':'normal'; s=s.replace(/^##\s+/,'').replace(/^\s*[-•]\s+/,function(m){ return bu?'':m; }); doc.setFont(F,st); doc.setFontSize(10); if(bu){ y=brk(y); cpDot(doc,L+4,y); } y=cpPara(doc,s,L+(bu?12:0),y,R-L-(bu?12:0),14,brk); }); };
  // couverture : la photo, la bande, le titre en travers sur une ligne
  var _v=bksCover; bksCover=function(doc,F,b,foot){ var S=BK_ST, CV=bkCov(b); if(!cpOn()||CV.img&&CV.full) return _v.apply(this,arguments); var A=CV.img?[{s:bkdIm(CV.img)||CV.img}]:bkdCovPh(b), P=S.pal, I=bksCoverInfo(b), PW=CPM.PW, PH=CPM.PH, BW=86, bx=PW-BW, bc=bkHex(CV.color)||P.beige, ic=bksDark(bc)?[255,255,255]:P.ink, T=S.title.toUpperCase(), sub=(b.sub||'').trim(), ft=I.foot.replace(/\s+·\s+/g,', ');
    bksPaper(doc); doc.setFillColor(255,255,255); doc.rect(0,0,PW,PH,'F'); var has=A.length&&bksImg(doc,A[0].s,0,0,bx,PH); doc.setFillColor.apply(doc,bc); doc.rect(bx,0,BW,PH,'F'); doc.setTextColor.apply(doc,ic); doc.setFont(F,'bold'); var fs=54, cs, w, L, room=PH-96; for(;fs>22;fs--){ doc.setFontSize(fs); cs=fs*.04; w=doc.getTextWidth(T)+cs*(T.length-1); if(w<=room) break; } L=[T]; if(w>room) for(fs=28;fs>12;fs--){ doc.setFontSize(fs); cs=0; L=bkdBal(doc,T,room); if(L.length<=2) break; } L=L.slice(0,2);
    L.forEach(function(t,i){ doc.text(t,bx+BW/2+fs*.35+(L.length>1?(i-.5)*fs*1.1:0),PH-48,{angle:90,charSpace:cs}); }); bksHit(doc,'bt',bx,48,BW,PH-96,b.title);
    var N=[]; if(I.tag) N.push([I.tag,'bold',16]); if(sub) N.push([sub,'normal',11]); if(ft) N.push([ft,'normal',11]); if(N.length){ var H=26, W=0, Y; N.forEach(function(n){ doc.setFont(F,n[1]); doc.setFontSize(n[2]); n[3]=doc.splitTextToSize(n[0],bx-90); n[3].forEach(function(l){ W=Math.max(W,doc.getTextWidth(l)); }); H+=n[3].length*n[2]*1.42; }); if(has){ doc.setFillColor(255,255,255); doc.rect(0,PH-48-H,W+76,H,'F'); } Y=PH-48-H+13; doc.setTextColor.apply(doc,P.ink); N.forEach(function(n){ doc.setFont(F,n[1]); doc.setFontSize(n[2]); n[3].forEach(function(l){ Y+=n[2]*1.1; doc.text(l,48,Y); Y+=n[2]*.32; }); }); if(sub) bksHit(doc,'bs',40,PH-48-H,W+20,H,b.sub); }
    if(CV.logo) try{ var z=bkImgSize(CV.logo,96,58); doc.addImage(CV.logo,/^data:image\/png/.test(CV.logo)?'PNG':'JPEG',40,40,z.w,z.h,undefined,'FAST'); }catch(e){} };
  BKD_TB.coupe=BKD_TB.ble;
  var _n=bpeNm; bpeNm=function(k){ var N=BPE.on&&!BPE.z&&BPE.R&&BPE.R.nm; return k==='a'&&cpDef(bkGet())?'Argumentation':N&&N[k]?N[k]:_n.apply(this,arguments); };
})();
