/* ============================================================
   HEMITCANJ · Z-BEDOO landing script (vanilla JS, no build step)
   engine: colour drift · octagon⇄digon morph · curved bars
   features: i18n · typing tagline · live GitHub release check
   ============================================================ */
(function(){
'use strict';

var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var clamp=function(v,a,b){return v<a?a:(v>b?b:v)};
var lerp=function(a,b,t){return a+(b-a)*t};
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- constants: language independent ---------- */
var REPO='https://github.com/HEMITCANJ/ZYBEDOO';
var RELEASES=REPO+'/releases';
var API='https://api.github.com/repos/HEMITCANJ/ZYBEDOO/releases?per_page=5';
var AVATAR='https://avatars.githubusercontent.com/u/342811059?v=4&size=64';
var EMAILS=[
  {id:'main', v:'AiBangOS@protonmail.com'},
  {id:'back', v:'wh_a_tian@outlook.com'}
];
var FOOTLINKS=[
  {ic:'github', href:REPO},
  {ic:'tag',    href:RELEASES},
  {ic:'mail',   href:'mailto:'+EMAILS[0].v},
  {ic:'mail',   href:'mailto:'+EMAILS[1].v}
];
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
function svg(inner,vb){return '<svg viewBox="'+(vb||'0 0 24 24')+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';}
var IC={
  download: svg('<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  repo:     svg('<path d="M12 2 4 6v12l8 4 8-4V6z"/><path d="M4 6l8 4 8-4M12 10v12"/>'),
  tag:      svg('<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z"/><circle cx="8" cy="8" r="1.4"/>'),
  mail:     svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
  arw:      svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  cal:      svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
  box:      svg('<path d="M12 2 4 6v12l8 4 8-4V6z"/><path d="M4 6l8 4 8-4M12 10v12"/>'),
  refresh:  svg('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>'),
  wifi:     svg('<path d="M8.5 15.5a5 5 0 0 1 7 0M5 12a10 10 0 0 1 14 0M2 8.5a15 15 0 0 1 20 0"/><circle cx="12" cy="19" r="1.2"/>'),
  apps:     svg('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
  cpu:      svg('<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3"/>'),
  jump:     svg('<path d="M4 12h11m-4-5 5 5-5 5"/><rect x="18" y="4" width="3" height="16" rx="1.5"/>'),
  route:    svg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5V14a4 4 0 0 0 4 4h5.5"/>'),
  term:     svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>'),
  github:   svg('<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>')
};

/* ---------- i18n dictionary ---------- */
var D={};

D['zh-CN']={
  brand:{tag:'独立开发者 · 开源'},
  boot:{tip:'Z-BEDOO · 为 AiBangOS 与作业帮学习机而做'},
  langTitle:'界面语言',
  proxy:{title:'下载代理',none:'不使用代理',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','博客'],['#project','项目'],['#features','功能'],['#download','下载'],['#history','历史版本'],['#start','快速开始'],['#about','关于']],
  hero:{
    badge:'开源 · AiBangOS 生态', t1:'Z-BEDOO',
    type:['图形化 ADB 调试工具','无需 Root，无需 Shizuku','为 AiBangOS 而做'],
    lead:'Z-BEDOO 是为 AiBangOS / 作业帮学习机打造的图形化 ADB 调试工具。内置 adb 二进制，应用内完成无线调试配对与连接，管理应用、查看系统信息、执行 Shell——不用 Root，也不用 Shizuku。',
    ctaDl:'下载 APK', ctaRepo:'GitHub 仓库', ctaStart:'使用说明',
    verChip:'当前版本',
    stats:[['0','Root / Shizuku'],['6','核心功能'],['4','CPU 架构'],['26+','最低 API']]
  },
  marquee:['无线调试','应用管理','系统信息','ADB Shell','Intent 跳转','免 Root'],
  project:{
    kicker:'Z-BEDOO', title:'一台学习机，一条无线调试链路',
    lead:'把「开发者选项 → 无线调试」里的配对码、端口与连接，变成一屏可视化的流程。',
    bullets:['应用内完成 adb pair / connect / devices / shell','内置 adb：arm64-v8a / armeabi-v7a / x86_64 / x8','Debug 预览版，持续更新中'],
    mockSub:'无线调试 · 已连接',
    mockChips:['已配对','已连接','arm64-v8a','电量 86%'],
    mockRows:[['应用管理','12 个应用'],['系统信息','设备 / 存储 / 电池'],['ADB Shell','已就绪']],
    mockShell:'pm list packages | wc -l'
  },
  features:{
    kicker:'功能', title:'六个能力，覆盖调试全流程', sub:'从配对连接到 Shell，学习机上最常做的事都收进来了。',
    items:[
      ['无线调试配对与连接','应用内完成 adb pair / connect / devices / shell，配对码与端口一处填完。'],
      ['应用管理','应用搜索、启动、强制停止、ADB 卸载，管理学习机上的每一个包。'],
      ['系统信息','设备 / 系统 / 硬件 / 存储 / 电池实时信息，一屏看全。'],
      ['一键跳转无线调试','直达系统无线调试设置页，少翻三层菜单。'],
      ['自定义 Intent 跳转','支持 #Intent;component=…;end 格式，直达任意设置页。'],
      ['ADB Shell','内置命令执行台，随时敲命令、看输出。']
    ]
  },
  download:{
    kicker:'实时检测', title:'最新版本，直接下载', sub:'版本、大小与下载地址由 GitHub Releases 实时获取。',
    checking:'正在检测最新版本…', latest:'最新版本', published:'发布于', size:'大小',
    dl:'下载安装包', page:'查看发布页', refresh:'重新检测', live:'GitHub Releases · 实时',
    err:'暂时无法连接 GitHub', errNote:'可以先去 Releases 页面手动下载。', gotoReleases:'前往 Releases',
    detected:'检测于'
  },
  history:{
    kicker:'历史版本', title:'全部发布历史', sub:'实时拉取 GitHub Releases 的完整版本列表，每个安装包都带下载地址。',
    loading:'正在获取全部发布记录…', count:'共 {n} 个版本', empty:'还没有发布任何版本。',
    err:'暂时无法连接 GitHub', errNote:'可以先去 Releases 页面手动查看。', gotoReleases:'前往 Releases',
    refresh:'重新获取', detected:'获取于', page:'发布页', latest:'最新', pre:'预发布', published:'发布于'
  },
  start:{
    kicker:'快速开始', title:'四步用起来', sub:'无需电脑，全程在学习机上完成。',
    steps:[
      ['安装 APK','下载并安装 Z-BEDOO（需允许安装未知来源应用）。'],
      ['打开无线调试','进入系统「开发者选项 → 无线调试」，打开开关。'],
      ['配对并连接','填入配对码与配对端口完成配对，再填入连接端口建立连接。'],
      ['开始使用','应用管理、系统信息、ADB Shell，想做什么直接点。']
    ]
  },
  spec:{
    kicker:'构建信息', title:'透明可查',
    items:[['包名','io.github.hemitcanj.zybedoo'],['最低系统','minSdk 26'],['目标系统','targetSdk 35'],
      ['CPU 架构','arm64-v8a · armeabi-v7a · x86_64 · x8'],['内置组件','adb 二进制'],['签名','Debug（预览版）']]
  },
  about:{
    kicker:'关于', title:'关于我', sub:'一个人，一台学习机，和一堆公开的仓库。',
    bioTitle:'我是谁',
    bio:[
      '我是 HEMITCANJ，一名学生时代的独立开发者。起因很朴素：手上的作业帮学习机装不到趁手的小工具，于是自己写。',
      'Z-BEDOO 和我所有的应用一样：免费、开源、可自行编译校验。构建脚本与发布说明都放在仓库里。',
      '我不做内购，不做广告，不收集学习数据。如果某个功能确实需要更高的权限，我会在 README 里写清楚为什么。'
    ],
    principlesTitle:'我会坚持的事',
    principles:['不申请与功能无关的权限，卸载后不留残余文件。','每个版本都有可复现的构建脚本与 SHA-256 校验和。','Bug 与安全反馈优先处理，48 小时内一定回复。'],
    contactTitle:'联系我', contactSub:'合作、报错，或者只是想聊聊学习机，都可以写信。',
    emailMain:'主要邮箱', emailBack:'备用邮箱',
    copy:'复制', copied:'已复制到剪贴板', copyFail:'复制失败，请手动选择',
    replyNote:'通常在 48 小时内回复（学业优先，请见谅）。',
    privacyTitle:'关于隐私',
    privacy:'本站不设 Cookie、不接统计；唯一的外部请求是向 GitHub 接口查询最新版本与下载地址，结果只缓存在你的浏览器本地。'
  },
  footer:{
    line:'HEMITCANJ · 独立开发者 · AiBangOS / 作业帮学习机应用开源站',
    rights:'内容以 CC-BY-4.0 发布 · 代码以各自仓库许可证发布 · 无追踪 · 无 Cookie',
    styleRef:'风格参考', switchRef:'昼夜开关来自',
    cards:[['GitHub 仓库','HEMITCANJ/ZYBEDOO'],['发布页','Releases · 全部版本'],['主要邮箱','AiBangOS@protonmail.com'],['备用邮箱','wh_a_tian@outlook.com']]
  }
};

D['zh-TW']={
  brand:{tag:'獨立開發者 · 開源'},
  boot:{tip:'Z-BEDOO · 為 AiBangOS 與作業幫學習機而做'},
  langTitle:'介面語言',
  proxy:{title:'下載代理',none:'不使用代理',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','部落格'],['#project','專案'],['#features','功能'],['#download','下載'],['#history','歷史版本'],['#start','快速開始'],['#about','關於']],
  hero:{
    badge:'開源 · AiBangOS 生態', t1:'Z-BEDOO',
    type:['圖形化 ADB 調試工具','無需 Root，無需 Shizuku','為 AiBangOS 而做'],
    lead:'Z-BEDOO 是為 AiBangOS / 作業幫學習機打造的圖形化 ADB 調試工具。內建 adb 二進位檔，應用內完成無線調試配對與連接，管理應用、查看系統資訊、執行 Shell——不用 Root，也不用 Shizuku。',
    ctaDl:'下載 APK', ctaRepo:'GitHub 倉庫', ctaStart:'使用說明',
    verChip:'目前版本',
    stats:[['0','Root / Shizuku'],['6','核心功能'],['4','CPU 架構'],['26+','最低 API']]
  },
  marquee:['無線調試','應用管理','系統資訊','ADB Shell','Intent 跳轉','免 Root'],
  project:{
    kicker:'Z-BEDOO', title:'一台學習機，一條無線調試鏈路',
    lead:'把「開發者選項 → 無線調試」裡的配對碼、埠與連接，變成一屏可視化的流程。',
    bullets:['應用內完成 adb pair / connect / devices / shell','內建 adb：arm64-v8a / armeabi-v7a / x86_64 / x8','Debug 預覽版，持續更新中'],
    mockSub:'無線調試 · 已連接',
    mockChips:['已配對','已連接','arm64-v8a','電量 86%'],
    mockRows:[['應用管理','12 個應用'],['系統資訊','裝置 / 儲存 / 電池'],['ADB Shell','已就緒']],
    mockShell:'pm list packages | wc -l'
  },
  features:{
    kicker:'功能', title:'六個能力，覆蓋調試全流程', sub:'從配對連接到 Shell，學習機上最常做的事都收進來了。',
    items:[
      ['無線調試配對與連接','應用內完成 adb pair / connect / devices / shell，配對碼與埠一處填完。'],
      ['應用管理','應用搜尋、啟動、強制停止、ADB 移除，管理學習機上的每一個套件。'],
      ['系統資訊','裝置 / 系統 / 硬體 / 儲存 / 電池即時資訊，一屏看全。'],
      ['一鍵跳轉無線調試','直達系統無線調試設定頁，少翻三層選單。'],
      ['自訂 Intent 跳轉','支援 #Intent;component=…;end 格式，直達任意設定頁。'],
      ['ADB Shell','內建命令執行台，隨時敲命令、看輸出。']
    ]
  },
  download:{
    kicker:'即時檢測', title:'最新版本，直接下載', sub:'版本、大小與下載位址由 GitHub Releases 即時取得。',
    checking:'正在檢測最新版本…', latest:'最新版本', published:'發布於', size:'大小',
    dl:'下載安裝包', page:'查看發布頁', refresh:'重新檢測', live:'GitHub Releases · 即時',
    err:'暫時無法連接 GitHub', errNote:'可以先到 Releases 頁面手動下載。', gotoReleases:'前往 Releases',
    detected:'檢測於'
  },
  history:{
    kicker:'歷史版本', title:'全部發布歷史', sub:'即時拉取 GitHub Releases 的完整版本列表，每個安裝套件都帶下載位址。',
    loading:'正在取得全部發布記錄…', count:'共 {n} 個版本', empty:'還沒有發布任何版本。',
    err:'暫時無法連接 GitHub', errNote:'可以先到 Releases 頁面手動查看。', gotoReleases:'前往 Releases',
    refresh:'重新取得', detected:'取得於', page:'發布頁', latest:'最新', pre:'預發布', published:'發布於'
  },
  start:{
    kicker:'快速開始', title:'四步用起來', sub:'無需電腦，全程在學習機上完成。',
    steps:[
      ['安裝 APK','下載並安裝 Z-BEDOO（需允許安裝未知來源應用）。'],
      ['打開無線調試','進入系統「開發者選項 → 無線調試」，打開開關。'],
      ['配對並連接','填入配對碼與配對埠完成配對，再填入連接埠建立連接。'],
      ['開始使用','應用管理、系統資訊、ADB Shell，想做什麼直接點。']
    ]
  },
  spec:{
    kicker:'建置資訊', title:'透明可查',
    items:[['套件名','io.github.hemitcanj.zybedoo'],['最低系統','minSdk 26'],['目標系統','targetSdk 35'],
      ['CPU 架構','arm64-v8a · armeabi-v7a · x86_64 · x8'],['內建元件','adb 二進位檔'],['簽章','Debug（預覽版）']]
  },
  about:{
    kicker:'關於', title:'關於我', sub:'一個人，一台學習機，和一堆公開的倉庫。',
    bioTitle:'我是誰',
    bio:[
      '我是 HEMITCANJ，一名學生時代的獨立開發者。起因很樸素：手上的作業幫學習機裝不到順手的小工具，於是自己寫。',
      'Z-BEDOO 和我所有的應用一樣：免費、開源、可自行編譯驗證。建置腳本與發布說明都放在倉庫裡。',
      '我不做內購，不做廣告，不蒐集學習資料。如果某個功能確實需要更高的權限，我會在 README 裡寫清楚為什麼。'
    ],
    principlesTitle:'我會堅持的事',
    principles:['不申請與功能無關的權限，移除後不留殘餘檔案。','每個版本都有可復現的建置腳本與 SHA-256 校驗碼。','Bug 與安全回饋優先處理，48 小時內一定回覆。'],
    contactTitle:'聯絡我', contactSub:'合作、報錯，或只是想聊聊學習機，都可以寫信。',
    emailMain:'主要信箱', emailBack:'備用信箱',
    copy:'複製', copied:'已複製到剪貼簿', copyFail:'複製失敗，請手動選取',
    replyNote:'通常於 48 小時內回覆（學業優先，請見諒）。',
    privacyTitle:'關於隱私',
    privacy:'本站不設 Cookie、不接統計；唯一的外部請求是向 GitHub 介面查詢最新版本與下載位址，結果只快取在你的瀏覽器本機。'
  },
  footer:{
    line:'HEMITCANJ · 獨立開發者 · AiBangOS / 作業幫學習機應用開源站',
    rights:'內容以 CC-BY-4.0 發布 · 程式碼以各自倉庫授權發布 · 無追蹤 · 無 Cookie',
    styleRef:'風格參考', switchRef:'晝夜開關來自',
    cards:[['GitHub 倉庫','HEMITCANJ/ZYBEDOO'],['發布頁','Releases · 全部版本'],['主要信箱','AiBangOS@protonmail.com'],['備用信箱','wh_a_tian@outlook.com']]
  }
};

D['en']={
  brand:{tag:'Indie dev · Open source'},
  boot:{tip:'Z-BEDOO · built for AiBangOS & Zuoyebang study machines'},
  langTitle:'Interface language',
  proxy:{title:'Download proxy',none:'No proxy',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','Blog'],['#project','Project'],['#features','Features'],['#download','Download'],['#history','Release history'],['#start','Quick start'],['#about','About']],
  hero:{
    badge:'Open source · AiBangOS', t1:'Z-BEDOO',
    type:['A graphical ADB toolkit','No root, no Shizuku','Built for AiBangOS'],
    lead:'Z-BEDOO is a graphical ADB debugging tool for AiBangOS / Zuoyebang study machines. Adb binaries are bundled: pair and connect wireless debugging inside the app, manage packages, read system info, run shell commands — no root, no Shizuku.',
    ctaDl:'Download APK', ctaRepo:'GitHub repo', ctaStart:'How to use',
    verChip:'Current version',
    stats:[['0','Root / Shizuku'],['6','core features'],['4','CPU ABIs'],['26+','min API']]
  },
  marquee:['Wireless debug','App manager','System info','ADB Shell','Intent jump','No root'],
  project:{
    kicker:'Z-BEDOO', title:'One study machine, one wireless ADB link',
    lead:'Pairing codes, ports and the connection — the whole “Developer options → Wireless debugging” flow on a single screen.',
    bullets:['adb pair / connect / devices / shell, all inside the app','Bundled adb: arm64-v8a / armeabi-v7a / x86_64 / x8','Debug preview build, updated continuously'],
    mockSub:'Wireless debugging · connected',
    mockChips:['Paired','Connected','arm64-v8a','Battery 86%'],
    mockRows:[['App manager','12 packages'],['System info','Device / storage / battery'],['ADB Shell','ready']],
    mockShell:'pm list packages | wc -l'
  },
  features:{
    kicker:'Features', title:'Six abilities, the whole debugging loop', sub:'From pairing to shell — everything you keep doing on a study machine.',
    items:[
      ['Wireless pairing & connection','adb pair / connect / devices / shell inside the app; codes and ports filled in one place.'],
      ['App manager','Search, launch, force-stop and ADB-uninstall every package on the device.'],
      ['System info','Device / system / hardware / storage / battery in real time, one screen.'],
      ['Jump to wireless debugging','Straight into the system wireless-debugging settings page.'],
      ['Custom Intent jumps','Supports #Intent;component=…;end to reach any settings page.'],
      ['ADB Shell','A built-in console: type commands, read output.']
    ]
  },
  download:{
    kicker:'Live check', title:'Latest release, direct download', sub:'Version, size and download URL are fetched live from GitHub Releases.',
    checking:'Checking for the latest release…', latest:'Latest release', published:'Published', size:'Size',
    dl:'Download APK', page:'Release page', refresh:'Check again', live:'GitHub Releases · live',
    err:'Cannot reach GitHub right now', errNote:'You can grab the build from the Releases page meanwhile.', gotoReleases:'Go to Releases',
    detected:'checked'
  },
  history:{
    kicker:'Release history', title:'Every release, live', sub:'The complete GitHub Releases list, fetched live — every asset with its download URL.',
    loading:'Fetching the full release history…', count:'{n} releases', empty:'No releases published yet.',
    err:'Cannot reach GitHub right now', errNote:'You can browse the Releases page meanwhile.', gotoReleases:'Go to Releases',
    refresh:'Refresh', detected:'fetched', page:'Release page', latest:'Latest', pre:'Pre-release', published:'Published'
  },
  start:{
    kicker:'Quick start', title:'Four steps', sub:'No PC needed — everything happens on the study machine.',
    steps:[
      ['Install the APK','Download and install Z-BEDOO (allow installs from unknown sources).'],
      ['Turn on wireless debugging','Open Developer options → Wireless debugging and enable it.'],
      ['Pair & connect','Enter the pairing code and pairing port, then the connection port.'],
      ['Use it','App manager, system info, ADB Shell — tap what you need.']
    ]
  },
  spec:{
    kicker:'Build info', title:'Transparent by default',
    items:[['Package','io.github.hemitcanj.zybedoo'],['Min SDK','minSdk 26'],['Target SDK','targetSdk 35'],
      ['CPU ABIs','arm64-v8a · armeabi-v7a · x86_64 · x8'],['Bundled','adb binaries'],['Signature','Debug (preview)']]
  },
  about:{
    kicker:'About', title:'About me', sub:'One person, one study machine, a pile of public repositories.',
    bioTitle:'Who I am',
    bio:[
      'I am HEMITCANJ, an independent developer from my student days. It started simply: my Zuoyebang study machine could not run the little tools I wanted, so I wrote them.',
      'Z-BEDOO, like all my apps: free, open source, reproducible. Build scripts and release notes live in the repo.',
      'No in-app purchases, no ads, no collection of study data. When a feature genuinely needs a higher privilege, I explain why in the README.'
    ],
    principlesTitle:'What I keep promising',
    principles:['No permission a feature does not need; uninstalling leaves nothing behind.','Every version has a reproducible build script and a SHA-256 checksum.','Bug and security reports come first — an answer within 48 hours.'],
    contactTitle:'Contact', contactSub:'Collaboration, bug reports, or just talk about study machines — write away.',
    emailMain:'Primary e-mail', emailBack:'Backup e-mail',
    copy:'Copy', copied:'Copied to clipboard', copyFail:'Copy failed, please select manually',
    replyNote:'Usually answered within 48 hours (coursework comes first).',
    privacyTitle:'On privacy',
    privacy:'No cookies, no analytics. The only external request is the GitHub API lookup for the latest release and its download URL; the result is cached in your browser only.'
  },
  footer:{
    line:'HEMITCANJ · indie developer · open-source apps for AiBangOS / Zuoyebang study machines',
    rights:'Text under CC-BY-4.0 · code under each repository licence · no tracking · no cookies',
    styleRef:'Style inspired by', switchRef:'Day/night switch by',
    cards:[['GitHub repo','HEMITCANJ/ZYBEDOO'],['Releases','all versions'],['Primary e-mail','AiBangOS@protonmail.com'],['Backup e-mail','wh_a_tian@outlook.com']]
  }
};

D['ru']={
  brand:{tag:'Инди-разработчик · Open source'},
  boot:{tip:'Z-BEDOO · для AiBangOS и учебных планшетов Zuoyebang'},
  langTitle:'Язык интерфейса',
  proxy:{title:'Прокси загрузок',none:'Без прокси',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','Блог'],['#project','Проект'],['#features','Функции'],['#download','Скачать'],['#history','История релизов'],['#start','Быстрый старт'],['#about','Обо мне']],
  hero:{
    badge:'Open source · AiBangOS', t1:'Z-BEDOO',
    type:['Графическая ADB-утилита','Без root и Shizuku','Для AiBangOS'],
    lead:'Z-BEDOO — графическая ADB-утилита для AiBangOS / учебных планшетов Zuoyebang. Бинарники adb встроены: сопряжение и подключение беспроводной отладки прямо в приложении, управление пакетами, системная информация, shell — без root и Shizuku.',
    ctaDl:'Скачать APK', ctaRepo:'Репозиторий', ctaStart:'Как пользоваться',
    verChip:'Текущая версия',
    stats:[['0','Root / Shizuku'],['6','функций'],['4','CPU ABI'],['26+','мин. API']]
  },
  marquee:['Беспроводная отладка','Пакеты','Системная информация','ADB Shell','Intent','Без root'],
  project:{
    kicker:'Z-BEDOO', title:'Один планшет — одна линия беспроводной отладки',
    lead:'Коды сопряжения, порты и подключение — весь поток «Параметры разработчика → Беспроводная отладка» на одном экране.',
    bullets:['adb pair / connect / devices / shell внутри приложения','Встроенный adb: arm64-v8a / armeabi-v7a / x86_64 / x8','Debug-сборка, постоянно обновляется'],
    mockSub:'Беспроводная отладка · подключено',
    mockChips:['Сопряжено','Подключено','arm64-v8a','Батарея 86%'],
    mockRows:[['Пакеты','12 приложений'],['Системная информация','Устройство / память / батарея'],['ADB Shell','готов']],
    mockShell:'pm list packages | wc -l'
  },
  features:{
    kicker:'Функции', title:'Шесть возможностей на весь цикл отладки', sub:'От сопряжения до shell — всё, что часто нужно на учебном планшете.',
    items:[
      ['Сопряжение и подключение','adb pair / connect / devices / shell в приложении; коды и порты — в одном месте.'],
      ['Управление пакетами','Поиск, запуск, принудительная остановка и ADB-удаление любого пакета.'],
      ['Системная информация','Устройство / система / железо / память / батарея в реальном времени.'],
      ['Переход к беспроводной отладке','Сразу в системные настройки беспроводной отладки.'],
      ['Пользовательские Intent','Поддержка #Intent;component=…;end для перехода в любые настройки.'],
      ['ADB Shell','Встроенная консоль: команды и вывод без ПК.']
    ]
  },
  download:{
    kicker:'Онлайн-проверка', title:'Последняя версия, прямая ссылка', sub:'Версия, размер и ссылка загружаются из GitHub Releases в реальном времени.',
    checking:'Проверяем последнюю версию…', latest:'Последняя версия', published:'Опубликовано', size:'Размер',
    dl:'Скачать APK', page:'Страница релиза', refresh:'Проверить снова', live:'GitHub Releases · онлайн',
    err:'Не удалось связаться с GitHub', errNote:'Пока можно скачать сборку со страницы Releases.', gotoReleases:'Перейти к Releases',
    detected:'проверено'
  },
  history:{
    kicker:'История релизов', title:'Все релизы, онлайн', sub:'Полный список GitHub Releases в реальном времени — каждая сборка со ссылкой на загрузку.',
    loading:'Загружаем полную историю релизов…', count:'Релизов: {n}', empty:'Релизов пока нет.',
    err:'Не удалось связаться с GitHub', errNote:'Пока можно посмотреть страницу Releases.', gotoReleases:'Перейти к Releases',
    refresh:'Обновить', detected:'получено', page:'Страница релиза', latest:'Последний', pre:'Предрелиз', published:'Опубликовано'
  },
  start:{
    kicker:'Быстрый старт', title:'Четыре шага', sub:'Компьютер не нужен — всё делается на планшете.',
    steps:[
      ['Установите APK','Скачайте и установите Z-BEDOO (разрешите установку из неизвестных источников).'],
      ['Включите беспроводную отладку','Параметры разработчика → Беспроводная отладка.'],
      ['Сопрягите и подключитесь','Введите код и порт сопряжения, затем порт подключения.'],
      ['Пользуйтесь','Пакеты, системная информация, ADB Shell — что нужно, то и откройте.']
    ]
  },
  spec:{
    kicker:'Информация о сборке', title:'Всё прозрачно',
    items:[['Пакет','io.github.hemitcanj.zybedoo'],['Мин. SDK','minSdk 26'],['Целевой SDK','targetSdk 35'],
      ['CPU ABI','arm64-v8a · armeabi-v7a · x86_64 · x8'],['Встроено','бинарники adb'],['Подпись','Debug (предпросмотр)']]
  },
  about:{
    kicker:'Обо мне', title:'Обо мне', sub:'Один человек, один учебный планшет и десятки открытых репозиториев.',
    bioTitle:'Кто я',
    bio:[
      'Я HEMITCANJ, независимый разработчик со студенческих лет. Всё началось просто: на моём планшете Zuoyebang не нашлось удобных мелочей, и я написал их сам.',
      'Z-BEDOO, как и все мои приложения: бесплатно, с открытым кодом, воспроизводимо. Скрипты сборки и заметки к релизам — в репозитории.',
      'Никаких покупок, рекламы и сбора учебных данных. Если функции нужно широкое разрешение, я объясняю зачем в README.'
    ],
    principlesTitle:'Что я держу неизменным',
    principles:['Никаких лишних разрешений; после удаления не остаётся мусора.','У каждой версии — воспроизводимая сборка и контрольная сумма SHA-256.','Баги и отчёты о безопасности — в приоритете, ответ в течение 48 часов.'],
    contactTitle:'Связь', contactSub:'Сотрудничество, баги или просто разговор о планшетах — пишите.',
    emailMain:'Основная почта', emailBack:'Запасная почта',
    copy:'Копировать', copied:'Скопировано в буфер', copyFail:'Не удалось, выделите вручную',
    replyNote:'Обычно отвечаю в течение 48 часов (учёба прежде всего).',
    privacyTitle:'О приватности',
    privacy:'Ни cookies, ни статистики. Единственный внешний запрос — к API GitHub за последним релизом и ссылкой на загрузку; результат кэшируется только в вашем браузере.'
  },
  footer:{
    line:'HEMITCANJ · независимый разработчик · открытые приложения для AiBangOS и учебных планшетов Zuoyebang',
    rights:'Текст под CC-BY-4.0 · код под лицензией репозитория · без отслеживания · без cookies',
    styleRef:'Стиль вдохновлён', switchRef:'Переключатель дня и ночи от',
    cards:[['Репозиторий','HEMITCANJ/ZYBEDOO'],['Релизы','все версии'],['Основная почта','AiBangOS@protonmail.com'],['Запасная почта','wh_a_tian@outlook.com']]
  }
};

D['ja']={
  brand:{tag:'個人開発者 · オープンソース'},
  boot:{tip:'Z-BEDOO · AiBangOS と作业帮学習端末のための'},
  langTitle:'表示言語',
  proxy:{title:'ダウンロードプロキシ',none:'プロキシなし',v4:'gh-proxy · Cloudflare (v4)'},
  nav:[['index.html','ブログ'],['#project','プロジェクト'],['#features','機能'],['#download','ダウンロード'],['#history','リリース履歴'],['#start','クイックスタート'],['#about','概要']],
  hero:{
    badge:'オープンソース · AiBangOS', t1:'Z-BEDOO',
    type:['GUI の ADB デバッグツール','Root 不要 · Shizuku 不要','AiBangOS のために'],
    lead:'Z-BEDOO は AiBangOS / 作业帮学習端末向けの GUI ADB デバッグツールです。adb バイナリを内蔵し、アプリ内でワイヤレスデバッグのペアリングと接続、アプリ管理、システム情報の確認、Shell の実行まで——Root も Shizuku も不要です。',
    ctaDl:'APK をダウンロード', ctaRepo:'GitHub リポジトリ', ctaStart:'使い方',
    verChip:'現在のバージョン',
    stats:[['0','Root / Shizuku'],['6','コア機能'],['4','CPU ABI'],['26+','最低 API']]
  },
  marquee:['ワイヤレスデバッグ','アプリ管理','システム情報','ADB Shell','Intent 跳轉','Root 不要'],
  project:{
    kicker:'Z-BEDOO', title:'学習端末ひとつ、ワイヤレス ADB の一本線',
    lead:'「開発者向けオプション → ワイヤレスデバッグ」のペアリングコード・ポート・接続を、1画面の流れに。',
    bullets:['adb pair / connect / devices / shell をアプリ内で完結','adb 内蔵：arm64-v8a / armeabi-v7a / x86_64 / x8','Debug プレビュー版、継続的に更新中'],
    mockSub:'ワイヤレスデバッグ · 接続済み',
    mockChips:['ペアリング済','接続済','arm64-v8a','バッテリー 86%'],
    mockRows:[['アプリ管理','12 パッケージ'],['システム情報','端末 / 保存 / バッテリー'],['ADB Shell','準備完了']],
    mockShell:'pm list packages | wc -l'
  },
  features:{
    kicker:'機能', title:'6 つの能力でデバッグ一巡', sub:'ペアリングから Shell まで、学習端末で繰り返す作業をまとめて。',
    items:[
      ['ワイヤレスペアリングと接続','adb pair / connect / devices / shell をアプリ内で。コードとポートは一箇所で入力。'],
      ['アプリ管理','検索・起動・強制停止・ADB アンインストールを端末内の全パッケージに。'],
      ['システム情報','端末 / システム / ハードウェア / 保存 / バッテリーをリアルタイムに一覧。'],
      ['ワイヤレスデバッグへジャンプ','システムのワイヤレスデバッグ設定へ直接移動。'],
      ['カスタム Intent 跳轉','#Intent;component=…;end 形式で任意の設定ページへ。'],
      ['ADB Shell','コマンド実行コンソールを内蔵。']
    ]
  },
  download:{
    kicker:'ライブ確認', title:'最新バージョンを直接ダウンロード', sub:'バージョン・サイズ・ダウンロード先は GitHub Releases からリアルタイムに取得します。',
    checking:'最新バージョンを確認中…', latest:'最新バージョン', published:'公開日', size:'サイズ',
    dl:'APK をダウンロード', page:'リリースページ', refresh:'再確認', live:'GitHub Releases · ライブ',
    err:'GitHub に接続できません', errNote:'しばらくしてから Releases ページから取得してください。', gotoReleases:'Releases へ',
    detected:'確認時刻'
  },
  history:{
    kicker:'リリース履歴', title:'すべてのリリースをライブで', sub:'GitHub Releases の完全な一覧をリアルタイムに取得。各アセットのダウンロード先つき。',
    loading:'リリース履歴を取得中…', count:'{n} 件のリリース', empty:'まだリリースがありません。',
    err:'GitHub に接続できません', errNote:'Releases ページから確認できます。', gotoReleases:'Releases へ',
    refresh:'再取得', detected:'取得時刻', page:'リリースページ', latest:'最新', pre:'プレリリース', published:'公開日'
  },
  start:{
    kicker:'クイックスタート', title:'4 ステップ', sub:'PC 不要、すべて学習端末の上で完結します。',
    steps:[
      ['APK をインストール','Z-BEDOO をダウンロードしてインストール（提供元不明のアプリを許可）。'],
      ['ワイヤレスデバッグを有効化','システムの「開発者向けオプション → ワイヤレスデバッグ」をオン。'],
      ['ペアリングして接続','ペアリングコードとポートを入力し、次に接続ポートで接続。'],
      ['使う','アプリ管理、システム情報、ADB Shell。必要なものをタップするだけ。']
    ]
  },
  spec:{
    kicker:'ビルド情報', title:'透明性を保つ',
    items:[['パッケージ','io.github.hemitcanj.zybedoo'],['最低 SDK','minSdk 26'],['ターゲット SDK','targetSdk 35'],
      ['CPU ABI','arm64-v8a · armeabi-v7a · x86_64 · x8'],['内蔵','adb バイナリ'],['署名','Debug（プレビュー）']]
  },
  about:{
    kicker:'概要', title:'私について', sub:'一人、一台の学習端末、そして公開されたリポジトリの数々。',
    bioTitle:'誰かといえば',
    bio:[
      '私は HEMITCANJ、学生から始めた個人開発者です。きっかけは単純で、手持ちの作业帮学習端末に使いやすい小物が見つからず、自分で書き始めたこと。',
      'Z-BEDOO は他のアプリと同様に：無料・オープンソース・ビルド再現可能。スクリプトとリリースノートはリポジトリにあります。',
      'アプリ内課金も広告も、学習データの収集もしません。高い権限が必要な機能は README に理由を書きます。'
    ],
    principlesTitle:'続けていく約束',
    principles:['機能と無関係な権限は要求せず、削除後に残骸も残しません。','各バージョンに再現可能なビルドと SHA-256 チェックサムを。','不具合とセキュリティ報告を最優先に、48時間以内に返信します。'],
    contactTitle:'連絡先', contactSub:'協業もバグ報告も、学習端末の雑談でも、気軽にメールを。',
    emailMain:'メイン メール', emailBack:'サブ メール',
    copy:'コピー', copied:'クリップボードにコピーしました', copyFail:'コピー失敗。手動で選択してください',
    replyNote:'たいてい48時間以内に返信します（学業優先、ご容赦を）。',
    privacyTitle:'プライバシーについて',
    privacy:'Cookie なし、統計なし。外部への通信は GitHub API による最新リリースとダウンロード先の取得のみで、結果はあなたのブラウザ内にだけキャッシュされます。'
  },
  footer:{
    line:'HEMITCANJ · 個人開発者 · AiBangOS / 作业帮学習端末向けオープンソースアプリ',
    rights:'本文は CC-BY-4.0 · コードは各リポジトリのライセンス · 追跡なし · Cookie なし',
    styleRef:'スタイル参考', switchRef:'昼夜切替スイッチ出典',
    cards:[['GitHub リポジトリ','HEMITCANJ/ZYBEDOO'],['リリース','すべてのバージョン'],['メイン メール','AiBangOS@protonmail.com'],['サブ メール','wh_a_tian@outlook.com']]
  }
};

/* ---------- state ---------- */
var state={
  lang: localStorage.getItem('hcj.lang') || 'zh-CN',
  navActive: ''
};
if(!D[state.lang]) state.lang='zh-CN';

function T(path){
  var node=D[state.lang];
  var seg=path.split('.');
  for(var i=0;i<seg.length && node;i++) node=node[seg[i]];
  if(node===undefined && state.lang!=='zh-CN'){
    node=D['zh-CN'];
    for(var j=0;j<seg.length && node;j++) node=node[seg[j]];
  }
  return node;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ============================================================
   ENGINE 1 · slow pastel colour field
   hue drifts on three long, mutually-prime periods so the
   palette never repeats noticeably and never snaps.
   ============================================================ */
var root=document.documentElement, lastHue=-99, lastColourT=-1e9, isNight=false;
function colourTick(t){
  if(t-lastColourT<0.12) return;               // ~8Hz: drift periods are 19-40s, per-frame writes would restyle the whole document
  lastColourT=t;
  var h1=228+10*Math.sin(t/19.0);
  var h2=198+14*Math.sin(t/27.0+1.4);
  var h3=332+18*Math.sin(t/33.0+2.7);
  var sa=88+5*Math.sin(t/41.0);
  var st=(h1+h2+h3)*0.0033;
  if(Math.abs(st-lastHue)<0.0004) return;      // skip redundant style writes
  lastHue=st;
  var s=root.style;
  s.setProperty('--h1',h1.toFixed(2));
  s.setProperty('--h2',h2.toFixed(2));
  s.setProperty('--h3',h3.toFixed(2));
  s.setProperty('--sat',sa.toFixed(2));
  var lo=isNight?5:0;
  s.setProperty('--a1','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% '+(62+lo)+'%)');
  s.setProperty('--a1b','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% '+(52+lo)+'%)');
  s.setProperty('--a2','hsl('+h2.toFixed(2)+' '+sa.toFixed(2)+'% '+(46+lo)+'%)');
  s.setProperty('--a3','hsl('+h3.toFixed(2)+' 84% '+(62+lo)+'%)');
  s.setProperty('--a1w','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% '+(62+lo)+'% / .14)');
  s.setProperty('--a2w','hsl('+h2.toFixed(2)+' '+sa.toFixed(2)+'% '+(46+lo)+'% / .12)');
  s.setProperty('--a3w','hsl('+h3.toFixed(2)+' 84% '+(62+lo)+'% / .11)');
}

/* ============================================================
   ENGINE 2 · octagon ⇄ digon morph marker
   8 vertices; the horizontal radius collapses to a sliver, so the
   regular octagon folds into a two-sided shape and unfolds again.
   ============================================================ */
/* ---------- visibility culling: off-screen engines cost nothing ---------- */
var visIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
  var i,e;
  for(i=0;i<es.length;i++){ e=es[i].target._eng; if(e) e.vis=es[i].isIntersecting; }
},{rootMargin:'140px'}):null;

var octas=[];
function Octa(el,opt){
  opt=opt||{};
  this.el=el;
  this.speed=RM?0:(opt.speed||1.25);
  this.spin=RM?0:(opt.spin!==undefined?opt.spin:0.42);
  this.phase=opt.phase||Math.random()*6.283;
  this.r=50;
  el.classList.add('oc-host');
  var _px=parseInt(el.getAttribute('data-octa')||opt.size||0,10);
  if(_px&&!el.offsetWidth){ el.style.width=_px+'px'; el.style.height=_px+'px'; }
  el.innerHTML='<svg class="oc" viewBox="-70 -70 140 140" aria-hidden="true">'+
    '<polygon class="oc-poly" points=""/><polygon class="oc-in" points=""/>'+
    '<circle class="oc-core" cx="0" cy="0" r="4"/></svg>';
  this.poly=$('.oc-poly',el); this.inner=$('.oc-in',el); this.core=$('.oc-core',el);
  this.vis=true; el._eng=this;
  if(visIO) try{visIO.observe(el);}catch(e){}
  octas.push(this); this.update(0);
}
Octa.prototype.points=function(s,rot,R){
  var rx=R*(0.09+0.91*s), out=[], i, a;
  for(i=0;i<8;i++){
    a=-Math.PI/2+i*Math.PI/4+rot;
    out.push((rx*Math.cos(a)).toFixed(2)+','+(R*Math.sin(a)).toFixed(2));
  }
  return out.join(' ');
};
Octa.prototype.update=function(t){
  var tt=t*this.speed+this.phase;
  var s=0.5-0.5*Math.cos(tt);                 // 0 → folded (digon), 1 → octagon
  var rot=t*this.spin+this.phase;
  this.poly.setAttribute('points',this.points(s,rot,this.r));
  this.inner.setAttribute('points',this.points(0.5-0.5*Math.cos(tt+0.9),-rot*1.35,this.r*0.5));
  this.core.setAttribute('r',(2.2+2.6*s).toFixed(2));
  this.el.style.opacity=(0.72+0.28*s).toFixed(3);
};

/* ============================================================
   ENGINE 3 · curved, morphing progress / loader bar
   one sine path whose amplitude + frequency breathe over time;
   determinate bars fill along the curve, indeterminate ones slide a
   window along it.
   ============================================================ */
var bars=[];
function MBar(host,opt){
  opt=opt||{};
  this.host=host;
  this.h=opt.h||40;
  this.bs=opt.stroke||4;
  this.indet=!!opt.indet;
  this.num=!!opt.num;
  this.value=opt.value||0;
  this.anim=null;
  this.seed=Math.random()*10;
  this.flow=opt.flow||1;
  this.dot=!opt.noDot&&!this.indet;
  this.padR=this.num?48:(this.bs*1.4);
  host.classList.add('mbar');
  if(this.num) host.classList.add('withnum');
  host.style.setProperty('--bh',this.h+'px');
  host.style.setProperty('--bs',this.bs);
  host.innerHTML='<svg preserveAspectRatio="none" viewBox="0 0 100 '+this.h+'" aria-hidden="true">'+
    '<path class="mb-track" d=""/><path class="mb-fill" d=""/>'+
    (this.dot?'<circle class="mb-dot" r="'+(this.bs*0.8)+'" cx="0" cy="0"/>':'')+
    '</svg>'+(this.num?'<span class="mb-num">0%</span>':'');
  this.svg=$('svg',host); this.track=$('.mb-track',host); this.fill=$('.mb-fill',host);
  this.head=$('.mb-dot',host); this.numEl=$('.mb-num',host);
  this.w=Math.max(60,host.clientWidth||300);
  this.sync();
  bars.push(this);
  var self=this;
  if(window.ResizeObserver){
    this.ro=new ResizeObserver(function(){ self.w=Math.max(60,self.host.clientWidth||60); self.sync(); });
    try{this.ro.observe(host);}catch(e){}
  }
  this.vis=true; host._eng=this;
  if(visIO) try{visIO.observe(host);}catch(e){}
}
MBar.prototype.sync=function(){
  this.svg.setAttribute('viewBox','0 0 '+this.w+' '+this.h);
};
MBar.prototype.to=function(v,dur){
  if(this.indet) return;
  this.anim={a:this.value,b:clamp(v,0,1),t0:performance.now(),d:dur||900};
};
MBar.prototype.setNow=function(v){ if(!this.indet){ this.value=clamp(v,0,1); this.anim=null; } };
MBar.prototype.path=function(t){
  var w=this.w,h=this.h,mid=h/2,pad=this.bs*1.4,inner=Math.max(12,w-pad-this.padR);
  var ampR=Math.max(1,(h/2)-this.bs/2-1);
  var breathe=0.5-0.5*Math.cos(t*0.62+this.seed);
  var amp=(this.indet?ampR*0.78:ampR*0.62)*(0.16+0.84*breathe);
  var freq=1.05+1.05*(0.5-0.5*Math.cos(t*0.37+this.seed*1.7));
  var ph=t*this.flow*1.5+this.seed;
  var n=Math.max(20,Math.min(56,Math.round(inner/10)));
  var d='',len=0,px=0,py=mid,xx,yy,i;
  for(i=0;i<=n;i++){
    xx=pad+inner*i/n;
    yy=mid+amp*Math.sin(freq*Math.PI*2*(i/n)+ph);
    d+=(i?'L':'M')+xx.toFixed(1)+' '+yy.toFixed(1);
    if(i){ var dx=xx-px, dy=yy-py; len+=Math.sqrt(dx*dx+dy*dy); }
    px=xx; py=yy;
  }
  return {d:d,len:len,amp:amp,freq:freq,ph:ph,mid:mid,pad:pad,inner:inner};
};
MBar.prototype.update=function(t){
  if(!this.host.isConnected){ return; }
  if(this.anim){
    var p=clamp((performance.now()-this.anim.t0)/this.anim.d,0,1);
    this.value=lerp(this.anim.a,this.anim.b,1-Math.pow(1-p,3));
    if(p>=1) this.anim=null;
  }
  var g=this.path(t);
  this.track.setAttribute('d',g.d);
  this.fill.setAttribute('d',g.d);
  if(this.indet){
    var seg=g.len*(0.20+0.10*Math.sin(t*0.8+this.seed));
    var p2=((t*0.30*this.flow+this.seed)%1.35)-0.175;
    this.fill.style.strokeDasharray=seg.toFixed(1)+' '+g.len.toFixed(1);
    this.fill.style.strokeDashoffset=(-p2*(g.len+seg)).toFixed(1);
  }else{
    var dash=g.len*this.value;
    this.fill.style.strokeDasharray=dash.toFixed(1)+' '+g.len.toFixed(1);
    this.fill.style.strokeDashoffset='0';
    if(this.head){
      var hx=g.pad+g.inner*this.value;
      var hy=g.mid+g.amp*Math.sin(g.freq*Math.PI*2*this.value+g.ph);
      this.head.setAttribute('cx',hx.toFixed(1));
      this.head.setAttribute('cy',hy.toFixed(1));
      this.head.style.opacity=(0.35+0.65*this.value).toFixed(2);
    }
    if(this.numEl){
      var v=Math.round(this.value*100);
      if(v!==this._shown){ this.numEl.textContent=v+'%'; this._shown=v; }
    }
  }
};

/* ---------- shared rAF loop ---------- */
var t0=performance.now();
function prune(){
  var i;
  for(i=octas.length-1;i>=0;i--) if(!octas[i].el.isConnected) octas.splice(i,1);
  for(i=bars.length-1;i>=0;i--){ if(!bars[i].host.isConnected){ if(bars[i].ro) bars[i].ro.disconnect(); bars.splice(i,1); } }
}
var pruneTick=0;
function frame(now){
  var t=(now-t0)/1000;
  colourTick(t);
  var i;
  for(i=0;i<octas.length;i++) if(octas[i].vis) octas[i].update(t);
  for(i=0;i<bars.length;i++) if(bars[i].vis) bars[i].update(t);
  if(++pruneTick%90===0) prune();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ============================================================
   day / night theme (switch: Uiverse.io · uiverse-astronaut)
   ============================================================ */
function applyTheme(t){
  isNight=(t==='night');
  document.documentElement.setAttribute('data-theme',isNight?'night':'day');
  var m=document.querySelector('meta[name="theme-color"]');
  if(m) m.setAttribute('content',isNight?'#0e0824':'#f7f5ff');
  var cb=$('#themeToggle'); if(cb) cb.checked=isNight;
  lastHue=-99;
}
function initTheme(){
  var t=null;
  try{ t=localStorage.getItem('hcj.theme'); }catch(e){}
  if(t!=='night'&&t!=='day') t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'night':'day';
  applyTheme(t);
}
function toggleTheme(){
  var t=isNight?'day':'night';
  applyTheme(t);
  try{ localStorage.setItem('hcj.theme',t); }catch(e){}
}

/* ============================================================
   UI helpers
   ============================================================ */
var toastTimer=null;
function toast(text){
  var el=$('#toast'); $('#toastText').textContent=text;
  el.classList.add('on'); clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ el.classList.remove('on'); },2200);
}
function mountOctas(scope){
  $$('[data-octa]',scope||document).forEach(function(el,idx){
    if(el._oc) return;
    el._oc=new Octa(el,{speed:1.1+((idx%3)*0.18),spin:0.32+((idx%4)*0.1),phase:idx*0.7});
  });
}
/* every button press: label fades out, curved loader fades in (渐入渐切) */
function loadButton(btn,ms){
  if(!btn||btn.classList.contains('loading')) return Promise.resolve();
  var w=$('.wave',btn);
  if(!w){ w=document.createElement('span'); w.className='wave'; btn.appendChild(w); }
  if(!btn._waveBar||!btn._waveBar.host.isConnected) btn._waveBar=new MBar(w,{h:20,stroke:3,indet:true,flow:1.7});
  btn.classList.add('loading');
  btn.setAttribute('aria-busy','true');
  return sleep(ms||620).then(function(){
    btn.classList.remove('loading'); btn.removeAttribute('aria-busy');
    return btn;
  });
}

/* ============================================================
   VIEWS · single page sections
   ============================================================ */
function kicker(text){
  return '<span class="kicker io" style="--i:0"><span class="dot"></span><span>'+esc(text)+'</span></span>';
}
function secHead(k,title,sub){
  return '<div class="sec-h">'+kicker(k)+'<h2>'+title+'</h2>'+(sub?'<p class="sub">'+esc(sub)+'</p>':'')+'</div>';
}
function statRow(){
  var st=T('hero.stats');
  return '<div class="stats">'+st.map(function(s,i){
    return '<div class="card stat io" style="--i:'+i+'"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>';
  }).join('')+'</div>';
}

function heroHTML(){
  var h=T('hero');
  return ''+
  '<section class="hero sec" id="home" style="margin:0">'+
    kicker(h.badge)+
    '<h1 class="io" style="--i:1"><span class="l grad">'+esc(h.t1)+'</span></h1>'+
    '<svg class="squiggle" viewBox="0 0 560 34" aria-hidden="true"><path d="M8 22 C 90 6, 180 32, 272 18 S 452 8, 552 21"/></svg>'+
    '<div class="typeline io" style="--i:2"><span id="typeText"></span><span class="cursor"></span></div>'+
    '<p class="p lead io" style="--i:3">'+esc(h.lead)+'</p>'+
    '<div class="hero-cta io" style="--i:4">'+
      '<a class="btn primary" id="heroDl" href="#download"><span class="lbl">'+IC.download+esc(h.ctaDl)+'</span></a>'+
      '<a class="btn ghost" href="'+REPO+'" target="_blank" rel="noopener"><span class="lbl">'+IC.github+esc(h.ctaRepo)+'</span></a>'+
      '<a class="btn rose" href="#start"><span class="lbl">'+esc(h.ctaStart)+'</span></a>'+
    '</div>'+
    '<div class="hero-ver io" style="--i:5"><span class="chip" id="heroVer">'+esc(h.verChip)+' · '+esc(T('download.checking'))+'</span></div>'+
    statRow()+
  '</section>';
}

function marqueeHTML(){
  var words=T('marquee')||[];
  var unit='<span class="mq-item">'+words.map(function(w,i){
    return '<span class="w'+(i%2?' alt':'')+'">'+esc(w)+'</span><span class="oc" data-octa="26"></span>';
  }).join('')+'</span>';
  return '<section class="marquee" aria-hidden="true"><div class="mq-track">'+unit+unit+'</div></section>';
}

function projectHTML(){
  var p=T('project');
  var mockRows=p.mockRows.map(function(r){
    return '<div class="m-row"><span class="oc" data-octa="15"></span><span>'+esc(r[0])+'</span><span class="pc">'+esc(r[1])+'</span></div>';
  }).join('');
  return ''+
  '<section class="sec" id="project"><div class="wrap"><div class="project">'+
    '<div class="mock io" style="--i:0">'+
      '<div class="m-top"><span class="oc" data-octa="22"></span><b>'+esc(p.kicker)+'</b><span>adb · v0.0.1beta</span></div>'+
      '<div class="m-chips">'+p.mockChips.map(function(c,i){return '<i'+(i<2?' class="ok"':'')+'>'+esc(c)+'</i>';}).join('')+'</div>'+
      mockRows+
      '<div class="m-shell"><em>shell@zybedoo:/ $ </em>'+esc(p.mockShell)+'</div>'+
    '</div>'+
    '<div class="txt">'+
      kicker(p.kicker)+
      '<h2 class="io" style="--i:1;font-size:clamp(26px,3.6vw,40px);margin:14px 0 12px">'+esc(p.title)+'</h2>'+
      '<p class="p io" style="--i:2">'+esc(p.lead)+'</p>'+
      '<ul class="bullets io" style="--i:3">'+p.bullets.map(function(b){
        return '<li><span class="oc" data-octa="18"></span><span>'+esc(b)+'</span></li>';
      }).join('')+'</ul>'+
    '</div>'+
  '</div></div></section>';
}

function featuresHTML(){
  var f=T('features');
  var icons=['wifi','apps','cpu','jump','route','term'];
  return ''+
  '<section class="sec" id="features"><div class="wrap">'+
    secHead(f.kicker,esc(f.title),f.sub)+
    '<div class="fgrid">'+f.items.map(function(it,i){
      return '<div class="card feat io" style="--i:'+(i%3)+'">'+
        '<span class="ic">'+IC[icons[i]]+'</span>'+
        '<b>'+esc(it[0])+'</b><p>'+esc(it[1])+'</p></div>';
    }).join('')+'</div>'+
  '</div></section>';
}

function downloadHTML(){
  var d=T('download');
  return ''+
  '<section class="sec" id="download"><div class="wrap">'+
    secHead(d.kicker,esc(d.title),d.sub)+
    '<div class="card dlcard io" style="--i:0" id="relBox"></div>'+
  '</div></section>';
}

function startHTML(){
  var s=T('start');
  return ''+
  '<section class="sec" id="start"><div class="wrap">'+
    secHead(s.kicker,esc(s.title),s.sub)+
    '<div class="steps">'+s.steps.map(function(st,i){
      return '<div class="card step io" style="--i:'+i+'"><span class="no">'+(i+1)+'</span>'+
        '<b>'+esc(st[0])+'</b><p>'+esc(st[1])+'</p></div>';
    }).join('')+'</div>'+
  '</div></section>';
}

function specHTML(){
  var s=T('spec');
  return ''+
  '<section class="sec" id="spec"><div class="wrap">'+
    secHead(s.kicker,esc(s.title),'')+
    '<div class="kv">'+s.items.map(function(kv,i){
      return '<div class="io" style="--i:'+(i%3)+'"><span class="k">'+esc(kv[0])+'</span><span class="v">'+esc(kv[1])+'</span></div>';
    }).join('')+'</div>'+
  '</div></section>';
}

function aboutHTML(){
  var a=T('about');
  return ''+
  '<section class="sec" id="about"><div class="wrap">'+
    secHead(a.kicker,esc(a.title),a.sub)+
    '<div class="about">'+
      '<div>'+
        '<div class="card io" style="--i:0">'+
          '<div class="who"><img class="avatar" src="'+AVATAR+'" alt="HEMITCANJ" width="64" height="64">'+
          '<h3 style="font-size:17px">'+esc(a.bioTitle)+'</h3></div>'+
          '<div class="bio">'+a.bio.map(function(t){return '<p class="p">'+esc(t)+'</p>';}).join('')+'</div>'+
        '</div>'+
        '<div class="card io" style="--i:1;margin-top:18px">'+
          '<h3 style="font-size:17px;margin-bottom:14px">'+esc(a.principlesTitle)+'</h3>'+
          '<ul class="bullets">'+a.principles.map(function(t){
            return '<li><span class="oc" data-octa="18"></span><span>'+esc(t)+'</span></li>';
          }).join('')+'</ul>'+
        '</div>'+
      '</div>'+
      '<div class="card io" style="--i:1;padding:22px;position:sticky;top:104px">'+
        '<h3 style="font-size:17px">'+esc(a.contactTitle)+'</h3>'+
        '<p class="p" style="font-size:13.4px;margin:6px 0 16px">'+esc(a.contactSub)+'</p>'+
        '<div style="display:grid;gap:10px">'+
          EMAILS.map(function(m,i){
            return '<div class="mailrow">'+
              '<span><span class="lb">'+esc(i===0?a.emailMain:a.emailBack)+'</span>'+
              '<a class="ml" href="mailto:'+m.v+'">'+esc(m.v)+'</a></span>'+
              '<button type="button" class="btn small ghost" data-copy="'+m.v+'" data-load>'+
              '<span class="lbl">'+esc(a.copy)+'</span><span class="wave"></span></button>'+
            '</div>';
          }).join('')+
        '</div>'+
        '<p class="note" style="margin-top:14px">'+esc(a.replyNote)+'</p>'+
        '<h4 style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);margin:18px 0 8px">'+esc(a.privacyTitle)+'</h4>'+
        '<p class="note">'+esc(a.privacy)+'</p>'+
      '</div>'+
    '</div>'+
  '</div></section>';
}

/* ============================================================
   LIVE RELEASE · GitHub Releases 实时检测
   ============================================================ */
var REL={st:'loading', data:null, at:0};
function fmtSize(bytes){
  if(!bytes&&bytes!==0) return '';
  return bytes>=1048576 ? (bytes/1048576).toFixed(1)+' MB' : Math.max(1,Math.round(bytes/1024))+' KB';
}
function fmtTime(ts){
  try{
    var d=new Date(ts);
    var hh=('0'+d.getHours()).slice(-2), mm=('0'+d.getMinutes()).slice(-2);
    return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+' '+hh+':'+mm;
  }catch(e){ return ''; }
}
function applyRelease(cache){
  REL.st='ok'; REL.data=cache.data; REL.at=cache.at;
  renderRelease();
}
function fetchRelease(force){
  var cache=null;
  try{ cache=JSON.parse(localStorage.getItem('hcj.release')||'null'); }catch(e){}
  if(!force&&cache&&cache.data&&Date.now()-cache.at<10*60*1000){ applyRelease(cache); return; }
  REL.st='loading'; renderRelease();
  fetch(API,{headers:{'Accept':'application/vnd.github+json'}})
  .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
  .then(function(list){
    var rel=(list||[]).filter(function(x){return !x.draft;})[0];
    if(!rel) throw new Error('empty');
    var assets=rel.assets||[];
    var asset=assets.filter(function(a){return /\.apk$/i.test(a.name);})[0]||assets[0]||null;
    var data={
      tag:rel.tag_name||'', name:rel.name||rel.tag_name||'',
      at:rel.published_at||'', page:rel.html_url||RELEASES,
      asset:asset?{name:asset.name,size:asset.size,url:asset.browser_download_url}:null
    };
    var packed={at:Date.now(), data:data};
    try{ localStorage.setItem('hcj.release',JSON.stringify(packed)); }catch(e){}
    applyRelease(packed);
  })
  .catch(function(){
    REL.st='error'; renderRelease();
  });
}
function renderRelease(){
  var box=$('#relBox'); if(!box) return;
  var d=T('download');
  var heroVer=$('#heroVer'), heroDl=$('#heroDl');
  if(REL.st==='loading'){
    box.innerHTML=
      '<div class="dl-body">'+
        '<div class="dl-skel"><div class="ln"></div><div class="ln"></div><div class="ln"></div>'+
          '<p class="note" style="margin-top:6px">'+esc(d.checking)+'</p></div>'+
        '<div class="dl-acts"><button class="btn ghost" type="button" disabled><span class="lbl">'+esc(d.dl)+'</span></button></div>'+
      '</div>'+
      '<div class="dl-note"><span class="pulse"></span>'+esc(d.live)+'</div>';
    if(heroVer) heroVer.textContent=T('hero.verChip')+' · '+d.checking;
  }else if(REL.st==='error'){
    box.innerHTML=
      '<div class="dl-body">'+
        '<div>'+
          '<div class="dl-ver"><span class="tag">'+esc(d.err)+'</span></div>'+
          '<p class="p" style="margin-top:10px">'+esc(d.errNote)+'</p>'+
        '</div>'+
        '<div class="dl-acts">'+
          '<a class="btn primary" href="'+RELEASES+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+esc(d.gotoReleases)+'</span></a>'+
          '<button class="btn small ghost" type="button" data-refresh><span class="lbl">'+IC.refresh+esc(d.refresh)+'</span></button>'+
        '</div>'+
      '</div>'+
      '<div class="dl-note"><span class="pulse" style="background:var(--a3);box-shadow:0 0 10px var(--a3)"></span>'+esc(d.live)+'</div>';
    if(heroVer) heroVer.textContent=T('hero.verChip')+' · '+d.err;
    if(heroDl) heroDl.setAttribute('href',RELEASES);
  }else{
    var r=REL.data, a=r.asset;
    box.innerHTML=
      '<div class="dl-body">'+
        '<div>'+
          '<div class="dl-ver"><span class="tag grad">'+esc(r.tag)+'</span>'+
            (r.name&&r.name!==r.tag?'<span class="chip">'+esc(r.name)+'</span>':'')+'</div>'+
          '<div class="dl-meta">'+
            '<div class="row">'+IC.cal+esc(d.published)+' '+esc((r.at||'').slice(0,10))+'</div>'+
            (a?'<div class="row">'+IC.box+esc(a.name)+(a.size?' · '+esc(fmtSize(a.size)):'')+'</div>':'')+
          '</div>'+
        '</div>'+
        '<div class="dl-acts">'+
          '<a class="btn primary" href="'+esc(a?proxied(a.url):r.page)+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+esc(d.dl)+'</span></a>'+
          '<a class="btn ghost" href="'+esc(r.page)+'" target="_blank" rel="noopener"><span class="lbl">'+IC.tag+esc(d.page)+'</span></a>'+
          '<button class="btn small ghost" type="button" data-refresh><span class="lbl">'+IC.refresh+esc(d.refresh)+'</span></button>'+
        '</div>'+
      '</div>'+
      '<div class="dl-note"><span class="pulse"></span>'+esc(d.live)+'<span class="sp"></span>'+esc(d.detected)+' '+esc(fmtTime(REL.at))+'</div>';
    if(heroVer) heroVer.textContent=T('hero.verChip')+' · '+r.tag;
    if(heroDl) heroDl.setAttribute('href',a?proxied(a.url):r.page);
  }
}

/* ============================================================
   RELEASE HISTORY · 全部 releases 历史实时拉取
   ============================================================ */
var HAPI='https://api.github.com/repos/HEMITCANJ/ZYBEDOO/releases?per_page=30&page=';
var HIST={st:'loading', list:null, at:0};
function historyHTML(){
  var h=T('history');
  return ''+
  '<section class="sec" id="history"><div class="wrap">'+
    secHead(h.kicker,esc(h.title),h.sub)+
    '<div class="card histcard" id="histBox"></div>'+
  '</div></section>';
}
function applyHistory(cache){ HIST.st='ok'; HIST.list=cache.list; HIST.at=cache.at; renderHistory(); }
function fetchHistory(force){
  var cache=null;
  try{ cache=JSON.parse(localStorage.getItem('hcj.history')||'null'); }catch(e){}
  if(!force&&cache&&cache.list&&Date.now()-cache.at<10*60*1000){ applyHistory(cache); return; }
  HIST.st='loading'; renderHistory();
  var all=[], page=1;
  function next(){
    return fetch(HAPI+page,{headers:{'Accept':'application/vnd.github+json'}})
    .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(function(list){
      all=all.concat(list||[]);
      if((list||[]).length>=30&&page<10){ page++; return next(); }
      return all;
    });
  }
  next().then(function(all){
    var list=all.filter(function(x){return !x.draft;}).map(function(rel){
      return {
        tag:rel.tag_name||'', name:rel.name||rel.tag_name||'',
        at:rel.published_at||'', page:rel.html_url||RELEASES, pre:!!rel.prerelease,
        assets:(rel.assets||[]).map(function(a){return {name:a.name,size:a.size,url:a.browser_download_url};})
      };
    });
    var packed={at:Date.now(), list:list};
    try{ localStorage.setItem('hcj.history',JSON.stringify(packed)); }catch(e){}
    applyHistory(packed);
  }).catch(function(){ HIST.st='error'; renderHistory(); });
}
function histRow(r,i,ver){
  var tagHtml=ver
    ? '<a class="tag grad" href="version.html?version='+ver+'">'+esc(r.tag)+'</a>'
    : '<span class="tag grad">'+esc(r.tag)+'</span>';
  return '<div class="hrow" style="--i:'+i+'">'+
    '<div class="h-main">'+
      '<div class="h-ver">'+tagHtml+
        (i===0?'<span class="chip">'+esc(T('history.latest'))+'</span>':'')+
        (r.pre?'<span class="chip">'+esc(T('history.pre'))+'</span>':'')+
        (r.name&&r.name!==r.tag?'<span class="chip">'+esc(r.name)+'</span>':'')+'</div>'+
      '<div class="h-meta">'+IC.cal+esc(T('history.published'))+' '+esc((r.at||'').slice(0,10))+'</div>'+
    '</div>'+
    '<div class="h-assets">'+
      r.assets.map(function(a){
        return '<a class="achip" href="'+esc(proxied(a.url))+'" target="_blank" rel="noopener">'+IC.download+
          '<span>'+esc(a.name)+'</span>'+(a.size?'<em>'+esc(fmtSize(a.size))+'</em>':'')+'</a>';
      }).join('')+
      '<a class="achip page" href="'+esc(r.page)+'" target="_blank" rel="noopener">'+IC.tag+'<span>'+esc(T('history.page'))+'</span></a>'+
    '</div>'+
  '</div>';
}
function renderHistory(){
  var box=$('#histBox'); if(!box) return;
  var h=T('history');
  if(HIST.st==='loading'){
    box.innerHTML='<div class="h-skel">'+
      '<div class="hrow sk"><div class="ln"></div><div class="ln2"></div></div>'+
      '<div class="hrow sk"><div class="ln"></div><div class="ln2"></div></div>'+
      '<div class="hrow sk"><div class="ln"></div><div class="ln2"></div></div>'+
      '<p class="note" style="padding:12px 4px 4px">'+esc(h.loading)+'</p></div>';
  }else if(HIST.st==='error'){
    box.innerHTML='<div class="h-empty">'+
      '<p class="p">'+esc(h.err)+'</p><p class="note">'+esc(h.errNote)+'</p>'+
      '<div class="h-acts">'+
        '<a class="btn primary" href="'+RELEASES+'" target="_blank" rel="noopener"><span class="lbl">'+IC.download+esc(h.gotoReleases)+'</span></a>'+
        '<button class="btn small ghost" type="button" data-hrefresh><span class="lbl">'+IC.refresh+esc(h.refresh)+'</span></button>'+
      '</div></div>';
  }else{
    var list=HIST.list||[];
    if(!list.length){
      box.innerHTML='<div class="h-empty"><p class="p">'+esc(h.empty)+'</p></div>';
    }else{
      // ordinal by publish order: oldest published = 1
      var ord={};
      list.slice().sort(function(a,b){return new Date(a.at)-new Date(b.at);})
        .forEach(function(r,idx){ ord[r.tag]=idx+1; });
      box.innerHTML='<div class="h-count">'+
        '<b>'+esc(h.count.replace('{n}',list.length))+'</b><span class="sp"></span>'+
        '<span class="note">'+esc(h.detected)+' '+esc(fmtTime(HIST.at))+'</span>'+
        '<button class="btn small ghost" type="button" data-hrefresh><span class="lbl">'+IC.refresh+esc(h.refresh)+'</span></button>'+
        '</div>'+list.map(function(r,i){return histRow(r,i,ord[r.tag]);}).join('');
    }
  }
}

/* ============================================================
   typing tagline
   ============================================================ */
var typeTimer=null;
function startTyping(){
  var el=$('#typeText'); if(!el) return;
  clearTimeout(typeTimer);
  var phrases=T('hero.type')||[];
  if(!phrases.length) return;
  if(RM){ el.textContent=phrases[0]; return; }
  var pi=0, ci=0, del=false;
  (function tick(){
    var s=phrases[pi];
    if(!del){
      ci++; el.textContent=s.slice(0,ci);
      if(ci>=s.length){ del=true; typeTimer=setTimeout(tick,2100); return; }
      typeTimer=setTimeout(tick,72);
    }else{
      ci--; el.textContent=s.slice(0,ci);
      if(ci<=0){ del=false; pi=(pi+1)%phrases.length; typeTimer=setTimeout(tick,320); return; }
      typeTimer=setTimeout(tick,32);
    }
  })();
}

/* ============================================================
   REVEAL + nav active
   ============================================================ */
var io=null, navIo=null;
function reveal(){
  $$('.io').forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.top<window.innerHeight*0.92) el.classList.add('in');
  });
}
function observeReveal(){
  if(io) io.disconnect();
  if(!('IntersectionObserver' in window)){ reveal(); return; }
  io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{rootMargin:'0px 0px -8% 0px',threshold:0.06});
  $$('.io:not(.in)').forEach(function(el){ io.observe(el); });
  requestAnimationFrame(reveal);

  if(navIo) navIo.disconnect();
  navIo=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting) setActiveNav('#'+e.target.id);
    });
  },{rootMargin:'-45% 0px -50% 0px',threshold:0});
  $$('.sec[id]').forEach(function(sec){ navIo.observe(sec); });
}
function setActiveNav(hash){
  if(state.navActive===hash) return;
  state.navActive=hash;
  $$('.nlink').forEach(function(a){ a.classList.toggle('on',a.getAttribute('href')===hash); });
}

