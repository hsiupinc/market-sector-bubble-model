"""
Taiwan Stock Market (TWSE) Sector & Subsector Taxonomy.

Official TWSE structure (expanded July 2023):
- 33 Official TWSE Industry Categories

For daily bubble tracking, MA5/MA10/MA200 trend analysis, and correlation
modeling, we group the Taiwan market into 12 Major Sectors (computed live as
equal-weighted composite indices from their liquid TWSE leaders), plus
46 liquid Subsector Leaders & Taiwan Sector ETFs, and 2 Market Benchmarks
(^TWII TAIEX and 0050.TW Yuanta Taiwan 50).
"""

TWSE_SUMMARY = {
    "official_categories": 33,
    "major_sectors": 12,
    "subsectors": 46,
    "benchmarks": 2,
}

BENCHMARKS = [
    {
        "ticker": "^TWII",
        "display_ticker": "TAIEX",
        "name": "TAIEX 加權指數",
        "short_name": "加權指數",
        "level": "benchmark",
        "sector": "Market Benchmark",
        "sector_ticker": "^TWII",
        "weight": 20.0,
        "price_unit": "pts",
        "description": "Taiwan Capitalization Weighted Stock Index (發行量加權股價指數)",
    },
    {
        "ticker": "0050.TW",
        "display_ticker": "0050",
        "name": "Taiwan 50 元大台灣50",
        "short_name": "台灣50",
        "level": "benchmark",
        "sector": "Market Benchmark",
        "sector_ticker": "0050.TW",
        "weight": 20.0,
        "price_unit": "TWD",
        "description": "Yuanta/P-shares Taiwan Top 50 ETF (FTSE TWSE Taiwan 50)",
    },
]

