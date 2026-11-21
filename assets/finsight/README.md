# FinSight AI: case study kit

An AI-native financial intelligence platform for private clients, bank analysts and small companies.
Machine-learning models predict, an LLM layer explains, a deterministic backend calculates the money,
and a human makes every decision that matters.

Everything in this folder is ready to drop into the portfolio: stills, short AI clips, a highlight
reel, full product demos, model charts and the page copy below.

> All people, companies, accounts and amounts shown are **synthetic demo data**. The ML work uses
> **public datasets** only. No credentials, keys or private data appear anywhere in this kit.

---

## 1. One-line summary

**FinSight AI** turns transactions, loans and company cash flow into calibrated predictions and
evidence-backed explanations: six predictive model tracks, a grounded LLM layer that never invents a
number, and a production-style fintech platform with 519 automated tests.

**Role:** lead AI/ML engineer (data, modelling, evaluation, LLM layer) and backend engineer.
**Domain:** fintech: fraud, credit risk, forecasting, wealth, company finance.
**Year:** 2026.

---

## 2. The problem

- **Fraud engines are rule bundles.** They are opaque, uncalibrated and easy to game.
- **Credit is either a black box or a spreadsheet.** Neither gives exact reasons for a decline.
- **Cash-flow views look backwards.** They say nothing about the low balance coming next month.
- **LLM chat over financial data is fluent and wrong**, because the model computes numbers instead
  of reading them.

## 3. The approach (the contract)

> **The backend calculates. ML predicts. AI explains. Humans decide.**

- Every prediction carries a calibrated score, its contributors, its limitations and its provenance
  (model version, feature-set version, dataset version).
- Every model has a deterministic fallback, so a model failure never becomes a wrong decision.
- No model writes a balance, changes a status, approves a loan or closes a case.
- The LLM only reads figures the engines already computed, and every number it writes is checked.

---

## 4. Machine-learning work

A phased, gated method applied to each model:

> plan with gates fixed in advance → data audit → EDA → leakage-safe features → baselines →
> modelling → tuning → **one guarded test read** → interpretability (SHAP) → model card.

### Models

| Track | Question | Data (public) | Method | Result | Status |
|---|---|---|---|---|---|
| **M1 Fraud** | Is this card payment fraudulent? | IEEE-CIS fraud (Kaggle), new-card test window: 56,412 transactions, 4.57% fraud | LightGBM (457 features) vs XGBoost on 13 product-mappable fields; 3 seeds; isotonic/Platt calibration; cost threshold | **PR-AUC 0.534** vs 0.104 best baseline (**+0.487** over the rule engine); 13-field model +0.115 | Evaluated once; per-segment calibration gate failed, so **not deployed** |
| **M1 benchmark** | Same, on a second public set | ULB credit-card fraud: 284,807 transactions, 0.17% fraud | Calibrated XGBoost, cost-chosen threshold (FN=10, FP=1) | Test **PR-AUC 0.799** (95% CI 0.72–0.87), ROC-AUC 0.958, precision 0.81 / recall 0.82 | Benchmark only |
| **M2 Anomaly** | Is this unusual *for this customer*? | Synthetic ledger with injected fraud families | Three-view Isolation Forest ensemble, robust-z explanations | **Precision@50 0.92**, ROC-AUC 0.969, alert rate 2.1% | Shadow ensemble |
| **M3 Credit** | What is the default risk, and why? | Lending Club 36-month loans 2007–2015: 173k train, 163k validation, 283k test | XGBoost + Platt; WOE scorecard and lender sub-grade as baselines; 40 post-origination fields banned by a tested contract | Test **ROC-AUC 0.687** (borrower only) / **0.700** (with lender grade), **ECE 0.012–0.017**; beats both baselines | Every plan gate passed; not deployed |
| **M3 scorecard** | Same, with exact reason codes | Synthetic loan book | Additive WOE scorecard, LightGBM challenger | AUC 0.810, KS 0.483, ECE 0.018; measured selection bias costs 0.020 AUC | Ship-candidate (synthetic) |
| **M4 Cash flow** | Money in and out 1–3 months ahead | Berka Czech bank: 4,500 accounts, 1.06M transactions | Global quantile LightGBM, conformalised intervals, low-balance classifier | WAPE **33% / 36% below seasonal-naive**; P10–P90 coverage **80.5% / 79.5%**; warning recall 0.77–0.86 | All gates passed; not deployed |
| **M7 Volatility** | Next-month risk of a holding, 1-day 99% VaR | US stocks and ETFs, daily prices (CC0) | HAR baseline, GARCH, LightGBM with a custom QLIKE objective | **No candidate beat HAR** by the 5% gate; documented why (early-stopping regime effect) | Honest negative result |

