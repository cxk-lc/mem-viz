import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const dir=mkdtempSync(join(tmpdir(),'memviz-js-'));
try {
  const source=join(dir,'sample.js'), out=join(dir,'trace.json');
  writeFileSync(source,[
    'let calls = 0;',
    'const list = [42];',
    'Object.defineProperty(list, 1, {get(){ calls++; return 7; }});',
    'const obj = { get constructor(){ calls++; return null; } };',
    'const value = list[0];',
    'console.log(calls, value);'
  ].join('\n'));
  const adapter=fileURLToPath(new URL('../adapters/js/memviz_js_adapter.mjs',import.meta.url));
  const stdout=execFileSync(process.execPath,[adapter,'--source',source,'--out',out],{encoding:'utf8',timeout:25000});
  assert.equal(stdout.trim(),'0 42');
  const trace=JSON.parse(readFileSync(out,'utf8'));
  assert(!trace.meta.truncated);
  const list=trace.steps.flatMap(s=>s.heap).find(o=>o.elements?.[1]?.type==='accessor');
  assert.equal(list.elements[0].value,'42');
  console.log('OK: JS Inspector preserves array values without calling getters');
} finally {
  rmSync(dir,{recursive:true,force:true});
}
