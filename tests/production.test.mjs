import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('production API returns a sanitized error with database configuration unavailable',async()=>{
  const port=Number(process.env.FAILURE_TEST_PORT||3198);
  const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{
    env:{...process.env,DATABASE_URL:'unusable-test-value'},stdio:['ignore','pipe','pipe'],windowsHide:true
  });
  const exited=once(child,'exit');
  try {
    await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('Test server failed to start')),30000);
      child.stdout.on('data',chunk=>{if(String(chunk).includes('Ready')){clearTimeout(timeout);resolve()}});
      child.once('exit',()=>{clearTimeout(timeout);reject(new Error('Test server stopped'))});
    });
    const response=await fetch('http://127.0.0.1:'+port+'/api/mechanics');
    assert.equal(response.status,503);
    assert.deepEqual(await response.json(),{error:'unavailable'});
    assert.match(response.headers.get('cache-control'),/no-store/);
  } finally {child.kill();await exited}
});
