// End-to-end local tests. Run from the workspace with Node 22+ and Chrome.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {staticHandler, listenLocal} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';

const run = promisify(execFile);
const root = '/support/help/rill/';
const serve = staticHandler('site');
const requests = [];
const server = createServer((req,res)=>{
  requests.push([req.method,req.url]);
  if (!req.url.startsWith(root)) {res.writeHead(404); res.end('Out of scope'); return;}
  req.url = '/' + req.url.slice(root.length);
  serve(req,res);
});
const port = await listenLocal(server,0);
const httpBase = 'http://127.0.0.1:'+port+root;
const fileBase = pathToFileURL('site/').href;
const chrome = startChrome({args:CPU_GL});
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
const text = name => readFileSync(name,'utf8');
const fixtures = Object.fromEntries(['exports','roles'].map(key=>[key,{
  source:text('inputs/'+key+'.html'),
  json:text('site/api/help.example.org/'+key+'.json').trimEnd(),
  markdown:text('site/api/help.example.org/'+key+'.md').trimEnd()
}]));
const errors = [];
let checks=0;
function equal(actual,expected,what) {assert.deepEqual(actual,expected,what);checks++;}
function ok(value,what) {assert.ok(value,what);checks++;}
try {
  await chrome.ready;
  const tab=await openTab(chrome);
  const at = tab.evaluate;
  await tab.call('Runtime.enable');
  await tab.call('Network.enable');
  await tab.call('Page.enable');
  await tab.call('Fetch.enable');
  chrome.on(({method,params,sessionId})=>{
    if (sessionId!==tab.sessionId) return;
    if (method==='Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if (method==='Fetch.requestPaused') {
      const address=params.request.url;
      if (address.startsWith(httpBase)||address.startsWith(fileBase)||address.startsWith('data:')) {
        tab.call('Fetch.continueRequest',{requestId:params.requestId}).catch(()=>{});
      } else {
        errors.push('Unexpected request '+address);
        tab.call('Fetch.failRequest',{requestId:params.requestId,errorReason:'BlockedByClient'}).catch(()=>{});
      }
    }
    if (method==='Network.responseReceived' && params.response.status>=400) errors.push('HTTP '+params.response.status+' for '+params.response.url);
  });
  // Intercept writes inside the temporary page to avoid changing the system clipboard.
  await tab.call('Page.addScriptToEvaluateOnNewDocument',{source:
    'window.copiedText = ""; Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.copiedText=text}}});'
  });
  const click = selector=>at(s=>document.querySelector(s).click(),selector);
  const value = selector=>at(s=>document.querySelector(s).textContent,selector);
  const attr = (selector,k)=>at(([s,k])=>document.querySelector(s).getAttribute(k),[selector,k]);
  const shown = selector=>at(s=>!!document.querySelector(s)?.getClientRects().length,selector);
  const fill = (selector,content)=>at(([s,content])=>{
    const input=document.querySelector(s);input.value=content;input.dispatchEvent(new Event('input',{bubbles:true}));
  },[selector,content]);
  async function ready(address) {
    const end=Date.now()+35_000;
    while(Date.now()<end){
      await sleep(50);
      try {
        if (await at(url=>document.readyState==='complete'&&location.href===url&&Boolean(window.RillUI),address)) {
          await at(async()=>{await document.fonts.ready;});
          return;
        }
      } catch {}
    }
    const context=await at(()=>[location.href,document.readyState,Boolean(window.RillUI)]);
    throw Error('Page did not finish loading '+address+' '+JSON.stringify({context,errors,recent:requests.slice(-10)}));
  }
  async function navigate(address){
    await tab.call('Page.navigate',{url:address});
    await ready(address);
  }
  async function follow(selector){
    const href=await at(s=>document.querySelector(s).href,selector);
    await click(selector);
    await ready(href);
  }
  const actualJS=async code=>{
    const answer=await tab.call('Runtime.evaluate',{expression:code,returnByValue:true});
    if (answer.exceptionDetails) throw Error(answer.exceptionDetails.text);
    return answer.result.value;
  };
  async function checkClipboard(selector){
    await at(()=>{window.copiedText=null;});
    await click(selector);
    return await at(()=>window.copiedText);
  }
  async function checkAPI(base,page,format){
    const record=fixtures[page];
    const key = page+' '+format;
    const expected=record[format];
    await click('[data-format='+format+']');
    await click('#run');
    equal(await value('[data-response-code]'),expected,key+' displayed');
    equal(await checkClipboard('[data-copy=response]'),expected,key+' copied');
    equal(await value('[data-status]'),'200 OK','success status');
    equal(await value('[data-charge]'),'1 credit','one page');
    equal(await shown('.missing-note'),page==='roles','missing fields note');
    await click('#request-tab');
    await click('[data-language=js]');
    const code=await checkClipboard('#request-panel [data-copy=request]');
    equal(code,await value('[data-request-code]'),'JS request is copied exactly');
    ok(code.includes('https://help.example.org/'+page)&&code.includes('format: "'+format+'"'),'contains chosen URL and format');
    const jsResult=await actualJS(code);
    equal(jsResult,format==='json'?JSON.parse(expected):expected,'copied JavaScript returns same response');
    await click('[data-language=curl]');
    const curl=await checkClipboard('#request-panel [data-copy=request]');
    equal(curl,await value('[data-request-code]'),'cURL copied exactly');
    const suffix='api/help.example.org/'+page+(format==='markdown'?'.md':'.json');
    const url = base + suffix;
    equal(curl,"curl --fail --silent --show-error \\\n  '"+url+"'",'cURL uses actual subfolder or file path');
    const payload=(await run('curl',['-q','--noproxy','*','--fail','--silent','--show-error',url],{timeout:6000})).stdout;
    equal(payload.trimEnd(),expected,key+' cURL file content');
    await click('#source-tab');
    await click('[data-source-mode=html]');
    equal(await value('[data-original-html]'),record.source,'exact original HTML');
    await click('[data-source-mode=page]');
    equal(await value('.sample-text h3'),JSON.parse(record.json).title,'original article title');
    await click('#response-tab');
    if (page==='roles'&&format==='json') {
      await click('.null[data-inspect=description]');
      ok(await shown('dialog[open]'),'missing description opens');
      equal(await value('#field-value'),'"description": null','null description');
      equal(await value('#field-source'),record.source.match(/<head>[\s\S]+?<\/head>/)[0],'head proves missing value');
      await click('[data-field=updated]');
      equal(await value('#field-value'),'"updated": null','null updated');
      await click('#inspect-source');
      ok(await shown('.original-code'),'links through to raw source');
      await click('#response-tab');
    }
  }
  async function checkPricing() {
    const cases = [
      ['0','$0.00','0','0'],['1','$0.00','1','0'],['499','$0.00','499','0'],
      ['500','$0.00','500','0'],['501','$0.002','500','1'],['502','$0.004','500','2'],
      ['505','$0.01','500','5'],['1,000','$1.00','500','500'],['2500','$4.00','500','2,000'],
      ['10,000','$19.00','500','9,500'],['100000','$199.00','500','99,500'],
      ['999999999999999','$1,999,999,999,998.998','500','999,999,999,999,499']
    ];
    for (const [pages,price,free,paid] of cases) {
      await fill('#page-count',pages);
      equal(await value('[data-total]'),price,pages+' page cost');
      equal(await value('[data-free]'),free,'included count for '+pages);
      equal(await value('[data-paid]'),paid,'paid count for '+pages);
      equal(await shown('#count-error'),false,'valid number');
    }
    for (const bad of ['','  ','0.9','-10','5e4','99,1','1000000000000000','USD','<img>']) {
      await fill('#page-count',bad);
      equal(await shown('#count-error'),true,'invalid number error');
      equal(await value('[data-total]'),'—','no misleading price for '+bad);
      equal(await value('[data-paid]'),'—','no stale paid count');
    }
    await click('[data-count="500"]');
    await click('#add');
    equal(await value('[data-total]'),'$0.002','exact first paid page');
    await click('#subtract');
    equal(await value('[data-total]'),'$0.00','reverse boundary');
    await fill('#page-count','2500');
  }

  for(const base of [fileBase,httpBase]){
    const start=checks;
    const file=base===fileBase;
    const width=file?390:1440,height=file?844:900;
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:file});
    await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:file?'dark':'light'},
      {name:'prefers-reduced-motion',value:file?'reduce':'no-preference'}]});
    await navigate(base+'index.html');
    equal(await value('[data-response-code]'),fixtures.exports.json,'initial sample');
    for(const page of ['exports','roles']){
      await click('.combo-toggle');await click('#option-'+page);
      for(const format of ['json','markdown']) await checkAPI(base,page,format);
    }
    await click('#source-tab');
    await click('[data-source-mode=page]');
    await click('[data-source-link=exports]');
    equal(await value('.sample-text h3'),'Export your workspace','follow local article link');
    await click('[data-source-link=roles]');
    equal(await value('.sample-text h3'),'Account roles','reverse local article link');
    await fill('#sample-page','https://other.example.org/nope');
    await click('#run');
    equal(await value('[data-status]'),'404','unknown page');
    equal(await value('[data-charge]'),'0 credits','unavailable page is free');
    await fill('#sample-page','');
    await click('#run');
    equal(await value('[data-status]'),'400','missing input');
    await click('[data-choose=exports]');
    equal(await value('[data-status]'),'200 OK','one step recovery');
    await click('[data-step=reply]');
    const copyReply=await checkClipboard('[data-copy=reply]');
    ok(fixtures.exports.source.includes(copyReply)&&copyReply.includes('24 hours'),'literal excerpt copied');
    for(const page of ['roles','exports']) {
      await click('.combo-toggle');await click('#option-'+page);
      for(const choice of [0,1,2]){
        await at(i=>{const s=document.querySelector('#question');s.selectedIndex=i;s.dispatchEvent(new Event('change'));},choice);
        const reply=await value('.reply');
        ok(reply&&fixtures[page].source.includes(reply),'answer from supplied source');
        equal(await at(()=>[...document.querySelectorAll('.td-card')].findIndex(c=>c.hasAttribute('data-hit'))),choice,'drawer selection');
      }
    }
    await click('[data-step=missing]');
    await click('#try-missing');
    ok(await shown('#inspect[open]'),'story inspection');
    await click('#inspect [data-close]');
    await click('#fallback');
    ok((await value('.fallback-text')).includes('Every workspace member'),'fallback shows excerpt');
    equal(await value('[data-response-code]'),fixtures.roles.json,'app fallback did not change JSON');
    await click('[data-format=markdown]');
    await click('#request-tab');await click('[data-language=curl]');
    await fill('#page-count','501');
    await follow('.nav-links a[href^=quickstart]');
    equal(await value('[data-response-code]'),fixtures.roles.markdown,'choice carried to quickstart');
    equal(await attr('[data-language=curl]','aria-pressed'),'true','language retained');
    await click('#test-request');
    equal(await value('#result-title'),'Saved response','cURL preview is labeled');
    await click('[data-language=js]');
    await click('[data-format=json]');
    await click('#test-request');
    equal(await value('#result-title'),'Example response','example runs');
    equal(await value('[data-response-code]'),fixtures.roles.json,'matching response');
    const command=await checkClipboard('[data-copy=request]');
    equal(await actualJS(command),JSON.parse(fixtures.roles.json),'quickstart copied JS runs');
    await follow('.nav-links a[href^=usage]');
    equal(await value('[data-total]'),'$0.002','estimate carried to usage');
    await checkPricing();
    await follow('.nav-links a[href^=index]');
    equal(await value('[data-response-code]'),fixtures.roles.json,'selection survives round trip');
    equal(await value('[data-total]'),'$4.00','usage survives round trip');
    await at(()=>{navigator.clipboard.writeText=async()=>{throw Error('Blocked')};document.execCommand=()=>false;});
    await click('#response-panel [data-copy=request]');
    ok(await shown('#manual-copy[open]'),'clipboard fallback available');
    equal(await at(()=>document.querySelector('#manual-copy textarea').value),command,'clipboard fallback text');
    await click('#manual-copy [data-close]');
    console.log(file?'File URL, phone, dark preference, reduced motion':'Subfolder, desktop, light preference',checks-start,'checks passed');
  }
  ok(requests.every(([method,path])=>method==='GET'&&path.startsWith(root)),'only static reads within the mounted folder');
  equal(errors,[],'no external requests, script errors, or missing assets');
  await tab.close();
  console.log(checks+' checks passed. '+requests.length+' loopback reads. No external requests.');
} finally {
  await chrome.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
