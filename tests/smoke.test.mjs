import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const parts = [1, 2, 3].map((i) => JSON.parse(readFileSync(new URL(`../public/data/energy-${i}.json`, import.meta.url), 'utf8')));
const data = { facilities: parts.flatMap((p) => p.facilities), prefectureStats: parts[0].prefectureStats };
test('実測と未確認の表示がある', () => {
  assert.match(main, /実測値/);
  assert.match(main, /未確認/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /enecho\.meti\.go\.jp/);
  assert.match(main, /occto\.or\.jp/);
  assert.match(main, /fit-portal\.go\.jp/);
});
test('出典と利用条件の表示がある', () => {
  assert.match(main, /OpenStreetMap contributors/);
  assert.match(main, /ODbL/);
  assert.match(main, /CC0/);
  assert.match(main, /2026年6月末時点/);
});
test('実データが組み込まれている', () => {
  assert.ok(data.facilities.length >= 1000, `facilities=${data.facilities.length}`);
  assert.equal(data.prefectureStats.length, 47);
  const totalKw = data.prefectureStats.reduce((a, r) => a + r.totalKw, 0);
  assert.ok(totalKw > 90000000 && totalKw < 100000000, `totalKw=${totalKw}`);
  for (const f of data.facilities.slice(0, 50)) {
    assert.ok(f.n && f.p && f.t && f.u.startsWith('https://'));
  }
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
const stats = JSON.parse(readFileSync(new URL('../public/data/stats.json', import.meta.url), 'utf8'));
test('公式統計データが組み込まれている', () => {
  assert.equal(stats.indicators.length, 27);
  assert.ok(stats.records.length >= 12000, `records=${stats.records.length}`);
  assert.equal(stats.meta.recordCount, stats.records.length);
  assert.match(main, /統計ダッシュボード/);
  assert.match(main, /PDL1\.0/);
});
test('需給ダッシュボードとCSV・前年比がある', () => {
  assert.match(main, /需給ダッシュボード/);
  assert.match(main, /renderDashboard/);
  assert.match(main, /downloadCsv/);
  assert.match(main, /前年比/);
  assert.match(main, /全国比/);
  assert.match(main, /設備容量が未登録のみ/);
  assert.doesNotMatch(main, /需給逼迫を判断します/);
});
test('地域エネルギー分析と国・地域コード表示がある', () => {
  assert.match(main, /地域エネルギー分析/);
  assert.match(main, /renderAnalysis/);
  assert.match(main, /構成比/);
  assert.match(main, /国・地域コード392/);
  assert.match(main, /2026年12月21日再取得/);
  assert.equal(stats.meta.retrieved, '2026-12-21');
});

test('直近10年実績推移・統計CSV・ブックマーク追加・ディーゼル発電がある', () => {
  assert.match(main, /直近\$\{rows\.length\}年の実績推移/);
  assert.match(main, /差し引きで需給の過不足を判断しないでください/);
  assert.match(main, /表示中の指標をCSV保存/);
  assert.match(main, /japan-energy-official-stats\.csv/);
  assert.match(main, /ブックマークに追加/);
  assert.match(main, /ディーゼル発電/);
  assert.match(main, /離島における再エネ自給率向上ガイド/);
  assert.match(main, /f\.t === 'biofuel'/);
});
