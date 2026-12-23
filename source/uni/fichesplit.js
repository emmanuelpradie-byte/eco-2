// ══ FICHE TECHNIQUE D'UNE RECETTE : SOUS-RECETTES À PART ═══════════════
// Quand on regarde ou télécharge une recette (PDF, Word, Excel), chaque
// sous-recette a sa propre fiche, après la recette : ses ingrédients pour
// la quantité utilisée, son procédé, ses allergènes. La recette n'affiche
// qu'une ligne pour la sous-recette, avec « voir p. N » / « fiche plus bas ».
// (Le livre a déjà ce fonctionnement.)
function ficheSplit(rec,mult){
  var main=ficheData(rec,mult>0?mult:1,true), need={}, order=[], names={};
  (function walk(r,m,depth,parent){
    (r.items||[]).forEach(function(it){
      if(it.type==='ingredient'||depth>5) return;
      var sr=recipes.find(function(x){ return x.id===it.refId; }); if(!sr) return;
      var k=(Number(it.qty)||0)*m;
      if(need[sr.id]==null){ need[sr.id]=0; order.push(sr); names[sr.id]=[]; }
      need[sr.id]+=k; if(names[sr.id].indexOf(parent)<0) names[sr.id].push(parent);
      walk(sr,k,depth+1,sr.name);
    });
  })(rec,mult>0?mult:1,0,rec.name);
  main.subs=order.map(function(sr){ var f=ficheData(sr,need[sr.id]||1,true); f.forName=names[sr.id].join(', '); f.isSub=true; return f; });
  return main;
}
(function(){
  var _sub=ficheSubtitle;
  ficheSubtitle=function(f){ var s=_sub.apply(this,arguments); return f&&f.forName?'Sous-recette pour « '+f.forName+' » · '+s:s; };
  // aperçu : la recette, puis chaque sous-recette dans son propre cadre
  var _html=ficheHTML;
  ficheHTML=function(f){
    var h=_html.apply(this,arguments);
    if(!f||!f.subs||!f.subs.length) return h;
    h=h.replace(/<span style="color:#9A9A9A;font-weight:400;font-size:8\.5px">\(sous-recette\)<\/span>/g,'<span style="color:#9A9A9A;font-weight:400;font-size:8.5px">(sous-recette · fiche plus bas)</span>');
    return h+f.subs.map(function(s){ return '<div class="fs-sep">'+ic('layers')+' Sous-recette</div>'+_html(s); }).join('');
  };
  // PDF : une fiche par sous-recette, avec renvoi de page
  ficheDoPDF=function(f){
    try{
      var doc=new window.jspdf.jsPDF({orientation:'portrait',unit:'pt',format:'a4'}), F=bonPdfFonts(doc), refs=[], pageOf={};
      var _sr=window.FICHE_SUBREF; window.FICHE_SUBREF=function(p,x,y,id){ refs.push({p:p,x:x,y:y,id:id}); };
      try{
        ficheDrawPDF(doc,F,f,true);
        (f.subs||[]).forEach(function(s){ pageOf[s.id]=doc.getNumberOfPages()+1; ficheDrawPDF(doc,F,s,false); });
      } finally { window.FICHE_SUBREF=_sr; }
      refs.forEach(function(r){ var p=pageOf[r.id]; if(!p) return; doc.setPage(r.p); doc.setFont(F,'italic'); doc.setFontSize(8.5); doc.setTextColor(110,110,110); doc.text('voir p. '+p,r.x,r.y); });
      doc.save(('fiche_'+(f.name||'recette')).replace(/[^a-z0-9]/gi,'_')+'.pdf');
      toast('Fiche technique téléchargée'+((f.subs||[]).length?' (avec '+f.subs.length+' sous-recette'+(f.subs.length>1?'s':'')+' à part)':''),'ok');
    }catch(e){ console.error(e); toast('Erreur PDF','err'); }
  };
  ficheFromCard=function(id){ var r=recipes.find(function(x){ return x.id===id; }); if(r) ficheShow(ficheSplit(r)); };
  ficheFromEditor=function(mode){
    if(!recItems.length){ toast('Ajoutez au moins un ingrédient','err'); return; }
    var tmp={id:editRecId||'__fiche__', name:document.getElementById('r-name').value.trim()||'Recette', cat:document.getElementById('r-cat').value, sub:(document.getElementById('r-sub')||{}).value||'',
      image:curRecImg||document.getElementById('r-img').value.trim(), notes:document.getElementById('r-notes').value.trim(), notesHtml:(typeof rteGet==='function'?rteGet('r-notes-rte'):''), items:recItems, pcs:(typeof REC_ED!=='undefined'&&REC_ED.pcs)||0, time:(typeof REC_ED!=='undefined'&&REC_ED.time)||0};
    var orig=recipes; recipes=orig.filter(function(x){ return x.id!==tmp.id; }).concat([tmp]);
    var f; try{ f=ficheSplit(tmp); } finally { recipes=orig; }
    if(mode==='pdf'){ FICHE_CUR=f; ficheDownload(); } else ficheShow(f);
  };
  // Word / Excel : la recette, puis une page / une feuille par sous-recette
  var _ex=exRec;
  exRec=function(r,fmt){
    if(fmt==='pdf'){ FICHE_CUR=ficheSplit(r); ficheDownload(); return; }
    var f=ficheSplit(r), base='Fiche_'+exFile(f.name), ids=exSubIds(f.subs);
    if(fmt==='xlsx'){
      var sh=[{name:f.name,cols:exFicheCols(f,false),rows:exFicheRows(f,false,ids)}];
      f.subs.forEach(function(s){ sh.push({name:s.name,cols:exFicheCols(s,false),rows:exFicheRows(s,false,ids)}); });
      exSave(exXlsx(sh),base+'.xlsx',EX_MIME.xlsx);
    } else {
      var bl=exFicheBlocks(f,false,ids);
      f.subs.forEach(function(s){ bl.push({pb:1}); bl=bl.concat(exFicheBlocks(s,false,ids)); });
      exSave(exDocx(bl,f.name),base+'.docx',EX_MIME.docx);
    }
  };
})();
