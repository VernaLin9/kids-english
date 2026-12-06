// === 國語複習（注音階段）===
// 資料在 data-zh.js 的 ZH；進度存在 profile.zhProgress（跟英文分開）

// 國語發音：用瀏覽器的中文語音念國字（念國字比念注音準）
// 台灣國語發音：只用台灣（zh-TW）的聲音；有些語音引擎即使是台灣聲音也會念大陸讀法，
// 念之前先換成台灣讀法的同音字（只影響聲音，畫面上的字不變）
const ZH_TW_READING = [["垃圾", "樂色"], ["垃", "樂"], ["圾", "色"]];
function zhTwText(text) { return ZH_TW_READING.reduce((s, [a, b]) => s.split(a).join(b), text); }
function pickZhVoice() {
  const vs = speechSynthesis.getVoices();
  const isTW = v => /zh[-_]TW|zh[-_]Hant[-_]TW|cmn[-_]Hant[-_]TW/i.test(v.lang) || /Taiwan|臺灣|台灣|Mei-?Jia|美佳|HsiaoChen|HsiaoYu|曉臻|曉雨|YunJhe|雲哲/i.test(v.name);
  const ok = vs.filter(v => isTW(v) && !ODD_VOICES.test(v.name)); // 排除 iPhone 的機器人聲音（Eddy、Flo、Grandma…）
  return ok.find(v => /Mei-?Jia|美佳|HsiaoChen|曉臻|HsiaoYu|曉雨|Google/i.test(v.name)) || ok.find(v => v.localService) || ok[0] || null;
}
// 主要用 Google 翻譯的台灣國語語音（tl=zh-TW），每台平板聽起來都一樣；
// 連不到或播放失敗時，退回平板內建的台灣聲音
const GOOGLE_TTS = (q, tl = "zh-TW") => `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&ttsspeed=${tl === "zh-TW" ? 0.8 : 0.7}&q=${encodeURIComponent(q)}`;
let zhPending = null; // 平板還沒解鎖播放時，先記住要念的，孩子點一下畫面就用 Google 念（不換成平板的怪聲音）
const zhAudio = typeof Audio !== "undefined" ? new Audio() : null;
let zhAudioQueue = [], zhGoogleOK = true;
// iPad 要在使用者第一次點畫面時「解鎖」播放，之後程式自動念題目才念得出來
if (zhAudio) {
  // 用一小段靜音音檔真的播一次（沒有音檔的 play() 在 iOS 解不了鎖），之後程式自動念題目才會用 Google 的聲音，不會一下 Google 一下平板聲音
  const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  let unlocked = false;
  const unlock = () => {
    if (unlocked) return;
    if (zhAudio.src && !zhAudio.paused) { unlocked = true; return; } // 已經在念了
    const pending = zhPending; zhPending = null;
    zhAudio.src = SILENT;
    zhAudio.play().then(() => { unlocked = true; if (pending) speakGoogle(pending.text, pending.tl); }).catch(() => {});
  };
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("touchend", unlock, true);
}
// Google 一次最多約 200 字，長句照標點切開依序念
function splitForTts(text) {
  const parts = text.split(/(?<=[，。！？、；：,.!?])/).map(x => x.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) { if (out.length && (out[out.length - 1] + p).length <= 90) out[out.length - 1] += p; else out.push(p); }
  return out.flatMap(p => p.length <= 180 ? [p] : p.match(/.{1,180}/g));
}
function zhSplitLang(text) {
  const out = [];
  text.split(/([A-Za-z][A-Za-z'’\-]*(?: [A-Za-z][A-Za-z'’\-]*)*)/).forEach((part, i) => {
    const isEn = i % 2 === 1 && part.replace(/[^A-Za-z]/g, "").length >= 2;
    const tl = isEn ? "en" : "zh-TW";
    if (!part.trim() || (!isEn && !/[\u4e00-\u9fff0-9A-Za-z]/.test(part))) return; // 只剩標點就不念
    if (out.length && out[out.length - 1][1] === tl) out[out.length - 1][0] += part; else out.push([part, tl]);
  });
  return out.length ? out : [[text, "zh-TW"]];
}
function speakZhDevice(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-TW";
  u.rate = 0.8;
  // 每次重找：聲音清單常常晚一點才載入，不能記住一開始找到的（可能是大陸的）聲音
  const v = pickZhVoice();
  if (v) u.voice = v; // 找不到台灣聲音就不指定，只設定 lang=zh-TW，不會退回大陸聲音
  speakUtterance(u);
}
// 國語、英文都用 Google 的聲音（台灣國語 zh-TW、英文 en-US），每台手機平板聽起來都一樣
// 只有連不到 Google 時才用平板的聲音；還沒解鎖播放（iPad 第一次）就等孩子點一下再念
function speakGoogle(text, tl = "zh-TW") {
  const say = tl === "zh-TW" ? zhTwText(String(text || "")).trim() : String(text || "").trim();
  if (!say) return true;
  if (!zhAudio || !zhGoogleOK) return false;
  window.speechSynthesis?.cancel();
  zhAudio.pause();
  // 國語句子裡夾的英文單字（兩個字母以上）改用英文聲音念，中文聲音念英文會有怪腔調
  zhAudioQueue = (tl === "zh-TW" ? zhSplitLang(say) : [[say, tl]]).flatMap(([part, ptl]) => splitForTts(part).map(q => [q, ptl]));
  const playNext = () => {
    const item = zhAudioQueue.shift();
    if (!item) return;
    const [chunk, ctl] = item;
    zhAudio.onended = playNext;
    zhAudio.onerror = () => { zhGoogleOK = false; zhAudioQueue = []; (tl === "zh-TW" ? speakZhDevice : speakEnDevice)(say); setTimeout(() => { zhGoogleOK = true; }, 60000); }; // 連不到 Google：先用平板聲音，一分鐘後再試
    zhAudio.src = GOOGLE_TTS(chunk, ctl);
    const pr = zhAudio.play();
    if (pr && pr.catch) pr.catch(err => { if (err && err.name === "NotAllowedError") zhPending = { text: say, tl }; });
  };
  playNext();
  return true;
}
// === 念之前整理文字（只影響聲音，畫面不變）===
// 多音字：照畫面上的注音（課本讀法）念。先找資料裡有標注音的詞句（ZH_DATA、英文單字的中文），找不到用自動注音 autoReadings；
// 遇到 Google 常念錯的讀法就換成同音字（例：課本連接詞「和」念 ㄏㄢˋ，Google 會念 ㄏㄜˊ）
const ZH_SAY_FIX = {
  "和": { "ㄏㄢˋ": "汗" }, "數": { "ㄕㄨˇ": "鼠" }, "量": { "ㄌㄧㄤˊ": "良" }, "長": { "ㄓㄤˇ": "掌" }, "種": { "ㄓㄨㄥˋ": "眾" },
  "重": { "ㄔㄨㄥˊ": "蟲" }, "倒": { "ㄉㄠˋ": "到" }, "差": { "ㄔㄚˋ": "岔" }, "中": { "ㄓㄨㄥˋ": "眾" }, "空": { "ㄎㄨㄥˋ": "控" },
  "得": { "ㄉㄜˊ": "德" }, "為": { "ㄨㄟˊ": "圍" }, "好": { "ㄏㄠˋ": "號" }, "當": { "ㄉㄤˋ": "盪" }, "轉": { "ㄓㄨㄢˋ": "賺" },
  "分": { "ㄈㄣˋ": "份" }, "樂": { "ㄩㄝˋ": "月" }, "覺": { "ㄐㄧㄠˋ": "叫" }, "了": { "ㄌㄧㄠˇ": "瞭" },
};
let zhSayBopoMap = null;
function zhSayBopo() {
  if (zhSayBopoMap) return zhSayBopoMap;
  zhSayBopoMap = new Map();
  const cjkLen = s => [...s].filter(c => /[\u4e00-\u9fff]/.test(c)).length;
  const add = (zh, bopo) => { if (typeof zh === "string" && typeof bopo === "string" && cjkLen(zh) === bopo.trim().split(/\s+/).length) zhSayBopoMap.set(zh, bopo.trim()); };
  const walk = o => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(walk);
    add(o.zh, o.bopo); add(o.word, o.wordBopo); Object.values(o).forEach(walk); };
  walk(typeof ZH_DATA !== "undefined" ? ZH_DATA : null);
  Object.values(typeof GRADES !== "undefined" ? GRADES : {}).forEach(g => walk(g?.data?.WORDS));
  return zhSayBopoMap;
}
function zhSayPoly(text) {
  const known = zhSayBopo().get(text);
  const rs = known ? known.split(/\s+/) : autoReadings(text);
  let k = 0;
  return [...text].map(c => { if (!/[\u4e00-\u9fff]/.test(c)) return c; const r = rs[k++]; return ZH_SAY_FIX[c]?.[r] || c; }).join("");
}
// 符號：Google 會把符號照字念出來或亂念 → 注音和表情符號拿掉（只念一個注音符號時保留）、＿＿ 變停頓、
// □ 念「方框」、(　) 念「括弧」、算式符號念成字、11/2 念成「11月2日」
function zhSaySymbols(text) {
  let s = text;
  if (/[\u4e00-\u9fff]/.test(s)) s = s.replace(/[ㄅ-ㄩ]+[ˊˇˋ˙]?|[ˊˇˋ˙]/g, "");
  return s.replace(/\p{Extended_Pictographic}|\uFE0F|\u20E3|\u200D/gu, "")
    .replace(/[①-⑳]/g, c => `第${c.charCodeAt(0) - 0x245F}題，`)
    .replace(/[=＝]\s*[?？]/g, "等於多少").replace(/(^|[，,、（(\s])[?？](?=[\u4e00-\u9fff])/g, "$1問號")
    .replace(/[＿_]{2,}|＿/g, "，").replace(/[□☐]/g, "方框").replace(/[(（]\s*[　 ]*\s*[)）]/g, "括弧")
    .replace(/(\d{1,2})\/(\d{1,2})(?!\d)/g, "$1月$2日")
    .replace(/\s*[＋+]\s*/g, "加").replace(/\s*[−－]\s*/g, "減").replace(/(\d|方框|括弧) - (?=\d|方框|括弧)/g, "$1減").replace(/(\d)-(\d)/g, "$1到$2")
    .replace(/\s*[×✕]\s*/g, "乘").replace(/\s*÷\s*/g, "除以").replace(/\s*[＝=]\s*/g, "等於").replace(/\s*[>＞]\s*/g, "大於").replace(/\s*[<＜]\s*/g, "小於")
    .replace(/[✓✔]/g, "勾").replace(/[○◯]/g, "圈").replace(/[✗✘]/g, "叉").replace(/[・·•]/g, "，").replace(/[「」『』]/g, "").replace(/\s{2,}/g, " ").trim();
}
const zhSpeechText = text => zhTwText(zhSaySymbols(zhSayPoly(String(text || "")))).trim();
function speakZh(text) {
  const say = zhSpeechText(text);
  if (!say) return;
  if (!speakGoogle(say, "zh-TW")) speakZhDevice(say);
}

const zhLesson = (id) => ZH?.lessons.find(l => l.id === id);
const zhProgressOf = (p = getProfile()) => (p ? (p.zhProgress = p.zhProgress || {}) : {});
function recordZh(zh, hit) {
  const p = getProfile(); if (!p) return;
  const prog = zhProgressOf(p);
  const r = prog[zh] || { seen: 0, correct: 0, wrong: 0, streak: 0, mastered: false };
  r.seen++;
  if (hit) { r.correct++; r.streak = (r.streak || 0) + 1; p.stars = (p.stars || 0) + 1; if (r.streak >= MASTER_STREAK) r.mastered = true; }
  else { r.wrong++; r.streak = 0; r.mastered = false; }
  prog[zh] = r;
  logAnswer("zh", zh, hit);
  saveStore();
}

// 注音拆解：「ㄒㄧㄠˇ」→ { symbols: ["ㄒ","ㄧ","ㄠ"], tone: "ˇ" }；一聲 tone = ""
const splitSyl = (r) => { const m = r.match(TONE_MARK_RE); return { symbols: [...r.replace(TONE_MARK_RE, "")], tone: m ? m[0] : "" }; };
const TONES = [["", "一聲"], ["ˊ", "二聲"], ["ˇ", "三聲"], ["ˋ", "四聲"], ["˙", "輕聲"]];
// 容易搞混的注音（考試常考）
const CONFUSE = [["ㄓ","ㄗ"],["ㄔ","ㄘ"],["ㄕ","ㄙ"],["ㄐ","ㄑ","ㄒ"],["ㄅ","ㄆ"],["ㄉ","ㄊ"],["ㄋ","ㄌ"],["ㄈ","ㄏ"],["ㄍ","ㄎ"],["ㄢ","ㄤ"],["ㄣ","ㄥ"],["ㄛ","ㄜ"],["ㄟ","ㄝ"],["ㄠ","ㄡ"]];
const confusableOf = (c) => (CONFUSE.find(g => g.includes(c)) || []).filter(x => x !== c);
const ALL_SYMBOLS = [..."ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ"];

// 把一個詞的注音改一點點（換聲調或換成容易混淆的符號），當選擇題的錯誤選項
function bopoVariants(bopo) {
  const syls = bopo.split(" ");
  const out = new Set();
  for (let tries = 0; tries < 40 && out.size < 6; tries++) {
    const k = Math.floor(Math.random() * syls.length);
    const { symbols, tone } = splitSyl(syls[k]);
    let next;
    if (Math.random() < 0.5) {
      const others = TONES.map(t => t[0]).filter(t => t !== tone && t !== "˙");
      next = symbols.join("") + others[Math.floor(Math.random() * others.length)];
    } else {
      const idx = symbols.findIndex(c => confusableOf(c).length);
      if (idx < 0) continue;
      const alt = confusableOf(symbols[idx]);
      const sym = [...symbols]; sym[idx] = alt[Math.floor(Math.random() * alt.length)];
      next = sym.join("") + tone;
    }
    const v = [...syls]; v[k] = next;
    const s = v.join(" ");
    if (s !== bopo) out.add(s);
  }
  return [...out];
}

// === 國語首頁區塊（放在首頁「國語」分頁）===
function renderZhHomeSection() {
  const wrap = el("div", {});
  const prog = zhProgressOf();
  const today = dayISO();
  const old = el("details", { class: "home-old" }, el("summary", { class: "home-old__sum" }));
  // 注音總複習、老師的考卷：還有注音／期中的考試才放上面，考完收進「以前學過的」
  const bopoSoon = allExams(getProfile(), Infinity).some(x => x.date >= today && /^#\/(bopo|midterm)/.test(x.hash || ""));
  const mid = renderMidEntry("zh"); if (mid) (bopoSoon ? wrap : old).appendChild(mid); // 📄 期中考複習卷（老師的考卷）
  if (ZH.lessons.some(l => l.kind !== "chars")) (bopoSoon ? wrap : old).append(renderBopoEntry(), renderToneDrillEntry()); // 一年級：注音總複習、聲調位置特訓
  homeSortItems(ZH.lessons).forEach(({ item: l, past }) => {
    const items = l.kind === "chars" ? l.chars : l.words;
    const learned = items.filter(w => prog[w.zh]?.mastered).length;
    (past ? old : wrap).appendChild(el("section", { class: "hero" },
      el("div", { class: "hero__head" },
        el("h1", { class: "hero__title" }, `${l.emoji} `, rubyEl(l.title, l.titleBopo, "span")),
        el("div", { class: "hero__sub" }, l.kind === "chars" ? `${items.length} 個生字・學會 ${learned} 個` : `複習 ${items.length} 個詞・學會 ${learned} 個`)),
      el("div", { class: "zh-chips" }, l.kind === "chars"
        ? l.chars.slice(0, 9).map(c => el("div", { class: `zh-chip ${prog[c.zh]?.mastered ? "zh-chip--done" : ""}` }, rubyEl(c.zh, c.bopo, "span", { class: "zh-chip__char" })))
        : l.words.slice(0, 8).map(w => el("div", { class: `zh-chip ${prog[w.zh]?.mastered ? "zh-chip--done" : ""}` }, el("span", { class: "zh-chip__emoji" }, w.emoji), bopoWordEl(w.bopo, { class: "bopo-word--sm" })))),
      homeLearnBtns(`#/teach/zh?l=${l.id}`, `#/zh/${l.id}`)
    ));
  });
  homeOldFinish(wrap, old);
  return wrap;
}

// === 課的頁面：練習方式 + 詞語 + 課文 ===
const ZH_MODES = [
  ["card",   "🃏", "注音卡"],
  ["listen", "👂", "聽音選注音"],
  ["tone",   "🎵", "加聲調"],
  ["spell",  "🔤", "拼注音"],
  ["write",  "✍️", "寫注音"],
  ["toneplace", "📍", "聲調位置"],
];
function renderZhLesson(id) {
  const l = zhLesson(id);
  if (!l) return renderEmpty("#/", "找不到這一課");
  if (l.kind === "chars") return renderZhCharLesson(l);
  const prog = zhProgressOf();
  const root = el("div", {});
  root.appendChild(renderHeader(`${l.emoji} ${l.title}`, { back: "#/" }));
  const app = el("main", { class: "app" });
  app.appendChild(questEntryBtn("zh", l.id));
  app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t("✏️ 選一種練習")),
    el("div", { class: "mode-grid" }, [...ZH_MODES, ...(l.sentences ? [["sentence", "🔗", "連句子"]] : [])].map(([m, emoji, label]) =>
      el("button", { class: "mode-btn", onclick: () => navigate(`#/zhplay/${m}?l=${l.id}`) }, el("span", { class: "mode-btn__emoji" }, emoji), t(label))))));

  // 這一課練的注音符號（點一個念一個）
  if (l.symbols) app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t("ㄅ 這課的注音符號（點一個聽一個）")),
    el("div", { class: "zh-symbols" }, l.symbols.map(sy => el("button", { class: "zh-symbol", onclick: () => speakZh(ZH_SYMBOL_SAY[sy] || sy) }, sy)))));

  // 課文：點一句念一句（沒有課文就不顯示）
  if (l.text?.length) app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t(l.textTitle || "📖 課文（點一句聽一句）")),
    el("div", { class: "zh-text" }, l.text.map(line => {
      // bopoOnly：課本只有注音（一年級），照課本只顯示注音；answer：猜謎的答案，點一下才打開
      const b = el("button", { class: "zh-text__line", onclick: () => { speakZh(line.zh); if (line.answer && !b.querySelector(".zh-answer")) b.append(el("span", { class: "zh-answer" }, t("　答案："), rubyEl(line.answer.zh, line.answer.bopo, "span"))); } },
        line.bopoOnly ? bopoWordEl(line.bopo, { class: "bopo-word--lg" }) : rubyEl(line.zh, line.bopo, "span"),
        line.answer ? el("span", { class: "zh-answer__hint" }, t("（點一下看答案）")) : null);
      return b;
    }))));

  if (l.pending?.length) app.appendChild(el("div", { class: "b2-note" }, l.pending.map(p => el("div", {}, t(`第${p.no}題 `), bopoWordEl(p.bopo, { class: "bopo-word--sm" }), t(`：${p.note}，還沒放進練習`)))));
  app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t(`📝 複習詞語（共 ${l.words.length}）`)),
    el("div", { class: "word-list zh-word-list" }, l.words.map(w =>
      el("div", { class: "word-row" },
        el("span", { class: "word-row__emoji" }, w.emoji),
        el("div", { class: "word-row__text" },
          el("div", { class: "zh-row__bopo" }, el("span", { class: "zh-row__no" }, `${w.no}.`), bopoWordEl(w.bopo), prog[w.zh]?.mastered ? el("span", { class: "word-row__star" }, " ⭐") : null),
          el("div", { class: "word-row__zh" }, rubyEl(w.zh, w.bopo, "span"), w.note ? el("span", { class: "zh-note" }, `（${w.note}）`) : null)),
        el("button", { class: "word-row__speak", onclick: () => speakZh(w.zh), "aria-label": `念 ${w.zh}` }, "🔊"))))));
  root.appendChild(app);
  return root;
}

