// ----- Data (sample texts & vocab) -----
const SAMPLE_TEXTS = [
  {
    id: "news-ai-strategy",
    title: "AI Strategy and Business",
    words: 169,
    text: `Finance is the integrator of strategy, time, and risk. Companies should set clear hurdle rates and invest only when expected returns exceed the cost of capital. Discounted cash flow is a powerful tool, but it must be checked against market multiples and strategic context. Leaders build trust with investors by communicating assumptions, milestones, and downside scenarios. In a world shaped by innovation and uncertainty, governance aligns long‑term goals with day‑to‑day execution. Good managers learn from small experiments, retire sunk costs quickly, and redeploy resources to the best opportunities.`,
    chunked: `Finance is the integrator / of strategy, time, and risk. / Companies should set clear hurdle rates / and invest only when expected returns / exceed the cost of capital. / Discounted cash flow is a powerful tool, / but it must be checked against market multiples / and strategic context. / Leaders build trust with investors / by communicating assumptions, milestones, / and downside scenarios. / In a world shaped by innovation and uncertainty, / governance aligns long‑term goals / with day‑to‑day execution. / Good managers learn from small experiments, / retire sunk costs quickly, / and redeploy resources / to the best opportunities.`
  },
  {
    id: "health-sleep",
    title: "Sleep and Learning",
    words: 158,
    text: `Sleep is not just rest; it is active learning. During deep sleep, the brain consolidates memories and builds links between ideas. People who sleep six hours or less often show slower reaction times and weaker focus the next day. For language learners, sleep strengthens new vocabulary and grammar patterns. It also supports motivation and emotional balance, which are essential for steady practice. A simple routine—consistent bedtimes, a dark cool room, and no screens before bed—can raise the quality of sleep and the quality of study at the same time.`,
    chunked: `Sleep is not just rest; / it is active learning. / During deep sleep, / the brain consolidates memories / and builds links between ideas. / People who sleep six hours or less / often show slower reaction times / and weaker focus the next day. / For language learners, / sleep strengthens new vocabulary / and grammar patterns. / It also supports motivation / and emotional balance, / which are essential for steady practice. / A simple routine—consistent bedtimes, / a dark cool room, / and no screens before bed— / can raise the quality of sleep / and the quality of study / at the same time.`
  },
  {
    id: "society-flexwork",
    title: "Flexible Work",
    words: 162,
    text: `Flexible work policies can raise productivity when they are designed with clear goals. Employees need autonomy to schedule focused work and time for collaboration. Companies often see better retention, especially among caregivers, when they support flexible hours and remote work. However, flexibility is not a magic solution: teams still require shared norms, reliable communication, and fair evaluation. Managers should measure outcomes rather than hours and ensure junior members receive mentoring. With thoughtful design, flexibility can improve both performance and well‑being.`,
    chunked: `Flexible work policies / can raise productivity / when they are designed with clear goals. / Employees need autonomy / to schedule focused work / and time for collaboration. / Companies often see better retention, / especially among caregivers, / when they support flexible hours / and remote work. / However, flexibility is not a magic solution: / teams still require shared norms, / reliable communication, / and fair evaluation. / Managers should measure outcomes / rather than hours / and ensure junior members receive mentoring. / With thoughtful design, / flexibility can improve / both performance and well‑being.`
  }
];

const DEFAULT_VOCAB = {
  "Core-50": [
    { q: "integrate", a: "統合する" },
    { q: "hurdle rate", a: "ハードルレート（最低利回り）" },
    { q: "discounted", a: "割り引かれた（現在価値に換算された）" },
    { q: "assumption", a: "仮定" },
    { q: "milestone", a: "重要な節目" },
    { q: "uncertainty", a: "不確実性" },
    { q: "governance", a: "ガバナンス" },
    { q: "consolidate", a: "統合する／固める" },
    { q: "reaction time", a: "反応時間" },
    { q: "retention", a: "定着／離職防止" },
    { q: "autonomy", a: "自律性" },
    { q: "collaboration", a: "協働" },
    { q: "evaluation", a: "評価" },
    { q: "outcome", a: "成果" },
    { q: "mentoring", a: "メンタリング" }
  ]
};

