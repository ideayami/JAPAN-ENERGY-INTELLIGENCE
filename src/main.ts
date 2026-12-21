import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const TYPES = ['太陽光発電','風力発電','水力発電','地熱発電','バイオマス発電','石炭火力発電','ガス火力発電','石油火力発電','火力発電','原子力発電','廃棄物発電','ディーゼル発電','蓄電池設備','種別未確認'];

const TYPE_INFO: Record<string, { overview: string; confirmed: string; source: string; url: string }> = {
  '太陽光発電': { overview: '太陽の光エネルギーを太陽電池（半導体素子）で電気に変換する発電方法。', confirmed: '2024年度末の国内導入量は7,985万kW。天候や日照で出力が変動し、出力制御が行われる地域もある。FIT・FIP制度の対象5種の一つ。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '風力発電': { overview: '風の力で風車を回し、その回転運動を発電機に伝えて電気を起こす発電方法。陸上と洋上がある。', confirmed: '2025年末の累計導入量は643万kW。FIT認定量（未稼働含む）は2025年度末で1,849万kW。FIT・FIP制度の対象5種の一つ。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '水力発電': { overview: '高いところにある河川等の水を落とし、位置エネルギーで水車を回して発電する。流れ込み式・調整池式・貯水池式・揚水式がある。', confirmed: '2024年度末の設備容量（揚水含む）は5,007万kW、年間発電電力量は826億kWh。FIT・FIP制度の対象5種の一つだが、大規模水力の多くは制度対象外のため下の導入容量は制度対象分のみ。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '地熱発電': { overview: '地下の地熱貯留層から熱水・蒸気を取り出し、タービンを回して発電する方式。', confirmed: 'CO2排出量がほぼゼロで長期間安定的な発電が可能なベースロード電源とされ、日本は世界第3位の地熱資源量を有する。開発には10年超のリードタイム等の課題がある。FIT・FIP制度の対象5種の一つ。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  'バイオマス発電': { overview: '化石エネルギーを除く動植物由来の有機物（バイオマス）をエネルギー源として発電する。廃棄物系と未利用系に大別される。', confirmed: '2024年度末のFIT制度による導入設備容量は746万kW（RPS移行分含む）。原料の長期的・安定的な確保が共通の課題。FIT・FIP制度の対象5種の一つ。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '石炭火力発電': { overview: '石炭を燃焼させて蒸気を作り、タービンを回して発電する火力発電。日本は石炭供給のほぼ全量を輸入に依存している。', confirmed: '2024年度の電気業における石炭消費は約1.1億トンで用途別最大。第7次エネルギー基本計画では、安定供給に必要な火力容量を維持しつつ非効率な石炭火力を中心に発電量を減らす方針。FIT・FIP制度の対象5種（太陽光・風力・水力・地熱・バイオマス）に含まれないため制度対象外。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節／FIT・FIP制度の概要', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  'ガス火力発電': { overview: '天然ガス（主にLNG）を燃料とする火力発電。天然ガスは化石エネルギーの中で燃焼時のCO2排出量が最も少ない。', confirmed: '2024年度の天然ガス消費の54.8%が電力用。輸入分は全量LNGで、輸入割合は98.0%。FIT・FIP制度の対象5種に含まれないため制度対象外。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節／FIT・FIP制度の概要', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '石油火力発電': { overview: '重油等の石油製品を燃料とする火力発電。日本の原油自給率は長らく0.5%未満で、2024年度の原油輸入の中東依存度は95.9%。', confirmed: '石油供給量は石油代替政策・省エネ等で減少傾向。FIT・FIP制度の対象5種に含まれないため制度対象外。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節／FIT・FIP制度の概要', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '火力発電': { overview: '石炭・天然ガス・石油等の燃料を燃やして発電する方式の総称。出典データで燃料種別まで登録されていない施設をこの区分にまとめている。', confirmed: '2023年度の電源構成で火力は68.6%。第7次エネルギー基本計画の2040年度見通しでは火力3〜4割程度で、安定供給に必要な容量を維持しつつ発電量を減らす方針。FIT・FIP制度の対象5種に含まれないため制度対象外。', source: '資源エネルギー庁「第7次エネルギー基本計画」解説（エネこれ）', url: 'https://www.enecho.meti.go.jp/about/special/johoteikyo/energykihonkeikaku2025_02.html' },
  '原子力発電': { overview: 'ウラン燃料の核分裂で得た熱で蒸気を作り発電する。日本で主として採用されているのは軽水炉（BWR・PWR）。', confirmed: '2024年度の発電電力量シェアは9.4%、設備利用率は32.3%。第7次エネルギー基本計画では再エネとともに最大限活用し、2040年度の電源構成で2割程度の見通し。FIT・FIP制度の対象5種に含まれないため制度対象外。', source: '資源エネルギー庁「エネルギー動向（2026年版）」第1章第3節', url: 'https://www.enecho.meti.go.jp/about/energytrends/2026/html/s-1-3.html' },
  '廃棄物発電': { overview: 'ごみ焼却施設で廃棄物の焼却熱から廃熱ボイラで蒸気を作り、蒸気タービンで発電する余熱利用の一形態。', confirmed: '令和6年度末のごみ焼却施設991施設のうち発電設備を有するのは415施設（41.9%）、総発電能力2,289MW、総発電電力量10,448GWh。資源エネルギー庁A表の5区分（太陽光・風力・水力・地熱・バイオマス）に廃棄物発電単独の区分はないため、下の導入容量には含めていない。', source: '環境省「一般廃棄物処理事業実態調査の結果（令和6年度）」', url: 'https://www.env.go.jp/content/000387426.pdf' },
  'ディーゼル発電': { overview: 'ディーゼル機関（内燃機関）で発電機を回して発電する内燃力発電。', confirmed: '海底ケーブルで本土と連系されていない離島では電力需要規模が小さく、ディーゼル発電機等の内燃力発電が主流で、燃料の石油依存により高コスト構造となりやすいと環境省が示している。FIT・FIP制度の対象5種（太陽光・風力・水力・地熱・バイオマス）に含まれないため制度対象外。', source: '環境省「離島における再エネ自給率向上ガイド」（2023年3月作成／2026年3月更新）', url: 'https://www.env.go.jp/content/000392102.pdf' },
  '蓄電池設備': { overview: '電気を蓄えて必要なときに放電する設備で、発電設備ではない。再エネの出力変動対応や需給調整に使われる。', confirmed: '系統用・再エネ併設蓄電池の足下の導入量は64万kW（2025年12月末時点の連系済み量、再エネ併設分は含まない）。発電ではないためFIT・FIP導入容量の対象外。', source: '経済産業省「分散型エネルギーリソースに関する施策の方向性及び具体策」', url: 'https://www.meti.go.jp/shingikai/enecho/denryoku_gas/jisedai_kiban/distributed_energy_wg/pdf/003_02_00.pdf' },
  '種別未確認': { overview: '出典データ（OpenStreetMap・Wikidata）に発電種別の登録がない施設の区分。', confirmed: '施設名だけから種別を推測すると誤分類になるため、種別を特定できていない。個別施設の公式情報で確認できたものから順に正しい種別へ移す。', source: 'OpenStreetMap（ODbL）／Wikidata（CC0）取得データ', url: 'https://www.openstreetmap.org/' },
};

const SOURCES = [
  { name: '再生可能エネルギー事業計画認定情報 情報公表用ウェブサイト（資源エネルギー庁）', url: 'https://www.fit-portal.go.jp/PublicInfoSummary', note: '都道府県別認定・導入量 A表（2026年6月末時点）から、FIT・FIP対象の再エネ導入容量・導入件数（新規認定分＋移行認定分）を当サイトで合算して表示', license: '数値データは出典明記で利用可（政府標準利用規約第2.0版の考え方に準拠）。編集・加工した旨を明記', period: '2026年6月末時点（2026年11月19日公表）', retrieved: '2026年12月20日取得' },
  { name: 'OpenStreetMap（発電施設データ）', url: 'https://www.openstreetmap.org/', note: '日本国内で名称が登録された発電施設（power=plant）1,255件。名称・種別（plant:source）・事業者・出力・開始年を表示。都道府県は座標から判定（Natural Earth都道府県境界、パブリックドメイン）', license: '© OpenStreetMap contributors、ODbL（Open Database License）で出典表示のうえ利用', period: '取得時点の登録内容（稼働状況の項目なし）', retrieved: '2026年12月20日取得' },
  { name: 'Wikidata（発電所データ）', url: 'https://www.wikidata.org/', note: '日本国内の発電所587件。名称・種別・事業者・設備容量・設立年を表示し、OpenStreetMapと重複する193件は統合', license: 'CC0（パブリックドメイン）', period: '取得時点の登録内容（稼働状況の項目なし）', retrieved: '2026年12月20日取得' },
  { name: '資源エネルギー庁', url: 'https://www.enecho.meti.go.jp/', note: 'エネルギー政策・統計（公式リンク）', license: '経済産業省ウェブサイト利用規約：特記がない限り公共データ利用規約（PDL1.0）準拠、出典記載で利用可（2026年12月20日確認）', period: '—', retrieved: 'リンクのみ' },
  { name: '電力広域的運営推進機関（OCCTO）', url: 'https://www.occto.or.jp/', note: '電力需給情報（公式リンク。広域機関システム利用規約を確認したところ、著作物の二次利用はシステム利用目的の範囲内に限られ、一般公開データとしての再配布許諾は確認できなかったため自動取得はしていません）', license: '二次利用は利用目的の範囲内のみ（広域機関システム利用規約、2026年12月20日確認）。リンクのみ', period: '—', retrieved: 'リンクのみ' },
  { name: '統計ダッシュボード（総務省統計局・e-Stat）', url: 'https://dashboard.e-stat.go.jp/', note: '電気・ガス・エネルギー需給の公式統計27指標・12,384件（発電電力量、電力需要量、最終エネルギー消費量、都市ガス販売量、一次エネルギー生産量など。全国・都道府県別、1975〜2024年）。公表済み実績値のみで、推計・予測は含みません。速報値には「速報値」と表示します', license: '公共データ利用規約（PDL1.0）準拠。出典記載で利用可（2026年12月20日確認）', period: '1975〜2024年（指標により異なる）', retrieved: '2026年12月21日再取得（値の変更なし）' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '公的統計（公式リンク）', license: '政府標準利用規約（第2.0版）準拠。出典記載で複製・翻案・商用利用可（2026年12月20日確認）', period: '—', retrieved: 'リンクのみ' },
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
  dataCache = { meta: first.meta, prefectureStats: first.prefectureStats, facilities: parts.flatMap((p) => p.facilities).map((f) => f.t === 'biofuel' ? { ...f, t: 'バイオマス発電' } : f) };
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
        <a href="#/dashboard">需給ダッシュボード</a>
        <a href="#/analysis">地域エネルギー分析</a>
        <a href="#/stats">公式統計データ</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN ENERGY INTELLIGENCE — 全国エネルギー情報・需給・再生可能エネルギー分析ネットワーク</p>
    <p>開発・運用は完全無料です。実測値・推計値・予測値を区別し、出典・対象期間を明示します。出典データにない項目は「未登録」と表示し、数値を推測で補いません。</p>
    <p>発電施設データ：© OpenStreetMap contributors（ODbL）／Wikidata（CC0）。都道府県別導入量：資源エネルギー庁 情報公表用ウェブサイト A表（2026年6月末時点）を加工して作成。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '公開データ・公式発表・利用許諾済みデータを中心に扱います。発電量や電力需給を保証する情報として扱わず、施設の詳細位置（座標）は表示しません。出典データに稼働状況の項目がないため、稼働中かどうかは表示しません。');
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

function downloadCsv(filename: string, header: string[], rows: string[][]): void {
  const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const blob = new Blob(['\uFEFF' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  URL.revokeObjectURL(a.href);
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
      ['12,384件', '公式統計データ（統計ダッシュボード27指標、1975〜2024年）'],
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
      ['需給ダッシュボード', '発電電力量・電力需要の最新実績と前年比、電源別構成、都道府県別導入量上位を一覧', '#/dashboard'],
      ['地域エネルギー分析', '都道府県ごとの再エネ構成比・全国比・登録施設数を比較し、出典付きCSVで保存', '#/analysis'],
      ['公式統計データ', '発電電力量・電力需要・最終エネルギー消費など27指標12,384件を検索', '#/stats'],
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
      const opt = el('option', '', p === '未確認' ? '都道府県判定不可（座標から判定できなかった施設）' : p); opt.value = p; prefSel.append(opt);
    }
    const initialPref = params.get('pref');
    if (initialPref && [...PREFECTURES, '未確認'].includes(initialPref)) prefSel.value = initialPref;
    const typeSel = el('select', 'input');
    typeSel.setAttribute('aria-label', 'エネルギー種別で絞り込み');
    for (const t of ['すべての種別', ...TYPES]) {
      const opt = el('option', '', t); opt.value = t; typeSel.append(opt);
    }
    const initialType = params.get('type');
    if (initialType && TYPES.includes(initialType)) typeSel.value = initialType;
    const capSel = el('select', 'input');
    capSel.setAttribute('aria-label', '設備容量で絞り込み');
    for (const [v, label] of [['', '設備容量：すべて'], ['1', '1 MW以上'], ['10', '10 MW以上'], ['100', '100 MW以上'], ['500', '500 MW以上'], ['1000', '1,000 MW以上'], ['unknown', '設備容量が未登録のみ']]) {
      const opt = el('option', '', label); opt.value = v ?? ''; capSel.append(opt);
    }
    const sortSel = el('select', 'input');
    sortSel.setAttribute('aria-label', '並び順');
    for (const [v, label] of [['name', '都道府県・名称順'], ['mw', '設備容量の大きい順'], ['year', '開始年の新しい順']]) {
      const opt = el('option', '', label); opt.value = v ?? ''; sortSel.append(opt);
    }
    const filters = el('div', 'row filters');
    const csvBtn = el('button', 'button secondary', '絞り込み結果をCSV保存（出典付き）'); csvBtn.type = 'button';
    filters.append(keyword, prefSel, typeSel, capSel, sortSel, csvBtn);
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
        (typeSel.value === 'すべての種別' || f.t.includes(typeSel.value)) &&
        (!capSel.value || (capSel.value === 'unknown' ? f.mw === null : f.mw !== null && f.mw >= Number(capSel.value))));
      if (sortSel.value === 'mw') rows = [...rows].sort((a, b) => (b.mw ?? -1) - (a.mw ?? -1));
      if (sortSel.value === 'year') rows = [...rows].sort((a, b) => (b.y || '0').localeCompare(a.y || '0'));
      summary.textContent = `該当 ${fmt(rows.length)}件（全${fmt(data.facilities.length)}件中）／${fmt(Math.min(shown, rows.length))}件を表示中。設備容量・事業者・開始年が出典データに登録されていない施設は「未登録」と表示します。`;
      list.replaceChildren();
      for (const f of rows.slice(0, shown)) {
        const card = el('article', 'card');
        const link = el('a', 'button secondary', '出典ページを開く');
        link.href = f.u; link.target = '_blank'; link.rel = 'noopener noreferrer';
        const bmBtn = el('button', 'button secondary', 'ブックマークに追加'); bmBtn.type = 'button';
        bmBtn.addEventListener('click', () => {
          const items = loadBookmarks();
          if (items.some((x) => x.title === f.n)) { bmBtn.textContent = '追加済みです'; return; }
          const type = TYPES.find((t) => f.t.includes(t)) ?? '種別未確認';
          items.unshift({ title: f.n, type, note: `${f.p}／出典：${f.s} ${f.u}` });
          localStorage.setItem('japan-energy-intelligence:bookmarks', JSON.stringify(items));
          bmBtn.textContent = '追加しました';
        });
        card.append(el('h3', '', f.n),
          el('p', '', `${f.p === '未確認' ? '都道府県判定不可' : f.p}／${f.t}`),
          el('p', 'meta', `事業者：${f.o || '未登録（出典データに記載なし）'}／設備容量：${f.mw !== null ? `${fmt(f.mw)} MW` : '未登録'}／開始年：${f.y || '未登録'}`),
          el('p', 'meta', `出典：${f.s}（2026年12月20日取得。出典データに稼働状況の項目がないため稼働中かどうかは表示しません）`), link, bmBtn);
        list.append(card);
      }
      if (!rows.length) list.append(el('p', '', '該当する発電施設がありません。条件を変えてお試しください。'));
      more.style.display = rows.length > shown ? '' : 'none';
    };
    csvBtn.addEventListener('click', () => {
      const q = keyword.value.trim();
      const rows = data.facilities.filter((f) =>
        (!q || f.n.includes(q) || f.o.includes(q)) &&
        (prefSel.value === 'すべての都道府県' || f.p === prefSel.value) &&
        (typeSel.value === 'すべての種別' || f.t.includes(typeSel.value)) &&
        (!capSel.value || (capSel.value === 'unknown' ? f.mw === null : f.mw !== null && f.mw >= Number(capSel.value))));
      downloadCsv('japan-energy-facilities.csv',
        ['施設名', '都道府県', '種別', '事業者', '設備容量(MW)', '開始年', '出典', '出典URL', '取得日'],
        rows.map((f) => [f.n, f.p, f.t, f.o || '未登録', f.mw !== null ? String(f.mw) : '未登録', f.y || '未登録', f.s, f.u, '2026年12月20日']));
    });
    for (const ctrl of [keyword, prefSel, typeSel, capSel, sortSel]) {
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
    const csvBtn = el('button', 'button secondary', '47都道府県表をCSV保存（出典付き）'); csvBtn.type = 'button';
    csvBtn.addEventListener('click', () => {
      const nationalKw = data.prefectureStats.reduce((a, x) => a + x.totalKw, 0);
      downloadCsv('japan-energy-prefecture-renewables.csv',
        ['都道府県', '太陽光(kW)', '風力(kW)', '水力(kW)', '地熱(kW)', 'バイオマス(kW)', '合計(kW)', '全国比(%)', '導入件数', '出典', '対象期間', '取得日'],
        data.prefectureStats.map((r) => [r.pref, String(r.solarKw), String(r.windKw), String(r.hydroKw), String(r.geoKw), String(r.biomassKw), String(r.totalKw), (r.totalKw / nationalKw * 100).toFixed(2), String(r.count), '資源エネルギー庁 情報公表用ウェブサイト A表を加工', '2026年6月末時点', '2026年12月20日']));
    });
    filters.append(search, sortSel, csvBtn);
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
      for (const h of ['都道府県', '太陽光', '風力', '水力', '地熱', 'バイオマス', '合計', '全国比', '導入件数', '施設一覧']) {
        headRow.append(el('th', '', h));
      }
      thead.append(headRow);
      const tbody = el('tbody');
      const nationalKw = data.prefectureStats.reduce((a, x) => a + x.totalKw, 0);
      for (const r of rows) {
        const tr = el('tr');
        const link = el('a', '', '見る');
        link.href = `#/search?pref=${encodeURIComponent(r.pref)}`;
        const tdLink = el('td'); tdLink.append(link);
        tr.append(el('td', '', r.pref), el('td', '', manKw(r.solarKw)), el('td', '', manKw(r.windKw)),
          el('td', '', manKw(r.hydroKw)), el('td', '', manKw(r.geoKw)), el('td', '', manKw(r.biomassKw)),
          el('td', '', manKw(r.totalKw)), el('td', '', `${(r.totalKw / nationalKw * 100).toFixed(1)}%`), el('td', '', `${fmt(r.count)}件`), tdLink);
        tbody.append(tr);
      }
      if (!rows.length) {
        const tr = el('tr'); const td = el('td', '', '該当する都道府県がありません。'); td.colSpan = 10; tr.append(td); tbody.append(tr);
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
      const info = TYPE_INFO[type];
      const link = el('a', 'button secondary', '出典ページを開く');
      if (info) { link.href = info.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      card.append(el('h3', '', type),
        el('p', '', info?.overview ?? ''),
        el('p', '', `確認した内容：${info?.confirmed ?? ''}`),
        el('p', '', `登録発電施設：${fmt(count)}件（OpenStreetMap・Wikidata、名称あり）`),
        el('p', 'meta', fitByType[type] !== undefined
          ? `FIT・FIP導入容量 全国：${manKw(fitByType[type])}（2026年6月末時点、資源エネルギー庁A表）`
          : 'FIT・FIP導入容量：この種別は制度対象外のため集計対象に含まれません（理由は上の確認内容のとおり）'),
        el('p', 'meta', `出典：${info?.source ?? ''}／確認日：${type === 'ディーゼル発電' ? '2026年12月22日' : '2026年12月20日'}／確認状態：公式情報で確認`),
        link);
      const searchLink = el('a', 'button secondary', 'この種別の施設を検索');
      searchLink.href = `#/search?type=${encodeURIComponent(type)}`;
      card.append(searchLink);
      grid.append(card);
    }
    page.replaceChildren(el('h1', '', 'エネルギー種別一覧'), notice(), grid,
      el('p', 'meta', '出典：施設件数は© OpenStreetMap contributors（ODbL）・Wikidata（CC0）、2026年12月20日取得。導入容量は資源エネルギー庁 情報公表用ウェブサイトA表（2026年6月末時点）を加工。複数種別にまたがる施設は各々に数えるため、合計は施設総数と一致しません。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

interface StatIndicator { code: string; name: string; cat: string; unit: string; stat: string }
interface StatsData { meta: { retrieved: string; recordCount: number; indicatorCount: number }; indicators: StatIndicator[]; records: Array<[number, string, string, number, number]> }
let statsCache: StatsData | null = null;
async function loadStats(): Promise<StatsData> {
  if (statsCache) return statsCache;
  const res = await fetch('data/stats.json');
  if (!res.ok) throw new Error(`統計データ取得に失敗しました（${res.status}）`);
  statsCache = await res.json() as StatsData;
  return statsCache;
}
const regionName = (code: string) => code === '00000' ? '全国'
  : /^\d{5}$/.test(code) ? (PREFECTURES[Number(code.slice(0, 2)) - 1] ?? code)
  : code === '392' ? '日本（国・地域コード392）' : `国・地域（コード${code}）`;

async function renderStats(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '公式統計データ（電気・ガス・エネルギー需給）'), notice());
  loading(page);
  try {
    const data = await loadStats();
    const indSel = el('select', 'input');
    indSel.setAttribute('aria-label', '統計指標で絞り込み');
    data.indicators.forEach((ind, i) => {
      const opt = el('option', '', `${ind.cat}：${ind.name}（${ind.unit}）`); opt.value = String(i); indSel.append(opt);
    });
    const regSel = el('select', 'input');
    regSel.setAttribute('aria-label', '地域で絞り込み');
    for (const r of ['すべての地域', '全国', ...PREFECTURES]) {
      const opt = el('option', '', r); opt.value = r; regSel.append(opt);
    }
    regSel.value = '全国';
    const filters = el('div', 'row filters');
    const csvBtn = el('button', 'button secondary', '表示中の指標をCSV保存（出典付き）'); csvBtn.type = 'button';
    csvBtn.addEventListener('click', () => {
      const idx = Number(indSel.value);
      const ind = data.indicators[idx];
      if (!ind) return;
      const rows = data.records.filter((r) => r[0] === idx && (regSel.value === 'すべての地域' || regionName(r[1]) === regSel.value))
        .sort((a, b) => a[2].localeCompare(b[2]) || a[1].localeCompare(b[1]));
      const byKey = new Map(data.records.filter((r) => r[0] === idx).map((r) => [`${r[1]}:${r[2]}`, r[3]]));
      downloadCsv('japan-energy-official-stats.csv',
        ['指標', 'カテゴリ', '年', '地域', `値(${ind.unit})`, '前年比(%)', '区分', '出典統計', '出典', '取得日', '利用条件'],
        rows.map((r) => {
          const prev = byKey.get(`${r[1]}:${Number(r[2]) - 1}`);
          const yoy = prev !== undefined && prev !== 0 ? ((r[3] - prev) / Math.abs(prev) * 100).toFixed(2) : '前年データなし';
          return [ind.name, ind.cat, r[2], regionName(r[1]), String(r[3]), yoy,
            r[4] ? '速報値（実績・改定あり得る）' : '実績値', ind.stat,
            '総務省統計局 統計ダッシュボード（e-Stat）', '2026年12月21日', '公共データ利用規約（PDL1.0）準拠'];
        }));
    });
    filters.append(indSel, regSel, csvBtn);
    const summary = el('p', 'meta');
    const wrap = el('div', 'table-wrap');
    const draw = () => {
      const idx = Number(indSel.value);
      const ind = data.indicators[idx];
      if (!ind) return;
      let rows = data.records.filter((r) => r[0] === idx && (regSel.value === 'すべての地域' || regionName(r[1]) === regSel.value));
      rows = [...rows].sort((a, b) => b[2].localeCompare(a[2]) || a[1].localeCompare(b[1]));
      summary.textContent = `該当 ${fmt(rows.length)}件（全${fmt(data.meta.recordCount)}件中）／指標：${ind.name}／単位：${ind.unit}／出典統計：${ind.stat}。公表済み実績値のみで、推計・予測は含みません。前年比は同じ地域の前年実績値から当サイトで計算した参考値です。`;
      const table = el('table', 'data-table');
      const thead = el('thead'); const headRow = el('tr');
      for (const h of ['年', '地域', `値（${ind.unit}）`, '前年比', '区分']) headRow.append(el('th', '', h));
      thead.append(headRow);
      const tbody = el('tbody');
      const byKey = new Map(data.records.filter((r) => r[0] === idx).map((r) => [`${r[1]}:${r[2]}`, r[3]]));
      for (const r of rows.slice(0, 300)) {
        const tr = el('tr');
        const prev = byKey.get(`${r[1]}:${Number(r[2]) - 1}`);
        const yoy = prev !== undefined && prev !== 0 ? `${r[3] >= prev ? '+' : ''}${((r[3] - prev) / Math.abs(prev) * 100).toFixed(1)}%` : '前年データなし';
        tr.append(el('td', '', r[2]), el('td', '', regionName(r[1])),
          el('td', '', fmt(r[3])), el('td', '', yoy), el('td', '', r[4] ? '速報値（実績・改定あり得る）' : '実績値'));
        tbody.append(tr);
      }
      if (!rows.length) {
        const tr = el('tr'); const td = el('td', '', '該当する統計データがありません。地域を変えてお試しください。'); td.colSpan = 5; tr.append(td); tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.replaceChildren(table);
      if (rows.length > 300) wrap.append(el('p', 'meta', `最新300件を表示中（全${fmt(rows.length)}件）。地域で絞り込むと全期間が見られます。`));
    };
    indSel.addEventListener('input', draw);
    regSel.addEventListener('input', draw);
    draw();
    page.replaceChildren(el('h1', '', '公式統計データ（電気・ガス・エネルギー需給）'), notice(),
      el('p', '', `総務省統計局「統計ダッシュボード」の電気・ガス・エネルギー需給カテゴリ全${data.meta.indicatorCount}指標・${fmt(data.meta.recordCount)}件です。発電電力量（電源別）、電力需要量、最終エネルギー消費量、都市ガス販売量、一次エネルギー生産量などを全国・都道府県別に掲載しています。`),
      filters, summary, wrap,
      el('p', 'meta', '出典：総務省統計局 統計ダッシュボード（e-Stat）、2026年12月21日再取得（前回取得時から値の変更なし）。利用条件：公共データ利用規約（PDL1.0）準拠、出典記載で利用可。公表済み実績値のみを掲載し、推計値・予測値は含みません。速報値は改定される場合があります。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

async function renderDashboard(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '需給ダッシュボード（公式統計の最新実績）'), notice());
  loading(page);
  try {
    const [stats, data] = await Promise.all([loadStats(), loadData()]);
    const latest = (idx: number) => {
      const rows = stats.records.filter((r) => r[0] === idx && r[1] === '00000').sort((a, b) => a[2].localeCompare(b[2]));
      const cur = rows[rows.length - 1]; const prev = rows[rows.length - 2];
      return cur ? { ind: stats.indicators[idx], year: cur[2], value: cur[3], yoy: prev && prev[3] !== 0 ? (cur[3] - prev[3]) / Math.abs(prev[3]) * 100 : null } : null;
    };
    const grid = el('div', 'card-grid');
    for (const idx of [1, 10, 2, 3, 5, 6, 7, 4]) {
      const r = latest(idx); if (!r?.ind) continue;
      const card = el('article', 'card stat-card');
      card.append(el('p', 'stat-label', `${r.ind.name}（全国・${r.year}年実績）`),
        el('p', 'stat-value', fmt(r.value)),
        el('p', 'stat-label', `${r.ind.unit}${r.yoy !== null ? `／前年比 ${r.yoy >= 0 ? '+' : ''}${r.yoy.toFixed(1)}%` : ''}`),
        el('p', 'meta', `出典統計：${r.ind.stat}`));
      grid.append(card);
    }
    // 全国の発電電力量・電力需要量の直近10年実績推移（同じ単位だが定義が異なるため別カード）
    const trendCards: HTMLElement[] = [];
    for (const idx of [1, 10]) {
      const ind = stats.indicators[idx];
      if (!ind) continue;
      const rows = stats.records.filter((r) => r[0] === idx && r[1] === '00000')
        .sort((a, b) => a[2].localeCompare(b[2])).slice(-10);
      if (!rows.length) continue;
      const max = Math.max(...rows.map((r) => r[3]));
      const card = el('article', 'card');
      card.append(el('h3', '', `${ind.name}（全国）直近${rows.length}年の実績推移`));
      for (const r of rows) {
        const row = el('div', 'bar-row');
        const bar = el('div', 'bar'); bar.style.width = `${Math.max(r[3] / max * 100, 1)}%`;
        const track = el('div', 'bar-track'); track.append(bar);
        row.append(el('span', 'bar-label', `${r[2]}年`), track,
          el('span', 'bar-value', `${fmt(r[3])}${ind.unit}${r[4] ? '（速報値）' : ''}`));
        card.append(row);
      }
      card.append(el('p', 'meta', `出典統計：${ind.stat}。公表済み実績値のみで、予測ではありません。発電電力量と電力需要量は定義・対象が異なるため、差し引きで需給の過不足を判断しないでください。`));
      trendCards.push(card);
    }
    // 2024年の電源別構成（同じ単位・同じ年の6電源のみ）
    const mixIdx: Array<[number, string]> = [[2, '火力'], [3, '原子力'], [5, '水力'], [6, '太陽光'], [7, '風力'], [4, '地熱']];
    const mix = mixIdx.map(([idx, label]) => {
      const row = stats.records.find((r) => r[0] === idx && r[1] === '00000' && r[2] === '2024');
      return { label, value: row?.[3] ?? 0 };
    }).filter((m) => m.value > 0);
    const mixTotal = mix.reduce((a, m) => a + m.value, 0);
    const mixCard = el('article', 'card');
    mixCard.append(el('h3', '', '2024年 電源別発電電力量の構成（6電源合計に対する割合）'));
    for (const m of mix) {
      const pct = m.value / mixTotal * 100;
      const row = el('div', 'bar-row');
      const bar = el('div', 'bar'); bar.style.width = `${Math.max(pct, 1)}%`;
      const track = el('div', 'bar-track'); track.append(bar);
      row.append(el('span', 'bar-label', m.label), track, el('span', 'bar-value', `${fmt(m.value)}百万kWh（${pct.toFixed(1)}%）`));
      mixCard.append(row);
    }
    mixCard.append(el('p', 'meta', '注：同じ単位（百万kWh）・同じ年（2024年）で揃う6電源の合計に対する割合で、公式の電源構成比ではありません。バイオマス等は単位・対象年が異なるため含めていません。'));
    const top = [...data.prefectureStats].sort((a, b) => b.totalKw - a.totalKw).slice(0, 5);
    const nationalKw = data.prefectureStats.reduce((a, r) => a + r.totalKw, 0);
    const topCard = el('article', 'card');
    topCard.append(el('h3', '', 'FIT・FIP再エネ導入容量 上位5都道府県（2026年6月末時点）'));
    for (const r of top) {
      const pct = r.totalKw / nationalKw * 100;
      const row = el('div', 'bar-row');
      const bar = el('div', 'bar'); bar.style.width = `${Math.max(pct * 4, 2)}%`;
      const track = el('div', 'bar-track'); track.append(bar);
      row.append(el('span', 'bar-label', r.pref), track, el('span', 'bar-value', `${manKw(r.totalKw)}（全国比${pct.toFixed(1)}%）`));
      topCard.append(row);
    }
    const regionsLink = el('a', 'button secondary', '47都道府県表を見る'); regionsLink.href = '#/regions';
    topCard.append(regionsLink);
    page.replaceChildren(el('h1', '', '需給ダッシュボード（公式統計の最新実績）'), notice(),
      el('p', '', '公表済みの公式統計実績値だけを表示します。指標ごとに最新年・単位・出典統計が異なるため、カード同士をそのまま比較・合算しないでください。将来の需給逼迫の判断や発電量の保証には使えません。'),
      grid, ...trendCards, mixCard, topCard,
      el('p', 'meta', '出典：総務省統計局 統計ダッシュボード（e-Stat、2026年12月21日再取得、公共データ利用規約PDL1.0準拠）および資源エネルギー庁 情報公表用ウェブサイトA表（2026年6月末時点）を加工。前年比・割合は当サイトで実績値から計算した参考値です。'));
    root.replaceChildren(page);
  } catch (err) { loadError(page, err); }
}

async function renderAnalysis(): Promise<void> {
  const page = el('section', '');
  page.append(el('h1', '', '地域エネルギー分析（再エネ構成比・全国比）'), notice());
  loading(page);
  try {
    const data = await loadData();
    const nationalKw = data.prefectureStats.reduce((a, r) => a + r.totalKw, 0);
    const facilityCount = new Map<string, number>();
    for (const f of data.facilities) facilityCount.set(f.p, (facilityCount.get(f.p) ?? 0) + 1);
    const sources: Array<[keyof PrefStat, string]> = [['solarKw', '太陽光'], ['windKw', '風力'], ['hydroKw', '水力'], ['geoKw', '地熱'], ['biomassKw', 'バイオマス']];
    const prefSel = el('select', 'input');
    prefSel.setAttribute('aria-label', '都道府県を選択');
    for (const r of [...data.prefectureStats].sort((a, b) => b.totalKw - a.totalKw)) {
      const opt = el('option', '', r.pref); opt.value = r.pref; prefSel.append(opt);
    }
    const csvBtn = el('button', 'button secondary', '47都道府県の構成比をCSV保存（出典付き）'); csvBtn.type = 'button';
    csvBtn.addEventListener('click', () => {
      downloadCsv('japan-energy-prefecture-composition.csv',
        ['都道府県', '合計(kW)', '全国比(%)', '太陽光構成比(%)', '風力構成比(%)', '水力構成比(%)', '地熱構成比(%)', 'バイオマス構成比(%)', '導入件数', '登録発電施設数', '出典', '対象期間', '取得日'],
        data.prefectureStats.map((r) => [r.pref, String(r.totalKw), (r.totalKw / nationalKw * 100).toFixed(2),
          ...sources.map(([k]) => r.totalKw ? ((r[k] as number) / r.totalKw * 100).toFixed(2) : 'データなし'),
          String(r.count), String(facilityCount.get(r.pref) ?? 0),
          '資源エネルギー庁 情報公表用ウェブサイト A表を加工／施設数はOpenStreetMap・Wikidata', '2026年6月末時点', '2026年12月20日']));
    });
    const filters = el('div', 'row filters');
    filters.append(prefSel, csvBtn);
    const detail = el('div', '');
    const draw = () => {
      const r = data.prefectureStats.find((x) => x.pref === prefSel.value);
      if (!r) return;
      const rank = [...data.prefectureStats].sort((a, b) => b.totalKw - a.totalKw).findIndex((x) => x.pref === r.pref) + 1;
      const card = el('article', 'card');
      card.append(el('h3', '', `${r.pref}の再エネ導入構成（FIT・FIP対象、2026年6月末時点）`),
        el('p', '', `合計 ${manKw(r.totalKw)}（全国比${(r.totalKw / nationalKw * 100).toFixed(2)}%、47都道府県中${rank}位）／導入件数 ${fmt(r.count)}件／登録発電施設 ${fmt(facilityCount.get(r.pref) ?? 0)}件（名称登録のある施設のみ）`));
      for (const [k, label] of sources) {
        const kw = r[k] as number;
        const pct = r.totalKw ? kw / r.totalKw * 100 : 0;
        const row = el('div', 'bar-row');
        const bar = el('div', 'bar'); bar.style.width = `${Math.max(pct, kw > 0 ? 1 : 0)}%`;
        const track = el('div', 'bar-track'); track.append(bar);
        row.append(el('span', 'bar-label', label), track,
          el('span', 'bar-value', kw > 0 ? `${manKw(kw)}（構成比${pct.toFixed(1)}%）` : '導入量0（A表に計上なし）'));
        card.append(row);
      }
      card.append(el('p', 'meta', '構成比・全国比・順位は公表実績値から当サイトで計算した参考値です。FIT・FIP対象外の設備（大規模水力の多く等）は含みません。登録発電施設数は名称が登録された施設の件数で、導入件数とは対象が異なります。'));
      const link = el('a', 'button secondary', `${r.pref}の発電施設を検索`); link.href = `#/search?pref=${encodeURIComponent(r.pref)}`;
      card.append(link);
      detail.replaceChildren(card);
    };
    prefSel.addEventListener('input', draw);
    draw();
    page.replaceChildren(el('h1', '', '地域エネルギー分析（再エネ構成比・全国比）'), notice(),
      el('p', '', '都道府県ごとのFIT・FIP再生可能エネルギー導入容量の構成比と全国比を比較できます。将来の導入見通しや需給の判断には使えません。'),
      filters, detail,
      el('p', 'meta', '出典：資源エネルギー庁「再生可能エネルギー事業計画認定情報 情報公表用ウェブサイト」A表（2026年6月末時点、2026年11月19日公表）を加工、2026年12月20日取得。登録発電施設数は© OpenStreetMap contributors（ODbL）・Wikidata（CC0）、2026年12月20日取得。'));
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
    el('p', '', '利用条件が確認できた公開データのみを取り込んでいます。再配布の許諾が確認できなかった情報源（OCCTO）は自動取得せず、公式ページへのリンクに留めています。出典データにない項目は「未登録」と表示し、数値を推測で補いません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージ・クレジットカード登録が必要な構成は採用しません。無料枠を超えた場合は処理を停止・制限します。'),
    el('p', '', 'AIは情報整理・分析・解説の補助に限定します。電力需給の逼迫をAIだけで判断せず、設備の安全性や導入効果、電力料金や投資収益を保証・確定的に予測しません。'),
    el('p', '', '停電・災害情報は公式発表を優先します。重要インフラの機微情報（施設の詳細座標など）は表示しません。実測値・推計値・予測値を区別し、出典データにない項目は「未登録」と明示します。'));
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
  else if (path.startsWith('#/dashboard')) void renderDashboard();
  else if (path.startsWith('#/analysis')) void renderAnalysis();
  else if (path.startsWith('#/stats')) void renderStats();
  else if (path.startsWith('#/sources')) renderSources();
  else if (path.startsWith('#/about')) renderAbout();
  else void renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
