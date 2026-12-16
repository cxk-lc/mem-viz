// Teaching simulation of demand paging on top of the byte-accurate trace model.
// One cell = one byte (the smallest unit a program can address/allocate).
// One virtual page = meta.config.pageBytes bytes, detected by the adapter from
// the real operating system. Code / data / heap / stack live on separate pages.
// Addresses, frames, faults and swaps are a deterministic teaching replay, not
// measurements from a live process.
'use strict';
const Paging = (() => {
  const BASE = 0x100000;          // conventional low user-space base
  const FRAMES = 3;               // teaching physical page frames (fewer than the four segment pages -> visible swap-out)
  const TYPES = {boolean:1, bool:1, byte:1, char:2, short:2, int:4, float:4, long:8, double:8};
  const clamp = (v,d) => Number.isInteger(v) && v > 0 && v <= 65536 ? v : d;
  const align = (n,a) => Math.ceil(n/a)*a;
  const hex = n => '0x' + (n >>> 0).toString(16).toUpperCase().padStart(8,'0');

  function normalize(step, regions) {
    const byKind = {frames:[], objects:[], bindings:[]};
    for (const region of regions || []) {
      const data = step.regions?.[region.slot];
      if (data == null || !Array.isArray(byKind[region.kind])) continue;
      if (region.kind === 'bindings') byKind.bindings.push({slot:region.slot, data});
      else byKind[region.kind].push(...data);
    }
    const has = kind => regions?.some(r => r.kind === kind && step.regions?.[r.slot] != null);
    const bindings = has('bindings') ? byKind.bindings : [{slot:'static', data:step.statics || {}}];
    return {
      frames: has('frames') ? byKind.frames : step.frames || [],
      objects: has('objects') ? byKind.objects : step.heap || [],
      bindings: bindings.flatMap(({slot,data}) => {
        const pairs = Array.isArray(data) ? data.map(x => [x.name,x.value]) : Object.entries(data);
        return pairs.map(([name,value]) => ({name,value,key:JSON.stringify([slot,name])}));
      })
    };
  }

  function create(trace) {
    if (!trace?.meta || !Array.isArray(trace.steps) || !trace.steps.length) throw Error('没有可回放的执行步骤');
    const {meta, steps} = trace, c = meta.config || {};
    const pageBytes = clamp(c.pageBytes, 4096);
    const refSize = clamp(c.referenceBytes, 8);
    const alignment = clamp(c.objectAlignment, 8);
    const frameHeader = clamp(c.frameHeaderBytes, 8);
    const objHeader = clamp(c.objectHeaderBytes, 16);
    const arrHeader = clamp(c.arrayHeaderBytes, 16);
    const width = v => v?.kind === 'primitive' ? clamp(c.typeBytes?.[v.type] ?? TYPES[v.type], refSize) : refSize;
    const norm = steps.map(s => normalize(s, meta.regions));

    // Stable global offsets across the whole recording.
    const globals = new Map();
    for (const {bindings} of norm) for (const {key,value} of bindings)
      globals.set(key, Math.max(globals.get(key) || 0, width(value)));
    let dataBytes = 0;
    for (const [k,sz] of globals) { globals.set(k, dataBytes); dataBytes += sz; }

    const source = new TextEncoder().encode(String(meta.source || ''));
    const codeBytes = source.length;

    function sizeOf(o) {
      const array = o.kind === 'array' || o.kind === 'set';
      let size = array ? arrHeader : objHeader;
      if (o.kind === 'string') size += new TextEncoder().encode(String(o.display || '').replace(/^"|"$/g,'')).length;
      for (const v of (o.elements || [])) size += width(v);
      for (const f of (o.fields || [])) size += width(f.value);
      return align(size, alignment);
    }

    // Heap: first-fit reuse of aligned holes, stable across seeks.
    const live = new Map();
    let heapHigh = 0;
    const heapLayouts = norm.map(({objects}) => {
      const current = new Map(objects.map(o => [String(o.id), o]));
      for (const [id,h] of live) {
        const o = current.get(id);
        if (!o || sizeOf(o) !== h.size) live.delete(id);
      }
      const sorted = [...live.values()].sort((a,b) => a.start - b.start);
      const holes = [];
      let cursor = 0;
      for (const h of sorted) { if (cursor < h.start) holes.push([cursor, h.start]); cursor = h.start + h.size; }
      for (const o of objects) {
        const id = String(o.id), size = sizeOf(o);
        if (!live.has(id)) {
          const hole = holes.find(([s,e]) => e - s >= size);
          const start = hole ? hole[0] : cursor;
          if (hole) hole[0] += size; else cursor += size;
          live.set(id, {start, size, freshReused: start < heapHigh});
        }
      }
      heapHigh = Math.max(heapHigh, cursor);
      return new Map([...live].map(([id,h]) => [id, {...h}]));
    });

    let stackSpan = 0;
    for (const {frames} of norm) {
      let size = 0;
      for (const f of frames) { size += frameHeader; for (const l of f.locals || []) size += width(l.value); }
      stackSpan = Math.max(stackSpan, align(size, 8));
    }

    const codeBase = 0;
    const dataBase = align(codeBytes + pageBytes, pageBytes);
    const heapBase = align(dataBase + dataBytes + pageBytes, pageBytes);
    const stackBase = align(heapBase + heapHigh + pageBytes, pageBytes);
    const stackHi = align(stackBase + stackSpan, pageBytes);

    function objectCells(o, layout, hotFields, hotEls) {
      const id = String(o.id), out = [];
      const array = o.kind === 'array' || o.kind === 'set';
      const head = array ? arrHeader : objHeader;
      let off = 0;
      function push(label, value, size, meta, hot, sig) {
        for (let i=0;i<size;i++) out.push({
          off: layout.start + off + i, label, value, ...meta, size:1, hot,
          key:'o:'+id+':'+label+':'+off+i, sig
        });
        off += size;
      }
      push((array?'数组头':'对象头')+' '+o.type+' #'+id, null, head, {kind:'heap', head:true}, false, 'h');
      if (o.kind === 'string') {
        const bytes = new TextEncoder().encode(String(o.display || '').replace(/^"|"$/g,''));
        for (let i=0;i<bytes.length;i++) push('字符 '+i, null, 1, {kind:'heap', char:bytes[i]}, false, String(bytes[i]));
      }
      for (const [i,v] of (o.elements || []).entries())
        push('['+i+']', v, width(v), {kind:'heap'}, hotEls.has('el'+i), JSON.stringify(v));
      for (const f of (o.fields || []))
        push(f.name, f.value, width(f.value), {kind:'heap'}, hotFields.has('f'+f.name), JSON.stringify(f.value));
      while (off < layout.size) push('对齐填充', null, 1, {kind:'heap', pad:true}, false, 'p');
      return out;
    }

    // Build a sparse byte map per step and remember each cell's signature.
    const signatures = [];
    const maps = norm.map(({frames,objects,bindings}, i) => {
      const cells = [];
      const events = steps[i].events || [];
      const hotFields = new Set(events.filter(e => e.type === 'field').map(e => 'f'+e.field));
      const hotEls = new Set(events.filter(e => e.type === 'element').map(e => 'el'+e.index));
      const prev = signatures[i-1] || new Map();
      const sig = new Map();
      function add(off, cell) {
        cell.off = off;
        cell.hot = !prev.has(cell.key) || prev.get(cell.key) !== cell.sig;
        sig.set(cell.key, cell.sig);
        cells.push(cell);
      }
      for (let off=0; off<codeBytes; off++)
        add(codeBase + off, {kind:'code', label:'指令字节', char:source[off],
          key:'code:'+off, sig:String(source[off])});
      for (const b of bindings) {
        const start = globals.get(b.key) ?? 0, size = width(b.value);
        for (let off=0; off<size; off++)
          add(dataBase + start + off, {kind:'data', label:b.name, value:b.value,
            key:'g:'+b.key+':'+off, sig:JSON.stringify(b.value)});
      }
      const layout = heapLayouts[i];
      for (const o of objects) {
        const l = layout.get(String(o.id));
        if (!l) continue;
        for (const cell of objectCells(o, l, hotFields, hotEls)) add(heapBase + cell.off, cell);
      }
      let top = stackHi;
      for (let f=frames.length-1; f>=0; f--) {
        const frame = frames[f];
        top -= frameHeader;
        const fname = (frame.method === '<module>' ? '模块' : frame.method) + '()';
        for (let off=0; off<frameHeader; off++)
          add(top + off, {kind:'stack', label:fname+' · 帧头', head:true, key:'s:'+f+':head:'+off, sig:'h'});
        for (const l of frame.locals || []) {
          const size = width(l.value);
          top -= size;
          for (let off=0; off<size; off++)
            add(top + off, {kind:'stack', label:l.name, value:l.value,
              key:'s:'+f+':'+l.name+':'+off, sig:JSON.stringify(l.value)});
        }
      }
      signatures[i] = sig;
      return cells;
    });

    // Replay paging: LRU physical frames, demand faults, swaps on eviction.
    const resident = new Map();   // pageNo -> lastTouch step
    const loaded = new Set();     // pages that have been brought in at least once
    const pageStates = [];
    let faults = 0, swaps = 0, swapins = 0, reuses = 0;
    let previousIds = new Set();
    for (let i=0; i<steps.length; i++) {
      const byPage = new Map();
      for (const cell of maps[i]) {
        const no = Math.floor(cell.off / pageBytes);
        let p = byPage.get(no);
        if (!p) { p = {no, cells:[], used:0, segment:'free'}; byPage.set(no, p); }
        cell.addr = BASE + cell.off;
        cell.pageOff = cell.off - no*pageBytes;
        p.cells.push(cell); p.used++;
        if (p.segment === 'free') p.segment = cell.kind;
        else if (p.segment !== cell.kind) p.segment = 'mixed';
      }
      for (const p of byPage.values()) p.cells.sort((a,b)=>a.pageOff-b.pageOff);

      const touched = new Set();
      for (const cell of maps[i]) if (cell.hot) touched.add(Math.floor(cell.off/pageBytes));
      const line = Math.max(0, (steps[i].line || 1) - 1);
      if (line < source.length) touched.add(Math.floor((codeBase + line)/pageBytes));
      if (!touched.size && byPage.size) touched.add(byPage.keys().next().value);

      const ids = new Set(heapLayouts[i].keys());
      let freshReused = 0;
      for (const id of ids) if (!previousIds.has(id) && heapLayouts[i].get(id).freshReused) freshReused++;
      previousIds = ids;
      if (freshReused) reuses += freshReused;

      const events = [];
      for (const no of touched) {
        if (resident.has(no)) { resident.set(no, i); continue; }
        faults++;
        loaded.add(no);
        let victim = null;
        if (resident.size >= FRAMES) {
          let oldest = Infinity;
          for (const [pg,last] of resident) if (last < oldest) { oldest = last; victim = pg; }
          if (victim != null) {
            resident.delete(victim); swaps++;
            events.push({no:victim, type:'swap'});
          }
        }
        if (!byPage.has(no)) byPage.set(no, {no, cells:[], used:0, segment:'free'});
        resident.set(no, i);
        const wasSwapped = victim != null;
        if (wasSwapped) swapins++;
        events.push({no, type:'fault', swapin:wasSwapped});
      }

      const seen = new Set([...byPage.keys(), ...resident.keys(), ...loaded]);
      const pages = [];
      for (const no of [...seen].sort((a,b)=>a-b)) {
        const p = byPage.get(no) || {no, cells:[], used:0, segment:'free'};
        p.addr = BASE + no*pageBytes;
        p.resident = resident.has(no);
        p.lastTouch = resident.get(no);
        p.swapped = !p.resident && loaded.has(no);
        pages.push(p);
      }
      if (!pages.length) pages.push({no:0, addr:BASE, cells:[], used:0, segment:'free', resident:false, swapped:false});
      pageStates.push({pages, touched, events,
        stats:{faults, swaps, swapins, reuses, resident:resident.size, frames:FRAMES}});
    }

    return {pageStates, pageBytes, frameCount:FRAMES, base:BASE, hex};
  }

  return {create, hex};
})();
if (typeof module !== 'undefined') module.exports = Paging;