// 共用：練習頁外框
function zhShell(l, title) {
  const root = el("div", {});
  const header = renderHeader(`${title}・${l.title.split(" ")[0]}`, { back: `#/zh/${l.id}` });
  root.appendChild(header);
  const app = el("main", { class: "app" });
  root.appendChild(app);
  return { root, app, progressLabel: $(".header__progress", header) };
}
function zhResult(app, l, mode, score, total, missed) {
  const again = () => navigate(`#/zhplay/${mode}?l=${l.id}`);
  app.replaceChildren(renderResultBlock(`答對 ${score} / ${total}`, score === total ? "🌟" : score >= total * 0.7 ? "🎉" : "💪", "再來一次", again,
    missed && missed.size ? el("div", { class: "zh-missed" }, el("div", { class: "zh-missed__title" }, t("要再練的：")),
      [...missed].map(zh => { const w = l.words.find(x => x.zh === zh); return el("span", { class: "zh-chip" }, w.emoji, bopoWordEl(w.bopo, { class: "bopo-word--sm" })); })) : null));
}

// === 🃏 注音卡：看注音念念看，點一下翻面看國字、聽發音 ===
function renderZhCard(l) {
  const { root, app, progressLabel } = zhShell(l, "🃏 注音卡");
  const words = shuffle(l.words);
  let i = 0;
  const render = () => {
    if (i >= words.length) { app.replaceChildren(renderResultBlock("看完一輪了！", "🎉", "再看一次", () => { i = 0; render(); })); return; }
    const w = words[i];
    progressLabel.textContent = `${i + 1}/${words.length}`;
    let flipped = false;
    const card = el("button", { class: "zh-card" });
    const front = () => card.replaceChildren(el("div", { class: "zh-card__emoji" }, w.emoji), bopoWordEl(w.bopo, { class: "bopo-word--xl" }), el("div", { class: "flashcard__hint" }, t("先念念看，再點卡片")));
    const back = () => card.replaceChildren(el("div", { class: "zh-card__emoji" }, w.emoji), rubyEl(w.zh, w.bopo, "div", { class: "zh-card__zh" }), el("div", { class: "flashcard__hint" }, t("再點一次翻回來")));
    card.addEventListener("click", () => { flipped = !flipped; flipped ? back() : front(); speakZh(w.zh); });
    front();
    app.replaceChildren(card, el("div", { class: "flash-actions" },
      el("button", { class: "btn btn--success", onclick: () => { recordZh(w.zh, true); dingCorrect(); i++; render(); } }, t("✅ 我會念")),
      el("button", { class: "btn btn--ghost", onclick: () => { i++; render(); } }, t("🔁 再練習"))));
  };
  render();
  return root;
}

