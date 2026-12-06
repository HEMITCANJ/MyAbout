/* ============================================================
   HEMITCANJ · personal blog script (vanilla JS, no build step)
   engine: colour drift · octagon⇄digon morph · curved bars
   features: i18n · typing tagline · avatar hero · project entry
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
var AVATAR='https://avatars.githubusercontent.com/u/342811059?v=4&size=64';
var GH='https://github.com/HEMITCANJ';
var ZY='zybedoo.html';
var ZREPO='https://github.com/HEMITCANJ/ZYBEDOO';
var EMAILS=[
  {id:'main', v:'AiBangOS@protonmail.com'},
  {id:'back', v:'wh_a_tian@outlook.com'}
];
var FOOTLINKS=[
  {ic:'github', href:GH},
  {ic:'box',    href:ZY},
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

/* ---------- inline icons (original, stroke 1.8) ---------- */
function svg(inner,vb){return '<svg viewBox="'+(vb||'0 0 24 24')+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';}
var IC={
  repo:     svg('<path d="M12 2 4 6v12l8 4 8-4V6z"/><path d="M4 6l8 4 8-4M12 10v12"/>'),
  tag:      svg('<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z"/><circle cx="8" cy="8" r="1.4"/>'),
  mail:     svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
  arw:      svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  box:      svg('<path d="M12 2 4 6v12l8 4 8-4V6z"/><path d="M4 6l8 4 8-4M12 10v12"/>'),
  github:   svg('<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>')
};

/* ---------- i18n dictionary ---------- */
var D={};

D['zh-CN']={
  brand:{tag:'独立开发者 · 开源'},
  boot:{tip:'HEMITCANJ · 个人博客 · AiBangOS / 作业帮学习机'},
  langTitle:'界面语言',
  nav:[['#home','首页'],['#projects','项目'],['#promise','原则'],['#posts','日志'],['#about','关于']],
  hero:{
    kicker:'个人开发者 · AiBangOS 生态',
    t1:'给学习机做点', t2:'真正趁手的东西',
    type:['全部免费 · 全部开源 · 可自行编译校验','没有广告 · 没有内购 · 不碰学习数据','给学习机做点真正趁手的东西'],
    lead:'我是 HEMITCANJ，一名独立开发者。我为 AiBangOS 与作业帮学习机写应用：全部免费、全部开源、可以自行编译校验，没有广告，没有内购，也不碰任何学习数据。',
    cta1:'浏览项目', cta2:'联系我',
    stats:[['8','开源应用'],['12k+','累计安装'],['100%','源码公开'],['0','广告与内购']]
  },
  marquee:['开源','免费','学习机','AiBangOS','可编译校验','无广告'],
  projects:{
    kicker:'开源项目', title:'正在做的东西', sub:'全部运行在 AiBangOS / 作业帮学习机上，源码可查、可编译、可分发。',
    zy:{
      name:'Z-BEDOO', tag:'图形化 ADB 调试工具',
      desc:'为 AiBangOS / 作业帮学习机打造：无线调试配对、应用管理、系统信息、Intent 跳转、ADB Shell，内置 adb，无需 Root 与 Shizuku。',
      chips:['免 Root','内置 adb','4 种 CPU 架构','免费开源'],
      go:'项目主页', repo:'GitHub 仓库', note:'项目页实时检测最新版本 · 探查全部 Releases 历史'
    }
  },
  promise:{
    kicker:'原则', title:'四条硬性原则', sub:'写在前面，也欢迎逐条监督。',
    items:[
      ['安全可靠','不申请与功能无关的权限，不读取同学的学习数据；每个版本都附构建说明与校验和。',96],
      ['稳定耐用','针对低配学习机做了裁剪：冷启动控制在 1 秒内，长时间挂机不掉帧、不发热。',91],
      ['永久免费','没有会员、没有解锁、没有开屏广告；不想用我的包，可以自己从源码编译。',100],
      ['完全开源','仓库公开、Issue 开放，欢迎审查每一行代码，也欢迎提交补丁与翻译。',98]
    ]
  },
  posts:{
    kicker:'日志', title:'最新日志', sub:'写一点做东西时踩过的坑',
    items:[
      ['工程','把冷启动压到 0.8 秒：一次学习机端的性能复盘','从应用壳、字体加载到首帧绘制，记录一条可复现的优化路径。'],
      ['开源','为什么我把所有项目都换回 MIT','宽松许可换来的协作，远多于传染性条款给我的那点安全感。'],
      ['适配','AiBangOS 上的悬浮窗：能做什么，不该做什么','学习场景里的权限边界，比功能本身更值得想清楚。'],
      ['设计','动态加载不是炫技：渐变、位移与节奏','一套缓慢流动的配色与几何变形，怎样让人安心而不是分心。']
    ],
    stackTitle:'常用技术栈',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  about:{
    kicker:'关于', title:'关于我', sub:'一个人，一台学习机，和一堆公开的仓库。',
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
      ['2024','写出第一个学习机应用：像素词典 v0.1，只为了背单词时少切两次屏。'],
      ['2025','八个应用全部开源，接上 CI 自动构建与签名校验。'],
      ['2026','完成 AiBangOS 新版适配，收到社区提交的第一个外部补丁。']
    ],
    contactTitle:'联系我', contactSub:'合作、报错，或者只是想聊聊学习机，都可以写信。',
    emailMain:'主要邮箱', emailBack:'备用邮箱',
    copy:'复制', copied:'已复制到剪贴板', copyFail:'复制失败，请手动选择',
    replyNote:'通常在 48 小时内回复（学业优先，请见谅）。',
    privacyTitle:'关于隐私',
    privacy:'本站不设 Cookie、不接统计；唯一的外部请求是向 GitHub 接口查询 Z-BEDOO 的版本与下载地址，结果只缓存在你的浏览器本地。'
  },
  footer:{
    line:'HEMITCANJ · 独立开发者 · AiBangOS / 作业帮学习机应用开源站',
    rights:'内容以 CC-BY-4.0 发布 · 代码以各自仓库许可证发布 · 无追踪 · 无 Cookie',
    styleRef:'风格参考', switchRef:'昼夜开关来自',
    cards:[['GitHub 主页','github.com/HEMITCANJ'],['Z-BEDOO 项目','zybedoo.html'],['主要邮箱','AiBangOS@protonmail.com'],['备用邮箱','wh_a_tian@outlook.com']]
  }
};

D['zh-TW']={
  brand:{tag:'獨立開發者 · 開源'},
  boot:{tip:'HEMITCANJ · 個人部落格 · AiBangOS / 作業幫學習機'},
  langTitle:'介面語言',
  nav:[['#home','首頁'],['#projects','專案'],['#promise','原則'],['#posts','日誌'],['#about','關於']],
  hero:{
    kicker:'個人開發者 · AiBangOS 生態',
    t1:'給學習機做點', t2:'真正順手的東西',
    type:['全部免費 · 全部開源 · 可自行編譯驗證','沒有廣告 · 沒有內購 · 不碰學習資料','給學習機做點真正順手的東西'],
    lead:'我是 HEMITCANJ，一名獨立開發者。我為 AiBangOS 與作業幫學習機寫應用：全部免費、全部開源、可自行編譯驗證，沒有廣告、沒有內購，也不碰任何學習資料。',
    cta1:'瀏覽專案', cta2:'聯絡我',
    stats:[['8','開源應用'],['12k+','累計安裝'],['100%','原始碼公開'],['0','廣告與內購']]
  },
  marquee:['開源','免費','學習機','AiBangOS','可編譯驗證','無廣告'],
  projects:{
    kicker:'開源專案', title:'正在做的東西', sub:'全部執行於 AiBangOS / 作業幫學習機，原始碼可查、可編譯、可分發。',
    zy:{
      name:'Z-BEDOO', tag:'圖形化 ADB 調試工具',
      desc:'為 AiBangOS / 作業幫學習機打造：無線調試配對、應用管理、系統資訊、Intent 跳轉、ADB Shell，內建 adb，無需 Root 與 Shizuku。',
      chips:['免 Root','內建 adb','4 種 CPU 架構','免費開源'],
      go:'專案主頁', repo:'GitHub 倉庫', note:'專案頁即時檢測最新版本 · 探查全部 Releases 歷史'
    }
  },
  promise:{
    kicker:'原則', title:'四條硬性原則', sub:'寫在前面，也歡迎逐條監督。',
    items:[
      ['安全可靠','不申請與功能無關的權限，不讀取同學的學習資料；每個版本都附建置說明與校驗碼。',96],
      ['穩定耐用','針對低配學習機做了裁剪：冷啟動控制在 1 秒內，長時間掛機不掉幀、不發熱。',91],
      ['永久免費','沒有會員、沒有解鎖、沒有開屏廣告；不想用我的套件，可自行從原始碼編譯。',100],
      ['完全開源','倉庫公開、Issue 開放，歡迎審查每一行程式碼，也歡迎提交補丁與翻譯。',98]
    ]
  },
  posts:{
    kicker:'日誌', title:'最新日誌', sub:'寫一點做東西時踩過的坑',
    items:[
      ['工程','把冷啟動壓到 0.8 秒：一次學習機端的效能復盤','從應用殼、字型載入到首幀繪製，記錄一條可復現的最佳化路徑。'],
      ['開源','為什麼我把所有專案都換回 MIT','寬鬆授權換來的協作，遠多於傳染性條款給我的那點安全感。'],
      ['適配','AiBangOS 上的懸浮視窗：能做什麼，不該做什麼','學習場景裡的權限邊界，比功能本身更值得想清楚。'],
      ['設計','動態載入不是炫技：漸變、位移與節奏','一套緩慢流動的配色與幾何變形，怎樣讓人安心而不是分心。']
    ],
    stackTitle:'常用技術棧',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  about:{
    kicker:'關於', title:'關於我', sub:'一個人，一台學習機，和一堆公開的倉庫。',
    bioTitle:'我是誰',
    bio:[
      '我是 HEMITCANJ，一名學生時代的獨立開發者。起因很單純：手上的作業幫學習機裝不到順手的小工具，於是自己寫——先是詞典，然後是檔案管理，再乾脆寫了個桌面。',
      '這些應用全部開源、全部免費。建置腳本、依賴清單、發布說明都放在倉庫裡，任何人都能複現我發布的每一個套件，並比對校驗碼。',
      '我不做內購，不做廣告，不蒐集學習資料。如果某個功能確實需要更高的權限，我會在 README 裡寫清楚為什麼要，以及不用它會怎樣。'
    ],
    principlesTitle:'我會堅持的事',
    principles:[
      '任何應用都不申請與功能無關的權限，移除後不留殘餘檔案。',
      '每個版本都有可復現的建置腳本與 SHA-256 校驗碼。',
      'Bug 與安全回饋優先處理，48 小時內一定回覆。'
    ],
    timelineTitle:'一點軌跡',
    timeline:[
      ['2024','寫出第一個學習機應用：像素詞典 v0.1，只為了背單字時少切兩次螢幕。'],
      ['2025','八個應用全部開源，接上 CI 自動建置與簽章驗證。'],
      ['2026','完成 AiBangOS 新版適配，收到社群提交的第一個外部補丁。']
    ],
    contactTitle:'聯絡我', contactSub:'合作、報錯，或只是想聊聊學習機，都可以寫信。',
    emailMain:'主要信箱', emailBack:'備用信箱',
    copy:'複製', copied:'已複製到剪貼簿', copyFail:'複製失敗，請手動選取',
    replyNote:'通常於 48 小時內回覆（學業優先，請見諒）。',
    privacyTitle:'關於隱私',
    privacy:'本站不設 Cookie、不接統計；唯一的外部請求是向 GitHub 介面查詢 Z-BEDOO 的版本與下載位址，結果只快取在你的瀏覽器本機。'
  },
  footer:{
    line:'HEMITCANJ · 獨立開發者 · AiBangOS / 作業幫學習機應用開源站',
    rights:'內容以 CC-BY-4.0 發布 · 程式碼以各自倉庫授權發布 · 無追蹤 · 無 Cookie',
    styleRef:'風格參考', switchRef:'晝夜開關來自',
    cards:[['GitHub 主頁','github.com/HEMITCANJ'],['Z-BEDOO 專案','zybedoo.html'],['主要信箱','AiBangOS@protonmail.com'],['備用信箱','wh_a_tian@outlook.com']]
  }
};

D['en']={
  brand:{tag:'Indie dev · Open source'},
  boot:{tip:'HEMITCANJ · personal blog · AiBangOS / Zuoyebang study machines'},
  langTitle:'Interface language',
  nav:[['#home','Home'],['#projects','Projects'],['#promise','Principles'],['#posts','Notes'],['#about','About']],
  hero:{
    kicker:'Solo developer · AiBangOS ecosystem',
    t1:'Small tools your', t2:'study machine deserves',
    type:['Free and open source, reproducible builds','No ads, no IAP, no study data collected','Small tools your study machine deserves'],
    lead:'I am HEMITCANJ, an independent developer. I write apps for AiBangOS and Zuoyebang study machines: free and open source, reproducible builds, no ads, no in-app purchases, and no study data ever leaves the device.',
    cta1:'See the projects', cta2:'Contact me',
    stats:[['8','open apps'],['12k+','installs'],['100%','source public'],['0','ads & IAP']]
  },
  marquee:['Open source','Free','Study machine','AiBangOS','Reproducible','No ads'],
  projects:{
    kicker:'Projects', title:'What I am building', sub:'Everything runs on AiBangOS / Zuoyebang study machines. Inspect, build, redistribute.',
    zy:{
      name:'Z-BEDOO', tag:'A graphical ADB toolkit',
      desc:'Built for AiBangOS / Zuoyebang study machines: wireless pairing, app manager, system info, Intent jumps and an ADB shell — bundled adb, no root, no Shizuku.',
      chips:['No root','Bundled adb','4 CPU ABIs','Free & open'],
      go:'Project page', repo:'GitHub repo', note:'Live version check · full release history on the project page'
    }
  },
  promise:{
    kicker:'Principles', title:'Four hard rules', sub:'Stated up front — hold me to every one.',
    items:[
      ['Safe & reliable','No permission that the feature does not need, no reading of classmates\' study data. Every release ships build notes and a checksum.',96],
      ['Stable on weak hardware','Stripped for low-end devices: cold start under one second, no frame drops after hours of uptime.',91],
      ['Free forever','No subscription, no unlock, no splash ad. If you dislike my build, compile it yourself.',100],
      ['Fully open source','Public repositories, open issues. Audit every line, send a patch or a translation.',98]
    ]
  },
  posts:{
    kicker:'Notes', title:'Latest notes', sub:'Things that broke and how they were fixed',
    items:[
      ['Engineering','Cold start down to 0.8 s: a post-mortem on the study machine','From the app shell to font loading and the first frame — one reproducible path.'],
      ['Open source','Why I moved every project back to MIT','The collaboration it buys is worth far more than the comfort of a viral licence.'],
      ['Adaptation','Floating windows on AiBangOS: may vs. should not','Permission boundaries in a study context matter more than the feature itself.'],
      ['Design','Loading animation is not a flex: fade, shift, rhythm','How a slow colour field and a morphing polygon feel calm instead of noisy.']
    ],
    stackTitle:'Usual stack',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  about:{
    kicker:'About', title:'About me', sub:'One person, one study machine, a pile of public repositories.',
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
      ['2024','First study-machine app: Pixel Dictionary v0.1, just to switch screens less while memorising words.'],
      ['2025','All eight apps open sourced, wired to CI with signature checks.'],
      ['2026','Finished adaptation for the new AiBangOS; merged the first external patch.']
    ],
    contactTitle:'Contact', contactSub:'Collaboration, bug reports, or talk about study machines — write away.',
    emailMain:'Primary e-mail', emailBack:'Backup e-mail',
    copy:'Copy', copied:'Copied to clipboard', copyFail:'Copy failed, please select manually',
    replyNote:'Usually answered within 48 hours (coursework comes first).',
    privacyTitle:'On privacy',
    privacy:'No cookies, no analytics. The only external request is the GitHub API lookup for the Z-BEDOO release and its download URL; the result is cached in your browser only.'
  },
  footer:{
    line:'HEMITCANJ · indie developer · open-source apps for AiBangOS / Zuoyebang study machines',
    rights:'Text under CC-BY-4.0 · code under each repository licence · no tracking · no cookies',
    styleRef:'Style inspired by', switchRef:'Day/night switch by',
    cards:[['GitHub','github.com/HEMITCANJ'],['Z-BEDOO project','zybedoo.html'],['Primary e-mail','AiBangOS@protonmail.com'],['Backup e-mail','wh_a_tian@outlook.com']]
  }
};

D['ru']={
  brand:{tag:'Инди-разработчик · Open source'},
  boot:{tip:'HEMITCANJ · личный блог · AiBangOS и учебные планшеты Zuoyebang'},
  langTitle:'Язык интерфейса',
  nav:[['#home','Главная'],['#projects','Проекты'],['#promise','Принципы'],['#posts','Заметки'],['#about','Обо мне']],
  hero:{
    kicker:'Разработчик-одиночка · экосистема AiBangOS',
    t1:'Небольшие инструменты,', t2:'которые нужны планшету',
    type:['Бесплатно и с открытым кодом, воспроизводимые сборки','Без рекламы и покупок, учебные данные не покидают устройство','Небольшие инструменты, которые нужны планшету'],
    lead:'Я HEMITCANJ, независимый разработчик. Я делаю приложения для AiBangOS и учебных планшетов Zuoyebang: бесплатно и с открытым кодом, воспроизводимые сборки, без рекламы и внутренних покупок, учебные данные не покидают устройство.',
    cta1:'Смотреть проекты', cta2:'Связаться',
    stats:[['8','приложений'],['12k+','установок'],['100%','код открыт'],['0','рекламы и покупок']]
  },
  marquee:['Открытый код','Бесплатно','Учебный планшет','AiBangOS','Воспроизводимые сборки','Без рекламы'],
  projects:{
    kicker:'Проекты', title:'Что я делаю', sub:'Всё работает на AiBangOS и учебных планшетах Zuoyebang. Код открыт, собирается, распространяется.',
    zy:{
      name:'Z-BEDOO', tag:'Графическая ADB-утилита',
      desc:'Для AiBangOS / учебных планшетов Zuoyebang: беспроводное сопряжение, пакеты, системная информация, Intent-переходы и ADB shell — adb встроен, без root и Shizuku.',
      chips:['Без root','adb внутри','4 CPU ABI','Бесплатно и открыто'],
      go:'Страница проекта', repo:'Репозиторий', note:'Онлайн-проверка версии · полная история релизов на странице проекта'
    }
  },
  promise:{
    kicker:'Принципы', title:'Четыре жёстких правила', sub:'Заранее и вслух — проверяйте каждое.',
    items:[
      ['Безопасно и надёжно','Никаких разрешений, не нужных функции, никакого доступа к учебным данным. К каждому релизу — инструкция сборки и контрольная сумма.',96],
      ['Стабильно на слабом железе','Оптимизация под бюджетные планшеты: холодный старт меньше секунды, без просадок кадров за долгие часы работы.',91],
      ['Бесплатно навсегда','Ни подписок, ни разблокировок, ни рекламы при запуске. Не подходит мой пакет — соберите из исходников сами.',100],
      ['Полностью открытый код','Публичные репозитории, открытые issues. Проверяйте каждую строку, присылайте патчи и переводы.',98]
    ]
  },
  posts:{
    kicker:'Заметки', title:'Свежие заметки', sub:'О том, что ломалось и как это починили',
    items:[
      ['Инженерия','Холодный старт за 0,8 с: разбор на учебном планшете','От оболочки приложения до загрузки шрифтов и первого кадра — воспроизводимый путь.'],
      ['Open source','Почему я вернул все проекты на MIT','Кооперация от лицензии с приоритетом ценнее того спокойствия, что даёт вирусная.'],
      ['Адаптация','Плавающее окно в AiBangOS: можно и нельзя','Границы разрешений в учебном контексте важнее самой функции.'],
      ['Дизайн','Анимация загрузки — не фокус: затухание, сдвиг, ритм','Как медленный цвет и меняющаяся геометрия успокаивают, а не отвлекают.']
    ],
    stackTitle:'Основной стек',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  about:{
    kicker:'Обо мне', title:'Обо мне', sub:'Один человек, один учебный планшет и десятки открытых репозиториев.',
    bioTitle:'Кто я',
    bio:[
      'Я HEMITCANJ, разработчик-самоучка со студенческих лет. Всё началось просто: на моём планшете Zuoyebang не нашлось удобных мелочей, и я написал их сам — сначала словарь, затем файловый менеджер, потом и весь лаунчер.',
      'Все приложения бесплатны, код открыт. Скрипты сборки, списки зависимостей и примечания к релизам лежат в репозитории: любой может воспроизвести каждый мой пакет и сверить контрольную сумму.',
      'Никаких внутренних покупок, рекламы и сбора учебных данных. Если функции действительно нужно широкое разрешение, я описываю это в README — зачем оно и что будет без него.'
    ],
    principlesTitle:'Что я держу неизменным',
    principles:[
      'Ни одно приложение не просит разрешения, не нужное функции; после удаления не остаётся мусора.',
      'У каждой версии есть воспроизводимая сборка и контрольная сумма SHA-256.',
      'Отчёты об ошибках и безопасности — в приоритете, ответ в течение 48 часов.'
    ],
    timelineTitle:'Немного истории',
    timeline:[
      ['2024','Первое приложение для планшета: Pixel Dictionary v0.1 — чтобы меньше переключать экраны при заучивании слов.'],
      ['2025','Все восемь приложений открыты, подключён CI с проверкой подписи.'],
      ['2026','Завершена адаптация под новую AiBangOS, принят первый внешний патч.']
    ],
    contactTitle:'Связь', contactSub:'Сотрудничество, баги или просто разговор о планшетах — пишите.',
    emailMain:'Основная почта', emailBack:'Запасная почта',
    copy:'Копировать', copied:'Скопировано в буфер', copyFail:'Не удалось, выделите вручную',
    replyNote:'Обычно отвечаю в течение 48 часов (учёба прежде всего).',
    privacyTitle:'О приватности',
    privacy:'Ни cookies, ни статистики. Единственный внешний запрос — к API GitHub за релизом Z-BEDOO и ссылкой на загрузку; результат кэшируется только в вашем браузере.'
  },
  footer:{
    line:'HEMITCANJ · независимый разработчик · открытые приложения для AiBangOS и учебных планшетов Zuoyebang',
    rights:'Текст под CC-BY-4.0 · код под лицензией репозитория · без отслеживания · без cookies',
    styleRef:'Стиль вдохновлён', switchRef:'Переключатель дня и ночи от',
    cards:[['GitHub','github.com/HEMITCANJ'],['Проект Z-BEDOO','zybedoo.html'],['Основная почта','AiBangOS@protonmail.com'],['Запасная почта','wh_a_tian@outlook.com']]
  }
};

D['ja']={
  brand:{tag:'個人開発者 · オープンソース'},
  boot:{tip:'HEMITCANJ · 個人ブログ · AiBangOS と作业帮学習端末'},
  langTitle:'表示言語',
  nav:[['#home','ホーム'],['#projects','プロジェクト'],['#promise','原則'],['#posts','ノート'],['#about','概要']],
  hero:{
    kicker:'個人開発者 · AiBangOS エコシステム',
    t1:'学習端末にもっと', t2:'手に取る道具を',
    type:['すべて無料 · オープンソース · ビルド再現可能','広告も課金もなく、学習データは外に出さない','学習端末にもっと手に取る道具を'],
    lead:'私は HEMITCANJ、独立系の個人開発者です。AiBangOS と作业帮（Zuoyebang）学習端末のアプリを作っています。すべて無料・オープンソースで、ビルドは再現可能。広告もアプリ内課金もなく、学習データは端末から外へ出しません。',
    cta1:'プロジェクトを見る', cta2:'連絡する',
    stats:[['8','公開アプリ'],['12k+','累計インストール'],['100%','ソース公開'],['0','広告と課金']]
  },
  marquee:['オープンソース','無料','学習端末','AiBangOS','ビルド再現可能','広告なし'],
  projects:{
    kicker:'プロジェクト', title:'いま作っているもの', sub:'すべて AiBangOS / 作业帮学習端末で動作。ソースは閲覧・ビルド・再配布可能です。',
    zy:{
      name:'Z-BEDOO', tag:'GUI の ADB デバッグツール',
      desc:'AiBangOS / 作业帮学習端末向け：ワイヤレスペアリング、アプリ管理、システム情報、Intent 跳轉、ADB Shell。adb 内蔵、Root も Shizuku も不要。',
      chips:['Root 不要','adb 内蔵','4 CPU ABI','無料・オープン'],
      go:'プロジェクトページ', repo:'GitHub リポジトリ', note:'プロジェクトページで最新版をライブ確認 · 全リリース履歴を閲覧'
    }
  },
  promise:{
    kicker:'原則', title:'4つの絶対ルール', sub:'先に宣言します。ひとつずつ監督してください。',
    items:[
      ['安全・信頼','機能に関係のない権限は要求せず、同級生の学習データも読みません。各バージョンにビルド手順とチェックサムを添えます。',96],
      ['低スペックでも安定','エントリー機向けにそぎ落としました。コールドスタートは1秒以内、長時間起動してもコマ落ち・発熱なし。',91],
      ['永久に無料','会員も解除課金もスプラッシュ広告もなし。私のパッケージが気に入らなければ、ソースから自分でビルドできます。',100],
      ['完全オープンソース','リポジトリと Issue は公開。すべての行を検証してもらって構いません。パッチも訳文も歓迎です。',98]
    ]
  },
  posts:{
    kicker:'ノート', title:'最新ノート', sub:'作った途中で踏んだ穴の話',
    items:[
      ['エンジニアリング','コールドスタートを0.8秒まで詰めた記録','アプリシェル、フォント読み込み、最初の1フレームまで、再現できる道筋を残します。'],
      ['オープンソース','なぜ全部のプロジェクトを MIT に戻したか','緩いライセンスがもたらす協力は、感染性条項の安心感よりずっと大きい。'],
      ['適合','AiBangOS のフローティング窓：できること・すべきでないこと','学習の場での権限の線引きは、機能そのものより考えどころです。'],
      ['デザイン','ローディングは自慢ではない：フェード、移動、間','ゆっくり流れる配色と幾何変形が、安心感になるかノイズになるか。']
    ],
    stackTitle:'よく使う技術',
    stack:['Kotlin','Jetpack Compose','Rust','TypeScript','Shell','GitHub Actions']
  },
  about:{
    kicker:'概要', title:'私について', sub:'一人、一台の学習端末、そして公開されたリポジトリの数々。',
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
      ['2024','最初の学習端末アプリ、Pixel Dictionary v0.1。単語の暗記中に画面切替を2回減らしたかっただけ。'],
      ['2025','8アプリを全部オープンソース化し、CI での自動ビルドと署名検証を導入。'],
      ['2026','新版 AiBangOS への適配を完了、外部からの初パッチをマージ。']
    ],
    contactTitle:'連絡先', contactSub:'協業もバグ報告も、学習端末の雑談でも、気軽にメールを。',
    emailMain:'メイン メール', emailBack:'サブ メール',
    copy:'コピー', copied:'クリップボードにコピーしました', copyFail:'コピー失敗。手動で選択してください',
    replyNote:'たいてい48時間以内に返信します（学業優先、ご容赦を）。',
    privacyTitle:'プライバシーについて',
    privacy:'Cookie なし、統計なし。外部への通信は GitHub API による Z-BEDOO のリリースとダウンロード先の取得のみで、結果はあなたのブラウザ内にだけキャッシュされます。'
  },
  footer:{
    line:'HEMITCANJ · 個人開発者 · AiBangOS / 作业帮学習端末向けオープンソースアプリ',
    rights:'本文は CC-BY-4.0 · コードは各リポジトリのライセンス · 追跡なし · Cookie なし',
    styleRef:'スタイル参考', switchRef:'昼夜切替スイッチ出典',
    cards:[['GitHub','github.com/HEMITCANJ'],['Z-BEDOO プロジェクト','zybedoo.html'],['メイン メール','AiBangOS@protonmail.com'],['サブ メール','wh_a_tian@outlook.com']]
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
    '<div class="ava-wrap io" style="--i:0"><img class="avatar" src="'+AVATAR+'" alt="HEMITCANJ" width="84" height="84"></div>'+
    kicker(h.kicker)+
    '<h1 class="io" style="--i:1"><span class="l">'+esc(h.t1)+'</span><br><span class="l grad">'+esc(h.t2)+'</span></h1>'+
    '<svg class="squiggle" viewBox="0 0 560 34" aria-hidden="true"><path d="M8 22 C 90 6, 180 32, 272 18 S 452 8, 552 21"/></svg>'+
    '<div class="typeline io" style="--i:2"><span id="typeText"></span><span class="cursor"></span></div>'+
    '<p class="p lead io" style="--i:3">'+esc(h.lead)+'</p>'+
    '<div class="hero-cta io" style="--i:4">'+
      '<a class="btn primary" href="#projects"><span class="lbl">'+IC.repo+esc(h.cta1)+'</span></a>'+
      '<a class="btn rose" href="#about"><span class="lbl">'+IC.mail+esc(h.cta2)+'</span></a>'+
    '</div>'+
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

function projectsHTML(){
  var p=T('projects'), z=p.zy;
  return ''+
  '<section class="sec" id="projects"><div class="wrap">'+
    secHead(p.kicker,esc(p.title),p.sub)+
    '<div class="card io" style="--i:0"><div class="pj">'+
      '<div>'+
        '<span class="kicker"><span class="dot"></span><span>'+esc(z.tag)+'</span></span>'+
        '<h3 class="pj-name grad">'+esc(z.name)+'</h3>'+
        '<p class="p pj-desc">'+esc(z.desc)+'</p>'+
        '<div class="pj-chips">'+z.chips.map(function(c){return '<span class="chip">'+esc(c)+'</span>';}).join('')+'</div>'+
      '</div>'+
      '<div class="pj-acts">'+
        '<a class="btn primary" href="'+ZY+'"><span class="lbl">'+IC.arw+esc(z.go)+'</span></a>'+
        '<a class="btn ghost" href="'+ZREPO+'" target="_blank" rel="noopener"><span class="lbl">'+IC.github+esc(z.repo)+'</span></a>'+
        '<span class="pj-note">'+esc(z.note)+'</span>'+
      '</div>'+
    '</div></div>'+
  '</div></section>';
}

function promiseHTML(){
  var p=T('promise');
  return ''+
  '<section class="sec" id="promise"><div class="wrap">'+
    secHead(p.kicker,esc(p.title),p.sub)+
    '<div class="pgrid">'+p.items.map(function(it,i){
      return '<div class="card pcard io" style="--i:'+(i%4)+'">'+
        '<b>'+esc(it[0])+'</b><p>'+esc(it[1])+'</p>'+
        '<div data-bar="'+clamp(it[2],0,100)+'"></div></div>';
    }).join('')+'</div>'+
  '</div></section>';
}

function postsHTML(){
  var p=T('posts');
  return ''+
  '<section class="sec" id="posts"><div class="wrap">'+
    secHead(p.kicker,esc(p.title),p.sub)+
    '<div class="posts">'+p.items.map(function(it,i){
      return '<div class="card post io" style="--i:'+(i%2)+'">'+
        '<span class="tg">'+esc(it[0])+'</span>'+
        '<b>'+esc(it[1])+'</b><p>'+esc(it[2])+'</p></div>';
    }).join('')+'</div>'+
    '<div class="stackline"><span class="chip">'+esc(p.stackTitle)+'</span>'+
      p.stack.map(function(s){return '<span class="chip">'+esc(s)+'</span>';}).join('')+'</div>'+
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
          '<h3 style="font-size:17px;margin:18px 0 14px">'+esc(a.timelineTitle)+'</h3>'+
          '<div class="tl">'+a.timeline.map(function(r){
            return '<div class="row"><span class="y">'+esc(r[0])+'</span><p>'+esc(r[1])+'</p></div>';
          }).join('')+'</div>'+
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
  $$('.langitem').forEach(function(b){
    b.addEventListener('click',function(){
      $('#langMenu').classList.remove('on');
      $('#langBtn').setAttribute('aria-expanded','false');
      if(b.dataset.lang!==state.lang) setLang(b.dataset.lang);
    });
  });
}

function mountPromiseBars(){
  $$('[data-bar]').forEach(function(el){
    if(el._mb) return;
    var v=clamp(parseInt(el.getAttribute('data-bar'),10)||0,0,100);
    el._mb=new MBar(el,{h:22,stroke:4,num:true});
    el._mb.to(v/100,1200);
  });
}

function render(){
  var viewEl=$('#view');
  viewEl.innerHTML=heroHTML()+marqueeHTML()+projectsHTML()+promiseHTML()+postsHTML()+aboutHTML();
  paintChrome();
  mountOctas();
  mountPromiseBars();
  startTyping();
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
  new Octa($('#toastMark'),{speed:1.6,spin:0.6});
  new Octa($('.mark',$('#toTop')),{speed:1.7,spin:0.7});
  var bb=new MBar($('#bootBar'),{h:40,stroke:5,num:true,value:0});
  readBar=new MBar($('#readBar'),{h:14,stroke:3,num:false,value:0,noDot:true});
  bb.to(1,1150);
  sleep(1350).then(function(){
    $('#boot').classList.add('off');
    setTimeout(function(){ var b=$('#boot'); if(b&&b.parentNode) b.parentNode.removeChild(b); },800);
  });

  /* delegated interactions */
  document.addEventListener('click',function(e){
    if(e.target.closest('#toTop')){ window.scrollTo({top:0,behavior:RM?'auto':'smooth'}); return; }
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
    var lb=e.target.closest('#langBtn');
    if(lb){
      var m=$('#langMenu'); var on=m.classList.toggle('on');
      lb.setAttribute('aria-expanded',on?'true':'false');
      return;
    }
    if(!e.target.closest('.langmenu')){ $('#langMenu').classList.remove('on'); $('#langBtn').setAttribute('aria-expanded','false'); }
  });

  var tg=$('#themeToggle');
  if(tg) tg.addEventListener('change',toggleTheme);

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ $('#langMenu').classList.remove('on'); }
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
