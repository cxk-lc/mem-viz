#!/usr/bin/env node
// Integration smoke test for the online IDE server.
//   node server/test.mjs                       # local sandbox (no Docker needed; CI friendly)
//   MEMVIZ_SANDBOX=docker node server/test.mjs # real Docker sandbox (requires python image)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.env.MEMVIZ_SANDBOX) process.env.MEMVIZ_SANDBOX = 'local';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import('./server.mjs');
const { DEFAULT_IMAGES } = await import('./sandbox.mjs');

function hasDockerImage(image) {
  if (process.env.MEMVIZ_SANDBOX !== 'docker') return true; // local mode uses host JDK
  try { execFileSync('docker', ['image', 'inspect', image], { stdio: 'ignore' }); return true; } catch { return false; }
}

const server = createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const created = [];
let passed = 0;
function ok(name) { passed++; console.log('  ok', name); }

try {
  let r = await fetch(base + '/api/health');
  assert.equal(r.status, 200);
  let j = await r.json();
  assert.equal(j.sandbox, process.env.MEMVIZ_SANDBOX);
  ok('health reports sandbox=' + j.sandbox);

  r = await fetch(base + '/api/examples');
  assert.equal(r.status, 200);
  j = await r.json();
  assert.ok(j.examples.some((e) => e.id === 'py-traverse' && e.source.includes('def main')));
  const traverse = j.examples.find((e) => e.id === 'py-traverse');
  ok('examples include py-traverse');

  r = await fetch(base + '/ide.html');
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('在线编程'));
  ok('ide page served');

  r = await fetch(base + '/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'python', source: traverse.source }),
  });
  j = await r.json();
  assert.equal(r.status, 200, JSON.stringify(j));
  assert.equal(j.ok, true);
  assert.equal(j.steps, 19);
  assert.match(j.shareUrl, /^\/s\/[a-f0-9]{12}$/);
  created.push(j.id);
  ok('POST /api/run traces Python example (19 steps)');

  r = await fetch(base + j.shareUrl);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes('id="trace-data"') && html.includes('python-settrace'));
  assert.ok(!html.includes('>/*__TRACE_DATA__*/<'));
  ok('share page embeds trace into viewer');

  r = await fetch(base + '/api/traces/' + j.id);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).trace.steps.length, 19);
  ok('GET /api/traces/:id returns stored trace');

  r = await fetch(base + '/api/run', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({language:'python',source:'n = 21\nprint("结果", n * 2)\n'}),
  });
  j = await r.json();
  assert.equal(r.status,200,JSON.stringify(j));
  created.push(j.id);
  assert.equal(j.stdout,'结果 42');
  assert.equal(j.steps,2);
  ok('custom Python source produces its own output and trace');

  // Java goes through the same run endpoint (local: host JDK; docker: JDK image).
  if (hasDockerImage(DEFAULT_IMAGES.java)) {
    const javaSource = await readFile(path.join(ROOT, 'samples', 'ReferenceDemo.java'), 'utf8');
    r = await fetch(base + '/api/run', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'java', source: javaSource }),
    });
    j = await r.json();
    assert.equal(r.status, 200, JSON.stringify(j));
    assert.equal(j.ok, true);
    assert.equal(j.steps, 16);
    created.push(j.id);
    assert.match(j.stdout,/Jerry age=21 count=3 created=1/);
    ok('POST /api/run traces Java example (16 steps)');
    r = await fetch(base + '/api/run', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({language:'java',source:'public class Main { public static void main(String[] args) { throw new RuntimeException("测试异常"); } }'}),
    });
    j = await r.json();
    assert.equal(r.status,422,JSON.stringify(j));
    assert.match(j.error,/测试异常/);
    ok('Java runtime failure returns a readable error');
  } else {
    console.log('  skip Java run test (docker image missing: ' + DEFAULT_IMAGES.java + ')');
  }

  r = await fetch(base + '/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'python', source: 'def main(:\n    pass\nmain()\n' }),
  });
  j = await r.json();
  assert.equal(r.status, 422);
  assert.equal(j.ok, false);
  assert.match(j.error, /SyntaxError/);
  ok('syntax error returns 422 with message');

  r = await fetch(base + '/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'ruby', source: 'puts 1' }),
  });
  assert.equal(r.status, 400);
  ok('unsupported language rejected');

  r = await fetch(base + '/api/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'python', source: 'x = 1\n' + 'a'.repeat(90 * 1024) }),
  });
  assert.equal(r.status, 413);
  ok('oversized source rejected');

  r = await fetch(base + '/s/000000000000');
  assert.equal(r.status, 404);
  ok('unknown share id returns 404');

  r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('MemViz'));
  ok('landing page served');
} finally {
  await new Promise((resolve) => server.close(resolve));
  for (const id of created) {
    await rm(path.join(ROOT, 'server', 'data', 'traces', id + '.json'), { force: true });
  }
}
console.log(`OK: ${passed} checks passed (sandbox=${process.env.MEMVIZ_SANDBOX})`);