# 12 Major Taiwan Market Sectors (each computed as an Equal-Weight Composite Index of its core leaders)
SECTORS = [
    {
        "ticker": "TW-SEMI",
        "display_ticker": "SEMI",
        "name": "Semiconductors 半導體",
        "short_name": "半導體",
        "level": "sector",
        "sector": "Semiconductors 半導體",
        "sector_ticker": "TW-SEMI",
        "weight": 36.0,
        "price_unit": "idx",
        "constituents": ["2330.TW", "2454.TW", "3711.TW", "2303.TW"],
        "description": "Equal-weight index: TSMC (2330), MediaTek (2454), ASE (3711), UMC (2303)",
    },
    {
        "ticker": "TW-AI",
        "display_ticker": "AI/PC",
        "name": "AI Servers & PC 電腦週邊",
        "short_name": "AI伺服器",
        "level": "sector",
        "sector": "AI Servers & PC 電腦週邊",
        "sector_ticker": "TW-AI",
        "weight": 12.5,
        "price_unit": "idx",
        "constituents": ["2382.TW", "3231.TW", "6669.TW", "2357.TW"],
        "description": "Equal-weight index: Quanta (2382), Wistron (3231), Wiwynn (6669), ASUS (2357)",
    },
    {
        "ticker": "TW-ELEC",
        "display_ticker": "ELEC",
        "name": "Electronics & PCB 電子零組件",
        "short_name": "電子零組件",
        "level": "sector",
        "sector": "Electronics & PCB 電子零組件",
        "sector_ticker": "TW-ELEC",
        "weight": 12.0,
        "price_unit": "idx",
        "constituents": ["2317.TW", "2308.TW", "2327.TW", "3037.TW"],
        "description": "Equal-weight index: Hon Hai (2317), Delta (2308), Yageo (2327), Unimicron (3037)",
    },
    {
        "ticker": "TW-FIN",
        "display_ticker": "FIN",
        "name": "Financials 金融保險",
        "short_name": "金融保險",
        "level": "sector",
        "sector": "Financials 金融保險",
        "sector_ticker": "TW-FIN",
        "weight": 12.0,
        "price_unit": "idx",
        "constituents": ["2881.TW", "2882.TW", "2891.TW", "2886.TW"],
        "description": "Equal-weight index: Fubon (2881), Cathay (2882), CTBC (2891), Mega (2886)",
    },
    {
        "ticker": "TW-OPT",
        "display_ticker": "TEL/OPT",
        "name": "Telecom & Optics 通信光電",
        "short_name": "通信光電",
        "level": "sector",
        "sector": "Telecom & Optics 通信光電",
        "sector_ticker": "TW-OPT",
        "weight": 5.5,
        "price_unit": "idx",
        "constituents": ["2412.TW", "3008.TW", "2345.TW", "3045.TW"],
        "description": "Equal-weight index: Chunghwa (2412), Largan (3008), Accton (2345), TW Mobile (3045)",
    },
    {
        "ticker": "TW-SHIP",
        "display_ticker": "SHIP",
        "name": "Shipping & Air 航運業",
        "short_name": "航運業",
        "level": "sector",
        "sector": "Shipping & Air 航運業",
        "sector_ticker": "TW-SHIP",
        "weight": 4.5,
        "price_unit": "idx",
        "constituents": ["2603.TW", "2609.TW", "2615.TW", "2618.TW"],
        "description": "Equal-weight index: Evergreen (2603), Yang Ming (2609), Wan Hai (2615), EVA Air (2618)",
    },
    {
        "ticker": "TW-PWR",
        "display_ticker": "POWER",
        "name": "Heavy Power & Grid 重電電機",
        "short_name": "重電電機",
        "level": "sector",
        "sector": "Heavy Power & Grid 重電電機",
        "sector_ticker": "TW-PWR",
        "weight": 3.8,
        "price_unit": "idx",
        "constituents": ["1519.TW", "1513.TW", "1503.TW", "1504.TW"],
        "description": "Equal-weight index: Fortune Elec (1519), Chung-Hsin (1513), Shihlin (1503), TECO (1504)",
    },
    {
        "ticker": "TW-CONS",
        "display_ticker": "CONS",
        "name": "Food & Consumer 食品消費",
        "short_name": "食品消費",
        "level": "sector",
        "sector": "Food & Consumer 食品消費",
        "sector_ticker": "TW-CONS",
        "weight": 3.5,
        "price_unit": "idx",
        "constituents": ["1216.TW", "2912.TW", "9910.TW", "1476.TW"],
        "description": "Equal-weight index: Uni-President (1216), 7-11 (2912), Feng Tay (9910), Eclat (1476)",
    },
    {
        "ticker": "TW-CHEM",
        "display_ticker": "CHEM",
        "name": "Plastics & Petrochem 塑化油電",
        "short_name": "塑化油電",
        "level": "sector",
        "sector": "Plastics & Petrochem 塑化油電",
        "sector_ticker": "TW-CHEM",
        "weight": 3.0,
        "price_unit": "idx",
        "constituents": ["1301.TW", "1303.TW", "6505.TW"],
        "description": "Equal-weight index: Formosa Plastics (1301), Nan Ya (1303), Formosa Petrochem (6505)",
    },
    {
        "ticker": "TW-MAT",
        "display_ticker": "STEEL",
        "name": "Steel & Cement 鋼鐵水泥",
        "short_name": "鋼鐵水泥",
        "level": "sector",
        "sector": "Steel & Cement 鋼鐵水泥",
        "sector_ticker": "TW-MAT",
        "weight": 2.8,
        "price_unit": "idx",
        "constituents": ["2002.TW", "1101.TW", "1102.TW", "2027.TW"],
        "description": "Equal-weight index: China Steel (2002), TW Cement (1101), Asia Cement (1102), Ta Chen (2027)",
    },
    {
        "ticker": "TW-BIO",
        "display_ticker": "BIOTECH",
        "name": "Biotech & Pharma 生技醫療",
        "short_name": "生技醫療",
        "level": "sector",
        "sector": "Biotech & Pharma 生技醫療",
        "sector_ticker": "TW-BIO",
        "weight": 2.4,
        "price_unit": "idx",
        "constituents": ["6446.TW", "1795.TW", "6472.TW"],
        "description": "Equal-weight index: PharmaEssentia (6446), Lotus Pharma (1795), Bora Pharma (6472)",
    },
    {
        "ticker": "TW-PROP",
        "display_ticker": "PROP",
        "name": "Construction & Autos 營建汽車",
        "short_name": "營建汽車",
        "level": "sector",
        "sector": "Construction & Autos 營建汽車",
        "sector_ticker": "TW-PROP",
        "weight": 2.0,
        "price_unit": "idx",
        "constituents": ["2207.TW", "2542.TW", "2520.TW", "5522.TW"],
        "description": "Equal-weight index: Hotai Motor (2207), Highwealth (2542), Kindom (2520), Farglory (5522)",
    },
]

