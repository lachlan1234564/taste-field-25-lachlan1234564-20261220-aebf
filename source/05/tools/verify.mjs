// Offline integration tests. All servers run only for this check on loopback.
// The clipboard is intercepted in an isolated Chrome profile, so the effective
// payload is checked without overwriting anyone's system clipboard.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {createServer} from 'node:http';
import {extname} from 'node:path';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const execute=promisify(execFile);
const originPath='/release/rill/';
const staticRoot=pathToFileURL('site/');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.txt':'text/plain'};
const staticRequests=[], exceptions=[], outside=[];
const files=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  staticRequests.push(req.method+' '+path);
  if(!path.startsWith(originPath) || req.method!=='GET') {
    res.writeHead(403).end();return;
  }
  const source=new URL(path.slice(originPath.length) || 'index.html',staticRoot);
  if(!source.href.startsWith(staticRoot.href)) {res.writeHead(404).end();return;}
  try{
    const content=await readFile(source);
    res.writeHead(200,{'content-type':mime[extname(path)]||'text/html','cache-control':'no-store'}).end(content);
  }catch{res.writeHead(404).end();}
});

const fixtureSource=await readFile('site/assets/rill-demo.js','utf8');
for(const name of ['exports','roles']){
  const original=await readFile('inputs/'+name+'.html','utf8');
  assert.equal(await readFile('site/samples/'+name+'.html','utf8'),original);
  assert.ok(fixtureSource.includes(JSON.stringify(original)));
}
console.log('Pass · The two source files and embedded originals agree byte for byte.');

