// Check the optional no-script fallbacks and all relative asset/navigation paths.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const browser=startChrome({args:CPU_GL});
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Page.enable');
  await tab.call('DOM.enable');
  await tab.call('Emulation.setScriptExecutionDisabled',{value:true});
  for(const page of ['index','quickstart','usage']){
    const file='site/'+page+'.html';
    const markup=readFileSync(file,'utf8');
    const ids=Array.from(markup.matchAll(/ id="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'unique IDs');
    for(const [,path] of markup.matchAll(/ (?:href|src)="([^"]+)"/g)){
      assert.ok(!/^(https?:|\/)/.test(path),'relative path expected for '+path);
      if(path.startsWith('#'))assert.ok(ids.includes(path.slice(1)),path);
      else assert.ok(existsSync('site/'+path.split(/[?#]/)[0]),path);
    }
    await tab.call('Page.navigate',{url:pathToFileURL(file).href});
    await new Promise(resolve=>setTimeout(resolve,420));
    const root=(await tab.call('DOM.getDocument')).root.nodeId;
    const find=async selector=>(await tab.call('DOM.querySelector',{nodeId:root,selector})).nodeId;
    const box=async selector=>{
      const nodeId=await find(selector);
      assert.ok(nodeId,selector+' exists');
      return (await tab.call('DOM.getBoxModel',{nodeId}).catch(()=>null))?.model;
    };
    assert.ok((await box('.static-note'))?.height>36,'static note visible');
    if(page==='usage'){
      assert.equal(await box('.calculator'),undefined,'interactive cost controls hidden');
      assert.ok((await box('.price-examples table'))?.height>48,'price examples visible');
    }else{
      const links=await tab.call('DOM.querySelectorAll',{nodeId:root,selector:'.static-note a'});
      assert.equal(links.nodeIds.length,4,'four sample links');
      assert.equal(await box(page==='index'?'.playground .console':'.doc-work'),undefined,'inactive controls hidden');
    }
    console.log(page+' passed with scripts disabled. Linked resources and local anchors exist.');
  }
  await tab.close();
} finally {await browser.close();}