// === 👂 聽音選注音：聽發音，選出正確的注音（錯的選項只差一點點）===
function renderZhListen(l) {
  const { root, app, progressLabel } = zhShell(l, "👂 聽音選注音");
  const words = shuffle(l.words);
  let i = 0, score = 0;
  const missed = new Set();
  const render = () => {
    if (i >= words.length) return zhResult(app, l, "listen", score, words.length, missed);
    const w = words[i];
    progressLabel.textContent = `${i + 1}/${words.length}・${score}分`;
    const wrong = shuffle(bopoVariants(w.bopo)).slice(0, 2);
    const other = shuffle(l.words.filter(x => x.bopo !== w.bopo && x.bopo.split(" ").length === w.bopo.split(" ").length)).map(x => x.bopo)[0];
    const opts = shuffle([w.bopo, ...wrong, ...(other ? [other] : [])]).slice(0, 4);
    if (!opts.includes(w.bopo)) opts[0] = w.bopo;
    let locked = false;
    const feedback = el("div", { class: "quiz-feedback" });
    const grid = el("div", { class: "zh-opts" });
    shuffle(opts).forEach(o => {
      const b = el("button", { class: "zh-opt" }, bopoWordEl(o, { class: "bopo-word--lg" }));
      b.addEventListener("click", () => {
        if (locked) return; locked = true;
        if (o === w.bopo) {
          b.classList.add("zh-opt--ok"); feedback.textContent = "答對了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
          if (!missed.has(w.zh)) score++;
          recordZh(w.zh, true); dingCorrect();
          setTimeout(() => { i++; render(); }, 1100);
        } else {
          b.classList.add("zh-opt--bad"); missed.add(w.zh); recordZh(w.zh, false); buzzWrong();
          feedback.textContent = "再聽一次，仔細比比看"; feedback.className = "quiz-feedback quiz-feedback--wrong shake";
          [...grid.children].forEach(x => { if (x === b) x.disabled = true; });
          setTimeout(() => { locked = false; speakZh(w.zh); }, 700);
        }
      });
      grid.appendChild(b);
    });
    app.replaceChildren(
      el("div", { class: "quiz-prompt" }, el("div", { class: "quiz-prompt__emoji" }, w.emoji),
        el("button", { class: "icon-btn icon-btn--big icon-btn--accent", onclick: () => speakZh(w.zh), "aria-label": "再聽一次" }, "🔊"),
        el("div", { class: "quiz-prompt__hint" }, t("聽一聽，選出正確的注音"))),
      grid, feedback);
    setTimeout(() => speakZh(w.zh), 250);
  };
  render();
  return root;
}

