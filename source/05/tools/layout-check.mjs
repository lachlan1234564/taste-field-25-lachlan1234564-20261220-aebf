// Offline width, keyboard, motion, and navigation checks. Uses the local driver.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {startChrome, openTab, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
const browser=startChrome({args:[...CPU_GL,'--disable-backgrounding-occluded-windows','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const file=page=>pathToFileURL('site/'+page+'.html').href;
const sizes=[[320,720],[360,740],[375,667],[390,844],[412,915],[450,812],[600,800],[660,820],[760,1024],[768,1024],[800,600],[820,1180],[844,390],[861,600],[900,720],[920,810],[980,720],[1024,768],[1280,800],[1440,900],[1600,900],[1920,1080]];
const problems=[];
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Page.bringToFront');
  await tab.call('Emulation.setFocusEmulationEnabled',{enabled:true});
  const {call,evaluate}=tab;
  async function until(predicate,tag) {
    for(let i=0;i<200;i++) {
      if(await evaluate(predicate).catch(()=>false))return;
      await wait(60);
    }
    throw Error(tag+' in '+JSON.stringify(await evaluate(()=>({visibility:document.visibilityState,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches, media:matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print, (max-height: 530px)').matches, scroll:scrollY,running:!!document.querySelector('[data-td-run]'),animations:document.getAnimations().map(a=>[a.playState,a.currentTime,a.effect.target.id])}))));
  }
  await call('Page.enable');
  await call('Runtime.enable');
  const visit=async page=>{
    await call('Page.navigate',{url:file(page)});
    await until(()=>document.readyState==='complete' && !!document.querySelector('main') && !!window.RillDemo,'The page did not load');
    await evaluate(()=>document.fonts.ready.then(()=>true));
    await wait(170);
  };
  async function size(width,height){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=600});
    await call('Emulation.setTouchEmulationEnabled',{enabled:width<=600});
    await wait(52);
  }
  const key=async(key,code)=>{
    for(const type of ['keyDown','keyUp']){
      await call('Input.dispatchKeyEvent',{key,code:key,type,nativeVirtualKeyCode:code,windowsVirtualKeyCode:code,...(key==='Enter'&&type==='keyDown'?{text:'\r'}:{})});
    }
  };
  function look(){
    const q=s=>Array.from(document.querySelectorAll(s));
    const issues=[];
    const viewWidth=document.documentElement.clientWidth;
    if(document.documentElement.scrollWidth>viewWidth+1)issues.push('Page width '+document.documentElement.scrollWidth+' vs '+viewWidth);
    const shown=node=>node.getBoundingClientRect().width>0 && node.getBoundingClientRect().height>0;
    const info=node=>(node.id||node.className||node.nodeName)+' "'+node.textContent.trim().slice(0,16)+'"';
    for(const el of q('button, input, select, output, .view-tabs, .format-toggle span, .url-summary, .number-field, .cost-line, header nav a, h1, p, code').filter(shown)){
      const rect=el.getBoundingClientRect();
      if(el.closest('[hidden],.tc-art,[data-td-run] .tc-copy, [popover]:not(:popover-open)')||el.matches('.sr-only'))continue;
      if(rect.left < -1 || rect.right>viewWidth+1)issues.push('Outer '+info(el)+' x '+Math.round(rect.left)+'..'+Math.round(rect.right));
      if(el.matches('.number-field,button,output,.format-toggle span,.view-tabs,code,p') && el.clientWidth>1 && el.scrollWidth>el.clientWidth+2)issues.push('Content '+info(el)+' '+el.scrollWidth+' vs '+el.clientWidth);
    }
    for(const parent of q('.controls,.request-settings,.editor-end,.view-bar,.piece-8 .action,.format-toggle,.menu,.volume-table tr,.receipt dl > div,.ts-end .footer-inner')){
      const items=Array.from(parent.children).filter(shown);
      for(let n=0;n<items.length;n++)for(let i=0;i<n;i++){
        const a=items[n].getBoundingClientRect(),b=items[i].getBoundingClientRect();
        if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)
          issues.push('Overlap '+info(items[i])+' + '+info(items[n]));
      }
    }
    return issues;
  }
  const mode=async(reduce,scheme)=>call('Emulation.setEmulatedMedia',{features:[
    {name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'},
    {name:'prefers-color-scheme',value:scheme}
  ]});
  function volumeCheck(){
    const input=document.querySelector('#pages');
    if(!input)return [];
    const original=input.value;
    const display=value=>{
      input.value=value;
      input.dispatchEvent(new Event('blur'));
    };
    const failures=[];
    for(let length=1;length<=15;length++){
      display('9'.repeat(length));
      if(input.scrollWidth>input.clientWidth+1)failures.push('Truncated page count '+input.value);
      const paid=document.querySelector('#paid-count');
      if(paid.scrollWidth>paid.clientWidth+1 || paid.clientHeight>parseFloat(getComputedStyle(paid).lineHeight)+1)
        failures.push('Broken paid page count '+paid.textContent);
    }
    display(original);
    return failures;
  }
  await mode(true,'dark');
  for(const page of ['index','quickstart','usage']){
    await visit(page);
    for(const [w,h] of sizes){
      await size(w,h);
      const issues=await evaluate(look);
      if([320,360,390,600,768,861,980,1440].includes(w)) issues.push(...await evaluate(volumeCheck));
      if(issues.length)problems.push([page,w,h,issues]);
    }
    for (const text of [20,32]){
      await call('Page.setFontSizes',{fontSizes:{standard:text,fixed:Math.round(text*13/16)}});
      await size(320,720);
      const issues=await evaluate(look);
      if(issues.length)problems.push([page,320,'font '+text,issues]);
    }
    await call('Page.setFontSizes',{fontSizes:{standard:16,fixed:13}});
  }
  console.log('Inspected',sizes.length,'sizes and two large text settings on all three pages. Checked 1–15 digits on both calculators at eight widths.');
  if(problems.length)console.log(JSON.stringify(problems,null,2));
  await size(390,844);
  await visit('index');
  assert.equal(await evaluate(()=>!!document.querySelector('[data-td-run]')),false);
  assert.equal(await evaluate(()=>document.querySelector('.tc-art article').getBoundingClientRect().height>0),true);
  assert.equal(await evaluate(()=>document.querySelector('.ts-fold').hidden),false);
  await evaluate(()=>{document.querySelector('.ts-fold').focus()});
  await key('Enter',13);
  await wait(60);
  assert.equal(await evaluate(()=>document.querySelector('.menu .ts-routes').matches(':popover-open')),true);
  const menu=await evaluate(()=>[...document.querySelectorAll('.menu .ts-routes a')].map(a=>a.textContent));
  assert.deepEqual(menu,['Playground','Quickstart','Usage & pricing']);
  await key('Escape',27);
  await wait(40);
  assert.equal(await evaluate(()=>document.querySelector('.menu .ts-routes').matches(':popover-open')),false);
  await evaluate(()=>{document.querySelector('#sample').focus()});
  await key('ArrowDown',40);
  await key('ArrowDown',40);
  await key('Enter',13);await wait(50);
  assert.equal(await evaluate(()=>document.querySelector('#sample').value),'https://help.example.org/roles');
  await key('Enter',13);await wait(65);
  assert.equal(await evaluate(()=>document.querySelector('.status-code').textContent),'200 OK');
  assert.equal(await evaluate(()=>document.querySelectorAll('.inspect-value').length),2);
  await evaluate(()=>{document.querySelector('#request-tab').click()});
  await evaluate(()=>{document.querySelector('[name=format][value=markdown]').click()});
  assert.equal(await evaluate(()=>document.querySelector('#request-tab').getAttribute('aria-selected')),'true');
  await size(844,390);
  assert.equal(await evaluate(()=>document.querySelector('#code').textContent.includes('markdown')),true);
  assert.equal(await evaluate(()=>document.querySelector('#code').textContent.includes('/roles')),true);
  await size(390,844);
  await evaluate(()=>{document.querySelector('#response-tab').click()});
  assert.equal(await evaluate(()=>document.querySelector('#code').textContent.startsWith('# Account roles')),true);
  await evaluate(()=>{document.querySelector('#pages').value='123456';document.querySelector('#pages').dispatchEvent(new Event('input'))});
  assert.equal(await evaluate(()=>document.querySelector('#range').value),'123456');
  assert.equal(await evaluate(()=>document.querySelector('#range').max),'200000');
  await evaluate(()=>{document.querySelector('.status-credit').click()});
  await wait(260);
  assert.equal(await evaluate(()=>location.pathname.endsWith('/usage.html')),true);
  assert.equal(await evaluate(()=>document.querySelector('#total').textContent),'$245.912');
  await evaluate(()=>{history.back()});
  await wait(400);
  assert.equal(await evaluate(()=>document.querySelector('#sample').value),'https://help.example.org/roles');
  assert.equal(await evaluate(()=>document.querySelector('[name=format]:checked').value),'markdown');
  assert.equal(await evaluate(()=>document.querySelector('#total').textContent),'$245.912');
  console.log('Pass · Reduced motion, mobile keyboard navigation, rotation, credit link and history.');
  await mode(false,'light');
  await size(1440,900);
  await visit('index');
  await evaluate(()=>{document.querySelector('.example').scrollIntoView({block:'start'})});
  await until(()=>!!document.querySelector('.example[data-td-run]'),'Drawer did not mount');
  for(const step of [0,1,2,1,0]){
    await evaluate(i=>document.querySelectorAll('.example .tc-copy')[i].scrollIntoView({block:'center',behavior:'instant'}),step);
    await wait(115);
    assert.equal(await evaluate(i=>{const b=document.querySelectorAll('.tc-copy')[i].getBoundingClientRect();return b.top<innerHeight/2 && b.bottom>innerHeight/2;},step),true);
    if(step>0)assert.equal(await evaluate(i=>document.querySelectorAll('.example .tc-art')[i].hasAttribute('data-td-focus'),step),true);
  }
  await evaluate(()=>{const s=document.querySelector('#chapter-sample');s.value='roles';s.dispatchEvent(new Event('change'))});
  await wait(170);
  const changed=await evaluate(()=>[document.querySelector('.td-card[data-hit] .td-cover')?.textContent,document.querySelector('[data-excerpt-title]').textContent,document.querySelector('#sample').value,document.querySelector('[data-date-title]').textContent]);
  assert.deepEqual(changed,['Who can do what?','Who can do what?','https://help.example.org/roles','Account roles']);
  await mode(true,'dark');
  await until(()=>!document.querySelector('.example[data-td-run]') && !document.getAnimations().length,'Reduced motion did not settle');
  assert.equal(await evaluate(()=>!!document.querySelector('.example[data-td-run]')),false);
  assert.equal(await evaluate(()=>document.getAnimations().length),0);
  await mode(false,'light');
  await until(()=>!!document.querySelector('.example[data-td-run]'),'Drawer did not return after motion was enabled');
  console.log('Pass · Drawer advances and reverses, follows the selected source and has a still version.');
  await tab.close();
  if(problems.length)process.exitCode=1;
} finally { await browser.close(); }