// ----- Utility -----
const qs = (s) => document.querySelector(s);
const qsa = (s) => Array.from(document.querySelectorAll(s));
const byId = (id) => document.getElementById(id);

function wordCount(txt) {
  return (txt.trim().match(/\b[\w’'-]+\b/g) || []).length;
}

function saveLog(entry) {
  const logs = JSON.parse(localStorage.getItem("rt_logs") || "[]");
  logs.push(entry);
  localStorage.setItem("rt_logs", JSON.stringify(logs));
  renderLog();
}

function renderLog() {
  const logs = JSON.parse(localStorage.getItem("rt_logs") || "[]");
  if (!logs.length) {
    byId("log-table").innerHTML = "<p>まだ記録がありません。</p>";
    return;
  }
  let html = "<table><thead><tr><th>日時</th><th>モード</th><th>教材</th><th>語数</th><th>時間(分)</th><th>WPM</th><th>メモ</th></tr></thead><tbody>";
  logs.forEach(l => {
    html += `<tr><td>${l.ts}</td><td>${l.mode}</td><td>${l.title}</td><td>${l.words||""}</td><td>${l.minutes||""}</td><td>${l.wpm||""}</td><td>${(l.note||"").replace(/\n/g,"<br>")}</td></tr>`;
  });
  html += "</tbody></table>";
  byId("log-table").innerHTML = html;
}

function exportCSV() {
  const logs = JSON.parse(localStorage.getItem("rt_logs") || "[]");
  if (!logs.length) return alert("ログがありません。");
  const header = ["timestamp","mode","title","words","minutes","wpm","note"];
  const rows = logs.map(l => [l.ts, l.mode, l.title, l.words||"", l.minutes||"", l.wpm||"", (l.note||"").replace(/\n/g," ") ]);
  const csv = [header.join(","), ...rows.map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "reading_trainer_logs.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function speak(text, rate=1) {
  if (!("speechSynthesis" in window)) {
    alert("このブラウザは音声合成に対応していません（Chrome推奨）。");
    return;
  }
  window.speechSynthesis.cancel();
  const uttr = new SpeechSynthesisUtterance(text);
  uttr.lang = "en-US";
  uttr.rate = rate;
  window.speechSynthesis.speak(uttr);
}

function nowString() {
  const d = new Date();
  const pad = (n)=>String(n).padStart(2,"0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ----- Tabs -----
qsa(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    qsa(".tab").forEach(s => s.classList.remove("active"));
    byId(tab).classList.add("active");
  });
});

// ----- Populate selects -----
function populateSelects() {
  const selects = ["guided-select","chunk-select","sprint-select","lr-select"];
  selects.forEach(id => {
    const sel = byId(id);
    sel.innerHTML = "";
    SAMPLE_TEXTS.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `${t.title} (${t.words}語)`;
      sel.appendChild(opt);
    });
    // include custom
    const custom = JSON.parse(localStorage.getItem("rt_custom_texts") || "[]");
    custom.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `★ ${t.title} (${t.words}語)`;
      sel.appendChild(opt);
    });
  });
}

function getTextById(id) {
  const base = SAMPLE_TEXTS.find(t => t.id === id);
  if (base) return base;
  const custom = JSON.parse(localStorage.getItem("rt_custom_texts") || "[]");
  return custom.find(t => t.id === id);
}

// ----- Guided -----
function loadGuided() {
  const id = byId("guided-select").value;
  const art = getTextById(id);
  byId("guided-text").textContent = art.text;
}

byId("guided-select").addEventListener("change", loadGuided);
byId("guided-start").addEventListener("click", () => {
  const rate = parseFloat(byId("ttsRate").value);
  byId("ttsRateVal").textContent = rate.toFixed(1);
  const id = byId("guided-select").value;
  const art = getTextById(id);
  speak(art.text, rate);
});