// === 🎵 加聲調：一個字的聲調被蓋起來，選出正確的聲調 ===
function renderZhTone(l) {
  const { root, app, progressLabel } = zhShell(l, "🎵 加聲調");
  // 每個詞挑一個字來考（避開輕聲以外都可以；輕聲也考）
  const qs = shuffle(l.words).map(w => ({ w, k: Math.floor(Math.random() * w.bopo.split(" ").length) }));
  let i = 0, score = 0;
  const missed = new Set();
  const render = () => {
    if (i >= qs.length) return zhResult(app, l, "tone", score, qs.length, missed);
    const { w, k } = qs[i];
    progressLabel.textContent = `${i + 1}/${qs.length}・${score}分`;
    const syls = w.bopo.split(" ");
    const target = splitSyl(syls[k]);
    const show = (tone, cls) => {
      const row = el("span", { class: "bopo-word bopo-word--xl" });
      syls.forEach((r, j) => {
        if (j !== k) { row.appendChild(bopoColEl(r)); return; }
        const col = bopoColEl(target.symbols.join("") + (tone ?? ""));
        col.classList.add("zh-tone-target"); if (cls) col.classList.add(cls);
        row.appendChild(col);
      });
      return row;
    };
    const wordBox = el("div", { class: "zh-tone-word" }, show("", "zh-tone-target--ask"));
    const feedback = el("div", { class: "quiz-feedback" });
    let locked = false;
    const btns = el("div", { class: "zh-tones" }, TONES.map(([tn, name]) => {
      const b = el("button", { class: "zh-tone-btn" }, el("span", { class: "zh-tone-btn__mark" }, tn || "ˉ"), t(name));
      b.addEventListener("click", () => {
        if (locked) return;
        if (tn === target.tone) {
          locked = true;
          wordBox.replaceChildren(show(tn, "zh-tone-target--ok"));
          feedback.textContent = "答對了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
          if (!missed.has(w.zh)) score++;
          recordZh(w.zh, true); dingCorrect(); speakZh(w.zh);
          setTimeout(() => { i++; render(); }, 1200);
        } else {
          b.disabled = true; missed.add(w.zh); recordZh(w.zh, false); buzzWrong();
          feedback.textContent = "再聽一次～"; feedback.className = "quiz-feedback quiz-feedback--wrong shake";
          speakZh(w.zh);
        }
      });
      return b;
    }));
    app.replaceChildren(
      el("div", { class: "quiz-prompt" }, el("div", { class: "quiz-prompt__emoji" }, w.emoji), wordBox,
        el("button", { class: "icon-btn icon-btn--accent", style: "width: 52px; height: 52px; font-size: 24px; margin: 8px auto 0;", onclick: () => speakZh(w.zh), "aria-label": "聽" }, "🔊"),
        el("div", { class: "quiz-prompt__hint" }, t("黃色框的字是第幾聲？"))),
      btns, feedback);
    setTimeout(() => speakZh(w.zh), 250);
  };
  render();
  return root;
}

