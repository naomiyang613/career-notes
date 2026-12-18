import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
const root=path.resolve('out');
const prefix=process.env.NEXT_PUBLIC_BASE_PATH || '';
const port=Number(process.env.PORT || 8080);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.xml':'application/xml','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{
 try {
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(prefix && pathname!==prefix && !pathname.startsWith(`${prefix}/`)){res.writeHead(404);res.end('Not found');return}
  let relative=pathname.slice(prefix.length)||'/';
  if(!path.extname(relative) && !relative.endsWith('/')){res.writeHead(301,{Location:`${pathname}/`});res.end();return}
  if(relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,`.${relative}`);
  if(!file.startsWith(`${root}${path.sep}`)){res.writeHead(403);res.end();return}
  const extension=path.extname(file); let bytes=await fs.readFile(file);
  const headers={'Content-Type':types[extension]||'application/octet-stream','Cache-Control':relative.startsWith('/_next/')?'public, max-age=31536000, immutable':'no-cache','Vary':'Accept-Encoding'};
  if(/\bgzip\b/.test(req.headers['accept-encoding']||'') && /\.(html|js|css|json|txt|svg|xml)$/.test(file)){bytes=gzipSync(bytes);headers['Content-Encoding']='gzip'}
  headers['Content-Length']=bytes.length;res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404);res.end('Not found')}
});
server.listen(port,'127.0.0.1',()=>console.log(`Preview: http://127.0.0.1:${port}${prefix}/`));
