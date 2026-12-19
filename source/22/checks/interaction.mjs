import {sleep} from './chrome.mjs'
import assert from 'node:assert/strict'
import http from 'node:http'
import {staticHandler, listenLocal} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs'

export async function withSubfolder(callback) {
  const handle=staticHandler('site')
  const log=[]
  const server=http.createServer((req,res)=>{
    log.push([req.method,req.url])
    if(!req.url.startsWith('/reisen/haus-ufer/')) {
      res.writeHead(404).end()
      return
    }
    req.url=req.url.slice('/reisen/haus-ufer'.length)
    handle(req,res)
  })
  const port=await listenLocal(server,0)
  try {
    await callback('http://127.0.0.1:'+port+'/reisen/haus-ufer/')
    assert(log.every(([method,url])=>method==='GET' && url.startsWith('/reisen/haus-ufer/') && !url.includes('testgast')),JSON.stringify(log))
    console.log('Local subfolder requests only, all GET, no message information:',log.length)
  } finally {
    server.closeAllConnections()
    await new Promise(resolve=>server.close(resolve))
  }
}
export function driver({call,evaluate,until},isMobile) {
  const get=s=>evaluate(selector=>{
    const el=document.querySelector(selector)
    return el && ('value' in el ? el.value : el.innerText.replace(/\s+/g,' ').trim())
  },s)
  async function key(k,modifiers=0){
    const nums={Tab:9,Enter:13,Escape:27,ArrowDown:40,ArrowUp:38,ArrowLeft:37,ArrowRight:39,' ':32,End:35,Home:36,PageUp:33,PageDown:34}
    const properties={key:k,code:k===' '?'Space':k,windowsVirtualKeyCode:nums[k]??k.charCodeAt(0),modifiers}
    for(const type of ['keyDown','keyUp']) await call('Input.dispatchKeyEvent',{type,...properties,...(k==='Enter'&&type==='keyDown'?{text:'\r',unmodifiedText:'\r'}:{})})
    await sleep(45)
  }
  async function locate(selector){
    await until(s=>{
      const el=document.querySelector(s)
      return !!el?.checkVisibility() && el.getBoundingClientRect().width>0
    },selector)
    await evaluate(s=>{
      const el=document.querySelector(s)
      const r=el.getBoundingClientRect()
      if(r.top<0||r.bottom>innerHeight) el.scrollIntoView({block:'center',behavior:'instant'})
    },selector)
    await sleep(40)
    const point=await evaluate(s=>{
      const el=document.querySelector(s)
      const r=el.getBoundingClientRect()
      const x=Math.round((r.left+r.right)/2), y=Math.round((r.top+r.bottom)/2)
      const node=document.elementFromPoint(x,y)
      return {x,y,valid:el.contains(node)||node?.closest('label')===el.parentElement,other:node?.outerHTML?.slice(0,170)}
    },selector)
    assert(point.valid,'Covered: '+selector+' by '+point.other)
    return {x:point.x,y:point.y}
  }
  async function click(selector) {
    const {x,y}=await locate(selector)
    if(isMobile) {
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y})
      await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1})
      await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})
    }
    await sleep(65)
  }
  const type=async(s,text)=>{
    await click(s)
    await call('Input.insertText',{text})
  }
  const set=async(s,v)=>{
    await evaluate(([selector,value])=>{
      const field=document.querySelector(selector)
      field.value=value
      field.dispatchEvent(new Event('input',{bubbles:true}))
      field.dispatchEvent(new Event('change',{bubbles:true}))
    },[s,v])
  }
  const view=(s,v)=>until(([selector,value])=>{
    const el=document.querySelector(selector)
    return el?.checkVisibility() && (!value || el.innerText.replace(/\s+/g,' ').includes(value))
  },[s,v])
  const path=page=>until(page=>location.pathname.endsWith('/'+page) && document.readyState==='complete',page)
  return {get,key,click,type,set,view,path,locate}
}
