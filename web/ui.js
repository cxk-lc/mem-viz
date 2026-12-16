'use strict';
const $ = id => document.getElementById(id);
const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

const paths = {
  lab:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  hardware:'M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
  prev:'M18 5 8 12l10 7zM5 5v14',next:'M6 5l10 7-10 7zM19 5v14',play:'M6 4 20 12 6 20Z',
  pause:'M6 5h4v14H6zM14 5h4v14h-4z', first:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  arrow:'M4 12h16m-6-6 6 6-6 6',ext:'M5 19 19 5M6 5h13v13',
  down:'m6 9 6 6 6-6',code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  heap:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
  share:'M9 8H5a2 2 0 0 0-2 2v10h18V10a2 2 0 0 0-2-2h-4M12 15V2m-5 5 5-5 5 5',
  terminal:'m4 6 6 6-6 6m9 0h7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8m-8 4h6',x:'m6 6 12 12M18 6 6 18',
  spark:'m13 2-9 12h7l-1 8 10-13h-8z',more:'M4 12h1m6 0h1m6 0h1'
};
const icon = (name,size=18) => `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="${['play','pause'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const localFile=location.protocol==='file:';
const inOut=/\/(out|viewer)\/[^/]*$/.test(location.pathname);
const webBase=inOut?'../web/':/^\/s\/[^/]+$/.test(location.pathname)?'../':'./';
const homeURL=webBase+'index.html';
const ideURL=webBase+'ide.html';
const previewBase=localFile || /\/web\/(index\.html)?$/.test(location.pathname) ? '../out/' : './';
const brand=`<a class="brand" href="${homeURL}" aria-label="MemViz 首页"><svg aria-hidden="true" width="38" height="40" viewBox="0 0 38 40"><path d="M1 11 19 1 37 11 19 21Z" fill="#4979ff"></path><path d="M1 14 17.5 23.2V39L1 29.6Z" fill="#123ecb"></path><path d="M20.5 23 37 14V30L20.5 39Z" fill="#2159f6"></path><path d="m10 11 9-5 9 5-9 5Z" fill="white"></path></svg>MemViz</a>`;
const themes=`<div class="themes" role="group" aria-label="主题切换">
  <button data-theme="lab">${icon('lab',17)}实验室</button>
  <button data-theme="hardware">${icon('hardware',17)}硬件</button>
</div>`;

function mountTheme(onSwitch=()=>{}) {
  const key='memviz.theme';
  const buttons=document.querySelectorAll('.themes button');
  function apply(value) {
    const theme=value==='hardware'?'hardware':'lab';
    document.documentElement.dataset.theme=theme;
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.theme===theme));
    onSwitch(theme);
  }
  let initial;
  try { initial=localStorage.getItem(key); } catch {}
  apply(initial);
  for(const b of buttons) b.onclick=()=>{
    apply(b.dataset.theme);
    try { localStorage.setItem(key,b.dataset.theme); } catch {}
  };
  window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue)});
}
