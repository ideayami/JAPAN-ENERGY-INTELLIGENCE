import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const TYPES = ['太陽光発電','風力発電','洋上風力発電','水力発電','小水力発電','地熱発電','バイオマス発電','火力発電','原子力発電に関する公開情報','蓄電池設備','系統用蓄電池','水素関連施設','燃料電池','送電・変電設備の公開情報','省エネルギー','EV・充電設備','その他のエネルギー'];

const SOURCES = [
  { name: '資源エネルギー庁', url: 'https://www.enecho.meti.go.jp/', note: 'エネルギー政策・統計' },
  { name: '電力広域的運営推進機関（OCCTO）', url: 'https://www.occto.or.jp/', note: '電力需給情報' },
  { name: '環境省', url: 'https://www.env.go.jp/', note: '脱炭素・再エネ情報' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '公的統計' },
];

interface Bookmark { title: string; type: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN ENERGY INTELLIGENCE</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/search">全国エネルギー検索</a>
        <a href="#/types">エネルギー種別</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/regions">地域別</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN ENERGY INTELLIGENCE — 全国エネルギー情報・需給・再生可能エネルギー分析ネットワーク</p>
    <p>開発・運用は完全無料です。実測値・推計値・予測値を区別し、出典・対象期間を明示します。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公開データ・公式発表・利用許諾済みデータを中心に扱います。発電量や電力需給を保証する情報として扱わず、非公開施設や重要インフラの位置情報は公開しません。');
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-energy-intelligence:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国のエネルギー情報を横断検索'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['全国エネルギー情報検索', 'エネルギー種別・キーワードで検索', '#/search'],
    ['エネルギー種別一覧', '発電・蓄電・水素・省エネ', '#/types'],
    ['ブックマーク', '気になる設備・制度を保存（このブラウザ内）', '#/bookmarks'],
    ['地域別エネルギー情報', '47都道府県の導入状況', '#/regions'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
    ['運用方針', '情報品質と無料運用', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderSearch(): void {
  const page = el('section', '');
  page.append(el('h1', '', '全国エネルギー情報検索'), notice(),
    el('p', '', '公的データの自動取得は利用条件確認後に段階実装します。現在はエネルギー種別と公式情報へのリンクから探せます。発電設備の稼働状況を推測で断定しません。'));
  const search = el('input', 'input');
  search.placeholder = 'エネルギー種別・キーワードで検索';
  search.setAttribute('aria-label', 'エネルギー種別・キーワードで検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const type of TYPES.filter((t) => !q || t.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', type), el('p', '', '設備・統計情報：未取得（公式ページで確認）'), el('p', 'meta', '出典・取得日・対象期間は公式情報で確認してください。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当するエネルギー種別がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list, sourceCards());
  root.replaceChildren(page);
}

function renderTypes(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'エネルギー種別一覧'), notice());
  const grid = el('div', 'card-grid');
  for (const type of TYPES) {
    const card = el('article', 'card');
    card.append(el('h3', '', type), el('p', '', '設備容量・発電実績は公式情報で確認できた範囲に限って表示します。'));
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・調査メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。非公開施設の詳細位置や設備運用情報は登録しないでください。'));
  const key = 'japan-energy-intelligence:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／種別：${item.type}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '設備・企業・制度の名称';
  const type = el('select', 'input');
  for (const t of TYPES) { const opt = el('option', '', t); opt.value = t; type.append(opt); }
  const note = el('input', 'input'); note.placeholder = 'メモ・出典URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, type, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), type: type.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別エネルギー情報'), notice(),
    el('p', '', '地域間の比較では、集計対象や時間帯、データ定義の違いを明記します。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '発電設備・再エネ導入状況：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '資源エネルギー庁、経済産業省、OCCTO、各一般送配電事業者、各電力会社の公開情報、e-Stat、data.go.jp、国土交通省、環境省、気象庁、NEDO、JSTを優先して調査します。データ取得が認められていない情報源は自動収集しません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料枠を超えた場合は処理を停止・制限します。'),
    el('p', '', 'AIは情報整理・分析・解説の補助に限定します。電力需給の逼迫をAIだけで判断せず、設備の安全性や導入効果、電力料金や投資収益を保証・確定的に予測しません。'),
    el('p', '', '停電・災害情報は公式発表を優先します。重要インフラの機微情報を不用意に公開しません。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/search')) renderSearch();
  else if (hash.startsWith('#/types')) renderTypes();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
