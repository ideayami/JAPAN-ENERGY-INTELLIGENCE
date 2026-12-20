import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const TYPES = ['太陽光発電','風力発電','水力発電','地熱発電','バイオマス発電','石炭火力発電','ガス火力発電','石油火力発電','火力発電','原子力発電','廃棄物発電','蓄電池設備','種別未確認'];

const SOURCES = [
  { name: '再生可能エネルギー事業計画認定情報 情報公表用ウェブサイト（資源エネルギー庁）', url: 'https://www.fit-portal.go.jp/PublicInfoSummary', note: '都道府県別認定・導入量 A表（2026年6月末時点）から、FIT・FIP対象の再エネ導入容量・導入件数（新規認定分＋移行認定分）を当サイトで合算して表示', license: '数値データは出典明記で利用可（政府標準利用規約第2.0版の考え方に準拠）。編集・加工した旨を明記', period: '2026年6月末時点（2026年11月19日公表）', retrieved: '2026年12月20日取得' },
  { name: 'OpenStreetMap（発電施設データ）', url: 'https://www.openstreetmap.org/', note: '日本国内で名称が登録された発電施設（power=plant）1,255件。名称・種別（plant:source）・事業者・出力・開始年を表示。都道府県は座標から判定（Natural Earth都道府県境界、パブリックドメイン）', license: '© OpenStreetMap contributors、ODbL（Open Database License）で出典表示のうえ利用', period: '取得時点の登録内容（稼働状況は未確認）', retrieved: '2026年12月20日取得' },
  { name: 'Wikidata（発電所データ）', url: 'https://www.wikidata.org/', note: '日本国内の発電所587件。名称・種別・事業者・設備容量・設立年を表示し、OpenStreetMapと重複する193件は統合', license: 'CC0（パブリックドメイン）', period: '取得時点の登録内容（稼働状況は未確認）', retrieved: '2026年12月20日取得' },
  { name: '資源エネルギー庁', url: 'https://www.enecho.meti.go.jp/', note: 'エネルギー政策・統計（公式リンク）', license: '公式ページで確認', period: '—', retrieved: 'リンクのみ' },
  { name: '電力広域的運営推進機関（OCCTO）', url: 'https://www.occto.or.jp/', note: '電力需給情報（公式リンク。利用条件未確認のため自動取得はしていません）', license: '未確認のためリンクのみ', period: '—', retrieved: 'リンクのみ' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '公的統計（公式リンク）', license: '公式ページで確認', period: '—', retrieved: 'リンクのみ' },
];

interface Facility { n: string; p: string; t: string; o: string; mw: number | null; y: string; s: string; u: string }
interface PrefStat { pref: string; solarKw: number; windKw: number; hydroKw: number; geoKw: number; biomassKw: number; totalKw: number; count: number }
interface EnergyData { meta: { retrieved: string; facilityCount: number }; facilities: Facility[]; prefectureStats: PrefStat[] }
interface Bookmark { title: string; type: string; note: string }

let dataCache: EnergyData | null = null;
async function loadData(): Promise<EnergyData> {
  if (dataCache) return dataCache;
  const parts = await Promise.all([1, 2, 3].map(async (i) => {
    const res = await fetch(`data/energy-${i}.json`);
    if (!res.ok) throw new Error(`データ取得に失敗しました（${res.status}）`);
    return res.json() as Promise<Partial<EnergyData> & { facilities: Facility[] }>;
  }));
  const first = parts[0];
  if (!first?.meta || !first.prefectureStats) throw new Error('データ形式が不正です');
  dataCache = { meta: first.meta, prefectureStats: first.prefectureStats, facilities: parts.flatMap((p) => p.facilities) };
  return dataCache;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
const fmt = (v: number) => v.toLocaleString('ja-JP');
const manKw = (kw: number) => `${fmt(Math.round(kw / 1000) / 10)}万kW`;

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN ENERGY INTELLIGENCE</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/search">全国発電施設検索</a>
        <a href="#/regions">都道府県別再エネ導入量</a>
        <a href="#/types">エネルギー種別</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN ENERGY INTELLIGENCE — 全国エネルギー情報・需給・再生可能エネルギー分析ネットワーク</p>
    <p>開発・運用は完全無料です。実測値・推計値・予測値を区別し、出典・対象期間を明示します。未確認の項目は「未確認」と表示し、数値を推測で補いません。</p>
    <p>発電施設データ：© OpenStreetMap contributors（ODbL）／Wikidata（CC0）。都道府県別導入量：資源エネルギー庁 情報公表用ウェブサイト A表（2026年6月末時点）を加工して作成。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公開データ・公式発表・利用許諾済みデータを中心に扱います。発電量や電力需給を保証する情報として扱わず、施設の詳細位置（座標）は表示しません。稼働状況は未確認です。');
}
function loading(page: HTMLElement): void {
  page.append(el('p', '', '実データを読み込んでいます…'));
  root.replaceChildren(page);
}
function loadError(page: HTMLElement, err: unknown): void {
  page.replaceChildren(el('h1', '', 'データ読み込みエラー'),
    el('p', '', `実データを取得できませんでした（${err instanceof Error ? err.message : '不明なエラー'}）。時間をおいて再読み込みしてください。`));
  root.replaceChildren(page);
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
    card.append(el('h3', '', source.name), el('p', '', source.note),
      el('p', 'meta', `対象期間：${source.period}／${source.retrieved}`),
      el('p', 'meta', `利用条件：${source.license}`), link);
    grid.append(card);
  }
  return grid;
}

