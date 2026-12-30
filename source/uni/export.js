// ══ TÉLÉCHARGER EN PDF, WORD OU EXCEL ═════════════════════════════════
// Depuis l'accueil, une carte « Télécharger » donne, pour chaque bon, livre
// ou recette, le PDF habituel ou une version Word (.docx) / Excel (.xlsx)
// modifiable. Les fichiers Word et Excel sont fabriqués ici, sans
// bibliothèque à télécharger : ils marchent aussi hors connexion.

// ── petit fichier ZIP (sans compression) : base des formats Word et Excel ──
var EX_CRC=(function(){ var t=new Uint32Array(256); for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function exCrc(b){ var c=0xFFFFFFFF; for(var i=0;i<b.length;i++) c=EX_CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function exUtf8(s){ return new TextEncoder().encode(s); }
function exZip(files){
  var parts=[], central=[], off=0;
  function u16(v){ return [v&255,v>>8&255]; } function u32(v){ return [v&255,v>>8&255,v>>16&255,v>>>24&255]; }
  files.forEach(function(f){
    var name=exUtf8(f.name), data=typeof f.data==='string'?exUtf8(f.data):f.data, crc=exCrc(data);
    var head=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
    parts.push(new Uint8Array(head),name,data);
    central.push(new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off))),name);
    off+=head.length+name.length+data.length;
  });
  var csz=central.reduce(function(s,a){ return s+a.length; },0);
  var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(csz),u32(off),u16(0)));
  var all=parts.concat(central,[end]), n=all.reduce(function(s,a){ return s+a.length; },0), out=new Uint8Array(n), p=0;
  all.forEach(function(a){ out.set(a,p); p+=a.length; });
  return out;
}
function exX(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,''); }
function exFile(name){ return String(name||'document').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'_').replace(/^_+|_+$/g,'').slice(0,60)||'document'; }
function exSave(bytes,name,mime){
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([bytes],{type:mime})); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },4000);
}

// ── couleurs du thème (comme les PDF) ──
function exPal(){ var P=bonPal(); return {ink:bonHex(P.ink),beige:bonHex(P.beige),alt:bonHex(P.alt),sep:bonHex(P.sep),acc:bonHex(P.acc||[30,150,85]),grey:'8C8C8C'}; }
function exImg(d){ var m=/^data:image\/(png|jpe?g);base64,(.+)$/i.exec(String(d||'')); if(!m) return null; var bin=atob(m[2]), u=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return {ext:/png/i.test(m[1])?'png':'jpeg',data:u}; }

