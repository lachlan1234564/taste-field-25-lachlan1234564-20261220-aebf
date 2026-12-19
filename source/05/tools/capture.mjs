// Inspect the static files in an isolated local Chrome using only the bundled test driver.
import {startChrome, openTab, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {setTimeout as pause} from 'node:timers/promises';
const browser=startChrome({args:[...CPU_GL,'--disable-backgrounding-occluded-windows','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const output='.taste-skill/check';
await mkdir(output,{recursive:true});
const [file='index',screens='1440x900,390x844',ys='0',name=file,run='']=process.argv.slice(2);
const errors=[];
try{
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Page.bringToFront');
  await tab.call('Emulation.setFocusEmulationEnabled',{enabled:true});
  await tab.call('Runtime.enable');
  await tab.call('Page.enable');
  browser.on(event=>{
    if(event.method==='Runtime.exceptionThrown') errors.push(event.params.exceptionDetails.exception?.description??event.params.exceptionDetails.text);
  });
  const [page,query]=file.split('?');
  for(const size of screens.split(',')){
    const [width,height]=size.split('x').map(Number);
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<601});
    const url=pathToFileURL('site/'+page+'.html').href+(query?'?'+query:'');
    await tab.call('Page.navigate',{url});
    for(let i=0;i<=200;i++){
      if(await tab.evaluate(url=>location.href===url && document.readyState==='complete' && !!document.querySelector('main'),url).catch(()=>false))break;
      if(i===200)throw Error('Could not load '+url);
      await pause(40);
    }
    await tab.evaluate(()=>document.fonts.ready.then(()=>true));
    await pause(170);
    if(run){
      const {exceptionDetails}=await tab.call('Runtime.evaluate',{expression:run,awaitPromise:true});
      if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text);
    }
    for(const y of ys.split(',')){
      await tab.evaluate(y=>{
        if(!Number.isNaN(Number(y)))window.scrollTo(0, Number(y));
        else if(y==='end')window.scrollTo(0,document.body.scrollHeight);
        else document.querySelector(y)?.scrollIntoView({block:'center'});
      },y);
      await pause(240);
      const info=await tab.evaluate(()=>({
        width:document.documentElement.scrollWidth,
        height:document.body.scrollHeight,y:scrollY,
        sections:[...document.querySelectorAll('section')].map(el=>[el.className,Math.round(el.getBoundingClientRect().top+scrollY),Math.round(el.getBoundingClientRect().height)]),
        firstCode:document.querySelector('#code')?.textContent.slice(0,25)
      }));
      const {data}=await tab.call('Page.captureScreenshot',{format:'png'});
      const preview=name+'-'+size+'-'+y.replace(/[^a-z0-9_-]/gi,'')+'.png';
      await writeFile(output+'/'+preview, Buffer.from(data,'base64'));
      console.log(preview,JSON.stringify(info));
    }
  }
  if(errors.length)console.error(errors);
  await tab.close();
} finally { await browser.close(); }
