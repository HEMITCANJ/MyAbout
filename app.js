/* ============================================================
   HEMITCANJ · app script (vanilla JS, no build step)
   engine: colour drift · octagon⇄digon morph · curved bars · router
   ============================================================ */
(function(){
'use strict';

var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var clamp=function(v,a,b){return v<a?a:(v>b?b:v)};
var lerp=function(a,b,t){return a+(b-a)*t};
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data: static, language independent ---------- */
var APPS=[
  {id:'nova', tag:'tools',      name:'Nova 星轨桌面',       ver:'2.4.1', lic:'MIT',          pct:86, repo:'hemitcanj/nova-launcher'},
  {id:'dict', tag:'study',      name:'像素词典 PixelDict',  ver:'4.2.0', lic:'BSD-3-Clause', pct:97, repo:'hemitcanj/pixel-dict'},
  {id:'calc', tag:'study',      name:'演算板 CalcPad',      ver:'3.1.2', lic:'MIT',          pct:94, repo:'hemitcanj/calcpad'},
  {id:'file', tag:'tools',      name:'自由舱 FileDeck',     ver:'2.0.3', lic:'MIT',          pct:88, repo:'hemitcanj/filedeck'},
  {id:'ink',  tag:'study',      name:'墨记 InkDoc',         ver:'1.9.0', lic:'Apache-2.0',   pct:72, repo:'hemitcanj/inkdoc'},
  {id:'focus',tag:'efficiency', name:'专注钟 FocusTimr',    ver:'1.4.0', lic:'GPL-3.0',      pct:65, repo:'hemitcanj/focustimr'},
  {id:'piano',tag:'media',      name:'开源律 OpenPiano',    ver:'1.1.0', lic:'MIT',          pct:61, repo:'hemitcanj/openpiano'},
  {id:'term', tag:'tools',      name:'轻壳 TermLite',       ver:'0.9.5', lic:'MIT',          pct:54, repo:'hemitcanj/termlite'}
];
var POSTS=[
  {d:'2026-11-28',k:'perf'},
  {d:'2026-11-12',k:'oss'},
  {d:'2026-10-30',k:'adapt'},
  {d:'2026-10-08',k:'design'}
];
var EMAILS=[
  {id:'main', v:'AiBangOS@protonmail.com'},
  {id:'back', v:'wh_a_tian@outlook.com'}
];
var LANGS=[
  {code:'zh-CN',native:'简体中文',sub:'Chinese (Simplified)'},
  {code:'zh-TW',native:'繁體中文',sub:'Chinese (Traditional)'},
  {code:'en',   native:'English', sub:'English'},
  {code:'ru',   native:'Русский', sub:'Russian'},
  {code:'ja',   native:'日本語',   sub:'Japanese'}
];

/* ---------- i18n dictionary ---------- */
var D={};

D['zh-CN']={
  nav:{home:'首页',projects:'项目',about:'关于'},
  brand:{tag:'独立开发者 · 开源'},
  boot:{loading:'正在载入',tip:'HEMITCANJ · 为 AiBangOS 与作业帮学习机而做'},
  langTitle:'界面语言',
  home:{
    kicker:'个人开发者 · AiBangOS 生态',
    t1:'给学习机做点',t2:'真正趁手的东西',
    lead:'我是 HEMITCANJ，一名独立开发者。我为 AiBangOS 与作业帮学习机写应用：全部免费、全部开源、可以自行编译校验，没有广告，没有内购，也不碰任何学习数据。',
    cta1:'浏览项目',cta2:'联系我',
    monitorTitle:'开源状态',monitorSub:'四个指标，全部可复核',
    stats:[['8','开源应用'],['12k+','累计安装'],['100%','源码公开'],['0','广告与内购']],
    promiseTitle:'四条硬性原则',
    promise:[
      {t:'安全可靠',d:'不申请与功能无关的权限，不读取同学的学习数据；每个版本都附构建说明与校验和。',b:96},
      {t:'稳定耐用',d:'针对低配学习机做了裁剪：冷启动控制在 1 秒内，长时间挂机不掉帧、不发热。',b:91},
      {t:'永久免费',d:'没有会员、没有解锁、没有开屏广告；不想用我的包，可以自己从源码编译。',b:100},
      {t:'完全开源',d:'仓库公开、Issue 开放，欢迎审查每一行代码，也欢迎提交补丁与翻译。',b:98}
    ],
    postsTitle:'最新日志',postsSub:'写一点做东西时踩过的坑',
    posts:[
      {tag:'工程',t:'把冷启动压到 0.8 秒：一次学习机端的性能复盘',e:'从应用壳、字体加载到首帧绘制，记录一条可复现的优化路径。'},
      {tag:'开源',t:'为什么我把所有项目都换回 MIT',e:'宽松许可换来的协作，远多于传染性条款给我的那点安全感。'},
      {tag:'适配',t:'AiBangOS 上的悬浮窗：能做什么，不该做什么',e:'学习场景里的权限边界，比功能本身更值得想清楚。'},
      {tag:'设计',t:'动态加载不是炫技：渐变、位移与节奏',e:'一套缓慢流动的配色与几何变形，怎样让人安心而不是分心。'}
    ],
    stackTitle:'常用技术栈',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  projects:{
    title:'开源项目',sub:'全部运行在 AiBangOS / 作业帮学习机上，源码可查、可编译、可分发。',
    filters:{all:'全部',tools:'工具',study:'学习',efficiency:'效率',media:'娱乐'},
    progress:'适配进度',version:'版本',license:'许可',repo:'仓库',
    detail:'查看详情',close:'关闭',
    features:'已实现能力',changelog:'最近更新',
    update:'修复若干崩溃点，缩短冷启动耗时，补充多语言文案。',
    download:'获取安装包',downloading:'正在准备',downloadDone:'演示站点未接后端，仓库内可下载',
    empty:'这个分类下还没有已发布的项目。',count:'共 {n} 个项目 · 全部免费开源'
  },
  about:{
    title:'关于我',sub:'一个人，一台学习机，和一堆公开的仓库。',
    bioTitle:'我是谁',
    bio:[
      '我是 HEMITCANJ，一名学生时代的独立开发者。起因很朴素：手上的作业帮学习机装不到趁手的小工具，于是自己写——先是词典，然后是文件管理，再然后干脆写了个桌面。',
      '这些应用全部开源、全部免费。构建脚本、依赖清单、发布说明都放在仓库里，任何人都能复现我发布的每一个包，并对上一个校验和。',
      '我不做内购，不做广告，不收集学习数据。如果某个功能确实需要更高的权限，我会在 README 里写清楚为什么要，以及不用它会怎样。'
    ],
    principlesTitle:'我会坚持的事',
    principles:[
      '任何应用都不申请与功能无关的权限，卸载后不留残余文件。',
      '每个版本都有可复现的构建脚本与 SHA-256 校验和。',
      'Bug 与安全反馈优先处理，48 小时内一定回复。'
    ],
    timelineTitle:'一点轨迹',
    timeline:[
      {y:'2024',t:'写出第一个学习机应用：像素词典 v0.1，只为了背单词时少切两次屏。'},
      {y:'2025',t:'八个应用全部开源，接上 CI 自动构建与签名校验。'},
      {y:'2026',t:'完成 AiBangOS 新版适配，收到社区提交的第一个外部补丁。'}
    ],
    contactTitle:'联系我',contactSub:'合作、报错，或者只是想聊聊学习机，都可以写信。',
    emailMain:'主要邮箱',emailBack:'备用邮箱',
    copy:'复制',copied:'已复制到剪贴板',copyFail:'复制失败，请手动选择',
    replyNote:'通常在 48 小时内回复（学业优先，请见谅）。',
    formTitle:'留句话',formName:'你的名字',formNamePh:'怎么称呼你',
    formMsg:'想说的话',formMsgPh:'功能建议、Bug、或者一句加油',
    send:'发送',sending:'正在发送',sent:'已记录（演示站点，未接入后端，请同时发邮件）',
    needField:'名字和内容都要填哦',
    privacyTitle:'关于隐私',
    privacy:'本站不设 Cookie、不接统计、不请求任何第三方接口；配色、加载动画与几何变形全部由本地脚本实时计算。'
  },
  footer:{
    line:'HEMITCANJ · 独立开发者 · AiBangOS / 作业帮学习机应用开源站',
    rights:'内容以 CC-BY-4.0 发布 · 代码以各自仓库许可证发布 · 无追踪 · 无 Cookie'
  },
  chips:{
    tools:['悬浮窗','后台服务','零网络请求'],
    study:['离线词库','手写输入','学习时长统计'],
    efficiency:['番茄钟','静音勿扰','启动白名单'],
    media:['本地音色','低延迟音频','MIDI 支持']
  },
  apps:{
    nova:{desc:'可高度定制的学习机桌面，支持图标包、侧边快捷面板与省电策略。'},
    dict:{desc:'完全离线的学习词典，支持手写取词、生词本与艾宾浩斯复习队列。'},
    calc:{desc:'手写演算板，边写边算，支持步骤回看与草稿分层保存。'},
    file:{desc:'文件管理器，提供批量重命名、归档预览与安全分区访问。'},
    ink:{desc:'Markdown 笔记，本地存储、支持图片附件与全文检索。'},
    focus:{desc:'专注计时器，番茄工作法与自习排程，数据只留在本机。'},
    piano:{desc:'开声音箱与钢琴练习，支持简谱滚动与节拍器。'},
    term:{desc:'轻量终端，内置常用命令补全，仅在需要调试时开启。'}
  }
};

D['zh-TW']={
  nav:{home:'首頁',projects:'專案',about:'關於'},
  brand:{tag:'獨立開發者 · 開源'},
  boot:{loading:'正在載入',tip:'HEMITCANJ · 為 AiBangOS 與作業幫學習機而做'},
  langTitle:'介面語言',
  home:{
    kicker:'個人開發者 · AiBangOS 生態',
    t1:'給學習機做點',t2:'真正順手的東西',
    lead:'我是 HEMITCANJ，一名獨立開發者。我為 AiBangOS 與作業幫學習機寫應用：全部免費、全部開源、可自行編譯驗證，沒有廣告、沒有內購，也不碰任何學習資料。',
    cta1:'瀏覽專案',cta2:'联系我',
    monitorTitle:'開源狀態',monitorSub:'四個指標，全部可複核',
    stats:[['8','開源應用'],['12k+','累計安裝'],['100%','原始碼公開'],['0','廣告與內購']],
    promiseTitle:'四條硬性原則',
    promise:[
      {t:'安全可靠',d:'不申請與功能無關的權限，不讀取同學的學習資料；每個版本都附建置說明與校驗碼。',b:96},
      {t:'穩定耐用',d:'針對低配學習機做了裁剪：冷啟動控制在 1 秒內，長時間掛機不掉帧、不發熱。',b:91},
      {t:'永久免費',d:'沒有會員、沒有解鎖、沒有開屏廣告；不想用我的套件，可自行從原始碼編譯。',b:100},
      {t:'完全開源',d:'倉庫公開、Issue 開放，歡迎審查每一行程式碼，也歡迎提交補丁與翻譯。',b:98}
    ],
    postsTitle:'最新日志',postsSub:'寫一點做東西時踩過的坑',
    posts:[
      {tag:'工程',t:'把冷啟動壓到 0.8 秒：一次學習機端的效能復盤',e:'從應用殼、字型載入到首幀繪製，記錄一條可複現的最佳化路徑。'},
      {tag:'開源',t:'為什麼我把所有專案都換回 MIT',e:'寬鬆授權換來的協作，遠多於傳染性條款給我的那点安全感。'},
      {tag:'適配',t:'AiBangOS 上的懸浮視窗：能做什麼，不該做什麼',e:'學習場景裡的權限邊界，比功能本身更值得想清楚。'},
      {tag:'設計',t:'動態載入不是炫技：漸變、位移與節奏',e:'一套緩慢流動的配色與幾何變形，怎樣讓人安心而不是分心。'}
    ],
    stackTitle:'常用技術棧',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  projects:{
    title:'開源專案',sub:'全部執行於 AiBangOS / 作業幫學習機，原始碼可查、可編譯、可分發。',
    filters:{all:'全部',tools:'工具',study:'學習',efficiency:'效率',media:'娛樂'},
    progress:'適配進度',version:'版本',license:'授權',repo:'倉庫',
    detail:'查看詳情',close:'關閉',
    features:'已實作能力',changelog:'最近更新',
    update:'修復若干崩潰點，縮短冷啟動耗時，補齊多語言文案。',
    download:'取得安裝套件',downloading:'正在準備',downloadDone:'展示站未串接後端，請至倉庫下載',
    empty:'這個分類下還沒有已發布的專案。',count:'共 {n} 個專案 · 全部免費開源'
  },
  about:{
    title:'關於我',sub:'一個人，一台學習機，和一堆公開的倉庫。',
    bioTitle:'我是誰',
    bio:[
      '我是 HEMITCANJ，一名學生時代的獨立開發者。起因很單純：手上的作業幫學習機裝不到順手的小工具，於是自己寫——先是詞典，然後是檔案管理，再乾脆寫了個桌面。',
      '這些應用全部開源、全部免費。建置腳本、依賴清單、發布說明都放在倉庫裡，任何人都能複現我發布的每一個套件，並比對校驗碼。',
      '我不做內購，不做廣告，不蒐集學習資料。如果某個功能確實需要更高的權限，我會在 README 裡寫清楚為什麼要，以及不用它會怎樣。'
    ],
    principlesTitle:'我會堅持的事',
    principles:[
      '任何應用都不申請與功能無關的權限，移除後不留殘餘檔案。',
      '每個版本都有可複現的建置腳本與 SHA-256 校驗碼。',
      'Bug 與安全回饋優先處理，48 小時內一定回覆。'
    ],
    timelineTitle:'一點軌跡',
    timeline:[
      {y:'2024',t:'寫出第一個學習機應用：像素詞典 v0.1，只為了背單字時少切兩次螢幕。'},
      {y:'2025',t:'八個應用全部開源，接上 CI 自動建置與簽章驗證。'},
      {y:'2026',t:'完成 AiBangOS 新版適配，收到社群提交的第一個外部補丁。'}
    ],
    contactTitle:'聯絡我',contactSub:'合作、報錯，或只是想聊聊學習機，都可以寫信。',
    emailMain:'主要信箱',emailBack:'備用信箱',
    copy:'複製',copied:'已複製到剪貼簿',copyFail:'複製失敗，請手動選取',
    replyNote:'通常於 48 小時內回覆（學業優先，請見諒）。',
    formTitle:'留句話',formName:'你的名字',formNamePh:'該怎麼稱呼你',
    formMsg:'想說的話',formMsgPh:'功能建議、Bug，或一句加油',
    send:'傳送',sending:'傳送中',sent:'已記錄（展示站未串接後端，請同時發信）',
    needField:'名字和內容都要填喔',
    privacyTitle:'關於隱私',
    privacy:'本站不設 Cookie、不串接統計、不請求任何第三方介面；配色、載入動畫與幾何變形全由本地腳本即時運算。'
  },
  footer:{
    line:'HEMITCANJ · 獨立開發者 · AiBangOS / 作業幫學習機應用開源站',
    rights:'內容以 CC-BY-4.0 發布 · 程式碼以各自倉庫授權發布 · 無追蹤 · 無 Cookie'
  },
  chips:{
    tools:['懸浮視窗','背景服務','零網路請求'],
    study:['離線詞庫','手寫輸入','學習時數統計'],
    efficiency:['番茄鐘','靜音勿擾','啟動白名單'],
    media:['本機音色','低延遲音訊','MIDI 支援']
  },
  apps:{
    nova:{desc:'可高度定制的學習機桌面，支援圖示包、側邊快捷面板與省電策略。'},
    dict:{desc:'完全離線的學習詞典，支援手寫取詞、生詞本與艾賓浩斯復習佇列。'},
    calc:{desc:'手寫運算板，邊寫邊算，支援步驟回看與草稿分層儲存。'},
    file:{desc:'檔案管理員，提供批次重新命名、壓縮預覽與安全分區存取。'},
    ink:{desc:'Markdown 筆記，本機儲存、支援圖片附件與全文檢索。'},
    focus:{desc:'專注計時器，番茄工作法與自习排程，資料只留在本機。'},
    piano:{desc:'開源音箱與鋼琴練習，支援簡譜滾動與節拍器。'},
    term:{desc:'輕量終端機，內建常用指令補全，僅在需要除錯時開啟。'}
  }
};

D['en']={
  nav:{home:'Home',projects:'Projects',about:'About'},
  brand:{tag:'Indie dev · Open source'},
  boot:{loading:'Loading',tip:'HEMITCANJ · built for AiBangOS & Zuoyebang study machines'},
  langTitle:'Interface language',
  home:{
    kicker:'Solo developer · AiBangOS ecosystem',
    t1:'Small tools your',t2:'study machine deserves',
    lead:'I am HEMITCANJ, an independent developer. I write apps for AiBangOS and Zuoyebang study machines: free and open source, reproducible builds, no ads, no in-app purchases, and no study data ever leaves the device.',
    cta1:'See the projects',cta2:'Contact me',
    monitorTitle:'Open-source status',monitorSub:'Four numbers, all verifiable',
    stats:[['8','open apps'],['12k+','installs'],['100%','source public'],['0','ads & IAP']],
    promiseTitle:'Four hard rules',
    promise:[
      {t:'Safe & reliable',d:'No permission that the feature does not need, no reading of classmates\' study data. Every release ships build notes and a checksum.',b:96},
      {t:'Stable on weak hardware',d:'Stripped for low-end devices: cold start under one second, no frame drops after hours of uptime.',b:91},
      {t:'Free forever',d:'No subscription, no unlock, no splash ad. If you dislike my build, compile it yourself.',b:100},
      {t:'Fully open source',d:'Public repositories, open issues. Audit every line, send a patch or a translation.',b:98}
    ],
    postsTitle:'Latest notes',postsSub:'Things that broke and how they were fixed',
    posts:[
      {tag:'Engineering',t:'Cold start down to 0.8 s: a post-mortem on the study machine',e:'From the app shell to font loading and the first frame — one reproducible path.'},
      {tag:'Open source',t:'Why I moved every project back to MIT',e:'The collaboration it buys is worth far more than the comfort of a viral licence.'},
      {tag:'Adaptation',t:'Floating windows on AiBangOS: may vs. should not',e:'Permission boundaries in a study context matter more than the feature itself.'},
      {tag:'Design',t:'Loading animation is not a flex: fade, shift, rhythm',e:'How a slow colour field and a morphing polygon feel calm instead of noisy.'}
    ],
    stackTitle:'Usual stack',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  projects:{
    title:'Projects',sub:'Everything runs on AiBangOS / Zuoyebang study machines. Inspect, build, redistribute.',
    filters:{all:'All',tools:'Tools',study:'Study',efficiency:'Focus',media:'Media'},
    progress:'Adaptation',version:'Version',license:'Licence',repo:'Repository',
    detail:'Details',close:'Close',
    features:'Shipped features',changelog:'Latest update',
    update:'Fixed several crashes, shortened cold start, completed localised strings.',
    download:'Get the build',downloading:'Preparing',downloadDone:'Demo site has no backend — grab it from the repo',
    empty:'Nothing published in this category yet.',count:'{n} projects · all free and open source'
  },
  about:{
    title:'About me',sub:'One person, one study machine, a pile of public repositories.',
    bioTitle:'Who I am',
    bio:[
      'I am HEMITCANJ, a student who got tired of waiting. My Zuoyebang study machine could not run the little tools I wanted, so I wrote them: first a dictionary, then a file manager, and eventually a whole launcher.',
      'All of it is free and open source. Build scripts, dependency lists and release notes live in the repo, so anyone can reproduce every package I publish and match its checksum.',
      'No in-app purchases, no ads, no collection of study data. When a feature genuinely needs a higher privilege, I say so in the README — the reason, and what happens if you skip it.'
    ],
    principlesTitle:'What I keep promising',
    principles:[
      'No app asks for a permission its feature does not need; uninstalling leaves nothing behind.',
      'Every version has a reproducible build script and a SHA-256 checksum.',
      'Bug reports and security notes come first — an answer within 48 hours.'
    ],
    timelineTitle:'A short track',
    timeline:[
      {y:'2024',t:'First study-machine app: Pixel Dictionary v0.1, just to switch screens less while memorising words.'},
      {y:'2025',t:'All eight apps open sourced, wired to CI with signature checks.'},
      {y:'2026',t:'Finished adaptation for the new AiBangOS; merged the first external patch.'}
    ],
    contactTitle:'Contact',contactSub:'Collaboration, bug reports, or talk about study machines — write away.',
    emailMain:'Primary e-mail',emailBack:'Backup e-mail',
    copy:'Copy',copied:'Copied to clipboard',copyFail:'Copy failed, please select manually',
    replyNote:'Usually answered within 48 hours (coursework comes first).',
    formTitle:'Leave a note',formName:'Your name',formNamePh:'What should I call you',
    formMsg:'Your message',formMsgPh:'A feature idea, a bug, or just encouragement',
    send:'Send',sending:'Sending',sent:'Logged (demo site, no backend — please e-mail too)',
    needField:'Please fill in both name and message',
    privacyTitle:'On privacy',
    privacy:'No cookies, no analytics, no third-party calls. The colours, loaders and morphing geometry are computed locally, frame by frame.'
  },
  footer:{
    line:'HEMITCANJ · indie developer · open-source apps for AiBangOS / Zuoyebang study machines',
    rights:'Text under CC-BY-4.0 · code under each repository licence · no tracking · no cookies'
  },
  chips:{
    tools:['Floating window','Background service','Zero network calls'],
    study:['Offline dictionary','Handwriting input','Study-time stats'],
    efficiency:['Pomodoro','Silent / do-not-disturb','Startup allow-list'],
    media:['Local timbres','Low-latency audio','MIDI support']
  },
  apps:{
    nova:{desc:'A highly customisable launcher for study machines: icon packs, side panel, battery rules.'},
    dict:{desc:'A fully offline dictionary with handwriting lookup, word lists and spaced repetition.'},
    calc:{desc:'A handwritten scratch pad that computes as you write, with step review and layered drafts.'},
    file:{desc:'A file manager with batch rename, archive preview and safe partition access.'},
    ink:{desc:'Markdown notes stored locally, with image attachments and full-text search.'},
    focus:{desc:'A focus timer: pomodoro plus self-study scheduling, data kept on the device.'},
    piano:{desc:'An open sound bank and piano trainer with scrolling numbered scores and a metronome.'},
    term:{desc:'A light terminal with common command completion, off unless you debug.'}
  }
};

D['ru']={
  nav:{home:'Главная',projects:'Проекты',about:'Обо мне'},
  brand:{tag:'Инди-разработчик · Open source'},
  boot:{loading:'Загрузка',tip:'HEMITCANJ · для AiBangOS и учебных планшетов Zuoyebang'},
  langTitle:'Язык интерфейса',
  home:{
    kicker:'Разработчик-одиночка · экосистема AiBangOS',
    t1:'Небольшие инструменты,',t2:'которые нужны планшету',
    lead:'Я HEMITCANJ, независимый разработчик. Я делаю приложения для AiBangOS и учебных планшетов Zuoyebang: бесплатно и с открытым кодом, воспроизводимые сборки, без рекламы и внутренних покупок, учебные данные не покидают устройство.',
    cta1:'Смотреть проекты',cta2:'Связаться',
    monitorTitle:'Статус открытости',monitorSub:'Четыре показателя, любой можно проверить',
    stats:[['8','приложений'],['12k+','установок'],['100%','код открыт'],['0','рекламы и покупок']],
    promiseTitle:'Четыре жёстких правила',
    promise:[
      {t:'Безопасно и надёжно',d:'Никаких разрешений, не нужных функции, никакого доступа к учебным данным. К каждому релизу — инструкция сборки и контрольная сумма.',b:96},
      {t:'Стабильно на слабом железе',d:'Оптимизация под бюджетные планшеты: холодный старт меньше секунды, без просадок кадров за долгие часы работы.',b:91},
      {t:'Бесплатно навсегда',d:'Ни подписок, ни разблокировок, ни рекламы при запуске. Не подходит мой пакет — соберите из исходников сами.',b:100},
      {t:'Полностью открытый код',d:'Публичные репозитории, открытые issues. Проверяйте каждую строку, присылайте патчи и переводы.',b:98}
    ],
    postsTitle:'Свежие заметки',postsSub:'О том, что ломалось и как это починили',
    posts:[
      {tag:'Инженерия',t:'Холодный старт за 0,8 с: разбор на учебном планшете',e:'От оболочки приложения до загрузки шрифтов и первого кадра — воспроизводимый путь.'},
      {tag:'Open source',t:'Почему я вернул все проекты на MIT',e:'Кооперация от лицензии с приоритетом ценнее того спокойствия, что даёт вирусная.'},
      {tag:'Адаптация',t:'Плавающее окно в AiBangOS: можно и нельзя',e:'Границы разрешений в учебном контексте важнее самой функции.'},
      {tag:'Дизайн',t:'Анимация загрузки — не фокус: затухание, сдвиг, ритм',e:'Как медленный цвет и меняющаяся геометрия успокаивают, а не отвлекают.'}
    ],
    stackTitle:'Основной стек',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  projects:{
    title:'Проекты',sub:'Всё работает на AiBangOS и учебных планшетах Zuoyebang. Код открыт, собирается, распространяется.',
    filters:{all:'Все',tools:'Утилиты',study:'Учёба',efficiency:'Фокус',media:'Медиа'},
    progress:'Готовность',version:'Версия',license:'Лицензия',repo:'Репозиторий',
    detail:'Подробнее',close:'Закрыть',
    features:'Что уже умеет',changelog:'Последнее обновление',
    update:'Исправлены вылеты, сокращён холодный старт, дополнены переводы.',
    download:'Скачать сборку',downloading:'Готовится',downloadDone:'Демо-сайт без бэкенда — берите из репозитория',
    empty:'В этой категории пока нет релизов.',count:'{n} проектов · всё бесплатно и с открытым кодом'
  },
  about:{
    title:'Обо мне',sub:'Один человек, один учебный планшет и десятки открытых репозиториев.',
    bioTitle:'Кто я',
    bio:[
      'Я HEMITCANJ, разработчик-самоучка со студенческих лет. Всё началось просто: на моём планшете Zuoyebang не нашлось удобных мелочей, и я написал их сам — сначала словарь, затем файловый менеджер, потом и весь лаунчер.',
      'Все приложения бесплатны, код открыт. Скрипты сборки, списки зависимостей и примечания к релизам лежат в репозитории: любой может воспроизвести каждый мой пакет и сверить контрольную сумму.',
      'Никаких внутренних покупок, рекламы и сбора учебных данных. Если функции действительно нужно широкое разрешение, я описываю это в README — зачем оно и что будет без него.'
    ],
    principlesTitle:'Что я держу неизменным',
    principles:[
      'Ни одно приложение не просит разрешения, не нужные функции; после удаления не остаётся мусора.',
      'У каждой версии есть воспроизводимая сборка и контрольная сумма SHA-256.',
      'Отчёты об ошибках и безопасности — в приоритете, ответ в течение 48 часов.'
    ],
    timelineTitle:'Немного истории',
    timeline:[
      {y:'2024',t:'Первое приложение для планшета: Pixel Dictionary v0.1 — чтобы меньше переключать экраны при заучивании слов.'},
      {y:'2025',t:'Все восемь приложений открыты, подключён CI с проверкой подписи.'},
      {y:'2026',t:'Завершена адаптация под новую AiBangOS, принят первый внешний патч.'}
    ],
    contactTitle:'Связь',contactSub:'Сотрудничество, баги или просто разговор о планшетах — пишите.',
    emailMain:'Основная почта',emailBack:'Запасная почта',
    copy:'Копировать',copied:'Скопировано в буфер',copyFail:'Не удалось, выделите вручную',
    replyNote:'Обычно отвечаю в течение 48 часов (учёба прежде всего).',
    formTitle:'Оставьте слово',formName:'Ваше имя',formNamePh:'Как к вам обращаться',
    formMsg:'Сообщение',formMsgPh:'Идея, баг или просто поддержка',
    send:'Отправить',sending:'Отправка',sent:'Записано (демо без бэкенда — продублируйте письмом)',
    needField:'Заполните, пожалуйста, имя и текст',
    privacyTitle:'О приватности',
    privacy:'Ни cookies, ни статистики, ни обращений к сторонним сервисам. Цвета, анимации загрузки и морфинг геометрии считаются локально, кадр за кадром.'
  },
  footer:{
    line:'HEMITCANJ · независимый разработчик · открытые приложения для AiBangOS и учебных планшетов Zuoyebang',
    rights:'Текст под CC-BY-4.0 · код под лицензией репозитория · без отслеживания · без cookies'
  },
  chips:{
    tools:['Плавающее окно','Фоновая служба','Без сети'],
    study:['Офлайн-словарь','Рукописный ввод','Учёт времени учёбы'],
    efficiency:['Pomodoro','Тихий режим','Белый список автозапуска'],
    media:['Локальные тембры','Низкая задержка звука','Поддержка MIDI']
  },
  apps:{
    nova:{desc:'Настраиваемый лаунчер для планшета: папки иконок, боковая панель, правила экономии заряда.'},
    dict:{desc:'Полностью офлайновый словарь: поиск по рукописному вводу, списки слов, интервальное повторение.'},
    calc:{desc:'Рукописная вычислительная доска: считает на лету, показывает шаги, хранит черновики слоями.'},
    file:{desc:'Файловый менеджер с пакетным переименованием, предпросмотром архивов и безопасным доступом к разделам.'},
    ink:{desc:'Заметки Markdown с локальным хранением, вложениями изображений и полнотекстовым поиском.'},
    focus:{desc:'Таймер концентрации: pomodoro и расписание самоподготовки, данные остаются на устройстве.'},
    piano:{desc:'Открытый банки звуков и тренажёр фортепиано с бегущими нотами и метрономом.'},
    term:{desc:'Лёгкий терминал с дополнением частых команд; включается только для отладки.'}
  }
};

D['ja']={
  nav:{home:'ホーム',projects:'プロジェクト',about:'概要'},
  brand:{tag:'個人開発者 · オープンソース'},
  boot:{loading:'読み込み中',tip:'HEMITCANJ · AiBangOS と作业帮学習端末のための'},
  langTitle:'表示言語',
  home:{
    kicker:'個人開発者 · AiBangOS エコシステム',
    t1:'学習端末にもっと',t2:'手に取る道具を',
    lead:'私は HEMITCANJ、独立系の個人開発者です。AiBangOS と作业帮（Zuoyebang）学習端末のアプリを作っています。すべて無料・オープンソースで、ビルドは再現可能。広告もアプリ内課金もなく、学習データは端末から外へ出しません。',
    cta1:'プロジェクトを見る',cta2:'連絡する',
    monitorTitle:'オープンソース状況',monitorSub:'4つの指標、すべて検証可能',
    stats:[['8','公開アプリ'],['12k+','累計インストール'],['100%','ソース公開'],['0','広告と課金']],
    promiseTitle:'4つの絶対ルール',
    promise:[
      {t:'安全・信頼',d:'機能に関係のない権限は要求せず、同級生の学習データも読みません。各バージョンにビルド手順とチェックサムを添えます。',b:96},
      {t:'低スペックでも安定',d:'エントリー機向けにそぎ落としました。コールドスタートは1秒以内、長時間起動してもコマ落ち・発熱なし。',b:91},
      {t:'永久に無料',d:'会員も解除課金もスプラッシュ広告もなし。私のパッケージが気に入らなければ、ソースから自分でビルドできます。',b:100},
      {t:'完全オープンソース',d:'リポジトリと Issue は公開。すべての行を検証してもらって構いません。パッチも訳文も歓迎です。',b:98}
    ],
    postsTitle:'最新ノート',postsSub:'作った途中で踏んだ穴の話',
    posts:[
      {tag:'エンジニアリング',t:'コールドスタートを0.8秒まで詰めた記録',e:'アプリシェル、フォント読み込み、最初の1フレームまで、再現できる道筋を残します。'},
      {tag:'オープンソース',t:'なぜ全部のプロジェクトを MIT に戻したか',e:'緩いライセンスがもたらす協力は、感染性条項の安心感よりずっと大きい。'},
      {tag:'適合',t:'AiBangOS のフローティング窓：できること・すべきでないこと',e:'学習の場での権限の線引きは、機能そのものより考えどころです。'},
      {tag:'デザイン',t:'ローディングは自慢ではない：フェード、移動、間',e:'ゆっくり流れる配色と幾何変形が、安心感になるかノイズになるか。'}
    ],
    stackTitle:'よく使う技術',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  projects:{
    title:'プロジェクト',sub:'すべて AiBangOS / 作业帮学習端末で動作。ソースは閲覧・ビルド・再配布可能です。',
    filters:{all:'すべて',tools:'ツール',study:'学習',efficiency:'集中',media:'メディア'},
    progress:'適配度',version:'バージョン',license:'ライセンス',repo:'リポジトリ',
    detail:'詳細を見る',close:'閉じる',
    features:'実装済み機能',changelog:'最近の更新',
    update:'クラッシュを複数修正、コールドスタートを短縮、多言語文言を追加。',
    download:'ビルドを取得',downloading:'準備中',downloadDone:'デモサイトはバックエンド未接続。リポジトリからどうぞ',
    empty:'このカテゴリにはまだ公開済みのアプリがありません。',count:'{n} 件 · すべて無料でオープンソース'
  },
  about:{
    title:'私について',sub:'一人、一台の学習端末、そして公開されたリポジトリの数々。',
    bioTitle:'誰かといえば',
    bio:[
      '私は HEMITCANJ、学生から始めた個人開発者です。きっかけは単純で、手持ちの作业帮学習端末に使いやすい小物が見つからず、自分で書き始めたこと。まず辞書、次にファイル管理、しまいにはデスクトップまで作りました。',
      'アプリはすべてオープンソースで無料。ビルドスクリプトも依存一覧もリリースノートもリポジトリ置きで、誰でも私の出すパッケージを再現し、チェックサムを突き合わせられます。',
      'アプリ内課金も広告も、学習データの収集もしません。どうしても高い権限が必要な機能については、README に理由と、使わなかった場合の挙動を書きます。'
    ],
    principlesTitle:'続けていく約束',
    principles:[
      '機能と無関係な権限は要求せず、削除後に残骸も残しません。',
      '各バージョンに再現可能なビルドスクリプトと SHA-256 チェックサムを。',
      '不具合とセキュリティ報告を最優先に、48時間以内に返信します。'
    ],
    timelineTitle:'これまでの軌跡',
    timeline:[
      {y:'2024',t:'最初の学習端末アプリ、Pixel Dictionary v0.1。単語の暗記中に画面切替を2回減らしたかっただけ。'},
      {y:'2025',t:'8アプリを全部オープンソース化し、CI での自動ビルドと署名検証を導入。'},
      {y:'2026',t:'新版 AiBangOS への適配を完了、外部からの初パッチをマージ。'}
    ],
    contactTitle:'連絡先',contactSub:'協業もバグ報告も、学習端末の雑談でも、気軽にメールを。',
    emailMain:'メイン メール',emailBack:'サブ メール',
    copy:'コピー',copied:'クリップボードにコピーしました',copyFail:'コピー失敗。手動で選択してください',
    replyNote:'たいてい48時間以内に返信します（学業優先、ご容赦を）。',
    formTitle:'ひと言どうぞ',formName:'お名前',formNamePh:'呼ばれたい名前',
    formMsg:'メッセージ',formMsgPh:'功能の提案、バグ、励ましでも',
    send:'送信',sending:'送信中',sent:'記録しました（デモサイトは未接続、念のためメールも）',
    needField:'名前と本文の両方を入力してください',
    privacyTitle:'プライバシーについて',
    privacy:'Cookie なし、統計なし、サードパーティAPIへの通信なし。配色もローディングも幾何変形も、すべて端末内でコマ毎に計算しています。'
  },
  footer:{
    line:'HEMITCANJ · 個人開発者 · AiBangOS / 作业帮学習端末向けオープンソースアプリ',
    rights:'本文は CC-BY-4.0 · コードは各リポジトリのライセンス · 追跡なし · Cookie なし'
  },
  chips:{
    tools:['フローティング窓','バックグラウンド機能','通信ゼロ'],
    study:['オフライン辞書','手書き入力','学習時間の記録'],
    efficiency:['ポモドーロ','マナーモード','自動起動許可リスト'],
    media:['ローカル音色','低レイテンシー','MIDI 対応']
  },
  apps:{
    nova:{desc:'カスタマイズ性の高い学習端末向けデスクトップ。アイコンパック、サイドパネル、省電力ルール対応。'},
    dict:{desc:'完全オフラインの学習辞書。手書き検索、単語帳、エビングハウスの復習キュー付き。'},
    calc:{desc:'手書き計算パッド。書きながら計算し、手順の戻り見直しも下書きの層保存もできます。'},
    file:{desc:'ファイルマネージャ。一括リネーム、書庫プレビュー、安全なパーティションアクセス。'},
    ink:{desc:'Markdown ノート。端末内保存、画像添付、全文検索に対応。'},
    focus:{desc:'集中タイマー。ポモドーロと自習の予定管理、データは端末内にだけ残ります。'},
    piano:{desc:'オープンな音源箱とピアノ練習。数字譜のスクロールとメトロノーム付き。'},
    term:{desc:'軽量ターミナル。常用コマンドの補完内蔵、デバッグ時だけ有効にします。'}
  }
};

/* ---------- state ---------- */
var state={
  lang: localStorage.getItem('hcj.lang') || 'zh-CN',
  route: '/home',
  filter: 'all',
  busy: false,
  booted: false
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
   ENGINE 1 · slow colour field
   hue drifts on three long, mutually-prime periods so the
   palette never repeats noticeably and never snaps.
   ============================================================ */
var root=document.documentElement, lastHue=-99, lastColourT=-1e9;
function colourTick(t){
  if(t-lastColourT<0.12) return;               // ~8Hz: drift periods are 19-40s, per-frame writes would restyle the whole document
  lastColourT=t;
  var h1=212+92*Math.sin(t/19.0);
  var h2=176+106*Math.sin(t/27.0+1.4);
  var h3=42+122*Math.sin(t/33.0+2.7);
  var sa=78+8*Math.sin(t/41.0);
  var st=(h1+h2+h3)*0.0033;
  if(Math.abs(st-lastHue)<0.0004) return;      // skip redundant style writes
  lastHue=st;
  var s=root.style;
  s.setProperty('--h1',h1.toFixed(2));
  s.setProperty('--h2',h2.toFixed(2));
  s.setProperty('--h3',h3.toFixed(2));
  s.setProperty('--sat',sa.toFixed(2));
  s.setProperty('--a1','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% 66%)');
  s.setProperty('--a1b','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% 52%)');
  s.setProperty('--a2','hsl('+h2.toFixed(2)+' '+(sa-6).toFixed(2)+'% 60%)');
  s.setProperty('--a3','hsl('+h3.toFixed(2)+' 92% 64%)');
  s.setProperty('--a1w','hsl('+h1.toFixed(2)+' '+sa.toFixed(2)+'% 66% / .14)');
  s.setProperty('--a2w','hsl('+h2.toFixed(2)+' '+(sa-6).toFixed(2)+'% 60% / .12)');
  s.setProperty('--a3w','hsl('+h3.toFixed(2)+' 92% 64% / .10)');
}

/* ============================================================
   ENGINE 2 · octagon ⇄ digon morph marker
   8 vertices; the horizontal radius collapses to a sliver, so the
   regular octagon folds into a two-sided shape and unfolds again.
   ============================================================ */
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
  for(i=0;i<octas.length;i++) octas[i].update(t);
  for(i=0;i<bars.length;i++) bars[i].update(t);
  if(++pruneTick%90===0) prune();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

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
   VIEWS
   ============================================================ */
function statRow(){
  var st=T('home.stats');
  return '<div class="grid4">'+st.map(function(s,i){
    return '<div class="card stat io" style="--i:'+i+'"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>';
  }).join('')+'</div>';
}
function btn(label,cls,extra){
  return '<button type="button" class="btn '+(cls||'')+'" '+(extra||'')+' data-load>'+
    '<span class="lbl">'+esc(label)+'</span><span class="wave"></span></button>';
}

/* ---------- view: home ---------- */
function viewHome(){
  var h=T('home');
  return ''+
  '<section class="hero">'+
    '<div>'+
      '<span class="kicker io" style="--i:0"><span class="dot"></span><span>'+esc(h.kicker)+'</span></span>'+
      '<h1 class="io" style="--i:1"><span class="l">'+esc(h.t1)+'</span><span class="l grad">'+esc(h.t2)+'</span></h1>'+
      '<p class="p lead io" style="--i:2">'+esc(h.lead)+'</p>'+
      '<div class="hero-cta io" style="--i:3">'+
        btn(h.cta1,'primary','data-go="/projects"')+
        btn(h.cta2,'ghost','data-go="/about"')+
      '</div>'+
    '</div>'+
    '<div class="card hero-card io" style="--i:2">'+
      '<div class="hc-top">'+
        '<span class="mark" data-octa="44"></span>'+
        '<span class="tx"><b>'+esc(h.monitorTitle)+'</b><span>'+esc(h.monitorSub)+'</span></span>'+
        '<span class="chip"><span>8 / 8</span></span>'+
      '</div>'+
      '<div class="mbar" id="heroBar"></div>'+
      '<div class="hc-rows">'+
        APPS.slice(0,5).map(function(a){
          return '<div class="hc-row"><span class="oc" data-octa="16"></span>'+
            '<span class="nm">'+esc(a.name)+'</span><span class="pc">v'+esc(a.ver)+' · '+a.pct+'%</span></div>';
        }).join('')+
      '</div>'+
    '</div>'+
  '</section>'+

  '<section>'+statRow()+'</section>'+

  '<section>'+
    '<div class="sec-h io" style="--i:0"><h2>'+esc(h.promiseTitle)+'</h2><span class="sub">'+esc(T('brand.tag'))+'</span></div>'+
    '<div class="grid4">'+h.promise.map(function(p,i){
      return '<div class="card pcard io" style="--i:'+i+'">'+
        '<span class="pn"><span class="oc" data-octa="22"></span><b>'+esc(p.t)+'</b></span>'+
        '<p>'+esc(p.d)+'</p>'+
        '<div class="mbar bar" data-prog="'+p.b+'"></div>'+
      '</div>';
    }).join('')+'</div>'+
  '</section>'+

  '<section>'+
    '<div class="sec-h io" style="--i:0"><h2>'+esc(h.postsTitle)+'</h2><span class="sub">'+esc(h.postsSub)+'</span></div>'+
    '<div class="grid2">'+h.posts.map(function(p,i){
      var meta=POSTS[i];
      return '<article class="post io" style="--i:'+i+'" data-post="'+meta.k+'">'+
        '<span class="date">'+esc(meta.d)+'</span>'+
        '<span class="mid"><b>'+esc(p.t)+'</b><span>'+esc(p.e)+'</span></span>'+
        '<span class="arw">↗</span>'+
      '</article>';
    }).join('')+'</div>'+
    '<div style="margin-top:18px" class="io" ><span class="chip">'+esc(h.stackTitle)+'</span> '+
      h.stack.map(function(s){return '<span class="chip">'+esc(s)+'</span>';}).join(' ')+
    '</div>'+
  '</section>';
}

/* ---------- view: projects ---------- */
function viewProjects(){
  var p=T('projects');
  var keys=['all','tools','study','efficiency','media'];
  return ''+
  '<section style="padding-top:46px">'+
    '<span class="kicker io" style="--i:0"><span class="dot"></span><span>'+esc(T('home.kicker'))+'</span></span>'+
    '<h1 class="io" style="--i:1;font-size:clamp(28px,4.6vw,46px);margin:16px 0 12px">'+
      '<span class="grad">'+esc(p.title)+'</span></h1>'+
    '<p class="p io" style="--i:2;max-width:64ch">'+esc(p.sub)+'</p>'+
    '<div class="filters io" style="--i:3" style2="">'+keys.map(function(k){
      return '<button type="button" class="pill'+(state.filter===k?' on':'')+'" data-filter="'+k+'" data-load>'+
        '<span class="lbl">'+esc(p.filters[k])+'</span><span class="wave"></span></button>';
    }).join('')+'<span class="pcount" id="pcount"></span></div>'+
    '<div class="mbar io" style="--i:3;max-width:520px;margin:4px 0 20px" id="filterBar"></div>'+
    '<div class="pgrid" id="pgrid"></div>'+
  '</section>';
}
function appCard(a,i){
  var p=T('projects');
  var chips=T('chips')[a.tag]||[];
  return '<article class="card app io in" style="--i:'+(i%6)+'" data-app="'+a.id+'">'+
    '<div class="top"><span class="mark" data-octa="38"></span>'+
      '<span class="tx"><b>'+esc(a.name)+'</b><span>v'+esc(a.ver)+' · '+esc(a.lic)+'</span></span></div>'+
    '<p>'+esc(T('apps.'+a.id+'.desc'))+'</p>'+
    '<div class="chips">'+chips.map(function(c){return '<span class="chip">'+esc(c)+'</span>';}).join('')+'</div>'+
    '<div class="meta"><span>'+esc(p.progress)+'</span><span>'+a.pct+'%</span></div>'+
    '<div class="mbar" data-prog="'+a.pct+'"></div>'+
    '<div class="foot">'+btn(p.detail,'small ghost','data-detail="'+a.id+'"')+'</div>'+
  '</article>';
}
function paintProjects(){
  var grid=$('#pgrid'); if(!grid) return;
  var list=state.filter==='all'?APPS:APPS.filter(function(a){return a.tag===state.filter;});
  var cnt=$('#pcount');
  if(cnt) cnt.textContent=T('projects.count').replace('{n}',list.length);
  if(!list.length){
    grid.innerHTML='<p class="p" style="grid-column:1/-1;color:var(--ink3)">'+esc(T('projects.empty'))+'</p>';
    return;
  }
  grid.innerHTML=list.map(appCard).join('');
  mountOctas(grid);
  $$('.mbar[data-prog]',grid).forEach(function(el,i){
    var b=new MBar(el,{h:34,stroke:4,num:false,value:0});
    b.to((+el.dataset.prog)/100,900+i*140);
  });
}

/* ---------- view: about ---------- */
function viewAbout(){
  var a=T('about');
  return ''+
  '<section style="padding-top:46px">'+
    '<span class="kicker io" style="--i:0"><span class="dot"></span><span>HEMITCANJ</span></span>'+
    '<h1 class="io" style="--i:1;font-size:clamp(28px,4.6vw,46px);margin:16px 0 12px"><span class="grad">'+esc(a.title)+'</span></h1>'+
    '<p class="p io" style="--i:2">'+esc(a.sub)+'</p>'+
  '</section>'+
  '<section class="about">'+
    '<div>'+
      '<div class="card io" style="--i:0;padding:22px">'+
        '<h3 style="font-size:16px;margin-bottom:12px">'+esc(a.bioTitle)+'</h3>'+
        '<div class="bio">'+a.bio.map(function(t){return '<p class="p">'+esc(t)+'</p>';}).join('')+'</div>'+
      '</div>'+
      '<div class="card io" style="--i:1;margin-top:18px;padding:22px">'+
        '<h3 style="font-size:16px;margin-bottom:14px">'+esc(a.principlesTitle)+'</h3>'+
        '<ul class="bullets">'+a.principles.map(function(t){
          return '<li><span class="oc" data-octa="18"></span><span>'+esc(t)+'</span></li>';
        }).join('')+'</ul>'+
      '</div>'+
      '<div class="card io" style="--i:2;margin-top:18px;padding:22px">'+
        '<h3 style="font-size:16px;margin-bottom:8px">'+esc(a.timelineTitle)+'</h3>'+
        '<div class="timeline">'+a.timeline.map(function(t){
          return '<div class="tl"><span class="y">'+esc(t.y)+'</span><span class="t">'+esc(t.t)+'</span></div>';
        }).join('')+'</div>'+
      '</div>'+
      '<div class="card io" style="--i:3;margin-top:18px;padding:22px">'+
        '<h3 style="font-size:16px;margin-bottom:10px">'+esc(a.privacyTitle)+'</h3>'+
        '<p class="p" style="font-size:13.6px">'+esc(a.privacy)+'</p>'+
        '<div class="mbar" style="margin-top:16px" data-prog="100"></div>'+
      '</div>'+
    '</div>'+
    '<div>'+
      '<div class="card io" style="--i:1;padding:22px;position:sticky;top:104px">'+
        '<h3 style="font-size:16px">'+esc(a.contactTitle)+'</h3>'+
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
        '<p class="note" style="margin-top:12px">'+esc(a.replyNote)+'</p>'+
        '<div class="mbar" id="contactBar" style="margin:16px 0 4px"></div>'+
        '<h4 style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);margin:18px 0 10px">'+esc(a.formTitle)+'</h4>'+
        '<form class="form" id="cform" novalidate>'+
          '<div class="field" id="fName"><label for="inName">'+esc(a.formName)+'</label>'+
            '<input id="inName" type="text" autocomplete="name" placeholder="'+esc(a.formNamePh)+'"></div>'+
          '<div class="field" id="fMsg"><label for="inMsg">'+esc(a.formMsg)+'</label>'+
            '<textarea id="inMsg" placeholder="'+esc(a.formMsgPh)+'"></textarea></div>'+
          '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">'+
            '<button type="submit" class="btn primary" id="sendBtn" data-load>'+
              '<span class="lbl">'+esc(a.send)+'</span><span class="wave"></span></button>'+
            '<span class="okmsg" id="okMsg"><span class="oc" data-octa="18"></span><span id="okText"></span></span>'+
          '</div>'+
          '<p class="note hide" id="formNote"></p>'+
        '</form>'+
      '</div>'+
    '</div>'+
  '</section>';
}

/* ============================================================
   ROUTER · fade out → curved loader → fade in (渐入渐切)
   ============================================================ */
var VIEWS={'/home':viewHome,'/projects':viewProjects,'/about':viewAbout};
var routeBar=null, viewEl=$('#view'), rloader=$('#rloader');

function bindView(route){
  if(route==='/home'){
    var hb=$('#heroBar');
    if(hb){ var b=new MBar(hb,{h:42,stroke:5,num:true,value:0}); b.to(0.99,2000); }
  }
  if(route==='/projects'){
    paintProjects();
    var fb=$('#filterBar');
    if(fb){ var f=new MBar(fb,{h:30,stroke:4,indet:true,flow:1.1}); }
  }
  if(route==='/about'){
    var cb=$('#contactBar');
    if(cb){ var c=new MBar(cb,{h:34,stroke:4,num:true,value:0}); c.to(1,1600); }
    mountOctas();
  }
  mountOctas();
  observeReveal();
}

function reveal(){
  $$('.io').forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.top<window.innerHeight*0.92) el.classList.add('in');
  });
}
var io=null;
function observeReveal(){
  if(io) io.disconnect();
  if(!('IntersectionObserver' in window)){ reveal(); return; }
  io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{rootMargin:'0px 0px -8% 0px',threshold:0.06});
  $$('.io:not(.in)').forEach(function(el){ io.observe(el); });
  requestAnimationFrame(reveal);
}

function setRoute(route){
  state.route=route;
  $$('.nlink').forEach(function(a){ a.classList.toggle('on',a.dataset.nav===route); });
}

function navigate(route,opt){
  opt=opt||{};
  if(!VIEWS[route]) route='/home';
  if(state.busy&&!opt.boot) return Promise.resolve();
  state.busy=true;
  var out=opt.boot?0:260;
  var cut=opt.boot?0:520;

  if(!opt.boot) viewEl.classList.add('leaving');
  return sleep(out).then(function(){
    if(!opt.boot){ rloader.classList.add('on'); routeBar.to(0.15,420); }
    return sleep(opt.boot?0:120);
  }).then(function(){
    setRoute(route);
    if(location.hash!=='#'+route&&!opt.boot){ try{history.replaceState(null,'','#'+route);}catch(e){location.hash='#'+route;} }
    viewEl.innerHTML=VIEWS[route]();
    viewEl.classList.remove('leaving');
    if(!RM){ viewEl.classList.remove('entering'); void viewEl.offsetWidth; viewEl.classList.add('entering'); }
    bindView(route);
    if(!opt.boot){ routeBar.to(1,420); return sleep(cut); }
  }).then(function(){
    rloader.classList.remove('on');
    return sleep(opt.boot?0:260);
  }).then(function(){ state.busy=false; scrollToTopIfLeaving(); });
}
function scrollToTopIfLeaving(){ if(state._needTop){ window.scrollTo({top:0,behavior:RM?'auto':'smooth'}); state._needTop=false; } }

/* ---------- header / nav / language ---------- */
function paintHeader(){
  $('#brandTag').textContent=T('brand.tag');
  var _bt=$('#bootTip'); if(_bt) _bt.textContent=T('boot.tip');
  $('#langTitle').textContent=T('langTitle');
  $('#routeText').textContent=T('boot.loading');
  $('#footLine').textContent=T('footer.line');
  $('#footRights').textContent=T('footer.rights');
  var nav=$('#navLinks');
  nav.innerHTML=[['/home','nav.home'],['/projects','nav.projects'],['/about','nav.about']].map(function(m){
    return '<button type="button" class="nlink" data-nav="'+m[0]+'" data-load>'+
      '<span class="lbl">'+esc(T(m[1]))+'</span><span class="wave"></span></button>';
  }).join('');
  $$('.nlink',nav).forEach(function(b){
    b.addEventListener('click',function(){
      if(b.dataset.nav===state.route) return;
      state._needTop=true;
      loadButton(b,300).then(function(){ location.hash='#'+b.dataset.nav; });
    });
  });
  $('#langItems').innerHTML=LANGS.map(function(l){
    return '<button type="button" class="langitem'+(l.code===state.lang?' on':'')+'" data-lang="'+l.code+'" role="menuitem">'+
      '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">'+
      '<path d="M4 12.6l5 5L20 6.6"/></svg>'+
      '<span class="nm">'+esc(l.native)+'<small>'+esc(l.sub)+'</small></span></button>';
  }).join('');
  var cur=LANGS.filter(function(l){return l.code===state.lang;})[0]||LANGS[0];
  $('#langCur').textContent=cur.native;
  $$('.langitem').forEach(function(b){
    b.addEventListener('click',function(){
      $('#langMenu').classList.remove('on');
      $('#langBtn').setAttribute('aria-expanded','false');
      if(b.dataset.lang!==state.lang) setLang(b.dataset.lang);
    });
  });
  setRoute(state.route);
}

function setLang(code){
  if(!D[code]) return;
  var cv=$('#langCur');
  cv.classList.add('fading');
  return sleep(240).then(function(){
    state.lang=code;
    document.documentElement.lang=code;
    localStorage.setItem('hcj.lang',code);
    cv.textContent=(LANGS.filter(function(l){return l.code===code;})[0]||{}).native;
    cv.classList.remove('fading');
    viewEl.classList.add('leaving');
    return sleep(230);
  }).then(function(){
    paintHeader();
    return navigate(state.route);
  });
}

/* ---------- modals ---------- */
function openApp(id){
  var a=APPS.filter(function(x){return x.id===id;})[0]; if(!a) return;
  var p=T('projects'), chips=T('chips')[a.tag]||[];
  $('#sheet').innerHTML=
    '<div class="mtop"><span class="mark" data-octa="46"></span>'+
      '<span class="tx"><b>'+esc(a.name)+'</b><span>'+esc(a.repo)+'</span></span>'+
      '<button type="button" class="iconbtn" data-close aria-label="'+esc(p.close)+'">✕</button></div>'+
    '<p class="p" style="font-size:14px">'+esc(T('apps.'+a.id+'.desc'))+'</p>'+
    '<div class="kv">'+
      '<div><span class="k">'+esc(p.version)+'</span><span class="v">v'+esc(a.ver)+'</span></div>'+
      '<div><span class="k">'+esc(p.license)+'</span><span class="v">'+esc(a.lic)+'</span></div>'+
      '<div><span class="k">'+esc(p.progress)+'</span><span class="v">'+a.pct+'%</span></div>'+
    '</div>'+
    '<div class="mbar" id="modalBar" data-prog="'+a.pct+'"></div>'+
    '<h4>'+esc(p.features)+'</h4>'+
    '<div class="chips" style="display:flex;gap:7px;flex-wrap:wrap">'+
      chips.map(function(c){return '<span class="chip">'+esc(c)+'</span>';}).join('')+'</div>'+
    '<h4>'+esc(p.changelog)+'</h4>'+
    '<p class="p" style="font-size:13.4px">v'+esc(a.ver)+' · '+esc(p.update)+'</p>'+
    '<div class="mbar" id="modalBar2" style="margin-top:10px"></div>'+
    '<div class="acts">'+btn(p.download,'primary','data-dl="1"')+btn(p.close,'ghost','data-close="1"')+'</div>'+
    '<p class="note hide" id="dlNote">'+esc(p.downloadDone)+'</p>';
  $('#modal').classList.add('on');
  document.body.style.overflow='hidden';
  mountOctas($('#sheet'));
  var mb=$('#modalBar');
  if(mb){ var b1=new MBar(mb,{h:38,stroke:5,num:true,value:0}); setTimeout(function(){b1.to(a.pct/100,1100);},180); }
  var mb2=$('#modalBar2');
  if(mb2) new MBar(mb2,{h:24,stroke:3,indet:true,flow:1.3});
}
function closeModal(){
  $('#modal').classList.remove('on');
  document.body.style.overflow='';
}

/* ---------- scroll reading bar + to-top ---------- */
var readBar=null, toTop=$('#toTop');
function onScroll(){
  var st=window.pageYOffset||document.documentElement.scrollTop;
  var max=(document.documentElement.scrollHeight-window.innerHeight)||1;
  if(readBar) readBar.setNow(clamp(st/max,0,1));
  toTop.classList.toggle('on',st>420);
  if(!io) reveal();                               // IntersectionObserver handles reveal in modern browsers
}

/* ============================================================
   BOOT
   ============================================================ */
function boot(){
  document.documentElement.lang=state.lang;
  paintHeader();
  new Octa($('#brandMark'),{speed:1.5,spin:0.5});
  new Octa($('#bootMark'),{speed:1.1,spin:0.28});
  new Octa($('#routeMark'),{speed:1.9,spin:0.9});
  new Octa($('#toastMark'),{speed:1.6,spin:0.6});
  new Octa($('.mark',toTop),{speed:1.7,spin:0.7});
  new MBar($('#bootBar'),{h:40,stroke:5,num:true,value:0});
  routeBar=new MBar($('#routeBar'),{h:26,stroke:4,indet:true,flow:1.6});
  readBar=new MBar($('#readBar'),{h:22,stroke:3,num:false,value:0,noDot:true});
  mountOctas();

  navigate('/home',{boot:true}).then(function(){
    var bb=$('#bootBar .mb-num');
    var bar=bars.filter(function(x){return x.host.id==='bootBar';})[0];
    if(bar) bar.to(1,1150);
    return sleep(1350);
  }).then(function(){
    $('#boot').classList.add('off');
    setTimeout(function(){ var b=$('#boot'); if(b) b.parentNode.removeChild(b); },800);
    state.booted=true;
  });

  /* delegated interactions */
  document.addEventListener('click',function(e){
    var go=e.target.closest('[data-go]');
    if(go){ e.preventDefault(); var g=go.closest('.btn'); loadButton(g,480).then(function(){ location.hash='#'+go.dataset.go; state._needTop=true; }); return; }

    var f=e.target.closest('[data-filter]');
    if(f){
      if(f.classList.contains('on')) return;
      loadButton(f,460).then(function(){
        state.filter=f.dataset.filter;
        $$('.pill').forEach(function(x){ x.classList.toggle('on',x===f); });
        var grid=$('#pgrid');
        if(grid){ grid.style.transition='opacity .38s var(--ease)'; grid.style.opacity='0'; }
        paintProjects();
        if(grid){ requestAnimationFrame(function(){ grid.style.transition='opacity .55s var(--ease)'; grid.style.opacity='1'; }); }
      });
      return;
    }

    var d=e.target.closest('[data-detail]');
    if(d){ loadButton(d,420).then(function(){ openApp(d.dataset.detail); }); return; }

    if(e.target.closest('[data-close]')){ closeModal(); return; }

    var dl=e.target.closest('[data-dl]');
    if(dl){
      loadButton(dl,520).then(function(){
        var note=$('#dlNote');
        var mb=$('#modalBar2');
        var bar=bars.filter(function(x){return mb&&x.host===mb;})[0];
        dl.classList.add('done');
        $('.lbl',dl).textContent=T('projects.downloading');
        if(bar){ bar.indet=false; bar.to(1,900); }
        setTimeout(function(){
          if(note){ note.classList.remove('hide'); note.classList.add('show'); }
          $('.lbl',dl).textContent=T('projects.download');
          if(bar){ bar.indet=true; bar.value=0; }
          dl.classList.remove('done');
        },1200);
      });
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

    var post=e.target.closest('[data-post]');
    if(post){ toast(T('footer.line').slice(0,28)+' · '+$('.mid b',post).textContent); return; }

    var lb=e.target.closest('#langBtn');
    if(lb){
      var m=$('#langMenu'); var on=m.classList.toggle('on');
      lb.setAttribute('aria-expanded',on?'true':'false');
      if(on){
        var r=lb.getBoundingClientRect();
        m.style.top=Math.round(r.bottom+8)+'px';
        m.style.right=Math.max(12,Math.round(window.innerWidth-r.right))+'px';
      }
      return;
    }
    if(!e.target.closest('.langmenu')){ $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false'); }

    if(e.target.id==='modal'){ closeModal(); }
  });

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ closeModal(); $('#langMenu').classList.remove('on'); }
  });

  document.addEventListener('submit',function(e){
    if(e.target.id!=='cform') return;
    e.preventDefault();
    var name=$('#inName'), msg=$('#inMsg'), btnEl=$('#sendBtn'), note=$('#formNote'), ok=$('#okMsg');
    var bad=!name.value.trim()||!msg.value.trim();
    $('#fName').classList.toggle('bad',!name.value.trim());
    $('#fMsg').classList.toggle('bad',!msg.value.trim());
    if(bad){
      note.textContent=T('about.needField');
      note.classList.remove('hide'); note.classList.add('show');
      return;
    }
    note.classList.add('hide'); note.classList.remove('show');
    var cbar=bars.filter(function(x){return x.host.id==='contactBar';})[0];
    $('.lbl',btnEl).textContent=T('about.sending');
    loadButton(btnEl,700).then(function(){
      if(cbar){ cbar.setNow(0); cbar.to(1,1000); }
      setTimeout(function(){
        $('#okText').textContent=T('about.sent');
        ok.classList.add('show');
        $('.lbl',btnEl).textContent=T('about.send');
        name.value=''; msg.value='';
        setTimeout(function(){ ok.classList.remove('show'); },5200);
      },1050);
    });
  });

  toTop.addEventListener('click',function(){ window.scrollTo({top:0,behavior:RM?'auto':'smooth'}); });
  var scrollQueued=false;
  window.addEventListener('scroll',function(){
    if(scrollQueued) return;
    scrollQueued=true;
    requestAnimationFrame(function(){ scrollQueued=false; onScroll(); });
  },{passive:true});
  window.addEventListener('hashchange',function(){
    var r=(location.hash||'#/home').replace(/^#/,'');
    if(r!==state.route) navigate(r);
  });
  window.addEventListener('resize',function(){ prune(); });

  onScroll();
}
function legacyCopy(text,done){
  var ta=document.createElement('textarea');
  ta.value=text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); done(); }
  catch(err){ toast(T('about.copyFail')); }
  document.body.removeChild(ta);
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();

})();
