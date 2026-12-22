const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file:///home/user/Zerojobupdate/docs/qr/poster.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'/home/user/Zerojobupdate/docs/qr/qr-poster.png'});
await p.pdf({path:'/home/user/Zerojobupdate/docs/qr/qr-poster.pdf',width:'1080px',height:'1350px',printBackground:true,pageRanges:'1'});await b.close();})();
