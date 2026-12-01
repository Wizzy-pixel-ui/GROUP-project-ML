/* ============================================================================
   Ursula — Repository AI knowledge base
   ----------------------------------------------------------------------------
   Every number in this file is taken from the real dashboard data
   (data/dashboard_data.js) and the project README
   (https://github.com/Wizzy-pixel-ui/group-project-ml-dashboard).
   Nothing here is invented. If a question is not covered, the assistant says
   so rather than guessing.
   ========================================================================== */
window.AIKB = (function () {
  "use strict";

  /* Each entry: id, keys (matched words/phrases), title, answer (HTML). */
  var KB = [

  /* ---------------------------------------------------------------- overview */
  {
    id: "overview",
    keys: ["what is this", "what does this dashboard do", "about this dashboard", "overview",
           "what am i looking at", "purpose", "what is the dashboard", "explain the dashboard",
           "what does it do", "summary", "introduction", "intro", "what is lift window"],
    title: "What this dashboard is",
    answer:
      "<b>Lift Window</b> is a petroleum-engineering dashboard built on the GROUP Project ML research prototype. " +
      "It asks one question: <b>using a well's production history, can we forecast its oil rate and estimate when natural flow will fall below an economic limit?</b>" +
      "<ul>" +
      "<li>It fits an <b>Arps decline curve</b> to each well and projects it forward.</li>" +
      "<li>It marks the month the forecast crosses <span class='num'>100 bbl/d</span> — the economic limit.</li>" +
      "<li>It screens six artificial-lift methods against what we know about the well.</li>" +
      "<li>It renders a 3D solution-gas-drive reservoir view.</li>" +
      "</ul>" +
      "It also shows honestly that the machine-learning models are <b>not yet better than a naive baseline</b> on this data." +
      "<span class='src'>Source: project README §1</span>"
  },
  {
    id: "numbers",
    keys: ["how many rows", "how many wells", "date range", "how much oil", "total oil",
           "cumulative", "headline numbers", "key numbers", "the numbers", "dataset size",
           "how big is the data", "how many days", "period covered", "time span"],
    title: "The headline numbers",
    answer:
      "<ul>" +
      "<li>Daily production rows: <span class='num'>9,143</span></li>" +
      "<li>Producing wells: <span class='num'>6</span></li>" +
      "<li>Date range: <span class='num'>2008-02-12</span> → <span class='num'>2016-09-17</span></li>" +
      "<li>Cumulative oil: <span class='num'>10.03 million bbl</span></li>" +
      "<li>Cumulative gas: <span class='num'>1.47 billion scf</span></li>" +
      "<li>Cumulative water: <span class='num'>15.32 million bbl</span></li>" +
      "<li>Peak field rate: <span class='num'>5,901.84 bbl/d</span> on <span class='num'>2009-01-08</span>, from well <b>15/9-F-12</b></li>" +
      "<li>Water cut: <span class='num'>0.83 %</span> in the first month → <span class='num'>84.46 %</span> in the last producing month</li>" +
      "<li>Field GOR: <span class='num'>147 scf/bbl</span></li>" +
      "<li>On-stream fraction: <span class='num'>84.1 %</span></li>" +
      "<li>Zero-rate days: <span class='num'>1,144</span> (12.5 % of all well-days)</li>" +
      "</ul>" +
      "<span class='src'>Source: data/dashboard_data.js → DASH.volve.field</span>"
  },
  {
    id: "wells",
    keys: ["the six wells", "list the wells", "which wells", "well names", "per well",
           "well by well", "wells in the data", "well list", "how many wells are there"],
    title: "The six Volve wells",
    answer:
      "<ul>" +
      "<li><b>15/9-F-12</b> — 3,056 rows · 4,579,610 bbl · peak 5,901.84 bbl/d · final WC 88.4 %</li>" +
      "<li><b>15/9-F-14</b> — 3,056 rows · 3,942,233 bbl · peak 5,644.37 bbl/d · final WC 96.6 %</li>" +
      "<li><b>15/9-F-11</b> — 1,165 rows · 1,147,849 bbl · peak 2,064.61 bbl/d · final WC 84.5 %</li>" +
      "<li><b>15/9-F-1 C</b> — 744 rows · 177,187 bbl · peak 1,549.81 bbl/d · final WC 72.7 %</li>" +
      "<li><b>15/9-F-15 D</b> — 978 rows · 148,519 bbl · peak 513.12 bbl/d · final WC 58.6 %</li>" +
      "<li><b>15/9-F-5</b> — 144 rows · 38,433 bbl · peak 396.80 bbl/d · final WC 21.0 %</li>" +
      "</ul>" +
      "<b>15/9-F-12 and 15/9-F-14 together produce 84.9 % of the field's oil.</b>" +
      "<span class='src'>Source: data/dashboard_data.js → DASH.volve.wells</span>"
  },

  /* --------------------------------------------------------------------- ML */
  {
    id: "models",
    keys: ["what models", "which models", "the models", "machine learning", "ml model",
           "what is the model", "model types", "how many models", "what algorithms",
           "what does the model predict", "model architecture"],
    title: "The three models",
    answer:
      "There are <b>three</b> things in this project, and it is important not to confuse them." +
      "<ul>" +
      "<li><b>Model A — the regression forecaster.</b> A <b>HistGradientBoostingRegressor</b> (scikit-learn). It predicts a <b>number</b>: the oil rate some months ahead. Twelve engineered features: depletion, drawdown, p_over_pb, bhp_over_pb, water_cut, gor, oil_rate, liq, rate_6m, rate_3m, cum_frac, choke.</li>" +
      "<li><b>Model B — the lift-transition classifier.</b> Also gradient-boosted trees, but it predicts a <b>probability</b>: the chance a well needs artificial lift within 6 months. Trained on the <b>synthetic</b> 36-well dataset, because that is the only dataset with dated lift labels.</li>" +
      "<li><b>Model C — Arps decline curves.</b> <b>Not machine learning at all.</b> A classical petroleum-engineering decline curve fitted by nonlinear least squares. It is the interpretable baseline the ML models have to beat.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §2.1</span>"
  },
  {
    id: "training",
    keys: ["how were they trained", "how trained", "training", "training data", "train test split",
           "how was the model trained", "holdout", "validation", "cross validation",
           "how many examples", "test set", "grouped split"],
    title: "How the models were trained",
    answer:
      "<b>The regression model</b> used a <b>grouped-well split</b> — entire wells are held out, so it is tested on wells it has never seen. That is the honest way to test generalisation to a new well." +
      "<ul>" +
      "<li>Context window: <span class='num'>Feb 2008 → Dec 2014</span> (83 months)</li>" +
      "<li>Holdout: <span class='num'>Jan 2015 → Sep 2016</span> (21 months)</li>" +
      "<li>Well: <b>15/9-F-12</b></li>" +
      "<li>Arps training points: <span class='num'>82</span> positive-rate months (Dec 2014 is zero and excluded)</li>" +
      "<li>HGB training examples: <span class='num'>118</span> one-step examples from four <i>other</i> Volve wells</li>" +
      "</ul>" +
      "<b>The classifier</b> was trained on <span class='num'>1,944</span> examples from <span class='num'>27</span> synthetic wells and tested on <span class='num'>648</span> examples from <span class='num'>9</span> held-out synthetic wells. The positive class — \"lift needed within 6 months\" — occurs in only <span class='num'>3.9 %</span> of examples. That heavy imbalance explains almost everything about the metrics." +
      "<span class='src'>Source: README §2.2</span>"
  },
  {
    id: "metrics_meaning",
    keys: ["what is r2", "what does r2 mean", "what is rmse", "what is mae", "what is auc",
           "what is precision", "what is recall", "what is f1", "explain the metrics",
           "what do the metrics mean", "metric definitions", "what is r squared",
           "define r2", "define auc", "what does auc mean", "what does mae mean"],
    title: "What the metrics mean",
    answer:
      "<ul>" +
      "<li><b>R²</b> — how much better than predicting the mean. <b>1.0</b> = perfect. <b>0.0</b> = no better than guessing the average. <b>Negative</b> = <i>worse</i> than guessing the average.</li>" +
      "<li><b>MAE</b> — mean absolute error. The average miss, in bbl/d here. Lower is better.</li>" +
      "<li><b>RMSE</b> — root mean squared error. Like MAE but punishes big misses harder. Always ≥ MAE.</li>" +
      "<li><b>AUC</b> — area under the ROC curve. <b>0.5</b> = coin flip. <b>1.0</b> = perfect ranking. It measures whether the model <i>ranks</i> risky wells above safe ones.</li>" +
      "<li><b>Precision</b> — of the wells it flagged, how many were right. Low precision = many false alarms.</li>" +
      "<li><b>Recall</b> — of the wells that actually needed lift, how many it caught. Low recall = it misses real events.</li>" +
      "<li><b>F1</b> — harmonic mean of precision and recall. One number when both matter.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §2.3</span>"
  },
  {
    id: "regression_results",
    keys: ["how accurate", "regression results", "r2 value", "negative r2", "why is r2 negative",
           "model quality", "how good is the model", "is the model good", "regression metrics",
           "mae value", "rmse value", "model performance", "how well does it predict",
           "is the model accurate", "accuracy of the regression"],
    title: "Regression results — and they are poor",
    answer:
      "<b>This is the most important table in the project. Do not hide it.</b>" +
      "<ul>" +
      "<li><b>HistGradientBoosting (recursive)</b> — MAE <span class='num'>207.11</span> · RMSE <span class='num'>261.55</span> · R² <span class='num'>−0.35</span></li>" +
      "<li>Chronos-Bolt-Small (zero-shot) — MAE 275.04 · RMSE 343.65 · R² −1.34</li>" +
      "<li><b>Arps exponential</b> — MAE <span class='num'>301.68</span> · RMSE <span class='num'>355.72</span> · R² <span class='num'>−1.51</span></li>" +
      "<li>Chronos-2 (clipped at zero) — MAE 387.52 · RMSE 446.67 · R² −2.95</li>" +
      "<li><b>Persistence</b> (\"tomorrow = today\") — MAE <span class='num'>388.97</span> · RMSE <span class='num'>449.20</span> · R² <span class='num'>−3.00</span></li>" +
      "<li>Chronos-2 (raw) — MAE 507.10 · RMSE 526.06 · R² −4.48</li>" +
      "</ul>" +
      "<b>Every single R² is negative.</b> That means <b>no model in this table beats simply predicting the holdout mean.</b> The lowest MAE belongs to gradient boosting, but MAE and R² disagree because R² is squared-error based and the holdout contains a large operational discontinuity — a zero-rate December 2014 followed by a big January 2015 restart." +
      "<br><br><b>Say this plainly if asked:</b> <i>\"Our best model has an R² of −0.35. That means it is worse than a naive average. We report it because hiding it would be dishonest, and because it tells us the model is not ready.\"</i>" +
      "<span class='src'>Source: README §2.4</span>"
  },
  {
    id: "persistence",
    keys: ["persistence", "naive baseline", "baseline", "one step", "one-step",
           "does ml beat persistence", "ml vs persistence", "simple baseline"],
    title: "The ML model loses to persistence",
    answer:
      "In the simple <b>one-step</b> setting, gradient boosting is <b>substantially worse than persistence on every single target</b>:" +
      "<ul>" +
      "<li>Oil rate, one held-out well — HGB MAE <span class='num'>293.67</span> vs persistence <span class='num'>104.35</span> → persistence wins by <b>2.8×</b></li>" +
      "<li>Downhole pressure, one held-out well — HGB 18.21 vs persistence <span class='num'>12.29</span> → persistence</li>" +
      "<li>Oil rate, purged later-time holdout — HGB 140.27 vs persistence <span class='num'>52.99</span> → persistence by <b>2.6×</b></li>" +
      "<li>Downhole pressure, purged later-time holdout — HGB 19.56 vs persistence <span class='num'>13.52</span> → persistence</li>" +
      "</ul>" +
      "This is a real and common outcome on small, noisy, non-stationary production data." +
      "<span class='src'>Source: README §2.4</span>"
  },
  {
    id: "classifier_results",
    keys: ["classifier", "classification", "auc value", "precision recall", "f1 score",
           "confusion matrix", "lift classifier", "classifier metrics", "why is accuracy misleading",
           "92.9", "accuracy trap", "classifier accuracy", "how good is the classifier"],
    title: "Classifier results — 92.9 % accuracy is a trap",
    answer:
      "<ul>" +
      "<li><b>AUC</b> <span class='num'>0.793</span> — decent <i>ranking</i>: it does put risky wells above safe ones</li>" +
      "<li><b>Accuracy</b> <span class='num'>92.9 %</span> — misleadingly high, see below</li>" +
      "<li><b>Precision</b> <span class='num'>18.2 %</span> — of 33 wells it flagged, only 6 truly needed lift</li>" +
      "<li><b>Recall</b> <span class='num'>24.0 %</span> — it caught only 6 of the 25 real lift events</li>" +
      "<li><b>F1</b> <span class='num'>0.207</span> — weak overall</li>" +
      "</ul>" +
      "Confusion matrix (648 test examples): TN <span class='num'>596</span> · FP <span class='num'>27</span> · FN <span class='num'>19</span> · TP <span class='num'>6</span>." +
      "<br><br><b>Why 92.9 % accuracy is a trap.</b> Only <span class='num'>3.9 %</span> of examples are positive. A model that predicts \"no lift\" for <i>everything</i> would score <span class='num'>96.1 %</span> accuracy — <b>higher than our model's 92.9 %</b>. So the headline accuracy is worse than doing nothing. The AUC of 0.793 is the only genuinely encouraging number: the model ranks risk sensibly, it just sets its threshold badly." +
      "<br><br><b>Say this plainly if asked:</b> <i>\"Accuracy of 92.9 % sounds good but is worse than always saying no. The model misses 19 of 25 real lift events. Its AUC of 0.793 says the ranking is useful; the threshold is not.\"</i>" +
      "<span class='src'>Source: README §2.4</span>"
  },
  {
    id: "importance",
    keys: ["feature importance", "which feature", "most important feature", "importance",
           "what drives the prediction", "delta auc", "shap", "which variables matter",
           "water cut importance", "top feature"],
    title: "Feature importance — water cut dominates",
    answer:
      "Measured as the drop in AUC when each feature is shuffled (ΔAUC):" +
      "<ul>" +
      "<li><b>water_cut</b> <span class='num'>+0.1877</span> — dominant by a factor of 3</li>" +
      "<li>liq (liquid rate) <span class='num'>+0.0564</span></li>" +
      "<li>bhp_over_pb <span class='num'>+0.0260</span></li>" +
      "<li>oil_rate <span class='num'>+0.0218</span></li>" +
      "<li>cum_frac <span class='num'>+0.0090</span></li>" +
      "<li>gor <span class='num'>+0.0006</span> — negligible</li>" +
      "<li>rate_3m −0.0017 · p_over_pb −0.0019 · choke −0.0020 · rate_6m −0.0042 · drawdown −0.0065 · depletion <span class='num'>−0.0334</span></li>" +
      "</ul>" +
      "<b>Water cut dominates</b>, which is physically sensible: rising water cut is the classic signature of a well drowning. But note that <b>six of the twelve features have negative importance</b> — they add noise rather than signal. A leaner model would probably do better." +
      "<span class='src'>Source: README §2.5</span>"
  },
  {
    id: "why_not_nn",
    keys: ["neural network", "deep learning", "why not lstm", "why not transformer",
           "why gradient boosting", "why not a neural net", "deep model", "lstm"],
    title: "Why not a neural network?",
    answer:
      "With <b>6 wells and 9,143 rows</b>, a deep model would overfit. Gradient boosting is the right complexity for this data size. " +
      "<b>The bottleneck is data, not model architecture.</b>" +
      "<span class='src'>Source: README §8</span>"
  },

  /* ------------------------------------------------- reservoir engineering */
  {
    id: "natural_flow",
    keys: ["natural flow", "what is natural flow", "flowing naturally", "why does a well flow",
           "how does a well flow", "ipr", "vlp", "operating point", "nodal analysis",
           "what makes a well flow"],
    title: "Natural flow",
    answer:
      "A well flows naturally when the pressure in the reservoir is high enough to push fluids all the way up the tubing to surface, against gravity and friction, <b>without any pump</b>. The energy comes from the reservoir itself." +
      "<br><br>Think of it as a balance between two curves:" +
      "<ul>" +
      "<li><b>IPR — Inflow Performance Relationship.</b> How much fluid the reservoir can deliver into the wellbore at a given bottom-hole pressure. Lower sandface pressure = more inflow.</li>" +
      "<li><b>VLP — Vertical Lift Performance.</b> How much pressure you need at the bottom of the well to lift a given rate to surface. Higher rate = more pressure needed.</li>" +
      "</ul>" +
      "Where those two curves cross is the <b>operating point</b> — the rate and pressure the well actually settles at. Natural flow works as long as that operating point sits above the economic limit." +
      "<span class='src'>Source: README §3.1</span>"
  },
  {
    id: "why_stops",
    keys: ["why do reservoirs stop flowing", "why does natural flow stop", "why stop flowing",
           "why does a well stop", "reasons for decline", "what causes decline",
           "why does production decline", "causes of natural flow failure"],
    title: "Why reservoirs stop flowing naturally",
    answer:
      "Four reasons, and they often act together:" +
      "<ul>" +
      "<li><b>1. Pressure depletion.</b> Production removes fluid, so reservoir pressure falls. Less pressure = less driving energy = lower rate. This is the fundamental one.</li>" +
      "<li><b>2. Rising water cut.</b> As water encroaches, the well lifts more water per barrel of oil. Water is heavier and gives no revenue, so the same pressure lifts less oil. On Volve, water cut went from <span class='num'>0.83 %</span> to <span class='num'>84.46 %</span> — the field is now mostly producing water.</li>" +
      "<li><b>3. Rising gas-oil ratio (in some cases).</b> Gas breaking out of solution can actually help (gas lift), but excessive free gas causes slugging and reduces pump efficiency.</li>" +
      "<li><b>4. Mechanical limits.</b> Sand, scale, wax, or a rising fluid column can overwhelm the available pressure.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §3.2</span>"
  },
  {
    id: "arps",
    keys: ["arps", "decline curve", "decline curves", "what is arps", "exponential decline",
           "hyperbolic", "harmonic", "decline exponent", "b factor", "qi", "di",
           "how is the decline curve fitted", "decline curve equation", "arps equation"],
    title: "Arps decline curves",
    answer:
      "An <b>Arps decline curve</b> is an empirical fit to a well's falling production rate. It is <b>not derived from physics</b> — it is a curve that happens to describe decline well. J.J. Arps formalised three forms in 1945:" +
      "<ul>" +
      "<li><b>Exponential</b> (b = 0): q(t) = q<sub>i</sub> · e<sup>−D<sub>i</sub>t</sup></li>" +
      "<li><b>Hyperbolic</b> (0 &lt; b &lt; 1): q(t) = q<sub>i</sub> / (1 + b·D<sub>i</sub>t)<sup>1/b</sup></li>" +
      "<li><b>Harmonic</b> (b = 1): q(t) = q<sub>i</sub> / (1 + D<sub>i</sub>t)</li>" +
      "</ul>" +
      "Where q<sub>i</sub> = fitted initial rate (an <b>extrapolated curve intercept, not a measured rate</b>), D<sub>i</sub> = nominal decline rate per month, b = dimensionless decline exponent, t = elapsed months." +
      "<br><br><b>How we fit it.</b> Bounded nonlinear least squares on <b>log-rate</b> residuals with a soft-L1 loss, so the fit is robust to outliers. Only strictly positive rates enter the fit — a decline curve models producing trend, not shut-ins. Time is kept in calendar months including gaps. The curve form is chosen by <b>AICc</b> using the training context only, never the holdout." +
      "<span class='src'>Source: README §3.3</span>"
  },
  {
    id: "arps_params",
    keys: ["arps parameters", "per well arps", "qi values", "decline rate per well",
           "arps fit per well", "which wells have arps", "arps table", "fitted parameters",
           "what is qi", "what is di", "arps numbers"],
    title: "The dashboard's per-well Arps fits",
    answer:
      "Each well is fitted separately over its own full history, and the curve form is chosen per well. <b>These are the numbers the dashboard actually draws</b> and the ones the trigger dates come from:" +
      "<ul>" +
      "<li><b>15/9-F-12</b> — hyperbolic · q<sub>i</sub> <span class='num'>6,884.66</span> · D<sub>i</sub> <span class='num'>0.05483</span>/month · b 0.2088 · 102 points · AICc −111.52</li>" +
      "<li><b>15/9-F-14</b> — exponential · q<sub>i</sub> <span class='num'>5,531.40</span> · D<sub>i</sub> <span class='num'>0.03759</span> · b 0 · 97 points · AICc −187.82</li>" +
      "<li><b>15/9-F-11</b> — exponential · q<sub>i</sub> <span class='num'>1,174.45</span> · D<sub>i</sub> <span class='num'>0.00983</span> · b 0 · 39 points · AICc −51.35</li>" +
      "<li><b>15/9-F-1 C</b> — harmonic · q<sub>i</sub> <span class='num'>951.19</span> · D<sub>i</sub> <span class='num'>0.40104</span> · b 1 · 25 points · AICc −1.76</li>" +
      "<li><b>15/9-F-15 D</b> — harmonic · q<sub>i</sub> <span class='num'>272.37</span> · D<sub>i</sub> <span class='num'>0.05083</span> · b 1 · 30 points · AICc −56.26</li>" +
      "<li><b>15/9-F-5</b> — <b>no fit</b> (only 144 days of history, too short)</li>" +
      "</ul>" +
      "<b>Two warnings about q<sub>i</sub>.</b> First, it is an <b>extrapolated intercept, not a measured initial rate</b> — F-12's fitted 6,884.66 bbl/d sits above its actual peak of 5,901.84 bbl/d. Second, fitting one smooth curve to a history full of shut-ins, restarts and interventions is a simplification. Treat q<sub>i</sub> as a curve-fitting artefact, not a reservoir property." +
      "<span class='src'>Source: README §3.3 · data/dashboard_data.js</span>"
  },
  {
    id: "two_arps",
    keys: ["two arps", "different arps", "why different qi", "research fit", "7712",
           "why does f-12 have two fits", "arps discrepancy", "which arps is right"],
    title: "There are two different Arps fits — do not mix them up",
    answer:
      "<b>(a) The research comparison fit</b> — from <code>scripts/compare_arps_models.py</code>, used for the 21-month holdout on 15/9-F-12. AICc selected the <b>exponential</b> form: q<sub>i</sub> <span class='num'>7,712.95</span> bbl/d · D<sub>i</sub> <span class='num'>0.04789</span>/month · b 0 · 82 training points · AICc −132.49. That is an annualised decline of about <b>43.7 % per year</b>." +
      "<br><br><b>(b) The dashboard's per-well fits</b> — each well fitted over its own full history. F-12 is <b>hyperbolic</b> here: q<sub>i</sub> <span class='num'>6,884.66</span> · D<sub>i</sub> <span class='num'>0.05483</span> · b 0.2088." +
      "<br><br>So F-12 is <b>hyperbolic in the dashboard but exponential in the research comparison</b> — <b>different fitting windows give different answers</b>, which is itself a useful lesson about decline curves." +
      "<span class='src'>Source: README §3.3</span>"
  },
  {
    id: "economic_limit",
    keys: ["economic limit", "100 bbl", "why 100", "economic cutoff", "when is a well uneconomic",
           "what is the economic limit", "cutoff rate", "limit value"],
    title: "The economic limit",
    answer:
      "The <b>economic limit</b> is the production rate below which a well stops paying for itself — the revenue no longer covers operating costs, maintenance, and the cost of keeping it on stream. Below that rate you either shut the well in or install artificial lift." +
      "<br><br><b>In this project the limit is set to 100 bbl/d.</b> It is a <b>project assumption, not a universal number</b>. Real economic limits depend on oil price, operating cost, tax, water-handling cost, and contract terms — and they change over time." +
      "<br><br>If you are asked \"why 100?\", the honest answer is: <i>\"It is a stated project assumption so the analysis is reproducible. A real study would derive it from the field's economics.\"</i>" +
      "<span class='src'>Source: README §3.4</span>"
  },
  {
    id: "lift_methods",
    keys: ["artificial lift", "lift methods", "esp", "gas lift", "rod pump", "srp", "pcp",
           "hydraulic pump", "jet pump", "plunger lift", "what is artificial lift",
           "lift types", "pump types", "which lift method"],
    title: "Artificial lift — the five methods",
    answer:
      "When natural flow is no longer adequate, you add energy. The five main methods:" +
      "<ul>" +
      "<li><b>Gas lift</b> — inject gas into the tubing to lighten the fluid column. Best for deviated or high-rate wells, offshore, where gas is available. Needs <b>injection-gas supply</b> and compression.</li>" +
      "<li><b>ESP</b> (electric submersible pump) — multi-stage centrifugal pump on a cable, set downhole. Best for high liquid volumes and high water cut. Constrained by free gas at intake, solids, temperature, <b>power availability</b>, and costly to pull on failure.</li>" +
      "<li><b>Sucker-rod pump</b> (SRP / beam lift) — surface beam drives a rod string and downhole plunger. Best onshore, moderate rates, rod-accessible wells. Constrained by depth, rod loading, deviation, <b>rod-service access</b>.</li>" +
      "<li><b>PCP</b> (progressing cavity pump) — rotating elastomer or metal-to-metal positive-displacement pump. Best for viscous oil, sand, lower/moderate rates. Constrained by elastomer temperature and chemistry, torque, <b>surface drive</b>.</li>" +
      "<li><b>Hydraulic / jet</b> — surface pump sends high-pressure power fluid downhole. Best for deep or deviated wells, compact surface footprint. Constrained by <b>power-fluid circuit</b>, separation capacity, erosion.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §3.5</span>"
  },
  {
    id: "lift_choice",
    keys: ["how is lift chosen", "how do you choose", "lift selection", "how is the method chosen",
           "why conditional", "why are all conditional", "conditional status", "eligible",
           "screened out", "unknown status", "lift screen", "rule based screen",
           "why no recommendation", "why is everything conditional"],
    title: "How the lift method is chosen — and how it is not",
    answer:
      "Real lift selection is a <b>nodal-analysis</b> problem: you need IPR and VLP curves, an operating point, equipment envelopes, facility capacity, power and gas availability, intervention cost, and lifecycle economics. <b>This project does not do that.</b>" +
      "<br><br>What it does is a <b>deterministic rule-based screen</b> — a shortlist, not a recommendation. It applies <b>feasibility gates first</b>, then qualitative support/caution rules. A method is labelled:" +
      "<ul>" +
      "<li><b>eligible</b> — passes the gates and has supporting evidence</li>" +
      "<li><b>conditional</b> — plausible, but a hard input is missing</li>" +
      "<li><b>screened_out</b> — a documented hard incompatibility</li>" +
      "<li><b>unknown</b> — insufficient information</li>" +
      "</ul>" +
      "<b>A missing hard constraint stays <code>unknown</code>, never \"passed\".</b> A high weighted score can never override a failed gate." +
      "<br><br><b>The Volve result — and why it is unsatisfying.</b> For well 15/9-F-12 (liquid rate 503.8 bbl/d, water cut 88 %, moderate free gas), <b>every single candidate is <code>conditional</code></b>: gas lift (missing injection-gas supply), rod pump (missing rod-pump access), PCP (missing surface drive), hydraulic/jet (missing power-fluid circuit), ESP (missing power availability). Plunger lift is <code>screened_out</code> — it is a gas-well method." +
      "<br><br>That is the correct answer given the data, and it is the single most important limitation of the lift screen: the Volve workbook does not record whether gas compression, electrical power, or rod service was available. Without those three facts, no method can be confirmed. The screen is honest about it rather than inventing a winner." +
      "<span class='src'>Source: README §3.5</span>"
  },

  /* ------------------------------------------------------ solution gas drive */
  {
    id: "sgd",
    keys: ["solution gas drive", "depletion drive", "internal gas drive", "what is solution gas drive",
           "how does solution gas drive work", "drive mechanism", "sgd", "gas drive"],
    title: "Solution gas drive",
    answer:
      "Oil at reservoir pressure holds dissolved gas, like carbonated drink under pressure. The pressure at which gas starts to come out of solution is the <b>bubble point</b>." +
      "<br><br><b>The precondition \u2014 and the mistake to avoid.</b> A solution gas drive exists <b>only where reservoir pressure has fallen below the bubble point</b>. While pressure is still above P<sub>b</sub> the reservoir is <b>undersaturated</b>: no free gas exists, and the only natural energy is the expansion of oil and connate water plus pore compaction. Because those compressibilities are very small, that stage recovers only a fraction of a percent to a few percent of the oil in place. <b>Pressure above the bubble point is therefore not a solution gas drive at all</b> \u2014 it is undersaturated expansion. The drive begins the moment pressure crosses P<sub>b</sub>." +
      "<br><br><b>Once pressure is below P<sub>b</sub>, the drive develops in three stages:</b>" +
      "<ul>" +
      "<li><b>1. Gas evolves but cannot yet flow.</b> Pressure has just dropped below P<sub>b</sub>, so gas starts coming out of solution. The liberated bubbles are still below the <b>critical gas saturation</b>, so they are trapped and immobile. Because the gas is not yet reaching the well, the produced gas-oil ratio <b>dips slightly</b> at first. Pressure falls quickly because the gas is not yet helping.</li>" +
      "<li><b>2. Gas becomes mobile \u2014 the main drive.</b> Once gas saturation passes the critical value, free gas flows and <b>expands dramatically</b> as pressure continues to fall. Gas is highly compressible, so a small pressure drop releases a large volume. This expanding gas is what pushes oil toward the wellbore, and it is <b>where most of the energy comes from</b>. The produced gas-oil ratio <b>rises sharply</b>.</li>" +
      "<li><b>3. Gas channels through and the drive dies.</b> The gas becomes the mobile phase and breaks through, so the produced gas-oil ratio <b>peaks and then declines</b> while oil production falls away. Reservoir pressure drops sharply with the gas, the remaining energy is spent, and recovery stops. Typical recovery for a solution gas drive is only <b>5\u201330 %</b> of the original oil in place.</li>" +
      "</ul>" +
      "<b>Why this matters for our project:</b> the classification must come from the pressure data, not from a label. A well whose reservoir pressure never falls below P<sub>b</sub> is undersaturated and is <b>not</b> a solution gas drive, whatever the dataset calls it." +
      "<span class='src'>Sources: SLB Defining Series \u2014 Reservoir Drive Mechanisms; IHS Petra \u2014 Drive Configurations; DrillingFormulas \u2014 Solution Gas Drive Mechanism</span>"
  },
  {
    id: "sgd_why",
    keys: ["why does solution gas drive matter", "recovery factor", "how efficient is solution gas drive",
           "sgd efficiency", "recovery percent", "is solution gas drive good",
           "how much oil is recovered", "sgd signature"],
    title: "Why solution gas drive matters",
    answer:
      "Solution gas drive is the <b>most common primary drive mechanism</b> in oil reservoirs, and it is typically <b>inefficient</b> — recovery factors are often only <span class='num'>5–30 %</span>, because the gas quickly becomes the mobile phase and channels through the oil." +
      "<br><br>It also produces a characteristic signature: <b>rising GOR</b> as pressure falls below P<sub>b</sub>, followed by falling oil rate." +
      "<span class='src'>Source: README §4.2</span>"
  },
  {
    id: "sgd_3d",
    keys: ["3d view", "3d reservoir", "3d model", "how does the 3d work", "what does the 3d show",
           "3d panel", "reservoir view", "gas cap", "why no gas cap", "3d schematic",
           "is the 3d a simulator", "3d block"],
    title: "How solution gas drive maps to the 3D view",
    answer:
      "The 3D reservoir panel is a <b>schematic driven by the selected well's own data</b> — <b>not a reservoir simulator</b>. It is a 2D canvas projection (not WebGL), and the layer sizes are scaled from water cut and the ratio of flowing bottom-hole pressure to bubble point, <b>not solved from flow equations</b>." +
      "<br><br>What it shows:" +
      "<ul>" +
      "<li><b>Gas cap (amber)</b> — grows as pressure falls below the bubble point, with bubbles rising through the oil. The base of the gas cap <i>is</i> the bubble-point plane.</li>" +
      "<li><b>Oil zone (green)</b> — with droplets migrating toward the wellbore.</li>" +
      "<li><b>Water zone (violet)</b> — grows with water cut, with influx arrows at the base.</li>" +
      "<li><b>Bubble-point plane</b> — a translucent surface with a marker where it crosses the wellbore.</li>" +
      "<li><b>Perforated interval</b> — a lighter casing segment with tick marks at the flowing bottom-hole pressure, plus animated inflow arrows when producing.</li>" +
      "<li><b>Live HUD</b> — free gas %, oil rate, water cut.</li>" +
      "</ul>" +
      "<b>The vertical axis is pressure, not depth.</b> High pressure at the bottom, low at the top, scaled to each well's own BHP and P<sub>b</sub>. This is the only way the plane stays inside the block when the two are far apart." +
      "<br><br><b>Two contrasting cases, both correct:</b>" +
      "<ul>" +
      "<li><b>A synthetic well that is genuinely below P<sub>b</sub>:</b> where reservoir pressure sits under the bubble point for most of the history, a gas cap forms and the label reads <b>\"solution gas drive\"</b>. This is the mechanism in action. Note that the dataset's own <code>reservoir_type</code> column is <b>not</b> used for this \u2014 the pressure data decides, and the two disagree for several synthetic wells.</li>" +
      "<li><b>Volve 15/9-F-12:</b> BHP <span class='num'>273 bar</span>, P<sub>b</sub> <span class='num'>58 bar</span>. BHP is <b>4.7× above</b> bubble point, so there is <b>no free gas</b> — 0.0 % gas cap — and the label reads <b>\"undersaturated · water drive\"</b>. That is the physics, not a missing feature.</li>" +
      "</ul>" +
      "<b>Say this plainly if asked:</b> <i>\"The 3D view is a schematic, not a simulator. It shows the direction the reservoir is moving, not absolute volumes. On Volve there is no gas cap because the pressure is still well above bubble point — the field is water-injection supported, not solution-gas driven.\"</i>" +
      "<span class='src'>Source: README §4.3</span>"
  },

  /* ------------------------------------------------- bubble / dew points */
  {
    id: "bubble_point",
    keys: ["bubble point", "what is the bubble point", "pb", "bubble point pressure",
           "what is bubble point", "define bubble point", "bubble point meaning"],
    title: "Bubble point — physically what it is",
    answer:
      "The <b>bubble point pressure</b> P<sub>b</sub> is the pressure at which the <b>first bubble of gas</b> comes out of solution as pressure is lowered, at a fixed temperature. Below P<sub>b</sub> the oil is <b>undersaturated</b> (single phase); above it, two phases coexist." +
      "<br><br>It is a property of the <b>oil and its dissolved gas at a given temperature</b> — not of the well or the rock. Two wells producing the same fluid have the same P<sub>b</sub>." +
      "<br><br><b>Why it matters:</b>" +
      "<ul>" +
      "<li>It marks the pressure below which free gas appears — the start of solution gas drive.</li>" +
      "<li>It sets the pressure at which GOR begins to rise.</li>" +
      "<li>For pump selection, it tells you whether you will have <b>free gas at the pump intake</b> — a major ESP constraint.</li>" +
      "<li>It is the reference for the <code>bhp_over_pb</code> and <code>p_over_pb</code> features in the ML model.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §5.1</span>"
  },
  {
    id: "dew_point",
    keys: ["dew point", "what is the dew point", "pd", "dew point pressure",
           "why no dew point", "why is there no dew point", "condensate", "condensate banking",
           "gas condensate", "define dew point"],
    title: "Dew point — and why it does not apply to Volve",
    answer:
      "The <b>dew point pressure</b> P<sub>d</sub> is the mirror image, for <b>gas-condensate</b> systems. As pressure is <i>lowered</i> through P<sub>d</sub>, liquid <b>condensate</b> drops out of the gas phase. Below the dew point you get a two-phase system where liquid is forming in the reservoir — and that liquid is often <b>immobile</b>, so it is lost. This is called <b>condensate banking</b> and it damages productivity." +
      "<br><br><b>Bubble point is for oil (gas comes out). Dew point is for gas (liquid comes out).</b> A black-oil reservoir has a bubble point. A gas-condensate reservoir has a dew point. Some volatile-oil systems have both." +
      "<br><br><b>Why Volve has no dew point.</b> Volve is a <b>black-oil field</b> — conventional crude with a dissolved-gas bubble point. There is no gas-condensate column, so there is no dew point to report. The dashboard states this explicitly: <code>dew_point: \"not present in Volve source\"</code>." +
      "<br><br><b>The dew-point series exists in the code</b> — the PT chart will draw a violet dashed dew-point line <b>if</b> an uploaded dataset contains a <code>dew_point_pressure</code> column. It is wired up and tested with a gas-condensate test file, but <b>no dataset in this project has that column</b>, so on Volve the line never appears. That is correct behaviour, not a bug." +
      "<br><br><b>Say this plainly if asked:</b> <i>\"Dew point does not apply to Volve because it is a black-oil reservoir. The chart supports dew point for gas-condensate data, but we have none, so the line is absent.\"</i>" +
      "<span class='src'>Source: README §5.2, §5.4</span>"
  },
  {
    id: "standing",
    keys: ["standing", "standing correlation", "how is bubble point estimated", "pvt",
           "where did the bubble point come from", "how do you get pb", "pvt estimate",
           "pvt est", "assumed fluid properties", "api 35", "gas sg"],
    title: "How the bubble point is estimated — Standing's correlation",
    answer:
      "When no laboratory PVT report exists, the bubble point can be <b>estimated</b> from production data using <b>Standing's correlation</b> (1947):" +
      "<br><br><code>P<sub>b</sub> = 18.2 [ (R<sub>s</sub> / γ<sub>g</sub>)<sup>0.83</sup> · 10<sup>(0.00091·T − 0.0125·API)</sup> − 1.4 ]</code>" +
      "<br><br>Where R<sub>s</sub> = solution gas-oil ratio (scf/bbl), γ<sub>g</sub> = gas specific gravity (air = 1), T = temperature (°F), API = oil gravity in degrees API, and P<sub>b</sub> is in <b>psia</b>. This is exactly what the dashboard implements in its <code>standingPb()</code> function." +
      "<br><br><b>The critical caveat.</b> Standing's correlation needs R<sub>s</sub>, γ<sub>g</sub>, T and API. The Volve workbook has <b>none of these as PVT properties</b> — it has producing GOR, which is <b>not the same as solution GOR</b> once free gas is being produced. So the dashboard's PVT estimate uses <b>assumed</b> values: <b>API 35, gas SG 0.8</b>. The button is labelled \"PVT est.\" and the tooltip says so." +
      "<br><br><b>These are assumptions, not measurements.</b> If you are asked where the bubble point comes from, the answer is: <i>\"Standing's correlation with assumed fluid properties, because Volve has no PVT report. It is an estimate for illustration, not a measured value.\"</i>" +
      "<span class='src'>Source: README §5.3</span>"
  },

  /* ------------------------------------------------------- missing variables */
  {
    id: "missing",
    keys: ["missing variables", "what is missing", "missing data", "gaps in the data",
           "what data is missing", "missing values", "data gaps", "what is not in the data",
           "limitations of the data", "what does the data lack"],
    title: "What is missing from the Volve data",
    answer:
      "<ul>" +
      "<li><b>Well ID</b> — ✅ present (6 wells). Full per-well analysis possible.</li>" +
      "<li><b>Dates</b> — ✅ present, daily. Time-series, decline curves, forecasting all possible.</li>" +
      "<li><b>Oil / gas / water rates</b> — ✅ present, 0 % missing.</li>" +
      "<li><b>BHP (downhole pressure)</b> — ⚠️ <b>27.1 % missing</b>. F-12's last survey is <b>2010-10</b> but it produced until <b>2016-09</b> — six years with no pressure reading.</li>" +
      "<li><b>Downhole temperature</b> — ⚠️ <b>27.1 % missing</b>. Cannot compute reliable PVT from measured temperature.</li>" +
      "<li><b>Wellhead pressure</b> — ⚠️ 3.1 % missing. Minor.</li>" +
      "<li><b>Choke</b> — ⚠️ 2.6 % missing. Minor.</li>" +
      "<li><b>On-stream hours</b> — ✅ present, 0 % missing. Lets us separate downtime from decline.</li>" +
      "<li><b>GOR</b> — ✅ derivable from gas/oil, but producing GOR ≠ solution GOR below P<sub>b</sub>.</li>" +
      "<li><b>Water cut</b> — ✅ derivable from water/oil, present and complete.</li>" +
      "<li><b>Bubble point</b> — ❌ <b>absent</b>. Must be estimated by Standing with assumed fluid properties.</li>" +
      "<li><b>Dew point</b> — ❌ <b>absent</b>. Not applicable (black oil).</li>" +
      "<li><b>Lift status</b> — ❌ <b>absent</b>. <b>The single biggest gap.</b></li>" +
      "<li><b>Reservoir pressure</b> — ❌ absent. Only flowing BHP available; cannot compute drawdown properly.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §6.1</span>"
  },
  {
    id: "lift_gap",
    keys: ["lift labels", "lift status", "lift label gap", "why no lift labels",
           "biggest gap", "biggest weakness", "central problem", "why can't you predict lift",
           "why is lift status missing", "no lift data"],
    title: "The lift-label gap — the project's central problem",
    answer:
      "<b>The Volve workbook does not record whether each well was flowing naturally or on artificial lift at any given time.</b> There is no <code>lift_active</code> column, no lift type, no transition date." +
      "<br><br><b>What this costs, concretely:</b>" +
      "<ul>" +
      "<li><b>1. The classifier cannot be trained on Volve.</b> It is trained on synthetic data instead. So its metrics describe synthetic wells, not the North Sea.</li>" +
      "<li><b>2. \"When does natural flow become inadequate?\" cannot be answered from labels.</b> It can only be <i>inferred</i> from a decline curve crossing a threshold — a trend extrapolation, not a prediction of a real event.</li>" +
      "<li><b>3. The lift screen cannot be validated.</b> We can say \"gas lift is conditional\", but we cannot check whether gas lift was actually installed, or whether it worked.</li>" +
      "<li><b>4. The 3D view cannot show a real transition.</b> It shows the reservoir state, not the moment a pump went in.</li>" +
      "</ul>" +
      "<b>This is why the dashboard's decline predictions are labelled as extrapolations.</b> The trigger dates come from the repo's own stored Arps fit, not from observed events." +
      "<span class='src'>Source: README §6.2</span>"
  },
  {
    id: "water_injection",
    keys: ["water injection", "waterflood", "pressure support", "injection support",
           "is volve water injection", "why is decline not pure depletion", "voidage"],
    title: "The water-injection complication",
    answer:
      "Volve was produced with <b>field-level water injection for pressure support</b>. This means:" +
      "<ul>" +
      "<li>Pressure decline is <b>not</b> purely depletion — injection is propping it up.</li>" +
      "<li>The decline in oil rate mixes <b>depletion</b> with <b>rising water cut</b> and <b>operational decisions</b>.</li>" +
      "<li>Volve is therefore <b>not a clean solution-gas-drive dataset</b>, even though solution gas drive is the project's stated focus.</li>" +
      "</ul>" +
      "<b>Say this plainly if asked:</b> <i>\"Volve is water-injection supported, so its decline is not pure depletion. That is one reason we cannot treat it as a solution-gas-drive validation set.\"</i>" +
      "<span class='src'>Source: README §6.3</span>"
  },
  {
    id: "synthetic",
    keys: ["synthetic", "synthetic data", "synthetic dataset", "36 wells", "labelled data",
           "what is the synthetic dataset", "is synthetic real", "fake data", "simulated data"],
    title: "The synthetic dataset — what it has and what that is worth",
    answer:
      "<ul>" +
      "<li>Wells: <span class='num'>36</span></li>" +
      "<li>Rows: <span class='num'>2,592</span> (72 months each)</li>" +
      "<li>Missing values: <b>0 % in every column</b></li>" +
      "<li>Reservoir pressure ✅ · BHP ✅ · Bubble point ✅ · Initial reservoir pressure ✅ · Choke ✅</li>" +
      "<li><b>Lift labels ✅ present</b> (<code>lift_active</code>)</li>" +
      "<li>Dew point ❌ absent</li>" +
      "</ul>" +
      "<b>The synthetic set is the only place lift labels exist.</b> That is why the classifier is trained there. But it is <b>generated from simplified formulas, not a reservoir simulator</b>, and it is <b>not field evidence</b>. Its metrics must never be presented as field accuracy." +
      "<span class='src'>Source: README §6.4</span>"
  },
  {
    id: "fix_gaps",
    keys: ["how to fix", "what would fix it", "how to get the data", "next steps for data",
           "what data would help", "how to improve", "what would you do next", "future work",
           "how to make it better"],
    title: "What each gap would take to fix",
    answer:
      "<ul>" +
      "<li><b>No lift status</b> → dated well-event records: workover reports, lift installation dates, ESP run-life logs</li>" +
      "<li><b>No PVT</b> → a laboratory PVT report, or at minimum measured R<sub>s</sub>, γ<sub>g</sub>, API and temperature</li>" +
      "<li><b>Sparse BHP</b> → more frequent pressure surveys, or a permanent downhole gauge</li>" +
      "<li><b>No reservoir pressure</b> → static pressure surveys (shut-in), or a material-balance study</li>" +
      "<li><b>No dew point</b> → gas-condensate PVT — only relevant if a condensate well is added</li>" +
      "<li><b>Water-injection masking decline</b> → injection and voidage data, so pressure support can be separated from depletion</li>" +
      "</ul>" +
      "<b>The single highest-value addition is dated lift-status records per well.</b> That one dataset would let us train a real transition classifier, validate the lift screen, and turn the 3D view from a snapshot into a prediction." +
      "<span class='src'>Source: README §6.5, §8</span>"
  },

  /* ------------------------------------------------------------- the charts */
  {
    id: "kpi",
    keys: ["kpi", "kpi cards", "the cards", "top cards", "summary cards", "what are the cards",
           "six cards", "kpi strip", "the numbers at the top"],
    title: "The KPI strip (six cards)",
    answer:
      "<ul>" +
      "<li><b>Wells</b> — 6, with \"9,143 daily rows\" underneath. Scope of the dataset.</li>" +
      "<li><b>Lift triggers</b> — how many wells cross 100 bbl/d on the Arps fit, out of 6. <b>4 of 6</b> on Volve.</li>" +
      "<li><b>Earliest window</b> — the earliest trigger date and which well. <b>2016-05</b>, well 15/9-F-1 C.</li>" +
      "<li><b>Field oil now</b> — oil rate in the last <i>producing</i> month. Not the last calendar month — the final month is often a shut-in.</li>" +
      "<li><b>Water cut</b> — water cut at that same month. <b>84.5 %</b>.</li>" +
      "<li><b>On-stream</b> — fraction of days the field was producing, plus zero-rate day count. <b>84.1 %</b>, 1,144 zero days.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §7.1</span>"
  },
  {
    id: "chart_lift",
    keys: ["lift window", "clift", "main chart", "decline chart", "the big chart",
           "first chart", "oil rate chart", "what does the main chart show"],
    title: "Lift window (cLift) — the main decline chart",
    answer:
      "<b>What it shows.</b> One well's oil rate over time, with the Arps decline curve fitted through it, the forward forecast, the 100 bbl/d economic limit, and a marker where the forecast crosses that limit." +
      "<br><br><b>Axes.</b> X = date (monthly). Y = oil rate, bbl/d." +
      "<br><br><b>Datasets:</b> oil rate (observed monthly) · Arps fit (over history) · forecast (extended forward) · economic limit (horizontal line at 100 bbl/d) · trigger (where forecast crosses the limit)." +
      "<br><br><b>How to read it.</b> Where the observed line sits above the dashed limit, the well is economic. Where the forecast crosses the limit, that is the predicted month natural flow becomes inadequate." +
      "<br><br><b>Conclusion to draw.</b> <i>\"Four of six Volve wells cross the 100 bbl/d limit within the forecast horizon. The earliest is 15/9-F-1 C in May 2016 — already in the past. 15/9-F-12 crosses in July 2018.\"</i>" +
      "<br><br><b>Caveat.</b> The fit is a smooth curve through a history full of shut-ins. It does not model restarts, interventions, or water injection." +
      "<span class='src'>Source: README §7.2</span>"
  },
  {
    id: "chart_screen",
    keys: ["lift screen cards", "screen cards", "rule based cards", "the lift cards",
           "status badges", "what do the badges mean"],
    title: "Lift screen (rule-based cards)",
    answer:
      "<b>What it shows.</b> Six lift methods, each with a status badge (<code>conditional</code>, <code>screened_out</code>, <code>eligible</code>, <code>unknown</code>), supporting evidence, cautions, and <b>missing inputs</b>." +
      "<br><br><b>How to read it.</b> The status colour tells you whether the method is plausible. The \"missing\" line tells you what fact would settle it." +
      "<br><br><b>Conclusion to draw.</b> <i>\"All five oil-well methods are conditional because gas supply, power and rod access are unknown. Plunger lift is screened out because it is a gas-well method.\"</i>" +
      "<span class='src'>Source: README §7.3</span>"
  },
  {
    id: "chart_pt",
    keys: ["pt chart", "cpt", "pressure and temperature", "pressure chart", "temperature chart",
           "what does the pt chart show", "pressure over time"],
    title: "PT — pressure and temperature (cPT)",
    answer:
      "<b>What it shows.</b> Pressure against time for the selected well." +
      "<ul>" +
      "<li><b>On Volve:</b> measured flowing BHP, wellhead pressure, and a bubble-point guide line (from Standing, with assumed fluid properties).</li>" +
      "<li><b>On synthetic:</b> reservoir pressure, flowing BHP, bubble point, and dew point if present.</li>" +
      "</ul>" +
      "<b>Axes.</b> X = date. Y = pressure (<b>bar on Volve, psi on synthetic</b> — the axis is unit-aware)." +
      "<br><br><b>How to read it.</b> Watch the gap between reservoir pressure and flowing BHP — that gap is the drawdown, the energy actually being used to produce. Watch where BHP falls relative to the bubble-point line: crossing it means free gas starts appearing." +
      "<br><br><b>Conclusion to draw.</b> <i>\"On 15/9-F-12, BHP stays well above the bubble point throughout — the well is undersaturated, so there is no free gas and no solution-gas-drive energy.\"</i>" +
      "<br><br><b>Caveat.</b> BHP is 27.1 % missing. The line has gaps, and the last survey for F-12 is 2010." +
      "<span class='src'>Source: README §7.4</span>"
  },
  {
    id: "chart_ps",
    keys: ["pressure state", "cps", "pressure state chart", "second pressure chart",
           "what does the pressure state show"],
    title: "Pressure state (cPS)",
    answer:
      "<b>What it shows.</b> A focused view of the pressure state relative to bubble point." +
      "<ul>" +
      "<li><b>On Volve:</b> pressure state — where BHP sits against P<sub>b</sub>.</li>" +
      "<li><b>On synthetic:</b> water cut and GOR on dual axes.</li>" +
      "</ul>" +
      "<b>Axes.</b> X = date. Y = pressure (Volve) or water cut % / GOR scf/bbl (synthetic, dual axis)." +
      "<br><br><b>How to read it.</b> If BHP is above P<sub>b</sub>, the well is undersaturated — single-phase oil, no free gas. Below P<sub>b</sub>, gas is breaking out." +
      "<br><br><b>Conclusion to draw.</b> <i>\"Volve wells are undersaturated. The synthetic solution-gas-drive wells are not — that is the contrast the 3D view visualises.\"</i>" +
      "<span class='src'>Source: README §7.5</span>"
  },
  {
    id: "chart_roc",
    keys: ["roc", "roc curve", "croc", "model quality chart", "auc curve",
           "what does the roc show", "receiver operating"],
    title: "Model quality — ROC curve (cRoc)",
    answer:
      "<b>What it shows.</b> The <b>receiver operating characteristic</b> curve for the lift classifier, plus the chance diagonal." +
      "<br><br><b>Axes.</b> X = false positive rate (0→1). Y = true positive rate (0→1)." +
      "<br><br><b>How to read it.</b> The further the curve bows toward the top-left corner, the better the model ranks risky wells above safe ones. The dashed diagonal is a coin flip." +
      "<br><br><b>Conclusion to draw.</b> <i>\"AUC 0.793 — the ranking is genuinely better than chance. But the operating threshold is badly set: precision 18.2 %, recall 24.0 %. The model finds only 6 of 25 real lift events.\"</i>" +
      "<br><br><b>Caveat.</b> This is <b>synthetic</b> data. It says nothing about North Sea wells." +
      "<span class='src'>Source: README §7.6</span>"
  },
  {
    id: "chart_imp",
    keys: ["importance chart", "imp", "bar chart", "feature importance chart",
           "what does the bar chart show", "the bars"],
    title: "Feature importance (imp) — bar chart",
    answer:
      "<b>What it shows.</b> ΔAUC for each of the twelve features — how much ranking performance is lost when that feature is shuffled." +
      "<br><br><b>Axes.</b> Horizontal bars, centred on zero. Positive = useful. Negative = noise." +
      "<br><br><b>How to read it.</b> The longest bar to the right is the most important feature." +
      "<br><br><b>Conclusion to draw.</b> <i>\"Water cut dominates at +0.188 — three times the next feature. Six of twelve features are negative, meaning they add noise. A leaner model would likely do better.\"</i>" +
      "<span class='src'>Source: README §7.7</span>"
  },
  {
    id: "chart_dq",
    keys: ["data quality", "dq", "data quality table", "quality panel", "missingness table",
           "what does the data quality show", "duplicates"],
    title: "Data quality (dq) — table",
    answer:
      "<b>What it shows.</b> Per-column missingness for the active dataset, plus duplicate count, zero-rate count, and the status of lift labels, bubble point and dew point." +
      "<br><br><b>How to read it.</b> Any column with a non-zero percentage has gaps you must account for." +
      "<br><br><b>Conclusion to draw.</b> <i>\"Volve: 0 duplicates, 1,144 zero-rate days, BHP and temperature 27.1 % missing, no lift status, no bubble point, no dew point. The data is clean where it exists and absent where it matters.\"</i>" +
      "<span class='src'>Source: README §7.8</span>"
  },
  {
    id: "chart_wc",
    keys: ["water cut chart", "cwc", "gor chart", "dual axis", "water cut and gor",
           "what does the water cut chart show", "water cut over time"],
    title: "Water cut & GOR (cWC) — dual axis",
    answer:
      "<b>What it shows.</b> Field water cut (left axis, %) and field GOR (right axis, scf/bbl) over the whole field's life." +
      "<br><br><b>Axes.</b> X = date. Left Y = water cut %. Right Y = GOR scf/bbl." +
      "<br><br><b>How to read it.</b> Water cut climbing steeply is the classic water-breakthrough signature. GOR staying flat means the reservoir is not depleting below bubble point." +
      "<br><br><b>Conclusion to draw.</b> <i>\"Water cut went from 0.83 % to 84.46 % while GOR stayed near 147 scf/bbl. That is water encroachment, not gas breakout — consistent with water-injection pressure support.\"</i>" +
      "<span class='src'>Source: README §7.9</span>"
  },
  {
    id: "chart_rank",
    keys: ["well ranking", "ranktbl", "ranking table", "well table", "the table",
           "what does the ranking show", "well list table"],
    title: "Well ranking (rankTbl) — table",
    answer:
      "<b>What it shows.</b> All wells ranked, with oil, liquid rate, water cut, GOR and trigger date." +
      "<br><br><b>Columns (Volve):</b> Well · Oil (bbl) · Liq b/d · WC · GOR · Trigger" +
      "<br><b>Columns (synthetic):</b> Well · Type · Liq b/d · WC · Pred · Actual" +
      "<br><br><b>How to read it.</b> Sort by oil to see contribution. Sort by trigger to see urgency." +
      "<br><br><b>Conclusion to draw.</b> <i>\"15/9-F-12 and 15/9-F-14 together produce 84.9 % of the field's oil. 15/9-F-1 C already passed its trigger in May 2016.\"</i>" +
      "<span class='src'>Source: README §7.10</span>"
  },
  {
    id: "chart_pred",
    keys: ["decline prediction", "cpred", "prediction panel", "trigger dates", "when does it cross",
           "when will it decline", "prediction chart", "red diamond", "trigger date",
           "when does natural flow fail", "when will the well stop"],
    title: "Decline prediction panel (cPred)",
    answer:
      "<b>What it shows.</b> A dedicated panel for one well: oil history, Arps fit, forward forecast, the 100 bbl/d limit, and a <b>red diamond</b> marking the month natural flow becomes inadequate. A <b>log-scale toggle</b> is on by default so the tail and the limit are readable against a 5,902 bbl/d peak." +
      "<br><br><b>Axes.</b> X = date. Y = oil rate, bbl/d (log or linear)." +
      "<br><br><b>How to read it.</b> The red diamond is the answer to \"when?\". The table below ranks all six wells by trigger date." +
      "<br><br><b>The trigger dates (from the repo's stored Arps fit):</b>" +
      "<ul>" +
      "<li><b>15/9-F-1 C</b> — <span class='num'>2016-05-01</span> at 86.26 bbl/d</li>" +
      "<li><b>15/9-F-15 D</b> — <span class='num'>2016-11-01</span> at 99.83 bbl/d</li>" +
      "<li><b>15/9-F-14</b> — <span class='num'>2017-06-01</span> at 99.09 bbl/d</li>" +
      "<li><b>15/9-F-12</b> — <span class='num'>2018-07-01</span> at 97.87 bbl/d</li>" +
      "<li><b>15/9-F-11</b> — no trigger</li>" +
      "<li><b>15/9-F-5</b> — no trigger</li>" +
      "</ul>" +
      "<b>Conclusion to draw.</b> <i>\"Two wells have already crossed the limit, two will within the next two years, and two have no Arps fit — F-5 has only 144 days of history, too short to fit a decline curve.\"</i>" +
      "<br><br><b>Caveat.</b> These are <b>trend extrapolations, not observed events</b>. The repo's stored value is used as the source of truth; a re-derived value disagreed for F-1 C (2015-12 vs 2016-05) and the repo's number was kept." +
      "<span class='src'>Source: README §7.11</span>"
  },
  {
    id: "chart_rep",
    keys: ["report", "pdf", "pdf report", "download report", "trep", "analysis report",
           "how do i get the report", "export"],
    title: "Analysis report panel (tRep)",
    answer:
      "<b>What it shows.</b> A preview of a five-section report, and a button that builds a <b>real multi-page A4 PDF in the browser</b> using jsPDF (MIT licence, vendored locally — no CDN, no API key, no cost). <b>Nothing is uploaded.</b>" +
      "<br><br><b>Sections:</b> Scope · Objective · Decline · Field oil · Water cut · Lift screen · Data quality · Limitations." +
      "<br><br><b>How to read it.</b> It is a snapshot of the current filter state — change the well or date range and the report changes." +
      "<span class='src'>Source: README §7.12</span>"
  },
  {
    id: "chart_3d",
    keys: ["3d panel", "c3d", "3d chart", "the 3d", "3d reservoir panel",
           "what does the 3d panel show", "how do i use the 3d"],
    title: "3D reservoir panel (c3d)",
    answer:
      "<b>What it shows.</b> An animated 3D block driven by the selected well's data. Drag to rotate, wheel to zoom, scrub the timeline or press Play." +
      "<br><br><b>Elements:</b> gas cap (amber, with rising bubbles) · oil zone (green, droplets migrating to the wellbore) · water zone (violet, influx arrows) · bubble-point plane (translucent, with a marker where it crosses the wellbore) · perforated interval (tick marks at flowing BHP) · live HUD (free gas %, oil rate, water cut)." +
      "<br><br><b>How to read it.</b> The vertical axis is <b>pressure, not depth</b>. The plane is the bubble point. If the perforations sit <b>above</b> the plane in pressure terms, there is no free gas. If they sit <b>below</b>, gas is breaking out and the gas cap grows." +
      "<br><br><b>Conclusion to draw.</b> <i>\"A solution gas drive needs reservoir pressure below the bubble point. On the synthetic wells where pressure sits under P<sub>b</sub> for most of the history, a gas cap forms \u2014 that is solution gas drive. On Volve, flowing BHP is about 4.7\u00d7 the estimated bubble point, so there is no free gas at the wellbore \u2014 but Volve records no reservoir pressure, so its drive mechanism cannot be confirmed from this data at all.\"</i>" +
      "<br><br><b>Caveat.</b> Schematic, not a simulator. 2D canvas projection, not WebGL. Layer sizes scaled from water cut and BHP/P<sub>b</sub>, not solved from flow equations." +
      "<span class='src'>Source: README §7.13</span>"
  },
  {
    id: "chart_cred",
    keys: ["credits", "credits panel", "tcred", "who made this", "copyright",
           "the team", "group members", "index numbers", "umat"],
    title: "Credits panel (tCred)",
    answer:
      "The credits panel shows the <b>UMaT crest</b>, the copyright notice, the five group members with their index numbers, and the GitHub link." +
      "<br><br><b>Group members:</b>" +
      "<ul>" +
      "<li>Precious Agyei — SPE.41.009.025.23</li>" +
      "<li>Francis Atiimbik Adiakaasi — SPE.41.009.018.23</li>" +
      "<li>Randy Akwesi Nti — SPE.41.009.101.23</li>" +
      "<li>Ursula Esi Baffoe — SPE.41.009.060.23</li>" +
      "<li>Richard Abekah — SPE.41.009.007.23</li>" +
      "</ul>" +
      "Petroleum Engineering students, University of Mines and Technology (UMaT), Tarkwa, Ghana." +
      "<br><br><b>Source repository:</b> <a href='https://github.com/Wizzy-pixel-ui/GROUP-project-ML.git' target='_blank' rel='noopener noreferrer'>github.com/Wizzy-pixel-ui/GROUP-project-ML</a>" +
      "<span class='src'>Source: README §7.14, §10</span>"
  },

  /* ------------------------------------------------------------ misc / meta */
  {
    id: "not_do",
    keys: ["what does it not do", "limitations", "what are the limitations", "caveats",
           "what can't it do", "weaknesses", "what is it not", "boundaries"],
    title: "What this project does not do",
    answer:
      "<ul>" +
      "<li>It does <b>not</b> predict a real lift-transition event — no dataset has those labels.</li>" +
      "<li>It does <b>not</b> do nodal analysis or produce a definitive lift recommendation — it is a rule-based screen.</li>" +
      "<li>It does <b>not</b> simulate the reservoir — the 3D view is a schematic.</li>" +
      "<li>It does <b>not</b> have a measured bubble point — it is estimated with assumed fluid properties.</li>" +
      "<li>It does <b>not</b> beat a naive baseline with any of its regression models.</li>" +
      "<li>It does <b>not</b> validate the classifier on field data — only on synthetic wells.</li>" +
      "<li>It does <b>not</b> separate depletion from water-injection pressure support.</li>" +
      "<li>It does <b>not</b> report dew point — Volve is black oil.</li>" +
      "</ul>" +
      "<span class='src'>Source: README §9</span>"
  },
  {
    id: "data_source",
    keys: ["where is the data from", "data source", "volve", "equinor", "who owns the data",
           "licence", "license", "is the data public", "open data"],
    title: "Where the data comes from",
    answer:
      "The production data is the <b>Volve field dataset</b>, published by <b>Equinor</b> under its own open-data licence. It is <b>not our property</b> — the dashboard, the models and the analysis are the group's original work, but the dataset belongs to Equinor." +
      "<br><br>Third-party libraries (Chart.js, jsPDF) remain under their respective licences." +
      "<span class='src'>Source: README §10</span>"
  },
  {
    id: "offline",
    keys: ["offline", "no internet", "does it need internet", "api key", "does it use an api",
           "is it connected to ai", "chatgpt", "how does this chat work", "is this an llm",
           "how do you answer", "are you an ai", "who is ursula", "what is ursula",
           "what is repository ai", "who are you", "what is your name", "ursula"],
    title: "Who Ursula is, and how she answers",
    answer:
      "I'm <b>Ursula</b>, the assistant built into this dashboard. I am <b>not</b> a language model and I am <b>not</b> connected to the internet by default. My default brain is <b>Repository AI</b> — a built-in knowledge base shipped inside the page, a set of answers written from the real dashboard data and the project README, matched against your question by keyword." +
      "<br><br>That means:" +
      "<ul>" +
      "<li>I work with <b>no internet connection and no API key</b>.</li>" +
      "<li>Every number I give comes from the dashboard's own data files or the README — <b>nothing is invented</b>.</li>" +
      "<li>I only know the topics in Repository AI. If you ask something outside them, I will <b>say so plainly rather than guess</b>.</li>" +
      "<li>You can add a free API key in <b>Settings</b> (the gear icon) to unlock freely-phrased answers, and I can also search Wikipedia for general petroleum-engineering topics.</li>" +
      "</ul>" +
      "<span class='src'>Source: this page</span>"
  },
  {
    id: "cheat",
    keys: ["cheat sheet", "likely questions", "what will i be asked", "exam questions",
           "presentation questions", "how do i answer", "questions and answers"],
    title: "Presentation cheat sheet",
    answer:
      "<b>\"What does the dashboard actually predict?\"</b> It forecasts oil rate and estimates the month a well's decline curve crosses 100 bbl/d. It also screens lift methods. It does <b>not</b> predict a real lift-transition event, because no dataset has those labels." +
      "<br><br><b>\"How accurate is your model?\"</b> For regression, R² is <b>negative</b> — the best model (HGB, MAE 207.11) is worse than predicting the mean. For the classifier, AUC is <b>0.793</b> but recall is only <b>24 %</b> — it misses 19 of 25 events. We report both honestly." +
      "<br><br><b>\"Why is your accuracy 92.9 % but you say it's bad?\"</b> Because only 3.9 % of cases are positive. Always predicting \"no lift\" would score 96.1 %. Our 92.9 % is <i>worse</i> than doing nothing." +
      "<br><br><b>\"Why not use a neural network?\"</b> With 6 wells and 9,143 rows, a deep model would overfit. The bottleneck is data, not architecture." +
      "<br><br><b>\"Why is Arps still in there if ML is better?\"</b> Arps is not better — it has the third-lowest MAE. It is in there because it is <b>interpretable</b>: an engineer can read q<sub>i</sub> and D<sub>i</sub> and sanity-check them. ML gives a number with no physical meaning." +
      "<br><br><b>\"What is the bubble point and where did you get it?\"</b> The pressure at which gas first comes out of solution. Volve has no PVT report, so we estimate it with <b>Standing's correlation</b> using <b>assumed</b> API 35 and gas SG 0.8. It is an estimate, not a measurement." +
      "<br><br><b>\"Why is there no dew point?\"</b> Volve is a black-oil reservoir — it has a bubble point, not a dew point." +
      "<br><br><b>\"Why does the 3D show no gas cap on Volve?\"</b> Because BHP (273 bar) is 4.7× above the bubble point (58 bar). The oil is undersaturated, so no free gas exists. That is correct physics." +
      "<br><br><b>\"Why are all lift methods 'conditional'?\"</b> Because the Volve workbook does not record whether injection gas, electrical power, or rod service was available. Without those three facts, no method can be confirmed." +
      "<br><br><b>\"What is the biggest weakness?\"</b> No dated lift-transition labels. Everything about \"when does natural flow fail\" is a decline-curve extrapolation, not an observed event." +
      "<br><br><b>\"What would you do next?\"</b> Get dated lift-status records per well. That single dataset would let us train a real transition classifier, validate the lift screen, and turn the 3D view from a snapshot into a prediction." +
      "<span class='src'>Source: README §8</span>"
  }
  ];

  /* ---------------------------------------------------------------- aliases */
  /* Extra phrasings mapped straight to an entry id. The `keys` arrays cover
     the vocabulary; this table covers the WAY people actually ask — short
     forms, chart canvas ids, and the "what is the X" shape. Keeping it
     separate means the keys stay readable and this stays easy to extend. */
  var ALIASES = {
    /* overview */
    "what does the dashboard do": "overview",
    "what does this dashboard do": "overview",
    "what is this dashboard": "overview",
    "what is this thing": "overview",
    "what does it do": "overview",
    "what does this do": "overview",
    "what is the dashboard for": "overview",
    "what is the point of this": "overview",
    "what am i looking at": "overview",
    "explain this dashboard": "overview",
    "what does this dashboard actually predict": "overview",
    "what does it predict": "overview",
    "what does the dashboard predict": "overview",
    "what is lift window": "overview",
    "what is the lift window": "overview",
    "what is the dashboard": "overview",
    "what is this": "overview",
    "what is the project": "overview",
    "what is the group project": "overview",
    "what is the group project ml": "overview",
    "what is the purpose": "overview",
    "what is the aim": "overview",
    "what is the objective": "overview",
    "what is the goal": "overview",
    "what is the scope": "overview",
    "what is the summary": "overview",
    "what is the introduction": "overview",
    "what is the intro": "overview",
    "what is the overview": "overview",
    "what is the about": "overview",
    "what is the title": "overview",
    "what is the subtitle": "overview",
    "what is the top bar": "overview",
    "what is the header": "overview",
    "what is the brand": "overview",
    "what is the lw logo": "overview",
    "what is the logo": "overview",
    "what is the brand crest": "overview",
    "what is the crest": "overview",
    "what is the umat crest": "chart_cred",
    "what is the university of mines and technology": "chart_cred",
    "what is umat": "chart_cred",
    "what is tarkwa": "chart_cred",
    "what is ghana": "chart_cred",
    "what is petroleum engineering": "chart_cred",
    "what is the group name": "chart_cred",
    "what is the index number": "chart_cred",
    "what is the spe 41": "chart_cred",
    "what is the all rights reserved": "chart_cred",
    "what is the copyright year": "chart_cred",
    "what is the copyright": "chart_cred",
    "what is the credits": "chart_cred",
    "what is the credits panel": "chart_cred",
    "what is the credits section": "chart_cred",
    "what is the tcred panel": "chart_cred",
    "what is the tcred": "chart_cred",
    "who made this dashboard": "chart_cred",
    "who made this": "chart_cred",
    "who built this": "chart_cred",
    "who are the group members": "chart_cred",
    "who are the members": "chart_cred",
    "what is the team": "chart_cred",
    "what is the group": "chart_cred",
    "what is the precious agyei": "chart_cred",
    "what is the randy akwesi nti": "chart_cred",
    "what is the francis atiimbik adiakaasi": "chart_cred",
    "what is the ursula esi baffoe": "chart_cred",
    "what is the richard abekah": "chart_cred",
    "what is the github link": "chart_cred",
    "what is the source repository": "chart_cred",
    "what is the repository": "chart_cred",
    "what is the github": "chart_cred",

    /* numbers / wells */
    "what is the date range": "numbers",
    "what is the period": "numbers",
    "what is the time span": "numbers",
    "how many rows": "numbers",
    "how many rows are there": "numbers",
    "how many days": "numbers",
    "how much oil": "numbers",
    "how much oil in total": "numbers",
    "what is the total oil": "numbers",
    "what is the cumulative oil": "numbers",
    "what is the peak rate": "numbers",
    "what is the peak": "numbers",
    "what is the water cut now": "numbers",
    "what is the field gor": "numbers",
    "what is the on stream fraction": "numbers",
    "what are the zero rate days": "numbers",
    "what is the dataset size": "numbers",
    "how big is the data": "numbers",
    "what are the headline numbers": "numbers",
    "what are the key numbers": "numbers",
    "what are the numbers": "numbers",
    "how many wells": "wells",
    "how many wells are there": "wells",
    "what are the wells": "wells",
    "what are the six wells": "wells",
    "which wells": "wells",
    "what are the well names": "wells",
    "what is the well list": "wells",
    "what is the well id status": "wells",
    "what is the well contribution": "wells",
    "what is the well selector": "wells",
    "what is the current well": "wells",
    "what is the well ranking": "chart_rank",
    "what is the well ranking table": "chart_rank",
    "what is the ranking table": "chart_rank",
    "what is the ranktbl": "chart_rank",
    "what is the sort by oil": "chart_rank",
    "what is the sort by trigger": "chart_rank",
    "what is the urgency": "chart_rank",
    "what is the well table": "chart_rank",

    /* ML */
    "what are the models": "models",
    "what are the three models": "models",
    "tell me about the models": "models",
    "what is the model": "models",
    "what is the ml model": "models",
    "what is the machine learning model": "models",
    "what is the regression model": "models",
    "what is the classifier": "classifier_results",
    "what is the lift classifier": "classifier_results",
    "what is the arps baseline": "arps",
    "what is the baseline": "arps",
    "what is the model architecture": "models",
    "what is the algorithm": "models",
    "what is the algorithm used": "models",
    "what is histgradientboosting": "models",
    "what is scikit learn": "models",
    "what is sklearn": "models",
    "what is chronos": "regression_results",
    "what is the chronos model": "regression_results",
    "how were the models trained": "training",
    "how was the model trained": "training",
    "how is the model trained": "training",
    "how do you train the model": "training",
    "what is the training data": "training",
    "what is the train test split": "training",
    "what is the holdout": "training",
    "what is the context window": "training",
    "what is the grouped split": "training",
    "what is the grouped well split": "training",
    "how many examples": "training",
    "what is the test set": "training",
    "what is the validation": "training",
    "what is cross validation": "training",
    "what are the metrics": "metrics_meaning",
    "what do the metrics mean": "metrics_meaning",
    "explain the metrics": "metrics_meaning",
    "what is r2": "metrics_meaning",
    "what does r2 mean": "metrics_meaning",
    "what does r squared mean": "metrics_meaning",
    "what is r squared": "metrics_meaning",
    "what is rmse": "metrics_meaning",
    "what is mae": "metrics_meaning",
    "what is auc": "metrics_meaning",
    "what does auc mean": "metrics_meaning",
    "what is precision": "metrics_meaning",
    "what is recall": "metrics_meaning",
    "what is f1": "metrics_meaning",
    "what is the f1 score": "metrics_meaning",
    "what is the confusion matrix": "classifier_results",
    "explain the confusion matrix": "classifier_results",
    "what is a true positive": "classifier_results",
    "what is a false positive": "classifier_results",
    "how accurate is the model": "regression_results",
    "how accurate is it": "regression_results",
    "how good is the model": "regression_results",
    "is the model any good": "regression_results",
    "is the model good": "regression_results",
    "how well does it predict": "regression_results",
    "what is the model quality": "regression_results",
    "what is the model performance": "regression_results",
    "what are the regression results": "regression_results",
    "why is r2 negative": "regression_results",
    "why is the r2 negative": "regression_results",
    "why is the accuracy bad": "classifier_results",
    "why is the accuracy 92.9% bad": "classifier_results",
    "why is 92.9% bad": "classifier_results",
    "what is the accuracy trap": "classifier_results",
    "what is the classifier accuracy": "classifier_results",
    "what are the classifier results": "classifier_results",
    "what is the auc value": "classifier_results",
    "what is the precision recall": "classifier_results",
    "what is persistence": "persistence",
    "what is the persistence baseline": "persistence",
    "what is the naive baseline": "persistence",
    "does ml beat persistence": "persistence",
    "what is the one step": "persistence",
    "what is feature importance": "importance",
    "what is the feature importance": "importance",
    "which feature is most important": "importance",
    "what is the most important feature": "importance",
    "what drives the prediction": "importance",
    "what is delta auc": "importance",
    "what is the dominant feature": "importance",
    "what is the top feature": "importance",
    "what is water cut importance": "importance",
    "why not use a neural network": "why_not_nn",
    "why not a neural network": "why_not_nn",
    "why not deep learning": "why_not_nn",
    "why not lstm": "why_not_nn",
    "why gradient boosting": "why_not_nn",
    "what is overfitting": "why_not_nn",
    "what is the bottleneck": "why_not_nn",

    /* reservoir */
    "what is natural flow": "natural_flow",
    "what is flowing naturally": "natural_flow",
    "how does a well flow": "natural_flow",
    "what is ipr": "natural_flow",
    "what is vlp": "natural_flow",
    "what is nodal analysis": "natural_flow",
    "what is the operating point": "natural_flow",
    "what is drawdown": "natural_flow",
    "why do reservoirs stop flowing": "why_stops",
    "why does natural flow stop": "why_stops",
    "why does a well stop flowing": "why_stops",
    "what causes decline": "why_stops",
    "why does production decline": "why_stops",
    "what is arps": "arps",
    "what is the arps": "arps",
    "what is a decline curve": "arps",
    "what is the decline curve": "arps",
    "what is exponential decline": "arps",
    "what is hyperbolic decline": "arps",
    "what is harmonic decline": "arps",
    "what is the b factor": "arps",
    "what is the decline exponent": "arps",
    "what is qi": "arps",
    "what is di": "arps",
    "what is the nominal decline rate": "arps",
    "what is the exponential form": "arps",
    "what is the hyperbolic form": "arps",
    "what is the harmonic form": "arps",
    "what is aicc": "arps",
    "what are the arps parameters": "arps_params",
    "what are the arps parameters for each well": "arps_params",
    "what is the arps fit per well": "arps_params",
    "which wells have arps": "arps_params",
    "what is the arps table": "arps_params",
    "what is the qi warning": "arps_params",
    "why does f-5 have no arps fit": "arps_params",
    "why does f5 have no arps fit": "arps_params",
    "why are there two arps fits": "two_arps",
    "which arps is right": "two_arps",
    "why does f-12 have two fits": "two_arps",
    "what is the research fit": "two_arps",
    "what is the economic limit": "economic_limit",
    "what is the economic cutoff": "economic_limit",
    "why 100 bbl/d": "economic_limit",
    "why is the limit 100": "economic_limit",
    "why 100": "economic_limit",
    "what is the cutoff rate": "economic_limit",
    "what is the economic limit assumption": "economic_limit",
    "what is artificial lift": "lift_methods",
    "what are the lift methods": "lift_methods",
    "what is esp": "lift_methods",
    "what is an esp": "lift_methods",
    "what is gas lift": "lift_methods",
    "what is a rod pump": "lift_methods",
    "what is a pcp": "lift_methods",
    "what is a hydraulic pump": "lift_methods",
    "what is a jet pump": "lift_methods",
    "what is plunger lift": "lift_methods",
    "what is srp": "lift_methods",
    "what are the pump types": "lift_methods",
    "how do you choose a lift method": "lift_choice",
    "how is the lift method chosen": "lift_choice",
    "how is lift chosen": "lift_choice",
    "why are all the lift methods conditional": "lift_choice",
    "why are all conditional": "lift_choice",
    "why is everything conditional": "lift_choice",
    "what is conditional": "lift_choice",
    "what is eligible": "lift_choice",
    "what is screened out": "lift_choice",
    "what is unknown status": "lift_choice",
    "what is the lift screen status": "lift_choice",
    "what is the volve lift result": "lift_choice",
    "what is the injection gas supply": "lift_choice",
    "what is the rod pump access": "lift_choice",
    "what is the power availability": "lift_choice",
    "what is the lift screen": "chart_screen",
    "what is the lift screen cards": "chart_screen",
    "what are the status badges": "chart_screen",

    /* solution gas drive */
    "what is solution gas drive": "sgd",
    "how does solution gas drive work": "sgd",
    "what is the drive mechanism": "sgd",
    "what is depletion drive": "sgd",
    "what is internal gas drive": "sgd",
    "what is sgd": "sgd",
    "why does solution gas drive matter": "sgd_why",
    "what is the recovery factor": "sgd_why",
    "how efficient is solution gas drive": "sgd_why",
    "what does the 3d show": "sgd_3d",
    "what does the 3d view show": "sgd_3d",
    "what does the 3d reservoir show": "sgd_3d",
    "is the 3d a simulator": "sgd_3d",
    "what is the 3d": "sgd_3d",
    "what is the 3d view": "sgd_3d",
    "what is the 3d model": "sgd_3d",
    "why is there no gas cap on volve": "sgd_3d",
    "why is there no gas cap": "sgd_3d",
    "what is the gas cap": "sgd_3d",
    "what is the gas cap percentage": "sgd_3d",
    "what is the 3d schematic": "sgd_3d",
    "what is the vertical axis": "sgd_3d",
    "what is the perforated interval": "sgd_3d",
    "what is the bubble point plane": "sgd_3d",
    "what is the hud": "sgd_3d",
    "what is the water zone": "sgd_3d",
    "what is the oil zone": "sgd_3d",
    "what is the 3d panel": "chart_3d",
    "what is the 3d reservoir panel": "chart_3d",
    "what is the c3d": "chart_3d",
    "what is the c3d chart": "chart_3d",
    "what is the 3d chart": "chart_3d",
    "what is the 3d button": "chart_3d",
    "how do i use the 3d": "chart_3d",

    /* bubble / dew */
    "what is the bubble point": "bubble_point",
    "what is bubble point": "bubble_point",
    "what is pb": "bubble_point",
    "what is the bubble point pressure": "bubble_point",
    "what is the dew point": "dew_point",
    "what is dew point": "dew_point",
    "what is pd": "dew_point",
    "what is the dew point pressure": "dew_point",
    "why is there no dew point": "dew_point",
    "why no dew point": "dew_point",
    "what is condensate banking": "dew_point",
    "what is gas condensate": "dew_point",
    "what is a black oil reservoir": "dew_point",
    "what is black oil": "dew_point",
    "what is the dew point line": "dew_point",
    "why is the dew point line absent": "dew_point",
    "what is standing correlation": "standing",
    "what is the standing correlation": "standing",
    "what is standings correlation": "standing",
    "how is the bubble point estimated": "standing",
    "where did the bubble point come from": "standing",
    "where does the bubble point come from": "standing",
    "how do you get pb": "standing",
    "what is the pvt report": "standing",
    "what is the pvt estimate": "standing",
    "what is api gravity": "standing",
    "what is the assumed api": "standing",
    "what is the assumed gas sg": "standing",
    "what is rs": "standing",
    "what is gas specific gravity": "standing",

    /* missing variables */
    "what data is missing": "missing",
    "what is missing": "missing",
    "what is missing from the data": "missing",
    "what are the missing variables": "missing",
    "what are the data gaps": "missing",
    "what is not in the data": "missing",
    "what does the data lack": "missing",
    "what are the limitations of the data": "missing",
    "what is the missingness": "chart_dq",
    "what is the duplicate count": "chart_dq",
    "what is the zero rate count": "chart_dq",
    "what is the lift label status": "chart_dq",
    "what is the bubble point status": "chart_dq",
    "what is the dew point status": "chart_dq",
    "what is the gor status": "chart_dq",
    "what is the water cut status": "chart_dq",
    "what is the bhp status": "chart_dq",
    "what is the data quality": "chart_dq",
    "what is the data quality table": "chart_dq",
    "what is the data quality panel": "chart_dq",
    "what is the dq table": "chart_dq",
    "what is the dq": "chart_dq",
    "what is the data quality conclusion": "chart_dq",
    "what is the lift label gap": "lift_gap",
    "what is the lift status": "lift_gap",
    "why no lift labels": "lift_gap",
    "what is the biggest gap": "lift_gap",
    "what is the central problem": "lift_gap",
    "what is the biggest weakness": "lift_gap",
    "what is the water injection complication": "water_injection",
    "is volve water injection": "water_injection",
    "what is water injection": "water_injection",
    "what is pressure support": "water_injection",
    "what is a waterflood": "water_injection",
    "what is voidage": "water_injection",
    "what is the synthetic dataset": "synthetic",
    "what is the synthetic data": "synthetic",
    "is synthetic data real": "synthetic",
    "what is the synthetic": "synthetic",
    "what is the synthetic rows": "synthetic",
    "what is the synthetic wells": "synthetic",
    "what is the synthetic missing": "synthetic",
    "what is the synthetic lift labels": "synthetic",
    "what is the synthetic dew point": "synthetic",
    "what is the synthetic bubble point": "synthetic",
    "how to fix the missing data": "fix_gaps",
    "what would fix it": "fix_gaps",
    "what would you do next": "fix_gaps",
    "what are the next steps": "fix_gaps",
    "how to improve": "fix_gaps",
    "what is the future work": "fix_gaps",
    "what data would help": "fix_gaps",

    /* charts */
    "what is the kpi": "kpi",
    "what is the kpi strip": "kpi",
    "what are the kpi cards": "kpi",
    "what are the cards": "kpi",
    "what is the kpi card": "kpi",
    "what is the wells card": "kpi",
    "what is the on stream card": "kpi",
    "what is the field oil now": "kpi",
    "what is the lift trigger count": "kpi",
    "what is the earliest trigger": "kpi",
    "what does the main decline chart show": "chart_lift",
    "what does the lift window show": "chart_lift",
    "what is the lift window chart": "chart_lift",
    "what is the clift": "chart_lift",
    "what is the clift chart": "chart_lift",
    "what is the main chart": "chart_lift",
    "what is the decline chart": "chart_lift",
    "what is the oil rate chart": "chart_lift",
    "what is the pt chart": "chart_pt",
    "what is the cpt": "chart_pt",
    "what is the cpt chart": "chart_pt",
    "what is the pressure and temperature chart": "chart_pt",
    "what is the pressure chart": "chart_pt",
    "what is the pressure state": "chart_ps",
    "what is the pressure state chart": "chart_ps",
    "what is the cps": "chart_ps",
    "what is the cps chart": "chart_ps",
    "what is the roc": "chart_roc",
    "what is the roc curve": "chart_roc",
    "what is the croc": "chart_roc",
    "what is the croc chart": "chart_roc",
    "what is the model quality chart": "chart_roc",
    "what is the auc curve": "chart_roc",
    "what is the imp chart": "chart_imp",
    "what is the imp": "chart_imp",
    "what is the importance bar chart": "chart_imp",
    "what is the feature importance chart": "chart_imp",
    "what is the bar chart": "chart_imp",
    "what is the water cut chart": "chart_wc",
    "what is the cwc": "chart_wc",
    "what is the cwc chart": "chart_wc",
    "what is the water cut and gor chart": "chart_wc",
    "what is the gor chart": "chart_wc",
    "what is the dual axis": "chart_wc",
    "what is the water breakthrough": "chart_wc",
    "what is the water encroachment": "chart_wc",
    "what is the gas breakout": "chart_wc",
    "what is the flat gor": "chart_wc",
    "what is the decline prediction panel": "chart_pred",
    "what is the prediction panel": "chart_pred",
    "what is the cpred": "chart_pred",
    "what is the cpred chart": "chart_pred",
    "what is the prediction chart": "chart_pred",
    "what are the trigger dates": "chart_pred",
    "when will the well stop flowing": "chart_pred",
    "when does natural flow fail": "chart_pred",
    "when will it cross": "chart_pred",
    "what is the red diamond": "chart_pred",
    "what is the trigger marker": "chart_pred",
    "what is the log scale toggle": "chart_pred",
    "what is the forecast": "chart_pred",
    "what is the arps fit line": "chart_pred",
    "what is the economic limit line": "chart_pred",
    "what is the observed line": "chart_pred",
    "what is the dashed limit": "chart_pred",
    "what is the stored arps fit": "chart_pred",
    "what is the trend extrapolation": "chart_pred",
    "what is the analysis report panel": "chart_rep",
    "what is the report panel": "chart_rep",
    "what is the report": "chart_rep",
    "what is the trep panel": "chart_rep",
    "what is the trep": "chart_rep",
    "how do i download the report": "chart_rep",
    "how do i get the report": "chart_rep",
    "what is the pdf": "chart_rep",
    "what is jspdf": "chart_rep",
    "what is the a4 pdf": "chart_rep",
    "is anything uploaded": "chart_rep",
    "what is the report section": "chart_rep",
    "what is the scope section": "chart_rep",
    "what is the objective section": "chart_rep",
    "what is the decline section": "chart_rep",
    "what is the field oil section": "chart_rep",
    "what is the water cut section": "chart_rep",
    "what is the lift screen section": "chart_rep",
    "what is the data quality section": "chart_rep",
    "what is the limitations section": "chart_rep",

    /* meta */
    "what does the dashboard not do": "not_do",
    "what are the limitations": "not_do",
    "what are the caveats": "not_do",
    "what can it not do": "not_do",
    "what are the weaknesses": "not_do",
    "what is it not": "not_do",
    "where is the data from": "data_source",
    "where does the data come from": "data_source",
    "what is the data source": "data_source",
    "what is volve": "data_source",
    "what is the volve field": "data_source",
    "what is equinor": "data_source",
    "who owns the data": "data_source",
    "what is the licence": "data_source",
    "what is the license": "data_source",
    "is the data public": "data_source",
    "what is the open data licence": "data_source",
    "what is the mit licence": "data_source",
    "what is the third party library": "data_source",
    "what is the software licence": "data_source",
    "what is the data licensing": "data_source",
    "what is the chart js": "data_source",
    "does this need internet": "offline",
    "does it need internet": "offline",
    "does it work offline": "offline",
    "what is the api key": "offline",
    "is it connected to ai": "offline",
    "are you an ai": "offline",
    "are you chatgpt": "offline",
    "how does this chat work": "offline",
    "how do you answer": "offline",
    "what is the assistant": "offline",
    "what is the chat bubble": "offline",
    "what is the knowledge base": "offline",
    "what is repository ai": "offline",
    "who is ursula": "offline",
    "what is ursula": "offline",
    "what is the offline assistant": "offline",
    "what is the starter question": "offline",
    "what is the suggested question": "offline",
    "what is the fallback": "offline",
    "what is the i dont know": "offline",
    "what is the ambiguous": "offline",
    "what is the confidence gate": "offline",
    "what is the matching engine": "offline",
    "what is the keyword match": "offline",
    "what is the stemming": "offline",
    "what is the phrase match": "offline",
    "what is the token overlap": "offline",
    "what is the out of scope": "offline",
    "what is the in scope": "offline",
    "what is the coverage": "offline",
    "what is the kb entry": "offline",
    "what is the kb count": "offline",
    "what is the score": "offline",
    "what is the threshold": "offline",
    "what is the second best": "offline",
    "what is the tie": "offline",
    "what is the near tie": "offline",
    "what is the cdn": "offline",
    "what is the cost": "offline",
    "what is the snapshot": "offline",
    "what will i be asked in the presentation": "cheat",
    "what is the cheat sheet": "cheat",
    "what are likely questions": "cheat",
    "what are the exam questions": "cheat",
    "what are the presentation questions": "cheat",
    "how do i answer": "cheat",
    "what are the questions and answers": "cheat",
    "what is the filter state": "overview",
    "what is the dataset toggle": "overview",
    "what is the volve toggle": "overview",
    "what is the synthetic toggle": "overview",
    "what is the upload button": "overview",
    "what is the voice button": "overview",
    "what is the brief me button": "overview",
    "what is the voice settings": "overview",
    "what is the speed slider": "overview",
    "what is the theme button": "overview",
    "what is the dark mode": "overview",
    "what is the light mode": "overview",
    "what is the rail": "overview",
    "what is the navigation pane": "overview",
    "what is the home button": "overview",
    "what is the predict button": "overview",
    "what is the report button": "overview",
    "what is the credits button": "overview",
    "what is the date range filter": "overview",
    "what is the monthly rate": "chart_lift",
    "what is the left axis": "chart_wc",
    "what is the right axis": "chart_wc"
  };

  /* A second, smaller table for the remaining phrasings. Kept separate so the
     main table above stays readable. */
  var ALIASES2 = {
    "what is water drive": "sgd_3d",
    "what is the water drive": "sgd_3d",
    "what is undersaturated": "sgd_3d",
    "what is the undersaturated": "sgd_3d",
    "what is the free gas percentage": "sgd_3d",
    "what is the gas cap percentage": "sgd_3d",
    "what is the 3d canvas": "sgd_3d",
    "what is webgl": "sgd_3d",
    "what is the volve f-12": "sgd_3d",
    "what is the bhp of f-12": "sgd_3d",
    "what is the pb of f-12": "sgd_3d",
    "what is the synthetic solution gas drive": "sgd_3d",
    "what is the solution gas drive well": "sgd_3d",
    "what is the pt chart unit": "chart_pt",
    "what is bar": "chart_pt",
    "what is psi": "chart_pt",
    "what is the pressure axis": "chart_pt",
    "what is the reservoir pressure": "chart_pt",
    "what is bhp": "chart_pt",
    "what is wellhead pressure": "chart_pt",
    "what is the choke": "chart_pt",
    "what is on stream hours": "chart_pt",
    "what is the downhole temperature": "chart_pt",
    "what is the oil rate status": "chart_dq",
    "what is the gas rate status": "chart_dq",
    "what is the water rate status": "chart_dq",
    "what is the dates status": "chart_dq",
    "what is the temperature status": "chart_dq",
    "what is the wellhead pressure status": "chart_dq",
    "what is the choke status": "chart_dq",
    "what is the on stream hours status": "chart_dq",
    "what is the reservoir pressure status": "chart_dq",
    "what is the 0 duplicates": "chart_dq",
    "what is the 1144 zero rate days": "chart_dq",
    "what is the 27.1% missing": "chart_dq",
    "what is the 3.1% missing": "chart_dq",
    "what is the 2.6% missing": "chart_dq",
    "what is the 0% missing": "chart_dq",
    "what is the 0.0083": "numbers",
    "what is the 0.8446": "numbers",
    "what is the 0.841": "numbers",
    "what is the 147": "numbers",
    "what is the 9143": "numbers",
    "what is the 2008-02-12": "numbers",
    "what is the 2016-09-17": "numbers",
    "what is the 10033830": "numbers",
    "what is the 15317679": "numbers",
    "what is the 5901.84": "numbers",
    "what is the 2009-01-08": "numbers",
    "what is the 0.1877": "importance",
    "what is the 0.0564": "importance",
    "what is the 0.0260": "importance",
    "what is the 0.0218": "importance",
    "what is the 0.0090": "importance",
    "what is the 0.0006": "importance",
    "what is the -0.0334": "importance",
    "what is the 0.793": "classifier_results",
    "what is the 0.929": "classifier_results",
    "what is the 0.182": "classifier_results",
    "what is the 0.24": "classifier_results",
    "what is the 0.207": "classifier_results",
    "what is the 596": "classifier_results",
    "what is the 19": "classifier_results",
    "what is the 3.9%": "classifier_results",
    "what is the 96.1%": "classifier_results",
    "what is the 92.9": "classifier_results",
    "what is the 207.11": "regression_results",
    "what is the 261.55": "regression_results",
    "what is the -0.35": "regression_results",
    "what is the 301.68": "regression_results",
    "what is the 355.72": "regression_results",
    "what is the -1.51": "regression_results",
    "what is the 388.97": "regression_results",
    "what is the 449.20": "regression_results",
    "what is the -3.00": "regression_results",
    "what is the 275.04": "regression_results",
    "what is the 343.65": "regression_results",
    "what is the -1.34": "regression_results",
    "what is the 387.52": "regression_results",
    "what is the 446.67": "regression_results",
    "what is the -2.95": "regression_results",
    "what is the 507.10": "regression_results",
    "what is the 526.06": "regression_results",
    "what is the -4.48": "regression_results",
    "what is the 293.67": "persistence",
    "what is the 104.35": "persistence",
    "what is the 18.21": "persistence",
    "what is the 12.29": "persistence",
    "what is the 140.27": "persistence",
    "what is the 52.99": "persistence",
    "what is the 19.56": "persistence",
    "what is the 13.52": "persistence",
    "what is the 7712.95": "two_arps",
    "what is the 0.04789": "two_arps",
    "what is the -132.49": "two_arps",
    "what is the 43.7%": "two_arps",
    "what is the 6884.66": "arps_params",
    "what is the 0.05483": "arps_params",
    "what is the 0.2088": "arps_params",
    "what is the -111.52": "arps_params",
    "what is the 5531.40": "arps_params",
    "what is the 0.03759": "arps_params",
    "what is the -187.82": "arps_params",
    "what is the 1174.45": "arps_params",
    "what is the 0.00983": "arps_params",
    "what is the -51.35": "arps_params",
    "what is the 951.19": "arps_params",
    "what is the 0.40104": "arps_params",
    "what is the -1.76": "arps_params",
    "what is the 272.37": "arps_params",
    "what is the 0.05083": "arps_params",
    "what is the -56.26": "arps_params",
    "what is the 102 points": "arps_params",
    "what is the 97 points": "arps_params",
    "what is the 39 points": "arps_params",
    "what is the 25 points": "arps_params",
    "what is the 30 points": "arps_params",
    "what is the 144 days": "arps_params",
    "what is the 2016-05-01": "chart_pred",
    "what is the 2016-11-01": "chart_pred",
    "what is the 2017-06-01": "chart_pred",
    "what is the 2018-07-01": "chart_pred",
    "what is the 86.26": "chart_pred",
    "what is the 99.83": "chart_pred",
    "what is the 99.09": "chart_pred",
    "what is the 97.87": "chart_pred",
    "what is the 2015-12": "chart_pred",
    "what is the 4579609": "wells",
    "what is the 3942233": "wells",
    "what is the 1147849": "wells",
    "what is the 177187": "wells",
    "what is the 148519": "wells",
    "what is the 38433": "wells",
    "what is the 3056": "wells",
    "what is the 1165": "wells",
    "what is the 744": "wells",
    "what is the 978": "wells",
    "what is the 144": "wells",
    "what is the 84.9%": "wells",
    "what is the 36 wells": "synthetic",
    "what is the 1944": "training",
    "what is the 648": "training",
    "what is the 27 wells": "training",
    "what is the 9 wells": "training",
    "what is the 2592": "synthetic",
    "what is the 72 months": "synthetic",
    "what is the 48": "offline",
    "what is the 1474862437": "numbers",
    "what is the positive rate": "training",
    "what is the 0.0083": "numbers"
  };
  for (var _ak in ALIASES2) { if (!ALIASES[_ak]) ALIASES[_ak] = ALIASES2[_ak]; }

  /* ---------------------------------------------------------------- starters */
  var STARTERS = [
    "What does this dashboard actually predict?",
    "How accurate is the model?",
    "What is solution gas drive?",
    "Why is there no gas cap on Volve?",
    "What is the bubble point and where did it come from?",
    "What data is missing?",
    "What does the main decline chart show?",
    "Why are all the lift methods conditional?"
  ];

  /* ------------------------------------------------------- matching engine */
  /* Normalise: lowercase, strip punctuation, collapse whitespace. */
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s%+\-_.]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Very light stemming so "predicting"/"prediction"/"predicts" all match "predict". */
  function stem(w) {
    if (w.length <= 4) return w;
    return w
      .replace(/(ations?|ing|ed|ies|es|s)$/, "")
      .replace(/(ion|ate|ive)$/, "");
  }

  var STOP = {};
  ("a an the is are was were be been being do does did doing of to in on at for with about " +
   "and or but if then than that this these those it its as by from can could would should " +
   "will shall may might must have has had i me my we our you your they them their he she " +
   "what which who whom whose when where why how please tell show explain give me some any " +
   "there here so just also very much many more most").split(" ").forEach(function (w) { STOP[w] = 1; });

  function tokens(s) {
    return norm(s).split(" ").filter(function (w) { return w && !STOP[w]; });
  }

  /* ---- IDF over the knowledge base -------------------------------------
     A word appearing in many entries' keys ("rate", "limit", "data") is
     generic and carries little signal. A word appearing in few ("arps",
     "standing", "dew") is distinctive. Weighting every match by inverse
     document frequency lets the matcher reject generic-word coincidences
     without a hand-maintained stop list — and it re-tunes itself if the
     knowledge base grows. */
  var DF = {}, NENT = KB.length;
  (function () {
    for (var i = 0; i < KB.length; i++) {
      var seen = {};
      for (var j = 0; j < KB[i].keys.length; j++) {
        var ws = tokens(KB[i].keys[j]);
        for (var a = 0; a < ws.length; a++) {
          if (!seen[ws[a]]) { seen[ws[a]] = 1; DF[ws[a]] = (DF[ws[a]] || 0) + 1; }
        }
      }
    }
  })();
  function idf(w) { return Math.log((NENT + 1) / ((DF[w] || 0) + 1)) + 1; }

  /* Escape a string for use inside a RegExp. */
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* Does the question contain this key phrase as WHOLE WORDS?
     Word boundaries matter: without them the short key "di" matches inside
     "building", "diet", "video" and "audit", which produced false answers. */
  function phraseHit(q, key) {
    var k = norm(key);
    if (!k) return false;
    var re = new RegExp("(^|[^a-z0-9_])" + esc(k).replace(/ /g, "[^a-z0-9_]+") + "([^a-z0-9_]|$)");
    return re.test(q);
  }

  /* Score one KB entry against the question. Every contribution is weighted
     by how distinctive the matched word is across the knowledge base. */
  function score(entry, q, qTokens) {
    var s = 0, i, k, kt, maxWords = 0, bestPhrase = 0, hits = 0, singles = [];

    /* 1. Phrase match — the strongest signal, weighted by word distinctiveness. */
    for (i = 0; i < entry.keys.length; i++) {
      k = entry.keys[i];
      if (phraseHit(q, k)) {
        var ws = tokens(k), wc = norm(k).split(" ").length, sum = 0;
        for (var a = 0; a < ws.length; a++) sum += idf(ws[a]);
        var sc = sum + wc * 1.2;
        s += sc;
        if (wc > maxWords) maxWords = wc;
        if (sc > bestPhrase) bestPhrase = sc;
        if (wc === 1) singles.push(norm(k));
      }
    }

    /* 2. Token overlap with the key phrases, IDF-weighted. */
    for (i = 0; i < entry.keys.length; i++) {
      kt = tokens(entry.keys[i]);
      for (var j = 0; j < kt.length; j++) {
        if (qTokens.indexOf(kt[j]) !== -1) s += idf(kt[j]) * 0.9;
        else if (qTokens.indexOf(stem(kt[j])) !== -1) s += idf(kt[j]) * 0.7;
      }
    }

    /* 3. Title words — a weaker hint, also IDF-weighted. */
    var tt = tokens(entry.title);
    for (i = 0; i < tt.length; i++) {
      if (qTokens.indexOf(tt[i]) !== -1) s += idf(tt[i]) * 0.5;
    }

    /* 4. Distinct question words that hit any key word. */
    for (i = 0; i < qTokens.length; i++) {
      for (var m = 0; m < entry.keys.length; m++) {
        if (tokens(entry.keys[m]).indexOf(qTokens[i]) !== -1) { hits++; break; }
      }
    }
    if (hits >= 2) s += hits * 0.8;

    return { s: s, maxWords: maxWords, bestPhrase: bestPhrase, hits: hits, singles: singles };
  }

  /* ---- subject-matter vocabulary ---------------------------------------
     A question that matches only ONE key word must match one of these to
     earn an answer. Without this, a general question that happens to share a
     common word with a key ("how do i report to the board" vs the report
     panel) would pull an unrelated answer. These are words that are
     unambiguously about THIS dashboard's subject — petroleum engineering,
     the ML models, or this project's own data and UI. */
  var DOMAIN = {};
  ("arps bubble dew volve umat tarkwa equinor esp gor bhp pvt standing roc auc rmse mae " +
   "r2 f1 kpi jspdf petroleum reservoir decline hyperbolic harmonic exponential depletion " +
   "undersaturated condensate gaslift plunger waterflood voidage drawdown ipr vlp nodal " +
   "choke watercut missingness credits copyright github crest spe agyei adiakaasi nti " +
   "baffoe abekah metric confusion precision recall overfit bottleneck chronos " +
   "histgradientboosting scikit sklearn aicc onstream shutin downtime workover pcp srp " +
   "schematic webgl hud eligible conditional screened qi f12 f14 f11 f5 f15d ghana readme " +
   "repository labelled banking cutoff naive purged grouped architecture offline starter " +
   "fallback ambiguous stemming threshold coverage perforation wellbore bubblepoint " +
   "dewpoint blackoil solution drive lift pump trigger forecast classifier regression " +
   "holdout persistence synthetic importance feature").split(" ").forEach(function (w) { DOMAIN[w] = 1; });

  /* Minimum score for an answer. Calibrated against a labelled set of
     in-scope and out-of-scope questions (see the tuning note below). */
  var SCORE_MIN = 7.0;

  /* Public: answer a question. Returns {html, matched} */
  function ask(question) {
    var q = norm(question);
    if (!q) return { html: null, matched: false };

    /* 0. Exact alias hit — the fastest and most reliable path. */
    if (ALIASES[q]) {
      for (var a = 0; a < KB.length; a++) {
        if (KB[a].id === ALIASES[q]) {
          return { html: KB[a].answer, matched: true, title: KB[a].title };
        }
      }
    }

    var qTokens = tokens(question);
    var best = null, bestScore = 0, second = 0, bestWords = 0, bestSingles = [];

    for (var i = 0; i < KB.length; i++) {
      var r = score(KB[i], q, qTokens);
      if (r.s > bestScore) {
        second = bestScore; bestScore = r.s; best = KB[i];
        bestWords = r.maxWords; bestSingles = r.singles;
      } else if (r.s > second) { second = r.s; }
    }

    /* Confidence gate: below the floor we say we do not know rather than guess. */
    if (!best || bestScore < SCORE_MIN) return { html: null, matched: false };

    /* Evidence gate: a multi-word key phrase, or a single key word that is
       genuinely part of this dashboard's subject vocabulary. */
    var ok = bestWords >= 2;
    if (!ok) {
      for (var z = 0; z < bestSingles.length; z++) {
        if (DOMAIN[bestSingles[z]]) { ok = true; break; }
      }
    }
    if (!ok) return { html: null, matched: false };

    /* If the top two are nearly tied, the question is ambiguous — say so. */
    if (second > 0 && bestScore - second < 1.5 && bestScore < 14) {
      return { html: null, matched: false, ambiguous: true };
    }

    return { html: best.answer, matched: true, title: best.title };
  }

  return { ask: ask, starters: STARTERS, count: KB.length, _scoreMin: SCORE_MIN };
})();
