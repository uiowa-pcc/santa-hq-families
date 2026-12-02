import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { handleNearEvents } from './near-events.js';
const port=Number(process.env.NEAR_PREVIEW_PORT||4178);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2'};
const prefix=new Set(['peppermint-art','guide-fonts','planner-art','christmas-plans-art','thumbnail-art','kid-art']);
const base=new Set(['near-preview.html','near-planner.js','christmas-plans.js','christmas-plans.css']);
createServer(async (req,res)=>{
 try{
  const url=new URL(req.url,'http://'+(req.headers.host||'localhost:'+port));
  if(['/api/near/events','/api/near/import'].includes(url.pathname)){
   const bodyAllowed=req.method==='POST';
   const r=await handleNearEvents(new Request(url,{method:req.method,headers:req.headers,...(bodyAllowed?{body:req,duplex:'half'}:{})}),process.env,url);
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return;
  }
  const file=url.pathname==='/'?'near-preview.html':url.pathname.slice(1);
  const [folder,name]=file.split('/');
  if(!base.has(file)&&!(prefix.has(folder)&&name&&file===folder+'/'+name&&/^[a-z0-9-]+\.(?:webp|woff2)$/.test(name))){res.writeHead(404).end();return}
  const body=await readFile(new URL(file,import.meta.url));
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(body);
 }catch{res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Preview temporarily unavailable.'}))}
}).listen(port,'127.0.0.1',()=>console.log('Christmas Near You → http://localhost:'+port));
