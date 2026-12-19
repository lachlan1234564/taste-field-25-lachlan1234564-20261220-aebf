'use strict';
const {run,verifyFile,work}=require('./support.cjs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../site/js/captions.js');
const samples=require('../site/js/samples.js');

function unit() {
  for(let t of [0,1,10,110,999,1000,60000,3599999,3600000]){
    assert.equal(C.parseTime(C.clock(t,true)),t);
    assert.equal(C.parseTime(C.clock(t,true,true)),t);
  }
  for(let t of ['',null,'abc','.','--:--','0:5:67.8','0:60:00','-0:04','00:00.1234','1:2:3:4','Infinity','00:65','10e9']){
    assert.equal(C.parseTime(t),null);
  }
  assert.equal(C.parseTime('1:02,5'),62500);
  assert.equal(C.parseTime('3.5'),3500);
  assert.equal(C.normalize('   first \n\n  \tsecond    \r\n  '),'first\nsecond');
  assert.equal(C.fileStem('the-test.vtt.vtt'),'the-test');
  assert.equal(C.fileStem('..'),'');
  assert.deepEqual(C.segments('Hello, ocean.\r\nOne more. Last sentence.'),['Hello, ocean.','One more.','Last sentence.']);
  for(const raw of ['A'.repeat(5000),('Water on the bay. ').repeat(54),('😀🌿').repeat(99),'A wall of words, '.repeat(60),
    Array.from({length:200},(_,i)=>'Caption '+i).join('\n')]){
    const lines=C.segments(raw);
    assert(lines.every(Boolean)&&lines.length, 'Lost text while splitting');
    assert.equal(lines.join('').replace(/\s/g,''),raw.replace(/\s/g,''));
    const p={duration:123450,cues:C.distribute(lines,123450)};
    assert.equal(p.cues.at(-1).end,p.duration);
    assert.deepEqual(C.check(p),[]);
  }
  for(const p of samples){
    assert(!C.check(p).length);
    assert(C.webvtt(p).endsWith('\n\n'));
    p.cues.forEach(({start,end},i)=>{
      assert.equal(C.cueAt(p,start),i);assert.equal(C.cueAt(p,end-1),i);
      assert.equal(C.cueAt(p,end),i===p.cues.length-1?-1:i+1);
    });
  }
  const clone=C.clone(samples[1]);
  clone.cues[0].end+=500;
  assert(C.check(clone).length);assert.throws(()=>C.webvtt(clone));
  console.log('Model checks passed.');
}
async function exercise({make},width,height){
  const touch=width<600;
  const {page,goto,wait,shot,fit,act,close,errors}=await make(width,height,false,touch,{reducedMotion:'reduce'});
  const el=s=>page.locator(s), text=s=>el(s).textContent(),read=s=>el(s).inputValue(),shown=s=>el(s).isVisible();
  const menuButton=name=>page.getByRole('button',{name,exact:true});
  const openShelf=async()=>{if(touch&&!await shown('dialog.mobile-shelf'))await act('nav [data-page-link=index]');};
  const cue=(i,field='text')=>'.cue:nth-child('+i+') [data-field='+field+']';
  const options=async(i,name)=>{await act('.cue:nth-child('+i+') .row-options');await act(menuButton(name));};
  try {
    await goto();await wait('coast');
    await openShelf();await act('#search-toggle');
    await el('#filter').fill('nomatch');assert.equal(await el('.project-item').count(),0);
    await act('.empty button');assert.equal(await el('.project-item').count(),4);
    await el('#filter').fill('night');await page.keyboard.press('Enter');await wait('train');
    await act('#project-options');await page.keyboard.press('Escape');
    assert(await page.evaluate(()=>document.activeElement.id==='project-options'));
    await openShelf();assert.equal(await read('#filter'),'night');
    await act('#search-toggle');
    if(touch)await shot('library-'+width);
    await act('[data-id="forest"] .project-choice');await wait('forest');
    await act('#project-options');await act(menuButton('Duplicate'));
    await page.waitForFunction(()=>Passage.player.project.id.startsWith('p-'));
    const id=await page.evaluate(()=>Passage.player.project.id);
    await act('#project-options');await act(menuButton('Rename'));
    const title='Mountains & <Trees> '+('Lakeshore'.repeat(5));
    await el('#new-name').fill(title);await act('#save-name');
    assert.equal(await text('#project-title'),title);await fit();
    await shot('long-title-'+width);
    await act('#project-options');await act(menuButton('Delete project'));
    await wait('coast');
    await act('.toast-action');await wait(id);
    assert.equal(await text('#project-title'),title);
    console.log(width,'project selection, filtering, duplication, rename, delete and undo passed');
    await act('.project-heading a');await wait(id);
    assert.equal(await el('.cue').count(),5);
    await el(cue(2)).fill('');
    assert(await shown('#issues'));await act('#export-link');
    assert(page.url().includes('editor.html'));
    await el(cue(2)).fill('A misty morning beside the lake.');
    await el(cue(1,'end')).fill('00:70');
    assert(await shown('#issues'));await shot('malformed-'+width);
    await page.reload();await wait(id);
    assert.equal(await read(cue(1,'end')),'00:70');
    await el(cue(1,'end')).fill('00:04.000');assert(await shown('#issues'));
    await el(cue(1,'end')).fill('00:03.700');assert(!await shown('#issues'));
    await el(cue(1,'start')).fill('5');assert(await shown('#issues'));
    await el(cue(1,'start')).fill('0');assert(!await shown('#issues'));
    await el(cue(2)).focus();
    await el(cue(2)).evaluate(n=>n.setSelectionRange(7,7));
    await options(2,'Split caption');
    assert.equal(await el('.cue').count(),6);
    assert.equal(await read(cue(2)),'A misty');assert.equal(await read(cue(3)),'morning beside the lake.');
    await options(2,'Merge with next');
    assert.equal(await read(cue(2)),'A misty morning beside the lake.');
    await options(3,'Add caption below');
    assert(await shown('#issues'));
    await el(cue(4)).fill('Until the sky turns blue.');
    assert(!await shown('#issues'));
    await options(4,'Delete caption');
    assert.equal(await el('.cue').count(),5);
    await act('.toast-action');
    assert.equal(await el('.cue').count(),6);assert.equal(await read(cue(4)),'Until the sky turns blue.');
    await el(cue(3)).fill('Longer caption '.repeat(12));await fit();
    await shot('long-line-'+width);
    await act('#undo');
    await act('#add');
    assert.equal(await el('.cue').count(),7);assert(await shown('#issues'));
    await act('#undo');assert.equal(await el('.cue').count(),6);assert(!await shown('#issues'));
    await act('#export-link');await el('#code b').waitFor();
    await el('#filename').fill('');assert(await el('#download').isDisabled());
    await el('#filename').fill('../bad/name');assert(await el('#download').isDisabled());
    await el('#filename').fill('shore');assert(await el('#download').isEnabled());
    const {parsed}=await verifyFile(page,()=>act('#download'),'shore.vtt');
    assert.equal(parsed.length,6);assert.equal(parsed[3].text,'Until the sky turns blue.');
    await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copied=v;}}});});
    await act('#copy-file');await el('#copy-file.confirmed').waitFor();
    assert.equal(await page.evaluate(()=>window.copied),await text('#code'));
    console.log(width,'drafts, timing rules, split, merge, add, delete, undo, name checks, copy and download passed');
    await act('#new-project');
    await el('#source').fill('    ');await act('#make');assert(await shown('#new-error'));
    await el('#source').fill('A'.repeat(5100));assert(await shown('#new-error'));
    await el('#source').fill('On the water.\nUnder the bridge.');
    await el('#length').fill('00:70');await act('#make');assert(await shown('#new-error'));
    await el('#length').fill('0.1');await act('#make');assert(await shown('#new-error'));
    await page.keyboard.press('Escape');await act('#new-project');
    assert.equal(await read('#source'),'On the water.\nUnder the bridge.');
    await act('#cancel-project');await act('#new-project');assert.equal(await read('#source'),'');
    await el('#source').fill('I waited.\nThe song went on.');
    await el('#media-file').setInputFiles({name:'blank.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('invalid')});
    await el('#new-error').waitFor({state:'visible'});
    await el('#media-file').setInputFiles(path.resolve('site/assets/audio/forest.mp3'));
    await el('#length:disabled').waitFor({state:'visible'});
    await act('#make');await page.waitForURL(/editor.*project=p-/);await wait();
    assert.equal(await text('.total'),'00:18');
    await page.reload();await wait();await act('.play');
    await page.waitForFunction(()=>Passage.player.media?.currentTime>.2);
    assert(await page.evaluate(()=>Passage.player.media.src.startsWith('blob:')));
    await act('.play');await fit();await shot('audio-'+width);
    await act('#new-project');
    const video=path.join(work,'local-clip.mp4');
    if(!fs.existsSync(video))execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','color=c=0x223f31:s=320x180:r=12:d=4','-c:v','libx264','-pix_fmt','yuv420p',video]);
    await el('#media-file').setInputFiles(video);
    await el('#length:disabled').waitFor();
    await el('#source').fill('A green frame.\nFour seconds.');
    await act('#make');
    await el('video').waitFor();
    await wait();
    assert.equal(await text('.total'),'00:04');
    await act('.play');await page.waitForFunction(()=>Passage.player.media?.currentTime>.15);
    await act('.play');await fit();
    await page.reload();await wait();assert(await shown('video'));
    console.log(width,'project input errors, draft and cancellation, audio and video import, replay after reload passed');
    await close();
  }catch(e){console.error('Failed',width,page.url(),errors);await shot('fail-edges-'+width).catch(()=>{});throw e;}
}
unit();
run(async env=>{await exercise(env,1240,800);await exercise(env,375,812);}).catch(e=>{console.error(e);process.exitCode=1;});
