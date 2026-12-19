import test from 'node:test'
import assert from 'node:assert/strict'
import {groups,samples,matches,supports} from './catalog.js'
import {contains} from './map.js'
import streets from './streets.js'

test('Imphal overview includes named community roads at valid map positions',()=>{
 const names=new Set(streets.map(row=>row[0]))
 assert.equal(names.size,streets.length)
 for(const name of ['Thangmeiband Watham Leirak','Thangmeiband Polem Leikai Road','Ayangpalli Road'])assert(names.has(name))
 for(const [,lng,lat,angle] of streets)assert(lng>93.8&&lng<94.1&&lat>24.7&&lat<24.95&&Math.abs(angle)<=90)
})

const results=(kind,query='')=>samples.filter(item=>matches(item,kind,null,null,query))
test('each demo listing can be created from the directory',()=>{
 for(const s of samples)assert(groups.some(g=>supports(g,s.category)&&g.items.includes(s.tag)),s.title)
 assert.equal(new Set(groups.map(g=>g.name)).size,groups.length)
})
test('search cannot leak across listing types even at a shared address',()=>{
 assert.equal(results('All').length,samples.length)
 assert.equal(results('Jobs').length,2)
 assert.equal(results('Jobs','room').length,0)
 assert.deepEqual(results('Jobs','coffee').map(s=>s.category),['Jobs'])
 assert.equal(results('Offers').length,4)
 assert(results('Offers').every(s=>s.offer))
})
test('resort selection excludes other businesses',()=>{
 const stays=groups.find(g=>g.name==='Homes & Stays')
 const items=samples.filter(s=>matches(s,'Businesses',stays,'Resorts',''))
 assert.equal(items.length,2)
 assert(items.every(s=>s.tag==='Resorts'))
})
test('footprint matching respects courtyards and disconnected buildings',()=>{
 const square=n=>[[0,0],[n,0],[n,n],[0,n],[0,0]]
 const footprint={type:'Polygon',coordinates:[square(4),square(1)]}
 assert(contains(footprint,[2,2]))
 assert(!contains(footprint,[.5,.5]))
 assert(!contains(footprint,[6,6]))
 assert(contains({type:'MultiPolygon',coordinates:[footprint.coordinates,[square(7)]]},[6,6]))
})
