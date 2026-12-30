import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.js';
const origin='https://bison.test';
function mockDb(){const values=new Map();return {values,prepare(query){return {bind(...args){return {async run(){if(!values.has(args[0]))values.set(args[0],args)}}},async all(){return {results:[...values.values()].map(([phone,locale,consented_at])=>({phone,locale,consented_at}))}}}}}}
const register=(mobile,consent,env)=>worker.fetch(new Request(origin+'/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mobile,consent,locale:'fa'})}),env);
test('Persian and English landing',async()=>{for(const lang of ['fa','en']){const r=await worker.fetch(new Request(origin+'/?lang='+lang),{});assert.equal(r.status,200);assert.match(await r.text(),new RegExp('lang="'+lang+'"'));}});
test('normalizes and deduplicates leads; invalid or non-consenting rejected',async()=>{const DB=mockDb();const env={DB};assert.equal((await register('۰۹۱۲۳۴۵۶۷۸۹',true,env)).status,200);assert.equal((await register('+989123456789',true,env)).status,200);assert.equal(DB.values.size,1);assert.equal((await register('123',true,env)).status,400);assert.equal((await register('09123456789',false,env)).status,400);});
test('CSV export requires the configured secret',async()=>{const DB=mockDb(),env={DB,ADMIN_KEY:'test-secret'};const download=(key)=>worker.fetch(new Request(origin+'/admin/export',{method:'POST',body:new URLSearchParams({key})}),env);assert.equal((await download('bad')).status,403);assert.equal((await download('test-secret')).status,200);});
