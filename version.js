/* ============================================================
   HEMITCANJ · ZYBEDOO version detail page (vanilla JS)
   ?version=N — N = publish order (1st release published = 1)
   shows size · publish time · release notes · project icon
   ============================================================ */
(function(){
'use strict';

var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var clamp=function(v,a,b){return v<a?a:(v>b?b:v)};
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- constants ---------- */
var REPO='https://github.com/HEMITCANJ/ZYBEDOO';
var RELEASES=REPO+'/releases';
var API='https://api.github.com/repos/HEMITCANJ/ZYBEDOO/releases?per_page=30&page=';
var POLL_MS=180000;   // live check every 3 min while the tab is visible
var ICON='zybedoo-icon.jpg';
var LANGS=[
  {code:'zh-CN',native:'简体中文',sub:'Chinese (Simplified)'},
  {code:'zh-TW',native:'繁體中文',sub:'Chinese (Traditional)'},
  {code:'en',   native:'English', sub:'English'},
  {code:'ru',   native:'Русский', sub:'Russian'},
  {code:'ja',   native:'日本語',   sub:'Japanese'}
];

/* ---------- download proxy (gh-proxy) ---------- */
var PROXY_V4='https://v4.gh-proxy.org/';
var proxyMode='';
try{ proxyMode=localStorage.getItem('hcj.proxy')||''; }catch(e){}
function proxied(url){
  if(proxyMode!=='v4'||!url||!/^https?:\/\//i.test(url)) return url;
  return PROXY_V4+url;
}
function setProxy(mode){
  proxyMode=mode;
  try{ localStorage.setItem('hcj.proxy',mode); }catch(e){}
}

/* ---------- inline icons (original, stroke 1.8) ---------- */
function svg(inner){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';}
var IC={
  download: svg('<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  tag:      svg('<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z"/><circle cx="8" cy="8" r="1.4"/>'),
  cal:      svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
  box:      svg('<path d="M12 2 4 6v12l8 4 8-4V6z"/><path d="M4 6l8 4 8-4M12 10v12"/>'),
  arw:      svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  refresh:  svg('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>')
};

/* ---------- i18n dictionary ---------- */
var D={};

D['zh-CN']={
  brand:{tag:'版本详情'},
  langTitle:'界面语言',
  proxy:{title:'下载代理',none:'不使用代理',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','博客'],['zybedoo.html','ZYBEDOO'],['zybedoo.html#history','历史版本']],
  ui:{
    kicker:'实时 · GitHub Releases', title:'ZYBEDOO 版本详情',
    sub:'按发布时间排序的全部版本。点选版本号即可切换，地址栏的 version 参数会同步更新。',
    select:'选择版本',
    latest:'最新', pre:'预发布',
    published:'发布时间', totalSize:'总大小', count:'版本数',
    assets:'安装包', notes:'更新介绍', noNotes:'该版本没有更新说明。',
    openPage:'发布页',
    loading:'正在获取版本数据…', err:'暂时无法连接 GitHub',
    errNote:'可以先去 Releases 页面手动查看。', gotoReleases:'前往 Releases',
    refresh:'重新获取', detected:'获取于',
    outOfRange:'没有找到该版本，已为你显示最新版本。',
    newVer:'检测到新版本：{tag}',
    versionN:'版本 {n}'
  },
  footer:{
    line:'HEMITCANJ · 独立开发者 · AiBangOS / 作业帮学习机应用开源站',
    rights:'内容以 CC-BY-4.0 发布 · 代码以各自仓库许可证发布 · 无追踪 · 无 Cookie',
    styleRef:'风格参考', switchRef:'昼夜开关来自'
  }
};

D['zh-TW']={
  brand:{tag:'版本詳情'},
  langTitle:'介面語言',
  proxy:{title:'下載代理',none:'不使用代理',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','部落格'],['zybedoo.html','ZYBEDOO'],['zybedoo.html#history','歷史版本']],
  ui:{
    kicker:'即時 · GitHub Releases', title:'ZYBEDOO 版本詳情',
    sub:'按發布時間排序的全部版本。點選版本號即可切換，網址列的 version 參數會同步更新。',
    select:'選擇版本',
    latest:'最新', pre:'預發布',
    published:'發布時間', totalSize:'總大小', count:'版本數',
    assets:'安裝套件', notes:'更新介紹', noNotes:'該版本沒有更新說明。',
    openPage:'發布頁',
    loading:'正在取得版本資料…', err:'暫時無法連接 GitHub',
    errNote:'可以先到 Releases 頁面手動查看。', gotoReleases:'前往 Releases',
    refresh:'重新取得', detected:'取得於',
    outOfRange:'沒有找到該版本，已為你顯示最新版本。',
    newVer:'偵測到新版本：{tag}',
    versionN:'版本 {n}'
  },
  footer:{
    line:'HEMITCANJ · 獨立開發者 · AiBangOS / 作業幫學習機應用開源站',
    rights:'內容以 CC-BY-4.0 發布 · 程式碼以各自倉庫授權發布 · 無追蹤 · 無 Cookie',
    styleRef:'風格參考', switchRef:'晝夜開關來自'
  }
};

D['en']={
  brand:{tag:'Version detail'},
  langTitle:'Interface language',
  proxy:{title:'Download proxy',none:'No proxy',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','Blog'],['zybedoo.html','ZYBEDOO'],['zybedoo.html#history','Release history']],
  ui:{
    kicker:'Live · GitHub Releases', title:'ZYBEDOO version detail',
    sub:'Every release in publish order. Pick a version — the version parameter in the URL updates to match.',
    select:'Select version',
    latest:'Latest', pre:'Pre-release',
    published:'Published', totalSize:'Total size', count:'Versions',
    assets:'Downloads', notes:'Release notes', noNotes:'No release notes for this version.',
    openPage:'Release page',
    loading:'Fetching version data…', err:'Cannot reach GitHub right now',
    errNote:'You can browse the Releases page meanwhile.', gotoReleases:'Go to Releases',
    refresh:'Refresh', detected:'Fetched',
    outOfRange:'That version does not exist — showing the latest one instead.',
    newVer:'New release detected: {tag}',
    versionN:'Version {n}'
  },
  footer:{
    line:'HEMITCANJ · indie developer · open-source apps for AiBangOS / Zuoyebang study machines',
    rights:'Text under CC-BY-4.0 · code under each repository licence · no tracking · no cookies',
    styleRef:'Style inspired by', switchRef:'Day/night switch by'
  }
};

D['ru']={
  brand:{tag:'Детали версии'},
  langTitle:'Язык интерфейса',
  proxy:{title:'Прокси загрузок',none:'Без прокси',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','Блог'],['zybedoo.html','ZYBEDOO'],['zybedoo.html#history','История релизов']],
  ui:{
    kicker:'Онлайн · GitHub Releases', title:'Детали версии ZYBEDOO',
    sub:'Все релизы в порядке публикации. Выберите версию — параметр version в адресной строке обновится.',
    select:'Выбрать версию',
    latest:'Последний', pre:'Предрелиз',
    published:'Опубликовано', totalSize:'Общий размер', count:'Версий',
    assets:'Файлы', notes:'Описание релиза', noNotes:'Описания для этой версии нет.',
    openPage:'Страница релиза',
    loading:'Загружаем данные версий…', err:'Не удалось связаться с GitHub',
    errNote:'Пока можно посмотреть страницу Releases.', gotoReleases:'Перейти к Releases',
    refresh:'Обновить', detected:'Получено',
    outOfRange:'Такой версии нет — показана последняя.',
    newVer:'Обнаружена новая версия: {tag}',
    versionN:'Версия {n}'
  },
  footer:{
    line:'HEMITCANJ · независимый разработчик · открытые приложения для AiBangOS и учебных планшетов Zuoyebang',
    rights:'Текст под CC-BY-4.0 · код под лицензией репозитория · без отслеживания · без cookies',
    styleRef:'Стиль вдохновлён', switchRef:'Переключатель дня и ночи от'
  }
};

D['ja']={
  brand:{tag:'バージョン詳細'},
  langTitle:'表示言語',
  proxy:{title:'ダウンロードプロキシ',none:'プロキシなし',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','ブログ'],['zybedoo.html','ZYBEDOO'],['zybedoo.html#history','リリース履歴']],
  ui:{
    kicker:'ライブ · GitHub Releases', title:'ZYBEDOO バージョン詳細',
    sub:'公開順に並んだ全バージョン。バージョン番号を選ぶと、URL の version パラメータが同期します。',
    select:'バージョンを選択',
    latest:'最新', pre:'プレリリース',
    published:'公開日', totalSize:'合計サイズ', count:'バージョン数',
    assets:'ダウンロード', notes:'更新内容', noNotes:'このバージョンの更新内容はありません。',
    openPage:'リリースページ',
    loading:'バージョン情報を取得中…', err:'GitHub に接続できません',
    errNote:'Releases ページから確認できます。', gotoReleases:'Releases へ',
    refresh:'再取得', detected:'取得時刻',
    outOfRange:'そのバージョンは見つかりませんでした。最新版を表示します。',
    newVer:'新しいリリースを検出：{tag}',
    versionN:'バージョン {n}'
  },
  footer:{
    line:'HEMITCANJ · 個人開発者 · AiBangOS / 作业帮学習端末向けオープンソースアプリ',
    rights:'本文は CC-BY-4.0 · コードは各リポジトリのライセンス · 追跡なし · Cookie なし',
    styleRef:'スタイル参考', switchRef:'昼夜切替スイッチ出典'
  }
};

/* ---------- state ---------- */
var state={
  lang: localStorage.getItem('hcj.lang') || 'zh-CN',
  version: 0,          // resolved ordinal shown
  requested: 0,        // raw ?version value (0 = none)
  list: [],            // ascending by publish time, ver = index+1
  st: 'loading',
  at: 0,
  warned: false
};
if(!D[state.lang]) state.lang='zh-CN';

/* ---------- live polling ---------- */
var pollTimer=null, failCount=0;

function T(path){
  var node=D[state.lang], seg=path.split('.'), i;
  for(i=0;i<seg.length&&node;i++) node=node[seg[i]];
  if(node===undefined&&state.lang!=='zh-CN'){
    node=D['zh-CN'];
    for(i=0;i<seg.length&&node;i++) node=node[seg[i]];
  }
  return node;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ---------- formatters ---------- */
function fmtSize(b){
  if(b==null||isNaN(b)) return '—';
  if(b<1024) return b+' B';
  var u=['KB','MB','GB'],i=-1;
  do{ b/=1024; i++; }while(b>=1024&&i<u.length-1);
  return b.toFixed(b<10?2:1)+' '+u[i];
}
function fmtTime(s){
  var d=new Date(s);
  if(isNaN(d.getTime())) return '—';
  var p=function(n){return n<10?'0'+n:''+n;};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
}

var toastTimer=null;
function toast(text){
  var el=$('#toast'); if(!el) return;
  $('#toastText').textContent=text;
  el.classList.add('on'); clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ el.classList.remove('on'); },3200);
}

/* ---------- light markdown for release notes ---------- */
function mdInline(s){
  s=esc(s);
  s=s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,function(_,t,h){
    return '<a href="'+h+'" target="_blank" rel="noopener">'+t+'</a>';
  });
  s=s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  return s;
}
function md(src){
  var lines=String(src||'').split(/\r?\n/), out=[], list=null, i, t, m;
  function closeL(){ if(list){ out.push('</'+list+'>'); list=null; } }
  for(i=0;i<lines.length;i++){
    t=lines[i].trim();
    if(!t){ closeL(); continue; }
    m=/^[-*]\s+(.*)$/.exec(t);
    if(m){ if(list!=='ul'){ closeL(); list='ul'; out.push('<ul>'); }
      out.push('<li>'+mdInline(m[1])+'</li>'); continue; }
    m=/^\d+\.\s+(.*)$/.exec(t);
    if(m){ if(list!=='ol'){ closeL(); list='ol'; out.push('<ol>'); }
      out.push('<li>'+mdInline(m[1])+'</li>'); continue; }
    closeL();
    if(/^(---|\*\*\*|___)$/.test(t)){ out.push('<hr>'); continue; }
    m=/^#{1,6}\s+(.*)$/.exec(t);
    if(m){ out.push('<h4>'+mdInline(m[1])+'</h4>'); continue; }
    out.push('<p>'+mdInline(t)+'</p>');
  }
  closeL();
  return out.join('');
}

/* ============================================================
   day / night theme (switch: Uiverse.io · uiverse-astronaut)
   ============================================================ */
function applyTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  var m=document.querySelector('meta[name="theme-color"]');
  if(m) m.setAttribute('content',t==='night'?'#0e0824':'#f7f5ff');
  var cb=$('#themeToggle'); if(cb) cb.checked=(t==='night');
}
function initTheme(){
  var t=null;
  try{ t=localStorage.getItem('hcj.theme'); }catch(e){}
  if(t!=='night'&&t!=='day') t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'night':'day';
  applyTheme(t);
}
function toggleTheme(){
  var t=(document.documentElement.getAttribute('data-theme')==='night')?'day':'night';
  applyTheme(t);
  try{ localStorage.setItem('hcj.theme',t); }catch(e){}
}

/* ============================================================
   data · fetch all releases, assign publish-order numbers
   ============================================================ */
function applyCache(cache,opts){
  // a background refresh must never wipe good data with an empty response
  if((!cache.list||!cache.list.length)&&state.list.length&&opts&&opts.silent) return;
  var oldMax=state.list.length;
  var wasLatest=(state.st==='ok'&&state.version===oldMax);
  state.list=cache.list; state.at=cache.at; state.st='ok';
  if(wasLatest) state.requested=cache.list.length; // viewer of "latest" follows the new release
  resolveVersion();
  renderView();
  startPoll();
}
function fetchVersions(force, silent){
  var cache=null;
  try{ cache=JSON.parse(localStorage.getItem('hcj.versions')||'null'); }catch(e){}
  if(!force&&cache&&cache.list&&cache.list.length&&Date.now()-cache.at<10*60*1000){
    applyCache(cache);
    return Promise.resolve();
  }
  if(!silent){ state.st='loading'; renderView(); }
  var all=[], page=1;
  function next(){
    return fetch(API+page,{headers:{'Accept':'application/vnd.github+json'}})
    .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(function(list){
      all=all.concat(list||[]);
      if((list||[]).length>=30&&page<20){ page++; return next(); }
      return all;
    });
  }
  return next().then(function(raw){
    var list=(raw||[]).filter(function(x){return !x.draft;})
      .map(function(rel){
        return {
          tag:rel.tag_name||'', name:rel.name||rel.tag_name||'',
          at:rel.published_at||'', page:rel.html_url||RELEASES, pre:!!rel.prerelease,
          body:rel.body||'',
          assets:(rel.assets||[]).map(function(a){
            return {name:a.name,size:a.size,url:a.browser_download_url};
          })
        };
      })
      .sort(function(a,b){ return new Date(a.at)-new Date(b.at); }); // oldest first → ordinal 1
    var packed={at:Date.now(), list:list};
    try{ localStorage.setItem('hcj.versions',JSON.stringify(packed)); }catch(e){}
    applyCache(packed,{silent:!!silent});
  }).catch(function(){
    // rate-limited or offline: keep the current view when silent (live check), else fall back
    if(silent&&state.st==='ok') return;
    var stale=null;
    try{ stale=JSON.parse(localStorage.getItem('hcj.versions')||'null'); }catch(e){}
    if(stale&&stale.list&&stale.list.length){ applyCache(stale); return; }
    if(silent) return;
    state.st='error'; renderView();
  });
}

/* ---------- live detection: poll page 1, full-refresh on change ---------- */
function startPoll(){
  stopPoll();
  if(state.st!=='ok') return;
  pollTimer=setInterval(pollCheck,POLL_MS);
}
function stopPoll(){
  if(pollTimer){ clearInterval(pollTimer); pollTimer=null; }
}
function pausePolling(ms){
  stopPoll();
  setTimeout(function(){ failCount=0; startPoll(); },ms);
}
function pollCheck(){
  if(state.st!=='ok'||document.hidden) return;
  fetch(API+1,{headers:{'Accept':'application/vnd.github+json'}})
    .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(function(page1){
      failCount=0;
      state.at=Date.now();
      var newest=(page1||[])[0];
      var cur=state.list[state.list.length-1];
      if(!newest||!cur){ return; }
      if(newest.tag_name===cur.tag && (newest.published_at||'')===cur.at){
        updateDetected();          // nothing new — just refresh the "fetched at" stamp
        return;
      }
      var oldMax=state.list.length;
      return fetchVersions(true,true).then(function(){
        if(state.list.length>oldMax){
          toast(T('ui.newVer').replace('{tag}',state.list[state.list.length-1].tag));
        }
      });
    })
    .catch(function(){
      failCount++;
      if(failCount>=3){ failCount=0; pausePolling(10*60*1000); } // back off when GitHub keeps refusing
    });
}
function updateDetected(){
  var el=$('#detectedNote');
  if(el) el.textContent=T('ui.detected')+' '+fmtTime(state.at);
}

/* resolve ?version=N against the loaded list (1 = first published) */
function resolveVersion(){
  var max=state.list.length;
  var n=parseInt(state.requested,10);
  state.warned=false;
  if(!n||n<1||n>max){
    if(state.requested) state.warned=true;
    n=max||1;                       // default = current latest
  }
  state.version=n;
  setParam(n);                       // URL always stores the resolved version
}
function setParam(n){
  state.requested=n;
  try{
    history.replaceState(null,'','?version='+n);
  }catch(e){}
}

/* ============================================================
   view
   ============================================================ */
function paintChrome(){
  $('#brandTag').textContent=T('brand.tag');
  $('#langTitle').textContent=T('langTitle');
  $('#footLine').textContent=T('footer.line');
  $('#footRights').textContent=T('footer.rights');
  $('#styleRef').textContent=T('footer.styleRef');
  $('#switchRef').textContent=T('footer.switchRef');
  $('#navLinks').innerHTML=T('nav').map(function(m){
    return '<a class="nlink" href="'+m[0]+'">'+esc(m[1])+'</a>';
  }).join('');
  $('#langItems').innerHTML=LANGS.map(function(l){
    return '<button type="button" class="langitem'+(l.code===state.lang?' on':'')+'" data-lang="'+l.code+'" role="menuitem">'+
      '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">'+
      '<path d="M4 12.6l5 5L20 6.6"/></svg>'+
      '<span class="nm">'+esc(l.native)+'<small>'+esc(l.sub)+'</small></span></button>';
  }).join('');
  var cur=LANGS.filter(function(l){return l.code===state.lang;})[0]||LANGS[0];
  $('#langCur').textContent=cur.native;
  $('#proxyTitle').textContent=T('proxy.title');
  $('#proxyCur').textContent=proxyMode==='v4'?T('proxy.v4'):T('proxy.none');
  $('#proxyBtn').setAttribute('aria-label',T('proxy.title'));
  $('#proxyBtn').classList.toggle('on',proxyMode==='v4');
  $('#proxyItems').innerHTML=[['','proxy.none'],['v4','proxy.v4']].map(function(o){
    return '<button type="button" class="langitem'+(proxyMode===o[0]?' on':'')+'" data-proxy="'+o[0]+'" role="menuitem">'+
      '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">'+
      '<path d="M4 12.6l5 5L20 6.6"/></svg>'+
      '<span class="nm">'+esc(T(o[1]))+'</span></button>';
  }).join('');
  $$('.langitem[data-proxy]').forEach(function(b){
    b.addEventListener('click',function(){
      $('#proxyMenu').classList.remove('on');
      $('#proxyBtn').setAttribute('aria-expanded','false');
      if(b.dataset.proxy!==proxyMode){
        setProxy(b.dataset.proxy);
        paintChrome();
        renderDetail();
      }
    });
  });
  $$('.langitem[data-lang]').forEach(function(b){
    b.addEventListener('click',function(){
      $('#langMenu').classList.remove('on');
      $('#langBtn').setAttribute('aria-expanded','false');
      if(b.dataset.lang!==state.lang) setLang(b.dataset.lang);
    });
  });
}

function heroHTML(){
  var u=T('ui');
  return ''+
  '<section class="vhero">'+
    '<img class="vicon" src="'+ICON+'" alt="ZYBEDOO" width="88" height="88">'+
    '<span class="kicker"><span class="dot"></span><span>'+esc(u.kicker)+'</span></span>'+
    '<h1 class="grad">'+esc(u.title)+'</h1>'+
    '<p class="sub">'+esc(u.sub)+'</p>'+
    '<div id="selBox"></div>'+
  '</section>';
}

function selectorHTML(){
  var u=T('ui'), max=state.list.length, out=[], i, r;
  if(state.st!=='ok'||!max) return '';
  for(i=0;i<max;i++){
    r=state.list[i];
    out.push('<button type="button" class="vchip'+(i+1===state.version?' on':'')+'" data-v="'+(i+1)+'"'+
      ' title="'+esc(r.tag||('v'+(i+1)))+'">'+(i+1)+
      ((i+1===max)?'<span class="dot"></span>':'')+'</button>');
  }
  var jump=(state.version<max)
    ? '<button type="button" class="vchip vjump" data-v="'+max+'" title="'+esc(state.list[max-1].tag||'')+'">↑ '+esc(u.latest)+'</button>'
    : '';
  return '<div class="vsel"><div class="vrow"><span class="lb">'+esc(u.select)+'</span>'+jump+'</div>'+
    '<div class="vchips">'+out.join('')+'</div></div>';
}

function detailHTML(){
  var u=T('ui');
  if(state.st==='loading'){
    return '<div class="card vwrap"><div class="vskel">'+
      '<div class="ln"></div><div class="ln"></div><div class="ln"></div>'+
      '<div class="ln"></div><div class="ln"></div>'+
      '<p class="note">'+esc(u.loading)+'</p></div></div>';
  }
  if(state.st==='error'){
    return '<div class="card vwrap"><div class="vempty">'+
      '<p class="p">'+esc(u.err)+'</p><p class="note">'+esc(u.errNote)+'</p>'+
      '<div class="h-acts">'+
        '<a class="btn primary" href="'+RELEASES+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+esc(u.gotoReleases)+'</span></a>'+
        '<button class="btn small ghost" type="button" data-refresh><span class="lbl">'+IC.refresh+esc(u.refresh)+'</span></button>'+
      '</div></div></div>';
  }
  if(!state.list.length){
    return '<div class="card vwrap"><div class="vempty">'+
      '<p class="p">'+esc(u.err)+'</p>'+
      '<a class="btn primary" href="'+RELEASES+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+esc(u.gotoReleases)+'</span></a>'+
      '</div></div>';
  }
  var r=state.list[state.version-1], max=state.list.length;
  var total=0, i;
  for(i=0;i<r.assets.length;i++) total+=(r.assets[i].size||0);
  var badges='<span class="chip">'+esc(u.versionN.replace('{n}',state.version))+'</span>'+
    (state.version===max?'<span class="chip">'+esc(u.latest)+'</span>':'')+
    (r.pre?'<span class="chip">'+esc(u.pre)+'</span>':'');
  var assets=r.assets.length
    ? '<div class="vassets">'+r.assets.map(function(a){
        return '<div class="vasset">'+
          '<span class="ic">'+IC.box+'</span>'+
          '<span class="nm">'+esc(a.name)+'</span>'+
          '<span class="sz">'+esc(fmtSize(a.size))+'</span>'+
          '<a class="btn small ghost" href="'+esc(proxied(a.url))+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+'</span></a>'+
        '</div>';
      }).join('')+'</div>'
    : '<div class="vassets"><div class="vasset"><span class="ic">'+IC.box+'</span>'+
      '<span class="nm">—</span><span class="sz"></span><span></span></div></div>';
  var notes=r.body&&r.body.trim()
    ? '<div class="vnotes">'+md(r.body)+'</div>'
    : '<div class="vnotes"><p class="empty">'+esc(u.noNotes)+'</p></div>';
  var notice=state.warned
    ? '<div class="vnotice">'+IC.tag+'<span>'+esc(u.outOfRange)+'</span></div>' : '';

  return '<div class="card vwrap">'+
    '<div class="vd-head">'+
      '<img class="vicon" src="'+ICON+'" alt="ZYBEDOO" width="64" height="64" loading="lazy" decoding="async">'+
      '<div class="vd-tags"><span class="tag grad">'+esc(r.tag||('v'+state.version))+'</span>'+badges+'</div>'+
      '<span class="sp"></span>'+
      '<a class="btn ghost small" href="'+esc(r.page)+'" target="_blank" rel="noopener"><span class="lbl">'+IC.arw+esc(u.openPage)+'</span></a>'+
    '</div>'+
    notice+
    '<div class="vd-meta">'+
      '<div class="vtile"><span class="k">'+IC.cal+esc(u.published)+'</span><span class="v">'+esc(fmtTime(r.at))+'</span></div>'+
      '<div class="vtile"><span class="k">'+IC.download+esc(u.totalSize)+'</span><span class="v">'+esc(fmtSize(total))+'</span></div>'+
      '<div class="vtile"><span class="k">'+IC.tag+esc(u.count)+'</span><span class="v">'+state.version+' / '+max+'</span></div>'+
    '</div>'+
    '<div class="vsub"><h3>'+esc(u.assets)+'</h3><span class="sp"></span>'+
      '<button class="btn small ghost" type="button" data-refresh><span class="lbl">'+IC.refresh+esc(u.refresh)+'</span></button></div>'+
    assets+
    '<div class="vsub"><h3>'+esc(u.notes)+'</h3><span class="sp"></span>'+
      '<span class="note" id="detectedNote">'+esc(u.detected)+' '+esc(fmtTime(state.at))+'</span></div>'+
    notes+
  '</div>';
}

function centerChip(){
  var c=$('.vchips'), chip=$('.vchip.on');
  if(c&&chip&&c.scrollWidth>c.clientWidth+4){
    var cr=c.getBoundingClientRect(), sr=chip.getBoundingClientRect();
    c.scrollLeft+=(sr.left-cr.left)-(cr.width-sr.width)/2;
  }
}
function injectSelector(){
  var sel=$('#selBox');
  if(sel) sel.innerHTML=selectorHTML();
}
/* selection only rebuilds the detail card — hero/chips stay put */
function renderDetail(){
  var d=$('#detailBox');
  if(d){ d.innerHTML=detailHTML(); return; }
  renderView();
}
function renderView(){
  $('#view').innerHTML=heroHTML()+'<div id="detailBox">'+detailHTML()+'</div>';
  injectSelector();
  centerChip();
}

/* ============================================================
   interactions
   ============================================================ */
function selectVersion(n){
  var max=state.list.length;
  n=clamp(parseInt(n,10)||1,1,max||1);
  if(n===state.version){ setParam(n); return; }
  setParam(n);
  state.warned=false;
  state.version=n;
  injectSelector();
  centerChip();
  renderDetail();
}

function setLang(code){
  if(!D[code]) return;
  state.lang=code;
  document.documentElement.lang=code;
  localStorage.setItem('hcj.lang',code);
  var v=$('#view');
  v.classList.add('leaving');
  return sleep(230).then(function(){
    renderView(); paintChrome();
    v.classList.remove('leaving');
    if(!RM){ v.classList.remove('entering'); void v.offsetWidth; v.classList.add('entering'); }
  });
}

function boot(){
  document.documentElement.lang=state.lang;
  initTheme();
  paintChrome();
  renderView();

  // read ?version from URL (default = latest when absent)
  var m=/[?&]version=(\d+)/.exec(location.search||'');
  state.requested=m?parseInt(m[1],10):0;

  fetchVersions(false);

  document.addEventListener('click',function(e){
    var chip=e.target.closest('.vchip');
    if(chip){ selectVersion(chip.dataset.v); return; }
    var rf=e.target.closest('[data-refresh]');
    if(rf){ failCount=0; fetchVersions(true); startPoll(); return; }
    var tg=e.target.closest('#themeToggle')||e.target.closest('.bloom-switch');
    if(tg){ return; } // handled by change listener below
    var pb=e.target.closest('#proxyBtn');
    if(pb){
      var pm=$('#proxyMenu'); var pon=pm.classList.toggle('on');
      pb.setAttribute('aria-expanded',pon?'true':'false');
      if(pon){ $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false'); }
      return;
    }
    var lb=e.target.closest('#langBtn');
    if(lb){
      var mn=$('#langMenu'); var on=mn.classList.toggle('on');
      lb.setAttribute('aria-expanded',on?'true':'false');
      if(on){ $('#proxyMenu').classList.remove('on'); $('#proxyBtn').setAttribute('aria-expanded','false'); }
      return;
    }
    if(!e.target.closest('.langmenu')){
      $('#langMenu').classList.remove('on');
      $('#langBtn').setAttribute('aria-expanded','false');
      $('#proxyMenu').classList.remove('on');
      $('#proxyBtn').setAttribute('aria-expanded','false');
    }
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false');
      $('#proxyMenu').classList.remove('on'); $('#proxyBtn').setAttribute('aria-expanded','false');
    }
  });
  var tgEl=$('#themeToggle');
  if(tgEl) tgEl.addEventListener('change',toggleTheme);

  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ stopPoll(); }
    else if(state.st==='ok'){ pollCheck(); startPoll(); }   // resume immediately when the tab returns
  });
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();

})();
