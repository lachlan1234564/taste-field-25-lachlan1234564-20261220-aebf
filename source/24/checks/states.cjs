'use strict';
const assert=require('node:assert/strict');
const {run,verifyFile}=require('./support.cjs');
const sample=require('../site/js/samples.js');
const editedText='We hear the waves. One gull calls.';
run(async({make,base})=>{
  // Keep the last complete selection until an artwork swap is ready.
  {
    const {page,goto,wait,act,close}=await make();
    await goto();await wait('coast');
    let done;
    const slow=new Promise(r=>done=r);
    await page.route('**/art/train.webp',async r=>{await slow;await r.continue();});
    await act('[data-id=train] .project-choice');await act('[data-id=coast] .project-choice');
    done();await page.waitForTimeout(380);
    const selected=()=>page.evaluate(()=>[Passage.player.project.id,Passage.store.current.id,document.querySelector('.is-selected').dataset.id,document.querySelector('#project-title').textContent]);
    assert.deepEqual(await selected(),['coast','coast','coast','The Lighthouse']);
    await page.route('**/art/forest.webp',r=>r.abort());
    await act('[data-id=forest] .project-choice');
    await page.locator('.toast').waitFor();
    assert.deepEqual(await selected(),['coast','coast','coast','The Lighthouse']);
    await page.unroute('**/art/forest.webp');await act('[data-id=forest] .project-choice');await wait('forest');
    assert.deepEqual(await selected(),['forest','forest','forest','Into the Pines']);
    await act('.sentence:last-child');await act('.play');
    await page.waitForFunction(()=>Passage.player.time>14800);
    await page.evaluate(()=>Passage.player.seek(17850));
    await page.waitForFunction(()=>!Passage.player.playing && Passage.player.time===18000);
    assert(await page.locator('.caption').isHidden());
    await act('.play');await page.waitForFunction(()=>Passage.player.time<1000);
    await act('.play');await act('.project-heading .btn');
    await wait('forest');
    await act('.cue:nth-child(4) textarea');await page.locator('.cue:nth-child(4) textarea').fill(editedText);
    await page.goBack();await wait('forest');
    await page.waitForFunction(()=>document.querySelectorAll('.sentence')[3]?.textContent==='We hear the waves. One gull calls.');
    assert.equal(await page.locator('.sentence[aria-current]').textContent(),editedText);
    await close();
    console.log('Slow selection reversal, failure, retry, last line, end, replay and browser Back passed.');
  }
  for (const mode of ['session','tab','quota']){
    const {context,page,goto,wait,act,close}=await make(390,844);
    await context.addInitScript(m=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v) {
        if((m==='quota'&&k.includes('item:'))||m==='tab'||(m==='session' && this===window.localStorage)){
          throw new DOMException('Browser storage unavailable','QuotaExceededError');
        }
        return set.call(this,k,v);
      };
    },mode);
    await goto('editor.html');await wait();
    await act('.cue:first-child textarea');
    await page.locator('.cue:first-child textarea').fill(editedText);
    assert.equal(await page.locator('[data-storage]').textContent(),'Saved for this tab');
    await act('#export-link');await page.locator('#code b').waitFor();
    const {parsed}=await verifyFile(page,()=>act('#download'),'the-lighthouse.vtt');
    assert.equal(parsed[0].text,editedText);
    await close();console.log(mode,'storage fallback passed.');
  }
  // Keyboard interaction and project selection on a phone.
  {
    const {page,goto,wait,act,close}=await make(390,844);
    await goto();await wait();
    await act('nav [data-page-link=index]');
    await act('[data-id=dunes] .project-more');
    await act(page.getByRole('button',{name:'Duplicate',exact:true}));
    await page.waitForFunction(()=>Passage.store.current.id.startsWith('p-'));
    const copyId=await page.evaluate(()=>Passage.store.current.id);
    await act('nav [data-page-link=index]');
    // Undo before the replacement artwork can load, even on a warm cache.
    await page.evaluate(()=>{
      const scene=Passage.scene;
      const pending=new Promise(resolve=>window.finishPreview=resolve);
      Passage.scene=async p=>{
        const result=await scene(p);
        if(p.id==='coast')await pending;
        return result;
      };
    });
    await act('[data-id="'+copyId+'"] .project-more');
    await act(page.getByRole('button',{name:'Delete project',exact:true}));
    assert.equal(await page.evaluate(()=>Passage.store.current.id),'coast');
    await act('#shelf-dialog .toast-action');
    await page.evaluate(()=>window.finishPreview());
    await page.waitForTimeout(180);
    assert.deepEqual(await page.evaluate(()=>[
      Passage.store.current.id,Passage.player.project.id,document.querySelector('.is-selected').dataset.id,
      new URL(document.querySelector('nav [data-page-link=editor]').href).searchParams.get('project'),
      new URL(location.href).searchParams.get('project')
    ]), Array(5).fill(copyId));
    const sheet=page.locator('#shelf-dialog');
    if(await sheet.isVisible())await act('#close-shelf');
    await act('#new-project');await page.locator('#source').fill('First drop. Second drop. The rain starts.');
    await act('#make');await page.waitForURL(/editor\.html/);await wait();
    assert.equal(await page.locator('.cue').count(),3);
    await page.locator('.cue:first-child textarea').fill('');
    await goto('export.html');
    assert(await page.locator('#issues').isVisible());
    assert(await page.locator('#download').isHidden());
    await act('#issues a');await wait();
    await page.locator('.cue:first-child textarea').fill('A single drop.');
    await act('#export-link');
    await page.locator('#code b').waitFor();
    assert.equal((await verifyFile(page,()=>act('#download'),'untitled-project.vtt')).parsed[0].text,'A single drop.');
    await close();console.log('Mobile drawer undo, pasted sentences, invalid export guard and repair passed.');
  }
  {
    const {page,goto,wait,close,shot}=await make(1280,720);
    await goto('editor.html');await wait();
    const key=k=>page.keyboard.press(k);
    await page.locator('.timeline input').focus();
    await key('ArrowRight');
    assert.equal(await page.evaluate(()=>Passage.player.time),1000);
    await key('Shift+ArrowRight');
    assert.equal(await page.evaluate(()=>Passage.player.time),1100);
    await key('End');assert.equal(await page.evaluate(()=>Passage.player.time),28000);
    await key('Home');
    await page.locator('.cue:nth-child(8) textarea').focus();
    await key('End');await page.keyboard.type(' Safe at last.');
    await key('Control+z');assert.equal(await page.locator('.cue:nth-child(8) textarea').inputValue(),sample[0].cues[7].text);
    await key('Control+Shift+z');
    await key('Escape');await key('Tab');await key('Tab');await key('Tab');
    assert(await page.locator('.cue:nth-child(8) .row-options:focus').count());
    await key('Enter');
    assert(await page.locator('.popover').isVisible());await key('Escape');
    assert(await page.locator('.cue:nth-child(8) .row-options:focus').count());
    await key('?');assert(await page.locator('dialog').isVisible());await key('Escape');
    await shot('last-keyboard');await close();
    console.log('Native keyboard seeking, last field, keyboard undo/redo, menu and help focus passed.');
  }
  // Check the actual input limit and the hour boundary in a native text track.
  for(const [width,height] of [[1280,800],[320,720]]){
    const {page,goto,wait,act,fit,close}=await make(width,height,false,width<600,{colorScheme:'dark'});
    await goto();await wait();
    await act('#new-project');
    await page.locator('#project-name').fill('Tide study');
    await page.locator('#source').fill('Wave.\n'.repeat(201));await act('#make');
    assert.match(await page.locator('#new-error').textContent(),/200 captions/);
    const raw=Array.from({length:200},(_,i)=>('Wave '+String(i+1).padStart(3,'0')+' reaches shore.').padEnd(24)).join('\n')+' ';
    assert.equal(raw.length,5000);
    await page.locator('#source').fill(raw);
    await page.locator('#length').fill('60:00');
    await act('#make');await page.waitForURL(/editor\.html/);await wait();
    await fit();assert.equal(await page.locator('.cue').count(),200);
    assert(await page.locator('#add').isDisabled());
    const last=page.locator('.cue:last-child textarea');
    await act(last);await last.fill('The tide has turned.');
    await fit();
    assert.equal(await page.locator('.caption span').textContent(),'The tide has turned.');
    await act('#export-link');await page.locator('#code b').waitFor();
    await page.locator('#numbers').check();
    const {parsed}=await verifyFile(page,()=>act('#download'),'tide-study.vtt');
    assert.equal(parsed.length,200);
    assert.equal(parsed[199].text,'The tide has turned.');
    assert.equal(parsed[199].id,'200');
    assert.equal(parsed[199].end,3600000);
    await fit();await close();console.log(width,'maximum transcript, final caption edit and one-hour VTT passed.');
  }
}).catch(e=>{console.error(e);process.exitCode=1;});