/* ============================================================
   CHROME · nav / footer / language
   ============================================================ */
function paintChrome(){
  $('#brandTag').textContent=T('brand.tag');
  var _bt=$('#bootTip'); if(_bt) _bt.textContent=T('boot.tip');
  $('#langTitle').textContent=T('langTitle');
  $('#footLine').textContent=T('footer.line');
  $('#footRights').textContent=T('footer.rights');
  $('#styleRef').textContent=T('footer.styleRef');
  $('#switchRef').textContent=T('footer.switchRef');
  $('#navLinks').innerHTML=T('nav').map(function(m){
    return '<a class="nlink" href="'+m[0]+'">'+esc(m[1])+'</a>';
  }).join('');
  $('#footCards').innerHTML=T('footer.cards').map(function(c,i){
    var l=FOOTLINKS[i];
    return '<a class="lcard io" style="--i:'+i+'" href="'+l.href+'"'+(l.href.indexOf('http')===0?' target="_blank" rel="noopener"':'')+'>'+
      '<span class="ic">'+IC[l.ic]+'</span>'+
      '<b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span>'+
      '<span class="arw">'+IC.arw+'</span></a>';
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
        renderRelease(); renderHistory();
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

function render(){
  var viewEl=$('#view');
  viewEl.innerHTML=heroHTML()+marqueeHTML()+projectHTML()+featuresHTML()+
    downloadHTML()+historyHTML()+startHTML()+specHTML()+aboutHTML();
  paintChrome();
  mountOctas();
  startTyping();
  renderRelease();
  renderHistory();
  observeReveal();
}

function setLang(code){
  if(!D[code]) return;
  state.lang=code;
  document.documentElement.lang=code;
  localStorage.setItem('hcj.lang',code);
  var viewEl=$('#view');
  viewEl.classList.add('leaving');
  return sleep(230).then(function(){
    render();
    viewEl.classList.remove('leaving');
    if(!RM){ viewEl.classList.remove('entering'); void viewEl.offsetWidth; viewEl.classList.add('entering'); }
    window.scrollTo({top:0,behavior:'auto'});
  });
}

/* ============================================================
   BOOT
   ============================================================ */
function legacyCopy(text,done){
  var ta=document.createElement('textarea');
  ta.value=text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); done(); }
  catch(err){ toast(T('about.copyFail')); }
  document.body.removeChild(ta);
}

function boot(){
  document.documentElement.lang=state.lang;
  initTheme();
  render();
  new Octa($('#brandMark'),{speed:1.5,spin:0.5});
  new Octa($('#bootMark'),{speed:1.1,spin:0.28});
  new Octa($('#toastMark'),{speed:1.6,spin:0.6});
  new Octa($('.mark',$('#toTop')),{speed:1.7,spin:0.7});
  var bb=new MBar($('#bootBar'),{h:40,stroke:5,num:true,value:0});
  readBar=new MBar($('#readBar'),{h:14,stroke:3,num:false,value:0,noDot:true});
  fetchRelease(false);
  fetchHistory(false);
  bb.to(1,1150);
  sleep(1350).then(function(){
    $('#boot').classList.add('off');
    setTimeout(function(){ var b=$('#boot'); if(b&&b.parentNode) b.parentNode.removeChild(b); },800);
  });

  /* delegated interactions */
  document.addEventListener('click',function(e){
    if(e.target.closest('#toTop')){ window.scrollTo({top:0,behavior:RM?'auto':'smooth'}); return; }

    var f=e.target.closest('[data-refresh]');
    if(f){
      if(REL.st==='loading') return;
      loadButton(f,480).then(function(){ fetchRelease(true); });
      return;
    }
    var hf=e.target.closest('[data-hrefresh]');
    if(hf){
      if(HIST.st==='loading') return;
      loadButton(hf,480).then(function(){ fetchHistory(true); });
      return;
    }
    var cp=e.target.closest('[data-copy]');
    if(cp){
      var val=cp.dataset.copy;
      loadButton(cp,520).then(function(){
        var done=function(){ toast(T('about.copied')); };
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(val).then(done,function(){ legacyCopy(val,done); });
        }else legacyCopy(val,done);
      });
      return;
    }
    var pb=e.target.closest('#proxyBtn');
    if(pb){
      var pm=$('#proxyMenu'); var pon=pm.classList.toggle('on');
      pb.setAttribute('aria-expanded',pon?'true':'false');
      if(pon){ $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false'); }
      return;
    }
    var lb=e.target.closest('#langBtn');
    if(lb){
      var m=$('#langMenu'); var on=m.classList.toggle('on');
      lb.setAttribute('aria-expanded',on?'true':'false');
      if(on){ $('#proxyMenu').classList.remove('on'); $('#proxyBtn').setAttribute('aria-expanded','false'); }
      return;
    }
    if(!e.target.closest('.langmenu')){
      $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false');
      $('#proxyMenu').classList.remove('on'); $('#proxyBtn').setAttribute('aria-expanded','false');
    }
  });

  var tg=$('#themeToggle');
  if(tg) tg.addEventListener('change',toggleTheme);

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false');
      $('#proxyMenu').classList.remove('on'); $('#proxyBtn').setAttribute('aria-expanded','false');
    }
  });

  var scrollQueued=false;
  window.addEventListener('scroll',function(){
    if(scrollQueued) return;
    scrollQueued=true;
    requestAnimationFrame(function(){ scrollQueued=false; onScroll(); });
  },{passive:true});
  window.addEventListener('resize',function(){ prune(); onScroll(); });

  onScroll();
}
var readBar=null, toTop=null;
function onScroll(){
  var st=window.pageYOffset||document.documentElement.scrollTop;
  var max=(document.documentElement.scrollHeight-window.innerHeight)||1;
  if(readBar) readBar.setNow(clamp(st/max,0,1));
  if(!toTop) toTop=$('#toTop');
  if(toTop) toTop.classList.toggle('on',st>420);
  if(!io) reveal();
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();

})();