byId("ttsRate").addEventListener("input", (e) => {
  byId("ttsRateVal").textContent = parseFloat(e.target.value).toFixed(1);
});

byId("guided-stop").addEventListener("click", () => window.speechSynthesis.cancel());

byId("guided-mark-complete").addEventListener("click", () => {
  const id = byId("guided-select").value;
  const art = getTextById(id);
  const note = byId("guided-summary").value;
  saveLog({ ts: nowString(), mode: "guided", title: art.title, words: art.words, minutes: "", wpm: "", note });
  alert("記録しました。");
  byId("guided-summary").value = "";
});

// ----- Chunking -----
function loadChunking() {
  const id = byId("chunk-select").value;
  const art = getTextById(id);
  const show = byId("show-slashes").checked;
  byId("chunk-text").textContent = show && art.chunked ? art.chunked : art.text;
}
byId("chunk-select").addEventListener("change", loadChunking);
byId("show-slashes").addEventListener("change", loadChunking);
byId("chunk-mark-complete").addEventListener("click", () => {
  const id = byId("chunk-select").value;
  const art = getTextById(id);
  saveLog({ ts: nowString(), mode: "chunking", title: art.title, words: art.words, minutes: "", wpm: "", note: "チャンク練習" });
  alert("記録しました。");
});

// ----- Sprint -----
let sprintTimer = null;
let sprintStartTime = null;
let sprintWordsRead = 0;
function loadSprint() {
  const id = byId("sprint-select").value;
  const art = getTextById(id);
  byId("sprint-text").textContent = art.text;
  sprintWordsRead = art.words;
  byId("sprint-words").textContent = sprintWordsRead;
}
byId("sprint-select").addEventListener("change", loadSprint);

function startSprint() {
  if (sprintTimer) clearInterval(sprintTimer);
  sprintStartTime = Date.now();
  const minutes = Math.max(1, parseInt(byId("sprint-minutes").value || "3", 10));
  const end = sprintStartTime + minutes * 60 * 1000;
  sprintTimer = setInterval(() => {
    const left = Math.max(0, end - Date.now());
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    byId("sprint-countdown").textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
    const elapsedMin = (Date.now() - sprintStartTime) / 60000;
    const wpm = Math.round(sprintWordsRead / Math.max(0.2, elapsedMin));
    byId("sprint-wpm").textContent = wpm;
    if (left <= 0) {
      clearInterval(sprintTimer);
      sprintTimer = null;
      alert("タイムアップ！要約を書いてください。");
    }
  }, 200);
}
byId("sprint-start").addEventListener("click", startSprint);

byId("sprint-save").addEventListener("click", () => {
  const id = byId("sprint-select").value;
  const art = getTextById(id);
  const minutes = Math.max(1, parseInt(byId("sprint-minutes").value || "3", 10));
  const wpm = parseInt(byId("sprint-wpm").textContent || "0", 10);
  const note = byId("sprint-summary").value;
  saveLog({ ts: nowString(), mode: "sprint", title: art.title, words: art.words, minutes, wpm, note });
  alert("スプリントを記録しました。");
  byId("sprint-summary").value = "";
});

// ----- Listen + Read -----
function loadLR() {
  const id = byId("lr-select").value;
  const art = getTextById(id);
  byId("lr-text").textContent = art.text;
}
byId("lr-select").addEventListener("change", loadLR);
byId("lr-play1").addEventListener("click", () => {
  const id = byId("lr-select").value;
  const art = getTextById(id);
  speak(art.text, 0.95);
});
byId("lr-play2").addEventListener("click", () => {
  alert("音声なしで読みましょう（1分〜）。読み終わったら、もう一度音声で確認！");
});
byId("lr-play3").addEventListener("click", () => {
  const id = byId("lr-select").value;
  const art = getTextById(id);
  speak(art.text, 1.05);
});
byId("lr-mark-complete").addEventListener("click", () => {
  const id = byId("lr-select").value;
  const art = getTextById(id);
  saveLog({ ts: nowString(), mode: "listen+read", title: art.title, words: art.words, minutes: "", wpm: "", note: "LR 3サイクル" });
  alert("記録しました。");
});

