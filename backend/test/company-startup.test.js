import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import pg from 'pg';
import {dropFixtureDatabase} from './fixtures/database-cleanup.js';

test('clean company installation starts, authenticates its administrator and exposes no imported records', {
 skip:!process.env.BOOTSTRAP_TEST_DATABASE_URL,
},async()=>{
 const url=new URL(process.env.BOOTSTRAP_TEST_DATABASE_URL);
 assert.ok(['127.0.0.1','localhost'].includes(url.hostname));
 assert.equal(url.pathname,'/albaik_bootstrap_test');
 const bootstrap=new pg.Pool({connectionString:url.toString()});
 await bootstrap.query('CREATE DATABASE albaik_company_startup_test');
 url.pathname='/albaik_company_startup_test';
 const cwd=fileURLToPath(new URL('../',import.meta.url));
 const password=randomBytes(24).toString('hex');
 // Bind to an ephemeral port: no collision with another company's local API.
 const env={...process.env,DATABASE_URL:url.toString(),JWT_SECRET:randomBytes(32).toString('hex'),ADMIN_EMAIL:'admin@example.test',ADMIN_PASSWORD:password,PORT:'0',FRONTEND_URL:'http://127.0.0.1:8081'};
 let server;
 const launch=(script)=>spawn(process.execPath,[script],{cwd,env,stdio:['ignore','pipe','pipe']});
 try{
  const init=launch('scripts/init-clean-database.js');
  let initErrors='';init.stderr.on('data',chunk=>initErrors+=chunk);
  assert.equal(await new Promise(resolve=>init.once('exit',resolve)),0,initErrors);
  // A second initialization preserves the marker and remains safe.
  const repeat=launch('scripts/init-clean-database.js');repeat.stderr.resume();repeat.stdout.resume();
  assert.equal(await new Promise(resolve=>repeat.once('exit',resolve)),0);
  server=launch('src/server.js');
  let logs='';server.stdout.on('data',chunk=>logs+=chunk);server.stderr.resume();
  let port;
  for(let i=0;i<80;i++){
   port=/PORT:\s*(\d+)/.exec(logs)?.[1];
   if(port && port!=='0')break;
   await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(port && port!=='0','API must report its listening port');
  const base='http://127.0.0.1:'+port;
  assert.equal((await fetch(base+'/health')).status,200);
  const res=await fetch(base+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'ADMIN',password})});
  assert.equal(res.status,200);
  const body=await res.json();assert.equal(body.ok,true);assert.ok(body.accessToken);
  for(const table of ['employees','payroll','branches']){
   const response=await fetch(base+'/api/data/'+table+'?select=*',{headers:{Authorization:'Bearer '+body.accessToken}});
   assert.equal(response.status,200);assert.deepEqual(await response.json(),[]);
  }
  assert.equal((await fetch(base+'/api/data/employees?select=*')).status,401);
 }finally{
  if(server && server.exitCode===null){const exited=new Promise(resolve=>server.once('exit',resolve));server.kill('SIGTERM');await exited;}
  await dropFixtureDatabase(bootstrap,'albaik_company_startup_test');await bootstrap.end();
 }
});
