const fs = require('node:fs')
const { gunzipSync } = require('node:zlib')
const out = 'dist'
fs.mkdirSync(out, {recursive:true})
for (const file of [
  'app.js','atlas.css','catalog.js','clouds.png','directory.js','display.woff2',
  'earth.jpg','FONT-LICENSE.txt','globe.js','italic.woff2','map.js','market.js','style.css'
]) fs.copyFileSync(file, out+'/'+file)
const lib = 'node_modules/maplibre-gl/dist/'
for (const file of ['maplibre-gl.css','maplibre-gl.js']) fs.copyFileSync(lib+file,out+'/'+file)
fs.writeFileSync(out+'/index.html',fs.readFileSync('index.html','utf8').replaceAll(lib,''))
// Static hosts do not send the local server's Content-Encoding header.
for (const file of fs.readdirSync('.').filter(name=>/^imphal-\d+-\d+\.pbf$/.test(name))) {
  fs.writeFileSync(out+'/'+file,gunzipSync(fs.readFileSync(file)))
}
