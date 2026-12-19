import {launch,wait} from './browser.mjs';
const [file='index.html',width=1440,height=900,name='shot',std=16,mode='light'] = process.argv.slice(2);
const browser = await launch();
try {
  const tab = await browser.context(+width,+height,{standard:+std,dark:mode==='dark',reduced:mode==='reduce'});
  await tab.go(file);
  const debug = process.env.CHECK_JS;
  if(debug) console.log(await tab.js(debug));
  await tab.js(async () => {for (const im of document.querySelectorAll('main img')) im.loading='eager';});
  await wait(240);
  await tab.shot(name,process.env.FULL==='1');
  console.log(await tab.js(()=>{
    const over = [];
    for(const el of document.body.querySelectorAll('*:not(script, svg *, noscript, option)')) {
      const b=el.getBoundingClientRect();
      if ((b.right>innerWidth+1 || b.left< -2 || el.scrollWidth > el.clientWidth+2 && el.clientWidth>20) && b.width>1) over.push([el.className || el.tagName,Math.round(b.left),Math.round(b.right),el.clientWidth,el.scrollWidth]);
    }
    return {dimensions:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],over};
  }));
  if(tab.errors.length) console.log(tab.errors);
  await tab.close();
} finally {await browser.close();}
