'use strict';

// Both the editor and the read-only viewer use this player. Source is always
// treated as text. Only the run button can submit it to the execution service.
const ide=document.body.dataset.page==='ide';
const esc=escapeHTML;
const btn=(id,action,label,extra='')=>`<button class="icon ${extra}" id="${id}" title="${label}" aria-label="${label}">${icon(action,19)}</button>`;
const langName={python:'Python',java:'Java',javascript:'JavaScript',c:'C'};
const state={trace:null,model:null,index:0,mode:'names',selected:null,offset:0,rate:1,timer:null,
  revision:0,running:false,link:null,examples:[],language:'python',file:'',dirty:false,pageMode:false};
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
      <div id="modes" role="group" aria-label="显示模式">
      ${[['names','变量'],['address','地址'],['bytes','字节'],['pages','分页']].map(([id,label])=>`<button data-mode="${id}">${label}</button>`).join('')}</div>
    </div>
    <div class="surface" id="surface"><div class="board">
      <div class="bar legend"><div id="stats"></div><span class="writeKey">本步写入</span></div>
      <div class="bezel"><i></i><i></i><i></i><i></i><div class="pcb">
        <div class="map"><span class="addr">地址</span><div id="columns"></div><div id="rows"></div><div id="bytes"></div></div>
        <div class="pins"><i></i><i></i></div>
      </div></div>
      <div class="bar summary"><div id="used"></div><div id="windowControls">
        <button id="lower" aria-label="低地址" title="向低地址翻页">‹</button>
        <select id="window" aria-label="地址窗口"></select><button id="higher" aria-label="高地址" title="向高地址翻页">›</button>
        <button id="follow">跟随</button></div><span id="hint"></span></div>
    </div></div>
    <div class="empty" id="empty">读取执行记录…</div>
    <iframe title="分页模拟器" id="pages" sandbox="allow-scripts" hidden></iframe>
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
  <div class="track"><div id="ticks"></div><input id="slider" type="range" min="0" max="0" value="0" aria-label="执行步骤"></div>
  <select id="rate" aria-label="播放速度">${[.5,1,1.5,2,4].map(x=>`<option ${x===1?'selected':''} value="${x}">${x.toFixed(1)}×</option>`).join('')}</select>
