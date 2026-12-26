var TYPE_TEXTS = [
  "The quick brown fox jumps over the lazy dog while the evening sun slowly fades behind the quiet hills and the first stars begin to appear.",
  "Typing well is less about speed and more about rhythm. Keep your hands relaxed, look at the screen, and let each finger find its own key.",
  "A good habit is built one small session at a time. Sit up straight, breathe slowly, and focus on accuracy before you chase a higher score.",
  "The old library smelled of paper and rain. She opened a worn notebook and wrote a single line, then smiled at how simple it felt.",
  "Most mistakes happen when we rush. Slow down for a moment, notice the pattern, and your fingers will soon move faster without any extra effort.",
  "Clear water ran between smooth stones, carrying fallen leaves past the wooden bridge and into the wide, bright lake beyond the trees.",
  "Practice does not have to be perfect to be useful. Every honest attempt teaches your hands something new about timing and control.",
  "Every great journey begins with a single step, and every difficult skill becomes easier with patient, steady, and deliberate repetition.",
  "Good software feels calm and simple on the surface, even when the work behind it is complex, careful, and full of small decisions.",
  "The train left the station at dawn, rolling past empty fields and sleepy towns while passengers watched the sky turn from gray to gold."
];

function calculateTypingStats(typed, text) {
  var correct = 0;
  var incorrect = 0;
  var length = typed.length;

  for (var i = 0; i < length; i++) {
    if (typed.charAt(i) === text.charAt(i)) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  }

  var total = correct + incorrect;
  var accuracy = total > 0 ? (correct / total) * 100 : 100;

  return {
    correct: correct,
    incorrect: incorrect,
    total: total,
    accuracy: accuracy
  };
}

function computeWpm(correctChars, elapsedMs) {
  if (!(elapsedMs > 0)) return 0;
  return (correctChars / 5) / (elapsedMs / 60000);
}

function computeRawWpm(totalChars, elapsedMs) {
  if (!(elapsedMs > 0)) return 0;
  return (totalChars / 5) / (elapsedMs / 60000);
}

function computeCps(totalClicks, durationSec) {
  if (!(durationSec > 0)) return 0;
  return totalClicks / durationSec;
}