// ----- Vocabulary (very simple SM-2 like scheduling using localStorage) -----
function ensureDecks() {
  const decks = JSON.parse(localStorage.getItem("rt_vocab_decks") || "{}");
  if (Object.keys(decks).length === 0) {
    localStorage.setItem("rt_vocab_decks", JSON.stringify(DEFAULT_VOCAB));
  }
}
function populateDeckSelect() {
  const decks = JSON.parse(localStorage.getItem("rt_vocab_decks") || "{}");
  const sel = byId("vocab-deck-select");
  sel.innerHTML = "";
  Object.keys(decks).forEach(name => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    sel.appendChild(opt);
  });
}

let currentDeck = [];
let currentIndex = 0;
let reveal = false;

byId("vocab-start").addEventListener("click", () => {
  const decks = JSON.parse(localStorage.getItem("rt_vocab_decks") || "{}");
  const name = byId("vocab-deck-select").value;
  currentDeck = decks[name].map(item => ({
    ...item,
    ef: 2.5, // E-Factor
    interval: 0,
    due: Date.now()
  }));
  currentIndex = 0;
  reveal = false;
  byId("vocab-card").classList.remove("hidden");
  byId("vocab-status").textContent = `デッキ: ${name}（${currentDeck.length}語）`;
  showCard();
});

function showCard() {
  if (!currentDeck.length) return;
  const item = currentDeck[currentIndex];
  byId("vocab-question").textContent = item.q;
  byId("vocab-answer").textContent = item.a;
  byId("vocab-answer").classList.add("hidden");
}

byId("vocab-show").addEventListener("click", () => {
  byId("vocab-answer").classList.toggle("hidden");
});

qsa("#vocab .buttons button[data-grade]").forEach(btn => {
  btn.addEventListener("click", () => {
    const grade = btn.dataset.grade; // again/good/easy
    updateSM2(grade);
    currentIndex = (currentIndex + 1) % currentDeck.length;
    showCard();
  });
});

function updateSM2(grade) {
  const item = currentDeck[currentIndex];
  let q = grade === "easy" ? 5 : grade === "good" ? 4 : 2;
  // SM2 simplified
  item.ef = Math.max(1.3, item.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  if (q < 3) {
    item.interval = 0;
  } else {
    if (item.interval === 0) item.interval = 1;
    else if (item.interval === 1) item.interval = 6;
    else item.interval = Math.round(item.interval * item.ef);
  }
  item.due = Date.now() + item.interval * 24 * 60 * 60 * 1000;
}

// ----- Settings: Add Custom Text -----
byId("add-custom").addEventListener("click", () => {
  const title = byId("custom-title").value.trim();
  const text = byId("custom-text").value.trim();
  if (!title || !text) return alert("タイトルと本文を入力してください。");
  const custom = JSON.parse(localStorage.getItem("rt_custom_texts") || "[]");
  const obj = {
    id: `c_${Date.now()}`,
    title,
    words: (text.trim().match(/\b[\w’'-]+\b/g) || []).length,
    text,
    chunked: text // 初期は同じ。必要なら自分でスラッシュを追加
  };
  custom.push(obj);
  localStorage.setItem("rt_custom_texts", JSON.stringify(custom));
  byId("custom-title").value = "";
  byId("custom-text").value = "";
  populateSelects();
  alert("教材を追加しました。");
});

// ----- Log actions -----
byId("export-log").addEventListener("click", exportCSV);
byId("clear-log").addEventListener("click", () => {
  if (confirm("本当にログを消去しますか？")) {
    localStorage.removeItem("rt_logs");
    renderLog();
  }
});

// ----- Init -----
function init() {
  ensureDecks();
  populateDeckSelect();
  populateSelects();
  loadGuided();
  loadChunking();
  loadSprint();
  loadLR();
  renderLog();
  byId("ttsRateVal").textContent = parseFloat(byId("ttsRate").value).toFixed(1);
}
document.addEventListener("DOMContentLoaded", init);
