from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8811/economat-v4.html'); pg.wait_for_timeout(800)
    r=pg.evaluate("""async()=>{
      window.clLive=()=>true; CLOUD.st=CLOUD.st||clFreshState(); CLOUD.st.attDel={}; CLOUD.st.attUp={};
      CLOUD.shared={'x_1':{deleted:false,data:{attachments:[{id:'A1'}]}},'x_2':{deleted:true,data:{attachments:[{id:'A2'}]}}};
      clQueueAttDel('A1'); clQueueAttDel('A2'); clQueueAttDel('A3');
      var q=Object.keys(CLOUD.st.attDel).sort().join(',');
      var calls=[]; window.clFetch=(u,o)=>{calls.push(u); return Promise.resolve(null);}; window.clUpsert=()=>Promise.resolve();
      CLOUD.st.attDel['A1']=1; await clPushAtt();
      return {q:q, calls:calls.join(' '), left:Object.keys(CLOUD.st.attDel).join(',')};
    }""")
    print(r, errs); b.close()