// === 🔤 拼注音（聽寫）：聽發音，一個字一個字點注音、選聲調 ===
function renderZhSpell(l) {
  const { root, app, progressLabel } = zhShell(l, "🔤 拼注音");
  const words = shuffle(l.words);
  let i = 0, score = 0;
  const missed = new Set();
  const render = () => {
    if (i >= words.length) return zhResult(app, l, "spell", score, words.length, missed);
    const w = words[i];
    const syls = w.bopo.split(" ").map(splitSyl);
    let s = 0; // 第幾個字
    progressLabel.textContent = `${i + 1}/${words.length}・${score}分`;
    const doneRow = el("div", { class: "bopo-word bopo-word--xl zh-spell-done" });
    const stage = el("div", {});
    const feedback = el("div", { class: "quiz-feedback" });
    const nextSyl = () => {
      if (s >= syls.length) {
        feedback.textContent = "答對了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
        if (!missed.has(w.zh)) score++;
        recordZh(w.zh, true); dingCorrect(); speakZh(w.zh);
        stage.replaceChildren(rubyEl(w.zh, w.bopo, "div", { class: "zh-card__zh" }));
        setTimeout(() => { i++; render(); }, 1400);
        return;
      }
      const target = syls[s];
      const pool = new Set(target.symbols);
      target.symbols.forEach(c => confusableOf(c).forEach(x => pool.size < target.symbols.length + 2 && pool.add(x)));
      while (pool.size < target.symbols.length + 2) pool.add(ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)]);
      const tiles = shuffle([...pool]);
      const filled = [];
      let tone = null;
      const slots = el("div", { class: "zh-slots" });
      const tileRow = el("div", { class: "spell-tiles" });
      const toneRow = el("div", { class: "zh-tones zh-tones--sm" });
      const draw = () => {
        slots.replaceChildren(...target.symbols.map((_, j) =>
          el("button", { class: `spell-slot ${filled[j] ? "spell-slot--filled" : ""}`, onclick: () => { if (filled[j]) { filled.splice(j); draw(); } } }, filled[j] || "")),
          el("span", { class: `zh-tone-slot ${tone !== null ? "spell-slot--filled" : ""}` }, tone === null ? "？" : (tone || "ˉ")));
        tileRow.replaceChildren(...tiles.map(c => el("button", { class: "spell-tile", onclick: () => { if (filled.length < target.symbols.length) { filled.push(c); draw(); check(); } } }, c)));
        toneRow.replaceChildren(...TONES.map(([tn, name]) => el("button", { class: `zh-tone-btn ${tone === tn ? "zh-tone-btn--on" : ""}`, onclick: () => { tone = tn; draw(); check(); } }, el("span", { class: "zh-tone-btn__mark" }, tn || "ˉ"), t(name))));
      };
      const check = () => {
        if (filled.length < target.symbols.length || tone === null) return;
        if (filled.join("") === target.symbols.join("") && tone === target.tone) {
          doneRow.appendChild(bopoColEl(target.symbols.join("") + target.tone));
          dingCorrect(); s++; feedback.textContent = ""; nextSyl();
        } else {
          missed.add(w.zh); recordZh(w.zh, false); buzzWrong();
          const symOk = filled.join("") === target.symbols.join("");
          feedback.textContent = symOk ? "注音對了，聲調再想想！" : "再聽一次，注音不太對喔";
          feedback.className = "quiz-feedback quiz-feedback--wrong shake";
          if (!symOk) filled.length = 0;
          tone = null; draw(); speakZh(w.zh);
        }
      };
      draw();
      stage.replaceChildren(
        el("div", { class: "zh-spell-step" }, t(`第 ${s + 1} 個字`), `（共 ${syls.length} 個）`),
        slots, tileRow, el("div", { class: "zh-spell-label" }, t("選聲調：")), toneRow,
        el("div", { class: "spell-actions" },
          el("button", { class: "btn btn--ghost", onclick: () => { filled.length = 0; tone = null; draw(); } }, t("🧹 重來")),
          el("button", { class: "btn btn--ghost", onclick: () => { missed.add(w.zh); filled.length = 0; target.symbols.forEach(c => filled.push(c)); tone = target.tone; draw(); setTimeout(check, 600); } }, t("💡 看答案"))));
    };
    app.replaceChildren(
      el("div", { class: "quiz-prompt" }, el("div", { class: "quiz-prompt__emoji" }, w.emoji),
        el("button", { class: "icon-btn icon-btn--big icon-btn--accent", onclick: () => speakZh(w.zh), "aria-label": "再聽一次" }, "🔊"),
        doneRow),
      stage, feedback);
    nextSyl();
    setTimeout(() => speakZh(w.zh), 250);
  };
  render();
  return root;
}

