import {run,sleep} from './chrome.mjs'
await run(async({viewport,go,shot,evaluate,call})=>{
  for(const item of process.argv.slice(2)){
    const [file,w='1440',h='900',target='',suffix='',motion='']=item.split(':')
    await viewport(+w,+h)
    await call('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:motion==='reduce'?'reduce':'no-preference'}]})
    await go(file)
    if(target) await evaluate(t=>{if(!Number.isNaN(+t)) scrollTo(0,+t); else document.querySelector(t)?.scrollIntoView({behavior:"instant"})},target)
    await sleep(370)
    const name=file.split(/[.?#]/)[0]+w+suffix
    console.log(name, await evaluate(()=>[innerWidth,document.body.scrollWidth,document.body.scrollHeight,scrollY]))
    await shot(name)
  }
})
