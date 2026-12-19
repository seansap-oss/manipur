import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPoint,distance,near} from './location.js'
test('area snapping is default, stable and exact requires opt-in',()=>{
 const gps=[93.943254,24.815756]
 assert.deepEqual(publicPoint(gps),[93.94,24.82])
 assert.deepEqual(publicPoint(publicPoint(gps)),publicPoint(gps))
 assert.deepEqual(publicPoint(gps,'exact'),gps)
 assert.throws(()=>publicPoint([null,90]))
 assert.throws(()=>publicPoint([1,91]))
})
test('place and kilometre filters combine and handle the date line',()=>{
 const item={address:'Imphal East',point:[93.94,24.82]}
 assert(near(item,'east',[93.94,24.80],3))
 assert(!near(item,'east',[93.94,24.80],2))
 assert(!near(item,'west',null,0))
 assert(distance([179.99,0],[-179.99,0])<3)
})
