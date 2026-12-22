import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

test('monthly snapshots require authentication, isolate browsers and preserve the first export',async()=>{
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync('backups.sql','utf8'))
 const env={SITE_PASSWORD:'private-test-password-1234',BACKUPS:{prepare(query){
  const stmt=sql.prepare(query)
  return {bind:(...args)=>({
   run:()=>stmt.run(...args),first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)})
  })}
 }}}
 const origin='https://example.org'
 const api=origin+'/api/backups?device='
 const url=api+crypto.randomUUID()
 const call=(path,options)=>worker.fetch(new Request(path,options),env)
 assert.equal((await call(url)).status,401)
 const login=await call(origin+'/login',{method:'POST',headers:{origin},body:new URLSearchParams({password:env.SITE_PASSWORD})})
 const headers={origin,cookie:login.headers.get('set-cookie').split(';')[0]}
 const body=JSON.stringify({records:{'2026-12-22':{gym:'Attended',done:[2],kg:70,workout:'Run'}}})
 const post={method:'POST',headers,body}
 assert.equal((await call(url,{...post,headers:{cookie:headers.cookie}})).status,403)
 assert.equal((await call(url,{...post,body:'{"records":{}}'})).status,400)
 assert.equal((await call(url,post)).status,200)
 const list=await (await call(url,{...post,body:body.replace('Run','Walk')})).json()
 assert.equal(list.results.length,1)
 assert.equal(list.results[0].own,1)
 assert.equal((await (await call(api+crypto.randomUUID(),post)).json()).results.length,2)
 const download=origin+'/api/backups?id=1'
 assert.equal((await call(download)).status,401)
 assert.equal(await (await call(download,{headers})).text(),body)
 sql.close()
})
test('only signed-in visitors can load the planner',async()=>{
 const env={SITE_PASSWORD:'private-test-password-1234',ASSETS:{fetch:()=>new Response('planner')}}
 const page=new Request('https://example.org/items.js')
 assert.equal((await worker.fetch(page,env)).status,401)
 const login=await worker.fetch(new Request('https://example.org/login',{method:'POST',headers:{Origin:'https://example.org'},body:new URLSearchParams({password:env.SITE_PASSWORD})}),env)
 const cookie=login.headers.get('set-cookie').split(';')[0]
 const result=await worker.fetch(new Request(page,{headers:{cookie}}),env)
 assert.equal(await result.text(),'planner')
 assert.equal(result.headers.get('Cache-Control'),'private, no-store')
})
