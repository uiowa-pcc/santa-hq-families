// Test-only HTTP server: actual Worker with a disposable SQLite D1 adapter.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createServer} from 'node:https';
import {resolve,extname} from 'node:path';
import worker from '../worker.js';
const db=new DatabaseSync(':memory:');
for(const f of readdirSync('.').filter(n=>/^\d{4}_.+\.sql$/.test(n)).sort())db.exec(readFileSync(f,'utf8'));
class Statement {
 constructor(q,args=[]){this.q=q;this.args=args}
 bind(...args){return new Statement(this.q,args)}
 async first(){return db.prepare(this.q).get(...this.args)||null}
 async all(){return {results:db.prepare(this.q).all(...this.args)}}
 async run(){return {meta:{changes:db.prepare(this.q).run(...this.args).changes}}}
}
const env={DB:{prepare:q=>new Statement(q),batch:async list=>{db.exec('BEGIN');try{const out=[];for(const s of list)out.push(await s.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}},PASSWORD_PEPPER:'fictional-browser-test-only-secret',SURPRISES_PEPPER:'fictional-browser-test-surprises-only-secret',FAMILY_ACCESS_ENABLED:'1'};
const root=resolve('public'),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer({key:readFileSync(process.argv[2]),cert:readFileSync(process.argv[3])},async(req,res)=>{
 try{
  const url=new URL(req.url,'https://'+req.headers.host);
  if(url.pathname.startsWith('/api/')){
   const body=[];for await(const chunk of req)body.push(chunk);
   const r=await worker.fetch(new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(body)}:{})}),env);
   res.statusCode=r.status;for(const [k,v] of r.headers)if(k!=='set-cookie')res.setHeader(k,v);
   if(r.headers.getSetCookie().length)res.setHeader('Set-Cookie',r.headers.getSetCookie());
   res.end(Buffer.from(await r.arrayBuffer()));return
  }
  let f=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!extname(f))f+='.html';
  if(!f.startsWith(root+'/')||!statSync(f).isFile())throw Error('missing');
  res.setHeader('Content-Type',types[extname(f)]||'application/octet-stream');res.end(readFileSync(f));
 }catch(e){res.statusCode=404;res.end('Missing')}
});
server.listen(0,'127.0.0.1',()=>console.log('https://127.0.0.1:'+server.address().port));
