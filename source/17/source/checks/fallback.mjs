// Verify that each direct file still has a readable version without page scripts.
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const browser = startChrome({args:CPU_GL});
try {
  await browser.ready;
  const tab = await openTab(browser);
  const {call,evaluate} = tab;
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setScriptExecutionDisabled',{value:true});
  for (const width of [320,1440]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width<500,deviceScaleFactor:1});
    for(const name of ['index','eastbank-station','north-quay-museum','brief']) {
      const url = new URL('../../site/'+name+'.html',import.meta.url).href;
      await call('Page.navigate',{url});
      for (let i=0;i<100;i++) {
        if (await evaluate(u=>location.href===u && document.readyState==='complete',url).catch(()=>false)) break;
        await pause(40);
      }
      const result = await evaluate(async()=>{
        await document.fonts.ready;
        const scenes = [...document.querySelectorAll('[data-scene]')];
        const visible = el => el.getClientRects().length>0;
        return {
          url:location.href,
          overflow:document.documentElement.scrollWidth-innerWidth,
          scripts:!!window.Pilot,
          scenes:scenes.filter(visible).length,
          overlap:scenes.some(scene=>{
            const a = scene.querySelector('img').getBoundingClientRect();
            const b = scene.querySelector('h2').getBoundingClientRect();
            return a.bottom>b.top && a.right>b.left && a.left<b.right && a.top<b.bottom;
          }),
          controls:[...document.querySelectorAll('button')].filter(visible).length,
          directions:document.body.innerText.includes('The red line leads from'),
          outline:document.body.innerText.includes('Wayfinding brief outline')
        };
      });
      assert.equal(result.url,url);
      assert.equal(result.scripts,false);
      assert.equal(result.overflow,0,name+' overflow');
      assert.equal(result.controls,0,name+' shows inactive controls');
      if (name==='eastbank-station') {
        assert.equal(result.scenes,6);
        assert.equal(result.overlap,false);
      }
      if (name==='north-quay-museum') assert(result.directions);
      if (name==='brief') assert(result.outline);
    }
    console.log('All four pages passed without JavaScript at '+width+'px.');
  }
  await tab.close();
} finally {
  await browser.close();
}
