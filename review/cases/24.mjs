import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
export const fixedShell=true
export const selectable='.sentence'
export async function test({p,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,ms=350)=>{await el(s).click();await settle(ms)}
 const cue='.cue:nth-child(2) ',line=el(cue+'.cue-text'),start=el(cue+'[data-field=start]'),end=el(cue+'[data-field=end]')
 const original=await p.locator('.sentence').allInnerTexts()
 expect(original.length===8&&original[1].includes('narrow path'),'Eight original Lighthouse captions',original)
 await press(el('.play'),'Enter')
 await p.waitForFunction(()=>window.Passage.player.time>210,null,{timeout:3500})
 await click('.play')
 const playback=await p.evaluate(()=>({ms:Passage.player.time,playing:Passage.player.playing}))
 expect(!playback.playing&&playback.ms>210,'Keyboard starts playback and pause retains position',playback)
 await click('.project-heading [data-page-link=editor]');await record('inside',900)
 expect(path().includes('editor.html')&&await line.inputValue()===original[1],'The same caption opens in the editor',await line.inputValue())
 const correction='I follow the path to the lighthouse.'
 await line.click()
 await burst('Replace the second caption and update the clip preview',()=>line.fill(correction),680)
 expect((await text('.caption span')).trim()===correction,'Preview follows the text edit',await text('.caption span'))
 await click('#undo');expect(await line.inputValue()===original[1],'Undo restores the unedited sentence')
 await click('#redo');expect(await line.inputValue()===correction,'Redo restores the corrected sentence')
 await start.fill('00:03.850');await end.fill('00:06.450');await end.press('Tab');await settle()
 expect(await el('#issues').isHidden(),'The new interval fits between its neighbours')
 await p.reload({waitUntil:'domcontentloaded'});await settle(770)
 expect(await line.inputValue()===correction&&await start.inputValue()==='00:03.850'&&await end.inputValue()==='00:06.450','Reload keeps the edit and both timestamps')
 await el(cue+'.cue-play').click()
 await p.waitForFunction(()=>Passage.player.playing&&Passage.player.time>4130,null,{timeout:3700})
 const playing=await p.evaluate(()=>({ms:Passage.player.time,caption:document.querySelector('.caption span').textContent}))
 expect(playing.ms<6450&&playing.caption===correction,'Playing the edited interval shows the new line',playing)
 await click(cue+'.cue-play')
 if(check.noVerticalScroll||check.fixedWorkflow)await record('middle')
 await click('#export-link');await mark('VTT export')
 await el('#filename').fill('coast-revised.vtt')
 await el('#numbers').check();await settle(450)
 const preview=await el('#code').textContent()
 expect(preview.includes('00:00:03.850 --> 00:00:06.450')&&preview.includes(correction),'Preview includes both revised times and the caption')
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:6000}),el('#download').click()])
 const bytes=await readFile(await file.path()),raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 const download={file:file.suggestedFilename(),size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
 expect(download.file==='coast-revised.vtt'&&raw.startsWith('WEBVTT')&&(await text('#size'))===bytes.length+' bytes','Download name, UTF-8 header and byte count match the export',download)
 const cues=await p.evaluate(async payload=>{
   const reader=document.createElement('video')
   const node=document.createElement('track')
   const url=URL.createObjectURL(new Blob([new Uint8Array(payload)],{type:'text/vtt'}))
   try{
    await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(new Error('Timed out waiting for caption data')),4500)
     node.onloadeddata=node.onload=()=>{clearTimeout(timeout);resolve()}
     node.onerror=()=>{clearTimeout(timeout);reject(new Error('WebVTT could not be read'))}
     node.kind='captions';node.srclang='en';node.src=url
     reader.append(node);node.track.mode='hidden'
    })
    return Array.from(node.track.cues,t=>({id:t.id,start:Math.round(1000*t.startTime),end:Math.round(1000*t.endTime),text:t.getCueAsHTML().textContent}))
   }finally{node.remove();URL.revokeObjectURL(url)}
 },[...bytes])
 const ok=cues.length===8&&cues.every((row,i)=>row.id===String(i+1)&&row.end>row.start&&row.start>=(i?cues[i-1].end:0)&&row.text===(i===1?correction:original[i]))
 expect(ok&&cues[1].start===3850&&cues[1].end===6450,'Chrome parsed all eight cues with matching text, order and corrected timing',cues)
 check.download={...download,webvtt:raw}
 await file.delete()
 if(check.noVerticalScroll||check.fixedWorkflow)await record('end',730)
 await back(/editor\.html/)
 expect(await line.inputValue()===correction,'Back from export preserves the corrected caption')
 check.changedChoice={from:original[1],to:correction,startMs:3850,endMs:6450}
}