// ── Excel : feuilles = [{name, cols:[largeurs], rows:[ligne], band:'FICHE TECHNIQUE'}] ──
// ligne : [cellules] ou {r:[cellules], f:'ink'|'beige'|'alt', ht:hauteur}
// cellule : texte, nombre, ou {v, s} avec s = 'b' (gras), 'h' (titre), 'sub' (gris italique), 'kg', 'eur', 'beur', 'bkg', 'th' (en-tête), 'hd' (rubrique)
function exXlsx(sheets){
  var C=exPal(), names={}, ss=sheets.map(function(s,i){ var n=String(s.name||('Feuille '+(i+1))).replace(/[\[\]\*\?\/\\:]/g,' ').slice(0,31).trim()||('Feuille '+(i+1)), k=n, j=2; while(names[k.toLowerCase()]){ k=n.slice(0,28)+' '+(j++); } names[k.toLowerCase()]=1; return {name:k,cols:s.cols||[],rows:s.rows||[],band:s.band||(s.rows&&s.rows.band)||''}; });
  // polices : 0 normal, 1 gras, 2 titre, 3 blanc gras, 4 gris italique, 5 bandeau, 6 rubrique (accent)
  var FONTS=['<font><sz val="10"/><color rgb="FF'+C.ink+'"/><name val="Poppins"/></font>','<font><b/><sz val="10"/><color rgb="FF'+C.ink+'"/><name val="Poppins"/></font>',
    '<font><b/><sz val="20"/><color rgb="FF'+C.ink+'"/><name val="Poppins"/></font>','<font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Poppins"/></font>',
    '<font><i/><sz val="8.5"/><color rgb="FF'+C.grey+'"/><name val="Poppins"/></font>','<font><b/><sz val="24"/><color rgb="FF'+C.ink+'"/><name val="Poppins"/></font>',
    '<font><b/><sz val="11"/><color rgb="FF'+C.acc+'"/><name val="Poppins"/></font>'];
  FONTS.push('<font><b/><sz val="11"/><color rgb="FF'+C.ink+'"/><name val="Poppins"/></font>');
  // police « Normal » du classeur : elle fixe la largeur des colonnes (7 px par caractère, partout pareil)
  FONTS.unshift('<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>');
  var FILL={'':0,ink:2,beige:3,alt:4};
  var FILLS='<fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+[C.ink,C.beige,C.alt].map(function(c){ return '<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>'; }).join('');
  // bordures : 0 aucune, 1 trait sous le titre (encre), 2 séparateur vertical clair
  var BORDERS='<border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FF'+C.ink+'"/></bottom><diagonal/></border><border><left/><right style="thin"><color rgb="FF'+C.sep+'"/></right><top/><bottom/><diagonal/></border>';
  var SPEC={'':{f:0},b:{f:1},h:{f:2,bd:1},sub:{f:4},kg:{f:0,n:164,al:'right'},eur:{f:0,n:165,al:'right'},beur:{f:1,n:165,al:'right'},bkg:{f:1,n:164,al:'right'},th:{f:3,fill:'ink'},hd:{f:6},h2:{f:7},band:{f:5,fill:'beige',rot:90},r:{f:0,al:'right'},br:{f:1,al:'right'},q:{f:1,al:'right'},qs:{f:1,al:'right',bd:2},ps:{f:0,al:'left',bd:2}}, NF=['#,##0.000\\ "kg"','#,##0.00\\ "€"'];
  function nfId(f){ var i=NF.indexOf(f); if(i<0){ NF.push(f); i=NF.length-1; } return 164+i; }
  var XF=[], XK={};
  function xf(s,fill,nf,wr,ind){ var sp=SPEC[s]||SPEC[''], fmt=nf?nfId(nf):(sp.n||0), fl=sp.fill||fill||'', fo=sp.f; if(fl==='ink') fo=3; else if(fl==='beige'&&fo===0) fo=1;
    var k=s+'|'+fl+'|'+fmt+'|'+(wr||'')+(ind?'i':''); if(XK[k]!=null) return XK[k];
    var al='<alignment'+(sp.rot?' horizontal="center" vertical="center" textRotation="'+sp.rot+'"':(sp.al||ind?' horizontal="'+(sp.al||'left')+'"':'')+(ind?' indent="1"':'')+' vertical="'+(wr==='top'?'top':'center')+'"'+(wr?' wrapText="1"':''))+'/>';
    XF.push('<xf numFmtId="'+fmt+'" fontId="'+(fo+1)+'" fillId="'+FILL[fl]+'" borderId="'+(sp.bd||0)+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"'+(fmt?' applyNumberFormat="1"':'')+'>'+al+'</xf>');
    return XK[k]=XF.length-1; }
  xf('',''); // style 0
  function col(i){ var s=''; i++; while(i>0){ var m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; }
  // largeur d'un texte (pour savoir sur combien de lignes il tient)
  var CX=null; try{ CX=document.createElement('canvas').getContext('2d'); }catch(e){}
  function lines(t,w,sz,bold){ // → texte découpé comme Excel le fera, avec une petite marge
    var out=[]; if(CX) CX.font=(bold?'bold ':'')+(sz*4/3)+'px Poppins, Calibri, sans-serif';
    function tw(x){ return (CX?CX.measureText(x).width:x.length*sz*.75)*1.04; }
    String(t).split('\n').forEach(function(par){ var cur=''; par.split(' ').forEach(function(m){ var n=cur?cur+' '+m:m; if(cur&&tw(n)>w){ out.push(cur); cur=m; } else cur=n; }); out.push(cur); });
    return out;
  }
  function sheetXml(s){
    var nc=Math.max(s.cols.length,1), merges=[], px=s.cols.map(function(w){ return w*7; }), full=px.reduce(function(a,w){ return a+w; },0)-8;
    // un texte seul sur sa ligne (titre, procédé, allergènes) prend toute la largeur du tableau et passe à la ligne ;
    // au-delà de 24 lignes il continue sur la ligne suivante (hauteur maximale d'Excel)
    var SZ={h:20,sub:8.5,hd:11,h2:11}, rows=[];
    s.rows.forEach(function(r){
      r=Array.isArray(r)?{r:r}:r; var c0=r.r[0], v=c0&&typeof c0==='object'?c0.v:c0, st=(c0&&typeof c0==='object'&&c0.s)||'';
      if(r.f==null&&nc>1&&typeof v==='string'&&v&&r.r.length===1){
        var sz=SZ[st]||10, L=lines(v,full,sz,st==='h'||st==='b'||st==='hd'||st==='h2');
        for(var i=0;i<L.length;i+=24){ var part=L.slice(i,i+24); rows.push({r:[{v:L.length>24?part.join(' '):v,s:st}],one:true,ht:Math.max(17,part.length*sz*1.5+(st==='h'||st==='sub'&&rows.length===1?8:3))}); }
      } else rows.push(r);
    });
    // hauteur de la feuille imprimée, à la largeur de la page : le bandeau la remplit, la fiche tient dessus
    var bandCol=s.band?nc+1:-1;
    rows=rows.map(function(r){
      var h=r.ht||(r.f==='ink'||r.f==='beige'?20:17), wr={};
      if(!r.one&&r.f!=='ink'&&r.f!=='beige') r.r.forEach(function(c,ci){ var o=c&&typeof c==='object'?c:{v:c,s:''}; if(typeof o.v==='string'&&o.v&&(!o.s||o.s==='b')&&px[ci]){ var n=lines(o.v,px[ci]-18,10,o.s==='b').length; wr[ci]=n>1; h=Math.max(h,Math.min(405,n*15+2)); } });
      return Object.assign({},r,{ht:h,wr:wr});
    });
    var tot=rows.reduce(function(a,r){ return a+r.ht; },0), pages=0;
    if(s.band){
      var pageH=770/537.7*(full+8+12*7)*.75; pages=tot<=pageH*1.35?1:Math.ceil(tot/pageH);
      while(tot+17<=pages*pageH){ rows.push({r:[],ht:17}); tot+=17; }
    }
    var nr=rows.length, xml='';
    for(var ri=0;ri<nr;ri++){
      var row=rows[ri], cells=row.r.slice(), fill=row.f||'', h=row.ht;
      var out='', isTitle=cells[0]&&typeof cells[0]==='object'&&cells[0].s==='h';
      var width=(fill||isTitle)?nc:cells.length;
      if(row.one&&nc>1) merges.push('A'+(ri+1)+':'+col(nc-1)+(ri+1));
      for(var ci=0;ci<Math.max(width,cells.length);ci++){
        var c=cells[ci], v=c, st='', nf='';
        if(c!=null&&typeof c==='object'){ v=c.v; st=c.s||''; nf=c.nf||''; }
        if(isTitle&&ci>0) st='h';
        var x=xf(st,fill,nf,row.one?(ri<2?'mid':'top'):(row.wr&&row.wr[ci]?'mid':''),!row.one&&!isTitle), ref=col(ci)+(ri+1);
        if(v==null||v===''){ if(fill||isTitle||(st&&st!=='')) out+='<c r="'+ref+'" s="'+x+'"/>'; continue; }
        if(typeof v==='number'&&isFinite(v)) out+='<c r="'+ref+'" s="'+x+'"><v>'+v+'</v></c>';
        else out+='<c r="'+ref+'" s="'+x+'" t="inlineStr"><is><t xml:space="preserve">'+exX(v)+'</t></is></c>';
      }
      if(s.band){ var bx=xf('band'), ref2=col(bandCol)+(ri+1); out+=ri===0?'<c r="'+ref2+'" s="'+bx+'" t="inlineStr"><is><t>'+exX(s.band)+'</t></is></c>':'<c r="'+ref2+'" s="'+bx+'"/>'; }
      xml+='<row r="'+(ri+1)+'" ht="'+h.toFixed(1)+'" customHeight="1">'+out+'</row>';
    }
    if(s.band) merges.push(col(bandCol)+'1:'+col(bandCol)+nr);
    var cw=s.cols.slice(); if(s.band){ cw.push(2,10); }
    var cols=cw.length?'<cols>'+cw.map(function(w,i){ return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'; }).join('')+'</cols>':'';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="17"/>'+cols+'<sheetData>'+xml+'</sheetData>'+
      (merges.length?'<mergeCells count="'+merges.length+'">'+merges.map(function(m){ return '<mergeCell ref="'+m+'"/>'; }).join('')+'</mergeCells>':'')+
      '<pageMargins left="0.5" right="0.3" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="'+pages+'"/></worksheet>';
  }
  var sheetXmls=ss.map(sheetXml);
  var files=[
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+ss.map(function(s,i){ return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('')+'</Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
    {name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+ss.map(function(s,i){ return '<sheet name="'+exX(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'; }).join('')+'</sheets></workbook>'},
    {name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+ss.map(function(s,i){ return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'; }).join('')+'<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
    {name:'xl/styles.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
      '<numFmts count="'+NF.length+'">'+NF.map(function(f,i){ return '<numFmt numFmtId="'+(164+i)+'" formatCode="'+exX(f)+'"/>'; }).join('')+'</numFmts>'+
      '<fonts count="'+FONTS.length+'">'+FONTS.join('')+'</fonts><fills count="5">'+FILLS+'</fills><borders count="3">'+BORDERS+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      '<cellXfs count="'+XF.length+'">'+XF.join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
  ];
  sheetXmls.forEach(function(x,i){ files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:x}); });
  return exZip(files);
}

// ── police du PDF (Poppins) incluse dans le fichier Word, brouillée comme le demande le format ──
function exFonts(){
  if(typeof BON_FONTS==='undefined') return null; var out={files:[],rels:'',xml:''};
  [['regular','Regular'],['bold','Bold'],['italic','Italic']].forEach(function(f,i){
    if(!BON_FONTS[f[0]]) return; var bin=atob(BON_FONTS[f[0]]), u=new Uint8Array(bin.length), j; for(j=0;j<bin.length;j++) u[j]=bin.charCodeAt(j);
    var hex='8E5A1C3D4B2F4E6A9C7D1A2B3C4D5E6'+i, key=[]; for(j=0;j<16;j++) key.push(parseInt(hex.substr(30-2*j,2),16));
    for(j=0;j<32;j++) u[j]^=key[j%16];
    out.files.push({name:'word/fonts/font'+(i+1)+'.odttf',data:u});
    out.rels+='<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font'+(i+1)+'.odttf"/>';
    out.xml+='<w:embed'+f[1]+' r:id="rId'+(i+1)+'" w:fontKey="{'+hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')+'}"/>';
  });
  return out.files.length?out:null;
}

// ── Word, même présentation que le PDF : bandeau du thème à droite avec son titre vertical,
// titres soulignés, tableaux à en-tête foncé, lignes alternées, numéro de page.
// blocs : {page:'FICHE TECHNIQUE', num:true} (nouvelle page avec ce bandeau) | {title, sub, img} | {h:1|2, t} | {hd:t} (rubrique couleur accent)
//         | {p, i, b, c, sz, center} | {table:{head, rows, w:[%], right:[col], foot}} (ligne {sub/band:true, cells}) | {pb:1}
function exDocx(blocks,title,opt){
  opt=opt||{}; var C=exPal(), EMU=12700, media=[], rels={doc:[],hdr:{}}, nId=10;
  function addMedia(part,img){ var m=exImg(img); if(!m) return null; var n='image'+(media.length+1)+'.'+m.ext; media.push({name:'word/media/'+n,data:m.data,ext:m.ext}); var id='rIdM'+media.length; (part==='doc'?rels.doc:(rels.hdr[part]=rels.hdr[part]||[])).push('<Relationship Id="'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+n+'"/>'); return id; }
  function anchor(x,y,w,h,inner,behind,rel){ nId++; return '<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="'+(behind?1:3)+'" behindDoc="'+(behind?1:0)+'" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="'+(rel||'page')+'"><wp:posOffset>'+Math.round(x*EMU)+'</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>'+Math.round(y*EMU)+'</wp:posOffset></wp:positionV><wp:extent cx="'+Math.round(w*EMU)+'" cy="'+Math.round(h*EMU)+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="'+nId+'" name="Objet '+nId+'"/><wp:cNvGraphicFramePr/>'+inner+'</wp:anchor>'; }
  function picXml(id,w,h){ return '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="image"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+id+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+Math.round(w*EMU)+'" cy="'+Math.round(h*EMU)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>'; }
  // bandeau : rectangle couleur du thème sur toute la hauteur, texte vertical
  function bandXml(label,part){
    var PW=595.28, PH=841.89, BAND=539, BW=PW-BAND, sz=label==='FICHE TECHNIQUE'?64:/^(INDEX|SOMMAIRE)$/.test(label)?48:label.length>12?48:label.length>9?56:64;
    var txt='<w:txbxContent><w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>'+(label?'<w:r><w:rPr><w:b/><w:color w:val="'+C.ink+'"/><w:sz w:val="'+sz+'"/></w:rPr><w:t>'+exX(label)+'</w:t></w:r>':'')+'</w:p></w:txbxContent>';
    var shape='<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+Math.round(BW*EMU)+'" cy="'+Math.round(PH*EMU)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="'+C.beige+'"/></a:solidFill><a:ln><a:noFill/></a:ln></wps:spPr><wps:txbx>'+txt+'</wps:txbx><wps:bodyPr rot="0" vert="vert270" wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr" anchorCtr="0"><a:noAutofit/></wps:bodyPr></wps:wsp></a:graphicData></a:graphic>';
    var vml='<w:pict><v:rect style="position:absolute;margin-left:'+BAND+'pt;margin-top:0;width:'+BW.toFixed(2)+'pt;height:'+PH+'pt;z-index:-251658240;mso-position-horizontal-relative:page;mso-position-vertical-relative:page" fillcolor="#'+C.beige+'" stroked="f"><v:textbox style="layout-flow:vertical;mso-layout-flow-alt:bottom-to-top" inset="0,0,0,0">'+txt+'</v:textbox></v:rect></w:pict>';
    var out='<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>'+anchor(BAND,0,BW,PH,shape,true)+'</w:drawing></mc:Choice><mc:Fallback>'+vml+'</mc:Fallback></mc:AlternateContent></w:r>';
    if(typeof BON_CREST!=='undefined'&&BON_CREST){ var id=addMedia(part,BON_CREST); if(id) out+='<w:r><w:drawing>'+anchor(BAND+(BW-44)/2,18,44,44*219/260,picXml(id,44,44*219/260))+'</w:drawing></w:r>'; }
    if(typeof BON_CMARK!=='undefined'&&BON_CMARK){ var id2=addMedia(part,BON_CMARK); if(id2) out+='<w:r><w:drawing>'+anchor(BAND+(BW-36)/2,63,36,36,picXml(id2,36,36))+'</w:drawing></w:r>'; }
    return out;
  }
  var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" mc:Ignorable="wps"';
  var headers=[], hdrOf={};
  function hdrFor(label){ if(hdrOf[label]!=null) return hdrOf[label]; var n=headers.length+1, part='header'+n; headers.push({part:part,xml:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr '+NS+'><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>'+bandXml(label,part)+'</w:p></w:hdr>'}); return hdrOf[label]=n; }
  var footNum='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr '+NS+'><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:color w:val="'+C.grey+'"/><w:sz w:val="18"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="'+C.grey+'"/><w:sz w:val="18"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:color w:val="'+C.grey+'"/><w:sz w:val="18"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="'+C.grey+'"/><w:sz w:val="18"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:color w:val="'+C.grey+'"/><w:sz w:val="18"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
  var footNone='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr '+NS+'><w:p/></w:ftr>';
  function sectPr(sec){ var h=hdrFor(sec.label||''); return '<w:sectPr><w:headerReference w:type="default" r:id="rIdH'+h+'"/><w:footerReference w:type="default" r:id="'+(sec.num?'rIdF1':'rIdF2')+'"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="1660" w:bottom="1000" w:left="800" w:header="0" w:footer="500" w:gutter="0"/></w:sectPr>'; }
  function run(t,o){ o=o||{}; return '<w:r><w:rPr>'+(o.b?'<w:b/>':'')+(o.i?'<w:i/>':'')+(o.caps?'<w:caps/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/>':'')+'</w:rPr><w:t xml:space="preserve">'+exX(t)+'</w:t></w:r>'; }
  function para(t,o,style,align,extra){ o=o||{}; var lines=String(t==null?'':t).split('\n'); return '<w:p><w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+(extra||'')+(align?'<w:jc w:val="'+align+'"/>':'')+'</w:pPr>'+lines.map(function(l,i){ return (i?'<w:r><w:br/></w:r>':'')+run(l,o); }).join('')+'</w:p>'; }
  // {t, n} : texte suivi d'une petite note grise (« · 12 % »)
  function cell(t,wp,o,right,fill,sepR){ var note=t&&typeof t==='object'?run('  '+t.n,{c:C.grey,sz:16}):''; if(note) t=t.t; return '<w:tc><w:tcPr><w:tcW w:w="'+Math.round(wp*50)+'" w:type="pct"/>'+(sepR?'<w:tcBorders><w:right w:val="single" w:sz="4" w:color="'+C.sep+'"/></w:tcBorders>':'')+(fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+para(t,o,'Tab',right?'right':'').replace(/<\/w:p>$/,function(){ return note+'</w:p>'; })+'</w:tc>'; }
  function fill0(f){ return f===C.ink||f===C.beige; }   // ligne d'en-tête, de rubrique ou de total
  var secs=[], cur={label:opt.page||'',num:opt.num!==false,body:''}; secs.push(cur);
  blocks.forEach(function(bl){
    if(bl.page!=null){ if(!cur.body){ cur.label=bl.page; cur.num=bl.num!==false; } else { cur={label:bl.page,num:bl.num!==false,body:''}; secs.push(cur); } return; }
    var x='';
    if(bl.pb){ if(cur.body){ cur={label:cur.label,num:cur.num,body:''}; secs.push(cur); } return; }
    else if(bl.title!=null){
      var im=bl.img&&addMedia('doc',bl.img), pic=im?'<w:r><w:drawing>'+anchor(505-46-40,30,46,46,picXml(im,46,46),false,'margin')+'</w:drawing></w:r>':'';
      x='<w:p><w:pPr><w:pStyle w:val="Titre"/></w:pPr>'+pic+run(bl.title)+'</w:p>'+(bl.sub?para(bl.sub,{i:true,c:C.grey,sz:17},null,null,'<w:spacing w:before="180" w:after="80"/>'):'');
    }
    else if(bl.cover){ var cv=bl.cover, cc=cv.color||C.ink, rule='<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="1" w:color="'+cc+'"/></w:pBdr><w:spacing w:before="0" w:after="0"/><w:ind w:left="1600" w:right="1600"/></w:pPr></w:p>';
      var il=function(img,w0){ var m=exImg(img); if(!m) return ''; var id=addMedia('doc',img); var r=(cv[img===cv.img?'imgH':'logoH']||1)/(cv[img===cv.img?'imgW':'logoW']||1), w=w0, h=Math.min(w*r,img===cv.img?260:90); w=h/r; nId++; return '<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="200"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+Math.round(w*EMU)+'" cy="'+Math.round(h*EMU)+'"/><wp:docPr id="'+nId+'" name="Image '+nId+'"/>'+picXml(id,w,h)+'</wp:inline></w:drawing></w:r></w:p>'; };
      x=(cv.logo?il(cv.logo,90):para('',null,null,null,'<w:spacing w:before="1200"/>'))+(cv.img?il(cv.img,300):para('',null,null,null,'<w:spacing w:before="2600"/>'))+rule+
        para(cv.title,{b:true,sz:56,c:cc},null,'center','<w:spacing w:before="280" w:after="80"/>')+(cv.sub?para(cv.sub,{c:C.grey,sz:22},null,'center'):'')+'<w:p><w:pPr><w:spacing w:after="280"/></w:pPr></w:p>'+rule+
        (cv.shop?para(cv.shop,{b:true,sz:24},null,'center','<w:spacing w:before="400"/>'):'')+para(cv.foot||'',{c:C.grey,sz:16},null,'center','<w:spacing w:before="'+(cv.img?600:3400)+'"/>'); }
    else if(bl.toc){ x=bl.toc.map(function(l){ return l.hd?para(l.hd,{b:true,c:C.acc,caps:true,sz:18},null,null,'<w:keepNext/><w:spacing w:before="220" w:after="40"/>'):para(l.t,{i:!!l.i,sz:19},null,null,'<w:pBdr><w:bottom w:val="dotted" w:sz="4" w:space="1" w:color="'+C.sep+'"/></w:pBdr><w:spacing w:before="40" w:after="40"/><w:ind w:left="'+(l.i?0:160)+'"/>'); }).join(''); }
    else if(bl.space) x='<w:p><w:pPr><w:spacing w:before="'+bl.space+'" w:after="0"/></w:pPr></w:p>';
    else if(bl.h===1) x=para(bl.t,null,'Titre',bl.center?'center':'');
    else if(bl.h) x=para(bl.t,null,'Heading2');
    else if(bl.hd!=null) x=para(bl.hd,{b:true,c:C.acc,caps:true,sz:20},null,null,'<w:keepNext/><w:spacing w:before="200" w:after="60"/>');
    else if(bl.p!=null) x=para(bl.p,{i:bl.i,b:bl.b,c:bl.c,sz:bl.sz},null,bl.center?'center':'',bl.tight?'<w:spacing w:before="0" w:after="0" w:line="260" w:lineRule="atLeast"/>':'');
    else if(bl.table){
      var T=bl.table, w=T.w, R=T.right||[], k=0;
      var BC=T.bold||[], FT=!!T.fiche, tr=function(cells,o,fill,hdr,hh){ return '<w:tr><w:trPr><w:cantSplit/>'+(FT?'<w:trHeight w:val="'+(hh||334)+'" w:hRule="atLeast"/>':'')+(hdr?'<w:tblHeader/>':'')+'</w:trPr>'+cells.map(function(c,i){ var oo=o||(BC.indexOf(i)>=0?{b:true}:null); if(FT&&!hdr&&!fill0(fill)) oo=Object.assign({sz:i>=2?17:19},oo||{}); return cell(c,w[i],oo,R.indexOf(i)>=0,fill,!fill0(fill)&&i<cells.length-1&&i>0); }).join('')+'</w:tr>'; };
      x='<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="'+(FT?0:40)+'" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="'+(FT?0:40)+'" w:type="dxa"/><w:right w:w="'+(FT?120:90)+'" w:type="dxa"/></w:tblCellMar></w:tblPr>'+
        '<w:tblGrid>'+w.map(function(z){ return '<w:gridCol w:w="'+Math.round(z*94.46)+'"/>'; }).join('')+'</w:tblGrid>'+
        (T.head?tr(T.head,{b:true,c:'FFFFFF',sz:17},C.ink,true,380):'')+
        T.rows.map(function(r){ if(r.band){ k=0; return tr(r.cells,{b:true,caps:true,sz:17},C.beige); } if(r.bold||r.total) return tr(r.cells,{b:true,c:'FFFFFF',sz:18},C.ink); if(r.sub) return tr(r.cells,{b:true},(k++%2)?C.alt:''); return tr(r.cells||r,null,(k++%2)?C.alt:''); }).join('')+
        (T.foot?tr(T.foot,{b:true,c:'FFFFFF',sz:FT?19:18},C.ink,false,420):'')+'</w:tbl>'+para('',null,null,null,'<w:spacing w:after="60"/>');
    }
    cur.body+=x;
  });
  var body=secs.map(function(sc,i){ var b=sc.body||'<w:p/>'; if(i===secs.length-1) return b+sectPr(sc); return b+'<w:p><w:pPr>'+sectPr(sc)+'</w:pPr></w:p>'; }).join('');
  var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+body+'</w:body></w:document>';
  var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Poppins" w:hAnsi="Poppins" w:cs="Arial"/><w:sz w:val="19"/><w:color w:val="'+C.ink+'"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Titre"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="6" w:color="'+C.ink+'"/></w:pBdr><w:spacing w:before="0" w:after="40" w:line="240" w:lineRule="auto"/><w:ind w:right="'+'0'+'"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="48"/><w:color w:val="'+C.ink+'"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="60"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/><w:color w:val="'+C.ink+'"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Tab"><w:name w:val="Tableau"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="17"/></w:rPr></w:style></w:styles>';
  var FN=exFonts(), docRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
    headers.map(function(h,i){ return '<Relationship Id="rIdH'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="'+h.part+'.xml"/>'; }).join('')+
    '<Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/><Relationship Id="rIdF2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>'+(FN?'<Relationship Id="rIdFT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/><Relationship Id="rIdST" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>':'')+rels.doc.join('')+'</Relationships>';
  var files=[
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>'+(FN?'<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>':'')+'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'+
      headers.map(function(h){ return '<Override PartName="/word/'+h.part+'.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'; }).join('')+
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'},
    {name:'docProps/core.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+exX(title||'')+'</dc:title><dc:creator>Économat Pro</dc:creator></cp:coreProperties>'},
    {name:'word/_rels/document.xml.rels',data:docRels},
    {name:'word/styles.xml',data:styles},
    {name:'word/document.xml',data:doc},
    {name:'word/footer1.xml',data:footNum},{name:'word/footer2.xml',data:footNone}
  ];
  headers.forEach(function(h){ files.push({name:'word/'+h.part+'.xml',data:h.xml}); var r=rels.hdr[h.part]; if(r) files.push({name:'word/_rels/'+h.part+'.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+r.join('')+'</Relationships>'}); });
  media.forEach(function(m){ files.push({name:m.name,data:m.data}); });
  if(FN){
    files.push({name:'word/fontTable.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:font w:name="Poppins"><w:altName w:val="Calibri"/><w:charset w:val="00"/><w:family w:val="auto"/><w:pitch w:val="variable"/>'+FN.xml+'</w:font></w:fonts>'},
      {name:'word/_rels/fontTable.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+FN.rels+'</Relationships>'},
      {name:'word/settings.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:embedTrueTypeFonts/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>'});
    files=files.concat(FN.files);
  }
  return exZip(files);
}
var EX_MIME={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};

// ── contenu : bon ──
function exBonData(o){
  var items=(o.items||[]).map(function(it){ var ing=bonIng(o,it,ingredients.find(function(x){ return x.id===it.ingId; })); return {name:ing?ing.name:'?',cat:ing?ing.cat:'',sup:ing?supName(ing.supplierId):'',qty:Number(it.qty)||0,price:ing?Number(ing.price)||0:0,cost:Number(it.cost)||0,ing:ing||null,uses:it.uses||[]}; });
  items.sort(function(a,b){ return String(a.cat).localeCompare(String(b.cat),'fr')||a.name.localeCompare(b.name,'fr'); });
  return {id:o.id,name:o.name||'Bon',date:o.date,notes:o.notes||'',status:o.status,recipesUsed:o.recipesUsed||[],image:o.image||'',items:items,
    totalCost:items.reduce(function(s,i){ return s+i.cost; },0),totalWeight:items.reduce(function(s,i){ return s+i.qty; },0)};
}
function exUses(it){ return (it.uses||[]).map(function(u){ return u.n; }).filter(function(n,i,a){ return n&&a.indexOf(n)===i; }).join(', '); }
function exBon(o,fmt){
  var d=exBonData(o), base='Bon_'+exFile(d.name)+'_'+(d.date||'');
  if(fmt==='pdf'){ toast('Génération du PDF…','info'); withJsPDF(function(){ doPDF(d); }); return; }
  var head=[(d.status==='validated'?'Validé':'Brouillon'),'N° '+String(d.id).slice(-6).toUpperCase(),d.date?fDate(d.date):''].filter(Boolean).join(' · ');
  if(fmt==='xlsx'){
    var rows=[[{v:d.name,s:'h'}],[{v:head,s:'sub'}],d.notes?[{v:d.notes,s:'sub'}]:[],[],
      {f:'ink',r:['Ingrédient','Catégorie','Fournisseur','Quantité','Prix unitaire TTC','Coût TTC','Utilisé pour'].map(function(t,i){ return {v:t,s:i>=3&&i<=5?'br':'b'}; })}];
    var cat=null, k=0;
    d.items.forEach(function(i){ if(i.cat!==cat){ cat=i.cat; k=0; rows.push({f:'beige',r:[String(cat||'Sans catégorie').toUpperCase()]}); }
      rows.push({f:(k++%2)?'alt':'',r:[i.name,i.cat,i.sup,{v:+i.qty.toFixed(3),s:'kg'},{v:+i.price.toFixed(2),s:'eur'},{v:+i.cost.toFixed(2),s:'eur'},exUses(i)]}); });
    rows.push({f:'ink',r:[{v:'TOTAL',s:'b'},'','',{v:+d.totalWeight.toFixed(3),s:'bkg'},'',{v:+d.totalCost.toFixed(2),s:'beur'},'']});
    rows.push([],[{v:'Prix indicatifs TTC, calculés à partir des prix du catalogue — Économat Pro',s:'sub'}]); rows.band='ÉCONOMAT';
    // par fournisseur
    var by={}; d.items.forEach(function(i){ var k=i.sup||'Sans fournisseur'; (by[k]=by[k]||[]).push(i); });
    var r2=[[{v:d.name+' — par fournisseur',s:'h'}],[]]; r2.band='ÉCONOMAT';
    Object.keys(by).sort(function(a,b){ return a.localeCompare(b,'fr'); }).forEach(function(k){
      r2.push({f:'ink',r:[{v:k,s:'b'},{v:'Quantité',s:'br'},{v:'Coût TTC',s:'br'}]}); var t=0, n=0;
      by[k].forEach(function(i){ r2.push({f:(n++%2)?'alt':'',r:[i.name,{v:+i.qty.toFixed(3),s:'kg'},{v:+i.cost.toFixed(2),s:'eur'}]}); t+=i.cost; });
      r2.push({f:'beige',r:[{v:'Total '+k,s:'b'},'',{v:+t.toFixed(2),s:'beur'}]},[]);
    });
    exSave(exXlsx([{name:'Bon',cols:[30,22,22,13,16,13,40],rows:rows},{name:'Par fournisseur',cols:[34,13,13],rows:r2}]),base+'.xlsx',EX_MIME.xlsx);
  } else {
    var bl=[{page:'ÉCONOMAT'},{title:d.name,sub:head,img:d.image}];
    if(d.notes) bl.push({p:d.notes,i:true});
    var cat2=null, brow=[]; d.items.forEach(function(i){ if(i.cat!==cat2){ cat2=i.cat; brow.push({band:true,cells:[cat2||'Sans catégorie','','','','','']}); } brow.push([i.name,i.sup||'—',fQtyNice(i.qty),i.price>0?fEur(i.price)+' / kg':'—',bonCostLabel(i)]); });
    brow=brow.map(function(r){ return r.band?{band:true,cells:r.cells.slice(0,5)}:r; });
    bl.push({table:{head:['Ingrédients','Fournisseur','Quantité','Prix unit. TTC','Coût TTC'],w:[36,22,14,15,13],right:[2,4],bold:[2,4],
      rows:brow,
      foot:['TOTAL','',fQtyNice(d.totalWeight),'',fEur(d.totalCost)]}});
    if(d.recipesUsed&&d.recipesUsed.length) bl.push({h:2,t:'Recettes du bon'},{p:d.recipesUsed.map(function(r){ return '• '+(typeof r==='string'?r:(r.name||r.n||'')); }).join('\n')});
    bl.push({p:'Prix indicatifs TTC, calculés à partir des prix du catalogue — Économat Pro',i:true,c:'8C8C8C',sz:16});
    exSave(exDocx(bl,d.name),base+'.docx',EX_MIME.docx);
  }
}

// ── contenu : fiche technique (recette, ou fiche d'un livre) ──
function exProcText(p){ var t=p.text||''; if(!t&&p.html){ var div=document.createElement('div'); div.innerHTML=p.html; t=div.innerText||div.textContent||''; } return String(t).trim(); }
// allergènes : mêmes phrases que le PDF [{t, b|i}]
function exAlg(f){ var a=f.allergens; if(!a) return []; var k=a.keys||[], u=a.unknown||[], L=[{t:k.length?k.map(algLabel).join(', '):(u.length?'—':'Aucun des 14 allergènes réglementaires.'),b:!!k.length}];
  if(f.inBook) return L;   // livre : signalés dans le contrôle, pas sur la page
  if(u.length) L.push({t:'Non renseignés pour : '+u.join(', ')+'.',i:true});
  if((a.auto||[]).length) L.push({t:'Déduits automatiquement, à vérifier : '+a.auto.join(', ')+'.',i:true});
  return L; }
// subs : fiches de sous-recettes présentes dans le même document {id:1}
function exFicheBlocks(f,np,subs){
  var bl=[{page:'FICHE TECHNIQUE'},{title:f.name,sub:f.subt||ficheSubtitle(f),img:f.image}], rows=[], m=f.sections[0]||{};
  if(f.cols&&f.cols.length){ var T=exColsRows(f,np); bl.push({table:{fiche:true,head:T.head,w:T.head.map(function(_,i){ return i?56/(T.head.length-1):44; }),right:T.head.slice(1).map(function(_,i){ return i+1; }),bold:[T.b],rows:T.rows.map(function(c){ return {cells:c}; }),foot:T.foot}}); }
  else {
  f.sections.forEach(function(s,si){
    // comme le PDF : le nom et le poids ne sont pas répétés en haut, le total est en bas
    if(si>0){ var bt='Sous-recette : '+s.title, bw=s.weight>0?fQtyNice(s.weight):'Q.S.'; rows.push({band:true,cells:np?[bt,bw]:[bt,'','',bw]}); }
    s.rows.forEach(function(r){ var see=r.sub&&subs&&subs[r.id], nm=r.name+(r.sub?(np&&see?' (sous-recette, voir sa fiche)':' (sous-recette)'):''), c=[r.pct?{t:nm,n:r.pct}:nm,r.qty]; if(!np) c.push(see?'voir sa fiche':r.noPrice?'—':r.price,fiC(r)); rows.push(c); });
  });
  bl.push({table:{fiche:true,head:np?['Ingrédients','Quantité']:['Ingrédients','Quantité','Prix unit. TTC','Coût TTC'],w:np?[70,30]:[43,17.3,19.7,20],right:np?[1]:[1,3],bold:np?[1]:[1,3],rows:rows,
    foot:np?['TOTAL',fQtyNice(m.weight)]:['TOTAL',fQtyNice(m.weight),'',fiT(m,f.cost!=null?f.cost:m.cost)]}});
  }
  if(!np) bl.push({p:'Prix indicatifs TTC, calculés à partir des prix du catalogue.'+(fiNote(f)?' '+fiNote(f):''),i:true,c:'8C8C8C',sz:15});
  var al=f.noAlg?[]:exAlg(f); if(al.length){ bl.push({h:2,t:'Allergènes'}); al.forEach(function(l){ bl.push({p:l.t,b:l.b,i:l.i,c:l.i?'8C8C8C':'',sz:l.i?17:18,tight:true}); }); }
  if(f.process&&f.process.length){ bl.push({h:2,t:'Procédé'}); f.process.forEach(function(p){ if(f.process.length>1) bl.push({p:p.title,b:true}); exProcText(p).split(/\n+/).forEach(function(l){ if(l.trim()) bl.push({p:l.trim(),c:'3B3536',sz:18,tight:true}); }); }); }
  return bl;
}
// « 3,9 kg » → nombre 3,9 au format « kg » : même affichage que le PDF, et Excel peut calculer avec
function exNum(t,st){ var m=/^(-?\d[\d\s\u00a0\u202f]*(?:,\d+)?)\s*(\D.*)?$/.exec(String(t||'').trim()); if(!m) return {v:t,s:st}; var n=m[1].replace(/[\s\u00a0\u202f]/g,''), d=(n.split(',')[1]||'').length; return {v:Number(n.replace(',','.')),s:st,nf:'#,##0'+(d?'.'+'0'.repeat(d):'')+(m[2]?'" '+m[2].trim().replace(/"/g,'')+'"':'')}; }
function exFicheCols(f,np){ return f.cols&&f.cols.length?[40].concat(exColsRows(f,np).head.slice(1).map(function(){ return 16; })):np?(f.bp?[60,20,10]:[68,22]):f.bp?[37,14,17,13,9]:[40,15,19,16]; }
function exFicheRows(f,np,subs){
  if(f.cols&&f.cols.length) return exColsSheet(f,np);
  var rows=[[{v:f.name,s:'h'}],[{v:f.subt||ficheSubtitle(f),s:'sub'}],[]], hd=np?['Ingrédients','Quantité']:['Ingrédients','Quantité','Prix unit. TTC','Coût TTC'], m=f.sections[0]||{}, bp=!!f.bp&&(m.rows||[]).some(function(r){ return r.pct; });
  if(bp) hd.push('% farine');
  rows.push({f:'ink',r:hd.map(function(t,i){ return {v:t,s:i===0||i===2&&!np?'b':'br'}; })});
  f.sections.forEach(function(s,si){
    if(si>0) rows.push({f:'beige',r:[{v:('Sous-recette : '+s.title).toUpperCase(),s:'b'},exNum(s.weight>0?fQtyNice(s.weight):'Q.S.','br')]});
    s.rows.forEach(function(r,i){ var see=r.sub&&subs&&subs[r.id], c=[r.name+(r.sub?(np&&see?' (sous-recette, voir sa feuille)':' (sous-recette)'):''),exNum(r.qty,np?'q':'qs')];
      if(!np) c.push(see?{v:'voir sa feuille',s:'ps'}:r.noPrice?{v:'—',s:'ps'}:Object.assign(exNum(r.price),{s:'ps'}),r.noPrice?{v:'—',s:'br'}:{v:+(r.cost||0).toFixed(2),s:'beur'});
      if(bp) c.push({v:r.pct||'',s:'r'}); rows.push({f:i%2?'alt':'',r:c}); });
  });
  var t=[{v:'TOTAL',s:'b'},exNum(fQtyNice(m.weight),'br')]; if(!np) t.push('',{v:+((f.cost!=null?f.cost:m.cost)||0).toFixed(2),s:'beur'}); if(bp) t.push(''); rows.push({f:'ink',r:t});
  if(!np) rows.push([{v:'Prix indicatifs TTC, calculés à partir des prix du catalogue.'+(fiNote(f)?' '+fiNote(f):''),s:'sub'}]);
  var al=f.noAlg?[]:exAlg(f); if(al.length){ rows.push([],[{v:'Allergènes',s:'h2'}]); al.forEach(function(l){ rows.push([{v:l.t,s:l.i?'sub':l.b?'b':''}]); }); }
  if(f.process&&f.process.length){ rows.push([],[{v:'Procédé',s:'h2'}]); f.process.forEach(function(p){ if(f.process.length>1) rows.push([{v:p.title,s:'b'}]); exProcText(p).split('\n').forEach(function(l){ if(l.trim()) rows.push([l.trim()]); }); }); }
  rows.band='FICHE TECHNIQUE';
  return rows;
}
function exSubIds(list){ var o={}; list.forEach(function(x){ o[x.id]=1; }); return o; }
function exRec(r,fmt){
  var f=ficheData(r);
  if(fmt==='pdf'){ FICHE_CUR=f; ficheDownload(); return; }
  var base='Fiche_'+exFile(f.name);
  if(fmt==='xlsx') exSave(exXlsx([{name:f.name,cols:exFicheCols(f,false),rows:exFicheRows(f,false)}]),base+'.xlsx',EX_MIME.xlsx);
  else exSave(exDocx(exFicheBlocks(f,false),f.name),base+'.docx',EX_MIME.docx);
}

// ── contenu : livre (recettes adaptées, multiplicateurs, mode « atelier ») ──
function exBook(id,fmt){
  var b=bkAll().find(function(x){ return x.id===id; }); if(!b){ toast('Livre introuvable','err'); return; }
  if(fmt==='pdf'){ var keep=BK.cur; BK.cur=id; try{ bookBuild(); } finally { BK.cur=keep; } return; }
  b=bkNorm(b); var items=bkSorted(b); if(!items.length){ toast('Ce livre ne contient aucune recette','err'); return; }
  var np=bkFm(b)==='atelier'||!bksShow(b,'cost'), w=window.FICHE_NOPRICE, fiches;
  window.FICHE_NOPRICE=np;
  var plan=[];   // pages dans l'ordre du livre : intercalaires, textes, fiches
  try{ fiches=bkWith(b,function(){ var all=bkExpand(b,items), byId={}; all.forEach(function(x){ byId[x.id]=x; }); var lay=bkLayout(b,all), out=[];
      lay.forEach(function(e){ if(e.k==='rec'){ var r=bkR(e.id), it=byId[e.id]; if(r&&it){ var f=bkFiche(b,r,it); f.subt=ficheSubtitle(f); out.push(f); plan.push({f:f}); } }
        else if(e.k==='fam'||e.k==='anx') plan.push({chap:e.id||BK_ANX});
        else if(e.k==='cmd') plan.push({grid:bksCmdRows(b,lay)});
        else if(e.k==='bon') plan.push({grid:bksBonRows(b)});
        else if(e.k==='chap'){ var c=(b.chapters||[]).find(function(x){ return x.id===e.id; }); if(c) plan.push({chap:c.name}); }
        else if(e.k==='text'){ var t=(b.texts||[]).find(function(x){ return x.id===e.id; }); if(t) plan.push({text:t}); }
        else if(e.k==='index'&&typeof bk2Ext==='function'){ var ix=bk2Ext(b,lay,all).index; if(ix) plan.push({index:ix.lines}); } });
      BK_AUTO={}; return out; }); }
  finally { window.FICHE_NOPRICE=w; }
  var title=b.title||'Livre de recettes', base='Livre_'+exFile(title), ids=exSubIds(fiches);
  window.FICHE_NOPRICE=np;
  try{
    if(fmt==='xlsx'){
      var srows=[[{v:title,s:'h'}],b.sub?[{v:b.sub,s:'sub'}]:[],[],{f:'ink',r:[{v:'Recette',s:'b'},{v:(b.chapters&&b.chapters.length?'Chapitre':'Catégorie'),s:'b'},{v:'Poids total',s:'br'}]}];
      (function(){ var cur='', k=0; plan.forEach(function(x){ if(x.chap){ cur=x.chap; k=0; srows.push({f:'beige',r:[{v:x.chap.toUpperCase(),s:'b'}]}); } if(x.f) srows.push({f:(k++%2)?'alt':'',r:[x.f.name,cur||x.f.cat,{v:+(x.f.weight||0).toFixed(3),s:'kg'}]}); }); })();
      srows.band='SOMMAIRE';
      var sh=[{name:'Sommaire',cols:[48,26,16],rows:srows}];
      fiches.forEach(function(f){ sh.push({name:f.name,cols:exFicheCols(f,np),rows:exFicheRows(f,np,ids)}); });
      plan.forEach(function(x){ if(!x.index) return; var rr=[[{v:'Index',s:'h'}]]; rr.band='INDEX'; bk2IdxGroups(x.index).forEach(function(g){ rr.push([],[{v:g.h,s:'hd'}],{f:'ink',r:[{v:g.col,s:'b'},{v:'Recettes',s:'b'}]}); g.rows.forEach(function(l,k){ rr.push({f:k%2?'alt':'',r:[l[0],l[1]||'—']}); }); }); sh.push({name:'Index',cols:[31,59],rows:rr}); });
      plan.forEach(function(x){ if(!x.grid) return; var G=x.grid, rr=[[{v:G.title,s:'h'}]].concat(G.info?[[{v:G.info,s:'sub'}]]:[],[[]],[{f:'ink',r:G.head.map(function(h,i){ return {v:h,s:i&&!(G.txt&&G.txt.indexOf(i)>=0)?'br':'b'}; })}],G.rows.map(function(r,i){ return {f:i%2?'alt':'',r:r.map(function(c,j){ return j&&!(G.txt&&G.txt.indexOf(j)>=0)?exNum(c,'r'):c; })}; }),[{f:'ink',r:G.foot.map(function(h,i){ return i?exNum(h,'br'):{v:h,s:'b'}; })}]); rr.band=G.title.toUpperCase(); sh.push({name:G.title,cols:G.xw||[40].concat(G.head.slice(1).map(function(){ return 22; })),rows:rr}); });
      exSave(exXlsx(sh),base+'.xlsx',EX_MIME.xlsx);
    } else {
      var shop=''; try{ shop=b.cover&&b.cover.shop?(loadProfile().shop||'').trim():''; }catch(e){}
      var CV=bkCov(b), who=''; try{ who=(loadProfile().name||'').trim(); }catch(e){}
      var bl=[{page:'',num:false},{cover:{title:title,sub:b.sub||'',shop:shop,color:CV.color?String(CV.color).replace('#','').toUpperCase():'',img:CV.img,imgW:CV.imgW,imgH:CV.imgH,logo:CV.logo,logoW:CV.logoW,logoH:CV.logoH,
        foot:fiches.length+' recette'+(fiches.length>1?'s':'')+(who?' · '+who:'')+' · '+new Date().toLocaleDateString('fr-FR')}}];
      var toc=[]; plan.forEach(function(x){ if(x.chap) toc.push({hd:x.chap}); else if(x.text) toc.push({t:x.text.title||'Texte',i:true}); else if(x.index) toc.push({t:'Index',i:true}); else if(x.f) toc.push({t:x.f.name}); });
      bl.push({page:'SOMMAIRE'},{h:1,t:'Sommaire',center:true},{toc:toc}); var chn=0;
      plan.forEach(function(x){
        if(x.f) bl=bl.concat(exFicheBlocks(x.f,np,ids));
        else if(x.chap){ chn++; bl.push({page:''},{space:4200},{p:'PARTIE '+chn,b:true,c:'8C8C8C',center:true,sz:20},{p:x.chap,b:true,sz:60,center:true}); }
        else if(x.grid){ var G=x.grid; bl.push({page:G.title.toUpperCase()},{h:1,t:G.title}); if(G.info) bl.push({p:G.info}); bl.push({table:{fiche:true,head:G.head,w:G.w||G.head.map(function(_,i){ return i?56/(G.head.length-1):44; }),right:G.head.slice(1).map(function(_,i){ return i+1; }).filter(function(i){ return !G.txt||G.txt.indexOf(i)<0; }),bold:[0],rows:G.rows.map(function(c){ return {cells:c}; }),foot:G.foot}}); }
        else if(x.index){ bl.push({page:'INDEX'},{h:1,t:'Index'}); bk2IdxGroups(x.index).forEach(function(g){ bl.push({hd:g.h},{table:{head:[g.col,'Recettes'],w:[34,66],rows:g.rows.map(function(l){ return [l[0],l[1]||'—']; })}}); }); }
        else if(x.text){ bl.push({page:''},{h:1,t:x.text.title||'Texte'}); String(x.text.body||'').replace(/\r/g,'').split(/\n{2,}/).forEach(function(par){ var ls=par.split('\n'); while(ls.length&&/^##\s+/.test(ls[0])){ bl.push({h:2,t:ls.shift().replace(/^##\s+/,'')}); } if(ls.join('').trim()) bl.push({p:ls.join('\n')}); }); } });
      exSave(exDocx(bl,title),base+'.docx',EX_MIME.docx);
    }
  } finally { window.FICHE_NOPRICE=w; }
}

// ── carte « Télécharger » de l'accueil ──
var EXH={tab:'bon',q:''};
function exHomeList(){
  var q=EXH.q.trim(), L=[];
  if(EXH.tab==='bon'){ L=orders.slice().sort(function(a,b){ return String(b.date||'').localeCompare(String(a.date||''))||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
    if(q) L=L.filter(function(o){ var n=o.name||''; return ecoScore(n,ecoNorm(n+' '+(o.date?fDate(o.date):'')),ecoWords(q))>=0; });
    return L.map(function(o){ return {id:o.id,name:o.name||'Bon',meta:(o.date?fDate(o.date)+' · ':'')+(o.items||[]).length+' article'+((o.items||[]).length>1?'s':'')+' · '+fEur(orderCost(o))}; }); }
  if(EXH.tab==='livre'){ L=bkAll().slice().sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
    if(q) L=L.filter(function(b){ var n=b.title||''; return ecoScore(n,ecoNorm(n+' '+(b.sub||'')),ecoWords(q))>=0; });
    return L.map(function(b){ var n=(b.items||[]).length; return {id:b.id,name:b.title||'Livre sans titre',meta:n+' recette'+(n>1?'s':'')+(b.sub?' · '+b.sub:'')}; }); }
  L=recipes.filter(function(r){ return !r._imp; }).slice().sort(function(a,b){ return String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')); });
  if(q) L=ecoRank(L.filter(function(r){ return ecoMatchRec(r,q); }),q,'rec');
  return L.map(function(r){ return {id:r.id,name:r.name,meta:(r.cat||'')+(recWeight(r.id)>0?' · '+fQtyNice(recWeight(r.id)):'')}; });
}
function exHomePaint(){
  var el=document.getElementById('h-dl'); if(!el) return;
  var lock=EXH.tab==='livre'&&typeof bkUnlocked==='function'&&!bkUnlocked();
  var all=lock?[]:exHomeList(), L=all.slice(0,EXH.q?12:5);
  var tabs=[['bon','Bons'],['livre','Livres'],['rec','Recettes']];
  el.innerHTML='<div class="hc-h">'+ic('download')+' Télécharger<span class="sp"></span><small class="exh-f">PDF · Word · Excel</small></div>'+
    '<div class="exh-tabs" role="tablist">'+tabs.map(function(t){ return '<button type="button" role="tab" aria-selected="'+(EXH.tab===t[0])+'" class="exh-t'+(EXH.tab===t[0]?' on':'')+'" onclick="EXH.tab=\''+t[0]+'\';EXH.q=\'\';exHomePaint()">'+t[1]+'</button>'; }).join('')+'</div>'+
    (lock?'<div class="hc-empty">Le Livre demande son code. <button type="button" class="lnk" onclick="bkCodeAsk(function(){ exHomePaint(); })">Saisir le code</button></div>':
    '<label class="cn-srch exh-s"><input id="exh-q" type="search" placeholder="Rechercher…" value="'+esc(EXH.q)+'" oninput="EXH.q=this.value;exHomeRows()" autocomplete="off" enterkeyhint="search">'+ic('search')+'</label><div id="exh-rows"></div>');
  if(!lock) exHomeRows();
}
function exHomeRows(){
  var box=document.getElementById('exh-rows'); if(!box) return;
  var all=exHomeList(), L=all.slice(0,EXH.q?12:5), k=EXH.tab;
  var fn=k==='bon'?'exBon(orders.find(function(o){return o.id===\'ID\'}),\'F\')':k==='livre'?'exBook(\'ID\',\'F\')':'exRec(recipes.find(function(r){return r.id===\'ID\'}),\'F\')';
  function btn(id,f,lab,cls){ return '<button type="button" class="exh-b '+cls+'" onclick="'+fn.replace(/ID/g,id).replace('F',f)+'" aria-label="'+lab+'" title="'+lab+'">'+(f==='pdf'?'PDF':f==='docx'?'Word':'Excel')+'</button>'; }
  box.innerHTML=L.length?L.map(function(x){
    return '<div class="exh-r"><div class="exh-n"><b>'+esc(x.name)+'</b><small>'+esc(x.meta)+'</small></div><div class="exh-bs">'+
      btn(x.id,'pdf','PDF de « '+x.name+' »','pdf')+btn(x.id,'docx','Word de « '+x.name+' »','doc')+btn(x.id,'xlsx','Excel de « '+x.name+' »','xls')+'</div></div>';
  }).join('')+(all.length>L.length?'<div class="exh-more">'+(all.length-L.length)+' autre'+(all.length-L.length>1?'s':'')+' : utilise la recherche</div>':'')
  :'<div class="hc-empty">'+(EXH.q?'Rien trouvé':k==='bon'?'Aucun bon pour l’instant':k==='livre'?'Aucun livre pour l’instant':'Aucune recette pour l’instant')+'</div>';
}
(function(){
  var _h=renderHome;
  renderHome=function(){
    var r=_h.apply(this,arguments);
    try{
      var after=document.getElementById('h-recrec');
      if(after&&!document.getElementById('h-dl')) after.insertAdjacentHTML('afterend','<div class="cw h-card" id="h-dl"></div>');
      var a=document.activeElement, keep=a&&a.id==='exh-q';
      exHomePaint();
      if(keep){ var i=document.getElementById('exh-q'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } }
    }catch(e){ if(window.console) console.warn(e); }
    return r;
  };
})();
