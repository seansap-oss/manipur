const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={pbf:'application/vnd.mapbox-vector-tile',js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'}
const idx=process.argv.indexOf('--port')
http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const ext=name.split('.').pop()
 if (!Object.hasOwn(types,ext)||!/^([\w-]+\.\w+|node_modules\/maplibre-gl\/dist\/maplibre-gl\.(js|css))$/.test(name))return res.writeHead(404).end()
 const headers={'Content-Type':types[ext]}
 if(ext==='pbf')Object.assign(headers,{'Content-Encoding':'gzip','Cache-Control':'public,max-age=86400'})
 fs.readFile(path.join(__dirname,name),(err,data)=>err?res.writeHead(404).end():res.writeHead(200,headers).end(data))
}).listen(idx>=0?Number(process.argv[idx+1]):4173,'127.0.0.1')
