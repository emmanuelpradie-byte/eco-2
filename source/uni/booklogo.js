// ══ LIVRE : LOGO SUR UN PAPIER FONCÉ ═══════════════════════════════════
// Un logo enregistré avec un fond blanc fait un carré blanc sur le marbre ou le
// ciel. Un logo d'une seule teinte prend l'encre de la page ; un logo en
// couleurs perd seulement son fond blanc. Partout, les marges vides autour du logo
// sont retirées pour qu'il reste lisible. L'image d'origine n'est pas modifiée.
var BKLG={}, BKLG_SZ={};
function bklgMake(src,ink){
  return bkvImg(src).then(function(im){ if(!im) return null; var s=Math.min(1,760/Math.max(im.naturalWidth,im.naturalHeight)), w=Math.max(1,Math.round(im.naturalWidth*s)), h=Math.max(1,Math.round(im.naturalHeight*s)), c=bkvCv(w,h), x=c.getContext('2d',{willReadFrequently:true}), d, a, n=w*h, i, k, B=[], op=0, wh=0; x.imageSmoothingQuality='high'; x.drawImage(im,0,0,w,h); d=x.getImageData(0,0,w,h); a=d.data;
    for(i=0;i<w;i++) B.push(i,(h-1)*w+i); for(i=0;i<h;i++) B.push(i*w,i*w+w-1); B.forEach(function(q){ if(a[q*4+3]<40) op++; else if(Math.min(a[q*4],a[q*4+1],a[q*4+2])>228) wh++; }); if(op+wh<B.length*.9) return null;   // fond de couleur : c'est le logo
    var solid=op<B.length*.5, S=0, M=0, C=0, lo=255; for(i=0;i<n;i++){ k=i*4; if(a[k+3]<120) continue; var mx=Math.max(a[k],a[k+1],a[k+2]), mn=Math.min(a[k],a[k+1],a[k+2]); if(solid&&mn>228) continue; C++; S+=mx-mn; M+=a[k]*.3+a[k+1]*.59+a[k+2]*.11; lo=Math.min(lo,a[k]*.3+a[k+1]*.59+a[k+2]*.11); } if(C<20) return null; S/=C; M/=C;
    var X0=w, Y0=h, X1=0, Y1=0; for(i=0;i<n;i++){ k=i*4; if(a[k+3]<60||solid&&Math.min(a[k],a[k+1],a[k+2])>214) continue; var px=i%w, py=i/w|0; if(px<X0) X0=px; if(px>X1) X1=px; if(py<Y0) Y0=py; if(py>Y1) Y1=py; } if(X1<=X0||Y1<=Y0) return null;
    if(!ink){ if((X1-X0+1)*(Y1-Y0+1)>n*.82) return null; }
    else if(S<34){ if(!solid&&Math.abs(M-(ink[0]*.3+ink[1]*.59+ink[2]*.11))<70) return null; for(i=0;i<n;i++){ k=i*4; var l=a[k]*.3+a[k+1]*.59+a[k+2]*.11, al=solid?Math.max(0,Math.min(1,(246-l)/Math.max(40,246-lo)*1.08)):1; a[k]=ink[0]; a[k+1]=ink[1]; a[k+2]=ink[2]; a[k+3]=Math.round(a[k+3]*al); } }
    else { if(!solid||M<88&&ink[0]*.3+ink[1]*.59+ink[2]*.11>140) return null; var V=new Uint8Array(n), st=[]; B.forEach(function(q){ if(!V[q]&&Math.min(a[q*4],a[q*4+1],a[q*4+2])>228){ V[q]=1; st.push(q); } }); while(st.length){ var q=st.pop(), X=q%w; [X?q-1:-1,X<w-1?q+1:-1,q-w,q+w].forEach(function(z){ if(z>=0&&z<n&&!V[z]&&Math.min(a[z*4],a[z*4+1],a[z*4+2])>228){ V[z]=1; st.push(z); } }); } for(i=0;i<n;i++) if(V[i]) a[i*4+3]=0; }
    x.putImageData(d,0,0); var m=Math.round(Math.max(X1-X0,Y1-Y0)*.02)+1; X0=Math.max(0,X0-m); Y0=Math.max(0,Y0-m); X1=Math.min(w-1,X1+m); Y1=Math.min(h-1,Y1+m); var o=bkvCv(X1-X0+1,Y1-Y0+1); o.getContext('2d').drawImage(c,-X0,-Y0); var u=o.toDataURL('image/png'); BKLG_SZ[u]={w:o.width,h:o.height}; c.width=o.width=1; return u; }).catch(function(){ return null; });
}
(function(){
  function key(src,ink){ return src.length+src.slice(-40)+'|'+(ink?ink.join():''); }
  function lgInk(b,S){ var c=b.cover||{}, L=[]; if(!c.logo||b.print==='n') return L; if(c.img&&c.full) L.push(c.light?[24,22,20]:[255,255,255]); L.push(S&&S.page&&S.print==='c'?S.pal.ink:null); return L; }
  var _y=bksStyle; bksStyle=function(b){ var s=_y.apply(this,arguments), u=s.logo&&s.print!=='n'&&BKLG[key(s.logo,s.page&&s.print==='c'?s.pal.ink:null)]; if(u) s.logo=u; return s; };
  var _x=bkExtImages; bkExtImages=function(b){ var a=arguments, t=this, c=b.cover||{}, L=[]; try{ L=lgInk(b,c.logo&&_y(b)); }catch(e){} return Promise.all(L.map(function(k){ var id=key(c.logo,k); return id in BKLG?0:bklgMake(c.logo,k).then(function(u){ BKLG[id]=u; if(u) BKLG[u]=c.logo; }); })).then(function(){ return _x.apply(t,a); }); };
  var _c=bkCov; bkCov=function(b){ var c=_c.apply(this,arguments), S=BK_ST, u, o=b&&b.cover||{}; if(c.logo&&S&&b.print!=='n'){ u=o.img&&o.full?BKLG[key(c.logo,o.light?[24,22,20]:[255,255,255])]:BKLG[key(c.logo,S.page&&S.print==='c'?S.pal.ink:null)]; if(u) c.logo=u; } return c; };
  var _z=bkImgSize; bkImgSize=function(src,w,h){ var z=BKLG_SZ[src], s; if(!z) return _z.apply(this,arguments); s=Math.min(w/z.w,h/z.h); return {w:z.w*s,h:z.h*s}; };
})();
