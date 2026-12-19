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

// ── Excel : feuilles = [{name, cols:[largeurs], rows:[[cellule]]}] ──
// cellule : texte, nombre, ou {v, s} avec s = 'b' (gras), 'h' (titre), 'kg', 'eur', 'beur' (gras €), 'bkg'
var EX_ST={'':0,b:1,h:2,kg:3,eur:4,beur:5,bkg:6,th:7};
function exXlsx(sheets){
  var names={}, ss=sheets.map(function(s,i){ var n=String(s.name||('Feuille '+(i+1))).replace(/[\[\]\*\?\/\\:]/g,' ').slice(0,31).trim()||('Feuille '+(i+1)), k=n, j=2; while(names[k.toLowerCase()]){ k=n.slice(0,28)+' '+(j++); } names[k.toLowerCase()]=1; return {name:k,cols:s.cols||[],rows:s.rows||[]}; });
  function col(i){ var s=''; i++; while(i>0){ var m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; }
  function sheetXml(s){
    var rows=s.rows.map(function(r,ri){
      return '<row r="'+(ri+1)+'">'+r.map(function(c,ci){
        if(c==null||c==='') return '';
        var v=c, st=0; if(typeof c==='object'){ v=c.v; st=EX_ST[c.s||'']||0; }
        var ref=col(ci)+(ri+1);
        if(typeof v==='number'&&isFinite(v)) return '<c r="'+ref+'" s="'+st+'"><v>'+v+'</v></c>';
        return '<c r="'+ref+'" s="'+st+'" t="inlineStr"><is><t xml:space="preserve">'+exX(v)+'</t></is></c>';
      }).join('')+'</row>';
    }).join('');
    var cols=s.cols.length?'<cols>'+s.cols.map(function(w,i){ return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'; }).join('')+'</cols>':'';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+cols+'<sheetData>'+rows+'</sheetData></worksheet>';
  }
  var files=[
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+ss.map(function(s,i){ return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('')+'</Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
    {name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+ss.map(function(s,i){ return '<sheet name="'+exX(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'; }).join('')+'</sheets></workbook>'},
    {name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+ss.map(function(s,i){ return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'; }).join('')+'<Relationship Id="rId'+(ss.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
    {name:'xl/styles.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
      '<numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.000\\ &quot;kg&quot;"/><numFmt numFmtId="165" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts>'+
      '<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts>'+
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2DCBA"/><bgColor indexed="64"/></patternFill></fill></fills>'+
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      '<cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'+
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>'+
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
  ];
  ss.forEach(function(s,i){ files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:sheetXml(s)}); });
  return exZip(files);
}

// ── Word : blocs = {h:1|2, t} | {p, i:italique, b:gras, c:couleur} | {table:{head, rows, w:[largeurs %], right:[n° colonnes à droite], foot}} | {pb:1} ──
function exDocx(blocks,title){
  function run(t,o){ o=o||{}; return '<w:r><w:rPr>'+(o.b?'<w:b/>':'')+(o.i?'<w:i/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/>':'')+'</w:rPr><w:t xml:space="preserve">'+exX(t)+'</w:t></w:r>'; }
  function para(t,o,style,align){ o=o||{}; var lines=String(t==null?'':t).split('\n'); return '<w:p><w:pPr>'+(style?'<w:pStyle w:val="'+style+'"/>':'')+(align?'<w:jc w:val="'+align+'"/>':'')+'</w:pPr>'+lines.map(function(l,i){ return (i?'<w:r><w:br/></w:r>':'')+run(l,o); }).join('')+'</w:p>'; }
  function cell(t,wp,o,right,fill){ return '<w:tc><w:tcPr><w:tcW w:w="'+Math.round(wp*50)+'" w:type="pct"/>'+(fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+fill+'"/>':'')+'</w:tcPr>'+para(t,o,'Tab',right?'right':'')+'</w:tc>'; }
  var body=blocks.map(function(bl){
    if(bl.pb) return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    if(bl.h) return para(bl.t,null,'Heading'+bl.h);
    if(bl.p!=null) return para(bl.p,{i:bl.i,b:bl.b,c:bl.c,sz:bl.sz},null,bl.center?'center':'');
    if(bl.table){
      var T=bl.table, w=T.w, R=T.right||[];
      var tr=function(cells,o,fill){ return '<w:tr>'+cells.map(function(c,i){ return cell(c,w[i],o,R.indexOf(i)>=0,fill); }).join('')+'</w:tr>'; };
      return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D9CFC0"/><w:bottom w:val="single" w:sz="4" w:color="D9CFC0"/><w:insideH w:val="single" w:sz="4" w:color="EDE5D8"/></w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr>'+
        '<w:tblGrid>'+w.map(function(x){ return '<w:gridCol w:w="'+Math.round(x*98.64)+'"/>'; }).join('')+'</w:tblGrid>'+
        (T.head?tr(T.head,{b:true},'F2DCBA'):'')+T.rows.map(function(r){ return r.bold?tr(r.cells,{b:true}):(r.sub?tr(r.cells,{b:true},'FAF4EA'):tr(r.cells||r)); }).join('')+(T.foot?tr(T.foot,{b:true}):'')+'</w:tbl>'+para('');
    }
    return '';
  }).join('');
  var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1021" w:bottom="1134" w:left="1021" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
  var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Poppins" w:hAnsi="Poppins" w:cs="Arial"/><w:sz w:val="20"/><w:color w:val="231F20"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Tab"><w:name w:val="Tableau"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="30" w:after="30"/></w:pPr><w:rPr><w:sz w:val="18"/></w:rPr></w:style></w:styles>';
  return exZip([
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'},
    {name:'docProps/core.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+exX(title||'')+'</dc:title><dc:creator>Économat Pro</dc:creator></cp:coreProperties>'},
    {name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
    {name:'word/styles.xml',data:styles},
    {name:'word/document.xml',data:doc}
  ]);
}
var EX_MIME={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};

// ── contenu : bon ──
function exBonData(o){
  var items=(o.items||[]).map(function(it){ var ing=ingredients.find(function(x){ return x.id===it.ingId; }); return {name:ing?ing.name:'?',cat:ing?ing.cat:'',sup:ing?supName(ing.supplierId):'',qty:Number(it.qty)||0,price:ing?Number(ing.price)||0:0,cost:Number(it.cost)||0,ing:ing||null,uses:it.uses||[]}; });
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
    var rows=[[{v:d.name,s:'h'}],[head],d.notes?[d.notes]:[],[],
      ['Ingrédient','Catégorie','Fournisseur','Quantité','Prix unitaire TTC','Coût TTC','Utilisé pour'].map(function(t){ return {v:t,s:'th'}; })];
    d.items.forEach(function(i){ rows.push([i.name,i.cat,i.sup,{v:+i.qty.toFixed(3),s:'kg'},{v:+i.price.toFixed(2),s:'eur'},{v:+i.cost.toFixed(2),s:'eur'},exUses(i)]); });
    rows.push([{v:'TOTAL',s:'b'},'','',{v:+d.totalWeight.toFixed(3),s:'bkg'},'',{v:+d.totalCost.toFixed(2),s:'beur'}]);
    // par fournisseur
    var by={}; d.items.forEach(function(i){ var k=i.sup||'Sans fournisseur'; (by[k]=by[k]||[]).push(i); });
    var r2=[[{v:d.name+' — par fournisseur',s:'h'}],[]];
    Object.keys(by).sort(function(a,b){ return a.localeCompare(b,'fr'); }).forEach(function(k){
      r2.push([{v:k,s:'th'},{v:'',s:'th'},{v:'',s:'th'}]); var t=0;
      by[k].forEach(function(i){ r2.push([i.name,{v:+i.qty.toFixed(3),s:'kg'},{v:+i.cost.toFixed(2),s:'eur'}]); t+=i.cost; });
      r2.push([{v:'Total '+k,s:'b'},'',{v:+t.toFixed(2),s:'beur'}],[]);
    });
    exSave(exXlsx([{name:'Bon',cols:[30,22,22,13,16,13,40],rows:rows},{name:'Par fournisseur',cols:[34,13,13],rows:r2}]),base+'.xlsx',EX_MIME.xlsx);
  } else {
    var bl=[{h:1,t:d.name},{p:head,c:'8C8C8C'}];
    if(d.notes) bl.push({p:d.notes,i:true});
    bl.push({table:{head:['Ingrédient','Catégorie','Fournisseur','Quantité','Prix unit. TTC','Coût TTC'],w:[30,17,17,12,12,12],right:[3,4,5],
      rows:d.items.map(function(i){ return [i.name,i.cat,i.sup,fQtyNice(i.qty),i.price>0?fEur(i.price):'—',fEur(i.cost)]; }),
      foot:['TOTAL','','',fQtyNice(d.totalWeight),'',fEur(d.totalCost)]}});
    if(d.recipesUsed&&d.recipesUsed.length) bl.push({h:2,t:'Recettes du bon'},{p:d.recipesUsed.map(function(r){ return '• '+(typeof r==='string'?r:(r.name||r.n||'')); }).join('\n')});
    bl.push({p:'Prix indicatifs TTC, calculés à partir des prix du catalogue — Économat Pro',i:true,c:'8C8C8C',sz:16});
    exSave(exDocx(bl,d.name),base+'.docx',EX_MIME.docx);
  }
}

// ── contenu : fiche technique (recette, ou fiche d'un livre) ──
function exProcText(p){ var t=p.text||''; if(!t&&p.html){ var div=document.createElement('div'); div.innerHTML=p.html; t=div.innerText||div.textContent||''; } return String(t).trim(); }
function exAlg(f){ var a=f.allergens; if(!a) return ''; var t=(a.keys||[]).map(algLabel).join(', ')||(a.unknown&&a.unknown.length?'':'Aucun allergène');
  if(a.unknown&&a.unknown.length) t+=(t?'. ':'')+'Non renseignés : '+a.unknown.join(', '); return t; }
function exFicheBlocks(f,np){
  var bl=[{h:1,t:f.name},{p:ficheSubtitle(f),c:'8C8C8C'}];
  f.sections.forEach(function(s){
    if(!s.main) bl.push({h:2,t:'Sous-recette : '+s.title+(s.weight>0?' ('+fQtyNice(s.weight)+')':'')});
    var rows=s.rows.map(function(r){ var c=[r.name+(r.sub?' (sous-recette)':''),r.qty]; if(!np) c.push(r.price,r.noPrice?'—':fEur(r.cost)); return r.sub?{sub:true,cells:c}:c; });
    bl.push({table:{head:np?['Ingrédient','Quantité']:['Ingrédient','Quantité','Prix unit. TTC','Coût TTC'],w:np?[70,30]:[46,18,20,16],right:np?[1]:[1,3],rows:rows,
      foot:s.main?(np?['TOTAL',fQtyNice(s.weight)]:['TOTAL',fQtyNice(s.weight),'',fEur(s.cost)]):null}});
  });
  var al=exAlg(f); if(al) bl.push({h:2,t:'Allergènes'},{p:al});
  if(f.process&&f.process.length){ bl.push({h:2,t:'Procédé'}); f.process.forEach(function(p){ if(f.process.length>1) bl.push({p:p.title,b:true}); bl.push({p:exProcText(p)}); }); }
  return bl;
}
function exFicheRows(f,np){
  var rows=[[{v:f.name,s:'h'}],[ficheSubtitle(f)],[]], hd=np?['Ingrédient','Quantité affichée','Quantité (kg)']:['Ingrédient','Quantité affichée','Quantité (kg)','Prix unitaire TTC','Coût TTC'];
  f.sections.forEach(function(s){
    if(!s.main) rows.push([],[{v:'Sous-recette : '+s.title,s:'b'}]);
    rows.push(hd.map(function(t){ return {v:t,s:'th'}; }));
    s.rows.forEach(function(r){ var kg=typeof r.kg==='number'?r.kg:null; var c=[r.name+(r.sub?' (sous-recette)':''),r.qty,kg!=null?{v:+kg.toFixed(3),s:'kg'}:'']; if(!np) c.push(r.price,r.noPrice?'—':{v:+(r.cost||0).toFixed(2),s:'eur'}); rows.push(c); });
    var t=[{v:s.main?'TOTAL':'Total sous-recette',s:'b'},fQtyNice(s.weight),{v:+(s.weight||0).toFixed(3),s:'bkg'}]; if(!np) t.push('',{v:+(s.cost||0).toFixed(2),s:'beur'}); rows.push(t);
  });
  var al=exAlg(f); if(al) rows.push([],[{v:'Allergènes',s:'b'}],[al]);
  if(f.process&&f.process.length){ rows.push([],[{v:'Procédé',s:'b'}]); f.process.forEach(function(p){ if(f.process.length>1) rows.push([{v:p.title,s:'b'}]); exProcText(p).split('\n').forEach(function(l){ if(l.trim()) rows.push([l.trim()]); }); }); }
  return rows;
}
function exRec(r,fmt){
  var f=ficheData(r);
  if(fmt==='pdf'){ FICHE_CUR=f; ficheDownload(); return; }
  var base='Fiche_'+exFile(f.name);
  if(fmt==='xlsx') exSave(exXlsx([{name:f.name,cols:[36,18,14,22,13],rows:exFicheRows(f,false)}]),base+'.xlsx',EX_MIME.xlsx);
  else exSave(exDocx(exFicheBlocks(f,false),f.name),base+'.docx',EX_MIME.docx);
}

// ── contenu : livre (recettes adaptées, multiplicateurs, mode « atelier ») ──
function exBook(id,fmt){
  var b=bkAll().find(function(x){ return x.id===id; }); if(!b){ toast('Livre introuvable','err'); return; }
  if(fmt==='pdf'){ var keep=BK.cur; BK.cur=id; try{ bookBuild(); } finally { BK.cur=keep; } return; }
  b=bkNorm(b); var items=bkSorted(b); if(!items.length){ toast('Ce livre ne contient aucune recette','err'); return; }
  var np=bkFm(b)==='atelier', w=window.FICHE_NOPRICE, fiches;
  window.FICHE_NOPRICE=np;
  var plan=[];   // pages dans l'ordre du livre : intercalaires, textes, fiches
  try{ fiches=bkWith(b,function(){ var all=bkExpand(b,items), byId={}; all.forEach(function(x){ byId[x.id]=x; }); var lay=bkLayout(b,all), out=[];
      lay.forEach(function(e){ if(e.k==='rec'){ var r=bkR(e.id), it=byId[e.id]; if(r&&it){ var f=ficheData(r,it.m,true); out.push(f); plan.push({f:f}); } }
        else if(e.k==='chap'){ var c=(b.chapters||[]).find(function(x){ return x.id===e.id; }); if(c) plan.push({chap:c.name}); }
        else if(e.k==='text'){ var t=(b.texts||[]).find(function(x){ return x.id===e.id; }); if(t) plan.push({text:t}); }
        else if(e.k==='index'&&typeof bk2Ext==='function'){ var ix=bk2Ext(b,lay,all).index; if(ix) plan.push({index:ix.lines}); } });
      BK_AUTO={}; return out; }); }
  finally { window.FICHE_NOPRICE=w; }
  var title=b.title||'Livre de recettes', base='Livre_'+exFile(title);
  window.FICHE_NOPRICE=np;
  try{
    if(fmt==='xlsx'){
      var sh=[{name:'Sommaire',cols:[40,22,14],rows:[[{v:title,s:'h'}],b.sub?[b.sub]:[],[],['Recette',(b.chapters&&b.chapters.length?'Chapitre':'Catégorie'),'Poids total'].map(function(t){ return {v:t,s:'th'}; })].concat((function(){ var rows=[], cur=''; plan.forEach(function(x){ if(x.chap) cur=x.chap; if(x.f) rows.push([x.f.name,cur||x.f.cat,{v:+(x.f.weight||0).toFixed(3),s:'kg'}]); }); return rows; })())}];
      fiches.forEach(function(f){ sh.push({name:f.name,cols:[36,18,14,22,13],rows:exFicheRows(f,np)}); });
      plan.forEach(function(x){ if(x.index){ var rr=[[{v:'Index',s:'h'}],[]]; x.index.forEach(function(l){ if(l.h) rr.push([],[{v:l.h,s:'th'},{v:'Recettes',s:'th'}]); else rr.push([l.n,(l.names||[]).join(', ')]); }); sh.push({name:'Index',cols:[30,60],rows:rr}); } });
      exSave(exXlsx(sh),base+'.xlsx',EX_MIME.xlsx);
    } else {
      var shop=''; try{ shop=b.cover&&b.cover.shop?(loadProfile().shop||'').trim():''; }catch(e){}
      var bl=[{p:'',sz:40},{h:1,t:title}]; if(b.sub) bl.push({p:b.sub,c:'8C8C8C'}); if(shop) bl.push({p:shop,b:true});
      bl.push({p:fiches.length+' fiche'+(fiches.length>1?'s':''),c:'8C8C8C'},{h:2,t:'Sommaire'},{p:plan.map(function(x){ return x.chap?'\n'+x.chap.toUpperCase():x.text?'· '+(x.text.title||'Texte'):x.index?'· Index':'   '+x.f.name; }).join('\n').replace(/^\n/,'')});
      plan.forEach(function(x){ bl.push({pb:1});
        if(x.f) bl=bl.concat(exFicheBlocks(x.f,np));
        else if(x.chap) bl.push({p:'',sz:60},{h:1,t:x.chap});
        else if(x.index){ bl.push({h:1,t:'Index'}); var rows=[]; x.index.forEach(function(l){ if(l.h){ if(rows.length){ bl.push({table:{w:[40,60],rows:rows}}); rows=[]; } bl.push({h:2,t:l.h.charAt(0)+l.h.slice(1).toLowerCase()}); } else rows.push([l.n,(l.names||[]).join(', ')]); }); if(rows.length) bl.push({table:{w:[40,60],rows:rows}}); }
        else if(x.text){ bl.push({h:1,t:x.text.title||'Texte'}); String(x.text.body||'').replace(/\r/g,'').split(/\n{2,}/).forEach(function(par){ if(/^##\s+/.test(par)) bl.push({h:2,t:par.replace(/^##\s+/,'')}); else if(par.trim()) bl.push({p:par}); }); } });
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