async function renderHome(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国のエネルギー情報を横断検索'), notice());
  loading(page);
  try {
    const data = await loadData();
    const totalKw = data.prefectureStats.reduce((a, r) => a + r.totalKw, 0);
    const totalCount = data.prefectureStats.reduce((a, r) => a + r.count, 0);
    const stats = el('div', 'card-grid');
    const statCards: Array<[string, string]> = [
      [`${fmt(data.facilities.length)}件`, '登録発電施設（OpenStreetMap・Wikidata、名称あり）'],
      [manKw(totalKw), 'FIT・FIP再エネ導入容量 全国合計（2026年6月末時点）'],
      [`${fmt(totalCount)}件`, 'FIT・FIP再エネ導入件数 全国合計（2026年6月末時点）'],
      ['47都道府県', '都道府県別導入量（太陽光・風力・水力・地熱・バイオマス）'],
    ];
    for (const [value, label] of statCards) {
      const card = el('article', 'card stat-card');
      card.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
      stats.append(card);
    }
    const grid = el('div', 'card-grid');
    const cards: Array<[string, string, string]> = [
      ['全国発電施設検索', `実データ${fmt(data.facilities.length)}件を名称・都道府県・種別で検索`, '#/search'],
      ['都道府県別再エネ導入量', '資源エネルギー庁A表（2026年6月末時点）の47都道府県表', '#/regions'],
      ['エネルギー種別一覧', '種別ごとの施設件数と全国導入容量', '#/types'],
      ['ブックマーク', '気になる設備・制度を保存（このブラウザ内）', '#/bookmarks'],
      ['データソース', '出典・取得日・対象期間・利用条件', '#/sources'],
      ['運用方針', '情報品質と無料運用', '#/about'],
    ];
    for (const [title, text, href] of cards) {
      const card = el('article', 'card');
      const link = el('a', 'button secondary', '開く');
      link.href = href;
      card.append(el('h3', '', title), el('p', '', text), link);
      grid.append(card);
    }
    page.replaceChildren(el('h1', '', '日本全国のエネルギー情報を横断検索'), notice(), stats, grid,
      el('p', 'meta', '出典：発電施設は© OpenStreetMap contributors（ODbL）およびWikidata（CC0）、2026年12月20日取得。導入量・導入件数は資源エネルギー庁「再生可能エネルギー事業計画認定情報 情報公表用ウェブサイト」A表（2026年6月末時点、新規認定分＋移行認定分）を当サイトで合算。FIT・FIP対象外の設備（大規模水力の多く等）は導入量に含まれません。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

async function renderSearch(params: URLSearchParams): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '全国発電施設検索'), notice());
  loading(page);
  try {
    const data = await loadData();
    const keyword = el('input', 'input');
    keyword.placeholder = '施設名・事業者名で検索';
    keyword.setAttribute('aria-label', '施設名・事業者名で検索');
    const prefSel = el('select', 'input');
    prefSel.setAttribute('aria-label', '都道府県で絞り込み');
    for (const p of ['すべての都道府県', ...PREFECTURES, '未確認']) {
      const opt = el('option', '', p); opt.value = p; prefSel.append(opt);
    }
    const initialPref = params.get('pref');
    if (initialPref && [...PREFECTURES, '未確認'].includes(initialPref)) prefSel.value = initialPref;
    const typeSel = el('select', 'input');
    typeSel.setAttribute('aria-label', 'エネルギー種別で絞り込み');
    for (const t of ['すべての種別', ...TYPES]) {
      const opt = el('option', '', t); opt.value = t; typeSel.append(opt);
    }
    const sortSel = el('select', 'input');
    sortSel.setAttribute('aria-label', '並び順');
    for (const [v, label] of [['name', '都道府県・名称順'], ['mw', '設備容量の大きい順'], ['year', '開始年の新しい順']]) {
      const opt = el('option', '', label); opt.value = v ?? ''; sortSel.append(opt);
    }
    const filters = el('div', 'row filters');
    filters.append(keyword, prefSel, typeSel, sortSel);
    const summary = el('p', 'meta');
    const list = el('div', 'card-grid');
    const more = el('button', 'button secondary', 'もっと見る');
    more.type = 'button';
    let shown = 100;
    const draw = () => {
      const q = keyword.value.trim();
      let rows = data.facilities.filter((f) =>
        (!q || f.n.includes(q) || f.o.includes(q)) &&
        (prefSel.value === 'すべての都道府県' || f.p === prefSel.value) &&
        (typeSel.value === 'すべての種別' || f.t.includes(typeSel.value)));
      if (sortSel.value === 'mw') rows = [...rows].sort((a, b) => (b.mw ?? -1) - (a.mw ?? -1));
      if (sortSel.value === 'year') rows = [...rows].sort((a, b) => (b.y || '0').localeCompare(a.y || '0'));
      summary.textContent = `該当 ${fmt(rows.length)}件（全${fmt(data.facilities.length)}件中）／${fmt(Math.min(shown, rows.length))}件を表示中。設備容量・事業者・開始年が未登録の施設は「未確認」と表示します。`;
      list.replaceChildren();
      for (const f of rows.slice(0, shown)) {
        const card = el('article', 'card');
        const link = el('a', 'button secondary', '出典ページを開く');
        link.href = f.u; link.target = '_blank'; link.rel = 'noopener noreferrer';
        card.append(el('h3', '', f.n),
          el('p', '', `${f.p}／${f.t}`),
          el('p', 'meta', `事業者：${f.o || '未確認'}／設備容量：${f.mw !== null ? `${fmt(f.mw)} MW` : '未確認'}／開始年：${f.y || '未確認'}`),
          el('p', 'meta', `出典：${f.s}（2026年12月20日取得、稼働状況は未確認）`), link);
        list.append(card);
      }
      if (!rows.length) list.append(el('p', '', '該当する発電施設がありません。条件を変えてお試しください。'));
      more.style.display = rows.length > shown ? '' : 'none';
    };
    for (const ctrl of [keyword, prefSel, typeSel, sortSel]) {
      ctrl.addEventListener('input', () => { shown = 100; draw(); });
    }
    more.addEventListener('click', () => { shown += 100; draw(); });
    draw();
    page.replaceChildren(el('h1', '', '全国発電施設検索'), notice(),
      el('p', '', `OpenStreetMap（名称登録あり）とWikidataから取得した実データ${fmt(data.facilities.length)}件です。名称のない小規模太陽光などは含まれません。都道府県は座標から判定したため、境界付近では実際の所在地と異なる場合があります。`),
      filters, summary, list, more,
      el('p', 'meta', '出典・利用条件：© OpenStreetMap contributors（ODbL）、Wikidata（CC0）。2026年12月20日取得。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

async function renderRegions(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '都道府県別 再生可能エネルギー導入量'), notice());
  loading(page);
  try {
    const data = await loadData();
    const search = el('input', 'input');
    search.placeholder = '都道府県名で検索';
    search.setAttribute('aria-label', '都道府県名で検索');
    const sortSel = el('select', 'input');
    sortSel.setAttribute('aria-label', '並び順');
    for (const [v, label] of [['totalKw', '合計容量の多い順'], ['solarKw', '太陽光の多い順'], ['windKw', '風力の多い順'], ['hydroKw', '水力の多い順'], ['geoKw', '地熱の多い順'], ['biomassKw', 'バイオマスの多い順'], ['count', '導入件数の多い順'], ['pref', '都道府県順']]) {
      const opt = el('option', '', label); opt.value = v ?? ''; sortSel.append(opt);
    }
    const filters = el('div', 'row filters');
    filters.append(search, sortSel);
    const wrap = el('div', 'table-wrap');
    const draw = () => {
      const q = search.value.trim();
      let rows = data.prefectureStats.filter((r) => !q || r.pref.includes(q));
      const key = sortSel.value as keyof PrefStat;
      rows = [...rows].sort((a, b) => key === 'pref'
        ? PREFECTURES.indexOf(a.pref) - PREFECTURES.indexOf(b.pref)
        : (b[key] as number) - (a[key] as number));
      const table = el('table', 'data-table');
      const thead = el('thead');
      const headRow = el('tr');
      for (const h of ['都道府県', '太陽光', '風力', '水力', '地熱', 'バイオマス', '合計', '導入件数', '施設一覧']) {
        headRow.append(el('th', '', h));
      }
      thead.append(headRow);
      const tbody = el('tbody');
      for (const r of rows) {
        const tr = el('tr');
        const link = el('a', '', '見る');
        link.href = `#/search?pref=${encodeURIComponent(r.pref)}`;
        const tdLink = el('td'); tdLink.append(link);
        tr.append(el('td', '', r.pref), el('td', '', manKw(r.solarKw)), el('td', '', manKw(r.windKw)),
          el('td', '', manKw(r.hydroKw)), el('td', '', manKw(r.geoKw)), el('td', '', manKw(r.biomassKw)),
          el('td', '', manKw(r.totalKw)), el('td', '', `${fmt(r.count)}件`), tdLink);
        tbody.append(tr);
      }
      if (!rows.length) {
        const tr = el('tr'); const td = el('td', '', '該当する都道府県がありません。'); td.colSpan = 9; tr.append(td); tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.replaceChildren(table);
    };
    search.addEventListener('input', draw);
    sortSel.addEventListener('input', draw);
    draw();
    page.replaceChildren(el('h1', '', '都道府県別 再生可能エネルギー導入量'), notice(),
      el('p', '', 'FIT・FIP制度対象の再生可能エネルギー発電設備の導入容量（買取開始済み）です。新規認定分と移行認定分を当サイトで合算しました。バイオマスはバイオマス比率を考慮した容量です。制度対象外の設備（大規模水力の多く、自家消費など）は含まれません。'),
      filters, wrap,
      el('p', 'meta', '出典：資源エネルギー庁「再生可能エネルギー事業計画認定情報 情報公表用ウェブサイト」A表 都道府県別認定・導入量（2026年6月末時点、2026年11月19日公表）を加工して作成。2026年12月20日取得。利用条件：数値データは出典明記で利用可（政府標準利用規約第2.0版の考え方に準拠）。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

async function renderTypes(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', 'エネルギー種別一覧'), notice());
  loading(page);
  try {
    const data = await loadData();
    const fitByType: Record<string, number> = {
      '太陽光発電': data.prefectureStats.reduce((a, r) => a + r.solarKw, 0),
      '風力発電': data.prefectureStats.reduce((a, r) => a + r.windKw, 0),
      '水力発電': data.prefectureStats.reduce((a, r) => a + r.hydroKw, 0),
      '地熱発電': data.prefectureStats.reduce((a, r) => a + r.geoKw, 0),
      'バイオマス発電': data.prefectureStats.reduce((a, r) => a + r.biomassKw, 0),
    };
    const grid = el('div', 'card-grid');
    for (const type of TYPES) {
      const count = data.facilities.filter((f) => f.t.includes(type)).length;
      const card = el('article', 'card');
      card.append(el('h3', '', type),
        el('p', '', `登録発電施設：${fmt(count)}件（OpenStreetMap・Wikidata、名称あり）`),
        el('p', 'meta', fitByType[type] !== undefined
          ? `FIT・FIP導入容量 全国：${manKw(fitByType[type])}（2026年6月末時点）`
          : 'FIT・FIP導入容量：対象外または未取得（公式情報で確認）'));
      grid.append(card);
    }
    page.replaceChildren(el('h1', '', 'エネルギー種別一覧'), notice(), grid,
      el('p', 'meta', '出典：施設件数は© OpenStreetMap contributors（ODbL）・Wikidata（CC0）、2026年12月20日取得。導入容量は資源エネルギー庁 情報公表用ウェブサイトA表（2026年6月末時点）を加工。複数種別にまたがる施設は各々に数えるため、合計は施設総数と一致しません。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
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

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '利用条件が確認できた公開データのみを取り込んでいます。利用条件が未確認の情報源（OCCTO等）は自動取得せず、公式ページへのリンクに留めています。未取得・未確認の項目はそのまま表示し、数値を推測で補いません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料枠を超えた場合は処理を停止・制限します。'),
    el('p', '', 'AIは情報整理・分析・解説の補助に限定します。電力需給の逼迫をAIだけで判断せず、設備の安全性や導入効果、電力料金や投資収益を保証・確定的に予測しません。'),
    el('p', '', '停電・災害情報は公式発表を優先します。重要インフラの機微情報（施設の詳細座標など）は表示しません。実測値・推計値・予測値を区別し、未確認の項目は「未確認」と明示します。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  const [path = '', query = ''] = hash.split('?');
  const params = new URLSearchParams(query);
  if (path.startsWith('#/search')) void renderSearch(params);
  else if (path.startsWith('#/types')) void renderTypes();
  else if (path.startsWith('#/bookmarks')) renderBookmarks();
  else if (path.startsWith('#/regions')) void renderRegions();
  else if (path.startsWith('#/sources')) renderSources();
  else if (path.startsWith('#/about')) renderAbout();
  else void renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