// === ✍️ 寫注音：描寫，或 看→遮→寫→對（默寫），注音直著寫 ===
function renderZhWrite(l) {
  const { root, app, progressLabel } = zhShell(l, "✍️ 寫注音");
  const words = shuffle(l.words);
  let i = 0;
  let style = STORE.settings.zhWriteStyle === "recall" ? "recall" : "trace";
  const btn = (cls, label, fn) => { const b = el("button", { class: `btn ${cls}` }, t(label)); b.addEventListener("click", fn); return b; };
  const render = () => {
    if (i >= words.length) { app.replaceChildren(renderResultBlock(`寫完 ${words.length} 個詞！`, "🌟", "再寫一次", () => { i = 0; render(); })); return; }
    const w = words[i];
    progressLabel.textContent = `${i + 1}/${words.length}`;
    const tabs = el("div", { class: "pick-tabs pick-tabs--2", style: "margin-bottom: 10px;" },
      [["trace", "✏️ 描寫"], ["recall", "🙈 默寫"]].map(([id, label]) =>
        el("button", { class: `pick-tab ${style === id ? "pick-tab--on" : ""}`, onclick: () => { style = id; STORE.settings.zhWriteStyle = id; saveStore(); render(); } }, t(label))));
    const stepText = el("div", { class: "write-step" });
    const wrap = el("div", { class: "write-canvas-wrap zh-write-wrap" });
    const canvas = el("canvas", { class: "write-canvas zh-write-canvas" });
    const guide = el("div", { class: "write-guide zh-write-guide" }, bopoWordEl(w.bopo, { class: "bopo-word--guide" }));
    wrap.append(guide, canvas);
    const actions = el("div", { class: "write-actions" });
    app.replaceChildren(tabs, el("div", { class: "write-card" },
      el("div", { class: "write-prompt" }, `${w.emoji} `, rubyEl(w.zh, w.bopo, "span")),
      stepText,
      el("button", { class: "icon-btn icon-btn--accent write-speak", onclick: () => speakZh(w.zh), "aria-label": "念出" }, "🔊"),
      wrap, actions));
    const pen = setupCanvas(canvas);
    const next = () => setTimeout(() => { i++; render(); }, 600);
    if (style === "trace") {
      stepText.replaceChildren(t("照著淡淡的注音描寫，聲調也要寫 ✍️"));
      actions.replaceChildren(btn("btn--ghost", "🧹 清除重寫", () => pen.clear()), btn("btn--success", "✅ 寫好了！", inkGate(pen, () => { recordZh(w.zh, true); dingCorrect(); next(); })));
    } else {
      const look = () => {
        guide.style.visibility = ""; guide.classList.add("write-guide--show"); guide.classList.remove("write-guide--check");
        canvas.style.pointerEvents = "none"; pen.clear();
        stepText.replaceChildren(t("① 看：看清楚、念出來"));
        actions.replaceChildren(btn("btn--accent btn--full", "② 記住了，蓋起來 🙈", cover));
        speakZh(w.zh);
      };
      const cover = () => {
        guide.style.visibility = "hidden"; canvas.style.pointerEvents = ""; pen.clear();
        stepText.replaceChildren(t("③ 寫：自己寫寫看，聲調也要寫"));
        actions.replaceChildren(btn("btn--ghost", "🧹 清除", () => pen.clear()), btn("btn--accent", "④ 寫好了，對答案 👀", inkGate(pen, check)));
      };
      const check = () => {
        guide.style.visibility = ""; guide.classList.remove("write-guide--show"); guide.classList.add("write-guide--check");
        stepText.replaceChildren(t("④ 對：跟答案一樣嗎？"));
        actions.replaceChildren(btn("btn--ghost", "🔁 不太對，再一次", () => { recordZh(w.zh, false); look(); }), btn("btn--success", "✅ 寫對了！", () => { recordZh(w.zh, true); dingCorrect(); next(); }));
      };
      setTimeout(look, 0);
    }
    setTimeout(() => { pen.resize(); if (style === "trace") speakZh(w.zh); }, 100);
  };
  render();
  return root;
}

