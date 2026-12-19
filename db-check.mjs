import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const ids=[1,2,3].map(i=>'00000000-0000-4000-8000-00000000000'+i)
const role=i=>db.exec("reset role;set role authenticated;select set_config('request.jwt.claim.sub','"+ids[i]+"',false)")
async function row(sql,params=[]){return (await db.query(sql,params)).rows[0]}
try{
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}');
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to anon,authenticated,service_role;`)
 for(const f of ['schema','migrations/012_simple_public_posting','migrations/013_listing_packages','migrations/014_photo_count','migrations/015_free_launch','manipur']){
  await db.exec(readFileSync('database/'+f+'.sql','utf8'))
 }
 for(const id of ids)await row('insert into auth.users(id) values ($1)',[id])
 await role(0)
 const seller=await row("insert into sellers(user_id,name,slug,whatsapp) values(auth.uid(),'Test Seller','test-seller','919876543210') returning id,whatsapp")
 assert.equal(seller.whatsapp,null)
 const ad=await row(`insert into listings(seller_id,category_id,title,price,images,status,map_lat,map_lng) values($1,'fashion','Test item',100,'["https://example.org/photo.jpg"]','published',24.82,93.94) returning id`,[seller.id])
 await assert.rejects(row('update listings set map_lat=24.82345 where id=$1',[ad.id]),/public_coordinates/)
 await role(1)
 const thread=await row('insert into direct_conversations(listing_id,buyer_id) values($1,auth.uid()) returning id',[ad.id])
 const send=t=>row('insert into direct_messages(conversation_id,sender_id,body) values($1,auth.uid(),$2)',[thread.id,t])
 await send('Is this available?')
 await role(0);await send('Yes, it is.')
 await role(1);assert.equal((await row('select count(*)::int n from direct_messages')).n,2)
 await role(2);assert.equal((await row('select count(*)::int n from direct_messages')).n,0)
 console.log('Database: privacy, buyer/seller replies and third-party isolation passed')
}catch(e){console.error(e.message,e.detail||'');process.exitCode=1}finally{await db.close()}