### What I would defend in a review
- **Split before fitting:** temporal, vintage or grouped splits; the test window is read exactly once
  and the read is recorded.
- **Leakage is tested, not hoped for:** forbidden-feature lists, `assert_no_leakage` at build time,
  point-in-time features.
- **Calibration is a gate, not a plot.** The fraud model *failed* its per-segment calibration gate,
  so it stayed out of production.
- **Cost is a business input:** thresholds come from a cost curve, not from 0.5.
- **Negative results are results:** M1's first version (+0.064 PR-AUC against a +0.10 gate) and M7
  both stayed in shadow, and the write-ups say why.
- **Fairness check:** the credit model flagged state of residence as a possible proxy for protected
  characteristics; it is marked for compliance review before any real use.

---

## 5. LLM layer

**Provider:** OpenAI-compatible API (Groq), called through the JDK HTTP client.

| Feature | Who uses it | What it does |
|---|---|---|
| **Financial diagnostic** | Private client | Explains health score, spending and cash flow in plain words |
| **Spending focus** | Private client | Answers "explain my rise in shopping" from computed figures |
| **Desk briefing** | Bank analyst | Summarises clients, open fraud cases and pending loans |
| **Client review** | Bank analyst | A narrative over one client's evidence |
| **Budget variance** | Company | Explains why a budget is over plan, line by line |
| **Copilot** | Company owner / finance | Answers questions using a fixed catalogue of tools only |
| **Management report** | Company | A written report over the briefing evidence |

### How it stays truthful
1. **Engines compute first.** Every figure comes from a versioned deterministic engine
   (`FIN-HEALTH-v1`, `FORECAST-v1`, `CASHFLOW-v1`, `RULES-v1`…).
2. **The prompt carries evidence only:** the customer's own computed figures, never raw rows and
   never another client's data (tested).
3. **Every number in the answer is checked** against the evidence. An answer with an invented figure
   is withheld; the evidence is still shown.
4. **Tool-only copilot:** it can call catalogue tools, and a what-if scenario never writes a record.
5. **Graceful failure:** provider down or unusable answer → HTTP 503 with a clear message, never a
   500; every figure stays available on its own page.
6. **Audited:** each generated insight records the model and prompt version.

---

## 6. The fintech platform around the AI

Three products on one backend:

- **Private client:** accounts, payments, budgets (80% / 100% alerts), cash-flow calendar, financial
  health score, 6-month forecast, wealth allocation and rebalancing, loan applications.
- **Bank analyst:** client book, movement inspection, **explainable risk scoring** (5 rules,
  0–100, LOW / MEDIUM / HIGH / CRITICAL), alert feed, fraud case workflow
  (open → investigation → resolved, with notes and classification), loan assessment (affordability,
  debt-to-income band, annuity schedule), approve / decline / request information.
- **Company workspace:** roles and permissions (owner, finance manager, project manager, employee,
  auditor), invoices and bills with sequential numbering, payments and allocation, receivables
  aging, expense claims with separation of duties, budgets, project profitability, 90-day cash-flow
  forecast, what-if scenarios, audit trail.

**Engineering quality**
- Layered Spring Boot backend; architecture rules enforced by tests (ArchUnit).
- Money in `BigDecimal` with banker's rounding; row locks against double-spending; idempotency keys
  so a retried payment moves money once.
- Stateless JWT security, role and ownership checks, login throttling, RFC 9457 error format,
  correlation ids and an append-only audit trail.
- **519 automated tests, 0 failures; 91.8% line coverage** with a 90% build gate. Includes a test
  that fires 8 payments at once and proves the balance never goes negative.

---

## 7. Tech stack

- **ML / data:** Python, pandas, polars, NumPy, scikit-learn, XGBoost, LightGBM, CatBoost (comparison),
  statsmodels, Optuna, SHAP, Jupyter, pytest.
- **LLM:** OpenAI-compatible API (Groq), tool calling, prompt versioning, numeric verification.
- **Serving design:** FastAPI model service, one route per model, shared response envelope with
  provenance, deterministic fallbacks, model registry, dataset manifests, sha256 artifact hashes.
