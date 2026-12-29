import {lookup} from './worker/live.mjs';
// Start with: node local-server.mjs. This is a localhost research helper, not a hosting endpoint.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {status,draftLocal} from './local-model.mjs';
const port=8787,host='127.0.0.1',origin='http://'+host+':'+port,root=fileURLToPath(new URL('./web/',import.meta.url));
const type={'.svg':'image/svg+xml','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wasm':'application/wasm','.js':'text/javascript','.html':'text/html; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json','.zip':'application/zip'};
let busy=false;
const send=(res,code,data,mime='application/json')=>{res.writeHead(code,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(mime==='application/json'&&!Buffer.isBuffer(data)?JSON.stringify(data):data)};
const server=createServer(async(req,res)=>{
 if(req.headers.host!==host+':'+port||req.headers.origin&&req.headers.origin!==origin){send(res,403,{error:'Local access only.'});return}
 const url=new URL(req.url,origin);
 if(url.pathname==='/api/sources'){
  const result=await lookup(new Request(url,{method:req.method}));
  send(res,result.status,await result.json());return
 }

 if(url.pathname==='/api/local/status'&&req.method==='GET'){send(res,200,await status());return}
 if(url.pathname==='/api/local/draft'&&req.method==='POST'){
  if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json')){send(res,403,{error:'Same-origin JSON requests only.'});return}
  if(busy){send(res,429,{error:'A local draft is already running.'});return}
  busy=true;const abort=new AbortController();res.on('close',()=>{if(!res.writableEnded)abort.abort()});
  try{
   let chunks=[];let bytes=0;for await(const c of req){bytes+=c.length;if(bytes>4000){send(res,413,{error:'Request too large.'});return}chunks.push(c)}
   let data;try{data=JSON.parse(Buffer.concat(chunks))}catch{send(res,400,{error:'Invalid JSON.'});return}
   if(typeof data.question!=='string'||!data.question.trim()||data.question.length>560||!['all','F','R','G'].includes(data.scope)){send(res,400,{error:'Use a research question and a valid source.'});return}
   const result=await draftLocal(data.question,data.scope,{signal:abort.signal});if(!res.destroyed)send(res,200,{...result,raw:undefined});
  }catch(e){if(!res.destroyed)send(res,503,{error:e.message||'Local model unavailable.'})}finally{busy=false}return
 }
 if(req.method!=='GET'){send(res,405,{error:'Method not allowed.'});return}
 let filename;try{filename=decodeURIComponent(url.pathname)}catch{send(res,400,{error:'Invalid path.'});return}
 if(filename==='/')filename='/index.html';
 const full=path.resolve(root,'.'+filename);
 if(!full.startsWith(root)||!type[path.extname(full)]||filename.split('/').some(s=>s.startsWith('.'))){send(res,404,{error:'Not found.'});return}
 try{send(res,200,await readFile(full),type[path.extname(full)])}catch{send(res,404,{error:'Not found.'})}
});
server.listen(port,host,()=>console.log('RiskLens local edition: '+origin+' (press Ctrl-C to stop)'));
