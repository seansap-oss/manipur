const fs = require('node:fs')
const { gunzipSync } = require('node:zlib')
const out = 'dist'
fs.mkdirSync(out, {recursive:true})
for (const file of [
  'app.js','atlas.css','catalog.js','clouds.png','directory.js','display.woff2','streets.js','browse.css','browse.js','location.js','live.js',
  'earth.jpg','FONT-LICENSE.txt','globe.js','italic.woff2','map.js','market.js','style.css'
]) fs.copyFileSync(file, out+'/'+file)
const lib = 'node_modules/maplibre-gl/dist/'
const url=process.env.VITE_SUPABASE_URL||''
const publicKey=process.env.VITE_SUPABASE_PUBLISHABLE_KEY||''
if(publicKey&&!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publicKey))throw Error('Use a Supabase publishable key only')
fs.writeFileSync(out+'/connection.js','export default '+JSON.stringify({url,publicKey}))
// Use only a browser-safe, domain-restricted public key.
const key=process.env.PUBLIC_MAPTILER_KEY
if(key){
  if(!/^[a-zA-Z0-9_-]+$/.test(key))throw Error('Invalid public imagery key format')
  fs.writeFileSync(out+'/map.js',fs.readFileSync('map.js','utf8').replace('__PUBLIC_MAPTILER_KEY__',key))
}
for (const file of ['maplibre-gl.css','maplibre-gl.js']) fs.copyFileSync(lib+file,out+'/'+file)
fs.writeFileSync(out+'/index.html',fs.readFileSync('index.html','utf8').replaceAll(lib,''))
// Static hosts do not send the local server's Content-Encoding header.
for (const file of fs.readdirSync('.').filter(name=>/^imphal-\d+-\d+\.pbf$/.test(name))) {
  fs.writeFileSync(out+'/'+file,gunzipSync(fs.readFileSync(file)))
}
