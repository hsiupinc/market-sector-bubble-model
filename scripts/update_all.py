#!/usr/bin/env python3
"""
Unified Daily Market Data Updater for GitHub Actions & Local Refresh.
Fetches 2 years of daily OHLCV via yfinance for BOTH:
  - US Market (SPY, QQQ, 11 GICS Sectors, 38 Subsectors) -> docs/data/us.json
  - Taiwan Market (^TWII, 0050.TW, 12 TWSE Sector Composites, 49 Subsectors) -> docs/data/tw.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys
import time
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import tickers_tw  # noqa: E402
import tickers_us  # noqa: E402

ROOT_DIR = SCRIPT_DIR.parent
DOCS_DATA_DIR = ROOT_DIR / "docs" / "data"


def _rolling_sma(values: list[float], window: int) -> list[float | None]:
    out: list[float | None] = [None] * len(values)
    if len(values) < window:
        return out
    running = sum(values[:window])
    out[window - 1] = running / window
    for i in range(window, len(values)):
        running += values[i] - values[i - window]
        out[i] = running / window
    return out


def _pct_change(current: float, ref: float | None) -> float | None:
    if ref is None or ref == 0:
        return None
    return round(((current - ref) / ref) * 100.0, 2)


def _classify_regime(
    price: float,
    ma5: float | None,
    ma10: float | None,
    ma200: float | None,
) -> str:
    if ma5 is None or ma10 is None or ma200 is None:
        return "Insufficient History"
    above5 = price >= ma5
    above10 = price >= ma10
    above200 = price >= ma200

    if above200 and above10 and above5 and ma5 >= ma10:
        return "Strong Uptrend"
    if above200 and above10 and above5:
        return "Uptrend"
    if above200 and not above5 and above10:
        return "Mild Pullback"
    if above200 and not above5 and not above10:
        return "Dip in Uptrend"
    if not above200 and above5 and above10:
        return "Recovery Bounce"
    if not above200 and (above5 or above10):
        return "Weak Bounce"
    if not above200 and not above10 and not above5 and ma5 <= ma10:
        return "Bearish Breakdown"
    return "Downtrend"


def _compute_metrics(
    item: dict[str, Any],
    rows: list[tuple[str, float, float, float, int]],
) -> dict[str, Any]:
    if len(rows) < 15:
        raise ValueError(f"Too few bars ({len(rows)}) for {item['ticker']}")

    dates = [r[0] for r in rows]
    closes = [r[1] for r in rows]
    highs = [r[2] for r in rows]
    lows = [r[3] for r in rows]
    vols = [r[4] for r in rows]

    ma5_series = _rolling_sma(closes, 5)
    ma10_series = _rolling_sma(closes, 10)
    ma200_series = _rolling_sma(closes, 200)

    latest_date = dates[-1]
    price = closes[-1]
    prev_close = closes[-2] if len(closes) >= 2 else price
    close_5d = closes[-6] if len(closes) >= 6 else closes[0]
    close_1m = closes[-22] if len(closes) >= 22 else closes[0]

    cur_year = latest_date[:4]
    ytd_ref = closes[0]
    for d, c in zip(dates, closes):
        if d[:4] < cur_year:
            ytd_ref = c
        else:
            break

    high_52w = max(highs[-252:])
    low_52w = min(lows[-252:])
    drawdown_52w = round(((price - high_52w) / high_52w) * 100.0, 2) if high_52w else 0.0

    recent_vols = [v for v in vols[-21:-1] if v > 0]
    avg_vol_20 = (sum(recent_vols) / len(recent_vols)) if recent_vols else 0.0
    rel_vol = round(vols[-1] / avg_vol_20, 2) if avg_vol_20 > 0 else 1.0

    ma5 = round(ma5_series[-1], 2) if ma5_series[-1] is not None else None
    ma10 = round(ma10_series[-1], 2) if ma10_series[-1] is not None else None
    ma200 = round(ma200_series[-1], 2) if ma200_series[-1] is not None else None

    hist_start = max(0, len(rows) - 520)
    history = [
        {
            "d": dates[i],
            "c": round(closes[i], 2),
            "ma5": round(ma5_series[i], 2) if ma5_series[i] is not None else None,
            "ma10": round(ma10_series[i], 2) if ma10_series[i] is not None else None,
            "ma200": round(ma200_series[i], 2) if ma200_series[i] is not None else None,
        }
        for i in range(hist_start, len(rows))
    ]

    return {
        **item,
        "date": latest_date,
        "price": round(price, 2),
        "prev_close": round(prev_close, 2),
        "chg_1d": _pct_change(price, prev_close),
        "chg_5d": _pct_change(price, close_5d),
        "chg_1m": _pct_change(price, close_1m),
        "chg_ytd": _pct_change(price, ytd_ref),
        "high_52w": round(high_52w, 2),
        "low_52w": round(low_52w, 2),
        "drawdown_52w": drawdown_52w,
        "ma5": ma5,
        "ma10": ma10,
        "ma200": ma200,
        "dist_ma5": _pct_change(price, ma5),
        "dist_ma10": _pct_change(price, ma10),
        "dist_ma200": _pct_change(price, ma200),
        "above_ma5": bool(ma5 is not None and price >= ma5),
        "above_ma10": bool(ma10 is not None and price >= ma10),
        "above_ma200": bool(ma200 is not None and price >= ma200),
        "ma_regime": _classify_regime(price, ma5, ma10, ma200),
        "volume": vols[-1],
        "rel_vol": rel_vol,
        "history": history,
    }


def _build_composite_rows(
    constituent_tickers: list[str],
    series_map: dict[str, list[tuple[str, float, float, float, int]]],
) -> list[tuple[str, float, float, float, int]]:
    per_ticker_close: dict[str, dict[str, float]] = {}
    per_ticker_vol: dict[str, dict[str, int]] = {}
    all_dates_set: set[str] = set()

    for t in constituent_tickers:
        rows = series_map.get(t)
        if not rows:
            continue
        per_ticker_close[t] = {r[0]: r[1] for r in rows}
        per_ticker_vol[t] = {r[0]: r[4] for r in rows}
        all_dates_set.update(per_ticker_close[t].keys())

    if not per_ticker_close:
        return []

    min_present = max(1, (len(per_ticker_close) + 1) // 2)
    valid_dates = [
        d
        for d in sorted(all_dates_set)
        if sum(1 for cmap in per_ticker_close.values() if d in cmap) >= min_present
    ]
    if len(valid_dates) < 20:
        return []

    idx_level = 100.0
    out: list[tuple[str, float, float, float, int]] = []
    prev_close_by_t: dict[str, float] = {}

    for i, d in enumerate(valid_dates):
        rets: list[float] = []
        total_vol = 0
        for t, cmap in per_ticker_close.items():
            if d in cmap:
                cur_c = cmap[d]
                if t in prev_close_by_t and prev_close_by_t[t] > 0:
                    rets.append((cur_c - prev_close_by_t[t]) / prev_close_by_t[t])
                prev_close_by_t[t] = cur_c
                total_vol += per_ticker_vol[t].get(d, 0)
        if i > 0 and rets:
            idx_level *= 1.0 + (sum(rets) / len(rets))
        out.append((d, idx_level, idx_level, idx_level, total_vol))
    return out


def _fetch_batch_yfinance(tickers: list[str]) -> dict[str, list[tuple[str, float, float, float, int]]]:
    import pandas as pd  # type: ignore
    import yfinance as yf  # type: ignore

    df = yf.download(
        tickers=tickers,
        period="2y",
        interval="1d",
        group_by="ticker",
        auto_adjust=True,
        progress=False,
        threads=True,
    )
    if df is None or df.empty:
        return {}

    out: dict[str, list[tuple[str, float, float, float, int]]] = {}
    is_multi = isinstance(df.columns, pd.MultiIndex)
    for ticker in tickers:
        try:
            sub = df[ticker] if is_multi else df
            if sub is None or sub.empty or "Close" not in sub.columns:
                continue
            sub = sub.dropna(subset=["Close"])
            rows: list[tuple[str, float, float, float, int]] = []
            for idx, r in sub.iterrows():
                c = float(r["Close"])
                if pd.isna(c):
                    continue
                h = float(r["High"]) if "High" in r and not pd.isna(r["High"]) else c
                l = float(r["Low"]) if "Low" in r and not pd.isna(r["Low"]) else c
                v = int(r["Volume"]) if "Volume" in r and not pd.isna(r["Volume"]) else 0
                d_str = idx.strftime("%Y-%m-%d") if hasattr(idx, "strftime") else str(idx)[:10]
                rows.append((d_str, c, h, l, v))
            if rows:
                out[ticker] = rows
        except Exception:
            continue
    return out


def _write_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".json.tmp")
    # Compact separators keep GitHub Pages payload fast on mobile (~220KB)
    tmp.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    os.replace(tmp, path)


def update_us() -> dict[str, Any]:
    tickers = [it["ticker"] for it in tickers_us.ALL_ITEMS]
    series_map = _fetch_batch_yfinance(tickers)
    results, errors = [], []
    for item in tickers_us.ALL_ITEMS:
        rows = series_map.get(item["ticker"])
        if not rows:
            errors.append({"ticker": item["ticker"], "error": "No data"})
            continue
        try:
            results.append(_compute_metrics({**item, "price_unit": "USD"}, rows))
        except Exception as exc:
            errors.append({"ticker": item["ticker"], "error": str(exc)})
    if not results:
        raise RuntimeError(f"US fetch failed: {errors[:3]}")
    payload = {
        "market": "us",
        "updated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "market_date": max(r["date"] for r in results),
        "source": "Yahoo Finance via yfinance (US Daily OHLCV)",
        "counts": {
            "benchmarks": sum(1 for r in results if r["level"] == "benchmark"),
            "sectors": sum(1 for r in results if r["level"] == "sector"),
            "subsectors": sum(1 for r in results if r["level"] == "subsector"),
        },
        "items": results,
        "errors": errors,
    }
    _write_json(DOCS_DATA_DIR / "us.json", payload)
    return payload


def update_tw() -> dict[str, Any]:
    series_map = _fetch_batch_yfinance(tickers_tw.DIRECT_TICKERS)
    results, errors = [], []
    for item in tickers_tw.BENCHMARKS:
        rows = series_map.get(item["ticker"])
        if not rows:
            errors.append({"ticker": item["ticker"], "error": "No data"})
            continue
        try:
            results.append(_compute_metrics(item, rows))
        except Exception as exc:
            errors.append({"ticker": item["ticker"], "error": str(exc)})
    for sec in tickers_tw.SECTORS:
        comp_rows = _build_composite_rows(sec["constituents"], series_map)
        if not comp_rows:
            errors.append({"ticker": sec["ticker"], "error": "No constituent data"})
            continue
        try:
            results.append(_compute_metrics(sec, comp_rows))
        except Exception as exc:
            errors.append({"ticker": sec["ticker"], "error": str(exc)})
    for item in tickers_tw.SUBSECTORS:
        rows = series_map.get(item["ticker"])
        if not rows:
            errors.append({"ticker": item["ticker"], "error": "No data"})
            continue
        try:
            results.append(_compute_metrics(item, rows))
        except Exception as exc:
            errors.append({"ticker": item["ticker"], "error": str(exc)})
    if not results:
        raise RuntimeError(f"TW fetch failed: {errors[:3]}")
    payload = {
        "market": "tw",
        "updated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "market_date": max(r["date"] for r in results),
        "source": "Yahoo Finance via yfinance (TWSE Daily OHLCV)",
        "counts": {
            "benchmarks": sum(1 for r in results if r["level"] == "benchmark"),
            "sectors": sum(1 for r in results if r["level"] == "sector"),
            "subsectors": sum(1 for r in results if r["level"] == "subsector"),
        },
        "items": results,
        "errors": errors,
    }
    _write_json(DOCS_DATA_DIR / "tw.json", payload)
    return payload


def main() -> int:
    parser = argparse.ArgumentParser(description="Update US and/or Taiwan static JSON data")
    parser.add_argument("--market", choices=["all", "us", "tw"], default="all")
    args = parser.parse_args()

    t0 = time.time()
    if args.market in ("all", "us"):
        p_us = update_us()
        print(f"US updated: {p_us['market_date']} | items={len(p_us['items'])} | errors={len(p_us['errors'])}")
    if args.market in ("all", "tw"):
        p_tw = update_tw()
        print(f"TW updated: {p_tw['market_date']} | items={len(p_tw['items'])} | errors={len(p_tw['errors'])}")
    print(f"All updates finished in {time.time() - t0:.1f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