- **Backend:** Java 25, Spring Boot 4, Spring Security (JWT), JPA / Hibernate, Flyway, MySQL /
  PostgreSQL, OpenAPI (Swagger), JUnit 5, Mockito, ArchUnit, JaCoCo.
- **Frontend:** Next.js 16 (React, TypeScript) with a backend-for-frontend layer.

---

## 8. Results (portfolio-safe headline numbers)

| Area | Number |
|---|---|
| Fraud, IEEE-CIS new cards | PR-AUC **0.534** vs 0.104 baseline |
| Fraud, ULB benchmark | PR-AUC **0.799** (calibrated), precision 0.81 / recall 0.82 |
| Behavioural anomaly | Precision@50 **0.92** |
| Credit, Lending Club 2015 test | ROC-AUC **0.700**, ECE **0.017**, beats lender sub-grade |
| Cash-flow forecast | **33–36%** lower WAPE than seasonal-naive, ~80% interval coverage |
| Platform | **519 tests**, 0 failures, **91.8%** line coverage |

> Note on numbers: the ULB "0.866 ± 0.034" figure is the mean over three splits of the
> **uncalibrated** model; the calibrated test result is 0.799. The 0.810 credit AUC is on
> **synthetic** data. Use the figures in this table when writing the page.

---

## 9. Files in this folder

### Root (same pattern as the other projects)
| File | Use |
|---|---|
| `cover.jpg` | Card / hero image (company copilot with verified figures) |
| `loop.mp4` + `loop-poster.jpg` | 12-second silent hero loop (risk score built rule by rule) |

### `video/`
| File | Length | Shows |
|---|---|---|
| `ai-highlights-reel.mp4` | 3:44 | Six AI moments back to back: start here |
| `clip-01-llm-financial-diagnostic.mp4` | 0:30 | LLM explains a client's finances from computed evidence |
| `clip-02-fraud-risk-scoring-on-a-payment.mp4` | 0:26 | A payment abroad scored live, rules that fired shown |
| `clip-03-llm-spending-explanation.mp4` | 0:23 | "Explain the rise in shopping" answered with figures |
| `clip-04-llm-desk-briefing.mp4` | 0:30 | Analyst desk briefing written by the LLM |
| `clip-05-risk-rules-explained.mp4` | 0:44 | Risk score built rule by rule up to CRITICAL |
| `clip-06-fraud-case-human-decision.mp4` | 0:54 | Analyst takes a case, adds a note, classifies it |
| `clip-07-llm-budget-variance.mp4` | 0:24 | LLM explains a company budget overrun |
| `clip-08-cashflow-forecast-and-what-if.mp4` | 1:06 | 90-day forecast and a what-if scenario |
| `clip-09-llm-copilot-verified-figures.mp4` | 1:10 | Copilot answer with every figure verified, then a report |
| `full-demo-1-private-client.mp4` | 9:12 | Full client journey |
| `full-demo-2-banker.mp4` | 6:54 | Full bank-analyst journey |
| `full-demo-3-business.mp4` | 13:17 | Full company journey |

### `screens/` (1440×900 stills from the demos)
- **LLM:** `client-03-llm-financial-diagnostic`, `client-08-llm-spending-insight`,
  `banker-01-llm-desk-briefing`, `business-03-llm-budget-variance`,
  `business-06-llm-copilot-verified`, `business-07-llm-management-report`
- **Risk and fraud:** `client-04-fraud-risk-evidence`, `banker-03-movement-inspection`,
  `banker-04-critical-risk-evidence`, `banker-05-fraud-case`, `banker-07-risk-rules-simulator`
- **Forecasting and analytics:** `client-06-cashflow-calendar`, `client-07-financial-health-score`,
  `business-04-cashflow-forecast`, `business-05-what-if-scenario`
- **Fintech product:** `client-01-landing`, `client-02-dashboard`, `client-05-budgets`,
  `client-09-wealth-allocation`, `client-10-loan-affordability`, `banker-02-llm-client-review`,
  `banker-06-loan-assessment`, `business-01-overview`, `business-02-receivables-aging`

