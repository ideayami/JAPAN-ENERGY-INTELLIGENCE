#!/usr/bin/env python3
"""統計ダッシュボード（e-Stat）WebAPIから収録27指標を再取得し public/data/stats.json を更新する。
利用条件: 公共データ利用規約（PDL1.0）準拠、出典記載で利用可。
公表済み実績値のみ。値がない地域・年は収録せず、0で埋めない。
実行: python3 scripts/fetch-stats.py
"""
import json
import re
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PATH = ROOT / "public" / "data" / "stats.json"
RETRIEVED = "2026-12-21"
UA = {"User-Agent": "Mozilla/5.0"}


def fetch(url: str) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as res:
        return json.loads(res.read())


def main() -> None:
    data = json.loads(PATH.read_text(encoding="utf-8"))
    indicators = data["indicators"]
    index = {ind["code"]: i for i, ind in enumerate(indicators)}
    codes = [ind["code"] for ind in indicators]
    records: dict[tuple, list] = {}
    for rank in (1, 2, 3):  # 1=国・地域, 2=全国, 3=都道府県
        for start in range(0, len(codes), 5):  # API上限は1回5系列
            chunk = codes[start:start + 5]
            url = ("https://dashboard.e-stat.go.jp/api/1.0/Json/getData?Lang=JP&IndicatorCode="
                   + ",".join(chunk) + f"&RegionalRank={rank}")
            payload = fetch(url)
            root = payload["GET_STATS"]
            status = str(root["RESULT"]["status"])
            if status == "1":
                print(f"rank{rank} {chunk}: 該当データなし")
                continue
            if status != "0":
                raise RuntimeError(f"API status {status}: {root['RESULT']}")
            objs = root["STATISTICAL_DATA"]["DATA_INF"]["DATA_OBJ"]
            if isinstance(objs, dict):
                objs = [objs]
            added = 0
            for obj in objs:
                v = obj["VALUE"]
                code = v["@indicator"]
                idx = index.get(code)
                if idx is None:
                    continue
                # 指標の対象期間表記（FY=年度 / CY=年）に合う系列だけを採用し重複を避ける
                suffix = "FY" if "FY" in indicators[idx].get("from", "") else "CY"
                if suffix not in v["@time"]:
                    continue
                m = re.match(r"(\d{4})", v["@time"])
                text = str(v.get("$", "")).replace(",", "").strip()
                if not m or text == "":
                    continue
                try:
                    value = float(text)
                except ValueError:
                    continue
                region = str(v["@regionCode"])
                if rank == 3 and not re.fullmatch(r"(0[1-9]|[1-3][0-9]|4[0-7])000", region):
                    continue
                if rank == 2 and region != "00000":
                    continue
                key = (idx, region, m.group(1))
                records[key] = [idx, region, m.group(1), value,
                                1 if str(v.get("@isProvisional")) == "1" else 0]
                added += 1
            print(f"rank{rank} {chunk[0]}..: {added}件")
            time.sleep(1.0)
    rows = sorted(records.values(), key=lambda r: (r[0], r[1], r[2]))
    if len(rows) < 10000:
        raise RuntimeError(f"取得件数が少なすぎます: {len(rows)}")
    data["records"] = rows
    data["meta"]["retrieved"] = RETRIEVED
    data["meta"]["recordCount"] = len(rows)
    data["meta"]["indicatorCount"] = len(indicators)
    PATH.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    years = [r[2] for r in rows]
    print(f"完了: {len(indicators)}指標 {len(rows)}件 {min(years)}〜{max(years)}年 取得日{RETRIEVED}")


if __name__ == "__main__":
    main()
