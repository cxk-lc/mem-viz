'use strict';

// Both the editor and the read-only viewer use this player. Source is always
// treated as text. Only the run button can submit it to the execution service.
const ide=document.body.dataset.page==='ide';
const esc=escapeHTML;
const btn=(id,action,label,extra='')=>`<button class="icon ${extra}" id="${id}" title="${label}" aria-label="${label}">${icon(action,19)}</button>`;
const langName={python:'Python',java:'Java',javascript:'JavaScript',c:'C'};
const state={trace:null,model:null,paging:null,index:0,mode:'names',selected:null,offset:0,rate:1,timer:null,
  revision:0,running:false,link:null,examples:[],language:'python',file:'',dirty:false};
$('app').innerHTML=`
<header class="bar">
  <div class="row crumb">${brand}<i class="divider"></i><a href="${homeURL}#examples">${ide?'在线编程':'示例库'}</a><span>/</span>
  ${ide?'<select id="example" aria-label="选择示例"></select>':'<b id="title"></b>'}</div>
  <div class="row tools">${themes}<i class="divider"></i>
    ${ide?`<select id="language" aria-label="编程语言"><option value="python">Python</option><option value="java">Java</option></select>`:'<span id="runtime"></span>'}
    <button id="share" class="btn">${icon('share')} 分享</button>
    ${ide?`<button id="run" class="btn primary" title="Ctrl + Enter">${icon('play',16)}运行代码</button>`:
      `<a id="edit" class="btn primary" href="${ideURL}">${icon('code')}在线编程</a>`}
  </div>
</header>
<main class="work">
  <aside class="source">
    <div class="bar panelHead"><b>${icon('code',20)}<span id="filename"></span></b>
      <button id="foldCode" aria-expanded="true" aria-controls="codebox">收起源码</button>
      <details id="options"><summary title="更多操作" aria-label="更多操作">${icon('more')}</summary>
      <div class="menu"><button id="copy">复制源码</button><button id="save">下载追踪文件</button>
      <a id="download" download="MemViz.html" hidden>下载独立回放网页</a>
      <button id="open">打开追踪文件</button><input type="file" hidden accept=".json" id="file"></div></details>
    </div>
    <div id="codebox"><pre id="highlight" aria-hidden="true"></pre>
      <textarea id="code" aria-label="源代码" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" ${ide?'':'readonly'}></textarea>
    </div>
    ${ide?`<div class="console"><small id="unitWarning" hidden>本机直接执行 · 仅运行可信代码</small><button class="bar" id="consoleToggle" aria-expanded="true"><b>${icon('terminal')}控制台</b>${icon('down')}</button>
      <pre role="status" id="output"></pre></div>`:
      '<div class="bar sourceInfo"><span>只读源码</span><span id="line"></span></div>'}
  </aside>
  <section class="memory">
    <div class="bar panelHead"><b>${icon('layers',20)}内存画布 <i class="divider"></i><small id="unit">模拟地址 · 1 B / 格</small></b>
      <div class="row viewTools">
        <label class="wireSwitch" title="开启后显示全部引用连线，关闭后仅在悬停时显示">
          引用连线<input id="showWires" type="checkbox" role="switch" aria-controls="references" autocomplete="off">
        </label>
        <div id="modes" role="group" aria-label="显示模式">
          ${[['names','变量'],['address','地址'],['bytes','字节'],['pages','分页']].map(([id,label])=>`<button data-mode="${id}">${label}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="surface" id="surface" role="region" aria-label="内存地址和分配" tabindex="0"><div class="board">
      <div class="bar legend"><div id="stats"></div><span class="writeKey">本步写入</span></div>
      <div class="bezel"><i></i><i></i><i></i><i></i><div class="pcb">
        <div class="map"><span class="addr">地址</span><div id="columns"></div><div id="rows"></div>
          <div id="network">
            <div id="bytes"></div>
            <svg id="references" aria-hidden="true">
              <defs id="arrows"></defs>
              <g id="wires"></g>
            </svg>
          </div>
        </div>
        <div class="pins"><i></i><i></i></div>
      </div></div>
      <div id="outside" hidden></div>
      <div class="bar summary"><div id="used"></div><div id="windowControls">
        <button id="lower" aria-label="低地址" title="向低地址翻页">‹</button>
        <select id="window" aria-label="地址窗口"></select><button id="higher" aria-label="高地址" title="向高地址翻页">›</button>
        <button id="follow">跟随</button></div><span id="hint"></span></div>
    </div></div>
    <div class="empty" id="empty">读取执行记录…</div>
    <div class="bar change">
      <div><b><em>${icon('spark',17)}<span id="status"></span></em><span id="event"></span></b><div id="note"></div></div>
      <button id="range" title="查看分配详情"></button>
    </div>
  </section>
  <aside class="inspector" id="details">
    <div class="bar panelHead"><b>${icon('search')}分配详情</b>${btn('close','x','收起详情')}</div>
    <div id="detail"></div>
  </aside>
</main>
<footer class="timeline">
  <div class="row keys">${btn('first','first','回到开头 (Home)')}${btn('prev','prev','上一步 (←)')}${btn('play','play','播放或暂停 (空格)','primary')}${btn('next','next','下一步 (→)')}</div>
  <i class="divider"></i><span class="step">第 <b id="step">0</b> / <span id="total">0</span> 步</span>
  <div class="track"><div id="ticks" aria-hidden="true"></div><input id="slider" type="range" min="0" max="0" value="0" aria-label="执行步骤"></div>
  <select id="rate" aria-label="播放速度">${[.5,1,1.5,2,4].map(x=>`<option ${x===1?'selected':''} value="${x}">${x.toFixed(1)}×</option>`).join('')}</select>
