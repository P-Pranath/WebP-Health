import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.js'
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