function computeHighestCps(clickTimes, durationMs) {
  if (!clickTimes || !clickTimes.length || !(durationMs > 0)) return 0;

  var start = clickTimes[0];
  var times = clickTimes.map(function (t) {
    return t - start;
  }).filter(function (t) {
    return t >= 0 && t < durationMs;
  }).sort(function (a, b) {
    return a - b;
  });

  var best = 0;
  var left = 0;
  for (var right = 0; right < times.length; right++) {
    while (times[right] - times[left] >= 1000) {
      left += 1;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

function summarizeActivity(list) {
  var typingCount = 0;
  var clickCount = 0;
  var bestWpm = null;
  var bestCps = null;
  var lastTyping = null;
  var lastClick = null;

  var lastTypingTime = -Infinity;
  var lastClickTime = -Infinity;

  (Array.isArray(list) ? list : []).forEach(function (item) {
    if (!item || typeof item !== "object") return;
    var time = item.at ? Date.parse(item.at) : NaN;
    if (isNaN(time)) time = -Infinity;

    if (item.type === "click") {
      clickCount += 1;
      if (typeof item.cps === "number" && isFinite(item.cps)) {
        bestCps = bestCps === null ? item.cps : Math.max(bestCps, item.cps);
      }
      if (!lastClick || time > lastClickTime) {
        lastClick = item;
        lastClickTime = time;
      }
      return;
    }

    if (item.type === "typing") {
      typingCount += 1;
      if (typeof item.wpm === "number" && isFinite(item.wpm)) {
        bestWpm = bestWpm === null ? item.wpm : Math.max(bestWpm, item.wpm);
      }
      if (!lastTyping || time > lastTypingTime) {
        lastTyping = item;
        lastTypingTime = time;
      }
    }
  });

  return {
    sessions: typingCount + clickCount,
    typingSessions: typingCount,
    clickSessions: clickCount,
    bestWpm: bestWpm,
    bestCps: bestCps,
    lastWpm: lastTyping ? lastTyping.wpm : null,
    lastAccuracy: lastTyping ? lastTyping.accuracy : null,
    lastCps: lastClick ? lastClick.cps : null,
    lastClicks: lastClick ? lastClick.clicks : null
  };
}

function computeStreak(activity, now) {
  var days = {};
  var keyOf = function (date) {
    return date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
  };

  (Array.isArray(activity) ? activity : []).forEach(function (item) {
    var time = item && item.at ? Date.parse(item.at) : NaN;
    if (isNaN(time)) return;
    days[keyOf(new Date(time))] = true;
  });

  var today = now instanceof Date ? now : new Date();
  var cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (!days[keyOf(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days[keyOf(cursor)]) return 0;
  }

  var streak = 0;
  while (days[keyOf(cursor)]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeStatistics(activity) {
  var list = Array.isArray(activity) ? activity : [];
  var stats = {
    total: 0,
    typingSessions: 0,
    clickSessions: 0,
    bestWpm: null,
    avgWpm: null,
    bestCps: null,
    avgCps: null,
    totalChars: 0,
    totalClicks: 0
  };

  var wpmSum = 0;
  var cpsSum = 0;

  list.forEach(function (item) {
    if (!item || typeof item !== "object") return;

    if (item.type === "click") {
      stats.clickSessions += 1;
      if (typeof item.clicks === "number" && isFinite(item.clicks)) {
        stats.totalClicks += item.clicks;
      }
      if (typeof item.cps === "number" && isFinite(item.cps)) {
        cpsSum += item.cps;
        stats.bestCps = stats.bestCps === null ? item.cps : Math.max(stats.bestCps, item.cps);
      }
      return;
    }

    if (item.type === "typing" || typeof item.wpm === "number") {
      stats.typingSessions += 1;
      if (typeof item.total === "number" && isFinite(item.total)) {
        stats.totalChars += item.total;
      } else if (typeof item.correct === "number" && typeof item.incorrect === "number") {
        stats.totalChars += item.correct + item.incorrect;
      }
      if (typeof item.wpm === "number" && isFinite(item.wpm)) {
        wpmSum += item.wpm;
        stats.bestWpm = stats.bestWpm === null ? item.wpm : Math.max(stats.bestWpm, item.wpm);
      }
    }
  });

  stats.total = stats.typingSessions + stats.clickSessions;

  if (stats.typingSessions > 0) {
    stats.avgWpm = Math.round((wpmSum / stats.typingSessions) * 10) / 10;
  }
  if (stats.clickSessions > 0) {
    stats.avgCps = Math.round((cpsSum / stats.clickSessions) * 100) / 100;
  }

  return stats;
}

if (typeof document !== "undefined") {
  (function () {
    "use strict";

    var STORAGE_KEY = "horizonx-clicktype-state";
    var THEME_KEY = "horizonx-clicktype-theme";
    var DURATION_KEY = "horizonx-clicktype-duration";
    var CLICK_DURATION_KEY = "horizonx-clicktype-click-duration";
    var VALID_DURATIONS = [15, 30, 60];
    var VALID_CLICK_DURATIONS = [5, 10, 15, 30];
    var MIN_TEXT_LENGTH = 380;
    var APPEND_THRESHOLD = 40;
    var MAX_HISTORY = 100;

    var defaultState = {
      sessions: 0,
      typingSessions: 0,
      clickSessions: 0,
      bestWpm: null,
      lastWpm: null,
      lastAccuracy: null,
      bestCps: null,
      lastCps: null,
      lastClicks: null,
      activity: []
    };

    var state = loadState();

    var el = {
      sidebar: document.getElementById("sidebar"),
      overlay: document.getElementById("overlay"),
      menuBtn: document.getElementById("menuBtn"),
      themeBtn: document.getElementById("themeBtn"),
      quickStartBtn: document.getElementById("quickStartBtn"),
      resetBtn: document.getElementById("resetBtn"),
      pageTitle: document.getElementById("pageTitle"),
      statWpm: document.getElementById("statWpm"),
      statWpmSub: document.getElementById("statWpmSub"),
      statAcc: document.getElementById("statAcc"),
      statAccSub: document.getElementById("statAccSub"),
      statSessions: document.getElementById("statSessions"),
      statBest: document.getElementById("statBest"),
      streakValue: document.getElementById("streakValue"),
      targetWpm: document.getElementById("targetWpm"),
      goalBar: document.getElementById("goalBar"),
      panelText: document.getElementById("panelText"),
      progressFill: document.getElementById("progressFill"),
      progressLabel: document.getElementById("progressLabel"),
      activityList: document.getElementById("activityList"),
      heroDuration: document.getElementById("heroDuration"),
      heroBestCps: document.getElementById("heroBestCps"),
      durationBtns: document.querySelectorAll(".duration-btn"),
      practiceTabs: document.querySelectorAll(".practice-tab"),
      practicePanels: document.querySelectorAll(".practice-section"),
      clickDurationBtns: document.querySelectorAll(".click-duration-btn"),
      clickArea: document.getElementById("clickArea"),
      clickAreaTitle: document.getElementById("clickAreaTitle"),
      clickAreaSub: document.getElementById("clickAreaSub"),
      clickTimer: document.getElementById("clickTimer"),
      clickCount: document.getElementById("clickCount"),
      clickLiveCps: document.getElementById("clickLiveCps"),
      clickPeak: document.getElementById("clickPeak"),
      clickStatus: document.getElementById("clickStatus"),
      clickProgress: document.getElementById("clickProgress"),
      clickHint: document.getElementById("clickHint"),
      clickRestartBtn: document.getElementById("clickRestartBtn"),
      clickNewTestBtn: document.getElementById("clickNewTestBtn"),
      clickResultPanel: document.getElementById("clickResultPanel"),
      clickResultChip: document.getElementById("clickResultChip"),
      clickResCps: document.getElementById("clickResCps"),
      clickResClicks: document.getElementById("clickResClicks"),
      clickResPeak: document.getElementById("clickResPeak"),
      clickResDuration: document.getElementById("clickResDuration"),
      typingArea: document.getElementById("typingArea"),
      typingText: document.getElementById("typingText"),
      typingInput: document.getElementById("typingInput"),
      typingHint: document.getElementById("typingHint"),
      typeTimer: document.getElementById("typeTimer"),
      typeLiveWpm: document.getElementById("typeLiveWpm"),
      typeLiveAcc: document.getElementById("typeLiveAcc"),
      typeStatus: document.getElementById("typeStatus"),
      typeProgress: document.getElementById("typeProgress"),
      restartBtn: document.getElementById("restartBtn"),
      newTestBtn: document.getElementById("newTestBtn"),
      resultPanel: document.getElementById("resultPanel"),
      resultChip: document.getElementById("resultChip"),
      resWpm: document.getElementById("resWpm"),
      resRaw: document.getElementById("resRaw"),
      resAcc: document.getElementById("resAcc"),
      resCorrect: document.getElementById("resCorrect"),
      resIncorrect: document.getElementById("resIncorrect"),
      resTotal: document.getElementById("resTotal"),
      stTotal: document.getElementById("stTotal"),
      stTyping: document.getElementById("stTyping"),
      stClick: document.getElementById("stClick"),
      stBestWpm: document.getElementById("stBestWpm"),
      stAvgWpm: document.getElementById("stAvgWpm"),
      stBestCps: document.getElementById("stBestCps"),
      stAvgCps: document.getElementById("stAvgCps"),
      stChars: document.getElementById("stChars"),
      stClicks: document.getElementById("stClicks"),
      historyCount: document.getElementById("historyCount"),
      historyList: document.getElementById("historyList"),
      historyClearBtn: document.getElementById("historyClearBtn"),
      historyFilterBtns: document.querySelectorAll(".filter-btn"),
      historySortBtns: document.querySelectorAll(".sort-btn"),
      confirmModal: document.getElementById("confirmModal"),
      confirmBackdrop: document.getElementById("confirmBackdrop"),
      confirmCancelBtn: document.getElementById("confirmCancelBtn"),
      confirmDeleteBtn: document.getElementById("confirmDeleteBtn")
    };

    var viewTitles = {
      dashboard: "Dashboard",
      latihan: "Latihan",
      statistik: "Statistik",
      pengaturan: "Pengaturan"
    };

    var targetWpm = 60;
    var typingApi = null;
    var clickApi = null;
    var historyFilter = "all";
    var historySort = "newest";
    var lastFocusedBeforeModal = null;

    function loadState() {
      var parsed = null;
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) parsed = JSON.parse(raw);
      } catch (err) {
        parsed = null;
      }

      if (!parsed || typeof parsed !== "object") {
        return Object.assign({}, defaultState, { activity: [] });
      }

      var merged = Object.assign({}, defaultState, parsed);
      merged.activity = (Array.isArray(parsed.activity) ? parsed.activity : []).filter(function (item) {
        if (!item || typeof item !== "object") return false;
        if (item.type !== "click" && item.type !== "typing" && typeof item.wpm === "number") {
          item.type = "typing";
        }
        return item.type === "click" || item.type === "typing";
      });

      var summary = summarizeActivity(merged.activity);
      merged.sessions = summary.sessions;
      merged.typingSessions = summary.typingSessions;
      merged.clickSessions = summary.clickSessions;
      merged.bestWpm = summary.bestWpm;
      merged.bestCps = summary.bestCps;
      merged.lastWpm = summary.lastWpm;
      merged.lastAccuracy = summary.lastAccuracy;
      merged.lastCps = summary.lastCps;
      merged.lastClicks = summary.lastClicks;

      return merged;
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        /* storage unavailable, keep in-memory state */
      }
    }

    function recomputeSummary() {
      var summary = summarizeActivity(state.activity);
      state.sessions = summary.sessions;
      state.typingSessions = summary.typingSessions;
      state.clickSessions = summary.clickSessions;
      state.bestWpm = summary.bestWpm;
      state.bestCps = summary.bestCps;
      state.lastWpm = summary.lastWpm;
      state.lastAccuracy = summary.lastAccuracy;
      state.lastCps = summary.lastCps;
      state.lastClicks = summary.lastClicks;
    }

    function formatNumber(value) {
      return typeof value === "number" && isFinite(value) ? String(value) : "--";
    }

    function formatTime(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) return "";
      return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }

    function formatDateTime(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) return "Waktu tidak diketahui";
      return date.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }

    function historyTimestamp(item) {
      var time = item && item.at ? Date.parse(item.at) : NaN;
      return isNaN(time) ? 0 : time;
    }

    function formatCps(value) {
      return typeof value === "number" && isFinite(value) ? value.toFixed(2) : "--";
    }

    function roundAccuracy(value) {
      return Math.round(value * 10) / 10;
    }

    function formatPercent(value) {
      return roundAccuracy(value) + "%";
    }

    function renderStats() {
      var hasTyping = state.typingSessions > 0 && typeof state.lastWpm === "number";
      var progress = 0;

      if (hasTyping) {
        progress = Math.min(100, Math.round((state.lastWpm / targetWpm) * 100));
      }

      el.statWpm.textContent = formatNumber(state.lastWpm);
      el.statWpmSub.textContent = hasTyping ? "Sesi terakhir" : "Belum ada sesi";

      el.statAcc.textContent = hasTyping && typeof state.lastAccuracy === "number"
        ? state.lastAccuracy + "%"
        : "--";
      el.statAccSub.textContent = hasTyping ? "Sesi terakhir" : "Belum ada sesi";

      el.statSessions.textContent = String(state.sessions);
      el.statBest.textContent = formatNumber(state.bestWpm);

      if (el.heroBestCps) {
        el.heroBestCps.textContent = typeof state.bestCps === "number"
          ? state.bestCps.toFixed(2) + " CPS"
          : "--";
      }

      el.goalBar.style.width = progress + "%";
      el.progressFill.style.width = progress + "%";
      el.progressLabel.textContent = progress + "%";

      if (state.sessions > 0) {
        var summary = [];
        if (hasTyping) {
          summary.push(
            "Typing terakhir: " + state.lastWpm + " WPM dengan akurasi " + state.lastAccuracy + "%."
          );
        }
        if (state.clickSessions > 0 && typeof state.lastCps === "number") {
          summary.push(
            "Click terakhir: " + state.lastClicks + " klik (" + state.lastCps.toFixed(2) + " CPS)."
          );
        }
        if (hasTyping) {
          summary.push("Target " + targetWpm + " WPM.");
        }
        el.panelText.textContent = summary.length
          ? summary.join(" ")
          : "Belum ada data latihan. Mulai sesi cepat untuk mengisi statistik.";
      } else {
        el.panelText.textContent =
          "Belum ada data latihan. Mulai sesi cepat untuk mengisi statistik.";
      }

      el.streakValue.textContent = computeStreak(state.activity) + " hari";
      if (el.resetBtn) el.resetBtn.disabled = state.sessions === 0;
    }

    function activityLabel(item) {
      if (item && item.type === "click") {
        return "Click " + item.duration + "s · " + item.clicks + " klik · " +
          Number(item.cps).toFixed(2) + " CPS" +
          (typeof item.highestCps === "number" ? " · puncak " + item.highestCps : "");
      }
      if (item && (item.type === "typing" || typeof item.wpm === "number")) {
        return "Typing " + item.duration + "s · " + item.wpm + " WPM · " + item.accuracy + "%";
      }
      return "Latihan cepat · " + item.wpm + " WPM · " + item.accuracy + "%";
    }

    function renderActivity() {
      el.activityList.textContent = "";

      if (!state.activity.length) {
        var empty = document.createElement("li");
        empty.className = "activity-empty";
        empty.textContent = "Belum ada aktivitas.";
        el.activityList.appendChild(empty);
        return;
      }

      state.activity.slice(0, 5).forEach(function (item) {
        var li = document.createElement("li");

        var label = document.createElement("span");
        label.textContent = activityLabel(item);

        var meta = document.createElement("span");
        meta.className = "activity-time";
        meta.textContent = formatTime(item.at);

        li.appendChild(label);
        li.appendChild(meta);
        el.activityList.appendChild(li);
      });
    }

    function renderAll() {
      renderStats();
      renderActivity();
      renderStatistics();
      renderHistory();
    }

    function renderStatistics() {
      var stats = computeStatistics(state.activity);

      el.stTotal.textContent = String(stats.total);
      el.stTyping.textContent = String(stats.typingSessions);
      el.stClick.textContent = String(stats.clickSessions);
      el.stBestWpm.textContent = formatNumber(stats.bestWpm);
      el.stAvgWpm.textContent = stats.avgWpm === null ? "--" : stats.avgWpm.toFixed(1);
      el.stBestCps.textContent = formatCps(stats.bestCps);
      el.stAvgCps.textContent = formatCps(stats.avgCps);
      el.stChars.textContent = String(stats.totalChars);
      el.stClicks.textContent = String(stats.totalClicks);
    }

    function makeHistoryText(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      node.textContent = text;
      return node;
    }

    function createHistoryItem(item) {
      var isClick = item.type === "click";
      var li = document.createElement("li");
      li.className = "history-item history-item--" + item.type;

      var main = document.createElement("div");
      main.className = "history-main";

      var head = document.createElement("div");
      head.className = "history-head";

      head.appendChild(makeHistoryText(
        "span",
        "history-badge history-badge--" + item.type,
        isClick ? "Click Test" : "Typing Test"
      ));
      head.appendChild(makeHistoryText(
        "span",
        "history-duration",
        (typeof item.duration === "number" ? item.duration : "--") + "s"
      ));

      var metrics = document.createElement("div");
      metrics.className = "history-metrics";

      function metric(strongText, restText, extraClass) {
        var span = document.createElement("span");
        span.className = "history-metric" + (extraClass ? " " + extraClass : "");
        if (strongText !== null && strongText !== undefined) {
          var strongEl = document.createElement("strong");
          strongEl.textContent = String(strongText);
          span.appendChild(strongEl);
          if (restText) span.appendChild(document.createTextNode(" " + restText));
        } else if (restText) {
          span.textContent = restText;
        }
        return span;
      }

      if (isClick) {
        metrics.appendChild(metric(typeof item.clicks === "number" ? item.clicks : "--", "klik"));
        metrics.appendChild(metric(formatCps(item.cps), "CPS", "history-metric--accent"));
        if (typeof item.highestCps === "number") {
          metrics.appendChild(metric(null, "puncak " + item.highestCps + "/dtk", "history-metric--muted"));
        }
      } else {
        metrics.appendChild(metric(typeof item.wpm === "number" ? item.wpm : "--", "WPM", "history-metric--accent"));
        metrics.appendChild(metric(typeof item.accuracy === "number" ? item.accuracy + "%" : "--", "akurasi"));
        if (typeof item.rawWpm === "number") {
          metrics.appendChild(metric(null, "raw " + item.rawWpm, "history-metric--muted"));
        }
        if (typeof item.total === "number") {
          metrics.appendChild(metric(null, item.total + " karakter", "history-metric--muted"));
        }
      }

      main.appendChild(head);
      main.appendChild(metrics);
      main.appendChild(makeHistoryText("span", "history-time", formatDateTime(item.at)));

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "history-remove";
      removeBtn.textContent = "Hapus";
      removeBtn.setAttribute("aria-label", "Hapus riwayat " + (isClick ? "Click" : "Typing") + " Test");
      removeBtn.addEventListener("click", function () {
        deleteHistoryItem(item);
      });

      li.appendChild(main);
      li.appendChild(removeBtn);
      return li;
    }

    function renderHistory() {
      el.historyList.textContent = "";

      var all = state.activity.slice();
      var filtered = all.filter(function (item) {
        return historyFilter === "all" || item.type === historyFilter;
      });

      filtered.sort(function (a, b) {
        var diff = historyTimestamp(a) - historyTimestamp(b);
        if (diff !== 0) return historySort === "newest" ? -diff : diff;
        return historySort === "newest"
          ? all.indexOf(a) - all.indexOf(b)
          : all.indexOf(b) - all.indexOf(a);
      });

      if (all.length === 0) {
        el.historyCount.textContent = "0 tes";
      } else if (historyFilter === "all") {
        el.historyCount.textContent = all.length + " tes";
      } else {
        el.historyCount.textContent = filtered.length + " dari " + all.length + " tes";
      }

      el.historyClearBtn.disabled = all.length === 0;

      if (filtered.length === 0) {
        el.historyList.appendChild(makeHistoryText(
          "li",
          "history-empty",
          all.length === 0
            ? "Belum ada riwayat. Selesaikan Typing Test atau Click Test untuk mulai mengisi riwayat."
            : "Tidak ada riwayat untuk filter ini."
        ));
        return;
      }

      filtered.forEach(function (item) {
        el.historyList.appendChild(createHistoryItem(item));
      });
    }

    function saveTypingResult(result) {
      state.activity.unshift(Object.assign({ type: "typing" }, result));
      state.activity = state.activity.slice(0, MAX_HISTORY);
      recomputeSummary();

      saveState();
      renderAll();
    }

    function saveClickResult(result) {
      state.activity.unshift(Object.assign({ type: "click" }, result));
      state.activity = state.activity.slice(0, MAX_HISTORY);
      recomputeSummary();

      saveState();
      renderAll();
    }

    function resetData() {
      state = Object.assign({}, defaultState, { activity: [] });
      saveState();
      renderAll();
    }

    function deleteHistoryItem(item) {
      var index = state.activity.indexOf(item);
      if (index === -1) return;

      state.activity.splice(index, 1);
      recomputeSummary();
      saveState();
      renderAll();
    }

    function openConfirmModal() {
      if (state.activity.length === 0) return;
      lastFocusedBeforeModal = document.activeElement && document.activeElement !== document.body
        ? document.activeElement
        : null;
      el.confirmModal.hidden = false;
      el.confirmDeleteBtn.focus();
    }

    function closeConfirmModal() {
      if (el.confirmModal.hidden) return;
      el.confirmModal.hidden = true;
      if (lastFocusedBeforeModal && document.contains(lastFocusedBeforeModal) && !lastFocusedBeforeModal.disabled) {
        lastFocusedBeforeModal.focus();
      }
      lastFocusedBeforeModal = null;
    }

    function switchView(viewName) {
      var title = viewTitles[viewName] || viewTitles.dashboard;

      if (typingApi) typingApi.onViewChange(viewName);
      if (clickApi) clickApi.onViewChange(viewName);

      document.querySelectorAll(".view").forEach(function (view) {
        var active = view.dataset.view === viewName;
        view.hidden = !active;
      });

      document.querySelectorAll(".nav-item").forEach(function (item) {
        var active = item.dataset.view === viewName;
        item.classList.toggle("is-active", active);
        if (active) {
          item.setAttribute("aria-current", "page");
        } else {
          item.removeAttribute("aria-current");
        }
      });

      el.pageTitle.textContent = title;
      document.title = "HorizonX ClickType — " + title;

      if (window.location.hash !== "#" + viewName) {
        history.replaceState(null, "", "#" + viewName);
      }

      closeSidebar();
    }

    function openSidebar() {
      el.sidebar.classList.add("is-open");
      el.overlay.hidden = false;
      el.menuBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("no-scroll");
    }

    function closeSidebar() {
      el.sidebar.classList.remove("is-open");
      el.overlay.hidden = true;
      el.menuBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    }

    function applyTheme(theme) {
      var isLight = theme === "light";
      if (isLight) {
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      var label = isLight ? "Ganti ke tema gelap" : "Ganti ke tema terang";
      el.themeBtn.setAttribute("aria-label", label);
      el.themeBtn.setAttribute("title", label);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (err) {
        /* ignore */
      }
    }

    function initTheme() {
      var stored = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch (err) {
        stored = null;
      }
      applyTheme(stored === "light" ? "light" : "dark");
    }

    function initTyping() {
      var selectedDuration = 30;
      try {
        var savedDuration = parseInt(localStorage.getItem(DURATION_KEY), 10);
        if (VALID_DURATIONS.indexOf(savedDuration) !== -1) selectedDuration = savedDuration;
      } catch (err) {
        selectedDuration = 30;
      }

      var durationMs = selectedDuration * 1000;
      var baseText = "";
      var text = "";
      var typed = "";
      var charSpans = [];
      var started = false;
      var running = false;
      var finished = false;
      var startTime = 0;
      var rafId = null;
      var lastParagraph = "";
      var lastResult = null;

      function pickParagraph(exclude) {
        var pool = TYPE_TEXTS.filter(function (p) {
          return p !== exclude;
        });
        return pool[Math.floor(Math.random() * pool.length)];
      }

      function buildBaseText() {
        var chunks = [];
        var length = 0;
        var previous = "";
        while (length < MIN_TEXT_LENGTH) {
          var paragraph = pickParagraph(previous);
          chunks.push(paragraph);
          length += paragraph.length + 1;
          previous = paragraph;
        }
        lastParagraph = previous;
        return chunks.join(" ");
      }

      function createSpans(fromIndex) {
        for (var i = fromIndex; i < text.length; i++) {
          var span = document.createElement("span");
          span.className = "ch" + (text.charAt(i) === " " ? " space" : "");
          span.textContent = text.charAt(i);
          el.typingText.appendChild(span);
          charSpans.push(span);
        }
      }

      function renderText(newText) {
        text = newText;
        charSpans = [];
        el.typingText.textContent = "";
        createSpans(0);
      }

      function appendParagraph() {
        var paragraph = pickParagraph(lastParagraph);
        lastParagraph = paragraph;
        var startIndex = text.length;
        text = text + " " + paragraph;
        createSpans(startIndex);
      }

      function updateCharStates() {
        for (var i = 0; i < charSpans.length; i++) {
          var span = charSpans[i];
          span.classList.remove("correct", "incorrect", "active");

          if (i < typed.length) {
            span.classList.add(typed.charAt(i) === text.charAt(i) ? "correct" : "incorrect");
          } else if (i === typed.length && !finished) {
            span.classList.add("active");
          }
        }
      }

      function ensureCaretVisible() {
        var active = el.typingText.querySelector(".ch.active");
        if (!active) return;

        var area = el.typingArea;
        var top = active.offsetTop;
        var bottom = top + active.offsetHeight;
        var viewTop = area.scrollTop;
        var viewBottom = viewTop + area.clientHeight;

        if (bottom > viewBottom - 16) {
          area.scrollTop = bottom - area.clientHeight + 48;
        } else if (top < viewTop) {
          area.scrollTop = Math.max(0, top - 24);
        }
      }

      function updateTimerDisplay(elapsed) {
        var remaining = Math.max(0, durationMs - elapsed);
        el.typeTimer.textContent = Math.ceil(remaining / 1000) + "s";
        var ratio = durationMs > 0 ? Math.min(1, elapsed / durationMs) : 0;
        el.typeProgress.style.width = (ratio * 100).toFixed(1) + "%";
      }

      function updateLiveStats(elapsedOverride) {
        var stats = calculateTypingStats(typed, text);
        var elapsed = typeof elapsedOverride === "number"
          ? elapsedOverride
          : (started ? performance.now() - startTime : 0);

        var wpm = 0;
        var raw = 0;
        if (started && elapsed > 0) {
          var liveElapsed = Math.max(elapsed, 1000);
          wpm = computeWpm(stats.correct, liveElapsed);
          raw = computeRawWpm(stats.total, liveElapsed);
        }

        el.typeLiveWpm.textContent = String(Math.round(wpm));
        el.typeLiveAcc.textContent = stats.total > 0 ? formatPercent(stats.accuracy) : "100%";
        el.typeLiveWpm.dataset.raw = String(Math.round(raw));
      }

      function resetHud() {
        el.typeTimer.textContent = selectedDuration + "s";
        el.typeLiveWpm.textContent = "0";
        el.typeLiveAcc.textContent = "100%";
        el.typeStatus.textContent = "Siap";
        el.typeProgress.style.width = "0%";
        el.typingHint.textContent = "Klik area teks, lalu mulai mengetik. Timer berjalan otomatis.";
        el.resultPanel.hidden = true;
      }

      function focusInput() {
        try {
          el.typingInput.focus({ preventScroll: true });
        } catch (err) {
          el.typingInput.focus();
        }
      }

      function resetTest(newText) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }

        started = false;
        running = false;
        finished = false;
        startTime = 0;
        typed = "";

        el.typingInput.readOnly = false;
        el.typingInput.value = "";
        el.typingArea.scrollTop = 0;

        if (newText) {
          baseText = buildBaseText();
        }
        renderText(baseText);

        resetHud();
        updateCharStates();
      }

      function startTest() {
        started = true;
        running = true;
        finished = false;
        startTime = performance.now();
        el.typeStatus.textContent = "Berjalan";
        el.typingHint.textContent = "Tes berjalan. Waktu habis, hasil tersimpan otomatis.";
        el.resultPanel.hidden = true;
        rafId = requestAnimationFrame(tick);
      }

      function tick(now) {
        if (!running) return;

        var elapsed = now - startTime;
        if (elapsed >= durationMs) {
          finishTest(durationMs);
          return;
        }

        updateTimerDisplay(elapsed);
        updateLiveStats(elapsed);
        rafId = requestAnimationFrame(tick);
      }

      function finishTest(elapsedMs) {
        if (finished) return;
        finished = true;
        running = false;
        started = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }

        var stats = calculateTypingStats(typed, text);
        var wpm = Math.max(0, Math.round(computeWpm(stats.correct, elapsedMs)));
        var rawWpm = Math.max(0, Math.round(computeRawWpm(stats.total, elapsedMs)));
        var accuracy = stats.total > 0 ? roundAccuracy(stats.accuracy) : 100;

        lastResult = {
          wpm: wpm,
          rawWpm: rawWpm,
          accuracy: accuracy,
          duration: selectedDuration,
          correct: stats.correct,
          incorrect: stats.incorrect,
          total: stats.total,
          elapsedMs: Math.round(elapsedMs),
          at: new Date().toISOString()
        };

        el.typingInput.readOnly = true;
        el.typingInput.blur();

        el.typeTimer.textContent = "0s";
        el.typeProgress.style.width = "100%";
        el.typeStatus.textContent = "Selesai";
        el.typeLiveWpm.textContent = String(wpm);
        el.typeLiveAcc.textContent = accuracy + "%";
        el.typingHint.textContent = "Tes selesai. Tekan Restart untuk teks yang sama atau New Test untuk teks baru.";

        updateCharStates();

        el.resultChip.textContent = selectedDuration + "s";
        el.resWpm.textContent = String(wpm);
        el.resRaw.textContent = String(rawWpm);
        el.resAcc.textContent = accuracy + "%";
        el.resCorrect.textContent = String(stats.correct);
        el.resIncorrect.textContent = String(stats.incorrect);
        el.resTotal.textContent = String(stats.total);
        el.resultPanel.hidden = false;

        saveTypingResult(lastResult);

        if (typeof el.resultPanel.scrollIntoView === "function") {
          el.resultPanel.scrollIntoView({ block: "nearest" });
        }
      }

      function handleInput() {
        if (finished) {
          el.typingInput.value = typed;
          return;
        }

        var value = el.typingInput.value;

        if (!started) {
          if (value.length === 0) {
            typed = "";
            updateCharStates();
            return;
          }
          startTest();
        }

        typed = value;

        if (typed.length > text.length) {
          typed = typed.slice(0, text.length);
          el.typingInput.value = typed;
        }

        if (text.length - typed.length < APPEND_THRESHOLD) {
          appendParagraph();
        }

        updateCharStates();
        updateLiveStats();
        ensureCaretVisible();
      }

      function selectDuration(value, withNewText) {
        selectedDuration = value;
        durationMs = value * 1000;

        el.durationBtns.forEach(function (btn) {
          var active = parseInt(btn.dataset.duration, 10) === value;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", active ? "true" : "false");
        });

        if (el.heroDuration) el.heroDuration.textContent = value + "s";

        try {
          localStorage.setItem(DURATION_KEY, String(value));
        } catch (err) {
          /* ignore */
        }

        resetTest(withNewText);
      }

      function onViewChange(viewName) {
        if (viewName !== "latihan" && running) {
          resetTest(false);
        }
      }

      function initEvents() {
        el.typingInput.addEventListener("input", handleInput);

        el.typingInput.addEventListener("paste", function (event) {
          event.preventDefault();
        });

        el.typingArea.addEventListener("click", function () {
          if (!finished) focusInput();
        });

        el.restartBtn.addEventListener("click", function () {
          resetTest(false);
          focusInput();
        });

        el.newTestBtn.addEventListener("click", function () {
          resetTest(true);
          focusInput();
        });

        el.durationBtns.forEach(function (btn) {
          btn.addEventListener("click", function () {
            var value = parseInt(btn.dataset.duration, 10);
            if (VALID_DURATIONS.indexOf(value) === -1) return;
            selectDuration(value, true);
          });
        });
      }

      typingApi = {
        onViewChange: onViewChange,
        cancelIfRunning: function () {
          if (running) resetTest(false);
        },
        focusInput: function () {
          focusInput();
        }
      };

      initEvents();
      el.durationBtns.forEach(function (btn) {
        var value = parseInt(btn.dataset.duration, 10);
        var active = value === selectedDuration;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (el.heroDuration) el.heroDuration.textContent = selectedDuration + "s";
      resetTest(true);
    }

    function initClick() {
      var selectedDuration = 10;
      try {
        var savedDuration = parseInt(localStorage.getItem(CLICK_DURATION_KEY), 10);
        if (VALID_CLICK_DURATIONS.indexOf(savedDuration) !== -1) selectedDuration = savedDuration;
      } catch (err) {
        selectedDuration = 10;
      }

      var durationMs = selectedDuration * 1000;
      var clickTimes = [];
      var started = false;
      var running = false;
      var finished = false;
      var startTime = 0;
      var rafId = null;
      var feedbackTimer = null;
      var lastResult = null;

      function elapsedNow() {
        return started && startTime > 0 ? performance.now() - startTime : 0;
      }

      function updateHudDisplays() {
        var elapsed = started ? Math.min(durationMs, elapsedNow()) : 0;
        var elapsedSec = elapsed / 1000;
        var count = clickTimes.length;

        el.clickCount.textContent = String(count);

        var liveCps = started ? count / Math.max(elapsedSec, 1) : 0;
        el.clickLiveCps.textContent = liveCps.toFixed(2);

        var peak = computeHighestCps(clickTimes, durationMs);
        el.clickPeak.textContent = String(peak);

        var remaining = Math.max(0, durationMs - elapsed);
        el.clickTimer.textContent = Math.ceil(remaining / 1000) + "s";
        el.clickProgress.style.width = (durationMs > 0 ? Math.min(1, elapsed / durationMs) * 100 : 0).toFixed(1) + "%";
      }

      function resetHud() {
        el.clickTimer.textContent = selectedDuration + "s";
        el.clickCount.textContent = "0";
        el.clickLiveCps.textContent = "0.00";
        el.clickPeak.textContent = "0";
        el.clickStatus.textContent = "Siap";
        el.clickProgress.style.width = "0%";
        el.clickAreaTitle.textContent = "Klik untuk mulai";
        el.clickAreaSub.textContent = "Timer dimulai pada klik pertama";
        el.clickHint.textContent = "Klik pertama dihitung dan langsung memulai timer. Klik setelah waktu habis tidak dihitung.";
        el.clickResultPanel.hidden = true;
      }

      function resetClick() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (feedbackTimer !== null) {
          clearTimeout(feedbackTimer);
          feedbackTimer = null;
        }
        el.clickArea.classList.remove("is-pressed");

        started = false;
        running = false;
        finished = false;
        startTime = 0;
        clickTimes = [];
        lastResult = null;

        resetHud();
      }

      function pulseArea() {
        el.clickArea.classList.remove("is-pressed");
        /* force restart of the short press animation */
        void el.clickArea.offsetWidth;
        el.clickArea.classList.add("is-pressed");
        if (feedbackTimer !== null) clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(function () {
          el.clickArea.classList.remove("is-pressed");
          feedbackTimer = null;
        }, 140);
      }

      function startClickTest() {
        started = true;
        running = true;
        finished = false;
        clickTimes = [];
        startTime = performance.now();
        el.clickStatus.textContent = "Berjalan";
        el.clickAreaTitle.textContent = "Klik terus!";
        el.clickAreaSub.textContent = "Waktu berjalan — klik secepat mungkin";
        el.clickHint.textContent = "Tes berjalan. Hasil tersimpan otomatis saat waktu habis.";
        el.clickResultPanel.hidden = true;
        rafId = requestAnimationFrame(tick);
      }

      function tick(now) {
        if (!running) return;
        var elapsed = now - startTime;
        if (elapsed >= durationMs) {
          finishClickTest(durationMs);
          return;
        }
        updateHudDisplays();
        rafId = requestAnimationFrame(tick);
      }

      function finishClickTest(elapsedMs) {
        if (finished) return;
        finished = true;
        running = false;
        started = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }

        var durationSec = selectedDuration;
        var clicks = clickTimes.length;
        var cps = computeCps(clicks, durationSec);
        var highestCps = computeHighestCps(clickTimes, durationMs);
        var elapsed = Math.min(durationMs, Math.max(0, elapsedMs));
        var elapsedSec = elapsed / 1000;

        lastResult = {
          clicks: clicks,
          cps: cps,
          highestCps: highestCps,
          duration: durationSec,
          elapsedMs: Math.round(elapsed),
          elapsedSec: elapsedSec,
          at: new Date().toISOString()
        };

        el.clickAreaTitle.textContent = "Waktu habis";
        el.clickAreaSub.textContent = "Klik tidak lagi dihitung — tekan Restart atau New Test";
        el.clickStatus.textContent = "Selesai";
        el.clickTimer.textContent = "0s";
        el.clickProgress.style.width = "100%";
        el.clickCount.textContent = String(clicks);
        el.clickLiveCps.textContent = cps.toFixed(2);
        el.clickPeak.textContent = String(highestCps);
        el.clickHint.textContent = "Tes selesai. Klik setelah ini diabaikan. Tekan Restart atau New Test untuk mencoba lagi.";

        el.clickResultChip.textContent = durationSec + "s";
        el.clickResCps.textContent = cps.toFixed(2);
        el.clickResClicks.textContent = String(clicks);
        el.clickResPeak.textContent = String(highestCps);
        el.clickResDuration.textContent = durationSec + "s";
        el.clickResultPanel.hidden = false;

        saveClickResult(lastResult);

        if (typeof el.clickResultPanel.scrollIntoView === "function") {
          el.clickResultPanel.scrollIntoView({ block: "nearest" });
        }
      }

      function handleClickArea() {
        if (finished) {
          return;
        }
        if (!started) {
          startClickTest();
        }
        /* First click starts the timer and is counted as click #1 at t = 0 */
        var elapsed = performance.now() - startTime;
        if (elapsed >= durationMs) {
          finishClickTest(durationMs);
          return;
        }
        clickTimes.push(Math.max(0, elapsed));
        pulseArea();
        updateHudDisplays();
      }

      function selectDuration(value) {
        if (VALID_CLICK_DURATIONS.indexOf(value) === -1) return;
        selectedDuration = value;
        durationMs = value * 1000;

        el.clickDurationBtns.forEach(function (btn) {
          var active = parseInt(btn.dataset.duration, 10) === value;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", active ? "true" : "false");
        });

        try {
          localStorage.setItem(CLICK_DURATION_KEY, String(value));
        } catch (err) {
          /* ignore */
        }

        resetClick();
      }

      function onViewChange(viewName) {
        if (viewName !== "latihan" && (running || started)) {
          resetClick();
        }
      }

      function initEvents() {
        el.clickArea.addEventListener("click", handleClickArea);

        el.clickRestartBtn.addEventListener("click", function () {
          resetClick();
        });

        el.clickNewTestBtn.addEventListener("click", function () {
          resetClick();
        });

        el.clickDurationBtns.forEach(function (btn) {
          btn.addEventListener("click", function () {
            var value = parseInt(btn.dataset.duration, 10);
            selectDuration(value);
          });
        });
      }

      clickApi = {
        onViewChange: onViewChange,
        cancelIfRunning: function () {
          if (running || started) resetClick();
        }
      };

      initEvents();
      el.clickDurationBtns.forEach(function (btn) {
        var value = parseInt(btn.dataset.duration, 10);
        var active = value === selectedDuration;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      resetClick();
    }

    function switchPracticeTab(tabName) {
      var isClick = tabName === "click";

      el.practiceTabs.forEach(function (tab) {
        var active = tab.dataset.practiceTab === tabName;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });

      el.practicePanels.forEach(function (panel) {
        var active = panel.dataset.practice === tabName;
        panel.hidden = !active;
      });

      if (isClick) {
        if (typingApi) typingApi.cancelIfRunning();
      } else {
        if (clickApi) clickApi.cancelIfRunning();
      }
    }

    function initEvents() {
      el.practiceTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          switchPracticeTab(tab.dataset.practiceTab);
        });
        tab.addEventListener("keydown", function (event) {
          var dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          event.preventDefault();
          var tabs = Array.prototype.slice.call(el.practiceTabs);
          var next = tabs[(tabs.indexOf(tab) + dir + tabs.length) % tabs.length];
          switchPracticeTab(next.dataset.practiceTab);
          next.focus();
        });
      });

      document.querySelectorAll(".nav-item").forEach(function (item) {
        item.addEventListener("click", function (event) {
          event.preventDefault();
          switchView(item.dataset.view);
        });
      });

      el.menuBtn.addEventListener("click", openSidebar);
      el.overlay.addEventListener("click", closeSidebar);

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeSidebar();
          closeConfirmModal();
        }
      });

      window.addEventListener("resize", function () {
        if (!window.matchMedia("(max-width: 960px)").matches) closeSidebar();
      });

      window.addEventListener("hashchange", function () {
        var hash = window.location.hash.replace("#", "");
        if (viewTitles[hash]) switchView(hash);
      });

      el.confirmModal.addEventListener("keydown", function (event) {
        if (event.key !== "Tab") return;
        var focusable = el.confirmModal.querySelectorAll("button:not(:disabled)");
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });

      el.themeBtn.addEventListener("click", function () {
        var isLight = document.documentElement.getAttribute("data-theme") === "light";
        applyTheme(isLight ? "dark" : "light");
      });

      el.quickStartBtn.addEventListener("click", function () {
        switchPracticeTab("typing");
        switchView("latihan");
        if (typingApi) typingApi.focusInput();
      });

      el.resetBtn.addEventListener("click", openConfirmModal);

      el.historyClearBtn.addEventListener("click", openConfirmModal);
      el.confirmCancelBtn.addEventListener("click", closeConfirmModal);
      el.confirmBackdrop.addEventListener("click", closeConfirmModal);
      el.confirmDeleteBtn.addEventListener("click", function () {
        resetData();
        closeConfirmModal();
      });

      el.historyFilterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          historyFilter = btn.dataset.filter || "all";
          el.historyFilterBtns.forEach(function (other) {
            var active = other === btn;
            other.classList.toggle("is-active", active);
            other.setAttribute("aria-pressed", active ? "true" : "false");
          });
          renderHistory();
        });
      });

      el.historySortBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          historySort = btn.dataset.sort === "oldest" ? "oldest" : "newest";
          el.historySortBtns.forEach(function (other) {
            var active = other === btn;
            other.classList.toggle("is-active", active);
            other.setAttribute("aria-pressed", active ? "true" : "false");
          });
          renderHistory();
        });
      });
    }

    function initRoute() {
      var hash = window.location.hash.replace("#", "");
      switchView(viewTitles[hash] ? hash : "dashboard");
    }

    initTheme();
    initTyping();
    initClick();
    initEvents();
    renderAll();
    initRoute();
  })();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    TYPE_TEXTS: TYPE_TEXTS,
    calculateTypingStats: calculateTypingStats,
    computeWpm: computeWpm,
    computeRawWpm: computeRawWpm,
    computeCps: computeCps,
    computeHighestCps: computeHighestCps,
    computeStatistics: computeStatistics,
    computeStreak: computeStreak,
    summarizeActivity: summarizeActivity
  };
}