</footer>
<div role="status" id="toast" hidden></div>`;
mountTheme();
const code=$('code');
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
function highlight(){
  $('highlight').innerHTML=code.value.split('\n').map((s,i)=>`<div class="ln" data-n="${i+1}">${syntax(s)||'&#8203;'}</div>`).join('');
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
    if(line.offsetTop<code.scrollTop || line.offsetTop+line.offsetHeight>code.scrollTop+code.clientHeight)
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
  $('ticks').parentElement.style.setProperty('--progress',(n>1?100*state.index/(n-1):0)+'%');
  $('share').disabled=!state.link;
  $('download').hidden=!state.link;
  if(state.link)$('download').href=state.link;
  $('save').disabled=!n;
  $('range').disabled=!n;
}
function pause(){
  clearInterval(state.timer);
  state.timer=null;
  $('play').innerHTML=icon('play');
}
function play(){
  if(!current())return;
  pause();
  if(state.index===numSteps()-1)seek(0);
  $('play').innerHTML=icon('pause');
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
  if(!ide)history.replaceState(null,'','#step='+state.index);
  render();
}
$('play').onclick=()=>state.timer?pause():play();
$('first').onclick=()=>seek(0,true);
$('prev').onclick=()=>seek(state.index-1,true);
$('next').onclick=()=>seek(state.index+1,true);
$('slider').oninput=e=>seek(Number(e.target.value),true);
$('rate').onchange=e=>{state.rate=Number(e.target.value);if(state.timer)play()};
document.addEventListener('keydown',e=>{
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
window.addEventListener('resize',()=>markLine());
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
function drawGrid(s){
  const columns=narrow.matches?8:16, W=columns*12;
  $('columns').innerHTML=Array.from({length:columns},(_,i)=>'<span>+'+i.toString(16).toUpperCase()+'</span>').join('');
  const model=state.model,cap=model.capacity,focus=chosen();
  const origin=state.offset ?? Math.min(cap-W,Math.floor((focus?.start||0)/W)*W);
  const high=origin+W;
  const windowCount=Math.ceil(cap/W);
  $('windowControls').hidden=cap<=W;
  if(cap>W) {
    const select=$('window');
    const offsets=Array.from({length:windowCount},(_,i)=>Math.min(i*W,cap-W));
    select.innerHTML=offsets.map(o=>`<option value="${o}">${range(o,W)}</option>`).join('');
    select.value=origin;
    $('lower').disabled=!origin;
    $('higher').disabled=high===cap;
    $('follow').classList.toggle('accent',state.offset==null);
  }
  $('rows').innerHTML=Array.from({length:12},(_,i)=>addressRow(origin+columns*i)).join('');
  const visible=Array(W).fill(null);
  for(const part of s.parts){
    if(part.start>=high)break;
    if(part.end>origin)visible.fill(part,Math.max(0,part.start-origin),Math.min(W,part.end-origin));
  }
  const html=[];
  const related=focus?.target ?? focus?.block.id;
  let i=0;
  while(i<W){
    const p=visible[i],start=origin+i;
    let end=i+1;
    while(end<W&&end%columns&&visible[end]===p)end++;
    const width=end-i,bytes=[];
    for(let j=i;j<end;j++){
      const k=p?origin+j-p.start:0;
      const value=p?.bytes?.[k];
      const changed=p?.hot && value!=null && p.previous && value!==p.previous[k];
      const raw=value==null?(p?'··':''):Memory.byte(value);
      bytes.push(`<span class="cell${state.mode==='bytes'&&changed?' modified':''}" title="${hex(origin+j)} · ${esc(p?label(p):'空闲')} ${raw}">${state.mode==='bytes'?raw:''}</span>`);
    }
    let caption='';
    if(p && state.mode!=='bytes'){
      caption=state.mode==='address'?hex(start)+' · '+width+' B':(p.start<start?'↳ ':'')+label(p);
      if(state.mode==='names' && p.block.kind==='data')caption=caption.split('.').pop();
      if(state.mode==='names' && p.head && start>p.start)caption='↳ '+p.block.name;
      if(width<=2 && p.value)caption=state.mode==='address'?width+'B':Memory.pretty(p.value);
    }
    const linked=state.selected&&related!=null&&(p?.target===related||p?.block.id===related);
    const selected=p&&p.key===state.selected;
    const cls=shade(p)+(p?.hot?' hot':'')+(linked?' linked':'')+(selected?' selected':'');
    html.push(`<button class="chunk ${cls}" data-offset="${start}" aria-label="${esc(p?describe(p):'空闲 '+range(start,width))}" style="grid-column:span ${width}">
      ${bytes.join('')}${caption?'<b>'+esc(caption)+'</b>':''}</button>`);
    i=end;
  }
  $('bytes').innerHTML=html.join('');
  const counts={...s.counts,free:cap-s.used};
  colors.data=model.meta.language==='python'?'全局区':model.meta.language==='javascript'?'全局环境':'静态区';
  const kinds=['stack','heap','data','free'].filter(k=>k!=='data'||counts[k]);
  $('stats').innerHTML=kinds.map(k=>`<span><i class="${k}"></i>${colors[k]} <small>${counts[k]} B</small></span>`).join('');
  $('used').innerHTML='<div class="meter">'+kinds.map(k=>`<i class="${k}" style="width:${counts[k]*100/cap}%"></i>`).join('')+'</div>模拟用量 <b>'+s.used+' / '+cap+' B</b>';
  $('hint').textContent=state.mode==='bytes'?(model.meta.config?.endianness==='big'?'大端序':'小端序')+' · 实心橙色为变化字节 · ·· 未模拟':'每行 '+columns+' B · 按地址递增';
}

function showDetails(s,p){
  const block=p?.target!==null&&p?.target!==undefined?s.objects.get(p.target)||p.block:p?.block;
  if(!block){$('detail').textContent='本步暂无分配';return}
  const refs=s.refs.get(block.id)||[];
  const squares=block.parts.map((part,i)=>{
    const count=Math.max(0,Math.min(64-part.offset,part.size));
    return ('<i class="'+shade(part)+(part.hot?' hot':'')+'"></i>').repeat(count);
  }).join('');
  const list=block.parts.map(part=>`<button data-start="${part.start}" class="partRow" title="${esc(describe(part))}">
    <i class="${shade(part)}"></i><span>${esc(label(part))}</span><small>${part.size} B</small></button>`).join('');
  $('detail').innerHTML=`
    <div class="row"><div class="cube ${block.kind}">${icon('heap',24)}</div><div>
    <strong>${esc(block.name)}</strong><small>${range(block.start,block.size)}</small></div></div>
    <div class="bar allocation"><b>连续分配</b><b>${block.size} B</b></div>
    <div class="mini">${squares}</div>${block.size>64?'<small>仅显示前 64 B</small>':''}
    <div class="parts">${list}</div>
    ${block.kind==='heap'?`<h3>指向此对象的引用</h3><div class="refs">${refs.map(r=>
      `<button data-start="${r.start}" title="${esc(r.block.name+' · '+describe(r))}">${esc(r.label)}</button>`).join('')||'当前快照没有可见引用'}</div>`:''}
    ${refs.length>1?'<p class="explain">这些引用共用同一块堆空间。通过其中一个引用修改字段，其他引用也能读到新值。</p>':''}
    <p class="muted">地址为模拟偏移，引用按基址 0x1000 编码。布局依据追踪配置估算，未模拟的字节显示为 ··。</p>`;
}
function inspect(part) {
  pause();
  state.selected=part?.key||null;
  state.offset=null;
  $('details').hidden=false;
  render();
  if(matchMedia('(max-width:860px)').matches)$('details').scrollIntoView({block:'nearest'});
}
$('bytes').onclick=e=>{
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
$('close').onclick=()=>{state.selected=null;$('details').hidden=true;render()};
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
  $('surface').hidden=!s||state.pageMode;
  $('pages').hidden=!s||!state.pageMode;
  document.body.classList.toggle('paging',state.pageMode);
  document.querySelectorAll('[data-mode]').forEach(b=>{
    b.disabled=!s;
    b.setAttribute('aria-pressed',b.dataset.mode===(state.pageMode?'pages':state.mode));
  });
  $('unit').textContent=state.pageMode?'分页示意 · 非实测':'模拟地址 · 1 B / 格';
  if(!s){
    $('event').textContent='等待执行';
    $('note').textContent='运行后在这里查看每一步的变化';
    $('status').textContent='';$('range').textContent='';
    return;
  }
  if(state.pageMode){
    $('pages').contentWindow?.postMessage({step:state.index},'*');
    return;
  }
  drawGrid(s);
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
}
let pagesTemplate;
async function mode(id) {
  if(!current())return;
  pause();
  if(id==='pages'){
    const trace=state.trace;
    try{
      if(!pagesTemplate)pagesTemplate=$('page-template')?JSON.parse($('page-template').textContent):
        await fetch('../viewer/pages.html').then(r=>{if(!r.ok)throw Error();return r.text()});
      if(trace!==state.trace)return;
      if(!$('pages').srcdoc){
        const json=JSON.stringify(trace).replace(/</g,'\\u003c');
        $('pages').onload=()=>$('pages').contentWindow?.postMessage({step:state.index},'*');
        $('pages').srcdoc=pagesTemplate.replace('/*__TRACE_DATA__*/',()=>json);
      }
      state.pageMode=true;
    }catch{return toast('分页视图暂不可用')}
  }else{
    state.pageMode=false;state.mode=id;
  }
  render();
}
$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b)mode(b.dataset.mode)};

function clearTrace(text){
  pause();
  Object.assign(state,{model:null,trace:null,selected:null,index:0,offset:null,link:null,pageMode:false});
  $('pages').removeAttribute('srcdoc');
  $('ticks').innerHTML='';
  $('empty').textContent=text;
  $('details').hidden=true;
  render();
}
function loadTrace(trace,index=0,link=null) {
  const model=Memory.create(trace);
  pause();
  $('pages').removeAttribute('srcdoc');
  Object.assign(state,{trace,model,selected:null,link,offset:null,pageMode:false,dirty:false,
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
  code.onkeydown=e=>{
    if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&!code.readOnly){
      const line=code.value.slice(0,code.selectionStart).split('\n').pop();
      const indent=line.match(/^\s*/)[0]+(/[:{]\s*$/.test(line)?'    ':'');
      e.preventDefault();
      code.setRangeText('\n'+indent,code.selectionStart,code.selectionEnd,'end');
      code.oninput();
    }
    if(e.key==='Tab'&&!e.shiftKey&&!code.readOnly){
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
