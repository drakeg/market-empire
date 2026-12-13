const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

function start(dataFile) {
  const port = 3100 + Math.floor(Math.random() * 500);
  const child = spawn(process.execPath, ['src/server.js'], { env: { ...process.env, PORT: port, HOST: '127.0.0.1', DATA_FILE: dataFile, MUTATION_TOKEN: 'test-token' } });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve({ child, port }), 500);
    child.once('error', reject);
    child.once('exit', code => { clearTimeout(timer); reject(new Error(`server exited: ${code}`)); });
  });
}
const request = (port, url, options = {}) => fetch(`http://127.0.0.1:${port}${url}`, { ...options, headers: { 'content-type': 'application/json', ...(options.headers || {}) } });
const auth = { 'x-market-token': 'test-token' };

test('API protects mutations, rejects invalid input, and persists across restart', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'market-empire-'));
  const file = path.join(dir, 'company.json');
  let run = await start(file); t.after(() => run.child.kill());
  let response = await request(run.port, '/api/company', { method: 'POST', body: JSON.stringify({ name: 'First' }) });
  assert.equal(response.status, 401);
  response = await request(run.port, '/api/company', { method: 'POST', headers: auth, body: JSON.stringify({ name: 'First' }) });
  assert.equal(response.status, 201);
  response = await request(run.port, '/api/company', { method: 'POST', headers: auth, body: JSON.stringify({ name: 'Second' }) });
  assert.equal(response.status, 409);
  response = await request(run.port, '/api/trade', { method: 'POST', headers: auth, body: JSON.stringify({ asset: 'nope', quantity: 1 }) });
  assert.equal(response.status, 400);
  run.child.kill();
  run = await start(file); t.after(() => run.child.kill());
  response = await request(run.port, '/api/company');
  assert.equal((await response.json()).name, 'First');
});

test('API rejects oversized request bodies', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'market-empire-'));
  const run = await start(path.join(dir, 'company.json'));
  try {
    const response = await request(run.port, '/api/company', { method: 'POST', headers: auth, body: JSON.stringify({ name: 'x'.repeat(20000) }) });
    assert.equal(response.status, 400);
  } finally { run.child.kill(); }
});
