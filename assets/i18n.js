/* 全站多語言（繁體中文（香港）／简体中文／English／日本語）
 * 用法：
 *   <span data-i18n="nav.about">關於我</span>
 *   <input data-i18n-placeholder="contact.name" placeholder="你的名字" />
 *   <a data-i18n-title="nav.github" title="GitHub"></a>
 * 語言選擇會存到 localStorage，亦可用 ?lang=zh-HK|zh-CN|en|ja 強制。
 */
(function () {
  'use strict';

  const DEFAULT = 'zh-HK';

  const DICT = {
    'zh-HK': {
      'home.progressSub': '按完成度排序，持續更新。',
      'home.heroTitle': 'Hi，我是 Thomas',
      'crumbs.home': '首頁',
      'nav.about': '關於我',
      'nav.projects': '作品展示',
      'nav.original': '原創項目',
      'nav.share': '轉載項目',
      'nav.contact': '聯絡方式',
      'nav.github': 'GitHub',
      'nav.home': '首頁',
      'nav.lang': '語言',

      'footer.rights': '保留所有權利',
      'footer.pageSource': '此頁原始碼',
      'footer.siteRepo': '網站倉庫',
      'footer.issues': '回報問題',

      'home.badge': '個人網站 · 持續更新',
      'home.title': 'Thomas Wan',
      'home.lede': '學生、開發者、開源愛好者。這裡放我的原創項目、轉載資源與一些想法。',
      'home.ctaProjects': '看看作品',
      'home.ctaContact': '聯絡我',
      'home.aboutTitle': '關於我',
      'home.projectsTitle': '作品展示',
      'home.progressTitle': '研發進度',
      'home.contactTitle': '聯絡方式',

      'bridge.eyebrow': '子項目 · Userscript',
      'bridge.title': '音頻橋接',
      'bridge.lede': 'OCS 的題庫接口只傳題目、選項、圖片，不會傳音頻。這支 userscript 把聽力題的音頻網址補進題目文字，讓 AI 題庫可以抓取、轉錄、再作答。',
      'bridge.install': '安裝腳本',
      'bridge.back': '← 回題庫項目',
      'bridge.source': '原始碼',
      'bridge.why': '為什麼需要它',
      'bridge.installTitle': '安裝',
      'bridge.platforms': '支援平台',
      'bridge.how': '運作方式',
      'bridge.limits': '限制',
      'bridge.verify': '驗證是否成功'
    },

    'zh-CN': {
      'home.progressSub': '按完成度排序，持续更新。',
      'home.heroTitle': 'Hi，我是 Thomas',
      'crumbs.home': '首页',
      'nav.about': '关于我',
      'nav.projects': '作品展示',
      'nav.original': '原创项目',
      'nav.share': '转载项目',
      'nav.contact': '联系方式',
      'nav.github': 'GitHub',
      'nav.home': '首页',
      'nav.lang': '语言',

      'footer.rights': '保留所有权利',
      'footer.pageSource': '此页源码',
      'footer.siteRepo': '网站仓库',
      'footer.issues': '反馈问题',

      'home.badge': '个人网站 · 持续更新',
      'home.title': 'Thomas Wan',
      'home.lede': '学生、开发者、开源爱好者。这里放我的原创项目、转载资源与一些想法。',
      'home.ctaProjects': '看看作品',
      'home.ctaContact': '联系我',
      'home.aboutTitle': '关于我',
      'home.projectsTitle': '作品展示',
      'home.progressTitle': '研发进度',
      'home.contactTitle': '联系方式',

      'bridge.eyebrow': '子项目 · Userscript',
      'bridge.title': '音频桥接',
      'bridge.lede': 'OCS 的题库接口只传题目、选项、图片，不会传音频。这支 userscript 把听力题的音频网址补进题目文字，让 AI 题库可以抓取、转录、再作答。',
      'bridge.install': '安装脚本',
      'bridge.back': '← 回题库项目',
      'bridge.source': '源码',
      'bridge.why': '为什么需要它',
      'bridge.installTitle': '安装',
      'bridge.platforms': '支持平台',
      'bridge.how': '运作方式',
      'bridge.limits': '限制',
      'bridge.verify': '验证是否成功'
    },

    en: {
      'home.progressSub': 'Ordered by completion — updated as I go.',
      'home.heroTitle': "Hi, I'm Thomas",
      'crumbs.home': 'Home',
      'nav.about': 'About',
      'nav.projects': 'Work',
      'nav.original': 'Projects',
      'nav.share': 'Curated',
      'nav.contact': 'Contact',
      'nav.github': 'GitHub',
      'nav.home': 'Home',
      'nav.lang': 'Language',

      'footer.rights': 'All rights reserved',
      'footer.pageSource': 'Page source',
      'footer.siteRepo': 'Site repo',
      'footer.issues': 'Report an issue',

      'home.badge': 'Personal site · Always building',
      'home.title': 'Thomas Wan',
      'home.lede': 'Student, developer, open-source enthusiast. A home for my projects, curated resources and notes.',
      'home.ctaProjects': 'See my work',
      'home.ctaContact': 'Get in touch',
      'home.aboutTitle': 'About',
      'home.projectsTitle': 'Work',
      'home.progressTitle': 'Progress',
      'home.contactTitle': 'Contact',

      'bridge.eyebrow': 'Sub-project · Userscript',
      'bridge.title': 'Audio Bridge',
      'bridge.lede': 'OCS only sends the question, options and images to the answering backend — never the audio. This userscript injects the listening audio URL into the question text so the AI backend can fetch, transcribe and answer.',
      'bridge.install': 'Install script',
      'bridge.back': '← Back to project',
      'bridge.source': 'Source',
      'bridge.why': 'Why it exists',
      'bridge.installTitle': 'Install',
      'bridge.platforms': 'Supported platforms',
      'bridge.how': 'How it works',
      'bridge.limits': 'Limitations',
      'bridge.verify': 'Verify it works'
    },

    ja: {
      'home.progressSub': '完成度順に並べています。随時更新。',
      'home.heroTitle': 'こんにちは、Thomas です',
      'crumbs.home': 'ホーム',
      'nav.about': '私について',
      'nav.projects': '作品',
      'nav.original': 'オリジナル',
      'nav.share': 'キュレーション',
      'nav.contact': 'お問い合わせ',
      'nav.github': 'GitHub',
      'nav.home': 'ホーム',
      'nav.lang': '言語',

      'footer.rights': 'All rights reserved',
      'footer.pageSource': 'このページのソース',
      'footer.siteRepo': 'サイトのリポジトリ',
      'footer.issues': '問題を報告',

      'home.badge': '個人サイト · 更新中',
      'home.title': 'Thomas Wan',
      'home.lede': '学生、開発者、オープンソース愛好家。オリジナル作品・キュレーション・メモをまとめています。',
      'home.ctaProjects': '作品を見る',
      'home.ctaContact': '連絡する',
      'home.aboutTitle': '私について',
      'home.projectsTitle': '作品',
      'home.progressTitle': '進捗',
      'home.contactTitle': 'お問い合わせ',

      'bridge.eyebrow': 'サブプロジェクト · Userscript',
      'bridge.title': 'オーディオブリッジ',
      'bridge.lede': 'OCS は問題・選択肢・画像しか送らず、音声は送りません。このユーザースクリプトはリスニング音声の URL を問題文に埋め込み、AI 側で取得・文字起こし・回答できるようにします。',
      'bridge.install': 'スクリプトをインストール',
      'bridge.back': '← プロジェクトに戻る',
      'bridge.source': 'ソース',
      'bridge.why': '必要な理由',
      'bridge.installTitle': 'インストール',
      'bridge.platforms': '対応プラットフォーム',
      'bridge.how': '仕組み',
      'bridge.limits': '制限',
      'bridge.verify': '動作確認'
    }
  };

  const LABELS = { 'zh-HK': '繁體中文（香港）', 'zh-CN': '简体中文', en: 'English', ja: '日本語' };

  function detect() {
    const url = new URL(location.href);
    const forced = url.searchParams.get('lang');
    if (forced && DICT[forced]) return forced;
    const saved = localStorage.getItem('lang');
    if (saved && DICT[saved]) return saved;
    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('ja')) return 'ja';
    if (nav === 'zh-cn' || nav.startsWith('zh-hans')) return 'zh-CN';
    if (nav.startsWith('zh')) return 'zh-HK';
    if (nav.startsWith('en')) return 'en';
    return DEFAULT;
  }

  function apply(lang) {
    const dict = DICT[lang] || DICT[DEFAULT];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = dict[el.getAttribute('data-i18n')];
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const v = dict[el.getAttribute('data-i18n-html')];
      if (v) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const v = dict[el.getAttribute('data-i18n-placeholder')];
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const v = dict[el.getAttribute('data-i18n-title')];
      if (v) el.setAttribute('title', v);
    });
    document.documentElement.lang = lang;
    const sel = document.querySelector('.lang-select');
    if (sel) sel.value = lang;
  }

  function buildSwitcher() {
    const ul = document.querySelector('header.site .nav ul');
    if (!ul || ul.querySelector('.lang-item')) return;
    const li = document.createElement('li');
    li.className = 'lang-item';
    const sel = document.createElement('select');
    sel.className = 'lang-select';
    sel.setAttribute('aria-label', 'Language');
    Object.keys(LABELS).forEach((code) => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = LABELS[code];
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      const lang = sel.value;
      localStorage.setItem('lang', lang);
      apply(lang);
      const u = new URL(location.href);
      u.searchParams.set('lang', lang);
      history.replaceState(null, '', u);
    });
    li.appendChild(sel);
    ul.appendChild(li);

    const style = document.createElement('style');
    style.textContent =
      '.lang-select{appearance:none;background:transparent;border:1px solid var(--line,rgba(0,0,0,.12));' +
      'color:inherit;font:inherit;font-size:13px;border-radius:999px;padding:5px 26px 5px 12px;cursor:pointer;' +
      'background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);' +
      'background-position:calc(100% - 14px) 50%,calc(100% - 9px) 50%;background-size:5px 5px,5px 5px;background-repeat:no-repeat}' +
      '.lang-select:focus-visible{outline:2px solid var(--accent,#0071e3);outline-offset:2px}';
    document.head.appendChild(style);
  }

  function start() {
    const lang = detect();
    buildSwitcher();
    apply(lang);
    localStorage.setItem('lang', lang);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
