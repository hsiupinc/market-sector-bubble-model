(() => {
  "use strict";

  const MARKET_CFG = {
    us: {
      id: "us",
      dataUrl: "./data/us.json",
      title: "US Market Sector & Subsector Bubble Model",
      subtitle:
        'GICS Hierarchy: <strong>11 Sectors</strong> &middot; 25 Industry Groups &middot; 74 Industries &middot; 163 Sub-Industries <span class="sep">|</span> Tracking <strong>11 Sector ETFs</strong>, <strong>38 Subsector ETFs</strong> &amp; <strong>SPY / QQQ</strong> with <strong>MA5 / MA10 / MA200</strong>',
      benchTicker: "SPY",
      benchLabel: "S&P 500 (SPY)",
      benchToggleLabel: "Include SPY & QQQ",
      corrSecLabel: "Sectors + SPY/QQQ (13×13)",
      tableTitle: "US Sector & Subsector Daily Drop & Moving Average Matrix",
      searchPlaceholder: "Search ticker (XLK, SMH), name, or sector...",
      defaultSelected: "XLK",
      defaultUnit: "USD",
      scopeLabels: { sector: "11 Sectors", subsector: "38 Subsectors", all: "All (51)" },
      scopeTitles: { sector: "11 US Sectors", subsector: "US Subsectors", all: "US Sectors & Subsectors" },
      maxWeightSec: 32,
      maxWeightSub: 18,
      ranges: { chg_1d: 3.0, chg_5d: 5.0, chg_1m: 8.0, chg_ytd: 25.0, drawdown_52w: -25, dist_ma5: 3.5, dist_ma10: 4.5, dist_ma200: 15.0 },
    },
    tw: {
      id: "tw",
      dataUrl: "./data/tw.json",
      title: "Taiwan Stock Market (TWSE) Sector & Subsector Bubble Model",
      subtitle:
        'TWSE Official Taxonomy: <strong>33 Industry Categories</strong> grouped into <strong>12 Major Sectors</strong> <span class="sep">|</span> Tracking <strong>12 Sector Composites</strong>, <strong>49 Subsector Leaders &amp; ETFs</strong> &amp; <strong>TAIEX / 0050</strong> with <strong>MA5 / MA10 / MA200</strong>',
      benchTicker: "^TWII",
      benchLabel: "TAIEX 加權指數 (^TWII)",
      benchToggleLabel: "Include TAIEX & 0050",
      corrSecLabel: "Sectors + TAIEX/0050 (14×14)",
      tableTitle: "Taiwan Sector & Subsector Daily Drop & Moving Average Matrix",
      searchPlaceholder: "Search code (2330), name (台積電), or sector...",
      defaultSelected: "TW-SEMI",
      defaultUnit: "TWD",
      scopeLabels: { sector: "12 Sectors", subsector: "49 Subsectors", all: "All (63)" },
      scopeTitles: { sector: "12 Taiwan Sectors", subsector: "Taiwan Subsectors & Leaders", all: "Taiwan Sectors & Subsectors" },
      maxWeightSec: 36,
      maxWeightSub: 16,
      ranges: { chg_1d: 3.5, chg_5d: 6.0, chg_1m: 10.0, chg_ytd: 30.0, drawdown_52w: -30, dist_ma5: 4.0, dist_ma10: 5.5, dist_ma200: 20.0 },
    },
  };

  function getMetricMeta(key) {
    const r = MARKET_CFG[state.market].ranges;
    const map = {
      chg_1d: { label: "1-Day % Change", short: "1D %", symmetric: true, defaultRange: r.chg_1d },
      chg_5d: { label: "5-Day % Change", short: "5D %", symmetric: true, defaultRange: r.chg_5d },
      chg_1m: { label: "1-Month % Change", short: "1M %", symmetric: true, defaultRange: r.chg_1m },
      chg_ytd: { label: "Year-to-Date (YTD) %", short: "YTD %", symmetric: true, defaultRange: r.chg_ytd },
      drawdown_52w: { label: "52W High Drawdown %", short: "52W Drop", symmetric: false, minVal: r.drawdown_52w, maxVal: 0 },
      dist_ma5: { label: "% vs MA5", short: "vs MA5", symmetric: true, defaultRange: r.dist_ma5 },
      dist_ma10: { label: "% vs MA10", short: "vs MA10", symmetric: true, defaultRange: r.dist_ma10 },
      dist_ma200: { label: "% vs MA200", short: "vs MA200", symmetric: true, defaultRange: r.dist_ma200 },
    };
    return map[key] || map.chg_1d;
  }

  const initialMarket = window.location.hash.replace("#", "").toLowerCase() === "tw" ? "tw" : "us";

  const state = {
    market: initialMarket,
    cache: new Map(),
    payload: null,
    items: [],
    byTicker: new Map(),
    viewMode: "scatter",
    scope: "sector",
    sectorFilter: "ALL",
    colorMetric: "chg_1d",
    xMetric: "dist_ma200",
    yMetric: "chg_1d",
    sizeMetric: "weight",
    showBenchmarks: true,
    dropsOnly: false,
    selectedTicker: MARKET_CFG[initialMarket].defaultSelected,
    hoveredTicker: null,
    sortKey: "chg_1d",
    sortDir: "asc",
    searchQuery: "",
    chartRange: "ytd",
    corrScope: "sectors",
    corrWindow: "ytd",
    corrStartDate: "",
    corrEndDate: "",
    showMa5: true,
    showMa10: true,
    showMa200: true,
    bubbleLayout: [],
    maHoverIndex: null,
  };

  const els = {
    brandDot: document.getElementById("brandDot"),
    appTitle: document.getElementById("appTitle"),
    appSubtitle: document.getElementById("appSubtitle"),
    marketSwitchGroup: document.getElementById("marketSwitchGroup"),
    marketDateBadge: document.getElementById("marketDateBadge"),
    updatedAtBadge: document.getElementById("updatedAtBadge"),
    refreshBtn: document.getElementById("refreshBtn"),
    refreshIcon: document.getElementById("refreshIcon"),
    kpiBenchLabel: document.getElementById("kpiBenchLabel"),
    kpiBenchVal: document.getElementById("kpiBenchVal"),
    kpiBenchMa: document.getElementById("kpiBenchMa"),
    kpiAboveMa5: document.getElementById("kpiAboveMa5"),
    kpiAboveMa10: document.getElementById("kpiAboveMa10"),
    kpiAboveMa200: document.getElementById("kpiAboveMa200"),
    kpiWorst1d: document.getElementById("kpiWorst1d"),
    kpiWorst1dSub: document.getElementById("kpiWorst1dSub"),
    kpiWorstDd: document.getElementById("kpiWorstDd"),
    kpiWorstDdSub: document.getElementById("kpiWorstDdSub"),
    viewModeGroup: document.getElementById("viewModeGroup"),
    scopeGroup: document.getElementById("scopeGroup"),
    scopeSecBtn: document.getElementById("scopeSecBtn"),
    scopeSubBtn: document.getElementById("scopeSubBtn"),
    scopeAllBtn: document.getElementById("scopeAllBtn"),
    benchToggleLabel: document.getElementById("benchToggleLabel"),
    timeframeGroup: document.getElementById("timeframeGroup"),
    chartRangeGroup: document.getElementById("chartRangeGroup"),
    sectorFilter: document.getElementById("sectorFilter"),
    colorMetric: document.getElementById("colorMetric"),
    xMetric: document.getElementById("xMetric"),
    yMetric: document.getElementById("yMetric"),
    sizeMetric: document.getElementById("sizeMetric"),
    showBenchmarksToggle: document.getElementById("showBenchmarksToggle"),
    dropsOnlyToggle: document.getElementById("dropsOnlyToggle"),
    chartTitle: document.getElementById("chartTitle"),
    legendMin: document.getElementById("legendMin"),
    legendMax: document.getElementById("legendMax"),
    bubbleStage: document.getElementById("bubbleStage"),
    bubbleCanvas: document.getElementById("bubbleCanvas"),
    bubbleTooltip: document.getElementById("bubbleTooltip"),
    maLineCanvas: document.getElementById("maLineCanvas"),
    maHoverReadout: document.getElementById("maHoverReadout"),
    toggleMa5: document.getElementById("toggleMa5"),
    toggleMa10: document.getElementById("toggleMa10"),
    toggleMa200: document.getElementById("toggleMa200"),
    tableTitle: document.getElementById("tableTitle"),
    tableSearch: document.getElementById("tableSearch"),
    tableBody: document.getElementById("tableBody"),
    corrTitle: document.getElementById("corrTitle"),
    corrScopeGroup: document.getElementById("corrScopeGroup"),
    corrScopeSecBtn: document.getElementById("corrScopeSecBtn"),
    corrWindowGroup: document.getElementById("corrWindowGroup"),
    corrCustomDates: document.getElementById("corrCustomDates"),
    corrStartDate: document.getElementById("corrStartDate"),
    corrEndDate: document.getElementById("corrEndDate"),
    corrInsights: document.getElementById("corrInsights"),
    corrWrap: document.getElementById("corrWrap"),
    corrTable: document.getElementById("corrTable"),
    corrTooltip: document.getElementById("corrTooltip"),
    errorNotice: document.getElementById("errorNotice"),
  };

  function labelCode(item) {
    return item.display_ticker || item.ticker.replace(/\.TW$/, "");
  }

  function itemUnit(item) {
    return item.price_unit || MARKET_CFG[state.market].defaultUnit;
  }

  function fmtPct(v, showPlus = true) {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    const sign = v > 0 && showPlus ? "+" : "";
    return `${sign}${v.toFixed(2)}%`;
  }

  function fmtVal(v, unit = "USD", compact = false) {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    if (unit === "pts") {
      return v.toLocaleString("en-US", { maximumFractionDigits: compact ? 0 : 1 });
    }
    if (unit === "idx") {
      return compact ? v.toFixed(0) : `${v.toFixed(2)} idx`;
    }
    const prefix = unit === "TWD" ? "NT$" : "$";
    const formatted = v.toLocaleString("en-US", {
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: compact ? 0 : 2,
    });
    return `${prefix}${formatted}`;
  }

  function clsSign(v) {
    if (v === null || v === undefined) return "neu";
    if (v > 0.005) return "pos";
    if (v < -0.005) return "neg";
    return "neu";
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rgb(r, g, b, a = 1) {
    return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`;
  }

  function getColorForValue(val, metricKey, alpha = 0.88) {
    if (val === null || val === undefined) return rgb(71, 85, 105, alpha);
    const meta = getMetricMeta(metricKey);

    if (!meta.symmetric) {
      const t = clamp(Math.abs(val) / Math.abs(meta.minVal || 25), 0, 1);
      if (t < 0.08) return rgb(34, 197, 94, alpha);
      if (t < 0.35) {
        const k = (t - 0.08) / 0.27;
        return rgb(lerp(56, 234, k), lerp(161, 136, k), lerp(105, 58, k), alpha);
      }
      const k = (t - 0.35) / 0.65;
      return rgb(lerp(234, 185, k), lerp(88, 28, k), lerp(58, 28, k), alpha);
    }

    const limit = meta.defaultRange || 3.0;
    const norm = clamp(val / limit, -1, 1);
    if (Math.abs(norm) < 0.04) return rgb(71, 85, 105, alpha);
    if (norm < 0) {
      const t = Math.abs(norm);
      return rgb(lerp(195, 220, t), lerp(82, 26, t), lerp(82, 38, t), alpha);
    }
    const t = norm;
    return rgb(lerp(52, 16, t), lerp(168, 185, t), lerp(115, 92, t), alpha);
  }

  function getFilteredItems() {
    const benchmarks = state.showBenchmarks
      ? state.items.filter((it) => it.level === "benchmark")
      : [];
    let list = state.items.filter((it) => it.level !== "benchmark");
    if (state.scope === "sector") {
      list = list.filter((it) => it.level === "sector");
    } else if (state.scope === "subsector") {
      list = list.filter((it) => it.level === "subsector");
    }
    if (state.sectorFilter !== "ALL") {
      list = list.filter((it) => it.sector === state.sectorFilter);
    }
    return [...benchmarks, ...list];
  }

  function computeRadius(item, count) {
    const cfg = MARKET_CFG[state.market];
    const isNarrow = window.innerWidth < 520;
    const baseMin = isNarrow ? (count > 24 ? 15 : 21) : (count > 24 ? 20 : 28);
    const baseMax = isNarrow ? (count > 24 ? 30 : 42) : (count > 24 ? 44 : 64);

    let ratio = 0.5;
    if (state.sizeMetric === "weight") {
      const w = item.level === "benchmark" ? 18 : item.weight || 3;
      const maxW = state.scope === "subsector" ? cfg.maxWeightSub : cfg.maxWeightSec;
      ratio = Math.sqrt(clamp(w / maxW, 0.05, 1));
    } else if (state.sizeMetric === "abs_drop") {
      const val = Math.abs(item[state.colorMetric] ?? item.chg_1d ?? 0);
      const scale = getMetricMeta(state.colorMetric).defaultRange || 4.0;
      ratio = clamp(val / (scale * 1.15), 0.15, 1);
    } else if (state.sizeMetric === "drawdown_mag") {
      const dd = Math.abs(item.drawdown_52w ?? 0);
      ratio = clamp(dd / 30, 0.12, 1);
    } else if (state.sizeMetric === "rel_vol") {
      const rv = item.rel_vol || 1.0;
      ratio = clamp((rv - 0.5) / 1.8, 0.15, 1);
    } else {
      ratio = 0.5;
    }
    return lerp(baseMin, baseMax, ratio);
  }

  function setupCanvasHiDPI(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(100, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function buildScatterLayout(items, w, h) {
    const isNarrow = w < 500;
    const pad = isNarrow
      ? { left: 48, right: 16, top: 28, bottom: 44 }
      : { left: 66, right: 36, top: 36, bottom: 52 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const xs = items.map((it) => it[state.xMetric] ?? 0);
    const ys = items.map((it) => it[state.yMetric] ?? 0);

    let xMin = Math.min(...xs, -2);
    let xMax = Math.max(...xs, 2);
    let yMin = Math.min(...ys, -1.5);
    let yMax = Math.max(...ys, 1.5);

    const xPad = Math.max((xMax - xMin) * 0.16, 1.2);
    const yPad = Math.max((yMax - yMin) * 0.18, 0.6);
    xMin -= xPad;
    xMax += xPad;
    yMin -= yPad;
    yMax += yPad;

    const toX = (v) => pad.left + ((v - xMin) / (xMax - xMin)) * plotW;
    const toY = (v) => pad.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

    const nodes = items.map((item) => {
      const xv = item[state.xMetric] ?? 0;
      const yv = item[state.yMetric] ?? 0;
      return {
        item,
        tx: toX(xv),
        ty: toY(yv),
        x: toX(xv),
        y: toY(yv),
        r: computeRadius(item, items.length),
      };
    });

    for (let iter = 0; iter < 55; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.r + b.r + 4;
          if (dist < minDist) {
            const push = (minDist - dist) * 0.28;
            const ux = dx / dist;
            const uy = dy / dist;
            a.x -= ux * push;
            a.y -= uy * push;
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }
      for (const n of nodes) {
        n.x += (n.tx - n.x) * 0.08;
        n.y += (n.ty - n.y) * 0.08;
        n.x = clamp(n.x, pad.left + n.r * 0.65, w - pad.right - n.r * 0.65);
        n.y = clamp(n.y, pad.top + n.r * 0.65, h - pad.bottom - n.r * 0.65);
      }
    }

    return { nodes, pad, plotW, plotH, xMin, xMax, yMin, yMax, toX, toY };
  }

  function buildPackedLayout(items, w, h) {
    const sorted = [...items].sort(
      (a, b) => (a[state.colorMetric] ?? 0) - (b[state.colorMetric] ?? 0)
    );
    const cx = w / 2;
    const cy = h / 2;
    const scale = sorted.length <= 16 ? 1.14 : sorted.length > 36 ? 0.84 : 0.94;

    const nodes = sorted.map((item, idx) => {
      const r = computeRadius(item, sorted.length) * scale;
      const angle = idx * 2.399963;
      const spread = 20 * Math.sqrt(idx + 1);
      return {
        item,
        x: cx + Math.cos(angle) * spread,
        y: cy + Math.sin(angle) * spread,
        r,
      };
    });

    for (let iter = 0; iter < 280; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.r + b.r + 5;
          if (dist < minDist) {
            const push = (minDist - dist) * 0.52;
            const ux = dx / dist;
            const uy = dy / dist;
            a.x -= ux * push;
            a.y -= uy * push;
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }
      for (const n of nodes) {
        n.x += (cx - n.x) * 0.024;
        n.y += (cy - n.y) * 0.042;
        n.x = clamp(n.x, n.r + 12, w - n.r - 12);
        n.y = clamp(n.y, n.r + 12, h - n.r - 12);
      }
    }

    return { nodes };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBubble(ctx, node, isSelected, isHovered) {
    const { item, x, y, r } = node;
    const isBenchmark = item.level === "benchmark";
    const colorVal = item[state.colorMetric] ?? 0;
    const isDrop = colorVal < 0;
    const dimmed = state.dropsOnly && !isDrop;

    const fill = getColorForValue(colorVal, state.colorMetric, dimmed ? 0.16 : 0.88);
    const stroke = isSelected
      ? "#38bdf8"
      : isHovered
      ? "#ffffff"
      : isBenchmark
      ? dimmed
        ? "rgba(251, 191, 36, 0.35)"
        : "#fbbf24"
      : dimmed
      ? "rgba(148, 163, 184, 0.2)"
      : "rgba(255, 255, 255, 0.25)";

    ctx.save();

    if (isSelected) {
      ctx.shadowColor = "rgba(56, 189, 248, 0.7)";
      ctx.shadowBlur = 18;
    } else if (isBenchmark && !dimmed) {
      ctx.shadowColor = "rgba(251, 191, 36, 0.45)";
      ctx.shadowBlur = 14;
    } else if (!dimmed && colorVal <= -2.0) {
      ctx.shadowColor = "rgba(239, 68, 68, 0.45)";
      ctx.shadowBlur = 14;
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();

    if (!dimmed) {
      const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0.18)");
      ctx.fillStyle = grad;
      ctx.fill();
    }

    ctx.lineWidth = isSelected ? 3 : isBenchmark ? 2.4 : isHovered ? 2.2 : 1.2;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    if (isBenchmark) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = dimmed ? "rgba(251, 191, 36, 0.28)" : "rgba(251, 191, 36, 0.85)";
      ctx.stroke();
      ctx.restore();
    }
    ctx.shadowBlur = 0;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const textAlpha = dimmed ? 0.35 : 0.98;

    const showShortName = r >= 34;
    const tickerFontSize = clamp(Math.round(r * 0.32), 9, 16);
    const pctFontSize = clamp(Math.round(r * 0.26), 9, 13);

    const yOffsetTicker = showShortName ? -r * 0.35 : -r * 0.24;
    const yOffsetName = -r * 0.04;
    const yOffsetPct = showShortName ? r * 0.22 : r * 0.12;

    ctx.font = `700 ${tickerFontSize}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
    ctx.fillStyle = `rgba(255, 255, 255, ${textAlpha})`;
    ctx.fillText(labelCode(item), x, y + yOffsetTicker);

    if (showShortName) {
      ctx.font = `500 ${clamp(Math.round(r * 0.2), 9, 11)}px -apple-system, BlinkMacSystemFont, "PingFang TC", sans-serif`;
      ctx.fillStyle = `rgba(241, 245, 249, ${dimmed ? 0.28 : 0.88})`;
      ctx.fillText(item.short_name || item.name.slice(0, 10), x, y + yOffsetName);
    }

    ctx.font = `700 ${pctFontSize}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
    ctx.fillStyle = `rgba(255, 255, 255, ${textAlpha})`;
    ctx.fillText(fmtPct(colorVal), x, y + yOffsetPct);

    if (r >= 20) {
      const maFlags = [
        { label: "5", above: item.above_ma5 },
        { label: "10", above: item.above_ma10 },
        { label: "200", above: item.above_ma200 },
      ];
      const pillY = y + r * 0.56;
      const showLabels = r >= 40;
      if (showLabels) {
        const pillW = 20;
        const pillH = 12;
        const gap = 3;
        const totalW = pillW * 3 + gap * 2;
        let px = x - totalW / 2;
        for (const m of maFlags) {
          ctx.fillStyle = m.above
            ? `rgba(22, 163, 74, ${dimmed ? 0.25 : 0.92})`
            : `rgba(185, 28, 28, ${dimmed ? 0.25 : 0.92})`;
          roundRect(ctx, px, pillY - pillH / 2, pillW, pillH, 3);
          ctx.fill();
          ctx.strokeStyle = `rgba(255,255,255,${dimmed ? 0.15 : 0.45})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();

          ctx.font = "700 8px -apple-system, BlinkMacSystemFont, sans-serif";
          ctx.fillStyle = `rgba(255,255,255,${dimmed ? 0.35 : 0.95})`;
          ctx.fillText(m.label, px + pillW / 2, pillY + 0.5);
          px += pillW + gap;
        }
      } else {
        const dotR = 3.0;
        const gap = 8.5;
        let dx = x - gap;
        for (const m of maFlags) {
          ctx.beginPath();
          ctx.arc(dx, pillY, dotR, 0, Math.PI * 2);
          ctx.fillStyle = m.above
            ? `rgba(74, 222, 128, ${dimmed ? 0.25 : 0.95})`
            : `rgba(248, 113, 113, ${dimmed ? 0.25 : 0.95})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(15, 23, 42, 0.75)";
          ctx.lineWidth = 1;
          ctx.stroke();
          dx += gap;
        }
      }
    }

    ctx.restore();
  }

  function renderBubbleChart() {
    if (!state.payload) return;
    const items = getFilteredItems();
    const { ctx, w, h } = setupCanvasHiDPI(els.bubbleCanvas);
    ctx.clearRect(0, 0, w, h);

    const cMeta = getMetricMeta(state.colorMetric);
    const xMeta = getMetricMeta(state.xMetric);
    const yMeta = getMetricMeta(state.yMetric);

    if (cMeta.symmetric) {
      els.legendMin.textContent = `-${cMeta.defaultRange.toFixed(1)}%`;
      els.legendMax.textContent = `+${cMeta.defaultRange.toFixed(1)}%`;
    } else {
      els.legendMin.textContent = `${cMeta.minVal}%`;
      els.legendMax.textContent = `0.0%`;
    }

    const scopeName = MARKET_CFG[state.market].scopeTitles[state.scope];
    els.chartTitle.textContent =
      state.viewMode === "scatter"
        ? `${scopeName} — ${yMeta.label} vs ${xMeta.label}`
        : `${scopeName} Packed Bubble Map — Colored by ${cMeta.label}`;

    if (items.length === 0) {
      ctx.fillStyle = "#8b9bb4";
      ctx.font = "14px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("No sectors/subsectors match the current filter.", w / 2, h / 2);
      state.bubbleLayout = [];
      return;
    }

    if (state.viewMode === "scatter") {
      const layout = buildScatterLayout(items, w, h);
      state.bubbleLayout = layout.nodes;

      const { pad, plotW, plotH, xMin, xMax, yMin, yMax, toX, toY } = layout;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
      ctx.lineWidth = 1;
      const xTicks = 6;
      const yTicks = 5;

      ctx.font = "11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillStyle = "#7c8ea8";

      for (let i = 0; i <= xTicks; i++) {
        const val = lerp(xMin, xMax, i / xTicks);
        const px = toX(val);
        ctx.beginPath();
        ctx.moveTo(px, pad.top);
        ctx.lineTo(px, h - pad.bottom);
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(`${val >= 0 ? "+" : ""}${val.toFixed(1)}%`, px, h - pad.bottom + 8);
      }

      for (let i = 0; i <= yTicks; i++) {
        const val = lerp(yMin, yMax, i / yTicks);
        const py = toY(val);
        ctx.beginPath();
        ctx.moveTo(pad.left, py);
        ctx.lineTo(w - pad.right, py);
        ctx.stroke();

        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(`${val >= 0 ? "+" : ""}${val.toFixed(1)}%`, pad.left - 8, py);
      }

      if (xMin < 0 && xMax > 0) {
        const zx = toX(0);
        ctx.save();
        ctx.strokeStyle = "rgba(192, 132, 252, 0.45)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(zx, pad.top);
        ctx.lineTo(zx, h - pad.bottom);
        ctx.stroke();
        ctx.restore();
      }
      if (yMin < 0 && yMax > 0) {
        const zy = toY(0);
        ctx.save();
        ctx.strokeStyle = "rgba(248, 113, 113, 0.42)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pad.left, zy);
        ctx.lineTo(w - pad.right, zy);
        ctx.stroke();
        ctx.restore();
      }

      ctx.font = "600 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("BOUNCE IN DOWNTREND", pad.left + 8, pad.top + 6);
      ctx.textAlign = "right";
      ctx.fillText("STRONG UPTREND", w - pad.right - 8, pad.top + 6);
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("DOWNTREND / DROP ZONE", pad.left + 8, h - pad.bottom - 6);
      ctx.textAlign = "right";
      ctx.fillText("DIP IN UPTREND", w - pad.right - 8, h - pad.bottom - 6);

      ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(`${xMeta.label}  →`, pad.left + plotW / 2, h - 8);

      ctx.save();
      ctx.translate(16, pad.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${yMeta.label}  →`, 0, 0);
      ctx.restore();
    } else {
      const layout = buildPackedLayout(items, w, h);
      state.bubbleLayout = layout.nodes;
    }

    const ordered = [...state.bubbleLayout].sort((a, b) => {
      const aTop = a.item.ticker === state.selectedTicker ? 2 : a.item.ticker === state.hoveredTicker ? 1 : 0;
      const bTop = b.item.ticker === state.selectedTicker ? 2 : b.item.ticker === state.hoveredTicker ? 1 : 0;
      return aTop - bTop;
    });

    for (const node of ordered) {
      drawBubble(
        ctx,
        node,
        node.item.ticker === state.selectedTicker,
        node.item.ticker === state.hoveredTicker
      );
    }
  }

  function getChartHistory(item) {
    const full = item?.history || [];
    if (full.length < 2) return full;
    if (state.chartRange === "6m") return full.slice(-130);
    if (state.chartRange === "ytd") {
      const yr = full[full.length - 1].d.slice(0, 4);
      const ytd = full.filter((pt) => pt.d.startsWith(yr));
      return ytd.length >= 2 ? ytd : full;
    }
    if (state.chartRange === "1y") return full.slice(-252);
    return full;
  }

  function renderMaLineChart(item) {
    const { ctx, w, h } = setupCanvasHiDPI(els.maLineCanvas);
    ctx.clearRect(0, 0, w, h);

    const hist = getChartHistory(item);
    if (hist.length < 2) {
      ctx.fillStyle = "#8b9bb4";
      ctx.font = "12px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("No price history available", w / 2, h / 2);
      return;
    }

    const unit = itemUnit(item);
    const pad = { left: 58, right: 16, top: 14, bottom: 24 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const vals = [];
    for (const pt of hist) {
      vals.push(pt.c);
      if (state.showMa5 && pt.ma5 !== null) vals.push(pt.ma5);
      if (state.showMa10 && pt.ma10 !== null) vals.push(pt.ma10);
      if (state.showMa200 && pt.ma200 !== null) vals.push(pt.ma200);
    }

    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    const vPad = Math.max((maxV - minV) * 0.08, 0.5);
    minV -= vPad;
    maxV += vPad;

    const toX = (i) => pad.left + (i / (hist.length - 1)) * plotW;
    const toY = (v) => pad.top + (1 - (v - minV) / (maxV - minV)) * plotH;

    ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1;
    ctx.font = "10px -apple-system, sans-serif";
    ctx.fillStyle = "#7c8ea8";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
      const v = lerp(minV, maxV, i / 4);
      const y = toY(v);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillText(fmtVal(v, unit, true), pad.left - 6, y);
    }

    ctx.textBaseline = "top";
    const xTicksSpec = [
      { idx: 0, align: "left" },
      { idx: Math.floor(hist.length / 2), align: "center" },
      { idx: hist.length - 1, align: "right" },
    ];
    for (const t of xTicksSpec) {
      ctx.textAlign = t.align;
      ctx.fillText(hist[t.idx].d.slice(2), toX(t.idx), h - pad.bottom + 6);
    }

    ctx.beginPath();
    ctx.moveTo(toX(0), toY(hist[0].c));
    for (let i = 1; i < hist.length; i++) ctx.lineTo(toX(i), toY(hist[i].c));
    ctx.lineTo(toX(hist.length - 1), h - pad.bottom);
    ctx.lineTo(toX(0), h - pad.bottom);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, pad.top, 0, h - pad.bottom);
    areaGrad.addColorStop(0, "rgba(226, 232, 240, 0.14)");
    areaGrad.addColorStop(1, "rgba(226, 232, 240, 0.0)");
    ctx.fillStyle = areaGrad;
    ctx.fill();

    function drawLine(key, color, width) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < hist.length; i++) {
        const v = hist[i][key];
        if (v === null || v === undefined) continue;
        const x = toX(i);
        const y = toY(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    if (state.showMa200) drawLine("ma200", "#c084fc", 1.8);
    if (state.showMa10) drawLine("ma10", "#f59e0b", 1.5);
    if (state.showMa5) drawLine("ma5", "#38bdf8", 1.5);
    drawLine("c", "#f8fafc", 1.9);

    if (state.maHoverIndex !== null && hist[state.maHoverIndex]) {
      const idx = state.maHoverIndex;
      const pt = hist[idx];
      const hx = toX(idx);
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, h - pad.bottom);
      ctx.stroke();
      ctx.restore();

      const dots = [
        { v: pt.c, c: "#f8fafc" },
        ...(state.showMa5 && pt.ma5 ? [{ v: pt.ma5, c: "#38bdf8" }] : []),
        ...(state.showMa10 && pt.ma10 ? [{ v: pt.ma10, c: "#f59e0b" }] : []),
        ...(state.showMa200 && pt.ma200 ? [{ v: pt.ma200, c: "#c084fc" }] : []),
      ];
      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(hx, toY(d.v), 3.3, 0, Math.PI * 2);
        ctx.fillStyle = d.c;
        ctx.fill();
      }
      els.maHoverReadout.innerHTML =
        `<strong>${pt.d}</strong> &nbsp;|&nbsp; ` +
        `Close: <strong>${fmtVal(pt.c, unit)}</strong> &nbsp;` +
        `<span style="color:#38bdf8">MA5: ${fmtVal(pt.ma5, unit)}</span> &nbsp;` +
        `<span style="color:#f59e0b">MA10: ${fmtVal(pt.ma10, unit)}</span> &nbsp;` +
        `<span style="color:#c084fc">MA200: ${fmtVal(pt.ma200, unit)}</span>`;
    } else {
      const last = hist[hist.length - 1];
      els.maHoverReadout.innerHTML =
        `Latest (${last.d}): Close <strong>${fmtVal(last.c, unit)}</strong> &middot; ` +
        `<span style="color:#38bdf8">MA5 ${fmtVal(last.ma5, unit)}</span> &middot; ` +
        `<span style="color:#f59e0b">MA10 ${fmtVal(last.ma10, unit)}</span> &middot; ` +
        `<span style="color:#c084fc">MA200 ${fmtVal(last.ma200, unit)}</span>`;
    }
  }

  function renderDetailPanel() {
    const item = state.byTicker.get(state.selectedTicker) || state.items.find((i) => i.level === "sector");
    if (!item) return;
    state.selectedTicker = item.ticker;
    const unit = itemUnit(item);

    document.getElementById("detailTicker").textContent = labelCode(item);
    document.getElementById("detailLevel").textContent = item.level.toUpperCase();
    document.getElementById("detailRegime").textContent = item.ma_regime;
    document.getElementById("detailName").textContent = item.name;
    document.getElementById("detailDesc").textContent = item.description || item.sector;
    document.getElementById("detailPrice").textContent = fmtVal(item.price, unit);

    const chgEl = document.getElementById("detailChg1d");
    chgEl.textContent = `${fmtPct(item.chg_1d)} today`;
    chgEl.className = `detail-chg ${clsSign(item.chg_1d)}`;

    const maDefs = [
      { key: "5", val: item.ma5, dist: item.dist_ma5, above: item.above_ma5 },
      { key: "10", val: item.ma10, dist: item.dist_ma10, above: item.above_ma10 },
      { key: "200", val: item.ma200, dist: item.dist_ma200, above: item.above_ma200 },
    ];
    for (const m of maDefs) {
      const box = document.getElementById(`boxMa${m.key}`);
      box.className = `metric-box ${m.above ? "is-above" : "is-below"}`;
      document.getElementById(`valMa${m.key}`).textContent = fmtVal(m.val, unit);
      const distEl = document.getElementById(`distMa${m.key}`);
      distEl.textContent = `${fmtPct(m.dist)} ${m.above ? "▲" : "▼"}`;
      distEl.className = `m-dist ${clsSign(m.dist)}`;
    }

    const perfMap = [
      ["perf1d", item.chg_1d],
      ["perf5d", item.chg_5d],
      ["perf1m", item.chg_1m],
      ["perfYtd", item.chg_ytd],
      ["perfDd", item.drawdown_52w],
    ];
    for (const [id, val] of perfMap) {
      const el = document.getElementById(id);
      el.textContent = fmtPct(val);
      el.className = clsSign(val);
    }
    const volEl = document.getElementById("perfVol");
    volEl.textContent = `${(item.rel_vol ?? 1).toFixed(2)}x`;
    volEl.className = (item.rel_vol ?? 1) >= 1.3 ? "pos" : "neu";

    const relTitle = document.getElementById("relatedTitle");
    const relList = document.getElementById("relatedList");
    relList.innerHTML = "";

    let related = [];
    if (item.level === "benchmark") {
      relTitle.textContent = "Benchmarks & Top/Bottom Sectors";
      const otherBench = state.items.filter((i) => i.level === "benchmark" && i.ticker !== item.ticker);
      const secSorted = [...state.items.filter((i) => i.level === "sector")].sort(
        (a, b) => (b[state.colorMetric] ?? 0) - (a[state.colorMetric] ?? 0)
      );
      related = [...otherBench, ...secSorted.slice(0, 3), ...secSorted.slice(-2)];
    } else if (item.level === "sector") {
      relTitle.textContent = `Subsectors in ${item.name}`;
      related = state.items.filter((i) => i.level === "subsector" && i.sector === item.sector);
    } else {
      relTitle.textContent = `Parent Sector & Siblings (${item.sector})`;
      related = state.items.filter((i) => i.sector === item.sector && i.ticker !== item.ticker);
    }

    for (const r of related) {
      const chip = document.createElement("div");
      chip.className = "rel-chip";
      const val = r[state.colorMetric] ?? r.chg_1d;
      chip.innerHTML = `
        <div class="rel-chip-left">
          <div class="rel-chip-ticker">${labelCode(r)} <span style="font-size:10px;color:#8b9bb4;font-weight:500">${r.level === "sector" ? "(Sector)" : ""}</span></div>
          <div class="rel-chip-name">${r.name}</div>
        </div>
        <div class="${clsSign(val)}" style="font-weight:700;font-size:12px">${fmtPct(val)}</div>
      `;
      chip.addEventListener("click", () => {
        state.selectedTicker = r.ticker;
        state.maHoverIndex = null;
        renderDetailPanel();
        renderBubbleChart();
        renderTable();
      });
      relList.appendChild(chip);
    }

    renderMaLineChart(item);
  }

  function renderKpis() {
    const cfg = MARKET_CFG[state.market];
    const bench = state.byTicker.get(cfg.benchTicker);
    const sectors = state.items.filter((i) => i.level === "sector");
    const allTracked = state.items.filter((i) => i.level !== "benchmark");

    els.kpiBenchLabel.textContent = cfg.benchLabel;
    if (bench) {
      const compactBench = itemUnit(bench) === "pts";
      els.kpiBenchVal.innerHTML = `${fmtVal(bench.price, itemUnit(bench), compactBench)} <span class="${clsSign(bench.chg_1d)}" style="font-size:14px">${fmtPct(bench.chg_1d)}</span>`;
      const f1 = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`);
      els.kpiBenchMa.innerHTML =
        `MA5 <span class="${bench.above_ma5 ? "pos" : "neg"}">${f1(bench.dist_ma5)}</span> &middot; ` +
        `10 <span class="${bench.above_ma10 ? "pos" : "neg"}">${f1(bench.dist_ma10)}</span> &middot; ` +
        `200 <span class="${bench.above_ma200 ? "pos" : "neg"}">${f1(bench.dist_ma200)}</span>`;
    }

    const nSec = sectors.length || 11;
    const above5 = sectors.filter((s) => s.above_ma5).length;
    const above10 = sectors.filter((s) => s.above_ma10).length;
    const above200 = sectors.filter((s) => s.above_ma200).length;

    els.kpiAboveMa5.innerHTML = `<span class="${above5 >= nSec / 2 ? "pos" : "neg"}">${above5}</span> <span style="font-size:13px;color:#8b9bb4">/ ${nSec}</span>`;
    els.kpiAboveMa10.innerHTML = `<span class="${above10 >= nSec / 2 ? "pos" : "neg"}">${above10}</span> <span style="font-size:13px;color:#8b9bb4">/ ${nSec}</span>`;
    els.kpiAboveMa200.innerHTML = `<span class="${above200 >= nSec / 2 ? "pos" : "neg"}">${above200}</span> <span style="font-size:13px;color:#8b9bb4">/ ${nSec}</span>`;

    if (allTracked.length) {
      const worst1d = [...allTracked].sort((a, b) => (a.chg_1d ?? 0) - (b.chg_1d ?? 0))[0];
      els.kpiWorst1d.textContent = `${labelCode(worst1d)} ${fmtPct(worst1d.chg_1d)}`;
      els.kpiWorst1d.className = `kpi-value ${clsSign(worst1d.chg_1d)}`;
      els.kpiWorst1dSub.textContent = worst1d.name;

      const worstDd = [...allTracked].sort((a, b) => (a.drawdown_52w ?? 0) - (b.drawdown_52w ?? 0))[0];
      els.kpiWorstDd.textContent = `${labelCode(worstDd)} ${fmtPct(worstDd.drawdown_52w)}`;
      els.kpiWorstDdSub.textContent = worstDd.name;
    }
  }

  function cellStyle(val, metricKey) {
    if (val === null || val === undefined) return "";
    const bg = getColorForValue(val, metricKey, 0.25);
    const fg = val < -0.005 ? "#fca5a5" : val > 0.005 ? "#86efac" : "#cbd5e1";
    return `background:${bg};color:${fg};`;
  }

  function renderTable() {
    const q = state.searchQuery.trim().toLowerCase();
    let rows = getFilteredItems();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.ticker.toLowerCase().includes(q) ||
          labelCode(r).toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.sector.toLowerCase().includes(q) ||
          r.ma_regime.toLowerCase().includes(q)
      );
    }

    const dir = state.sortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      const av = state.sortKey === "display_ticker" ? labelCode(a) : a[state.sortKey];
      const bv = state.sortKey === "display_ticker" ? labelCode(b) : b[state.sortKey];
      if (typeof av === "string" || typeof bv === "string") {
        return String(av || "").localeCompare(String(bv || "")) * dir;
      }
      return ((av ?? -9999) - (bv ?? -9999)) * dir;
    });

    document.querySelectorAll("#dataTable thead th").forEach((th) => {
      th.classList.remove("sorted-asc", "sorted-desc");
      if (th.dataset.sort === state.sortKey) {
        th.classList.add(state.sortDir === "asc" ? "sorted-asc" : "sorted-desc");
      }
    });

    els.tableBody.innerHTML = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      if (r.ticker === state.selectedTicker) tr.classList.add("selected-row");
      const badgeColor = r.level === "benchmark" ? "#fbbf24" : "#64748b";
      const badgeText = r.level === "benchmark" ? "INDEX" : r.level === "sector" ? "SECTOR" : "SUB";
      tr.innerHTML = `
        <td><strong>${labelCode(r)}</strong></td>
        <td>
          ${r.name}
          <span style="font-size:10px;color:${badgeColor};margin-left:4px">${badgeText}</span>
        </td>
        <td style="color:#94a3b8">${r.sector}</td>
        <td class="num">${fmtVal(r.price, itemUnit(r))}</td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.chg_1d, "chg_1d")}">${fmtPct(r.chg_1d)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.chg_5d, "chg_5d")}">${fmtPct(r.chg_5d)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.chg_1m, "chg_1m")}">${fmtPct(r.chg_1m)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.chg_ytd, "chg_ytd")}">${fmtPct(r.chg_ytd)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.drawdown_52w, "drawdown_52w")}">${fmtPct(r.drawdown_52w)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.dist_ma5, "dist_ma5")}">${fmtPct(r.dist_ma5)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.dist_ma10, "dist_ma10")}">${fmtPct(r.dist_ma10)}</span></td>
        <td class="num"><span class="cell-chip" style="${cellStyle(r.dist_ma200, "dist_ma200")}">${fmtPct(r.dist_ma200)}</span></td>
        <td>
          <span class="ma-dot-strip">
            <span class="ma-pill ${r.above_ma5 ? "up" : "down"}">5</span>
            <span class="ma-pill ${r.above_ma10 ? "up" : "down"}">10</span>
            <span class="ma-pill ${r.above_ma200 ? "up" : "down"}">200</span>
          </span>
          <span style="color:#cbd5e1">${r.ma_regime}</span>
        </td>
      `;
      tr.addEventListener("click", () => {
        state.selectedTicker = r.ticker;
        state.maHoverIndex = null;
        renderDetailPanel();
        renderBubbleChart();
        renderTable();
      });
      els.tableBody.appendChild(tr);
    }
  }

  function populateSectorDropdown() {
    const sectors = state.items.filter((i) => i.level === "sector");
    els.sectorFilter.innerHTML = `<option value="ALL">All ${sectors.length} Sectors</option>`;
    for (const s of sectors) {
      const opt = document.createElement("option");
      opt.value = s.sector;
      opt.textContent = `${s.name} (${labelCode(s)})`;
      els.sectorFilter.appendChild(opt);
    }
    els.sectorFilter.value = "ALL";
  }

  function getCorrColor(r) {
    if (r === null || r === undefined || Number.isNaN(r)) {
      return { bg: "rgba(30, 41, 59, 0.5)", fg: "#64748b" };
    }
    const v = clamp(r, -1, 1);
    if (v >= 0) {
      let red, green, blue;
      if (v < 0.55) {
        const t = v / 0.55;
        red = lerp(27, 14, t);
        green = lerp(37, 116, t);
        blue = lerp(56, 165, t);
      } else {
        const t = (v - 0.55) / 0.45;
        red = lerp(14, 16, t);
        green = lerp(116, 163, t);
        blue = lerp(165, 118, t);
      }
      return { bg: rgb(red, green, blue, 0.85), fg: v > 0.35 ? "#f8fafc" : "#cbd5e1" };
    }
    const t = Math.abs(v);
    return {
      bg: rgb(lerp(45, 210, t), lerp(35, 38, t), lerp(52, 48, t), 0.88),
      fg: t > 0.25 ? "#fef2f2" : "#e2e8f0",
    };
  }

  function buildReturnMap(item, winKey) {
    const hist = item?.history || [];
    if (hist.length < 3) return new Map();
    let slice = hist;
    if (winKey === "custom") {
      const start = state.corrStartDate || hist[0].d;
      const end = state.corrEndDate || hist[hist.length - 1].d;
      let firstIdx = hist.findIndex((p) => p.d >= start);
      if (firstIdx < 0) firstIdx = 0;
      const startIdx = firstIdx > 0 ? firstIdx - 1 : 0;
      slice = hist.slice(startIdx).filter((p) => p.d <= end);
    } else if (winKey === "ytd") {
      const yr = hist[hist.length - 1].d.slice(0, 4);
      const firstIdx = hist.findIndex((p) => p.d.startsWith(yr));
      const startIdx = firstIdx > 0 ? firstIdx - 1 : 0;
      slice = hist.slice(startIdx);
    } else {
      const n = parseInt(winKey, 10) || 63;
      slice = hist.slice(-(n + 1));
    }
    const map = new Map();
    for (let i = 1; i < slice.length; i++) {
      const prev = slice[i - 1].c;
      const cur = slice[i].c;
      if (prev && cur) map.set(slice[i].d, (cur - prev) / prev);
    }
    return map;
  }

  function pearsonCorr(mapA, mapB) {
    const xs = [];
    const ys = [];
    for (const [d, va] of mapA.entries()) {
      const vb = mapB.get(d);
      if (vb !== undefined) {
        xs.push(va);
        ys.push(vb);
      }
    }
    const n = xs.length;
    if (n < 5) return { r: null, n };
    let sumX = 0, sumY = 0;
    for (let i = 0; i < n; i++) {
      sumX += xs[i];
      sumY += ys[i];
    }
    const meanX = sumX / n;
    const meanY = sumY / n;
    let num = 0, denX = 0, denY = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - meanX;
      const dy = ys[i] - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }
    const den = Math.sqrt(denX * denY);
    if (!den) return { r: 0, n };
    return { r: clamp(num / den, -1, 1), n };
  }

  function describeCorr(r) {
    if (r === null) return "Insufficient data";
    if (r >= 0.8) return "Very High Co-Movement";
    if (r >= 0.55) return "Strong Positive Correlation";
    if (r >= 0.25) return "Moderate Positive";
    if (r > -0.2) return "Low Correlation (Diversifier)";
    if (r > -0.5) return "Moderate Inverse Move";
    return "Strong Inverse / Hedge";
  }

  function renderCorrelationMatrix() {
    if (!state.payload || !els.corrTable) return;

    let items;
    if (state.corrScope === "sectors") {
      const benches = state.items.filter((i) => i.level === "benchmark");
      const secs = state.items.filter((i) => i.level === "sector");
      items = [...benches, ...secs];
    } else {
      items = getFilteredItems();
      if (items.length > 24) items = items.slice(0, 24);
    }

    const winLabels = {
      "10": "2-Week (10D)",
      "21": "1-Month (21D)",
      "63": "3-Month (63D)",
      "126": "6-Month (126D)",
      ytd: "Year-to-Date (YTD)",
      "252": "1-Year (252D)",
      "520": "2-Year (~500D)",
      custom: "Custom Range",
    };

    const retMaps = new Map();
    let minDate = null;
    let maxDate = null;
    for (const it of items) {
      const rm = buildReturnMap(it, state.corrWindow);
      retMaps.set(it.ticker, rm);
      for (const d of rm.keys()) {
        if (!minDate || d < minDate) minDate = d;
        if (!maxDate || d > maxDate) maxDate = d;
      }
    }
    const rangeTag = minDate && maxDate ? ` · ${minDate} → ${maxDate}` : "";
    els.corrTitle.textContent = `Daily Return Correlation Matrix — ${winLabels[state.corrWindow] || state.corrWindow}${rangeTag} (${items.length}×${items.length})`;

    const matrix = [];
    const pairs = [];
    for (let i = 0; i < items.length; i++) {
      const row = [];
      for (let j = 0; j < items.length; j++) {
        if (i === j) {
          row.push({ r: 1.0, n: retMaps.get(items[i].ticker).size });
        } else if (j < i) {
          row.push(matrix[j][i]);
        } else {
          const res = pearsonCorr(retMaps.get(items[i].ticker), retMaps.get(items[j].ticker));
          row.push(res);
          if (res.r !== null) pairs.push({ a: items[i], b: items[j], r: res.r, n: res.n });
        }
      }
      matrix.push(row);
    }

    const topHigh = [...pairs].sort((p, q) => q.r - p.r).slice(0, 3);
    const topLow = [...pairs].sort((p, q) => p.r - q.r).slice(0, 3);

    els.corrInsights.innerHTML = `
      <div class="corr-insight-box">
        <span class="corr-insight-label">Highest Co-Movement</span>
        <div class="corr-pair-pills">
          ${topHigh
            .map(
              (p) =>
                `<span class="corr-pair-pill" data-ticker="${p.a.ticker}">${labelCode(p.a)} / ${labelCode(p.b)} <strong class="pos">${p.r >= 0 ? "+" : ""}${p.r.toFixed(2)}</strong></span>`
            )
            .join("")}
        </div>
      </div>
      <div class="corr-insight-box">
        <span class="corr-insight-label">Lowest Correlation (Best Diversifiers)</span>
        <div class="corr-pair-pills">
          ${topLow
            .map(
              (p) =>
                `<span class="corr-pair-pill" data-ticker="${p.a.ticker}">${labelCode(p.a)} / ${labelCode(p.b)} <strong class="${p.r < 0 ? "neg" : "neu"}">${p.r >= 0 ? "+" : ""}${p.r.toFixed(2)}</strong></span>`
            )
            .join("")}
        </div>
      </div>
    `;

    els.corrInsights.querySelectorAll(".corr-pair-pill").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedTicker = el.dataset.ticker;
        state.maHoverIndex = null;
        renderDetailPanel();
        renderBubbleChart();
        renderTable();
      });
    });

    let html = "<thead><tr><th class='row-hdr'>Ticker</th>";
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      const cls = it.level === "benchmark" ? "bench-hdr" : "";
      html += `<th class="${cls}" data-col="${j}" data-ticker="${it.ticker}" title="${it.name}">${labelCode(it)}</th>`;
    }
    html += "</tr></thead><tbody>";

    for (let i = 0; i < items.length; i++) {
      const rowIt = items[i];
      const rowCls = rowIt.level === "benchmark" ? "row-hdr bench-hdr" : "row-hdr";
      html += `<tr><th class="${rowCls}" data-row="${i}" data-ticker="${rowIt.ticker}" title="${rowIt.name}">${labelCode(rowIt)}<span class="sub-lbl">${rowIt.short_name || rowIt.name.slice(0, 9)}</span></th>`;
      for (let j = 0; j < items.length; j++) {
        const cell = matrix[i][j];
        const isDiag = i === j;
        const { bg, fg } = isDiag
          ? { bg: "rgba(51, 65, 85, 0.35)", fg: "#94a3b8" }
          : getCorrColor(cell.r);
        const txt = cell.r === null ? "—" : cell.r.toFixed(2);
        html += `<td class="corr-cell ${isDiag ? "diag" : ""}" data-row="${i}" data-col="${j}" style="background:${bg};color:${fg}">${txt}</td>`;
      }
      html += "</tr>";
    }
    html += "</tbody>";
    els.corrTable.innerHTML = html;

    const clearHighlights = () => {
      els.corrTable.querySelectorAll(".hl-hdr").forEach((el) => el.classList.remove("hl-hdr"));
    };

    els.corrTable.querySelectorAll("th[data-ticker]").forEach((th) => {
      th.addEventListener("click", () => {
        state.selectedTicker = th.dataset.ticker;
        state.maHoverIndex = null;
        renderDetailPanel();
        renderBubbleChart();
        renderTable();
      });
    });

    els.corrTable.querySelectorAll("td.corr-cell").forEach((td) => {
      td.addEventListener("mouseenter", (e) => {
        const ri = parseInt(td.dataset.row, 10);
        const ci = parseInt(td.dataset.col, 10);
        clearHighlights();
        const rHdr = els.corrTable.querySelector(`th[data-row="${ri}"]`);
        const cHdr = els.corrTable.querySelector(`th[data-col="${ci}"]`);
        if (rHdr) rHdr.classList.add("hl-hdr");
        if (cHdr) cHdr.classList.add("hl-hdr");

        const a = items[ri];
        const b = items[ci];
        const res = matrix[ri][ci];
        els.corrTooltip.innerHTML = `
          <div class="tt-head">
            <span class="tt-title">${labelCode(a)} vs ${labelCode(b)}</span>
            <strong class="${res.r !== null && res.r < 0 ? "neg" : "pos"}">${res.r !== null ? (res.r >= 0 ? "+" : "") + res.r.toFixed(3) : "—"}</strong>
          </div>
          <div class="tt-sector">${a.name} &harr; ${b.name}</div>
          <div class="tt-grid">
            <div class="tt-row"><span>Regime</span><strong>${ri === ci ? "Self (1.00)" : describeCorr(res.r)}</strong></div>
            <div class="tt-row"><span>Trading Days</span><strong>${res.n}d</strong></div>
            <div class="tt-row"><span>${labelCode(a)} YTD</span><strong class="${clsSign(a.chg_ytd)}">${fmtPct(a.chg_ytd)}</strong></div>
            <div class="tt-row"><span>${labelCode(b)} YTD</span><strong class="${clsSign(b.chg_ytd)}">${fmtPct(b.chg_ytd)}</strong></div>
          </div>
        `;
        els.corrTooltip.classList.remove("hidden");
        positionCorrTooltip(e);
      });

      td.addEventListener("mousemove", positionCorrTooltip);
      td.addEventListener("click", () => {
        const ri = parseInt(td.dataset.row, 10);
        state.selectedTicker = items[ri].ticker;
        state.maHoverIndex = null;
        renderDetailPanel();
        renderBubbleChart();
        renderTable();
      });
    });

    els.corrWrap.onmouseleave = () => {
      clearHighlights();
      els.corrTooltip.classList.add("hidden");
    };
  }

  function positionCorrTooltip(e) {
    const wrapRect = els.corrWrap.getBoundingClientRect();
    const ttRect = els.corrTooltip.getBoundingClientRect();
    const mx = e.clientX - wrapRect.left + els.corrWrap.scrollLeft;
    const my = e.clientY - wrapRect.top + els.corrWrap.scrollTop;
    let left = mx + 14;
    let top = my + 14;
    if (left + ttRect.width > els.corrWrap.scrollWidth - 8) left = mx - ttRect.width - 14;
    if (top + ttRect.height > wrapRect.height - 8) top = Math.max(8, my - ttRect.height - 14);
    els.corrTooltip.style.left = `${Math.max(8, left)}px`;
    els.corrTooltip.style.top = `${Math.max(8, top)}px`;
  }

  function applyMarketChrome() {
    const cfg = MARKET_CFG[state.market];
    els.brandDot.classList.toggle("tw-dot", state.market === "tw");
    els.appTitle.textContent = cfg.title;
    els.appSubtitle.innerHTML = cfg.subtitle;
    els.scopeSecBtn.textContent = cfg.scopeLabels.sector;
    els.scopeSubBtn.textContent = cfg.scopeLabels.subsector;
    els.scopeAllBtn.textContent = cfg.scopeLabels.all;
    els.benchToggleLabel.textContent = cfg.benchToggleLabel;
    els.corrScopeSecBtn.textContent = cfg.corrSecLabel;
    els.tableTitle.textContent = cfg.tableTitle;
    els.tableSearch.placeholder = cfg.searchPlaceholder;
    els.marketSwitchGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.market === state.market);
    });
  }

  function initCustomCorrDates(forceReset = false) {
    const sample = state.items.find((it) => it.history && it.history.length > 20);
    if (!sample) return;
    const hist = sample.history;
    const minD = hist[0].d;
    const maxD = hist[hist.length - 1].d;
    els.corrStartDate.min = minD;
    els.corrStartDate.max = maxD;
    els.corrEndDate.min = minD;
    els.corrEndDate.max = maxD;
    if (forceReset || !state.corrStartDate || state.corrStartDate < minD) {
      const defStart = hist[Math.max(0, hist.length - 64)].d;
      state.corrStartDate = defStart;
      els.corrStartDate.value = defStart;
    }
    if (forceReset || !state.corrEndDate || state.corrEndDate > maxD) {
      state.corrEndDate = maxD;
      els.corrEndDate.value = maxD;
    }
  }

  function renderAll() {
    document.querySelectorAll(".scatter-only").forEach((el) => {
      el.style.display = state.viewMode === "scatter" ? "flex" : "none";
    });
    renderKpis();
    renderBubbleChart();
    renderDetailPanel();
    renderCorrelationMatrix();
    renderTable();
  }

  function hitTestBubble(mx, my) {
    for (let i = state.bubbleLayout.length - 1; i >= 0; i--) {
      const n = state.bubbleLayout[i];
      if (Math.hypot(mx - n.x, my - n.y) <= n.r) return n;
    }
    return null;
  }

  function showTooltip(node, mx, my) {
    const it = node.item;
    els.bubbleTooltip.innerHTML = `
      <div class="tt-head">
        <span class="tt-title">${labelCode(it)} — ${it.name}</span>
        <strong>${fmtVal(it.price, itemUnit(it))}</strong>
      </div>
      <div class="tt-sector">${it.sector} &middot; ${it.ma_regime}</div>
      <div class="tt-grid">
        <div class="tt-row"><span>1D %</span><strong class="${clsSign(it.chg_1d)}">${fmtPct(it.chg_1d)}</strong></div>
        <div class="tt-row"><span>YTD %</span><strong class="${clsSign(it.chg_ytd)}">${fmtPct(it.chg_ytd)}</strong></div>
        <div class="tt-row"><span>5D %</span><strong class="${clsSign(it.chg_5d)}">${fmtPct(it.chg_5d)}</strong></div>
        <div class="tt-row"><span>1M %</span><strong class="${clsSign(it.chg_1m)}">${fmtPct(it.chg_1m)}</strong></div>
        <div class="tt-row"><span>52W Drop</span><strong class="${clsSign(it.drawdown_52w)}">${fmtPct(it.drawdown_52w)}</strong></div>
        <div class="tt-row"><span>Rel Vol</span><strong>${(it.rel_vol ?? 1).toFixed(2)}x</strong></div>
        <div class="tt-row"><span>vs MA5</span><strong class="${clsSign(it.dist_ma5)}">${fmtPct(it.dist_ma5)}</strong></div>
        <div class="tt-row"><span>vs MA10</span><strong class="${clsSign(it.dist_ma10)}">${fmtPct(it.dist_ma10)}</strong></div>
        <div class="tt-row"><span>vs MA200</span><strong class="${clsSign(it.dist_ma200)}">${fmtPct(it.dist_ma200)}</strong></div>
      </div>
    `;
    els.bubbleTooltip.classList.remove("hidden");

    const stageRect = els.bubbleStage.getBoundingClientRect();
    const ttRect = els.bubbleTooltip.getBoundingClientRect();
    let left = mx + 16;
    let top = my + 14;
    if (left + ttRect.width > stageRect.width - 8) left = mx - ttRect.width - 16;
    if (top + ttRect.height > stageRect.height - 8) top = my - ttRect.height - 14;
    els.bubbleTooltip.style.left = `${Math.max(8, left)}px`;
    els.bubbleTooltip.style.top = `${Math.max(8, top)}px`;
  }

  function hideTooltip() {
    els.bubbleTooltip.classList.add("hidden");
  }

  async function loadMarket(marketId, bustCache = false) {
    state.market = marketId;
    window.history.replaceState(null, "", `#${marketId}`);
    applyMarketChrome();

    els.refreshBtn.disabled = true;
    els.refreshIcon.classList.add("spinning");
    els.errorNotice.textContent = "";

    try {
      let data = !bustCache ? state.cache.get(marketId) : null;
      if (!data) {
        const url = `${MARKET_CFG[marketId].dataUrl}?t=${Date.now()}`;
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${url}`);
        data = await resp.json();
        state.cache.set(marketId, data);
      }

      state.payload = data;
      state.items = data.items || [];
      state.byTicker = new Map(state.items.map((it) => [it.ticker, it]));
      state.sectorFilter = "ALL";
      state.selectedTicker = MARKET_CFG[marketId].defaultSelected;
      state.maHoverIndex = null;

      els.marketDateBadge.textContent = `Market Date: ${data.market_date || "—"}`;
      const ts = data.updated_at ? data.updated_at.replace("T", " ").slice(0, 19) : "—";
      els.updatedAtBadge.textContent = `Updated: ${ts}`;

      populateSectorDropdown();
      initCustomCorrDates(true);
      renderAll();
    } catch (err) {
      els.errorNotice.textContent = `Error loading data: ${err.message}`;
    } finally {
      els.refreshBtn.disabled = false;
      els.refreshIcon.classList.remove("spinning");
    }
  }

  els.marketSwitchGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn || btn.dataset.market === state.market) return;
    loadMarket(btn.dataset.market, false);
  });

  els.refreshBtn.addEventListener("click", () => loadMarket(state.market, true));

  els.viewModeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    els.viewModeGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.viewMode = btn.dataset.mode;
    renderAll();
  });

  els.scopeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    els.scopeGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.scope = btn.dataset.scope;
    renderAll();
  });

  els.sectorFilter.addEventListener("change", (e) => {
    state.sectorFilter = e.target.value;
    if (state.sectorFilter !== "ALL" && state.scope === "sector") {
      state.scope = "all";
      els.scopeGroup.querySelectorAll(".seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.scope === "all");
      });
    }
    renderAll();
  });

  function syncTimeframeButtons() {
    els.timeframeGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tf === state.colorMetric);
    });
  }

  els.timeframeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    const tf = btn.dataset.tf;
    state.colorMetric = tf;
    state.yMetric = tf;
    els.colorMetric.value = tf;
    els.yMetric.value = tf;
    syncTimeframeButtons();
    renderAll();
  });

  els.chartRangeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".mini-btn");
    if (!btn) return;
    els.chartRangeGroup.querySelectorAll(".mini-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.chartRange = btn.dataset.range;
    state.maHoverIndex = null;
    const item = state.byTicker.get(state.selectedTicker);
    if (item) renderMaLineChart(item);
  });

  els.colorMetric.addEventListener("change", (e) => {
    state.colorMetric = e.target.value;
    syncTimeframeButtons();
    renderAll();
  });

  els.xMetric.addEventListener("change", (e) => {
    state.xMetric = e.target.value;
    renderBubbleChart();
  });

  els.yMetric.addEventListener("change", (e) => {
    state.yMetric = e.target.value;
    renderBubbleChart();
  });

  els.sizeMetric.addEventListener("change", (e) => {
    state.sizeMetric = e.target.value;
    renderBubbleChart();
  });

  els.showBenchmarksToggle.addEventListener("change", (e) => {
    state.showBenchmarks = e.target.checked;
    renderAll();
  });

  els.dropsOnlyToggle.addEventListener("change", (e) => {
    state.dropsOnly = e.target.checked;
    renderBubbleChart();
  });

  els.corrScopeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    els.corrScopeGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.corrScope = btn.dataset.cscope;
    renderCorrelationMatrix();
  });

  els.corrWindowGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    els.corrWindowGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.corrWindow = btn.dataset.cwin;
    els.corrCustomDates.classList.toggle("hidden", state.corrWindow !== "custom");
    if (state.corrWindow === "custom") initCustomCorrDates(false);
    renderCorrelationMatrix();
  });

  els.corrStartDate.addEventListener("change", (e) => {
    state.corrStartDate = e.target.value;
    if (state.corrWindow === "custom") renderCorrelationMatrix();
  });

  els.corrEndDate.addEventListener("change", (e) => {
    state.corrEndDate = e.target.value;
    if (state.corrWindow === "custom") renderCorrelationMatrix();
  });

  els.tableSearch.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderTable();
  });

  document.querySelectorAll("#dataTable thead th").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (!key) return;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      } else {
        state.sortKey = key;
        state.sortDir = "asc";
      }
      renderTable();
    });
  });

  [
    [els.toggleMa5, "showMa5"],
    [els.toggleMa10, "showMa10"],
    [els.toggleMa200, "showMa200"],
  ].forEach(([checkbox, key]) => {
    checkbox.addEventListener("change", (e) => {
      state[key] = e.target.checked;
      const item = state.byTicker.get(state.selectedTicker);
      if (item) renderMaLineChart(item);
    });
  });

  els.bubbleCanvas.addEventListener("mousemove", (e) => {
    const rect = els.bubbleCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = hitTestBubble(mx, my);
    const nextHover = hit ? hit.item.ticker : null;

    if (hit) {
      showTooltip(hit, mx, my);
      els.bubbleCanvas.style.cursor = "pointer";
    } else {
      hideTooltip();
      els.bubbleCanvas.style.cursor = "default";
    }

    if (nextHover !== state.hoveredTicker) {
      state.hoveredTicker = nextHover;
      renderBubbleChart();
    }
  });

  els.bubbleCanvas.addEventListener("mouseleave", () => {
    hideTooltip();
    if (state.hoveredTicker !== null) {
      state.hoveredTicker = null;
      renderBubbleChart();
    }
  });

  els.bubbleCanvas.addEventListener("click", (e) => {
    const rect = els.bubbleCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = hitTestBubble(mx, my);
    if (hit) {
      state.selectedTicker = hit.item.ticker;
      state.maHoverIndex = null;
      renderDetailPanel();
      renderBubbleChart();
      renderTable();
    }
  });

  function updateMaScrubFromClientX(clientX) {
    const item = state.byTicker.get(state.selectedTicker);
    const hist = getChartHistory(item);
    if (!item || !hist || hist.length < 2) return;
    const rect = els.maLineCanvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const padLeft = 58;
    const padRight = 16;
    const ratio = clamp((mx - padLeft) / (rect.width - padLeft - padRight), 0, 1);
    const idx = Math.round(ratio * (hist.length - 1));
    if (idx !== state.maHoverIndex) {
      state.maHoverIndex = idx;
      renderMaLineChart(item);
    }
  }

  els.maLineCanvas.addEventListener("mousemove", (e) => {
    updateMaScrubFromClientX(e.clientX);
  });

  els.maLineCanvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        updateMaScrubFromClientX(e.touches[0].clientX);
      }
    },
    { passive: true }
  );

  els.maLineCanvas.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0]) {
        e.preventDefault();
        updateMaScrubFromClientX(e.touches[0].clientX);
      }
    },
    { passive: false }
  );

  els.maLineCanvas.addEventListener("touchend", () => {
    if (state.maHoverIndex !== null) {
      state.maHoverIndex = null;
      const item = state.byTicker.get(state.selectedTicker);
      if (item) renderMaLineChart(item);
    }
  });

  els.maLineCanvas.addEventListener("mouseleave", () => {
    if (state.maHoverIndex !== null) {
      state.maHoverIndex = null;
      const item = state.byTicker.get(state.selectedTicker);
      if (item) renderMaLineChart(item);
    }
  });

  window.addEventListener("resize", () => {
    renderBubbleChart();
    const item = state.byTicker.get(state.selectedTicker);
    if (item) renderMaLineChart(item);
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  loadMarket(state.market, false);
})();