# 46 Liquid Taiwan Subsector Leaders & Sector ETFs
SUBSECTORS = [
    # Semiconductors
    {"ticker": "2330.TW", "display_ticker": "2330", "name": "TSMC 台積電 (Foundry)", "short_name": "台積電", "level": "subsector", "sector": "Semiconductors 半導體", "sector_ticker": "TW-SEMI", "weight": 15.0, "price_unit": "TWD", "description": "Taiwan Semiconductor Manufacturing — Advanced Foundry"},
    {"ticker": "2454.TW", "display_ticker": "2454", "name": "MediaTek 聯發科 (IC Design)", "short_name": "聯發科", "level": "subsector", "sector": "Semiconductors 半導體", "sector_ticker": "TW-SEMI", "weight": 7.5, "price_unit": "TWD", "description": "MediaTek — Mobile & Edge AI SoC IC Design"},
    {"ticker": "3711.TW", "display_ticker": "3711", "name": "ASE Tech 日月光 (OSAT)", "short_name": "日月光", "level": "subsector", "sector": "Semiconductors 半導體", "sector_ticker": "TW-SEMI", "weight": 4.5, "price_unit": "TWD", "description": "ASE Technology — CoWoS / Advanced Packaging & Testing"},
    {"ticker": "2303.TW", "display_ticker": "2303", "name": "UMC 聯電 (Mature Foundry)", "short_name": "聯電", "level": "subsector", "sector": "Semiconductors 半導體", "sector_ticker": "TW-SEMI", "weight": 3.5, "price_unit": "TWD", "description": "United Microelectronics — Mature Node Foundry"},
    {"ticker": "00891.TW", "display_ticker": "00891", "name": "CTBC Semi ETF 中信關鍵半導體", "short_name": "半導體ETF", "level": "subsector", "sector": "Semiconductors 半導體", "sector_ticker": "TW-SEMI", "weight": 6.0, "price_unit": "TWD", "description": "CTBC Taiwan ESG Semiconductor ETF"},

    # AI Servers & PC
    {"ticker": "2382.TW", "display_ticker": "2382", "name": "Quanta 廣達 (AI Servers)", "short_name": "廣達", "level": "subsector", "sector": "AI Servers & PC 電腦週邊", "sector_ticker": "TW-AI", "weight": 5.5, "price_unit": "TWD", "description": "Quanta Computer — Hyperscale AI Server ODM"},
    {"ticker": "3231.TW", "display_ticker": "3231", "name": "Wistron 緯創 (AI Boards)", "short_name": "緯創", "level": "subsector", "sector": "AI Servers & PC 電腦週邊", "sector_ticker": "TW-AI", "weight": 3.8, "price_unit": "TWD", "description": "Wistron — GPU Baseboards & Enterprise Servers"},
    {"ticker": "6669.TW", "display_ticker": "6669", "name": "Wiwynn 緯穎 (Cloud Servers)", "short_name": "緯穎", "level": "subsector", "sector": "AI Servers & PC 電腦週邊", "sector_ticker": "TW-AI", "weight": 4.2, "price_unit": "TWD", "description": "Wiwynn — Direct-to-CSP Cloud & AI Racks"},
    {"ticker": "2357.TW", "display_ticker": "2357", "name": "ASUS 華碩 (AI PC / GPU)", "short_name": "華碩", "level": "subsector", "sector": "AI Servers & PC 電腦週邊", "sector_ticker": "TW-AI", "weight": 3.4, "price_unit": "TWD", "description": "ASUSTeK Computer — PC, Motherboards & AI Servers"},

    # Electronics & Components
    {"ticker": "2317.TW", "display_ticker": "2317", "name": "Hon Hai 鴻海 (EMS / AI Rack)", "short_name": "鴻海", "level": "subsector", "sector": "Electronics & PCB 電子零組件", "sector_ticker": "TW-ELEC", "weight": 8.0, "price_unit": "TWD", "description": "Hon Hai Precision (Foxconn) — AI Server Systems & Consumer EMS"},
    {"ticker": "2308.TW", "display_ticker": "2308", "name": "Delta 台達電 (Power/Thermal)", "short_name": "台達電", "level": "subsector", "sector": "Electronics & PCB 電子零組件", "sector_ticker": "TW-ELEC", "weight": 5.5, "price_unit": "TWD", "description": "Delta Electronics — AI Data Center Power & Liquid Cooling"},
    {"ticker": "2327.TW", "display_ticker": "2327", "name": "Yageo 國巨 (Passive Comp.)", "short_name": "國巨", "level": "subsector", "sector": "Electronics & PCB 電子零組件", "sector_ticker": "TW-ELEC", "weight": 3.0, "price_unit": "TWD", "description": "Yageo — MLCC, Resistors & Tantalum Capacitors"},
    {"ticker": "3037.TW", "display_ticker": "3037", "name": "Unimicron 欣興 (ABF / PCB)", "short_name": "欣興", "level": "subsector", "sector": "Electronics & PCB 電子零組件", "sector_ticker": "TW-ELEC", "weight": 3.0, "price_unit": "TWD", "description": "Unimicron — IC Substrates (ABF) & High-Layer PCB"},
    {"ticker": "0052.TW", "display_ticker": "0052", "name": "Fubon Tech ETF 富邦科技", "short_name": "科技ETF", "level": "subsector", "sector": "Electronics & PCB 電子零組件", "sector_ticker": "TW-ELEC", "weight": 5.5, "price_unit": "TWD", "description": "Fubon FTSE TWSE Taiwan Technology ETF"},

    # Telecom & Optics
    {"ticker": "2412.TW", "display_ticker": "2412", "name": "Chunghwa 中華電 (Telecom)", "short_name": "中華電", "level": "subsector", "sector": "Telecom & Optics 通信光電", "sector_ticker": "TW-OPT", "weight": 4.8, "price_unit": "TWD", "description": "Chunghwa Telecom — Defensive Telecom Leader"},
    {"ticker": "3008.TW", "display_ticker": "3008", "name": "Largan 大立光 (Optics)", "short_name": "大立光", "level": "subsector", "sector": "Telecom & Optics 通信光電", "sector_ticker": "TW-OPT", "weight": 3.2, "price_unit": "TWD", "description": "Largan Precision — Smartphone Optical Lenses"},
    {"ticker": "2345.TW", "display_ticker": "2345", "name": "Accton 智邦 (AI Switches)", "short_name": "智邦", "level": "subsector", "sector": "Telecom & Optics 通信光電", "sector_ticker": "TW-OPT", "weight": 3.5, "price_unit": "TWD", "description": "Accton Technology — 400G/800G Data Center Networking"},
    {"ticker": "3045.TW", "display_ticker": "3045", "name": "TW Mobile 台灣大 (Telecom)", "short_name": "台灣大", "level": "subsector", "sector": "Telecom & Optics 通信光電", "sector_ticker": "TW-OPT", "weight": 3.0, "price_unit": "TWD", "description": "Taiwan Mobile — Wireless & Broadband Telecom"},

    # Financials
    {"ticker": "2881.TW", "display_ticker": "2881", "name": "Fubon Fin 富邦金 (Life/Bank)", "short_name": "富邦金", "level": "subsector", "sector": "Financials 金融保險", "sector_ticker": "TW-FIN", "weight": 5.5, "price_unit": "TWD", "description": "Fubon Financial Holding — Life Insurance & Banking"},
    {"ticker": "2882.TW", "display_ticker": "2882", "name": "Cathay Fin 國泰金 (Insurance)", "short_name": "國泰金", "level": "subsector", "sector": "Financials 金融保險", "sector_ticker": "TW-FIN", "weight": 5.0, "price_unit": "TWD", "description": "Cathay Financial Holding — Life Insurance & Banking"},
    {"ticker": "2891.TW", "display_ticker": "2891", "name": "CTBC Fin 中信金 (Banking)", "short_name": "中信金", "level": "subsector", "sector": "Financials 金融保險", "sector_ticker": "TW-FIN", "weight": 4.2, "price_unit": "TWD", "description": "CTBC Financial Holding — Commercial & Retail Banking"},
    {"ticker": "2886.TW", "display_ticker": "2886", "name": "Mega Fin 兆豐金 (State Bank)", "short_name": "兆豐金", "level": "subsector", "sector": "Financials 金融保險", "sector_ticker": "TW-FIN", "weight": 3.8, "price_unit": "TWD", "description": "Mega Financial Holding — FX & Corporate Banking"},
    {"ticker": "0055.TW", "display_ticker": "0055", "name": "Yuanta Fin ETF 元大MSCI金融", "short_name": "金融ETF", "level": "subsector", "sector": "Financials 金融保險", "sector_ticker": "TW-FIN", "weight": 4.5, "price_unit": "TWD", "description": "Yuanta MSCI Taiwan Financials ETF"},

    # Shipping & Air
    {"ticker": "2603.TW", "display_ticker": "2603", "name": "Evergreen 長榮 (Container)", "short_name": "長榮", "level": "subsector", "sector": "Shipping & Air 航運業", "sector_ticker": "TW-SHIP", "weight": 4.0, "price_unit": "TWD", "description": "Evergreen Marine — Global Container Shipping"},
    {"ticker": "2609.TW", "display_ticker": "2609", "name": "Yang Ming 陽明 (Container)", "short_name": "陽明", "level": "subsector", "sector": "Shipping & Air 航運業", "sector_ticker": "TW-SHIP", "weight": 2.6, "price_unit": "TWD", "description": "Yang Ming Marine Transport — Container Shipping"},
    {"ticker": "2615.TW", "display_ticker": "2615", "name": "Wan Hai 萬海 (Intra-Asia)", "short_name": "萬海", "level": "subsector", "sector": "Shipping & Air 航運業", "sector_ticker": "TW-SHIP", "weight": 2.6, "price_unit": "TWD", "description": "Wan Hai Lines — Container Shipping"},
    {"ticker": "2618.TW", "display_ticker": "2618", "name": "EVA Air 長榮航 (Airlines)", "short_name": "長榮航", "level": "subsector", "sector": "Shipping & Air 航運業", "sector_ticker": "TW-SHIP", "weight": 2.8, "price_unit": "TWD", "description": "EVA Airways — Passenger & Air Cargo"},

    # Heavy Power & Grid
    {"ticker": "1519.TW", "display_ticker": "1519", "name": "Fortune Elec 華城 (Grid)", "short_name": "華城", "level": "subsector", "sector": "Heavy Power & Grid 重電電機", "sector_ticker": "TW-PWR", "weight": 3.0, "price_unit": "TWD", "description": "Fortune Electric — High-Voltage Power Transformers"},
    {"ticker": "1513.TW", "display_ticker": "1513", "name": "Chung-Hsin 中興電 (GIS)", "short_name": "中興電", "level": "subsector", "sector": "Heavy Power & Grid 重電電機", "sector_ticker": "TW-PWR", "weight": 2.4, "price_unit": "TWD", "description": "Chung-Hsin Electric — GIS Switchgear & Hydrogen"},
    {"ticker": "1503.TW", "display_ticker": "1503", "name": "Shihlin Elec 士電 (Heavy)", "short_name": "士電", "level": "subsector", "sector": "Heavy Power & Grid 重電電機", "sector_ticker": "TW-PWR", "weight": 2.4, "price_unit": "TWD", "description": "Shihlin Electric — Power Equipment & EV Motors"},
    {"ticker": "1504.TW", "display_ticker": "1504", "name": "TECO 東元 (Motors/Power)", "short_name": "東元", "level": "subsector", "sector": "Heavy Power & Grid 重電電機", "sector_ticker": "TW-PWR", "weight": 2.4, "price_unit": "TWD", "description": "TECO Electric & Machinery — Industrial Motors & Grid"},

    # Food & Consumer
    {"ticker": "1216.TW", "display_ticker": "1216", "name": "Uni-President 統一 (Food)", "short_name": "統一", "level": "subsector", "sector": "Food & Consumer 食品消費", "sector_ticker": "TW-CONS", "weight": 3.6, "price_unit": "TWD", "description": "Uni-President Enterprises — Food, Beverage & Retail"},
    {"ticker": "2912.TW", "display_ticker": "2912", "name": "PCSC 統一超 (7-Eleven)", "short_name": "統一超", "level": "subsector", "sector": "Food & Consumer 食品消費", "sector_ticker": "TW-CONS", "weight": 3.0, "price_unit": "TWD", "description": "President Chain Store — Convenience Retail"},
    {"ticker": "9910.TW", "display_ticker": "9910", "name": "Feng Tay 豐泰 (Footwear)", "short_name": "豐泰", "level": "subsector", "sector": "Food & Consumer 食品消費", "sector_ticker": "TW-CONS", "weight": 2.2, "price_unit": "TWD", "description": "Feng Tay Enterprises — Athletic Footwear OEM"},
    {"ticker": "1476.TW", "display_ticker": "1476", "name": "Eclat 儒鴻 (Textiles)", "short_name": "儒鴻", "level": "subsector", "sector": "Food & Consumer 食品消費", "sector_ticker": "TW-CONS", "weight": 2.2, "price_unit": "TWD", "description": "Eclat Textile — Functional Apparel & Fabrics"},

    # Plastics & Petrochem
    {"ticker": "1301.TW", "display_ticker": "1301", "name": "Formosa Plast 台塑 (Plastics)", "short_name": "台塑", "level": "subsector", "sector": "Plastics & Petrochem 塑化油電", "sector_ticker": "TW-CHEM", "weight": 3.0, "price_unit": "TWD", "description": "Formosa Plastics — Petrochemical & PVC Leader"},
    {"ticker": "1303.TW", "display_ticker": "1303", "name": "Nan Ya 南亞 (Chem/Materials)", "short_name": "南亞", "level": "subsector", "sector": "Plastics & Petrochem 塑化油電", "sector_ticker": "TW-CHEM", "weight": 3.0, "price_unit": "TWD", "description": "Nan Ya Plastics — Electronic Materials & Plastics"},
    {"ticker": "6505.TW", "display_ticker": "6505", "name": "FPCC 台塑化 (Refining)", "short_name": "台塑化", "level": "subsector", "sector": "Plastics & Petrochem 塑化油電", "sector_ticker": "TW-CHEM", "weight": 3.2, "price_unit": "TWD", "description": "Formosa Petrochemical — Refining & Olefins"},

    # Steel & Cement
    {"ticker": "2002.TW", "display_ticker": "2002", "name": "China Steel 中鋼 (Steel)", "short_name": "中鋼", "level": "subsector", "sector": "Steel & Cement 鋼鐵水泥", "sector_ticker": "TW-MAT", "weight": 3.0, "price_unit": "TWD", "description": "China Steel Corp — Integrated Steel Mill"},
    {"ticker": "1101.TW", "display_ticker": "1101", "name": "TW Cement 台泥 (Cement)", "short_name": "台泥", "level": "subsector", "sector": "Steel & Cement 鋼鐵水泥", "sector_ticker": "TW-MAT", "weight": 2.6, "price_unit": "TWD", "description": "Taiwan Cement — Cement & Energy Storage"},
    {"ticker": "1102.TW", "display_ticker": "1102", "name": "Asia Cement 亞泥 (Cement)", "short_name": "亞泥", "level": "subsector", "sector": "Steel & Cement 鋼鐵水泥", "sector_ticker": "TW-MAT", "weight": 2.2, "price_unit": "TWD", "description": "Asia Cement Corp — Cement & Construction Materials"},
    {"ticker": "2027.TW", "display_ticker": "2027", "name": "Ta Chen 大成鋼 (Aluminum)", "short_name": "大成鋼", "level": "subsector", "sector": "Steel & Cement 鋼鐵水泥", "sector_ticker": "TW-MAT", "weight": 2.0, "price_unit": "TWD", "description": "Ta Chen Stainless Pipe — US Stainless & Aluminum Dist."},

    # Biotech & Pharma
    {"ticker": "6446.TW", "display_ticker": "6446", "name": "PharmaEssentia 藥華藥 (Bio)", "short_name": "藥華藥", "level": "subsector", "sector": "Biotech & Pharma 生技醫療", "sector_ticker": "TW-BIO", "weight": 2.6, "price_unit": "TWD", "description": "PharmaEssentia — Innovative Biopharma (BESREMi)"},
    {"ticker": "1795.TW", "display_ticker": "1795", "name": "Lotus Pharma 美時 (Pharma)", "short_name": "美時", "level": "subsector", "sector": "Biotech & Pharma 生技醫療", "sector_ticker": "TW-BIO", "weight": 2.2, "price_unit": "TWD", "description": "Lotus Pharmaceutical — Oncology & Specialty Generics"},
    {"ticker": "6472.TW", "display_ticker": "6472", "name": "Bora Pharma 保瑞 (CDMO)", "short_name": "保瑞", "level": "subsector", "sector": "Biotech & Pharma 生技醫療", "sector_ticker": "TW-BIO", "weight": 2.2, "price_unit": "TWD", "description": "Bora Pharmaceuticals — Global Pharma CDMO"},

    # Construction & Autos
    {"ticker": "2207.TW", "display_ticker": "2207", "name": "Hotai Motor 和泰車 (Autos)", "short_name": "和泰車", "level": "subsector", "sector": "Construction & Autos 營建汽車", "sector_ticker": "TW-PROP", "weight": 2.8, "price_unit": "TWD", "description": "Hotai Motor — Toyota & Lexus Taiwan Distributor"},
    {"ticker": "2542.TW", "display_ticker": "2542", "name": "Highwealth 興富發 (Property)", "short_name": "興富發", "level": "subsector", "sector": "Construction & Autos 營建汽車", "sector_ticker": "TW-PROP", "weight": 2.0, "price_unit": "TWD", "description": "Highwealth Construction — Residential & Commercial Dev."},
    {"ticker": "2520.TW", "display_ticker": "2520", "name": "Kindom 冠德 (Construction)", "short_name": "冠德", "level": "subsector", "sector": "Construction & Autos 營建汽車", "sector_ticker": "TW-PROP", "weight": 1.8, "price_unit": "TWD", "description": "Kindom Development — Construction & Global Mall"},
    {"ticker": "5522.TW", "display_ticker": "5522", "name": "Farglory 遠雄 (Real Estate)", "short_name": "遠雄", "level": "subsector", "sector": "Construction & Autos 營建汽車", "sector_ticker": "TW-PROP", "weight": 1.8, "price_unit": "TWD", "description": "Farglory Land Development — Property Development"},
]

DIRECT_TICKERS = [it["ticker"] for it in BENCHMARKS + SUBSECTORS]
ALL_ITEMS = BENCHMARKS + SECTORS + SUBSECTORS
