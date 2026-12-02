# GROUP Project ML: Predicting Natural-Flow Decline and Planning Artificial Lift

We are building a machine-learning workflow to study when a well’s natural flow may no longer meet an agreed production requirement. Our longer-term goal is to use production and reservoir history to help engineers assess artificial-lift timing and compare feasible lift options.

We want to be clear about what we have today: this repository is a research prototype. Alongside the notebooks and FastAPI service, the responsive dashboard can map and preview a well-history upload, analyze submitted data, chart API-returned production/pressure results, train the current HGB baseline, export CSV/JSON, and run a new input-driven, rule-based **preliminary artificial-lift screen**. An optional, attributed Volve sample lets us exercise the field-data workflow. The screen compares gas lift, ESP, sucker-rod pump, PCP, hydraulic lift, and a gas-well plunger-lift branch; it exposes unknowns, constraints, and next checks. It does **not** confirm that natural flow is inadequate, solve IPR/VLP/nodal behavior, or provide a final lift choice or equipment design.

## Contents

1. [What we are trying to answer](#what-we-are-trying-to-answer)
2. [What we built, from the first model to the current comparison](#what-we-built-from-the-first-model-to-the-current-comparison)
3. [Algorithms we use and why](#algorithms-we-use-and-why)
4. [What data the code accepts](#what-data-the-code-accepts)
5. [How to run it with our own well data](#how-to-run-it-with-our-own-well-data)
6. [FastAPI for a dashboard](#fastapi-for-a-dashboard)
7. [Static analytics dashboard (`dashboard/`)](#static-analytics-dashboard-dashboard)
8. [What information we need for an artificial-lift assessment](#what-information-we-need-for-an-artificial-lift-assessment)
9. [What the project returns](#what-the-project-returns)
10. [What the current field results tell us](#what-the-current-field-results-tell-us)
11. [Project files](#project-files)
12. [What is not built yet](#what-is-not-built-yet)
13. [Data sources, licensing, and privacy](#data-sources-licensing-and-privacy)
14. [Our next steps](#our-next-steps)
15. [References and contribution notes](#references-and-contribution-notes)

## What we are trying to answer

Our main question is: **using a well’s documented history and current conditions, can we forecast the rate and pressure trend, and can we estimate when natural flow will fall below a production requirement chosen for the project?**

Answering that question requires more than a declining oil-rate curve. We need to know the well’s reservoir and fluid context, how it is being operated, whether it is naturally flowing or already lifted, what interventions have occurred, and what “inadequate” means for the project. The eventual lift decision also depends on the well design, available power and gas, facilities, costs, and operating constraints.

The code we have now is the foundation for that work: tabular loading, column mapping, history features, regression forecasts, field-data checks, and model comparisons. We have not yet trained a model on labeled solution-gas-drive natural-flow transitions.

## What we built, from the first model to the current comparison

| Stage | What we added | Why we added it | What it demonstrates—and what it does not |
|---|---|---|---|
| 1. Reproducible data workflow | A canonical well-history format, file loading, column mapping, data checks, and per-well history features | Different field files use different names, dates, units, and frequencies. We needed one structure before we could compare wells. | Shows how data can be prepared. It does not automatically determine units or fix inconsistent measurements. |
| 2. Synthetic pipeline test | A small example with 36 artificial well histories and a configurable low-rate rule | We initially needed data to verify that the notebook, feature creation, model training, and charts ran end to end. | Tests software flow only. The generated values are not field observations and do not establish predictive accuracy. |
| 3. First machine-learning baseline | A `HistGradientBoostingRegressor` forecasting oil rate three monthly periods ahead, with grouped-well and time-based evaluation | Gradient boosting handles nonlinear relationships in tabular features and provides a practical baseline before attempting more complex models. | The three-month horizon and threshold are demo settings. It is not trained to predict a real lift-transition label. |
| 4. Real field benchmark | Equinor Volve daily production data for six producer wellbores, converted to a documented monthly panel; oil-rate and downhole-pressure forecasts | We needed a real-data test to reveal issues that synthetic data cannot show, including missing measurements and operational changes. | This is genuine field data, but it does not verify natural-flow/lift status or solution-gas-drive transition events. Volve used water-injection pressure support. |
| 5. Pretrained time-series comparison | Optional zero-shot Amazon Chronos-2 and Chronos-Bolt-Small forecasts | We wanted to see whether general pretrained time-series models offered a useful comparison without training their weights on this small field subset. | They are general-purpose models, not petroleum models. Their performance on one Volve well is not evidence of broad transfer. |
| 6. Arps decline comparison | Exponential, harmonic, and hyperbolic Arps curves, selected by AICc using the training history only | Arps is a familiar engineering decline baseline. It lets us compare a fitted decline trend with the data-driven and pretrained forecasts. | It models positive producing-rate decline. It does not model shut-ins, restarts, lift transitions, pressure support, or a recommended lift method. |
| 7. FastAPI backend | JSON and file-upload routes for Arps analysis; optional HGB training on a supplied multiwell dataset; chart-ready response data | We wanted a stable interface an interactive dashboard can call without embedding model code in the browser. | It is an API, not a dashboard. HGB models live in server memory, and no route recommends artificial lift. |
| 8. Interactive dashboard | React/TypeScript/Vite client with a mapped-file intake/preview flow, actual API-backed production and pressure views, per-well results, HGB training/inference, and JSON/CSV exports | We wanted our group to test real field and project data on mobile/desktop instead of relying on notebook-only workflows. | These are research analytics, not a validated natural-flow transition predictor or final lift selector. IPR/VLP/nodal work and 3D remain unavailable. |
| 9. Preliminary lift screen | Typed `POST /v1/lift-screening` and a mobile-responsive Lift Screening page; explicit resource gates, qualitative fit/caution rules, unknown preservation, traceable method checks, and a returned input snapshot | We needed the app to turn supplied engineering context into a visible, auditable candidate shortlist instead of implying that oil-rate decline alone selects a pump. | This is a deterministic rules screen, not AI, not an IPR/VLP/nodal calculation, not evidence that lift is needed, and not an equipment recommendation. Qualified engineering design/review is still required. |

We keep the synthetic and real-field experiments separate. We do not combine their scores into one accuracy number.

## Algorithms we use and why

| Method | Role in this project | Why it is included | Important limitation |
|---|---|---|---|
| Lag, rolling, and trend feature engineering | Creates past-rate, pressure, and operating-history inputs separately within each well | Recent behavior and trajectory can contain useful information beyond a single current measurement. | Features are only as meaningful as the source columns, sampling intervals, units, and operating records. |
| Rule-based low-rate label | Demonstrates a user-configurable threshold and consecutive-period rule in the synthetic notebook | It makes the idea of “inadequate” explicit rather than pretending there is one universal threshold. | This is a rule, not a learned transition model, and it is not validated against field transition events. |
| `HistGradientBoostingRegressor` | Main tabular regression baseline for fixed-horizon oil-rate and downhole-pressure targets | It can represent nonlinear relationships and works with engineered tabular features. Numeric inputs are median-imputed with missingness indicators and scaled; categorical inputs are mode-imputed and one-hot encoded. | In the Volve holdouts, the original single-step model performed worse than persistence. The longer recursive comparison is a separate experiment. |
| Persistence | Predicts that the next rate or pressure will equal the latest observed value | A simple baseline tells us whether a more complicated method is adding value. | It is not a physical model and can fail badly after a shut-in, restart, intervention, or changing operating conditions. |
| Arps exponential, harmonic, and hyperbolic decline | Fits positive oil-rate observations; AICc chooses among the three curve forms using the context window | It provides an interpretable decline-curve baseline against the same holdout. | A smooth decline assumption does not describe changing well operation or zero-rate periods. The fitted curve parameters need engineering review. |
| Rule-based artificial-lift screening | Applies explicit resource blockers and qualitative method-specific support/caution rules; orders candidates only when supplied inputs provide evidence | It makes the shortlist and its evidence visible and reviewable, while keeping missing data unknown. | No learned weights, probability, accuracy claim, physical IPR/VLP/nodal calculation, verified lift-need diagnosis, vendor limits, economic optimization, or final selection. |
| Chronos-2 and Chronos-Bolt-Small | Optional zero-shot oil-rate forecasts from pretrained Hugging Face models | They provide an external time-series comparison without field-specific fine-tuning. | They are not trained for reservoir engineering; in this test, prediction intervals were under-covered and R² was negative. |
| MAE, RMSE, R², and interval coverage | Measures point forecast errors and checks how often observations fall inside model intervals | No single metric tells the whole story. We report errors in target units and compare with baselines. | These metrics assess the tested forecasts—not lift recommendations or future-field accuracy. There is no universal “accuracy percentage” for this regression task. |

For Arps, we fit the exponential equation `q(t) = qi * exp(-Di * t)` and the hyperbolic equation `q(t) = qi / (1 + b * Di * t)^(1 / b)`. Harmonic decline is the hyperbolic special case with `b = 1`; exponential fixes `b = 0`. Time and `Di` are expressed in months in the current script. The optimizer fits positive-rate history in log-rate space with robust least squares. Zero-rate months are omitted from the fit, although they remain part of the forecast evaluation.

We do **not** use a trained event classifier, survival model, neural network, or learned lift-ranking model in the current project. The dashboard’s lift page is a separate deterministic screening rule set. We intentionally do not call a free LLM to decide the engineering method: the current screen must stay reproducible, sourceable, and explicit about its gates, and a generative model would not supply validated well-specific physics or field outcomes.

In the synthetic notebook, `NATURAL_FLOW_THRESHOLD = 10.0` source-rate units, `CONSECUTIVE_PERIODS = 2`, and `HORIZON = 3` monthly periods are illustrative code settings. They are there so we can see the pipeline run; they are not recommended operating limits. We must replace them with the project’s agreed units, criterion, and horizon before interpreting any output.

## What data the code accepts

The general table loader and FastAPI upload routes read **CSV, XLSX, XLS, Parquet, and JSON** files. The API reads a table; it does not infer arbitrary file formats, recognize every vendor schema, or decide what a column means. Scanned PDFs, images, and unsupported formats must first be converted into a structured table.

The generic baseline requires at least one row per well and date with these three canonical columns:

| Canonical column | Meaning | Required for the current generic notebook? |
|---|---|---:|
| `well_id` | Stable well identifier | Yes |
| `date` | Observation date, parseable as a date | Yes |
| `oil_rate` | Oil-rate target in a consistent, documented unit | Yes |
| `gas_rate`, `water_rate` | Gas and water production rates | No; useful when available |
| `reservoir_pressure`, `bhp` | Static/reservoir pressure and flowing downhole pressure, clearly distinguished | No; useful when available |
| `bubble_point_pressure`, `initial_reservoir_pressure` | PVT/reservoir context for pressure-depletion features | No; useful when available |
| `gor`, `water_cut`, `choke` | Derived/operating measurements | No; useful when available |
| `region`, `reservoir_type` | Documented categorical descriptors | No; do not infer these from a filename or location shortcut |
| `lift_active`, lift type, shut-in and intervention flags | Operating state through time | Not required by the baseline, but essential for the intended transition study |

The code can create `gor` from gas and oil rates and `water_cut` from water and oil rates when those columns are present and the corresponding derived values are not already supplied. It does not resolve engineering definitions for you. `normalize_columns` requires `well_id`, `date`, and `oil_rate`, parses dates, removes rows with missing dates or oil rate, and sorts the history. We must still inspect duplicate dates, gaps, missingness, rate allocation, and units ourselves. The `UNIT_MAP` in the notebook is a record/checklist; it does **not** perform unit conversion. We must convert incompatible units before combining data.

For the future solution-gas-drive task, we should retain both the raw source file and a cleaned table, document the source and units, and preserve explicit operating/event histories. These are not optional details if we want to tell natural depletion apart from shutdowns, facility limits, well interventions, or lift changes.

## How to run it with our own well data

The dashboard now provides a working upload → preview/mapping → validation → analysis flow, API-backed charts/tables, HGB training and inference, and CSV/JSON exports. The live password-protected test website is [group-project-ml-dashboard.onrender.com](https://group-project-ml-dashboard.onrender.com); see the [Render deployment guide](docs/render_free_deployment.md) for login, free-tier behavior, verification, and limitations. To run the project locally, point `DATA_PATH` at your file and run the notebook cells from top to bottom. The first notebook is the general pipeline demonstration; the second is specialized to the Volve workbook.

### 1. Install the project

From a terminal in the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
jupyter lab
```

Open `notebooks/01_natural_flow_adequacy_baseline.ipynb`. For the optional Chronos model comparison, install `requirements-models.txt` separately and allow the first inference to download the model weights. We recommend starting with the base notebook and your own properly mapped data before installing those optional models.

### 2. Point the notebook at your file

Keep confidential company data outside this public repository, then set `DATA_PATH` to the file’s actual location. The notebook uses `load_table` for the supported table formats. Replace the demonstration `COLUMN_MAP` with the names in your own file. For example:

```python
DATA_PATH = "/path/to/our/well_history.xlsx"

COLUMN_MAP = {
    "Well Name": "well_id",
    "Production Date": "date",
    "Oil Rate (stb/d)": "oil_rate",
    "Gas Rate (mscf/d)": "gas_rate",
    "Water Rate (bbl/d)": "water_rate",
    "Flowing BHP (psi)": "bhp",
}

UNIT_MAP = {
    "oil_rate": "STB/day",
    "gas_rate": "Mscf/day",
    "water_rate": "bbl/day",
    "bhp": "psi",
}
```

These names are examples only; we must substitute the exact source headers and actual units from our file’s data dictionary. Mapping renames columns; it does not convert units. If our file stores year and month instead of a date, we need to construct a valid date column before calling the normalization step. If a data provider uses multiple sheets, the current generic loader reads the default sheet; we need to select the correct sheet explicitly in the notebook.

### 3. Answer the project’s analysis choices

Before training, we need to decide and document:

- Which wells and date range are included, and what one row represents (daily, monthly, test, or another interval).
- The rate unit and pressure unit for every source column, whether rates are measured or allocated, and how missing observations and duplicate well/date rows should be resolved.
- The forecast target and horizon—for example, oil rate one month ahead. The current field benchmark evaluates one-month predictions as well as a separate 21-month comparison for one well; those are different tests.
- If we are demonstrating the threshold label, the minimum acceptable rate in a stated unit and how many consecutive periods below that rate count as inadequate. This is a project-defined rule, not a model-discovered engineering limit.
- The reservoir type/drive mechanism and region only when they are documented or engineering-reviewed. Unknown values should remain unknown rather than being guessed.

The notebook displays missingness, duplicate well-date checks, data profiles, model scores, prediction tables, and charts. We should review those checks before interpreting a forecast. The held-out-well and forward-time splits in the notebook are for evaluation; they are not a substitute for validating a model on the specific new well or field we plan to use.

### 4. Run the field example or the Arps comparison

The real-field notebook runs on the included Volve data:

```text
notebooks/02_volve_real_field_benchmark.ipynb
```

It is a Volve-specific benchmark, not a general file-upload workflow. The standalone comparison script is also tied to the included Volve-format workbook. From the repository root, run:

```bash
python scripts/compare_arps_models.py
```

To run Arps, recursive HGB, persistence, Chronos-2, and Chronos-Bolt-Small together, use:

```bash
python scripts/compare_arps_models.py --include-hugging-face
```

Optional command-line arguments let us select a Volve-format workbook, well, training fraction, and output folder. This CLI is not a generic predictor for arbitrary uploaded field data; the notebook needs to be adapted to a new source, mapping, target, and unit definition first.

## FastAPI for a dashboard

The backend package is installable from the repository and exposes local REST endpoints. From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
sgd-api
```

By default, the server listens only on `127.0.0.1:8000`. Open [`http://127.0.0.1:8000/docs`](http://127.0.0.1:8000/docs) for Swagger and [`docs/api_guide.md`](docs/api_guide.md) for request and response examples. The package can also be installed with `pip install "git+https://github.com/Wizzy-pixel-ui/GROUP-project-ML.git"`; it has **not** been released to PyPI.

### Run the interactive frontend dashboard

The frontend runs separately from FastAPI. In one terminal, start the backend using the command above. In a second terminal, run:

```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

Open the Vite URL printed in the terminal, normally `http://127.0.0.1:5173`. Dataset Management supports the API's CSV/XLS/XLSX/Parquet/JSON intake, editable header mapping, preview and data-quality checks. An optional documented Volve sample lets us exercise real field history. Production, pressure context, observed natural-flow rules, HGB training/inference and CSV/JSON output use actual backend responses. See [`frontend/README.md`](frontend/README.md) for the workflow. Do not expose the local unauthenticated API or upload confidential well histories to an untrusted endpoint.

### Hosted test website (Render Free)

The permanent group-test URL is [https://group-project-ml-dashboard.onrender.com](https://group-project-ml-dashboard.onrender.com). The browser requests the shared HTTP Basic login; the username is `group`, and the password is stored as a Render Secret and shared separately with the group. Render Free services sleep after idle and may take about a minute to wake. The site is for research testing only: do not upload confidential well data. Its authentication is one shared password, not individual accounts or per-user data isolation.

| Endpoint | What it does |
|---|---|
| `GET /health`, `GET /v1/capabilities` | Check service status and list available features. |
| `POST /v1/preview/upload` | Preview and report schema, missing values, numeric/date issues, duplicates, and observed sampling-gap diagnostics before analysis. |
| `POST /v1/analyze` or `POST /v1/analyze/upload` | Submit one or more well histories as JSON or a supported tabular file. Returns history, an Arps and persistence curve, rate-trend summaries, and an observed threshold check. |
| `POST /v1/lift-screening` | Submit explicit well, duty, fluid, geometry, and resource inputs for a traceable preliminary shortlist; returns blockers, unknowns, cautions, evidence, and next checks—not an AI or final recommendation. |
| `POST /v1/models/train` or `POST /v1/models/train/upload` | Train the current HistGradientBoosting model from a multiwell training set and return a single held-out-well validation summary. Requires at least four wells after exclusions. |
| `GET /v1/models/{model_id}` | Retrieve metadata for an HGB model still held in this API process. |

Pass `model_id` to `/v1/analyze` to include a fixed-horizon HGB prediction. Exclude the target well from training when testing generalization to an unseen well. `horizon_steps` counts rows, not calendar months, so it equals months only for complete monthly histories. HGB artifacts are currently in memory; they disappear on restart and are not shared between multiple worker processes.

Analysis responses contain arrays the frontend can plot directly. The API currently returns `three_d_available: false`: 3D well/reservoir animation needs well-survey coordinates, completion trajectory, and reservoir surfaces, none of which are included in our current inputs. The per-well production-analysis result still uses `artificial_lift.status = "not_implemented"`; the separate `POST /v1/lift-screening` route returns a transparent preliminary shortlist only, not a final lift recommendation.

The local backend defaults to no authentication and binds to localhost. The Docker image enables a server-side shared HTTP Basic password gate and fails closed without a deployment-only `APP_PASSWORD` secret of at least 20 characters. The live Render Free service is a password-protected group test deployment, not a production system: it has no named users or per-user data isolation, sleeps when idle, and keeps uploads and the HGB model registry only in process memory. Do not submit confidential or regulated well histories. Deployment details are in [`docs/render_free_deployment.md`](docs/render_free_deployment.md). Project code is MIT-licensed; see [`LICENSE`](LICENSE). That license does not replace or change the separate terms for Volve data.

## Static analytics dashboard (`dashboard/`)

`dashboard/` is a self-contained, build-free analytics dashboard for the Volve field results. It is plain HTML, CSS and JavaScript: open `dashboard/index.html` in a browser, or serve the folder with any static file server. There is no bundler, no `npm install`, no API key and no backend. All charts, the assistant and the spreadsheet read from files committed alongside the page.

```bash
# from the repository root
python -m http.server 8000 --directory dashboard
# then open http://127.0.0.1:8000/
```

**Live site:** <https://wizzy-pixel-ui.github.io/GROUP-project-ML/>

The dashboard source in this folder is **v18**. Earlier versions (v1–v17) are kept as separate static builds and are not part of this repository.

The live site is published by `.github/workflows/pages.yml`, which uploads `dashboard/` as the Pages artifact on every push to `main` that touches `dashboard/` (or on manual dispatch). GitHub Pages is configured with **Source: GitHub Actions**, so there is no `gh-pages` branch to maintain and no build step in the workflow.

It is a **presentation layer over results already computed by this repository**. It does not retrain models, re-fit Arps curves or recompute metrics in the browser; it displays the numbers produced by `src/sgd_ml/` and stored in `reports/arps_comparison/`. Where a figure is a model-fit diagnostic rather than a forecast-accuracy claim, the dashboard labels it as such.

| File | Size | What it holds |
|---|---|---|
| `dashboard/index.html` | 218 KB | The whole page: markup, styles and application logic. |
| `dashboard/data/dashboard_data.js` | 450 KB | Field KPIs, per-well series, Arps fits, model metrics, feature importance, data-quality counts. |
| `dashboard/data/assistant_kb.js` | 109 KB | Ursula's built-in knowledge base — 48 entries. |
| `dashboard/data/assistant_ai.js` | 43 KB | Ursula's answer engine: live-data queries, optional model calls, Wikipedia search. |
| `dashboard/data/sheet_volve.js` | 3.0 MB | The Volve daily producer CSV, embedded verbatim for the sheet view. |
| `dashboard/data/sheet_synthetic.js` | 639 KB | The synthetic labelled well-month CSV, embedded verbatim. |
| `dashboard/data/injection.js` | 11 KB | Monthly water-injection volumes, aggregated from the raw Volve workbook's injector rows. |
| `dashboard/vendor/` | 1.5 MB | Chart.js, the zoom plugin, Hammer.js, jsPDF and SheetJS, vendored locally so the page works offline and Excel/ODS uploads need no CDN. |
| `dashboard/assets/` | 93 KB | UMaT crest and logo, and the Ursula icon (transparent PNG). |

The two embedded datasets are **byte-identical** to `data/processed/volve_daily_producers.csv` and `data/synthetic/demo_well_monthly.csv`; they are duplicated only so the page can run from a static host without a fetch to the repository.

### Water and gas injection

The dashboard charts **water injection** and states plainly that **gas injection is not in the data**.

**Water injection is real and is charted.** The processed CSV in `data/processed/` contains only producer rows (`WELL_TYPE=OP`), so it has no injection. The raw workbook `data/raw/volve/Volve production data.xlsx` does: its daily sheet holds **6,491 injector rows** across three wellbores, and `BORE_WI_VOL` carries **5,706 non-null values totalling 30,330,133.5 source units** over **103 months (2008-03 to 2016-09)**. Two wells actually inject: `15/9-F-4` (16.24 M) and `15/9-F-5` (14.09 M). `dashboard/data/injection.js` is that aggregation, built directly from the workbook.

**Gas injection is not charted, because there is nothing to chart.** The workbook has a `GI` column in its monthly sheet, but **0 of 530 rows** carry a value — every cell is `NULL`. The synthetic dataset has no injection columns at all. Rather than draw an empty or invented series, the dashboard shows a card explaining what is missing and what would be needed to chart it: gas injection rate per injector well, dated monthly, plus which wells are gas injectors.

**Units are deliberately not converted.** The repository's own `docs/volve_data_and_license.md` says source units must be confirmed against the Equinor field dictionary before conversion, and that has not been done. The chart therefore labels its axis **"source units"** rather than claiming bbl or Sm³.

### Chart types and animation

The dashboard is not a wall of line charts. It mixes:

| Chart | Type | What it answers |
|---|---|---|
| Lift window | line | When does oil fall below the economic limit? |
| PT | scatter | Where is the bubble point on the pressure–temperature plane? |
| Pressure state | line | Is the well above or below its bubble point? |
| Water injection | area line | How much water was pumped in, and when? |
| Oil by well | **bar** | Which wells produced the most oil? |
| How fast wells decline | **histogram** | How are wells distributed by annual decline rate? |
| Where the oil came from | **donut** | What share of field oil came from each well? |
| What is coming out | **pie** | How do oil, gas and water compare in total volume? |
| Pressure vs bubble point | **area** | Where does reservoir pressure cross the bubble point? |
| Live pressure frequency | **canvas equaliser** | Which pressure bands dominate this well's history? |

**Every chart has its own play/pause button.** A chart plays by revealing its data progressively — a line draws itself left to right, a bar grows from zero, a donut sweeps round — then holds and loops. Pausing freezes it exactly where it is; the button icon switches between ❚❚ and ▶ and `aria-pressed` tracks the state. The frequency chart runs on its own `requestAnimationFrame` loop with a sweeping playhead, and its button pauses that loop.

### Live pressure frequency chart

A music-style equaliser for pressure. The well's pressure history is binned into **28 bands** between its minimum and maximum; each bar's height is how many readings fall in that band, so the tallest bar is the most common pressure. A playhead sweeps across the bands and lights them as it passes, and the HUD shows the current band index. It follows the selected well and dataset: for Volve it reads **flowing bottom-hole pressure**, for the synthetic set **reservoir pressure**, and the caption names which.

### Plain-English labels

Every chart carries a one-sentence subtitle written for a non-specialist — for example *"Water pumped into the reservoir to hold pressure up. More water in usually means more oil out."* The engineering detail is still in the tooltips, the tags and the tables; the subtitles are there so a reader who is not a petroleum engineer can follow the page.

### Ursula — the floating assistant

A circular button sits at the middle of the right edge and opens a chat panel. It is draggable, and on release it animates back to that default position. A greeting bubble ("Hey! I'm Ursula, your personal AI assistant") appears beside it for 20 seconds. Replies show a typing indicator while they are being prepared, and each answer carries a **Copy** button that copies clean text for pasting into a report.

Ursula answers in four tiers, tried in this order:

1. **Live data (always available).** Questions about the wells, production, water cut, Arps fits and model results are computed from `dashboard_data.js` at the moment they are asked. For example, asking for the Arps fit of well 15/9-F-12 returns the hyperbolic fit with $$q_i = 6{,}884.66$$ bbl/d, $$D_i = 0.05483$$/month, $$b = 0.2088$$ and AICc $$-111.52$$ over 102 points, plus the economic-limit date 2018-07. This tier reads the numbers rather than recalling them, so it cannot drift from the charts.
2. **Your own model (optional).** Paste a free API key in the settings panel and freely-phrased questions are answered by a language model. The model is given the dashboard's real figures as a reference block and instructed to use only those and to admit when something is not in the data. Every model answer is labelled with the provider and model name.
3. **Repository AI (no key, no internet).** The 48-entry knowledge base covers the ML models and their metrics, reservoir engineering concepts, solution gas drive, bubble and dew points, the missing variables in the data, and what each chart shows. Every number in it is taken from the dashboard data and this README.
4. **Wikipedia search (no key).** General petroleum-engineering questions outside the project are answered from Wikipedia, with a link to the article.

If none of these can answer, Ursula says so plainly rather than guessing.

**Settings panel.** A gear icon in the chat header opens the provider settings. Six providers are listed, five of them free and requiring no credit card:

| Provider | Free tier | Where to get a key |
|---|---|---|
| Google Gemini (AI Studio) | Free, no card; daily limits shown per project | <https://aistudio.google.com/apikey> |
| Groq | Free, no card; ~30 req/min, 1,000/day on the 70B model | <https://console.groq.com/keys> |
| OpenRouter | Free `:free` models, no card | <https://openrouter.ai/keys> |
| Cerebras | Free tier with a daily token allowance | <https://cloud.cerebras.ai> |
| Mistral | Free "Experiment" plan | <https://console.mistral.ai> |
| OpenAI | Paid only — listed and labelled as such | <https://platform.openai.com/api-keys> |

The key is stored in **this browser's `localStorage` only** and is sent only to the provider you selected. It is never written to this repository and never sent anywhere else. **Remove key** wipes it. Because the key lives in the browser, it is visible to anyone with access to that browser profile — do not use a key you would not be willing to rotate.

### Data sheet

A grid button in the navigation rail opens an Excel/Google-Sheets-style view of the raw data:

- **Column letters** (A, B, C … AA) above the real column names, and **row numbers** down the left, both frozen while scrolling.
- **Volve:** 9,143 rows × 27 columns. **Synthetic:** 2,592 rows × 17 columns.
- **Paged at 400 rows** with Prev / page N / Next in the toolbar, so a 9,143-row table stays responsive.
- **Filter box** matching across every column — typing `15/9-F-12` narrows the Volve sheet to 3,056 of 9,143 rows.
- **Formula bar** supporting `=SUM`, `=AVERAGE`, `=MIN`, `=MAX`, `=COUNT`, `=MEDIAN` and arithmetic over ranges, with a live result as you type.
- **Click any cell** to see its reference and raw value in the formula bar.

The formulas agree with the dashboard's own KPIs, which is a useful cross-check: `=SUM` over the Volve oil-rate column returns **10,033,830.73** bbl, the same field cumulative shown on the KPI card; `=MAX` returns **5,901.84** bbl/d, the field peak; `=COUNT` returns **9,142**, one fewer than the row count because one value is blank.

### Data history

A clock button lists every dataset: the two built-ins, which are always available, plus anything uploaded through the upload panel. Each entry offers **View** (open it in the sheet), **Load** (re-run it through the normal upload mapping so it drives the charts again), **Download** (save the CSV back out) and **Remove**.

Uploads are stored in **this browser's `localStorage`**, capped at 4.2 MB with the oldest dropped first. This is browser storage, not a cloud service: uploads survive reloads and restarts on the same device, but they do not follow you to another browser or another machine, and clearing site data removes them. The panel states this in the interface rather than implying a server. A shared, multi-device store would need a backend, which this static dashboard does not have.

### Drive mechanism — pressure vs bubble point

A card on the overview shows, for **every well in the selected dataset**, the pressure evidence behind its drive classification:

| Column | What it shows |
|---|---|
| Well | The well identifier. |
| Pr min–max (psi) / BHP min–max (bar) | Reservoir pressure range for the synthetic set; flowing bottom-hole pressure range for Volve, which records no reservoir pressure. |
| Pb | The bubble point, with its source labelled — `from dataset` for the synthetic set, `Standing est.` for Volve. |
| Median / Pb | The pressure-to-bubble-point ratio. Above 1.0 means undersaturated. |
| % below Pb | The share of the well's history spent below the bubble point. This is the number that decides the verdict. |
| Pressure verdict | `solution gas drive`, `transitional`, `mostly undersaturated`, `undersaturated`, or `not confirmable`. |
| Dataset label | The dataset's own `reservoir_type`, shown beside the verdict so the two can be compared. A ⚠ marks a disagreement. |
| Evidence | The full sentence explaining the verdict, with the actual pressures. |

The **evidence** button toggles the last column. The classification is computed in the browser from the loaded data by `driveClass()`, which is exposed as `window.LW.driveClass` so it can be inspected from the console.

**What the pressure data actually says.**

- **Synthetic (36 wells).** 5 wells are genuine solution gas drives (below $$P_b$$ for 60–76 % of their history), 15 are undersaturated (never below $$P_b$$), 5 are mostly undersaturated, and 11 are transitional. **6 wells carry a `reservoir_type` label that disagrees with their own pressure data** — including `SYN-012`, labelled `solution_gas_drive` while its reservoir pressure stays 1.18–1.94× above $$P_b$$ for the entire history, and `SYN-004`, `SYN-013` and `SYN-024`, labelled `gas_cap` while sitting below $$P_b$$ for 65–76 % of their history. The dashboard flags each one rather than repeating the label.
- **Volve (6 wells).** The workbook records **no reservoir pressure**, only flowing bottom-hole pressure. Flowing BHP is 3.7–4.7× the Standing-estimated bubble point, so the fluid is undersaturated at the wellbore and no free gas is being liberated there — consistent with an undersaturated, water-injection-supported field. But flowing BHP is not reservoir pressure, so **no drive mechanism can be confirmed for Volve from this data**, and the dashboard says exactly that instead of guessing. Well `15/9-F-5` has no BHP at all.

### Engineering limits

An exclamation-mark button in the navigation rail opens a panel listing everything this work does **not** cover or cannot be trusted for, grouped into four cards — **project**, **dashboard**, **model** and **research** limits — plus a closing card on what would remove them. It is the honest boundary of the project, and it is deliberately blunt:

- No dated natural-flow → artificial-lift transition labels exist in any dataset we hold, so the project's target question has no ground truth.
- The Volve workbook records no lift status at all, and Volve is not a solution-gas-drive dataset.
- The synthetic set is generated from simplified formulas, not simulated.
- The bubble point is estimated by the Standing correlation, not measured, so a different fluid would give a different drive verdict.
- Volve has no reservoir pressure, so its drive mechanism cannot be confirmed.
- Every reported $$R^2$$ is negative; HGB loses to a persistence baseline; the lift classifier was trained on synthetic data and misses 19 of 25 real Volve lift events.
- Data history is browser storage, not a cloud service.
- Do not use this work alone for production, workover or equipment decisions.

### File upload

The upload panel accepts far more than CSV. The file picker and the drop zone take:

| Type | Extensions |
|---|---|
| Delimited text | `.csv`, `.tsv`, `.tab`, `.txt`, `.dat`, `.psv` |
| JSON | `.json` — an array of objects, or an object holding one |
| Excel | `.xlsx`, `.xlsm`, `.xlsb`, `.xls` |
| OpenDocument | `.ods` |

Text files are parsed with **delimiter sniffing**, so a tab-, semicolon- or pipe-separated file is read correctly without being renamed. Excel and ODS files are read with a **vendored SheetJS build** (`dashboard/vendor/xlsx.full.min.js`, Apache-2.0), so the page still needs no CDN and no network. JSON is flattened to a table from the union of its object keys. Every format then flows into the same column-mapping, unit-detection and chart pipeline as before.

### What the dashboard does not do

- It does not retrain or re-fit anything; it displays results computed by the Python code in this repository.
- It does not confirm that natural flow is inadequate, and it does not recommend a lift method. The lift screen is the same deterministic rules screen described above, not a model.
- The 3D view is a schematic driven by the selected well's data, not a reservoir simulator.
- The assistant's live-data and knowledge-base tiers are retrieval, not generation: they return computed figures and written answers, and they say so when a question is outside their coverage.

## Solution gas drive — the corrected physics

This section corrects an error in an earlier draft of this README. The earlier text described the first stage of a solution gas drive as "reservoir pressure above the bubble point, all gas stays dissolved". **That is wrong.** A solution gas drive does not exist at all while pressure is above the bubble point.

**The precondition.** A solution gas drive requires reservoir pressure to have fallen **below the bubble point** $$P_b$$, so that dissolved gas is liberated and can expand. While pressure is still above $$P_b$$ the reservoir is **undersaturated**: there is no free gas, and the only natural energy is the expansion of oil and connate water plus pore compaction. Because the compressibility of oil and rock is very small, that stage recovers only a fraction of a percent to a few percent of the oil in place. Pressure above the bubble point is therefore **undersaturated expansion, not a solution gas drive**. The drive begins the moment pressure crosses $$P_b$$.

**Once pressure is below $$P_b$$, the drive develops in three stages:**

| Stage | What happens | Produced GOR |
|---|---|---|
| **1. Gas evolves but cannot yet flow** | Pressure has just dropped below $$P_b$$, so gas starts coming out of solution. The bubbles are still below the **critical gas saturation**, so they are trapped and immobile. Pressure falls quickly because the gas is not yet helping. | **Dips slightly** — the gas is not yet reaching the well |
| **2. Gas becomes mobile — the main drive** | Once gas saturation passes the critical value, free gas flows and **expands dramatically** as pressure continues to fall. Gas is highly compressible, so a small pressure drop releases a large volume. This expanding gas is what pushes oil toward the wellbore, and it is where most of the energy comes from. | **Rises sharply** |
| **3. Gas channels through and the drive dies** | The gas becomes the mobile phase and breaks through. Reservoir pressure drops sharply with the gas, the remaining energy is spent, and recovery stops. | **Peaks, then declines** while oil production falls away |

Typical recovery for a solution gas drive is only **5–30 %** of the original oil in place, which is why pressure maintenance by water or gas injection is used to keep pressure above $$P_b$$ where possible.

**Why this matters for our project.** The drive mechanism must be read from the pressure data, not from a label. A well whose reservoir pressure never falls below $$P_b$$ is undersaturated and is **not** a solution gas drive, whatever a dataset calls it. The dashboard now classifies every well this way and shows the pressure evidence behind each verdict.

**Sources.** SLB, *The Defining Series: Reservoir Drive Mechanisms*; IHS Markit Petra, *Drive Configurations*; DrillingFormulas, *Solution Gas Drive Mechanism*; OnePetro, *Oil Reservoir Primary Drive Mechanisms*.

## What information we need for an artificial-lift assessment

The new Lift Screening page asks for part of this context, but not enough to make a final selection. We should gather and verify the following information before acting on any screen result:

| Question we need answered | Why it matters |
|---|---|
| What is the reservoir drive mechanism, and what source or engineering review confirms it? | A title or well name is not evidence of solution-gas drive. Drive mechanism changes the expected pressure and production behavior. |
| What are the initial/current reservoir pressures, bubble-point pressure, and available PVT/fluid properties? | These help characterize drawdown, gas liberation, fluid behavior, and inflow. Units and measurement dates matter. |
| What are the dated oil, gas, water, pressure, GOR, water-cut, and choke histories? | Rates alone may not distinguish reservoir decline from changed operation or changing fluid production. |
| When was the well naturally flowing, shut in, constrained, or on each artificial-lift method? When were workovers and other interventions performed? | These dates establish whether the model is learning depletion, operating choices, or transition outcomes. They are needed to label lift-transition examples. |
| What rate, drawdown, or economic limit defines “natural flow is inadequate” for this project? How long must the condition persist? | A threshold and decision window must be agreed and labeled; there is no single universal limit. |
| What is the completion and well geometry, including depth, tubing/casing sizes, deviation, restrictions, and wellhead/facility pressure? | Lift options have different design and operating envelopes. A decline curve cannot substitute for well design data. |
| Which resources and constraints are available—power, gas for gas lift, injection/flowline capacity, water handling, space, maintenance, safety, and budget? | Technical production potential may not be feasible or economic under the actual field constraints. |
| For wells that already transitioned, what method was installed, when, why, and what happened to production, uptime, cost, and failures? | We need labeled outcomes and comparison cases to evaluate any future method-ranking model. |

A lift-assessment workflow must return a **screening result with evidence**, not a bare answer: candidate methods that pass documented constraints, reasons for ruling options in or out, assumptions, unknowns, next checks, and a clear “insufficient data / engineering review required” state. The current screen does this qualitatively but does not calculate a forecast-linked lift trigger or validated uncertainty. Lift choice must not be inferred from production decline alone.

## What the project returns

| Where we run it | What we see or save |
|---|---|
| Synthetic baseline notebook | A data-quality check, an example rule-based inadequate-flow label, fixed-horizon oil-rate predictions, held-out-well and time-split regression metrics, tables, and diagnostic charts. Synthetic results are software demonstrations only. |
| Volve field notebook | Real-data profiles, oil-rate and downhole-pressure regression metrics, held-out-well/time comparisons, prediction tables, Chronos forecasts and intervals when the optional package is available, plus the Arps comparison and chart. |
| `compare_arps_models.py` | `arps_model_comparison_metrics.csv`, `arps_model_comparison_predictions.csv`, `arps_model_comparison_metadata.json`, and `arps_model_comparison.png` under `reports/arps_comparison/`. |
| FastAPI backend | JSON/file-upload analysis, chart-ready history and forecast arrays, optional HGB predictions, a transparent threshold check, and a separate preliminary lift-screening endpoint with traceable rules. |

The project reports **MAE and RMSE** in the target’s source units, **R²** as context, forecast rows, and Chronos interval coverage where available. The lift screen reports neither model accuracy nor probability; it presents an evidence order only when enough supplied inputs exist, and explicitly states that it does not choose a system.

Here is the current workflow and the boundary around the lift screen:

```mermaid
flowchart LR
    A[CSV, Excel, Parquet, or JSON] --> B[Load table and map column names]
    B --> C[Review units, dates, missingness, duplicates]
    C --> D[Create per-well history features]
    D --> E[HGB, Arps, persistence, optional Chronos]
    E --> F[Forecast tables, metrics, and charts]
    F --> G[Input-driven preliminary lift screen]
    G -. requires IPR/VLP, detailed design, economics, and review .-> H[Operational method selection\nnot implemented]
```

## What the current field results tell us

We included the Volve workbook to test the pipeline on real observations, not to claim that it represents our target reservoir type. The subset has 9,143 daily producer records across six wellbores. Volve was developed with water injection for pressure support; the workbook does not provide verified natural-flow/artificial-lift status or a transition event.

The table below is one fixed 21-month forecast for one Volve well, 15/9-F-12. Its long test period includes a zero-rate month, a restart, and later low/zero production. Every model’s R² is negative on this selected horizon. The numbers are evidence about this test only—not expected accuracy on our wells.

| Model on the same 21-month holdout | MAE | RMSE | R² |
|---|---:|---:|---:|
| Arps exponential (selected using training-only AICc) | 301.68 | 355.72 | -1.51 |
| Recursive HistGradientBoosting | 207.11 | 261.55 | -0.35 |
| Chronos-Bolt-Small median | 275.04 | 343.65 | -1.34 |
| Chronos-2 raw median | 507.10 | 526.06 | -4.48 |
| Chronos-2 median clipped at zero | 387.52 | 446.67 | -2.95 |
| Persistence | 388.97 | 449.20 | -3.00 |

Recursive HGB had the lowest MAE in this one comparison, followed by Chronos-Bolt and Arps. Chronos intervals were also under-calibrated on this holdout: the nominal 80% Chronos-Bolt interval covered 66.7% of values, while Chronos-2 covered 19.0%. We do not treat any of these results as field-ready performance.

The earlier one-step Volve benchmarks tell a related but separate story: HGB’s oil-rate MAE was 293.67 versus 104.35 for persistence on a held-out well, and 140.27 versus 52.99 on a purged later-time split. HGB pressure MAE also exceeded persistence on those selected splits. Read the full split definitions and limitations in [`docs/volve_field_results.md`](docs/volve_field_results.md).

## Project files

```text
.
├── README.md
├── LICENSE
├── pyproject.toml
├── configs/project.yaml
├── data/
│   ├── synthetic/demo_well_monthly.csv
│   ├── raw/volve/Volve production data.xlsx
│   └── processed/volve_daily_producers.csv
├── docs/
│   ├── arps_method.md
│   ├── api_guide.md
│   ├── dashboard_generation_prompt.md
│   ├── volve_data_and_license.md
│   ├── volve_field_results.md
│   ├── huggingface_models.md
│   ├── canonical_schema.csv
│   └── data_provenance.csv
├── notebooks/
│   ├── 01_natural_flow_adequacy_baseline.ipynb
│   └── 02_volve_real_field_benchmark.ipynb
├── frontend/                 # React/TypeScript dashboard and API-backed workflows
│   ├── src/
│   ├── public/manus-routes.json
│   ├── package.json
│   └── README.md
├── dashboard/                # Static analytics dashboard (no build step, no backend)
│   ├── index.html
│   ├── data/
│   │   ├── dashboard_data.js     # KPIs, per-well series, Arps fits, model metrics
│   │   ├── assistant_kb.js       # Ursula knowledge base (48 entries)
│   │   ├── assistant_ai.js       # Ursula answer engine
│   │   ├── sheet_volve.js        # Volve CSV embedded verbatim
│   │   └── sheet_synthetic.js    # Synthetic CSV embedded verbatim
│   ├── vendor/                   # Chart.js, zoom plugin, Hammer.js, jsPDF
│   └── assets/                   # UMaT crest and logo, Ursula icon
├── scripts/compare_arps_models.py
├── reports/arps_comparison/
│   ├── arps_model_comparison_metrics.csv
│   ├── arps_model_comparison_predictions.csv
│   ├── arps_model_comparison_metadata.json
│   └── arps_model_comparison.png
├── src/sgd_ml/
│   ├── io.py
│   ├── features.py
│   ├── labels.py
│   ├── modeling.py
│   ├── volve.py
│   ├── arps.py
│   └── arps_comparison.py
├── src/sgd_api/             # FastAPI routes, schemas, analysis, and HGB model registry
├── requirements.txt
├── requirements-models.txt
└── tests/                   # Includes API and modeling tests
```

## What is not built yet

- We do not have a field-validated classifier or time-to-event model for natural-flow inadequacy.
- We do not have a confirmed set of solution-gas-drive wells with dated natural-flow-to-lift transitions and censored histories.
- The dashboard supports upload, preview/mapping, validation, production and measured-pressure views, threshold observations, HGB training/inference, and JSON/CSV export. The static `dashboard/` adds a floating assistant (Ursula) that answers questions about this project's data and concepts, but it is a retrieval and explanation layer over results already computed here — it is not a field-validated transition model and it does not recommend a lift method. A validated transition model and a lift recommendation remain future work.
- We do not rank ESP, gas lift, rod pump, PCP, hydraulic lift, or other systems. No such model has been trained or tested here.
- We do not automatically convert units, infer arbitrary vendor headers, verify regular cadence, identify a drive mechanism, or infer lift status. The API rejects duplicate well/date rows; it does not resolve or aggregate them for us.
- Chronos models are optional generic forecasts; their weights are downloaded when used and are not stored in this repository.

These gaps matter because a numerical forecast is not a lift design. To build the intended recommendation carefully, we first need representative, well-documented field histories with actual transition outcomes and enough engineering/facility/economic inputs to compare methods.

## Data sources, licensing, and privacy

The project code is licensed under MIT (see [`LICENSE`](LICENSE)). This code license does **not** apply to third-party data. The repository includes a small Volve workbook and a derived producer panel. We retain the original source workbook and cite Equinor’s Volve terms in [`docs/volve_data_and_license.md`](docs/volve_data_and_license.md); redistribution requires attribution and the source license prohibits sale. The Norwegian Offshore Directorate’s field context explains why Volve should not be described as a direct solution-gas-drive natural-flow-transition dataset.

Other identified sources are not included as field transition examples merely because they contain production data. Some require login, have limited variables, focus on another reservoir type, or lack the drive-mechanism and lift labels our question requires. The data-provenance table records these limits.

This is a public repository. **Do not place confidential company data here or commit it to GitHub.** Keep private data in an approved local or controlled workspace, point `DATA_PATH` to that file, and share only non-sensitive results. Check the license and attribution requirements for every external dataset before copying it into a public repository.

## Our next steps

1. Complete mobile/desktop visual review and test the live dashboard on representative devices and realistic network conditions.
2. Agree on a measurable definition of inadequate natural flow, including rate units, duration, and decision horizon.
3. Obtain field histories with verified solution-gas-drive classification, natural-flow/lift status over time, transition dates, interventions, and end-of-observation/censoring information.
4. Benchmark engineering and statistical baselines on repeated well-held-out and time-held-out datasets. Report uncertainty and calibration, not just point errors.
5. Build and validate time-to-inadequacy estimates only after event labels are adequate.
6. Add a separate engineering feasibility and economics workflow for lift screening, with explicit constraints, traceable reasons, uncertainty, and engineer review. Do not label that output an automated recommendation until it has been evaluated against real outcomes.

## References and contribution notes

- [Equinor Volve Data Sharing](https://www.equinor.com/energy/volve-data-sharing)
- [Norwegian Offshore Directorate field summary for Volve](https://www.norskpetroleum.no/en/facts/field/volve/)
- [Amazon Chronos-2 model card](https://huggingface.co/amazon/chronos-2)
- [Amazon Chronos-Bolt-Small model card](https://huggingface.co/amazon/chronos-bolt-small)
- [SPE Data Repository](https://www.spe.org/en/industry/data-repository/)

We welcome contributions that improve unit handling, add documented field datasets with suitable rights, test additional engineering baselines, and strengthen validation. Please keep raw-data provenance and the limits of every result visible when adding a new source or model.
