import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Memory from '../web/memory.js';
import { previews } from './previews.mjs';
import { preview } from '../viewer/template.mjs';

const load = name => JSON.parse(readFileSync(new URL('../out/'+name,import.meta.url),'utf8'));
let steps=0;
for (const name of Object.keys(previews)) {
  const {states,capacity}=Memory.create(load(name));
  assert(capacity>=192 && capacity%16===0);
  for (const {parts,used,counts,objects,refs} of states) {
    let end=0;
    for (const p of parts) {
      assert(p.size>0 && p.start>=end && p.end<=capacity, name+' allocation bounds');
      if (p.bytes) assert.equal(p.bytes.length,p.size);
      if (p.target!==null) assert(refs.get(p.target).includes(p));
      end=p.end;
    }
    for(const o of objects.values()){
      assert.equal(o.parts.reduce((n,p)=>n+p.size,0),o.size);
      assert.equal(o.parts.at(-1).end,o.start+o.size);
    }
    assert.equal(used,counts.stack+counts.heap+counts.data);
    assert.equal(used,parts.reduce((n,p)=>n+p.size,0));
    steps++;
  }
}

const java=Memory.create(load('trace.json')).states;
const change=java.find(s=>s.parts.some(p=>p.hot&&p.label==='age'&&p.value?.value==='21'));
const age=change.parts.find(p=>p.hot&&p.label==='age');
assert.deepEqual([...age.previous],[20,0,0,0]);
assert.deepEqual([...age.bytes],[21,0,0,0]);
assert.equal(age.block.size,24);
assert.deepEqual(change.refs.get(age.block.id).map(p=>p.label).sort(),['alias','u','user']);
assert.equal(change.parts.filter(p=>p.hot).length,1);
const last=java.at(-1);
assert.deepEqual(last.refs.get(age.block.id).map(p=>p.label),['user']);
assert.equal(last.parts.find(p=>p.label==='alias').target,null);
const name=change.parts.find(p=>p.label==='name' && p.block.id===age.block.id);
assert(change.refs.get(name.target).includes(name));
assert.equal(change.objects.get(name.target).parts[0].head,true);

const python=Memory.create(load('trace-py-traverse.json')).states;
assert.equal(python[12].parts.find(p=>p.hot).label,'max_v');
assert.equal(python[12].counts.heap,64);
assert.equal(python[12].counts.stack,64);
assert.equal(python.at(-1).counts.stack,16);
assert.equal(python.at(-1).counts.heap,0);

const obj=id=>({id,type:'Box',fields:[]});
const v={kind:'primitive',type:'long',value:'-2'};
const {states}=Memory.create({
  meta:{config:{endianness:'big'},regions:[{kind:'objects',slot:'arena'},{kind:'bindings',slot:'globals'}]},
  steps:[[1,2],[2],[3,2]].map(ids=>({regions:{arena:ids.map(obj),globals:{k:v}}}))
});
assert.equal(states[2].objects.get('3').start,states[0].objects.get('1').start);
assert(states[2].objects.get('3').reused);
assert.deepEqual([...states[0].parts[0].bytes],[255,255,255,255,255,255,255,254]);
const trace=load('trace.json');
trace.meta.source='</script><script>test</script> $&';
const html=preview(trace);
assert(!html.includes(trace.meta.source));
assert.equal(JSON.parse(html.match(/<script id="trace-data"[^>]*>(.*?)<\/script>/s)[1]).meta.source,trace.meta.source);
console.log('OK:',steps,'steps, bounds, sizes, writes, references, reuse, encoding and embedding');