// 注音符號單獨念的時候，用有這個音的字讓 TTS 念得出來
// 注音符號的念法：用同音的國字念（ㄅ 玻、ㄍ 哥、ㄓ 知…）；找不到完全同音國字的（ㄈㄉㄊㄋㄌㄖㄝㄟㄥ）保留符號
const ZH_SYMBOL_SAY = { "ㄧㄢ": "煙", "ㄧㄥ": "英", "ㄨㄞ": "歪", "ㄨㄟ": "威", "ㄅ": "玻", "ㄆ": "坡", "ㄇ": "摸", "ㄈ": "ㄈ", "ㄉ": "ㄉ", "ㄊ": "ㄊ", "ㄋ": "ㄋ", "ㄌ": "ㄌ", "ㄍ": "哥", "ㄎ": "科", "ㄏ": "喝", "ㄐ": "機", "ㄑ": "七", "ㄒ": "西", "ㄓ": "知", "ㄔ": "吃", "ㄕ": "師", "ㄖ": "ㄖ", "ㄗ": "資", "ㄘ": "疵", "ㄙ": "思", "ㄚ": "啊", "ㄛ": "喔", "ㄜ": "鵝", "ㄝ": "ㄝ", "ㄞ": "哀", "ㄟ": "ㄟ", "ㄠ": "凹", "ㄡ": "歐", "ㄢ": "安", "ㄣ": "恩", "ㄤ": "骯", "ㄥ": "ㄥ", "ㄦ": "兒", "ㄧ": "衣", "ㄨ": "屋", "ㄩ": "迂" };

