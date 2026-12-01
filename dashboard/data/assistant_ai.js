/* ============================================================================
   Dashboard assistant — reasoning layer (v13)
   ----------------------------------------------------------------------------
   Four tiers, tried in this order:

     1. DATA     deterministic answers computed live from window.DASH
                 (exact numbers, no model involved, cannot hallucinate)
     2. LLM      optional — only when the user pastes their own API key in the
                 in-chat settings panel. Key stays in this browser's
                 localStorage and is sent only to the provider they chose.
     3. KB       the built-in knowledge base (data/assistant_kb.js) — always
                 available, works with no internet and no key
     4. WEB      Wikipedia search (CORS-enabled, no key) for questions that are
                 outside this project: reservoir engineering, lift methods, etc.

   Nothing here invents a number. Every figure comes from window.DASH, from the
   knowledge base, from Wikipedia, or from the user's chosen model — and each
   answer is labelled with where it came from.
   ========================================================================== */
window.AIAI = (function () {
  "use strict";

  var D = (typeof window !== "undefined" && window.DASH) ? window.DASH : null;
  var CFG_KEY = "lw_ai_cfg_v3";

  /* ------------------------------------------------------------------ utils */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function num(n, d) {
    if (n === null || n === undefined || !isFinite(n)) return "\u2014";
    d = d === undefined ? 0 : d;
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function pct(n, d) {
    if (n === null || n === undefined || !isFinite(n)) return "\u2014";
    return (n * 100).toFixed(d === undefined ? 1 : d) + "%";
  }
  function strip(s) {
    return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  function mon(d) { return d ? String(d).slice(0, 7) : "\u2014"; }

  /* ------------------------------------------------------- providers / config */
  var PROVIDERS = {
    gemini: {
      label: "Google Gemini (AI Studio)",
      kind: "gemini",
      base: "https://generativelanguage.googleapis.com/v1beta",
      model: "gemini-2.0-flash",
      keyUrl: "https://aistudio.google.com/apikey",
      free: "Free tier, no credit card. Sign in with any Google account, click \u201cCreate API key\u201d. Daily request limits apply and are shown per project in the AI Studio console."
    },
    groq: {
      label: "Groq",
      kind: "openai",
      base: "https://api.groq.com/openai/v1",
      model: "llama-3.3-70b-versatile",
      keyUrl: "https://console.groq.com/keys",
      free: "Free tier, no credit card. Roughly 30 requests/min; 1,000 requests/day on the 70B model, 14,400/day on the 8B. By far the fastest of these."
    },
    openrouter: {
      label: "OpenRouter",
      kind: "openai",
      base: "https://openrouter.ai/api/v1",
      model: "openrouter/free",
      keyUrl: "https://openrouter.ai/keys",
      free: "Free models (ids ending in \u201c:free\u201d) need no credit card. Setting the model to \u201copenrouter/free\u201d lets it route to whichever free model is up."
    },
    cerebras: {
      label: "Cerebras",
      kind: "openai",
      base: "https://api.cerebras.ai/v1",
      model: "",
      keyUrl: "https://cloud.cerebras.ai",
      free: "Free tier with a generous daily token allowance, no credit card."
    },
    mistral: {
      label: "Mistral",
      kind: "openai",
      base: "https://api.mistral.ai/v1",
      model: "mistral-small-latest",
      keyUrl: "https://console.mistral.ai/api-keys",
      free: "Free \u201cExperiment\u201d plan, no credit card, rate-limited."
    },
    openai: {
      label: "OpenAI",
      kind: "openai",
      base: "https://api.openai.com/v1",
      model: "gpt-4o-mini",
      keyUrl: "https://platform.openai.com/api-keys",
      free: "Paid only \u2014 there is no free tier. Listed for completeness; the others above are free."
    }
  };

  function loadCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return { provider: "", key: "", model: "" };
      var c = JSON.parse(raw);
      return {
        provider: PROVIDERS[c.provider] ? c.provider : "",
        key: typeof c.key === "string" ? c.key : "",
        model: typeof c.model === "string" ? c.model : ""
      };
    } catch (e) { return { provider: "", key: "", model: "" }; }
  }
  function saveCfg(c) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {}
  }
  function clearCfg() {
    try { localStorage.removeItem(CFG_KEY); } catch (e) {}
  }
  function activeProvider(c) {
    c = c || loadCfg();
    return c.provider && PROVIDERS[c.provider] ? PROVIDERS[c.provider] : null;
  }
  function hasKey() {
    var c = loadCfg();
    return !!(c.key && c.key.length > 8 && activeProvider(c));
  }
  function modeLabel() {
    var c = loadCfg();
    var p = activeProvider(c);
    if (p && c.key) return { on: true, label: p.label + (c.model ? " \u00b7 " + c.model : "") };
    return { on: false, label: "Repository AI" };
  }

  /* --------------------------------------------------------------- well index */
  var WELLS = (D && D.volve && D.volve.wells) ? D.volve.wells : [];
  var FIELD = (D && D.volve) ? D.volve.field : null;

  /* Normalise a question so "F-12", "f 12", "F12", "15/9-F-12" all become
     "F 12", and "F15D" becomes "F 15 D". Then match on word boundaries so
     "if 12" or "of 12" never match. */
  function normWellQ(q) {
    return " " + String(q).toUpperCase()
      .replace(/[^A-Z0-9]+/g, " ")
      .replace(/([A-Z])(\d)/g, "$1 $2")
      .replace(/(\d)([A-Z])/g, "$1 $2")
      .replace(/\s+/g, " ").trim() + " ";
  }
  var WELL_PAT = [
    [/\bF 15 D\b/, "15/9-F-15 D"],
    [/\bF 12\b/, "15/9-F-12"],
    [/\bF 14\b/, "15/9-F-14"],
    [/\bF 11\b/, "15/9-F-11"],
    [/\bF 1 C\b/, "15/9-F-1 C"],
    [/\bF 5\b/, "15/9-F-5"]
  ];
  function findWell(q) {
    var s = normWellQ(q);
    for (var i = 0; i < WELL_PAT.length; i++) {
      if (WELL_PAT[i][0].test(s)) {
        for (var j = 0; j < WELLS.length; j++) if (WELLS[j].id === WELL_PAT[i][1]) return WELLS[j];
      }
    }
    return null;
  }

  /* --------------------------------------------------------- data answers */
  function srcNote(t) { return "<span class='src'>" + t + "</span>"; }
  var SRC_DATA = "Computed live from data/dashboard_data.js";

  function arpsLine(w) {
    if (!w.arps) return "<b>No Arps fit</b> \u2014 only " + num(w.n) + " daily rows over " + w.start + " \u2192 " + w.end + ", too short to fit a decline curve reliably.";
    var a = w.arps;
    var s = "<b>" + a.type + "</b>: q<sub>i</sub> = <span class='num'>" + num(a.qi, 2) + "</span> bbl/d, " +
            "D<sub>i</sub> = <span class='num'>" + num(a.di, 5) + "</span> per month";
    if (a.type === "hyperbolic" && a.b !== undefined) s += ", b = <span class='num'>" + num(a.b, 4) + "</span>";
    s += ", AICc = <span class='num'>" + num(a.aicc, 2) + "</span> over " + a.n + " monthly points.";
    return s;
  }

  function triggerLine(w) {
    if (!w.arps) return "<b>No forecast</b> \u2014 there is no Arps fit to extrapolate.";
    var t = w.arps.trigger;
    if (!t) return "The fit does not cross the <b>100 bbl/d</b> economic limit within the forecast horizon.";
    var past = t.d <= (w.end || "");
    return "Forecast crosses <b>100 bbl/d</b> in <b>" + mon(t.d) + "</b> (at " + num(t.q, 2) + " bbl/d)" +
           (past ? " \u2014 already behind us relative to the end of this well's record (" + w.end + ")." : " \u2014 ahead of the end of the record (" + w.end + ").");
  }

  function liftLine(w) {
    if (!w.screen || !w.screen.cands || !w.screen.cands.length) return "No lift screen was run for this well.";
    var rows = w.screen.cands.map(function (c) {
      var cls = c.s === "eligible" ? "good" : c.s === "blocked" || c.s === "screened_out" ? "bad" : "warn";
      var why = (c.sup && c.sup.length ? " \u2014 supports: " + esc(c.sup.join(", ")) : "") +
                (c.blk && c.blk.length ? " \u2014 blocked by: " + esc(c.blk.join(", ")) : "") +
                (c.mis && c.mis.length ? " \u2014 unknown: <b>" + esc(c.mis.join(", ")) + "</b>" : "");
      return "<li><b>" + esc(c.m) + "</b> \u2014 <span class='" + cls + "'>" + esc(c.s) + "</span>" + why + "</li>";
    }).join("");
    return "Duty: <b>" + esc(w.screen.duty) + "</b>, free gas: <b>" + esc(w.screen.free_gas) + "</b>. Candidates:<ul>" + rows + "</ul>" +
           "Every method is <b>conditional</b> rather than chosen because the deciding field data \u2014 injection-gas supply, power, rod access \u2014 is not in the dataset.";
  }

  function profile(w) {
    return "<b>" + esc(w.id) + "</b> \u2014 " + num(w.n) + " daily rows, " + w.start + " \u2192 " + w.end +
      " (" + num(w.onstream * 100, 1) + "% of days on stream, " + num(w.zero_days) + " zero-rate days).<ul>" +
      "<li>Oil <span class='num'>" + num(w.oil, 0) + "</span> bbl \u00b7 gas <span class='num'>" + num(w.gas, 0) + "</span> scf \u00b7 water <span class='num'>" + num(w.water, 0) + "</span> bbl</li>" +
      "<li>Peak <span class='num'>" + num(w.peak, 2) + "</span> bbl/d on " + w.peak_date + "</li>" +
      "<li>Final water cut <span class='num'>" + pct(w.wc_last, 2) + "</span> \u00b7 final GOR <span class='num'>" + num(w.gor_last, 1) + "</span> scf/bbl</li>" +
      "<li>Last liquid rate " + num(w.liq_last, 1) + " bbl/d \u00b7 BHP readings " + num(w.bhp_n) + "</li>" +
      "<li>Arps: " + arpsLine(w) + "</li>" +
      "</ul>";
  }

  /* Each rule: test the question text, produce an answer for a known well. */
  var WELL_RULES = [
    { re: /(arps|decline|fit|qi|di\b|curve|aicc|b factor|hyperbolic|exponential|harmonic)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> \u2014 " + arpsLine(w) +
          "<br><br>Economic-limit timing: " + triggerLine(w) +
          srcNote(SRC_DATA + " \u00b7 per-well Arps fit");
      } },
    { re: /(economic limit|when.*(stop|stop flowing|die|end|cease|shut)|trigger|forecast|projection|how long|remaining|will.*(flow|produce))/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> \u2014 " + triggerLine(w) +
          "<br><br>Based on: " + arpsLine(w) +
          "<br><br>This is a <b>trend extrapolation</b>, not a reservoir simulation. Volve is water-injection supported, so the real decline mixes depletion with operational decisions \u2014 treat the month as an estimate." +
          srcNote(SRC_DATA + " \u00b7 Arps trigger date");
      } },
    { re: /\b(lift|pump|pumps|esp|gas lift|rod|rods|pcp|plunger|hydraulic|jet|artificial)\b/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> \u2014 " + liftLine(w) + srcNote(SRC_DATA + " \u00b7 lift screen");
      } },
    { re: /(water cut|watercut|wc\b|water percentage|how much water)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> final water cut is <span class='num'>" + pct(w.wc_last, 2) + "</span>. " +
          "Water produced over the well's life: <span class='num'>" + num(w.water, 0) + "</span> bbl, against " +
          num(w.oil, 0) + " bbl of oil \u2014 a water/oil ratio of about " + num(w.water / (w.oil || 1), 2) + "." +
          srcNote(SRC_DATA + " \u00b7 water cut");
      } },
    { re: /(gor|gas oil ratio|gas-oil ratio|gas rate|how much gas)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> final produced GOR is <span class='num'>" + num(w.gor_last, 1) + "</span> scf/bbl. " +
          "Total gas <span class='num'>" + num(w.gas, 0) + "</span> scf. A GOR that stays near 160\u2013170 across the field is consistent with " +
          "black oil releasing solution gas as pressure falls, rather than a gas-cap or condensate system." +
          srcNote(SRC_DATA + " \u00b7 GOR");
      } },
    { re: /(peak|maximum|highest rate|best rate|top rate)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> peaked at <span class='num'>" + num(w.peak, 2) + "</span> bbl/d of oil on <b>" + w.peak_date + "</b>." +
          srcNote(SRC_DATA + " \u00b7 peak rate");
      } },
    { re: /(how many (rows|days|records)|row count|days of data|history|length of record)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> has <span class='num'>" + num(w.n) + "</span> daily rows from " + w.start + " to " + w.end + ", " +
          "with " + num(w.zero_days) + " zero-rate days (" + pct(w.zero_days / (w.n || 1), 1) + ") and " + pct(w.onstream, 1) + " of days on stream." +
          srcNote(SRC_DATA + " \u00b7 row count");
      } },
    { re: /(start|end|first|last|when did.*(start|begin|produce)|date range|period)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> produces from " + w.start + " to " + w.end + "." + srcNote(SRC_DATA + " \u00b7 date range");
      } },
    { re: /(bhp|bottom.?hole|pressure|reservoir pressure|pb\b|bubble)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> has <span class='num'>" + num(w.bhp_n) + "</span> bottom-hole-pressure readings out of " + num(w.n) + " rows " +
          "(" + pct(w.bhp_n / (w.n || 1), 1) + " coverage). Field-wide, BHP and downhole temperature are missing on <b>27.1%</b> of rows." +
          "<br><br>Bubble point is not a measured column in Volve \u2014 the dashboard estimates it with the Standing correlation from the well's own GOR at an assumed 35\u00b0 API and 0.8 gas SG." +
          srcNote(SRC_DATA + " \u00b7 pressure coverage + data quality");
      } },
    { re: /(on ?stream|uptime|availability|downtime|shut.?in|zero rate|not producing)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> is on stream " + pct(w.onstream, 1) + " of recorded days, with <span class='num'>" + num(w.zero_days) + "</span> zero-rate days." +
          "<br><br>Zero-rate days matter for the ML: they are real operational stops (workovers, shut-ins), not decline. A na\u00efve model that treats them as decline learns the wrong thing." +
          srcNote(SRC_DATA + " \u00b7 on-stream fraction");
      } },
    { re: /(oil|cumulative|produced|total|how much)/, fn: function (w) {
        return "<b>" + esc(w.id) + "</b> produced <span class='num'>" + num(w.oil, 0) + "</span> bbl of oil \u2014 " +
          pct(w.oil / (FIELD ? FIELD.oil : w.oil), 1) + " of the field total of " + num(FIELD ? FIELD.oil : 0, 0) + " bbl." +
          srcNote(SRC_DATA + " \u00b7 cumulative oil");
      } }
  ];

  function wellAnswer(q, w) {
    for (var i = 0; i < WELL_RULES.length; i++) {
      if (WELL_RULES[i].re.test(q)) return WELL_RULES[i].fn(w);
    }
    return profile(w) + srcNote(SRC_DATA + " \u00b7 well profile");
  }

  /* --------------------------------------------------- aggregate (no well) */
  var AGG_RULES = [
    /* Topic-specific rules come FIRST. A generic "compare" must not swallow a
       question that is really about lift, Arps or data quality. */
    { re: /(how accurate|accuracy|model quality|how good|r2|r\u00b2|rmse|mae|auc|precision|recall|f1|confusion|classifier|which model|best model|model comparison|metrics)/, fn: function () {
        return metricsBlock() +
          "<b>Regression (oil-rate forecast, hold-out):</b> HistGradientBoosting MAE <span class='num'>207.11</span> / R\u00b2 <span class='num'>\u22120.355</span>; " +
          "Chronos-Bolt MAE <span class='num'>275.04</span> / R\u00b2 <span class='num'>\u22121.339</span>; " +
          "Arps MAE <span class='num'>301.68</span> / R\u00b2 <span class='num'>\u22121.506</span>; " +
          "persistence MAE <span class='num'>388.97</span> / R\u00b2 <span class='num'>\u22122.997</span>." +
          "<br><br><b>Every R\u00b2 is negative</b>, which means no model beats simply predicting the hold-out mean. The ML is not yet better than the engineering baseline on this data." +
          srcNote("Metrics from reports/arps_comparison/arps_model_comparison_metrics.csv and the dashboard's classifier block");
      } },
    { re: /\b(lift|pump|pumps|esp|gas lift|rod|rods|pcp|plunger|hydraulic|jet|artificial)\b/, fn: function () {
        var rows = WELLS.map(function (w) {
          var c = (w.screen && w.screen.cands) ? w.screen.cands : [];
          var elig = c.filter(function (x) { return x.s === "eligible"; }).map(function (x) { return x.m; });
          var cond = c.filter(function (x) { return x.s === "conditional"; }).map(function (x) { return x.m; });
          var miss = [];
          c.forEach(function (x) { (x.mis || []).forEach(function (m) { if (miss.indexOf(m) < 0) miss.push(m); }); });
          return "<li><b>" + esc(w.id) + "</b> \u2014 " +
            (elig.length ? "<span class='good'>eligible: " + esc(elig.join(", ")) + "</span>" : "no method fully eligible") +
            (cond.length ? "; conditional: " + esc(cond.join(", ")) : "") +
            (miss.length ? "; blocked by missing <b>" + esc(miss.join(", ")) + "</b>" : "") + "</li>";
        }).join("");
        return "Lift screening across all six wells:<ul>" + rows + "</ul>" +
          "<b>No well gets a definitive recommendation</b>, because injection-gas supply, power and rod-pump access are not in the dataset. A missing constraint stays <i>unknown</i>, never silently treated as \u201cpassed\u201d." +
          srcNote(SRC_DATA + " \u00b7 lift screen");
      } },
    { re: /(missing|data quality|quality|gap|null|coverage|incomplete)/, fn: function () {
        var q = (D && D.quality && D.quality.volve) ? D.quality.volve : null;
        if (!q) return null;
        var rows = q.cols.map(function (c) {
          return "<li><b>" + esc(c.c) + "</b> \u2014 " + (c.miss ? pct(c.miss / 100, 1) + " missing" : "complete") + "</li>";
        }).join("");
        return "Data quality on the Volve table (" + num(q.rows) + " rows):<ul>" + rows + "</ul>" +
          "<li><b>lift_status</b> \u2014 " + esc(q.lift_status) + "</li>" +
          "<li><b>bubble_point</b> \u2014 " + esc(q.bubble_point) + "</li>" +
          "<li><b>dew_point</b> \u2014 " + esc(q.dew_point) + "</li>" +
          "<li><b>Duplicate rows</b> \u2014 " + num(q.dupes) + "</li>" +
          "The missing lift labels are the project's central limitation: without dated natural-flow\u2192lift records, no classifier can be trained on Volve itself." +
          srcNote(SRC_DATA + " \u00b7 data-quality panel");
      } },
    { re: /(arps|decline|fit|qi|di\b)/, fn: function () {
        var rows = WELLS.map(function (w) {
          return "<li><b>" + esc(w.id) + "</b> \u2014 " + (w.arps ? esc(w.arps.type) + ", q<sub>i</sub> " + num(w.arps.qi, 0) + ", D<sub>i</sub> " + num(w.arps.di, 5) + ", AICc " + num(w.arps.aicc, 1) : "no fit") + "</li>";
        }).join("");
        return "Arps fits per well:<ul>" + rows + "</ul>" +
          "AICc compares the three Arps forms on the same history \u2014 lower is better. A hyperbolic or harmonic fit with a steep D<sub>i</sub> usually means the well has not settled into a stable decline yet." +
          srcNote(SRC_DATA + " \u00b7 Arps fits");
      } },
    { re: /(which well|best well|worst well|top well|most oil|highest oil|rank|ranking|compare|breakdown|contribution|share)/, fn: function () {
        var ws = WELLS.slice().sort(function (a, b) { return b.oil - a.oil; });
        var rows = ws.map(function (w, i) {
          return "<li>" + (i + 1) + ". <b>" + esc(w.id) + "</b> \u2014 <span class='num'>" + num(w.oil, 0) + "</span> bbl (" +
            pct(w.oil / (FIELD ? FIELD.oil : w.oil), 1) + " of field)</li>";
        }).join("");
        var top2 = ws[0].oil + ws[1].oil;
        return "By cumulative oil:<ul>" + rows + "</ul>" +
          "The top two wells account for <b>" + pct(top2 / (FIELD ? FIELD.oil : top2), 1) + "</b> of all oil \u2014 the field is carried by two wells, not spread evenly." +
          srcNote(SRC_DATA + " \u00b7 well contribution");
      } },
    { re: /(economic limit|when.*(stop|die|cease)|trigger|forecast|which wells.*(past|beyond|below)|remaining life)/, fn: function () {
        var ws = WELLS.filter(function (w) { return w.arps && w.arps.trigger; })
          .sort(function (a, b) { return a.arps.trigger.d < b.arps.trigger.d ? -1 : 1; });
        var rows = ws.map(function (w) {
          return "<li><b>" + esc(w.id) + "</b> \u2014 " + mon(w.arps.trigger.d) + " (" + num(w.arps.trigger.q, 1) + " bbl/d)</li>";
        }).join("");
        var none = WELLS.filter(function (w) { return !w.arps || !w.arps.trigger; })
          .map(function (w) { return w.id; });
        return "Forecast month each well crosses the <b>100 bbl/d</b> economic limit, earliest first:<ul>" + rows + "</ul>" +
          (none.length ? "<b>" + esc(none.join(", ")) + "</b> has no crossing (no fit, or the fit stays above the limit)." : "") +
          "Wells whose date is already past are the ones that would need artificial lift first. These are trend extrapolations, not forecasts of operations." +
          srcNote(SRC_DATA + " \u00b7 Arps trigger ranking");
      } },
    { re: /(how many wells|number of wells|well count)/, fn: function () {
        return "The Volve dataset has <b>" + WELLS.length + "</b> producing wells, " + num(FIELD ? FIELD.rows : 0) + " daily rows in total." +
          srcNote(SRC_DATA);
      } },
    { re: /(total oil|cumulative oil|field oil|all the oil|how much oil.*(field|total))/, fn: function () {
        return "Field total: <span class='num'>" + num(FIELD.oil, 0) + "</span> bbl oil, " + num(FIELD.gas, 0) + " scf gas, " + num(FIELD.water, 0) + " bbl water." +
          srcNote(SRC_DATA);
      } },
    { re: /(water cut|watercut|wc\b).*(field|trend|rise|change|increase)|(field|trend).*(water cut)/, fn: function () {
        return "Field water cut ran from <b>" + pct(FIELD.wc_first, 2) + "</b> at the start to <b>" + pct(FIELD.wc_last, 2) + "</b> by " + FIELD.end + "." +
          "<br><br>That is the single most important number on the dashboard: the field did not decline because oil ran out, it declined because water took over the produced stream." +
          srcNote(SRC_DATA + " \u00b7 field water cut");
      } },
    { re: /(peak|highest|maximum).*(field|production)/, fn: function () {
        return "Field peak was <span class='num'>" + num(FIELD.peak, 2) + "</span> bbl/d on <b>" + FIELD.peak_date + "</b>, from <b>" + esc(FIELD.peak_well) + "</b>." +
          srcNote(SRC_DATA);
      } },
    { re: /(date range|period|when|start|end|years)/, fn: function () {
        return "The Volve record runs <b>" + FIELD.start + "</b> to <b>" + FIELD.end + "</b> \u2014 about 8.6 years, " + num(FIELD.rows) + " daily rows." +
          srcNote(SRC_DATA);
      } },
    { re: /(missing|data quality|quality|gap|null|coverage|incomplete)/, fn: function () {
        var q = (D && D.quality && D.quality.volve) ? D.quality.volve : null;
        if (!q) return null;
        var rows = q.cols.map(function (c) {
          return "<li><b>" + esc(c.c) + "</b> \u2014 " + (c.miss ? pct(c.miss / 100, 1) + " missing" : "complete") + "</li>";
        }).join("");
        return "Data quality on the Volve table (" + num(q.rows) + " rows):<ul>" + rows + "</ul>" +
          "<li><b>lift_status</b> \u2014 " + esc(q.lift_status) + "</li>" +
          "<li><b>bubble_point</b> \u2014 " + esc(q.bubble_point) + "</li>" +
          "<li><b>dew_point</b> \u2014 " + esc(q.dew_point) + "</li>" +
          "<li><b>Duplicate rows</b> \u2014 " + num(q.dupes) + "</li>" +
          "The missing lift labels are the project's central limitation: without dated natural-flow\u2192lift records, no classifier can be trained on Volve itself." +
          srcNote(SRC_DATA + " \u00b7 data-quality panel");
      } },
  ];

  function aggAnswer(q) {
    for (var i = 0; i < AGG_RULES.length; i++) {
      if (AGG_RULES[i].re.test(q)) {
        var r = AGG_RULES[i].fn();
        if (r) return r;
      }
    }
    return null;
  }

  var AGG_HINT = /(which well|best|worst|rank|compare|total|field|all wells|breakdown|contribution|missing|data quality|how many wells|overall|across|accurate|accuracy|model|metric|r2|rmse|mae|auc|precision|recall|f1|classifier|confusion)/;

  /* Public: deterministic answer from the dashboard's own data, or null. */
  function answerFromData(q) {
    if (!D || !WELLS.length) return null;
    var w = findWell(q);
    if (w) return { html: wellAnswer(q, w), src: "data", well: w.id };
    if (AGG_HINT.test(q)) {
      var a = aggAnswer(q);
      if (a) return { html: a, src: "data" };
    }
    return null;
  }

  /* --------------------------------------------------------- model metrics */
  function metricsBlock() {
    if (!D || !D.synthetic || !D.synthetic.metrics) return "";
    var m = D.synthetic.metrics, c = D.synthetic.confusion;
    return "<ul>" +
      "<li>Hold-out split: <b>" + num(m.n_train) + "</b> training examples from " + num(m.train_wells) + " wells, <b>" + num(m.n_test) + "</b> test examples from " + num(m.test_wells) + " wells (grouped by well, so no well leaks across the split).</li>" +
      "<li>Classifier (lift active / not, 6-month horizon): AUC <span class='num'>" + num(m.auc, 3) + "</span>, accuracy <span class='num'>" + num(m.accuracy * 100, 1) + "%</span>, precision <span class='num'>" + num(m.precision, 3) + "</span>, recall <span class='num'>" + num(m.recall, 3) + "</span>, F1 <span class='num'>" + num(m.f1, 3) + "</span>.</li>" +
      "<li>Confusion matrix: TN " + num(c.tn) + ", FP " + num(c.fp) + ", FN " + num(c.fn) + ", TP " + num(c.tp) + ". Positive rate is only " + pct(m.pos_rate, 1) + ".</li>" +
      "<li><b>The 92.9% accuracy is a trap:</b> always predicting \u201cno lift\u201d scores " + pct(1 - m.pos_rate, 1) + ", which is <i>better</i>. Accuracy is misleading on imbalanced data \u2014 that is exactly why precision, recall and F1 are reported.</li>" +
      "</ul>";
  }

  /* ---------------------------------------------------------- LLM grounding */
  function factsBlock(q) {
    var L = [];
    L.push("FIELD (Volve, from data/dashboard_data.js \u2014 exact values):");
    L.push("rows=" + FIELD.rows + "; wells=" + FIELD.wells + "; period=" + FIELD.start + " to " + FIELD.end +
      "; oil_bbl=" + FIELD.oil.toFixed(2) + "; gas_scf=" + FIELD.gas.toFixed(2) + "; water_bbl=" + FIELD.water.toFixed(2) +
      "; peak_bbl_d=" + FIELD.peak.toFixed(2) + " on " + FIELD.peak_date + " from " + FIELD.peak_well +
      "; water_cut_start=" + (FIELD.wc_first * 100).toFixed(2) + "%; water_cut_end=" + (FIELD.wc_last * 100).toFixed(2) +
      "%; gor=" + FIELD.gor + "; onstream=" + (FIELD.onstream * 100).toFixed(1) + "%; zero_rate_days=" + FIELD.zero_days +
      "; economic_limit=100 bbl/d");
    L.push("");
    L.push("WELLS:");
    WELLS.forEach(function (w) {
      var a = w.arps;
      L.push("- " + w.id + ": rows=" + w.n + " " + w.start + ".." + w.end +
        "; oil=" + w.oil.toFixed(2) + "; gas=" + w.gas.toFixed(2) + "; water=" + w.water.toFixed(2) +
        "; peak=" + w.peak.toFixed(2) + " on " + w.peak_date +
        "; wc_last=" + (w.wc_last * 100).toFixed(2) + "%; gor_last=" + w.gor_last +
        "; onstream=" + (w.onstream * 100).toFixed(1) + "%; zero_days=" + w.zero_days +
        "; bhp_readings=" + w.bhp_n + "; liq_last=" + w.liq_last +
        "; arps=" + (a ? a.type + " qi=" + a.qi.toFixed(2) + " di=" + a.di.toFixed(5) + (a.b !== undefined ? " b=" + a.b : "") +
          " aicc=" + a.aicc.toFixed(2) + " n=" + a.n + " trigger=" + (a.trigger ? a.trigger.d : "none") : "NONE (too little data)") +
        "; duty=" + (w.screen ? w.screen.duty : "?") + "; free_gas=" + (w.screen ? w.screen.free_gas : "?"));
    });
    L.push("");
    L.push("MODEL METRICS (hold-out, one split, one field):");
    L.push("HistGradientBoosting recursive: MAE 207.11, RMSE 261.55, R2 -0.3549");
    L.push("Chronos-Bolt-Small (median): MAE 275.04, RMSE 343.65, R2 -1.3392");
    L.push("Arps Exponential: MAE 301.68, RMSE 355.72, R2 -1.5063 (qi 7712.95, di 0.047890/mo, 82 monthly points, AICc -132.49)");
    L.push("Persistence: MAE 388.97, RMSE 449.20, R2 -2.9967");
    L.push("Chronos-2 nonnegative: MAE 387.52, RMSE 446.67, R2 -2.9519");
    L.push("Chronos-2 raw: MAE 507.10, RMSE 526.06, R2 -4.4814");
    if (D.synthetic && D.synthetic.metrics) {
      var m = D.synthetic.metrics, c = D.synthetic.confusion;
      L.push("Classifier: AUC " + m.auc + ", accuracy " + (m.accuracy * 100).toFixed(1) + "%, precision " + m.precision +
        ", recall " + m.recall + ", F1 " + m.f1 + "; n_train " + m.n_train + " (" + m.train_wells + " wells), n_test " +
        m.n_test + " (" + m.test_wells + " wells); positive rate " + (m.pos_rate * 100).toFixed(1) + "%; confusion tn=" +
        c.tn + " fp=" + c.fp + " fn=" + c.fn + " tp=" + c.tp);
      L.push("Always-predict-no-lift baseline accuracy: " + ((1 - m.pos_rate) * 100).toFixed(1) + "% \u2014 HIGHER than the model's 92.9%. Say so if asked.");
    }
    L.push("");
    L.push("DATA QUALITY (Volve): bhp and downhole_temperature missing 27.1%; wellhead_pressure 3.1%; choke 2.6%; " +
      "oil/gas/water/on_stream_hours complete; 0 duplicate rows; 1144 zero-rate days. " +
      "lift_status, bubble_point_pressure and dew_point_pressure are ABSENT from Volve entirely.");
    L.push("Bubble point in Volve is estimated with the Standing correlation (API 35, gas SG 0.8), not measured. Dew point does not apply: Volve is black oil, not a retrograde condensate.");

    var w = findWell(q);
    if (w) {
      L.push("");
      L.push("THE QUESTION NAMES THIS WELL: " + w.id);
      if (w.screen && w.screen.cands) {
        L.push("Lift candidates: " + w.screen.cands.map(function (c) {
          return c.m + "=" + c.s + (c.mis && c.mis.length ? "(unknown: " + c.mis.join("/") + ")" : "");
        }).join("; "));
      }
    }
    return L.join("\n");
  }

  var SYSTEM_PROMPT =
    "You are the assistant built into a petroleum-engineering dashboard called Lift Window, a student project " +
    "by five Petroleum Engineering students at the University of Mines and Technology (UMaT), Tarkwa, Ghana. " +
    "It studies the Equinor Volve field: Arps decline curves, an economic-limit forecast, an artificial-lift " +
    "screen, a machine-learning comparison, and a 3D solution-gas-drive view.\n\n" +
    "RULES, and they are strict:\n" +
    "1. Use ONLY the numbers in the REFERENCE block the user supplies. Never invent, round-from-memory, or extrapolate a figure.\n" +
    "2. If the reference does not contain the answer, say plainly that it is not in the dashboard. Do not guess.\n" +
    "3. Be honest about model quality. All six regression R\u00b2 values are NEGATIVE \u2014 no model beats the hold-out mean. " +
    "The classifier's 92.9% accuracy is worse than always predicting \u201cno lift\u201d (96.1%). Never present these as good results.\n" +
    "4. Keep answers to 2\u20134 short paragraphs or a short bulleted list. This is a narrow chat panel, not a document.\n" +
    "5. Plain English. Explain jargon the first time. Assume the reader is technical but new to petroleum engineering.\n" +
    "6. If a question is outside petroleum engineering and this dashboard, answer briefly and note that it is outside the project's scope.\n" +
    "7. Never claim to have taken an action, run code, or looked something up that you did not.\n" +
    "8. Do not use markdown headings or tables. Short paragraphs and simple dashes are fine.";

  /* --------------------------------------------------------------- LLM call */
  function timeoutFetch(url, opts, ms) {
    if (typeof AbortController === "undefined") return fetch(url, opts);
    var ctl = new AbortController();
    var t = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 45000);
    opts = opts || {};
    opts.signal = ctl.signal;
    return fetch(url, opts).then(function (r) { clearTimeout(t); return r; },
      function (e) { clearTimeout(t); throw e; });
  }

  function httpErr(status, body) {
    var e = new Error("HTTP " + status);
    e.status = status;
    e.body = body || "";
    return e;
  }

  function callLLM(userText, cfg) {
    var p = activeProvider(cfg);
    if (!p) return Promise.reject({ code: "noprovider" });
    if (!cfg.key) return Promise.reject({ code: "nokey" });
    var model = cfg.model || p.model;
    if (!model) return Promise.reject({ code: "nomodel" });

    if (p.kind === "gemini") {
      var url = p.base + "/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(cfg.key);
      return timeoutFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: userText }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 900 }
        })
      }).then(function (r) {
        return r.text().then(function (t) {
          if (!r.ok) throw httpErr(r.status, t);
          var j = JSON.parse(t);
          var cand = (j.candidates && j.candidates[0]) || null;
          var parts = cand && cand.content && cand.content.parts ? cand.content.parts : [];
          var out = parts.map(function (x) { return x.text || ""; }).join("").trim();
          if (!out) throw new Error("empty");
          return out;
        });
      });
    }

    /* OpenAI-compatible: groq, openrouter, cerebras, mistral, openai */
    return timeoutFetch(p.base + "/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + cfg.key
      },
      body: JSON.stringify({
        model: model,
        temperature: 0.2,
        max_tokens: 900,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userText }
        ]
      })
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw httpErr(r.status, t);
        var j = JSON.parse(t);
        var out = j && j.choices && j.choices[0] && j.choices[0].message
          ? String(j.choices[0].message.content || "").trim() : "";
        if (!out) throw new Error("empty");
        return out;
      });
    });
  }

  /* Ask the provider which models the key can actually use. */
  function listModels(cfg) {
    var p = activeProvider(cfg);
    if (!p) return Promise.reject({ code: "noprovider" });
    if (!cfg.key) return Promise.reject({ code: "nokey" });

    if (p.kind === "gemini") {
      return timeoutFetch(p.base + "/models?key=" + encodeURIComponent(cfg.key) + "&pageSize=200", {}, 20000)
        .then(function (r) { return r.text().then(function (t) {
          if (!r.ok) throw httpErr(r.status, t);
          var j = JSON.parse(t);
          return (j.models || [])
            .filter(function (m) { return (m.supportedGenerationMethods || []).indexOf("generateContent") >= 0; })
            .map(function (m) { return String(m.name || "").replace(/^models\//, ""); })
            .filter(function (n) { return n && n.indexOf("embed") < 0 && n.indexOf("aqa") < 0; });
        }); });
    }
    return timeoutFetch(p.base + "/models", { headers: { "Authorization": "Bearer " + cfg.key } }, 20000)
      .then(function (r) { return r.text().then(function (t) {
        if (!r.ok) throw httpErr(r.status, t);
        var j = JSON.parse(t);
        var arr = j.data || j.models || [];
        var ids = arr.map(function (m) { return m.id || m.name || ""; }).filter(Boolean);
        return ids.sort();
      }); });
  }

  /* --------------------------------------------------- keyless web (Wikipedia) */
  function wikiSearch(q) {
    var base = "https://en.wikipedia.org";
    var term = String(q)
      .replace(/[?]/g, " ")
      .replace(/\b(what|who|is|are|the|a|an|how|does|do|why|when|where|explain|define|meaning|of|in|to|for|tell|me|about|and|can|you|please|give)\b/gi, " ")
      .replace(/\s+/g, " ").trim();
    if (!term) return Promise.resolve(null);

    var osUrl = base + "/w/api.php?action=opensearch&format=json&origin=*&limit=4&namespace=0&search=" + encodeURIComponent(term);
    return timeoutFetch(osUrl, {}, 12000).then(function (r) {
      if (!r.ok) return null;
      return r.json();
    }).then(function (j) {
      if (!j || !j[1] || !j[1].length) return null;
      var title = j[1][0];
      return timeoutFetch(base + "/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")), {}, 12000)
        .then(function (r2) { return r2.ok ? r2.json() : null; })
        .then(function (s) {
          if (!s || !s.extract) return null;
          return {
            title: s.title || title,
            extract: s.extract,
            url: (s.content_urls && s.content_urls.desktop && s.content_urls.desktop.page) ||
                 (base + "/wiki/" + encodeURIComponent(title.replace(/ /g, "_")))
          };
        });
    }).catch(function () { return null; });
  }

  function wikiHtml(w) {
    return "<b>" + esc(w.title) + "</b><br>" + esc(w.extract) +
      "<span class='src'>From Wikipedia \u2014 <a href='" + esc(w.url) + "' target='_blank' rel='noopener noreferrer'>read the full article</a>. " +
      "This is a web search result, not an answer from the dashboard's own data.</span>";
  }

  /* ------------------------------------------------------------- main entry */
  /* Returns a promise of {html, src, note?} */
  function ask(q, opts) {
    opts = opts || {};
    var question = String(q || "").trim();
    if (!question) return Promise.resolve({ html: null, src: "none" });

    var KB = window.AIKB || null;
    var kb = (KB && KB.ask) ? KB.ask(question) : null;

    /* 1 — deterministic data answer. Never wrong, so it wins over everything. */
    var dataAns = answerFromData(question);
    if (dataAns && !opts.forceLLM) {
      return Promise.resolve({ html: dataAns.html, src: "data" });
    }

    var cfg = loadCfg();
    var provider = activeProvider(cfg);

    /* 2 — a real model, when the user has supplied a key. */
    if (provider && cfg.key) {
      var ref = [];
      ref.push("=== REFERENCE ===");
      ref.push(factsBlock(question));
      if (kb && kb.matched) {
        ref.push("");
        ref.push("=== THE DASHBOARD'S OWN WRITTEN ANSWER TO THIS QUESTION ===");
        ref.push(strip(kb.html));
      }
      ref.push("");
      ref.push("=== USER QUESTION ===");
      ref.push(question);

      var wikiP = /(who|when|history|origin|compare|vs|versus|definition|define|meaning|other|world|latest|news)/i.test(question)
        ? wikiSearch(question) : Promise.resolve(null);

      return wikiP.then(function (wk) {
        if (wk) {
          ref.splice(ref.length - 2, 0, "=== WIKIPEDIA CONTEXT (use only if relevant) ===", wk.title + ": " + wk.extract, "");
        }
        var userText = ref.join("\n");
        return callLLM(userText, cfg).then(function (txt) {
          return {
            html: esc(txt).replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>") +
              "<span class='src'>" + esc(provider.label) + " \u00b7 " + esc(cfg.model || provider.model) +
              " \u00b7 grounded on the dashboard's own data</span>",
            src: "llm"
          };
        });
      }).catch(function (err) {
        /* 3 — the model failed; fall back and SAY SO. */
        var why = "The model call failed";
        if (err && err.status === 401) why = "That API key was rejected (401) \u2014 check it in settings";
        else if (err && err.status === 403) why = "That key is not allowed to use this model (403)";
        else if (err && err.status === 429) why = "Rate limit or daily quota reached (429) \u2014 try again later or switch provider";
        else if (err && err.status === 404) why = "Model not found (404) \u2014 open settings and load the model list";
        else if (err && err.status === 400) why = "The provider rejected the request (400) \u2014 the key or model may be wrong";
        else if (err && err.name === "AbortError") why = "The request timed out";
        else if (err && err.code === "nokey") why = "No API key is set";
        else if (err && (err.message === "Failed to fetch" || err.name === "TypeError")) why = "No internet connection";

        if (kb && kb.matched) {
          return { html: kb.html + "<span class='src'>" + esc(why) + " \u2014 answered from Repository AI instead.</span>", src: "kb" };
        }
        return wikiSearch(question).then(function (wk) {
          if (wk) return { html: wikiHtml(wk) + "<span class='src'>" + esc(why) + " \u2014 found this on the web instead.</span>", src: "wiki" };
          return {
            html: "<span class='dunno'>I could not answer that.</span> " + esc(why) +
              ", and Repository AI does not cover it either. Rather than invent something, I would rather say so." +
              "<span class='src'>No answer given rather than a guess.</span>",
            src: "none"
          };
        });
      });
    }

    /* 4 — no key. Knowledge base first, then the web. */
    if (kb && kb.matched) return Promise.resolve({ html: kb.html, src: "kb" });

    return wikiSearch(question).then(function (wk) {
      if (wk) return { html: wikiHtml(wk), src: "wiki" };
      return {
        html: "<span class='dunno'>I don't know that one.</span> " +
          "Without an API key I answer from <b>Repository AI</b> \u2014 a built-in knowledge base about this dashboard \u2014 plus a Wikipedia search. " +
          "Neither covered your question, and I would rather say so than invent an answer." +
          "<br><br>You can add a free API key in <b>Settings</b> (the gear icon above) to ask freely-phrased questions." +
          "<span class='src'>No answer given rather than a guess.</span>",
        src: "none"
      };
    });
  }

  /* ---------------------------------------------------------------- exports */
  return {
    ask: ask,
    metricsBlock: metricsBlock,
    PROVIDERS: PROVIDERS,
    loadCfg: loadCfg,
    saveCfg: saveCfg,
    clearCfg: clearCfg,
    hasKey: hasKey,
    modeLabel: modeLabel,
    activeProvider: activeProvider,
    listModels: listModels,
    wikiSearch: wikiSearch,
    answerFromData: answerFromData,
    factsBlock: factsBlock,
    _wells: WELLS.length
  };
})();
