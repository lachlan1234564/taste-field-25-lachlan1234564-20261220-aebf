import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
const specs = process.argv.slice(2);
const browser = startChrome({args:CPU_GL});
const pause = ms => new Promise(resolve=>setTimeout(resolve,ms));
mkdirSync('checks/views',{recursive:true});
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Runtime.enable');
  await tab.call('Page.enable');
  browser.on(({method,params})=>{if(method==='Runtime.exceptionThrown')console.error(params.exceptionDetails.exception?.description)});
  for(const spec of specs){
    const [page='index',view='1440x900',to='0',query='',action='',tag=''] = spec.split(':');
    const [width,height=900]=view.split('x').map(Number);
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=600});
    await tab.call('Page.navigate',{url:pathToFileURL('site/'+page+'.html').href+(query?'?'+query:'')});
    await pause(170);
    const info = await tab.evaluate(async ({to,action})=>{
      await document.fonts.ready;
      if(action)for(const selector of action.split('~'))document.querySelector(selector)?.click();
      if(/^\d+$/.test(to))window.scrollTo(0,Number(to));
      else if(to!=='full')document.querySelector(to)?.scrollIntoView({block:'center'});
      const h=document.documentElement.scrollHeight;
      return {w:document.documentElement.scrollWidth,h,y:scrollY,selected:document.querySelector('[data-response-code]')?.textContent?.slice(0,54)};
    },{to,action});
    await pause(335);
    const capture={format:'jpeg',quality:94,captureBeyondViewport:to==="full"};
    if(to==='full')capture.clip={x:0,y:0,width,height:info.h,scale:1};
    const img=await tab.call('Page.captureScreenshot',capture);
    const name='checks/views/'+[page,width,to.replace(/[^a-z0-9]/gi,''),tag].filter(v=>v!=='').join('-')+'.jpg';
    writeFileSync(name,Buffer.from(img.data,'base64'));
    console.log(name,info);
  }
  await tab.close();
} finally {await browser.close()}