const cli=spawn(process.execPath,['site/assets/rill-demo.js'],{stdio:['ignore','pipe','pipe']});
let cliErr='';
cli.stderr.on('data',text=>{cliErr+=text});
let browser;
try {
  const ready=await Promise.race([
    once(cli.stdout,'data').then(([b])=>b.toString()),
    once(cli,'exit').then(()=>{throw Error('Local server did not start. '+cliErr)})
  ]);
  assert.match(ready,/Rill demo ready at http:\/\/127\.0\.0\.1:8787\/v1\/convert/);
  files.listen(0,'127.0.0.1');
  await once(files,'listening');
  const origin='http://127.0.0.1:'+files.address().port;
  const hosted=origin+originPath;
  const endpoint='http://127.0.0.1:8787/v1/convert';

  const failureCases=[
    ['GET','application/json',null,405],
    ['POST','text/plain','{}',415],
    ['POST','application/json','{',400],
    ['POST','application/json','null',400],
    ['POST','application/json','{"url":"file:///unavailable","format":"json"}',404],
    ['POST','application/json','{"url":"https://help.example.org/roles","format":"html"}',400],
    ['POST','application/json','x'.repeat(9000),413],
    ['POST','application/json',JSON.stringify({url:'α'.repeat(4200),format:'json'}),413]
  ];
  for(const [method,type,body,status] of failureCases){
    const r=await fetch(endpoint,{method,body,headers:{'Content-Type':type}});
    assert.equal(r.status,status);
    assert.equal(r.headers.get('x-rill-credits'),'0');
    assert.equal(typeof (await r.json()).error,'string');
  }
  console.log('Pass · The demo API reports errors for invalid inputs with zero credits.');

  browser=startChrome({args:[...CPU_GL,'--disable-backgrounding-occluded-windows','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Page.bringToFront');
  await tab.call('Emulation.setFocusEmulationEnabled',{enabled:true});
  const {call,evaluate}=tab;
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled',{cacheDisabled:true});
  await call('Network.setBlockedURLs',{urls:['https://*','http://help.example.org/*']});
  browser.on(event=>{
    if(event.sessionId!==tab.sessionId)return;
    if(event.method==='Runtime.exceptionThrown')exceptions.push(event.params.exceptionDetails.exception?.description||event.params.exceptionDetails.text);
    if(event.method==='Network.requestWillBeSent'){
      const url=event.params.request.url;
      if(!url.startsWith(hosted) && !url.startsWith(staticRoot.href) && !url.startsWith('data:')) outside.push(url);
    }
    if(event.method==='Network.responseReceived' && event.params.response.status>=400)exceptions.push(event.params.response.url+' '+event.params.response.status);
  });
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.copiedText=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>window.copiedText.push(value)}});
  `});
  const view=async(width,height,touch=width<600)=>{
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch});
  };
  const visit=async(url)=>{
    const nav=await call('Page.navigate',{url});
    assert.ok(!nav.errorText,nav.errorText);
    const deadline=Date.now()+20000;
    for(;;){
      if(await evaluate(url=>location.href===url && document.readyState==='complete' && !!window.RillDemo,url).catch(()=>false))break;
      if(Date.now()>deadline){
        const diagnostics=await evaluate(()=>({href:location.href,state:document.readyState,loaded:!!window.RillDemo}));
        throw Error('Timeout loading '+url+' '+JSON.stringify({diagnostics,exceptions,latest:staticRequests.slice(-12)}));
      }
      await delay(55);
    }
    await evaluate(()=>document.fonts.ready.then(()=>true));
    await delay(70);
  };
  const check=async(selector)=>evaluate(sel=>document.querySelector(sel)?.textContent,selector);
  const click=async selector=>{
    const clicked=await evaluate(sel=>{
      const el=document.querySelector(sel);
      if(!el || el.disabled || !el.getClientRects().length)return false;
      if(el.matches('button,a'))el.focus({preventScroll:true});
      el.click();return true;
    },selector);
    assert.ok(clicked,'No available target '+selector);
  };
  const copyText=async selector=>{
    const before=await evaluate(()=>window.copiedText.length);
    await click(selector);
    const values=await evaluate(()=>window.copiedText);
    assert.equal(values.length,before+1,'Copy action '+selector);
    return values.at(-1);
  };
  const fill=async(selector,value)=>evaluate(([sel,value])=>{
    const el=document.querySelector(sel);el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  },[selector,value]);
  const meta=async()=>evaluate(()=>({
    title:document.title,
    page:location.pathname.split('/').pop(),
    url:document.querySelector('#sample')?.value,
    format:document.querySelector('[name=format]:checked')?.value,
    total:document.querySelector('#total')?.textContent,
    credit:document.querySelector('.status-credit')?.textContent,
  }));
  const validateDocument=async(width)=>{
    const issues=await evaluate(async ()=>{
      const errors=[];
      const q=s=>Array.from(document.querySelectorAll(s));
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push('Horizontal overflow '+document.documentElement.scrollWidth);
      if(q('h1').length!==1)errors.push('No unique h1');
      if(new Set(q('[id]').map(el=>el.id)).size!==q('[id]').length)errors.push('Duplicate ids');
      for(const node of q('button,a,input,select,textarea')) {
        const name=node.getAttribute('aria-label')||node.getAttribute('aria-labelledby')||node.textContent.trim()||node.labels?.[0]?.textContent?.trim();
        if(!name)errors.push('Unnamed '+node.outerHTML.slice(0,60));
      }
      for(const node of q('a[href^="#"]')){
        if(!document.getElementById(node.hash.slice(1)))errors.push('Broken anchor '+node.hash);
      }
      for(const node of q('a[href],link[href],script[src],img[src]')) {
        const url=node.getAttribute('href')||node.getAttribute('src');
        if(/^([a-z]+:|\/)/i.test(url))errors.push('Non-relative resource '+url);
      }
      for(const image of q('img')) if(!image.naturalWidth)errors.push('Unloaded '+image.src);
      if(!(await document.fonts.load('630 20px "Public Sans"')).length) errors.push('Missing Public Sans');
      return errors;
    });
    assert.deepEqual(issues,[],width+'px '+(await meta()).page+' '+JSON.stringify(issues));
  };
  await view(1440,900);
  const executed=[];
  for(const page of ['exports','roles']){
    const url='https://help.example.org/'+page;
    for(const format of ['json','markdown']){
      const args='?page='+page+'&format='+format;
      await visit(hosted+'index.html'+args);
      const expected=await check('#code');
      assert.ok(expected.includes(page==='roles'?'Members create and edit projects':'The download expires after 24 hours'));
      if(format==='json'){
        const info=JSON.parse(expected);
        assert.equal(info.updated,page==='roles'?null:'2026-05-12');
        assert.equal(info.description,page==='roles'?null:'Download a copy of your workspace as CSV or JSON.');
        assert.equal(info.url,url);
        assert.equal(info.links[0].url,'https://help.example.org/'+(page==='roles'?'exports':'roles'));
        assert.equal(info.sections.length,page==='roles'?3:2);
      } else {
        assert.ok(expected.startsWith('# '));
        assert.ok(expected.includes('](https://help.example.org/'));
        assert.equal(expected.includes('Updated 12 May 2026'),page==='exports');
      }
      const curl=await copyText('#editor [data-copy="request"]');
      await click('#request-tab');
      assert.equal(await check('#code'),curl);
      await click('#source-tab');
      assert.equal(await check('#code'),await readFile('inputs/'+page+'.html','utf8'));
      await click('#response-tab');
      assert.equal(await copyText('[data-copy="view"]'),expected);
      const cliLines=curl.split('\n').map(s=>s.trim().replace(/\s*\\$/,''));
      assert.deepEqual(cliLines,[
        'curl -sS -X POST '+endpoint,
        "-H 'Content-Type: application/json'",
        "-d '"+JSON.stringify({url,format})+"'"
      ]);
      const env={...process.env,NO_PROXY:'127.0.0.1,localhost',no_proxy:'127.0.0.1,localhost'};
      const {stdout}=await execute('/bin/sh',['-c',curl],{env,timeout:5000});
      assert.equal(stdout,expected+'\n');
      const reply=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,format})});
      assert.equal(reply.status,200);
      assert.equal(reply.headers.get('x-rill-credits'),'1');
      assert.ok(reply.headers.get('content-type').startsWith(format==='json'?'application/json':'text/markdown'));
      assert.equal(await reply.text(),expected+'\n');
      await visit(hosted+'quickstart.html'+args);
      assert.equal(await copyText('[data-copy="setup"]'),'node rill-demo.js');
      assert.equal(await copyText('[data-copy="example"]'),curl);
      await click('#js-tab');
      const js=await copyText('[data-copy="example"]');
      assert.ok(js.startsWith("const response = await fetch('"+endpoint+"'"));
      assert.ok(js.includes("url: '"+url+"'") && js.includes("format: '"+format+"'"));
      assert.equal(js,await check('#request-example'));
      const result=await execute(process.execPath,['--input-type=module','-e',js],{env,timeout:5000});
      assert.ok(result.stdout.includes(page==='roles'?'Account roles':'Export your workspace'));
      if(format==='markdown')assert.equal(result.stdout.trimEnd(),expected);
      executed.push(page+'/'+format);
    }
  }
  console.log('Pass · Copied cURL and JavaScript run on loopback for '+executed.join(', ')+'.');

  for(const [width,height,base] of [[1440,900,hosted],[390,844,hosted],[320,720,staticRoot.href]]){
    await view(width,height);
    await visit(base+'index.html');
    await validateDocument(width);
    assert.equal((await meta()).credit,'1 credit');
    await fill('#sample','https://help.example.org/unknown');
    await click('#run');await delay(360);
    assert.equal((await meta()).credit,'0 credits');
    assert.ok((await check('#code')).includes('only contains'));
    const errorBody=await check('#code');
    await evaluate(()=>{
      const response=document.querySelector('#response-tab');
      response.focus();
      for (const key of ['ArrowRight','ArrowLeft','End']) {
        response.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
      }
    });
    assert.equal(await check('#code'),errorBody,'Disabled tabs should not replace an error with the last successful request.');
    assert.equal(await evaluate(()=>document.querySelector('#response-tab').getAttribute('aria-selected')),'true');
    await click('#restore [data-pick=roles]');await delay(360);
    assert.equal((await meta()).credit,'1 credit');
    assert.equal((await meta()).url,'https://help.example.org/roles');
    await click('.inspect-value');
    assert.equal(await check('[data-field=description]'),'null');
    assert.equal(await check('[data-field=updated]'),'null');
    await click('.compare-switch label:nth-of-type(2)');
    assert.equal(await check('[data-field=updated]'),'2026-05-12');
    assert.ok((await check('#source-evidence')).includes('<meta name="description"'));
    await click('#inspector [data-close]');
    assert.equal(await evaluate(()=>document.activeElement.className),'inspect-value');
    await click('.format-toggle label:nth-of-type(2)');
    await click('#run');await delay(360);
    assert.ok((await check('#code')).startsWith('# Account roles'));
    await click('#expand');
    await evaluate(()=>Promise.all(document.querySelector('#code').getAnimations().map(anim=>anim.finished)).then(()=>true));
    assert.ok(await evaluate(()=>document.querySelector('#code-scroll').clientHeight>=document.querySelector('#code-scroll').scrollHeight-1));
    await click('#expand');
    const reply=await copyText('[data-copy=reply]');
    assert.ok(reply.includes('individual files')&&reply.endsWith('/roles'));
    await click('[data-article]');
    assert.match(await check('.article-body'),/Accounts?|Members/);
    await click('.article-body a');
    assert.equal(await check('#article-heading'),'Export your workspace');
    await click('#article-dialog [data-close]');
    assert.equal(await check('.piece-8 [data-page-title]'),'Account roles');
    assert.equal((await copyText('.piece-8 [data-copy=request]')),(await copyText('#editor [data-copy=request]')));
    await fill('#pages','25,500');
    assert.equal((await meta()).total,'$50.00');
    const follow=async selector=>{
      const url=await evaluate(sel=>document.querySelector(sel).href,selector);
      assert.ok(url.startsWith(base));
      assert.ok(url.includes('page=roles&format=markdown&pages=25500'),url);
      await visit(url);
    };
    await follow('.ts-end [href^="quickstart"]');
    await validateDocument(width);
    assert.equal((await meta()).format,'markdown');
    assert.ok((await check('#request-example')).includes('https://help.example.org/roles'));
    await follow('.ts-end [href^="usage"]');
    await validateDocument(width);
    assert.equal((await meta()).total,'$50.00');
    assert.equal(await check('.piece-8 [data-page-title]'),'Account roles');
    assert.equal(await check('.piece-8 [data-format-label]'),'Markdown');
    const examples=[
      ['0','$0.00','0','0'],['99','$0.00','99','0'],['499','$0.00','499','0'],
      ['500','$0.00','500','0'],['501','$0.002','500','1'],['502','$0.004','500','2'],
      ['505','$0.01','500','5'],['1,000','$1.00','500','500'],['10000','$19.00','500','9,500'],
      ['100000','$199.00','500','99,500'],['120000','$239.00','500','119,500'],
      ['1000501','$2,000.002','500','1,000,001'],['999999999999999','$1,999,999,999,998.998','500','999,999,999,999,499']
    ];
    for(const [input,expected,free,paid] of examples){
      await fill('#pages',input);
      assert.equal(await check('#total'),expected,input+' pages');
      assert.equal(await check('#free-count'),free);
      assert.equal(await check('#paid-count'),paid);
    }
    assert.equal(await evaluate(()=>document.querySelector('#range').max),'999999999999999');
    await fill('#range','1000000000000000');
    assert.equal(await check('#total'),'$1,999,999,999,998.998');
    for(const bad of ['','-5','1.25','abc','1,3','1e4','9999999999999999']){
      await fill('#pages',bad);
      assert.equal(await check('#total'),'—');
      assert.equal(await evaluate(()=>document.querySelector('#cost-error').hidden),false);
    }
    await fill('#range','501');
    assert.equal(await check('#total'),'$0.002');
    await click('[data-preset="10000"] button');
    assert.equal(await check('#total'),'$19.00');
    await fill('#pages','25,500');
    await follow('.ts-end [href^="index"]');
    assert.equal((await meta()).url,'https://help.example.org/roles');
    assert.equal((await meta()).format,'markdown');
    assert.equal((await meta()).total,'$50.00');
    await evaluate(()=>{
      navigator.clipboard.writeText=async()=>{throw Error('Clipboard disabled')};
      document.execCommand=()=>false;
    });
    await click('#editor [data-copy=request]');
    assert.equal(await evaluate(()=>document.querySelector('#manual-copy').open),true);
    assert.ok(await evaluate(()=>document.querySelector('#manual-text').value.includes('markdown')));
    console.log('Pass · '+width+'px '+(base===hosted?'subfolder':'file URL')+' trial, errors, inspection, source, selection, clipboard fallback and prices.');
  }
  assert.deepEqual(exceptions,[]);
  assert.deepEqual(outside,[]);
  assert.ok(staticRequests.every(s=>s.startsWith('GET '+originPath)));
  console.log('Pass · No external requests, form submissions, console errors or missing assets.');
  await tab.close();
} finally {
  if(browser)await browser.close();
  files.closeAllConnections();files.close();
  if(cli.exitCode===null)cli.kill('SIGTERM');
}
