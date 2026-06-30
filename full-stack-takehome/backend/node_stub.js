const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const BUILD_SECONDS = parseFloat(process.env.BUILD_SECONDS || '40');
const _jobs = {};

const _SEC = "https://www.sec.gov/cgi-bin/browse-edgar";

function _profile(ticker) {
    const t = ticker.toUpperCase();
    return [
        {"section": "Identity", "field": "company_legal_name", "label": "Legal name", "value": `${t} Holdings, Inc.`, "source": "10-K filed 2026-02-20", "source_url": _SEC, "confidence": 0.99},
        {"section": "Identity", "field": "ticker", "label": "Ticker", "value": t, "source": "SEC EDGAR", "source_url": _SEC, "confidence": 1.0},
        {"section": "Identity", "field": "exchange", "label": "Exchange", "value": "NASDAQ", "source": "10-K filed 2026-02-20", "source_url": _SEC, "confidence": 0.95},
        {"section": "Business", "field": "description", "label": "What they do", "value": "Designs and sells industrial IoT sensors and the analytics platform that turns the sensor data into uptime and energy-efficiency recommendations for mid-market manufacturers.", "source": "10-K Item 1", "source_url": _SEC, "confidence": 0.9},
        {"section": "Business", "field": "segments", "label": "Segments", "value": "Hardware (62% of revenue), Software & Services (38%)", "source": "10-K Item 7 (MD&A)", "source_url": _SEC, "confidence": 0.85},
        {"section": "Financials", "field": "revenue_ttm", "label": "Revenue (TTM)", "value": "$48.2M", "source": "10-Q filed 2026-05-10", "source_url": _SEC, "confidence": 0.95},
        {"section": "Financials", "field": "revenue_growth_yoy", "label": "Revenue growth (YoY)", "value": "+27%", "source": "derived from 10-Q + 10-K", "source_url": _SEC, "confidence": 0.8},
        {"section": "Financials", "field": "gross_margin", "label": "Gross margin", "value": "61%", "source": "10-Q filed 2026-05-10", "source_url": _SEC, "confidence": 0.9},
        {"section": "Financials", "field": "cash", "label": "Cash & equivalents", "value": "$31.0M", "source": "10-Q filed 2026-05-10", "source_url": _SEC, "confidence": 0.95},
        {"section": "Financials", "field": "net_income_ttm", "label": "Net income (TTM)", "value": "-$6.4M", "source": "10-Q filed 2026-05-10", "source_url": _SEC, "confidence": 0.9},
        {"section": "Capital", "field": "shares_outstanding", "label": "Shares outstanding", "conflict": true, "candidates": [
             {"value": "112.4M", "source": "10-Q filed 2026-05-10", "source_url": _SEC, "confidence": 0.9},
             {"value": "115.0M", "source": "8-K filed 2026-06-01 (post-raise)", "source_url": _SEC, "confidence": 0.75},
        ]},
        {"section": "Capital", "field": "recent_raise", "label": "Recent raise", "value": "$12M registered direct offering, priced 2026-05-29", "source": "8-K filed 2026-05-30", "source_url": _SEC, "confidence": 0.92},
        {"section": "Capital", "field": "shelf_capacity", "label": "Active shelf (S-3) remaining", "value": "~$40M (estimated)", "source": "S-3 filed 2025-09-15", "source_url": _SEC, "confidence": 0.45},
        {"section": "Business", "field": "tam", "label": "Market size (TAM)", "value": "~$8B (management estimate)", "source": "Investor presentation (8-K Ex. 99)", "source_url": _SEC, "confidence": 0.4},
        {"section": "Financials", "field": "free_cash_flow", "label": "Free cash flow", "value": null, "confidence": 0.0, "note": "not separately disclosed in the latest filings"},
        {"section": "Catalysts", "field": "latest_catalyst", "label": "Recent catalyst", "value": "Raised FY guidance on 2026-05-28 citing data-center demand", "source": "Reuters", "source_url": "https://www.reuters.com/", "source_date": "2026-05-28", "confidence": 0.7},
        {"section": "Risks", "field": "top_risk", "label": "Top risk factor", "value": "Customer concentration: the two largest customers represented approximately 41% of revenue in the most recent fiscal year; the loss of either, or a material reduction in their orders, would have a disproportionate effect on results, and the underlying contracts are generally cancelable by the customer on 30 days' notice.", "source": "10-K Item 1A", "source_url": _SEC, "confidence": 0.88},
    ];
}

app.post('/build', (req, res) => {
    const ticker = (req.body.ticker || "").trim();
    if (!ticker) {
        return res.status(400).json({ error: "ticker is required" });
    }
    const job_id = crypto.randomBytes(6).toString('hex');
    _jobs[job_id] = { ticker, started: Date.now() / 1000, fail: ticker.toUpperCase() === "FAILCO" };
    res.json({ job_id });
});

app.get('/build/:job_id', (req, res) => {
    const job = _jobs[req.params.job_id];
    if (!job) {
        return res.status(404).json({ error: "unknown job_id" });
    }
    const elapsed = (Date.now() / 1000) - job.started;
    let progress = Math.min(100, Math.floor((elapsed / BUILD_SECONDS) * 100));
    
    if (job.fail && elapsed > BUILD_SECONDS * 0.5) {
        return res.json({ status: "failed", progress, error: "Upstream filing fetch failed (simulated). Please retry." });
    }
    if (progress < 100) {
        return res.json({ status: "running", progress });
    }
    return res.json({ status: "done", progress: 100, profile: _profile(job.ticker) });
});

app.listen(9000, () => {
    console.log("Node Profile Builder Stub running on port 9000");
});