</footer>
<div role="status" id="toast" hidden></div>`;
mountTheme();
const code=$('code');
const stacked=matchMedia('(max-width:860px)');
function foldCode(collapse) {
  $('codebox').hidden=collapse;
  $('codebox').parentElement.classList.toggle('folded',collapse);
  $('foldCode').setAttribute('aria-expanded',String(!collapse));
  $('foldCode').textContent=collapse?'展开源码':'收起源码';
  if(!collapse)markLine();
}
$('foldCode').onclick=()=>foldCode(!$('codebox').hidden);
stacked.onchange=()=>foldCode(stacked.matches && !ide);
const hex=Memory.address;
const range=(start,n)=>hex(start)+(n>1?'–'+hex(start+n-1):'');
const numSteps=()=>state.model?.states.length||0;
const current=()=>state.model?.states[state.index];
const controlIds=['first','prev','play','next','slider','rate'];
const eventLine=()=>Math.max(0, current()?.step.line || 0);
let toastTimer;
function toast(msg){
  $('toast').textContent=msg;
  $('toast').hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,2900);
}
function message(msg,error=false) {
  if(!ide)return toast(msg);
  $('output').hidden=false;
  $('consoleToggle').setAttribute('aria-expanded','true');
  $('output').classList.toggle('error',error);
  $('output').textContent=msg;
}
async function copy(text,done='已复制') {
  try { await navigator.clipboard.writeText(text);toast(done) }
  catch { window.prompt('复制以下内容',text) }
}
function syntax(line) {
  const tokens=/(#.*|\/\/.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|for|if|else|in|static|void|int|public|class|new|null|None|True|False|double|long|boolean|char|function|let|var|const|while|try|except|break|continue|import|from|struct|typedef|nonlocal|raise|pass)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\s*\())/g;
  return line.split(tokens).map((s,i)=>{
    if(i%2===0)return esc(s);
    const kind=/^(#|\/\/)/.test(s)?'comment':/^["']/.test(s)?'string':/^\d/.test(s)?'literal':
      /^[A-Za-z_]\w*$/.test(s)&&line.includes(s+'(')?'func':'key';
    return '<span class="'+kind+'">'+esc(s)+'</span>';
  }).join('');
}
function syncCode() {
  $('highlight').style.transform='translate('+-code.scrollLeft+'px,'+-code.scrollTop+'px)';
}
let previousLines=[];
function highlight(){
  const next=code.value.split('\n');
  const pre=$('highlight');
  // Reuse line elements so a keystroke doesn't tokenize the entire source.
  for(let i=0;i<next.length;i++){
    if(next[i]===previousLines[i])continue;
    let line=pre.children[i];
    if(!line){
      line=document.createElement('div');
      line.className='ln';
      line.dataset.n=i+1;
      pre.append(line);
    }
    line.innerHTML=syntax(next[i])||'&#8203;';
  }
  while(pre.childElementCount>next.length)pre.lastElementChild.remove();
  previousLines=next;
  syncCode();
}
function markLine(errorLine=0) {
  const lines=$('highlight').children;
  for(const old of $('highlight').querySelectorAll('.prior,.active,.invalid'))old.className='ln';
  const prev=state.trace?.steps[state.index-1]?.line;
  if(prev)lines[prev-1]?.classList.add('prior');
  const at=errorLine||eventLine();
  const line=lines[at-1];
  if(line) {
    line.classList.add(errorLine?'invalid':'active');
    if(!$('codebox').hidden && (line.offsetTop<code.scrollTop || line.offsetTop+line.offsetHeight>code.scrollTop+code.clientHeight))
      code.scrollTop=line.offsetTop-code.clientHeight/2;
  }
  if(!ide)$('line').textContent=at?'下一行 '+at:'';
}
code.onscroll=syncCode;

function controls(){
  const n=numSteps();
  for(const id of controlIds)$(id).disabled=!n;
  $('first').disabled=$('prev').disabled=!state.index;
  $('next').disabled=state.index>=n-1;
  $('step').textContent=n?state.index+1:0;
  $('total').textContent=n;
  $('slider').max=Math.max(0,n-1);
  $('slider').value=state.index;
  $('slider').setAttribute('aria-valuetext',n?'第 '+(state.index+1)+' 步，共 '+n+' 步':'尚未运行');
  $('ticks').parentElement.style.setProperty('--progress',(n>1?100*state.index/(n-1):0)+'%');
  $('share').disabled=!state.link;
  $('download').hidden=!state.link;
  if(state.link)$('download').href=state.link;
  $('save').disabled=!n;
  $('range').disabled=!n;
}
function pause(){
  if(!state.timer)return;
  clearInterval(state.timer);
  state.timer=null;
  $('play').innerHTML=icon('play');
  $('play').setAttribute('aria-label','播放 (空格)');
}
function play(){
  if(!current())return;
  pause();
  if(state.index===numSteps()-1)seek(0);
  $('play').innerHTML=icon('pause');
  $('play').setAttribute('aria-label','暂停 (空格)');
  state.timer=setInterval(()=>{
    seek(state.index+1);
    if(state.index>=numSteps()-1)pause();
  },1100/state.rate);
}
function seek(index,stop=false){
  if(!current())return;
  if(stop)pause();
  state.index=Math.max(0,Math.min(numSteps()-1,index));
  if(state.selected && !current().lookup.has(state.selected))state.selected=null;
  state.offset=null;
  if(state.mode==='pages')$('details').hidden=true;
  if(!ide)history.replaceState(null,'','#step='+state.index);
  render();
}
$('play').onclick=()=>state.timer?pause():play();
$('first').onclick=()=>seek(0,true);
$('prev').onclick=()=>seek(state.index-1,true);
$('next').onclick=()=>seek(state.index+1,true);
$('slider').oninput=e=>seek(Number(e.target.value),true);
$('rate').onchange=e=>{state.rate=Number(e.target.value);if(state.timer)play()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
  if(e.isComposing || e.defaultPrevented)return;
  if(e.key==='Escape' && $('options').open){
    $('options').open=false;
    $('options').querySelector('summary').focus();
    return;
  }
  if(ide&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('run').click();return}
  if(e.target.matches('textarea,select,input')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key===' ' && e.target.matches('button,a,summary'))return;
  const keys={Home:0,End:numSteps()-1,ArrowLeft:state.index-1,ArrowRight:state.index+1};
  if(e.key in keys){e.preventDefault();seek(keys[e.key],true)}
  if(e.key===' '){e.preventDefault();$('play').click()}
});

// Render at most twelve rows. Absolute offsets stay stable as the visible window moves.
const narrow=matchMedia('(max-width:590px)');
narrow.onchange=()=>{state.offset=null;render()};
let resizeFrame;
window.addEventListener('resize',()=>{
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>markLine());
});
const colors={stack:'栈',heap:'堆',data:'静态区',free:'空闲'};
const shade=(part)=>{
  if(!part)return 'free';
  const {kind}=part.block;
  return kind+(part.pad?' pad':part.head?' head':Math.floor(part.offset/part.size)%2?' alt':'');
};
const label=p=>p.label+(p.value?' '+(p.target!==null?'→ ':'')+Memory.pretty(p.value):'');
const describe=p=>[label(p),p.value?.type,range(p.start,p.size),p.size+' B'].filter(Boolean).join(' · ');
const addressRow=i=>'<span>'+hex(i)+'</span>';
function chosen(){
  return current()?.lookup.get(state.selected)||current()?.focus;
}
// Only for generated markup whose structure belongs to the renderer. Never
// compare against innerHTML: that serializes every cell on every seek.
const rendered=new WeakMap();
function updateMarkup(element,markup){
  if(rendered.get(element)===markup)return;
  if(markup)element.innerHTML=markup;
  else element.replaceChildren();
  rendered.set(element,markup);
}
// ---- Paging mode: one cell = one byte, one page = meta.config.pageBytes bytes.
// Pages are laid out in address order; the four segment pages plus any swapped
// pages stay visible. A page shows its real byte cells, tinted by segment, with
// swapped pages hatched. Faults / swaps / reuses are replayed deterministically.
const SEG_LABEL={code:'代码段',data:'数据 / 全局段',heap:'堆',stack:'调用栈',mixed:'混合',free:'空闲'};
function pageCell(cell, s){
  const k=cell.kind;
  const raw=cell.char!=null?Memory.byte(cell.char):(cell.bytes?.[0]!=null?Memory.byte(cell.bytes[0]):'··');
  const changed=cell.hot;
  const title=cell.label+' · '+hex(cell.addr)+' · 页内 +'+cell.pageOff+
    (cell.value!=null?' · '+Memory.pretty(cell.value):'');
  return `<span class="pcell ${k}${cell.head?' head':''}${cell.pad?' pad':''}${changed?' modified':''}" data-addr="${hex(cell.addr)}" title="${esc(title)}">${state.mode==='bytes'||state.mode==='pages'?esc(raw):''}</span>`;
}
function drawPages(s){
  const pg=state.paging, st=pg?.pageStates[state.index];
  grid.classList.add('pages');
  if(!pg||!st){grid.replaceChildren();return}
  const P=pg.pageBytes;
  $('columns').innerHTML='';
  updateMarkup($('rows'),'');
  $('windowControls').hidden=true;
  const maxCells=48; // show the first slice of each page's byte cells, address-ordered
  // Show the full contiguous address range, including unmapped/free pages between segments.
  const present=new Map(st.pages.map(p=>[p.no,p]));
  const nos=present.size?Array.from({length:Math.max(...present.keys())-Math.min(...present.keys())+1},(_,k)=>Math.min(...present.keys())+k):[];
  const pages=nos.map(no=>present.get(no)||{no,addr:pg.base+no*P,cells:[],used:0,segment:'free',resident:false,swapped:false});
  let html='';
  for(const p of pages){
    const cells=p.cells.slice(0,maxCells);
    const more=p.used>maxCells?'<span class="pmore">+'+(p.used-maxCells)+' B</span>':'';
    const status=p.swapped?'<em class="pstat swap">已换出</em>':p.resident?'<em class="pstat res">驻留</em>':'<em class="pstat">未驻留</em>';
    const touched=st.touched.has(p.no)?' touched':'';
    const faulted=st.events.some(e=>e.type==='fault'&&e.no===p.no)?' fault':'';
    html+=`<div class="ppage ${p.segment}${p.swapped?' swapped':''}${touched}${faulted}" data-page="${p.no}">
      <div class="phead"><b>页 #${p.no}</b><span class="pseg ${p.segment}">${SEG_LABEL[p.segment]||p.segment}</span></div>
      <div class="paddr">${hex(p.addr)} – ${hex(p.addr+P-1)} · ${p.used} / ${P} B</div>
      <div class="pmeta">${status}<span class="psize">${fmtPagingBytes(P)} / 页</span></div>
      <div class="pcells">${cells.length?cells.map(c=>pageCell(c,s)).join('')+more:'<span class="pmore">未映射 · 空闲虚拟地址</span>'}</div>
    </div>`;
  }
  updateMarkup(grid,html);
  const stt=st.stats;
  updateMarkup($('stats'),`<span><i class="heap"></i>页大小 <small>${fmtPagingBytes(P)}</small></span>`
    +`<span><i class="data"></i>物理页框 <small>${stt.frames}</small></span>`
    +`<span><i class="stack"></i>驻留 <small>${stt.resident}</small></span>`);
  updateMarkup($('used'),'<div class="meter">'
    +`<i class="stack" style="width:${stt.resident/stt.frames*100}%"></i></div>`
    +`虚拟页 <b>${pages.length}</b> · 缺页 <b>${stt.faults}</b> · 换出 <b>${stt.swaps}</b> · 换入 <b>${stt.swapins}</b> · 复用 <b>${stt.reuses}</b>`);
  $('hint').textContent='每格 1 B · 每页 '+fmtPagingBytes(P)+' · 斜纹=换出 · 橙框=本步写入';
}
function fmtPagingBytes(n){
  if(n>=1048576)return (n/1048576).toFixed(n%1048576?1:0)+' MB';
  if(n>=1024)return (n/1024).toFixed(n%1024?1:0)+' KB';
  return n+' B';
}

function drawGrid(s){
  if(state.mode==='pages'){drawPages(s);return}
  grid.classList.remove('pages');
  const columns=narrow.matches?8:16, W=columns*12;
  if($('columns').childElementCount!==columns)
    $('columns').innerHTML=Array.from({length:columns},(_,i)=>'<span>+'+i.toString(16).toUpperCase()+'</span>').join('');
  const model=state.model,cap=model.capacity,focus=chosen();
  const origin=state.offset ?? Math.min(cap-W,Math.floor((focus?.start||0)/W)*W);
  const high=origin+W;
  const windowCount=Math.ceil(cap/W);
  $('windowControls').hidden=cap<=W;
  if(cap>W) {
    const select=$('window');
    if(select.dataset.layout!==cap+'-'+W){
      select.dataset.layout=cap+'-'+W;
      const offsets=Array.from({length:windowCount},(_,i)=>Math.min(i*W,cap-W));
      select.innerHTML=offsets.map(o=>`<option value="${o}">${range(o,W)}</option>`).join('');
    }
    select.value=origin;
    $('lower').disabled=!origin;
    $('higher').disabled=high===cap;
    $('follow').classList.toggle('accent',state.offset==null);
  }
  updateMarkup($('rows'),Array.from({length:12},(_,i)=>addressRow(origin+columns*i)).join(''));
  const visible=Array(W).fill(null);
  for(const part of s.parts){
    if(part.start>=high)break;
    if(part.end>origin)visible.fill(part,Math.max(0,part.start-origin),Math.min(W,part.end-origin));
  }
  const html=Array(12).fill('');
  const routes=[columns,origin];
  let i=0;
  while(i<W){
    const p=visible[i],start=origin+i;
    let end=i+1;
    while(end<W&&end%columns&&visible[end]===p)end++;
    const width=end-i,bytes=[],name=esc(p?label(p):'空闲');
    for(let j=i;j<end;j++){
      const k=p?origin+j-p.start:0;
      const value=p?.bytes?.[k];
      const changed=p?.hot && value!=null && p.previous && value!==p.previous[k];
      const raw=value==null?(p?'··':''):Memory.byte(value);
      bytes.push(`<span class="cell${state.mode==='bytes'&&changed?' modified':''}" title="${hex(origin+j)} · ${name} ${raw}">${state.mode==='bytes'?raw:''}</span>`);
    }
    let caption='';
    if(p && state.mode!=='bytes'){
      caption=state.mode==='address'?hex(start)+' · '+width+' B':(p.start<start?'↳ ':'')+label(p);
      if(state.mode==='names' && p.block.kind==='data')caption=caption.split('.').pop();
      if(state.mode==='names' && p.head && start>p.start)caption='↳ '+p.block.name;
      if(width<=2 && p.value)caption=state.mode==='address'?width+'B':Memory.pretty(p.value);
    }
    const cls=shade(p)+(p?.hot?' hot':'');
    // A value change in byte mode doesn't move any ports or caption obstacles.
    routes.push(start,width,caption,p?.target,p?.head && p.block.id);
    html[Math.floor(i/columns)]+=`<button class="chunk ${cls}" data-offset="${start}" aria-label="${esc(p?describe(p):'空闲 '+range(start,width))}" style="grid-column:span ${width}">
      ${bytes.join('')}${caption?'<b>'+esc(caption)+'</b>':''}</button>`;
    i=end;
  }
  if(!grid.childElementCount)grid.replaceChildren(...html.map(()=>document.createElement('div')));
  const focused=grid.contains(document.activeElement)?document.activeElement.dataset.offset:null;
  html.forEach((row,i)=>updateMarkup(grid.children[i],row));
  const counts={...s.counts,free:cap-s.used};
  const kinds=['stack','heap','data','free'].filter(k=>k!=='data'||counts[k]);
  updateMarkup($('stats'),kinds.map(k=>`<span><i class="${k}"></i>${colors[k]} <small>${counts[k]} B</small></span>`).join(''));
  updateMarkup($('used'),'<div class="meter">'+kinds.map(k=>`<i class="${k}" style="width:${counts[k]*100/cap}%"></i>`).join('')+'</div>模拟用量 <b>'+s.used+' / '+cap+' B</b>');
  $('hint').textContent=state.mode==='bytes'?(model.meta.config?.endianness==='big'?'大端序':'小端序')+' · 实心橙色为变化字节 · ·· 未模拟':'每行 '+columns+' B · 按地址递增';
  buildReferences(s,visible,origin);
  const signature=JSON.stringify(routes);
  if(signature!==routeSignature){
    routeSignature=signature;
    drawReferences();
  }else highlightReferences();
  if(focused!=null && !grid.contains(document.activeElement)){
    (grid.querySelector('[data-offset="'+focused+'"]')||$('surface')).focus();
  }
}

// Draw in grid coordinates so the overlay moves with the cells when the board scrolls.
const grid=$('bytes');
const outside=$('outside');
const wires=$('wires');
const arrows=$('arrows');
const gridNodes=new Map();
let routeSignature;
$('showWires').onchange=e=>wires.classList.toggle('show-all',e.target.checked);

// Use first appearance in the entire trace, not the current order of the wires
// or a simulated address that can later be reused by another object.
function referenceColors(states){
  const colors=new Map();
  // Avoid green and cyan: the destination cells already use those hues.
  const hues=[216,8,336,276,36,246,306];
  for(const snapshot of states)for(const id of snapshot.objects.keys()){
    if(colors.has(id))continue;
    const index=colors.size;
    // Keep subsequent shades within 12° of their base hue.
    const round=Math.floor(index/hues.length);
    const offset=(round*137.508+12)%24-12;
    const hue=(hues[index%hues.length]+offset+360)%360;
    colors.set(id,{hue,marker:'arrow-'+index});
  }
  return colors;
}

function buildReferences(s,visible,origin){
  gridNodes.clear();
  for(const button of grid.querySelectorAll('.chunk')){
    const part=visible[Number(button.dataset.offset)-origin];
    if(!part)continue;
    if(button.dataset.key!==part.key)button.dataset.key=part.key;
    button.classList.toggle('selected',state.selected===part.key);
    if(!gridNodes.has(part))gridNodes.set(part,[]);
    gridNodes.get(part).push(button);
  }

  // A reference and its object can live in different address windows. Offer a
  // jump in either direction instead of pointing an arrow at an unrelated cell.
  const jumps=[];
  for(const [id,refs] of s.refs){
    const target=s.objects.get(id);
    if(!target)continue;
    const head=target.parts[0];
    const sources=refs.filter(p=>gridNodes.has(p));
    if(!gridNodes.has(head)){
      if(sources.length)jumps.push([head,target.name,id]);
    }else{
      for(const p of refs)if(!gridNodes.has(p))jumps.push([p,p.label,id]);
    }
  }
  outside.hidden=!jumps.length;
  updateMarkup(outside,jumps.map(([p,name,id])=>
    `<button data-start="${p.start}" data-target="${esc(id)}" title="${esc(describe(p))}">${p.start<origin?'↑':'↓'} ${esc(name)} · ${hex(p.start)}</button>`
  ).join(''));
}

// Route over the intersections of row and column gutters. A caption can span
// several bytes, so its vertical gutters may not actually be clear.
function routingGrid(){
  const box=grid.getBoundingClientRect();
  const style=getComputedStyle(grid);
  const columns=$('columns').childElementCount, rows=$('rows').childElementCount;
  const dx=parseFloat(style.columnGap), dy=parseFloat(style.rowGap);
  const width=(box.width+dx)/columns, height=(box.height+dy)/rows;
  const stride=columns+1;
  const nodes=Array.from({length:stride*(rows+1)},(_,i)=>({
    x:i%stride*width-dx/2, y:Math.floor(i/stride)*height-dy/2,
    blocked:false, occupied:false, segments:0
  }));
  for(const label of grid.querySelectorAll('.chunk b')){
    const rect=label.getBoundingClientRect();
    const row=Math.floor((rect.top-box.top)/height);
    for(let col=1;col<columns;col++){
      const node=nodes[row*stride+col];
      // Include the halo without double-counting the caption's inner padding.
      if(node.x>rect.left-box.left-4 && node.x<rect.right-box.left+4)node.blocked=true;
    }
  }

  // Prefer the centre of an edge facing the other allocation. A long header
  // may wrap onto several rows; only use its two outside edges.
  function ports(elements,other,fan=null){
    const first=elements[0].getBoundingClientRect();
    const last=elements.at(-1).getBoundingClientRect();
    const result=[];
    for(const [rect,side] of [[first,1],[last,-1]]){
      const row=Math.round(((side===1?rect.top:rect.bottom)-box.top+dy/2)/height);
      const left=Math.round((rect.left-box.left)/width);
      const right=Math.round((rect.right-box.left+dx)/width);
      const inset=right-left>1?1:0;
      let goal=(left+right)/2;
      if(fan){
        // Keep the fan near the source group, without pushing it to a corner.
        const limit=(right-left)/6;
        goal+=Math.max(-limit,Math.min(limit,fan.center-goal))+fan.offset;
      }
      for(let col=left+inset;col<=right-inset;col++){
        const offCentre=Math.abs(col-goal);
        const back=(other-row)*side>0;
        result.push({index:row*stride+col,side,cost:offCentre*(fan ? 1.8 : .35)+(back?6:0)});
      }
    }
    return result;
  }
  return {nodes,stride,ports,center:el=>(el.offsetLeft+el.offsetWidth/2)/width,top:el=>(el.getBoundingClientRect().top-box.top)/height};
}

// Each intersection keeps two best arrivals (horizontal and vertical).
// A few extra cells are cheaper than a bend, a crossing or a shared segment.
function routeWire({nodes,stride},starts,ends){
  const turnCost=2.5, crossingCost=40, overlapCost=60;
  const count=nodes.length*2;
  const cost=new Float64Array(count).fill(Infinity);
  const prev=new Int32Array(count).fill(-1);
  const queue=[],queued=new Uint8Array(count);
  function relax(index,axis,score,parent){
    const k=index*2+axis;
    if(score>=cost[k])return;
    cost[k]=score;
    prev[k]=parent;
    if(!queued[k]){queue.push(k);queued[k]=1}
  }
  const startSides=new Map(starts.map(p=>[p.index,p.side]));
  const penalty=node=>node.occupied?crossingCost:0;
  for(const port of starts)relax(port.index,1,port.cost+penalty(nodes[port.index]),-1);
  for(let i=0;i<queue.length;i++){
    const k=queue[i], index=k>>1, col=index%stride;
    queued[k]=0;
    for(const delta of [-1,1,-stride,stride]){
      const next=index+delta;
      if(!nodes[next] || (delta===-1&&!col) || (delta===1&&col===stride-1))continue;
      const axis=Math.abs(delta)===1?0:1;
      const segment=nodes[Math.min(index,next)];
      if(axis && segment.blocked)continue;
      // Never leave through the source itself.
      if(axis && prev[k]===-1 && Math.sign(delta)===startSides.get(index))continue;
      const turn=axis===(k&1)?0:turnCost;
      const overlap=(segment.segments & (1<<axis))?overlapCost:0;
      relax(next,axis,cost[k]+1+turn+penalty(nodes[next])+overlap,k);
    }
  }
  let best=Infinity, end, key;
  for(const port of ends)for(const axis of [0,1]){
    const k=port.index*2+axis;
    const score=cost[k]+port.cost+(axis?0:turnCost);
    // Vertical arrows must approach the chosen edge from outside the header.
    if(axis && Math.sign(port.index-(prev[k]>>1))!==port.side)continue;
    if(prev[k]!==-1 && score<best){best=score;end=port;key=k}
  }
  const points=[nodes[key>>1]];
  while(prev[key]!==-1){
    const a=key>>1,b=prev[key]>>1;
    const axis=key&1;
    nodes[Math.min(a,b)].segments|=1<<axis;
    nodes[a].occupied=true;
    key=prev[key];
    if(prev[key]!==-1 && axis!==(key&1))points.push(nodes[b]);
  }
  const start=starts.find(p=>p.index===(key>>1));
  nodes[start.index].occupied=true;
  points.push(nodes[start.index]);
  return {points:points.reverse(),start,end};
}

// Round only the immediate corner, keeping the long runs between cells.
function wirePath({points,start,end}){
  const a=points[0],b=points.at(-1);
  const sy=a.y+start.side*3,ty=b.y+end.side*3;
  let d=`M ${a.x} ${sy}`;
  if(points[1].y===a.y){
    const side=Math.sign(points[1].x-a.x);
    d+=` Q ${a.x+4*side} ${a.y} ${a.x+10*side} ${a.y}`;
  }
  for(let i=1;i<points.length-1;i++){
    const p=points[i];
    const toward=q=>[p.x+5*Math.sign(q.x-p.x),p.y+5*Math.sign(q.y-p.y)].join(' ');
    d+=` L ${toward(points[i-1])} Q ${p.x} ${p.y} ${toward(points[i+1])}`;
  }
  const before=points.at(-2);
  if(before.y===b.y){
    const side=Math.sign(before.x-b.x);
    d+=` L ${b.x+14*side} ${b.y} Q ${b.x+4*side} ${b.y} ${b.x} ${ty}`;
  }else d+=` L ${b.x} ${ty}`;
  return {d,x:a.x,y:sy};
}

function drawReferences(){
  const s=current();
  if(!s || !gridNodes.size || !s.refs.size){
    wires.replaceChildren();
    arrows.replaceChildren();
    return;
  }
  if(!grid.clientWidth)return;
  const layout=routingGrid(),edges=[],markers=[];
  for(const [id,refs] of s.refs){
    const heads=gridNodes.get(s.objects.get(id)?.parts[0]);
    if(!heads)continue;
    // Reserve left-to-right landing positions before routing the first alias.
    const visible=refs.filter(p=>gridNodes.has(p)).sort((a,b)=>
      gridNodes.get(a)[0].offsetLeft-gridNodes.get(b)[0].offsetLeft || a.start-b.start);
    if(!visible.length)continue;
    const {hue,marker}=state.referenceColors.get(id);
    markers.push(`<marker id="${marker}" style="--ref-hue:${hue}" markerUnits="userSpaceOnUse"
      markerWidth="15" markerHeight="15" refX="13" refY="7.5" orient="auto">
      <path d="M1 1 L14 7.5 L1 14 L3 7.5 Z"/>
    </marker>`);
    const center=visible.reduce((sum,p)=>sum+layout.center(gridNodes.get(p)[0]),0)/visible.length;
    for(const [i,p] of visible.entries()){
      const sources=gridNodes.get(p);
      const from=layout.top(sources[0]),to=layout.top(heads[0]);
      edges.push({p,id,distance:Math.abs(from-to),
        starts:layout.ports(sources,to),ends:layout.ports(heads,from,
          visible.length>1?{center,offset:i-(visible.length-1)/2}:null)});
    }
  }
  // Short links have less room to detour; reserve their paths first.
  edges.sort((a,b)=>a.distance-b.distance || a.p.start-b.p.start);
  arrows.innerHTML=markers.join('');
  wires.innerHTML=edges.map(({p,id,starts,ends})=>{
    const {d,x,y}=wirePath(routeWire(layout,starts,ends));
    const {hue,marker}=state.referenceColors.get(id);
    return `<g class="wire" data-source="${p.start}" data-target="${esc(id)}" style="--ref-hue:${hue}">
      <path class="halo" d="${d}"/><path class="line" d="${d}" marker-end="url(#${marker})"/>
      <circle cx="${x}" cy="${y}" r="3.5"/>
    </g>`;
  }).join('');
  highlightReferences();
}

function highlightReferences(){
  const s=current();
  if(!s)return;
  const hover=grid.querySelector('.chunk:hover')||grid.querySelector('.chunk:focus-visible');
  const part=hover?s.lookup.get(hover.dataset.key):null;
  const active=part || s.lookup.get(state.selected);
  const id=active?.target??active?.block.id;
  const source=active?.target!=null?active:null;
  const valid=id!=null&&s.objects.has(id);
  if(valid)grid.style.setProperty('--ref-hue',state.referenceColors.get(id).hue);
  else grid.style.removeProperty('--ref-hue');
  for(const [p,nodes] of gridNodes){
    const linked=valid&&(p.block.id===id||(source?p===source:p.target===id));
    for(const node of nodes)node.classList.toggle('linked',linked);
  }
  for(const node of outside.children)node.classList.toggle('linked',valid&&id===node.dataset.target);
  // A click pins the details, but only hover or keyboard focus reveals a wire.
  const highlight=valid && !!part;
  wires.classList.toggle('highlight',highlight);
  for(const line of wires.children){
    const linked=highlight&&id===line.dataset.target&&(!source||source.start===Number(line.dataset.source));
    line.classList.toggle('lit',linked);
  }
}
for(const event of ['pointerover','pointerout','focusin','focusout']){
  grid.addEventListener(event,e=>{
    if(e.target.closest('.chunk')!==e.relatedTarget?.closest?.('.chunk'))highlightReferences();
  });
}
new ResizeObserver(drawReferences).observe(grid);
outside.onclick=e=>{
  const button=e.target.closest('[data-start]');
  if(button)inspect(current().parts.find(p=>p.start===Number(button.dataset.start)));
};

function showDetails(s,p){
  const block=p?.target!==null&&p?.target!==undefined?s.objects.get(p.target)||p.block:p?.block;
  if(!block){updateMarkup($('detail'),'本步暂无分配');return}
  const refs=s.refs.get(block.id)||[];
  const squares=block.parts.map((part,i)=>{
    const count=Math.max(0,Math.min(64-part.offset,part.size));
    return ('<i class="'+shade(part)+(part.hot?' hot':'')+'"></i>').repeat(count);
  }).join('');
  const list=block.parts.map(part=>`<button data-start="${part.start}" class="partRow" title="${esc(describe(part))}">
    <i class="${shade(part)}"></i><span>${esc(label(part))}</span><small>${part.size} B</small></button>`).join('');
  updateMarkup($('detail'),`
    <div class="row"><div class="cube ${block.kind}">${icon('heap',24)}</div><div>
    <strong>${esc(block.name)}</strong><small>${range(block.start,block.size)}</small></div></div>
    <div class="bar allocation"><b>连续分配</b><b>${block.size} B</b></div>
    <div class="mini">${squares}</div>${block.size>64?'<small>仅显示前 64 B</small>':''}
    <div class="parts">${list}</div>
    ${block.kind==='heap'?`<h3>指向此对象的引用</h3><div class="refs">${refs.map(r=>
      `<button data-start="${r.start}" title="${esc(r.block.name+' · '+describe(r))}">${esc(r.label)}</button>`).join('')||'当前快照没有可见引用'}</div>`:''}
    ${refs.length>1?'<p class="explain">这些引用共用同一块堆空间。通过其中一个引用修改字段，其他引用也能读到新值。</p>':''}
    <p class="muted">地址为模拟偏移，引用按基址 0x1000 编码。布局依据追踪配置估算，未模拟的字节显示为 ··。</p>`);
}
function inspect(part) {
  pause();
  const opening=$('details').hidden;
  state.selected=part?.key||null;
  state.offset=null;
  $('details').hidden=false;
  render();
  if(opening)$('close').focus();
  if(stacked.matches)$('details').scrollIntoView({block:'start'});
}
function showPageCell(addr){
  const pg=state.paging,st=pg?.pageStates[state.index];
  if(!st)return;
  let found=null,page=null;
  for(const p of st.pages){for(const c of p.cells){if(hex(c.addr)===addr){found=c;page=p;break}}if(found)break}
  if(!found)return;
  pause();
  const status=page.swapped?'已换出（页框不足，被 LRU 淘汰到磁盘）':page.resident?'驻留物理页框':'未驻留';
  updateMarkup($('detail'),`
    <div class="row"><div class="cube ${found.kind==='stack'?'stack':found.kind==='heap'?'heap':'data'}">${icon('heap',24)}</div><div>
    <strong>${esc(found.label)}</strong><small>${hex(found.addr)}</small></div></div>
    <div class="bar allocation"><b>${SEG_LABEL[page.segment]||page.segment}</b><b>1 B</b></div>
    <div class="info">
      <p><span>虚拟页</span><b>#${page.no}</b></p>
      <p><span>页内偏移</span><b>+${found.pageOff} B</b></p>
      <p><span>页大小</span><b>${fmtPagingBytes(pg.pageBytes)}（OS 页）</b></p>
      <p><span>页状态</span><b>${status}</b></p>
      ${found.value!=null?`<p><span>存放值</span><b>${esc(Memory.pretty(found.value))}${found.value.type?' · '+esc(found.value.type):''}</b></p>`:''}
      ${found.char!=null?`<p><span>字节</span><b>0x${Memory.byte(found.char)}</b></p>`:''}
    </div>
    <p class="muted">格 = 1 字节（最小寻址单位）；页 = ${fmtPagingBytes(pg.pageBytes)}，由操作系统探测。地址与缺页 / 换出为教学模拟。</p>`);
  $('details').hidden=false;
  if(stacked.matches)$('details').scrollIntoView({block:'start'});
}
$('bytes').onclick=e=>{
  if(state.mode==='pages'){
    const cell=e.target.closest('[data-addr]');
    if(cell)showPageCell(cell.dataset.addr);
    return;
  }
  const cell=e.target.closest('[data-offset]');
  if(!cell)return;
  const offset=Number(cell.dataset.offset),s=current();
  const part=s.parts.find(p=>p.start<=offset&&p.end>offset);
  if(part){inspect(part);return}
  const left=s.parts.filter(p=>p.end<=offset).at(-1)?.end||0;
  const right=s.parts.find(p=>p.start>offset)?.start??state.model.capacity;
  toast('空闲区间 '+range(left,right-left)+' · '+(right-left)+' B');
};
$('detail').onclick=e=>{
  const b=e.target.closest('[data-start]');
  if(b)inspect(current().parts.find(p=>p.start===Number(b.dataset.start)));
};
function closeDetails(){
  const selected=grid.querySelector('.selected');
  state.selected=null;
  $('details').hidden=true;
  render();
  (selected?.isConnected?selected:$('range')).focus();
}
$('close').onclick=closeDetails;
$('details').onkeydown=e=>{if(e.key==='Escape')closeDetails()};
$('range').onclick=()=>inspect(chosen());
$('window').onchange=()=>{state.offset=Number($('window').value);render()};
for(const [id,d] of [['lower',-1],['higher',1]])$(id).onclick=()=>{
  $('window').selectedIndex+=d;$('window').onchange();
};
$('follow').onclick=()=>{state.offset=null;render()};

function render(){
  controls();
  markLine();
  const s=current();
  $('empty').hidden=!!s;
  $('surface').hidden=!s;
  document.querySelectorAll('[data-mode]').forEach(b=>{
    b.disabled=!s;
    b.setAttribute('aria-pressed',b.dataset.mode===state.mode);
  });
  if(!s){
    $('event').textContent='等待执行';
    $('note').textContent='运行后在这里查看每一步的变化';
    $('status').textContent='';$('range').textContent='';
    return;
  }
  const p=chosen(), events=s.step.events||[];
  const ev=events.map(e=>e.text).filter(Boolean).join(' · ');
  const delta=s.used-(state.model.states[state.index-1]?.used||0);
  $('status').textContent=state.selected?'选中区间':'本步变化';
  $('event').textContent=state.selected?label(p):ev||'到达第 '+eventLine()+' 行';
  $('event').title=$('event').textContent;
  const transfer=p?.target!=null?s.objects.get(p.target):null;
  $('note').textContent=state.selected?
    [p.block.name,p.value?.type,transfer?'指向 '+hex(transfer.start):''].filter(Boolean).join(' · '):
    [s.step.method,delta?'模拟用量 '+(delta>0?'+':'')+delta+' B':'模拟用量不变',p?.block.reused?'复用已释放空间':''].filter(Boolean).join(' · ');
  $('range').innerHTML=p?`<b>${range(p.start,p.size)}</b>${colors[p.block.kind]} · 连续 ${p.size} 格`:'';
  if(!$('details').hidden)showDetails(s,p);
  drawGrid(s);
}
$('modes').onclick=e=>{
  const button=e.target.closest('[data-mode]');
  if(!button || !current())return;
  pause();
  state.mode=button.dataset.mode;
  render();
};

function clearTrace(text){
  pause();
  gridNodes.clear();
  wires.replaceChildren();
  arrows.replaceChildren();
  updateMarkup(outside,'');
  grid.replaceChildren();
  Object.assign(state,{model:null,paging:null,trace:null,selected:null,index:0,offset:null,link:null});
  $('ticks').replaceChildren();
  $('empty').textContent=text;
  $('details').hidden=true;
  render();
}
function loadTrace(trace,index=0,link=null) {
  const model=Memory.create(trace);
  let paging=null;
  try{paging=Paging.create(trace)}catch{}
  colors.data=model.meta.language==='python'?'全局区':model.meta.language==='javascript'?'全局环境':'静态区';
  routeSignature=undefined;
  state.referenceColors=referenceColors(model.states);
  pause();
  Object.assign(state,{trace,model,paging,selected:null,link,offset:null,dirty:false,
    index:Math.min(Math.max(0,index),trace.steps.length-1)});
  const m=model.meta,language=m.language;
  if(!ide) {
    $('filename').textContent=(m.mainClass||'source')+(language==='java'?'.java':'');
    $('title').textContent=m.mainClass||'内存回放';
    $('runtime').textContent=(langName[language]||language||'')+' · '+(m.adapter||'Trace');
    document.title='MemViz · '+$('title').textContent;
    $('edit').hidden=!['java','python'].includes(language);
  }
  code.value=m.source||'';
  highlight();
  $('details').hidden=ide||matchMedia('(max-width:1180px)').matches;
  if(!ide && stacked.matches)foldCode(true);
  const ticks=numSteps()<=60?numSteps():0;
  $('ticks').innerHTML='<i></i>'.repeat(ticks);
  render();
}
function stepFromURL(){
  return Number(location.hash.match(/step=(\d+)/)?.[1]||0);
}
function showFailure(err) {
  clearTrace('未能载入追踪记录，可从源码栏菜单打开 trace.json。');
  message(err.message||String(err),true);
}
$('copy').onclick=()=>{copy(code.value);$('options').open=false};
$('share').onclick=()=>{
  const url=new URL(state.link,location.href);
  url.hash='step='+state.index;
  copy(url.href,['127.0.0.1','localhost'].includes(url.hostname)?
    '已复制本机链接。发给其他人时，请从源码栏菜单下载独立回放网页。':'已复制当前步骤的回放链接');
};
$('open').onclick=()=>{$('options').open=false;$('file').click()};
$('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  try{
    const revision=state.revision;
    const trace=JSON.parse(await file.text());
    if(revision!==state.revision||state.running)return;
    if(ide){
      if(!['java','python'].includes(trace.meta.language))throw Error('请从只读回放页打开这种语言的追踪文件。');
      state.revision++;
      state.example='';
      setLanguage(trace.meta.language);
      $('example').value='';
      $('filename').textContent=file.name;
    }
    loadTrace(trace);
    if(ide)message('已载入 '+file.name+' · '+numSteps()+' 步');
  }catch(err){toast(err.message)}
  e.target.value='';
};
$('save').onclick=()=>{
  if(!state.trace)return;
  const link=document.createElement('a');
  link.download='trace.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(state.trace)],{type:'application/json'}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  $('options').open=false;
};
document.addEventListener('click',e=>{
  if(!$('options').contains(e.target))$('options').open=false;
});

async function viewer(){
  const embedded=$('trace-data').textContent.trim();
  if(embedded.startsWith('{')){
    const url=localFile?null:location.href;
    loadTrace(JSON.parse(embedded),stepFromURL(),url);
  }else{
    const r=await fetch('../out/trace.json');
    if(!r.ok)throw Error('找不到默认的 trace.json');
    loadTrace(await r.json(),stepFromURL());
  }
  $('edit').onclick=e=>{
    try{
      sessionStorage.setItem('memviz.draft',JSON.stringify({source:code.value,language:state.trace.meta.language}));
    }catch{e.preventDefault();toast('浏览器无法保存草稿，请复制源码。')}
  };
  window.addEventListener('hashchange',()=>seek(stepFromURL(),true));
}

function setLanguage(lang){
  state.language=lang;
  $('language').value=lang;
  $('example').innerHTML='<option value="">自定义代码</option>'+state.examples.filter(x=>x.language===lang)
    .map(x=>`<option value="${esc(x.id)}">${esc(x.name.split('·').pop().trim())}</option>`).join('');
}
function setSource(source){
  state.revision++;
  clearTrace('运行代码后，可以在这里查看连续的内存分配。');
  code.value=source;
  state.dirty=false;
  code.scrollTop=code.scrollLeft=0;
  highlight();
  $('filename').textContent=state.language==='java'?'Main.java':'main.py';
  message('准备就绪 · Ctrl + Enter 运行');
}
// Never execute editor contents on load. Only display recordings matching the exact source.
async function recordedExample(ex){
  const files={
    'java-reference':'trace.json','java-array':'trace-ArrayDemo.json',
    'java-traverse':'trace-TraverseDemo.json','java-recursion':'trace-RecursionDemo.json',
    'java-size':'trace-SizeDemo.json'
  };
  const revision=state.revision;
  const file=files[ex.id]||'trace-'+ex.id+'.json';
  try{
    const trace=await request('/out/'+file);
    if(revision!==state.revision || state.running || state.example!==ex.id || state.trace || state.dirty ||
       trace.meta.source.replace(/\r\n/g,'\n')!==code.value)return;
    // Start at a meaningful write for the preview. New runs always start at the beginning.
    const index=trace.steps.findIndex(s=>s.events?.some(ev=>
      (ev.type==='local'||ev.type==='field') && ev.from!=null && ev.from!=='null'));
    loadTrace(trace,Math.max(0,index));
    message('示例回放 · '+numSteps()+' 步 · 点击运行代码重新追踪');
  }catch{
    // Missing recordings do not prevent editing or executing the example.
  }
}
function chooseExample(id){
  const ex=state.examples.find(x=>x.id===id);
  const initial=state.language==='java'?'public class Main {\n    public static void main(String[] args) {\n        int value = 42;\n        System.out.println(value);\n    }\n}':'value = 42\nprint(value)\n';
  $('example').value=id;
  state.example=id;
  setSource(ex?.source??initial);
  if(ex)$('filename').textContent=ex.language==='java'?
    (ex.source.match(/public\s+class\s+(\w+)/)?.[1]||'Main')+'.java':id.slice(3)+'_demo.py';
  if(ex)recordedExample(ex);
}
async function request(url,options) {
  const r=await fetch(url,options);
  const data=await r.json().catch(()=>null);
  if(!data)throw Error('无法连接运行服务，请从 MemViz 服务器打开此页面。');
  if(!r.ok||data.ok===false)throw Error([data.stdout,data.error||data.stderr||'请求失败'].filter(Boolean).join('\n'));
  return data;
}
function busy(value){
  state.running=value;
  code.readOnly=value;
  for(const id of ['run','example','language','open'])$(id).disabled=value;
  $('run').innerHTML=value?'运行中…':icon('play',16)+'运行代码';
}
async function run(){
  if(state.running||$('run').disabled)return;
  if(!code.value.trim())return message('请输入代码。',true);
  const source=code.value;
  const revision=++state.revision;
  const requestedExample=state.example;
  state.example=null;
  busy(true);
  clearTrace('正在收集执行步骤…');
  message('正在运行 '+langName[state.language]+'…');
  try{
    const result=await request('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({language:state.language,source})});
    if(revision!==state.revision)return;
    const {trace}=await request('/api/traces/'+result.id);
    if(revision!==state.revision)return;
    if(trace.meta.source.replace(/\r\n/g,'\n')!==source)throw Error('返回的源码与本次运行不一致');
    loadTrace(trace,0,result.shareUrl);
    $('share').title=result.expiresAt?'链接有效至 '+new Date(result.expiresAt).toLocaleString():'复制分享链接';
    state.example=$('example').value;
    state.dirty=!state.example;
    if(!state.example)$('filename').textContent=state.language==='java'?trace.meta.mainClass+'.java':'main.py';
    const outcome=result.truncationReason==='timeout'
      ? '追踪超时（限制 '+trace.meta.timeoutSeconds+' 秒），已截断'
      : result.truncated?'追踪已截断':'运行成功';
    message([outcome+' · '+numSteps()+' 步 · '+(result.durationMs/1000).toFixed(2)+' s',
      result.stdout,result.stderr].filter(Boolean).join('\n'));
    if(numSteps()>1)play();
  }catch(err){
    if(revision!==state.revision)return;
    clearTrace('本次运行没有生成可回放的记录，请检查控制台。');
    message(err.message,true);
    foldCode(false);
    markLine(Number(err.message.match(/(?:main\.py:|第\s*|line\s+)(\d+)/)?.[1]||0));
  }finally{
    if(revision===state.revision)state.example=requestedExample;
    busy(false);
  }
}
async function editor(){
  $('run').disabled=true;
  $('run').onclick=run;
  $('consoleToggle').onclick=()=>{
    $('output').hidden=!$('output').hidden;
    $('consoleToggle').setAttribute('aria-expanded',String(!$('output').hidden));
  };
  $('example').onchange=()=>{
    if(state.dirty&&!confirm('加载示例会替换你的代码，继续吗？')){$('example').value=state.example;return}
    chooseExample($('example').value);
  };
  $('language').onchange=()=>{
    if(state.dirty&&!confirm('切换语言会替换你的代码，继续吗？')){$('language').value=state.language;return}
    setLanguage($('language').value);
    chooseExample(state.language==='python'?'py-traverse':'java-reference');
  };
  code.readOnly=true;
  code.oninput=()=>{
    state.revision++;
    if(!state.dirty||state.trace)clearTrace('代码已修改，请重新运行。');
    state.dirty=true;
    state.example='';
    $('example').value='';
    highlight();
    message('代码已修改 · Ctrl + Enter 运行');
  };
  // Escape followed by Tab leaves the editor without inserting spaces.
  let releaseTab=false;
  code.setAttribute('aria-description','Tab 键缩进。先按 Escape，再按 Tab 键离开编辑器。');
  code.onkeydown=e=>{
    if(e.key==='Tab' && releaseTab){releaseTab=false;return}
    releaseTab=e.key==='Escape';
    if(releaseTab){toast('按 Tab 离开编辑器');return}
    if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&!code.readOnly){
      const line=code.value.slice(0,code.selectionStart).split('\n').pop();
      const indent=line.match(/^\s*/)[0]+(/[:{]\s*$/.test(line)?'    ':'');
      e.preventDefault();
      code.setRangeText('\n'+indent,code.selectionStart,code.selectionEnd,'end');
      code.oninput();
    }
    if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!code.readOnly){
      e.preventDefault();
      code.setRangeText('    ',code.selectionStart,code.selectionEnd,'end');
      code.oninput();
    }
  };
  let draft;
  try {
    draft=JSON.parse(sessionStorage.getItem('memviz.draft'));
    sessionStorage.removeItem('memviz.draft');
  } catch {}
  let available=false;
  try{
    if(!localFile){
      const [examples,health]=await Promise.all([request('/api/examples'),request('/api/health')]);
      state.examples=examples.examples;
      available=true;
      if(health.sandbox==='local')$('unitWarning').hidden=false;
    }
  }catch{}
  const lang=draft?.language==='java'?'java':'python';
  code.readOnly=false;
  setLanguage(lang);
  if(draft){setSource(draft.source);state.dirty=true}
  else chooseExample(available?'py-traverse':'');
  if(!available){
    $('empty').innerHTML='<div>当前页面未连接运行服务。<br>请在项目目录执行 <code>node server/server.mjs</code>，再访问 <a href="http://127.0.0.1:8787/ide.html">本机编辑器</a>，或<a href="'+homeURL+'#examples">浏览已录制示例</a>。</div>';
    message('静态预览 · 在线运行需要 Node 服务',true);
    return;
  }
  $('run').disabled=false;
}
clearTrace('正在加载…');
(ide?editor():viewer()).catch(showFailure);
