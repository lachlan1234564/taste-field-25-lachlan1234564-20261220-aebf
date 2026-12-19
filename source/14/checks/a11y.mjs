import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const base = pathToFileURL(path.resolve('site')+'/').href;
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
const pages=(await fs.readdir('site')).filter(f=>f.endsWith('.html'));
const issues=new Set();
try{
 for (const width of [390,1440]) {
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
  const p=await ctx.newPage();
  for(const file of pages) {
    await p.goto(base+file);
    await p.addScriptTag({path:'checks/node_modules/axe-core/axe.min.js'});
    await p.evaluate(()=>document.fonts.ready);
    const audit=async(key)=>{
      const data=await p.evaluate(async()=>{
        const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
        return {violations:result.violations.map(v=>({rule:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])})), warnings:result.incomplete.map(v=>v.id)};
      });
      for(const v of data.violations){const id=v.rule+'|'+v.nodes[0][0];if(!issues.has(id)) console.log(key,width,id,v.nodes[0][1]);issues.add(id)}
      results.push({key,width,...data});
    };
    await audit(file);
    if(file==='index.html'&&width===390){await p.locator('.ts-fold').click();await audit('menu')}
    if(file==='channel.html'){await p.locator('[data-pin="1"]').click();await p.locator('[data-tool="expand"]').click();await audit('dialog')}
  }
  await ctx.close();
 }
 console.log(results.length+' axe runs, '+issues.size+' issue groups');
 if(issues.size) process.exitCode=1;
 await fs.mkdir('checks/results',{recursive:true});
 await fs.writeFile('checks/results/axe.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
