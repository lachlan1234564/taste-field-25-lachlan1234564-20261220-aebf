import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json',ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2',avif:'image/avif',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',gif:'image/gif',ico:'image/x-icon',mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',flac:'audio/flac',ogg:'audio/ogg',mp4:'video/mp4',webm:'video/webm',vtt:'text/vtt',txt:'text/plain; charset=utf-8',md:'text/markdown; charset=utf-8',pdf:'application/pdf',wasm:'application/wasm'}
export async function serve(root,allowed='/'){
 root=fs.realpathSync(root)
 const server=http.createServer((req,res)=>{
  const fail=(code)=>{res.writeHead(code,{'Content-Type':'text/plain'});res.end('HTTP '+code)}
  try{
   if(!['GET','HEAD'].includes(req.method))return fail(405)
   const url=new URL(req.url,'http://127.0.0.1/')
   let u=decodeURIComponent(url.pathname)
   if(!u.startsWith(allowed)||u.split('/').some(x=>x.startsWith('.')||x.includes('\\')))return fail(403)
   let file=path.join(root,u)
   if(!fs.existsSync(file))return fail(404)
   if(fs.statSync(file).isDirectory()){
    if(!u.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return}
    file=path.join(file,'index.html')
   }
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return fail(404)
   file=fs.realpathSync(file)
   if(!file.startsWith(root+path.sep))return fail(403)
   const size=fs.statSync(file).size
   const headers={'Content-Type':types[path.extname(file).slice(1).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
   let start=0,end=size-1,code=200
   const parts=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/)
   if(parts){
    start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]))
    end=parts[1]&&parts[2]?Math.min(end,Number(parts[2])):end
    if(start>end||end>=size)return fail(416)
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    code=206
   }
   headers['Content-Length']=end-start+1
   res.writeHead(code,headers)
   if(req.method==='HEAD'||!size){res.end();return}
   const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res)
  }catch{if(res.headersSent)res.destroy();else fail(400)}
 })
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
 return {server,origin:'http://127.0.0.1:'+server.address().port,close:()=>{server.closeAllConnections();server.close()}}
}