### `ml/` (charts from the model reports)
| File | Caption |
|---|---|
| `m1-fraud-ieee-eda-amount-deciles.png` | EDA: fraud rate rises with amount in one product, stays high in another |
| `m1-fraud-ieee-model-families.png` | Logistic vs XGBoost vs LightGBM vs CatBoost, 3 folds × 3 seeds |
| `m1-fraud-ieee-baseline-reliability.png` | Calibration of the baselines, including the rule engine |
| `m1-fraud-ieee-test-by-product.png` | Test PR-AUC per product line |
| `m1-fraud-ulb-roc-pr.png` | ROC and precision-recall curves, ULB benchmark |
| `m1-fraud-ulb-cost-threshold.png` | Expected cost by threshold (FN=10, FP=1) |
| `m1-fraud-ulb-calibration.png` | Calibration on very few positives: why calibration is a gate |
| `m1-fraud-ulb-repeated-splits.png` | PR-AUC stability across three splits (uncalibrated) |
| `m2-anomaly-precision-at-k.png` | Anomaly ensemble vs single view, precision@k |
| `m2-anomaly-family-signal-heatmap.png` | Which signal catches which fraud family |
| `m3-credit-lendingclub-eda-default-by-quarter.png` | Default rate and volume by issue quarter |
| `m3-credit-lendingclub-test-auc.png` | 2015 test ROC-AUC vs every baseline |
| `m3-credit-lendingclub-calibration.png` | Calibration error by proxy group (fairness check) |
| `m3-credit-scorecard-information-value.png` | Information value per feature |
| `m3-credit-scorecard-coefficients.png` | WOE scorecard coefficients (the reason codes) |
| `m3-credit-selection-bias.png` | Selection bias costs 0.020 AUC, measured |
| `m4-cashflow-wape-vs-baselines.png` | Forecast error vs four baselines |
| `m4-cashflow-interval-coverage.png` | P10–P90 coverage by month on the sealed test |
| `m4-cashflow-shap.png` | Learned seasonality (SHAP by month) |
| `m7-volatility-baseline-calibration.png` | HAR, EWMA and GARCH calibration |
| `m7-volatility-gain-by-fold.png` | Why no candidate beat HAR: the negative result |

---

## 10. Case study page copy (ready to paste)

**Eyebrow:** Fintech · AI/ML engineering · data, models, evaluation, LLM

**Title:** FinSight AI

**Lead:** An AI-native financial platform where models predict, an LLM explains, the backend keeps
the money exact, and a human makes the call.

**Problem:** Fraud rules that can't be explained, credit scores without reasons, cash-flow views
that only look back, and LLMs that invent numbers.

**Solution:** Six model tracks built with a gated, leakage-tested method on public financial data;
a grounded LLM layer whose every figure is verified; and a full fintech platform (private banking,
analyst desk, company finance) that turns those signals into evidence for human decisions.

**Process:** Plan and gates first → data audit and EDA → point-in-time features with leakage
tests → baselines → gradient-boosted models → calibration and cost-based thresholds → one guarded
test read → SHAP interpretability → model cards → deterministic fallbacks in production.

**Results:** Fraud PR-AUC 0.534 against a 0.104 baseline; credit model beating the lender's own
grading; cash-flow error 33–36% below seasonal-naive with calibrated intervals; an LLM that
withholds any answer with an invented figure; 519 tests at 91.8% coverage.

**What I learned:** A model that doesn't clear its gate stays in shadow; better evaluation beat a
bigger model every time.

### Suggested gallery order
1. `video/ai-highlights-reel.mp4`
2. `screens/business-06-llm-copilot-verified.jpg`
3. `screens/banker-07-risk-rules-simulator.jpg`
4. `ml/m1-fraud-ieee-model-families.png`
5. `screens/client-03-llm-financial-diagnostic.jpg`
6. `ml/m3-credit-lendingclub-test-auc.png`
7. `screens/business-04-cashflow-forecast.jpg`
8. `ml/m4-cashflow-wape-vs-baselines.png`
9. `screens/banker-05-fraud-case.jpg`
10. `ml/m2-anomaly-precision-at-k.png`
11. `screens/client-09-wealth-allocation.jpg`
12. `ml/m7-volatility-gain-by-fold.png`

---

*Datasets: IEEE-CIS Fraud Detection, ULB Credit Card Fraud, Lending Club, Berka (PKDD'99), Huge
Stock Market Dataset: all public, used for research and not redistributed. Product screens use
synthetic demo data.*
