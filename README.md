# US & Taiwan Market Sector Bubble Model (GitHub Pages)

A unified, zero-cost, always-online dashboard tracking both the **US Stock Market** (`SPY`, `QQQ`, 11 GICS Sectors, 38 Subsectors) and **Taiwan Stock Market** (`TAIEX`, `0050`, 12 TWSE Sectors, 49 Subsector Leaders & ETFs) with:

- **Color-Coded Bubble Graph** (MA Quadrant Bubbles & Packed Bubble Map)
- **Quick Timeframe Bar** (`1D | 5D | 1M | YTD | 52W Drop`) + **Spotlight Drops (< 0%)**
- **MA5, MA10, MA200** pills on every bubble + interactive **`6M | YTD | 1Y | 2Y`** Price & Moving Average charts
- **Multi-Period Correlation Matrix** (`2W | 1M | 3M | 6M | YTD | 1Y | 2Y | Custom` date range)
- **Automatic Daily Cloud Updates** via GitHub Actions (runs weekdays at **14:25 Taipei time** after TWSE close and **22:00 UTC** after US close, plus manual trigger anytime)

---

## Publish Online in 3 Steps (No Desktop Needed Afterwards)

### Step 1 — Create an empty **Public** GitHub repository
Go to https://github.com/new and create a new **Public** repository named `market-sector-bubble-model` (leave "Add a README" unchecked).

### Step 2 — Push this folder to GitHub
Run these commands in Terminal (replace `<YOUR_GITHUB_USERNAME>`):

```bash
cd /Users/hpc/.gemini/antigravity/scratch/market-sector-bubble-model
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/market-sector-bubble-model.git
git push -u origin main
```

### Step 3 — Turn on GitHub Pages & Actions write permission
1. In your GitHub repo, open **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and folder **`/docs`** → click **Save**
2. Open **Settings → Actions → General → Workflow permissions**:
   - Select **Read and write permissions** → click **Save**

Within ~60 seconds, your live dashboard will be online everywhere at:

```
https://<YOUR_GITHUB_USERNAME>.github.io/market-sector-bubble-model/
```

- Bookmark `#us` for US Market and `#tw` for Taiwan Market on your phone or laptop!
- To trigger an instant refresh anytime from your phone, open the repo's **Actions → Update US & Taiwan Daily Market Data → Run workflow**.