// === 🔗 連句子（習作 p.68）：誰 → 在哪裡 → 做什麼，照課本的三段選 ===
function renderZhSentence(l) {
  const { root, app, progressLabel } = zhShell(l, "🔗 連句子");
  const qs = shuffle(l.sentences);
  let i = 0, score = 0;
  const missed = new Set();
  const render = () => {
    if (i >= qs.length) {
      app.replaceChildren(renderResultBlock(`答對 ${score} / ${qs.length}`, score === qs.length ? "🌟" : score >= qs.length * 0.7 ? "🎉" : "💪", "再來一次", () => navigate(`#/zhplay/sentence?l=${l.id}`),
        missed.size ? el("div", { class: "zh-missed" }, el("div", { class: "zh-missed__title" }, t("要再練的：")), [...missed].map(zh => el("span", { class: "zh-chip" }, zh))) : null));
      return;
    }
    const q = qs[i];
    progressLabel.textContent = `${i + 1}/${qs.length}`;
    let step = 0, wrongHere = false;
    const picked = [];
    const line = el("div", { class: "zh-sent" });
    const opts = el("div", { class: "zh-opts" });
    const feedback = el("div", { class: "quiz-feedback" });
    const sayAll = () => speakZh(`${q.who.zh}${picked.map(p => p.zh).join("")}`);
    const drawLine = () => {
      line.replaceChildren(el("span", { class: "zh-sent__emoji" }, q.emoji), rubyEl(q.who.zh, q.who.bopo, "span", { class: "zh-sent__part" }),
        ...["where", "what"].map((k, idx) => picked[idx] ? rubyEl(picked[idx].zh, picked[idx].bopo, "span", { class: "zh-sent__part zh-sent__part--on" }) : el("span", { class: `zh-sent__blank ${step === idx ? "zh-sent__blank--now" : ""}` }, idx === 0 ? "在哪裡？" : "做什麼？")));
    };
    const ask = () => {
      drawLine();
      if (step > 1) { // 完成
        feedback.textContent = "連好了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
        if (!wrongHere) score++; else missed.add(q.who.zh);
        recordZh(q.who.zh, !wrongHere); dingCorrect(); sayAll();
        opts.replaceChildren(el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => { i++; render(); } }, t("下一題 ▶")));
        return;
      }
      const key = step === 0 ? "where" : "what";
      const answer = q[key];
      const choices = shuffle(l.sentences.map(s => s[key]));
      opts.replaceChildren(...choices.map(c => {
        const b = el("button", { class: "zh-opt" }, rubyEl(c.zh, c.bopo, "span"));
        b.addEventListener("click", () => {
          if (c.zh === answer.zh) { b.classList.add("zh-opt--ok"); picked.push(c); step++; speakZh(c.zh); setTimeout(ask, 500); }
          else { b.classList.add("zh-opt--bad"); b.disabled = true; wrongHere = true; buzzWrong(); feedback.textContent = "再想想，看圖裡的動物在哪裡"; feedback.className = "quiz-feedback quiz-feedback--wrong shake"; }
        });
        return b;
      }));
    };
    app.replaceChildren(el("div", { class: "zh-sent__wrap" }, el("div", { class: "m-hint" }, t("照習作第68頁：先選在哪裡，再選做什麼")), line,
      el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(q.who.zh), "aria-label": "念" }, "🔊")), opts, feedback);
    ask();
    setTimeout(() => autoRead(() => speakZh(q.who.zh)), 250);
  };
  render();
  return root;
}

function renderZhPlay(mode, lessonId) {
  const l = zhLesson(lessonId);
  if (!l) return renderEmpty("#/", "找不到這一課");
  if (l.kind === "chars") return renderZh2Play(mode, l);
  if (mode === "sentence" && !l.sentences) return renderZhLesson(l.id);
  if (mode === "toneplace") return renderToneDrill(l.id);
  return ({ card: renderZhCard, listen: renderZhListen, tone: renderZhTone, spell: renderZhSpell, write: renderZhWrite, sentence: renderZhSentence })[mode]?.(l) || renderZhLesson(l.id);
}
