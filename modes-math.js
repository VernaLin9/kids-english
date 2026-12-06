// === 數學複習（一年級：比長短、高矮、厚薄）===
// 題目用 SVG 隨機畫，點圖作答；進度存在 profile.mathProgress（跟英文、國語分開）

const SVG_NS = "http://www.w3.org/2000/svg";
function svg(tag, attrs = {}, ...children) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  children.flat().forEach(c => c != null && n.appendChild(c));
  return n;
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[rnd(0, arr.length - 1)];
const M_COLORS = [["#ff6fa3", "紅色"], ["#6b8cff", "藍色"], ["#4ec9a8", "綠色"], ["#ffb020", "黃色"], ["#b388ff", "紫色"]];

const mathUnit = (id) => MATH?.units.find(u => u.id === id);
const mathProgressOf = (p = getProfile()) => (p ? (p.mathProgress = p.mathProgress || {}) : {});
function recordMath(topic, hit) {
  const p = getProfile(); if (!p) return;
  const prog = mathProgressOf(p);
  const r = prog[topic] || { seen: 0, correct: 0, wrong: 0 };
  r.seen++;
  if (hit) { r.correct++; p.stars = (p.stars || 0) + 1; } else r.wrong++;
  prog[topic] = r;
  logAnswer("math", topic, hit);
  saveStore();
}

// === 畫東西（都回傳 <g>，並附上 bbox 給點擊區用）===
function drawPencil(x, y, len, color) {
  const h = 22;
  const g = svg("g", {},
    svg("rect", { x, y, width: Math.max(len - 24, 10), height: h, rx: 4, fill: color }),
    svg("rect", { x, y, width: 18, height: h, rx: 4, fill: "#ffd1d1" }),
    svg("polygon", { points: `${x + len - 24},${y} ${x + len},${y + h / 2} ${x + len - 24},${y + h}`, fill: "#f3d9b1" }),
    svg("polygon", { points: `${x + len - 8},${y + h / 2 - 4} ${x + len},${y + h / 2} ${x + len - 8},${y + h / 2 + 4}`, fill: "#3b3a4a" }));
  g.bbox = { x: x - 6, y: y - 10, w: len + 12, h: h + 20 };
  return g;
}
function drawTree(x, baseY, h, color) {
  const g = svg("g", {},
    svg("rect", { x: x - 8, y: baseY - h * 0.45, width: 16, height: h * 0.45, rx: 4, fill: "#b07a4a" }),
    svg("ellipse", { cx: x, cy: baseY - h * 0.65, rx: 34, ry: h * 0.36, fill: color }));
  g.bbox = { x: x - 44, y: baseY - h - 8, w: 88, h: h + 12 };
  return g;
}
function drawBottle(x, baseY, h, color) {
  const g = svg("g", {},
    svg("rect", { x: x - 10, y: baseY - h, width: 20, height: h * 0.25, rx: 4, fill: "#ddd" }),
    svg("rect", { x: x - 26, y: baseY - h * 0.78, width: 52, height: h * 0.78, rx: 10, fill: color }));
  g.bbox = { x: x - 36, y: baseY - h - 8, w: 72, h: h + 12 };
  return g;
}
function drawTower(x, baseY, h, color) {
  const g = svg("g", {},
    svg("rect", { x: x - 22, y: baseY - h * 0.75, width: 44, height: h * 0.75, rx: 4, fill: color }),
    svg("polygon", { points: `${x - 28},${baseY - h * 0.75} ${x},${baseY - h} ${x + 28},${baseY - h * 0.75}`, fill: "#ff6fa3" }),
    svg("rect", { x: x - 6, y: baseY - h * 0.5, width: 12, height: 18, fill: "#fff" }));
  g.bbox = { x: x - 34, y: baseY - h - 8, w: 68, h: h + 12 };
  return g;
}
function drawBook(x, baseY, thick, color, w = 110) {
  const d = 18; // 立體深度
  const g = svg("g", {},
    svg("polygon", { points: `${x},${baseY - thick} ${x + d},${baseY - thick - d * 0.6} ${x + w + d},${baseY - thick - d * 0.6} ${x + w},${baseY - thick}`, fill: color, opacity: 0.85 }),
    svg("polygon", { points: `${x + w},${baseY - thick} ${x + w + d},${baseY - thick - d * 0.6} ${x + w + d},${baseY - d * 0.6} ${x + w},${baseY}`, fill: "#f7f3e8", stroke: "#cbbfa6" }),
    svg("rect", { x, y: baseY - thick, width: w, height: thick, fill: color }));
  for (let i = 4; i < thick - 2; i += 5) g.appendChild(svg("line", { x1: x + w + 2, y1: baseY - thick + i, x2: x + w + d - 2, y2: baseY - thick + i - d * 0.6 * (1 - 0) , stroke: "#cbbfa6", "stroke-width": 1 }));
  g.bbox = { x: x - 6, y: baseY - thick - d - 8, w: w + d + 12, h: thick + d + 12 };
  return g;
}
function drawLine(x, y, w, straight) {
  const path = straight
    ? `M ${x} ${y + rnd(-30, 30)} L ${x + w} ${y + rnd(-30, 30)}`
    : `M ${x} ${y} C ${x + w * 0.3} ${y - rnd(30, 60)}, ${x + w * 0.5} ${y + rnd(30, 60)}, ${x + w * 0.7} ${y + rnd(-50, 50)} S ${x + w} ${y + rnd(-20, 20)}, ${x + w} ${y + rnd(-10, 10)}`;
  const g = svg("g", {}, svg("path", { d: path, fill: "none", stroke: "#3b3a4a", "stroke-width": 6, "stroke-linecap": "round" }));
  g.bbox = { x: x - 10, y: y - 70, w: w + 20, h: 140 };
  return g;
}

// 兩個或三個「不一樣」的數值：差距至少 diff
function distinct(n, min, max, diff) {
  for (let t = 0; t < 200; t++) {
    const v = Array.from({ length: n }, () => rnd(min, max));
    if (v.every((a, i) => v.every((b, j) => i === j || Math.abs(a - b) >= diff))) return v;
  }
  return Array.from({ length: n }, (_, i) => min + i * diff);
}

// === 題目產生器：回傳 { prompt, bopo?, svgNode, items:[{node, bbox, correct}], tf? } ===
const KINDS = {
  pencil: { name: "筆", unit: "枝", measure: ["長", "短"] },
  tree: { name: "樹", unit: "棵", measure: ["高", "矮"] },
  bottle: { name: "瓶子", unit: "個", measure: ["高", "矮"] },
  tower: { name: "塔", unit: "座", measure: ["高", "矮"] },
  book: { name: "書", unit: "本", measure: ["厚", "薄"] },
  toast: { name: "吐司", unit: "片", measure: ["厚", "薄"] },
};
const vertDraw = { tree: drawTree, bottle: drawBottle, tower: drawTower };

function layoutItems(kind, values, colors) {
  // 回傳畫好的 group 陣列（依 values 順序）與 svg 尺寸
  const n = values.length;
  const groups = [];
  if (kind === "pencil") {
    const ys = n === 2 ? [70, 170] : [45, 130, 215];
    values.forEach((len, i) => groups.push(drawPencil(30 + rnd(0, 40), ys[i], len, colors[i])));
    return { groups, h: n === 2 ? 260 : 290 };
  }
  if (kind === "book" || kind === "toast") {
    const xs = n === 2 ? [40, 230] : [15, 145, 275];
    const w = n === 2 ? 110 : 90;
    values.forEach((t, i) => groups.push(drawBook(xs[i], 200, t, kind === "toast" ? "#f3c98b" : colors[i], w)));
    return { groups, h: 240 };
  }
  const xs = n === 2 ? [120, 280] : [70, 200, 330];
  values.forEach((h, i) => groups.push(vertDraw[kind](xs[i], 240, h, colors[i])));
  return { groups, h: 260 };
}

function genCompare(kindList, topic) {
  const kind = pick(kindList);
  const K = KINDS[kind];
  const askIdx = rnd(0, 1);
  const ask = K.measure[askIdx];
  const range = kind === "pencil" ? [90, 300, 50] : (kind === "book" || kind === "toast") ? [12, 46, 12] : [90, 210, 45];
  const values = distinct(2, range[0], range[1], range[2]);
  const colors = shuffle(M_COLORS).slice(0, 2).map(c => c[0]);
  const { groups, h } = layoutItems(kind, values, colors);
  const target = askIdx === 0 ? Math.max(...values) : Math.min(...values);
  return {
    topic, prompt: `哪一${K.unit}${K.name}比較${ask}？`, h,
    items: groups.map((g, i) => ({ node: g, correct: values[i] === target })),
  };
}
function genMost() {
  const kind = pick(["pencil", "tree", "bottle", "tower", "book", "toast"]);
  const K = KINDS[kind];
  const askIdx = rnd(0, 1);
  const range = kind === "pencil" ? [80, 300, 45] : (kind === "book" || kind === "toast") ? [10, 46, 10] : [80, 210, 35];
  const values = distinct(3, range[0], range[1], range[2]);
  const colors = shuffle(M_COLORS).slice(0, 3).map(c => c[0]);
  const { groups, h } = layoutItems(kind, values, colors);
  const target = askIdx === 0 ? Math.max(...values) : Math.min(...values);
  return { topic: "most", prompt: `哪一${K.unit}${K.name}最${K.measure[askIdx]}？`, h, items: groups.map((g, i) => ({ node: g, correct: values[i] === target })) };
}
function genLine() {
  const askStraight = rnd(0, 1) === 1;
  const n = 4;
  const target = rnd(0, n - 1);
  const groups = [];
  const pos = [[20, 70], [210, 70], [20, 190], [210, 190]];
  for (let i = 0; i < n; i++) {
    const straight = i === target ? askStraight : !askStraight;
    groups.push(drawLine(pos[i][0], pos[i][1], 170, straight));
  }
  return { topic: "line", prompt: askStraight ? "哪一條是直線？" : "哪一條是曲線？", h: 260, items: groups.map((g, i) => ({ node: g, correct: i === target })) };
}
function genTF() {
  const kind = pick(["pencil", "tree", "book"]);
  const K = KINDS[kind];
  const range = kind === "pencil" ? [90, 280, 50] : kind === "book" ? [12, 46, 12] : [90, 210, 45];
  const equal = rnd(0, 2) === 0; // 1/3 機率一樣
  let values = equal ? [rnd(range[0], range[1]), 0] : distinct(2, range[0], range[1], range[2]);
  if (equal) values[1] = values[0];
  const cs = shuffle(M_COLORS).slice(0, 2);
  const { groups, h } = layoutItems(kind, values, cs.map(c => c[0]));
  let statement, truth;
  if (rnd(0, 1) === 0) {
    statement = `兩${K.unit}${K.name}一樣${K.measure[0]}`;
    truth = equal;
  } else {
    const m = pick(K.measure);
    statement = `${cs[0][1]}的${K.name}比${cs[1][1]}的${K.name}${m}`;
    truth = !equal && ((m === K.measure[0]) ? values[0] > values[1] : values[0] < values[1]);
  }
  return { topic: "tf", prompt: `對不對？「${statement}」`, h, tf: truth, items: groups.map(g => ({ node: g, correct: null })) };
}

const MATH_TOPICS = {
  line:   { name: "直線和曲線", emoji: "〰️", gen: genLine },
  length: { name: "比長短",     emoji: "✏️", gen: () => genCompare(["pencil"], "length") },
  height: { name: "比高矮",     emoji: "🌳", gen: () => genCompare(["tree", "bottle", "tower"], "height") },
  thick:  { name: "比厚薄",     emoji: "📚", gen: () => genCompare(["book", "toast"], "thick") },
  most:   { name: "三個比一比", emoji: "🥇", gen: genMost },
  tf:     { name: "對不對",     emoji: "✅", gen: genTF },
};

// === 首頁區塊 ===
function renderMathHomeSection() {
  const wrap = el("div", {});
  const old = el("details", { class: "home-old" }, el("summary", { class: "home-old__sum" }));
  const midSoon = allExams(getProfile(), Infinity).some(x => x.date >= dayISO() && x.hash === "#/midterm");
  const mid = renderMidEntry("math"); if (mid) (midSoon ? wrap : old).appendChild(mid);
  const prog = mathProgressOf();
  homeSortItems(MATH.units).forEach(({ item: u, past }) => {
    const done = u.topics.reduce((s, tp) => s + (prog[tp]?.correct || 0), 0);
    (past ? old : wrap).appendChild(el("section", { class: "hero" },
      el("div", { class: "hero__head" },
        el("h1", { class: "hero__title" }, `${u.emoji} `, rubyEl(u.title, u.titleBopo, "span")),
        el("div", { class: "hero__sub" }, `${u.topics.length} 種題型・已答對 ${done} 題`)),
      el("div", { class: "zh-chips" }, u.topics.map(tp => { const T = (u.kind === "calc" ? MATH2_TOPICS : MATH_TOPICS)[tp]; return el("div", { class: "zh-chip" }, el("span", { class: "zh-chip__emoji" }, T.emoji), t(T.name)); })),
      homeLearnBtns(`#/teach/math?u=${u.id}`, `#/math/${u.id}`)
    ));
  });
  homeOldFinish(wrap, old);
  return wrap;
}

// === 📝 模擬小考：跟真的考試一樣，按「開始考試」才出題、交卷才看分數；分數記在 profile.mockExams["math:單元"]（留最近 20 次）===
const mockKey = u => `math:${u.id}`;
const mockList = (key, p = getProfile()) => p?.mockExams?.[key] || [];
function mockSave(key, rec) { examEnd(); const p = getProfile(); if (!p) return; p.mockExams = p.mockExams || {}; const e = activeMission(); if (e) { rec.missionId = e.id; finishMission(e,3,rec.score); } p.mockExams[key] = [...mockList(key, p), rec].slice(-100); saveStore(); } // 考試紀錄頁要看完整歷史：每份卷子留最近 100 次（原本 20）
const mockDay = at => { const d = new Date(at); return `${d.getMonth() + 1}/${d.getDate()}`; };
const mockTime = secs => `${Math.floor(secs / 60)}分${secs % 60}秒`;
function mockSummary(key, p) {
  const L = mockList(key, p);
  if (!L.length) return "還沒考過";
  const last = L[L.length - 1];
  return `最高${Math.max(...L.map(r => r.score))}分・上次${last.score}分(${mockDay(last.at)})・考了${L.length}次`;
}
// 考試前的說明卡；body 是卷子，按「開始考試」才顯示
function mockGate(body, u, practiceHash, key = mockKey(u)) {
  let t0 = Date.now();
  body.style.display = "none";
  const gate = el("section", { class: "mock-gate" },
    el("div", { class: "mock-gate__icon" }, "📝"),
    el("div", { class: "mock-gate__title" }, t("模擬小考")),
    el("ol", { class: "mock-gate__rules" }, ["跟真的考試一樣，自己看注音讀題目", "還沒交卷都可以回去改答案", "全部寫完按「交卷」才知道分數", "分數會記下來，看看有沒有進步"].map(r => el("li", {}, t(r)))),
    el("div", { class: "mock-gate__hist" }, t(mockSummary(key))),
    el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => { gate.remove(); body.style.display = ""; t0 = Date.now(); window.scrollTo(0, 0); examStart(u.title ? `${u.title}・模擬小考` : ""); } }, t("✏️ 開始考試")),
    el("button", { class: "btn btn--ghost btn--full", onclick: () => navigate(practiceHash) }, t("先練習一次")));
  return { el: gate, secs: () => Math.round((Date.now() - t0) / 1000) };
}
// 交卷後：記分數，顯示用了多久、跟上次比、每一大題得幾分
function mockResult(u, score, secs, rows, key = mockKey(u), wrong = []) {
  const prev = mockList(key), last = prev[prev.length - 1];
  const best = prev.length ? Math.max(...prev.map(r => r.score)) : null;
  mockSave(key, { at: Date.now(), score, secs, parts: rows.map(r => r.got), sections: rows, wrong });
  const diff = last ? score - last.score : null;
  const cmp = !last ? "第一次模擬小考，記下來了" : score > best ? `🏆 新紀錄！比上次多${diff}分` : diff > 0 ? `比上次多${diff}分 🎉` : diff === 0 ? "跟上次一樣分數" : `比上次少${-diff}分，看看錯在哪裡`;
  const e = activeMission();
  return el("div", { class: "mock-result" },
    e ? missionButton("回今天的任務","#/") : null,
    el("div", { class: "mock-result__cmp" }, t(cmp)),
    el("div", { class: "mock-result__time" }, t(`用了${mockTime(secs)}`)),
    el("div", { class: "mock-result__rows" }, rows.map(r => el("div", { class: `mock-result__row${r.got < r.max ? " mock-result__row--miss" : ""}` },
      el("span", {}, t(`第${r.no}大題`)), el("b", { "data-nobopo": "" }, `${r.got}/${r.max}`)))));
}

// 選擇題模擬考（國語生字、英文共用）：一題一題寫，選好按「下一題」才換（一定要作答、不能跳過），交卷才看分數
// cfg: { title, back, key, practiceHash, retryHash, practice?, sections:[{ no, name, pts, qs:[{ prompt, say(), options:[{label, text, ok}] | mount(pick), review, tip, rec(ok) }] }] }
//   mount(pick)：自己畫作答區（例如點注音拼出來），作答好呼叫 pick({ text, ok })、改回沒答呼叫 pick(null)
//   practice：練習版，不用按開始、不記模擬考分數；按下一題先對答案，錯了看答案和怎麼記再往下
//   review：錯題再練（交卷後「錯的再練一次」、期中卷錯題本），每題有「💡 先看提示」
//   onFinish({ qs, picks })：交卷後呼叫（期中卷用來記錯題本）；題目可以有 id
function renderChoiceExam(cfg) {
  const u = { id: cfg.key };
  const root = el("div", {});
  const header = renderHeader(cfg.title, { back: cfg.back });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: `app${cfg.practice ? "" : " is-exam"}` });
  root.appendChild(app);
  const body = el("div", {});
  const gate = cfg.practice ? null : mockGate(body, u, cfg.practiceHash, cfg.key);
  app.append(...(gate ? [gate.el] : []), body);
  const qs = cfg.sections.flatMap(sec => sec.qs.map(q => ({ ...q, sec, src: q })));
  const picks = [];
  // 模擬考可以按「◀ 上一題」回去看、改答案（小孩反應）：每一題的畫面留著（寫的字、選的答案都還在），答案交卷時才記
  const views = [];
  let i = 0;
  const ask = () => {
    if (i >= qs.length) return finish();
    const q = qs[i], idx = i;
    progressLabel.textContent = `第${i + 1}/${qs.length}題`;
    if (!cfg.practice && views[idx]) {
      body.replaceChildren(views[idx]);
      if (typeof guard !== "undefined") { guard.shownAt = Date.now(); guard.wrongs = 0; }
      return;
    }
    let picked = null, checked = false;
    const nextBtn = el("button", { class: "btn btn--accent btn--full btn--xl bp-next", disabled: true }, t(i === qs.length - 1 && !cfg.practice ? "✅ 交卷" : cfg.practice ? "✅ 對答案" : "下一題 ▶"));
    const fb = el("div", {});
    const hintBtn = cfg.review && q.tip ? el("button", { class: "btn btn--ghost btn--full ex-hint", onclick: e => e.currentTarget.replaceWith(el("div", { class: "guard-tip" }, el("div", { class: "guard-tip__head" }, t("💡 提示")), el("div", { class: "guard-tip__text" }, typeof q.tip === "string" ? t(q.tip) : q.tip.cloneNode(true)))) }, t("💡 不會？先看提示")) : null;
    const grid = q.mount ? q.mount(o => { if (checked) return; picked = o; nextBtn.disabled = !o; }) : el("div", { class: "zh-opts ex-opts" }, q.options.map(o => {
      const b = el("button", { class: "zh-opt bp-opt ex-opt" }, o.label);
      b.addEventListener("click", () => { if (checked) return; picked = o; grid.querySelectorAll(".ex-opt").forEach(x => x.classList.toggle("bp-opt--on", x === b)); nextBtn.disabled = false; });
      return b;
    }));
    const go = () => { i++; ask(); window.scrollTo(0, 0); };
    nextBtn.addEventListener("click", () => {
      if (!picked) return;
      if (checked) return go();
      picks[idx] = picked;
      if (!cfg.practice) return go();
      q.rec?.(!!picked.ok);
      if (q.noScore) return go();
      // 練習版：馬上對答案
      checked = true;
      const right = q.options ? q.options.find(o => o.ok).text : q.answerText;
      if (picked.check) { // 手寫國字、連不到網路：自己對對看
        fb.replaceChildren(el("div", { class: "guard-tip" }, el("div", { class: "guard-tip__head" }, t("✍️ 網路連不到，自己對對看")),
          el("div", { class: "ex-fb__ans" }, t("你寫"), el("img", { class: "pen-img", src: picked.img, alt: "" }), t("，答案是"), el("b", { class: "bp-missed__ok", "data-nobopo": "1" }, right))));
        nextBtn.replaceChildren(t(i === qs.length - 1 ? "看成績 ▶" : "下一題 ▶"));
        return;
      }
      if (picked.ok) { dingCorrect(); fb.replaceChildren(el("div", { class: "quiz-feedback quiz-feedback--correct pop" }, t("答對了！🎉"))); setTimeout(go, 900); nextBtn.disabled = true; return; }
      buzzWrong();
      fb.replaceChildren(el("div", { class: "guard-tip" }, el("div", { class: "guard-tip__head" }, t("📌 記一記")),
        el("div", { class: "ex-fb__ans" }, t("你寫"), picked.img ? el("img", { class: "pen-img", src: picked.img, alt: "" }) : el("b", { class: "bp-missed__bad", "data-nobopo": "1" }, picked.text), t("，答案是"), el("b", { class: "bp-missed__ok", "data-nobopo": "1" }, right)),
        el("div", { class: "guard-tip__body" }, el("div", { class: "guard-tip__text" }, typeof q.tip === "string" ? t(q.tip) : q.tip),
          el("button", { class: "l-say__btn", "aria-label": "念給我聽", onclick: e => { e.stopPropagation(); speakZh(typeof q.tip === "string" ? q.tip : q.tip.textContent); } }, "🔊"))));
      nextBtn.replaceChildren(t(i === qs.length - 1 ? "看成績 ▶" : "我懂了，下一題 ▶"));
    });
    const backBtn = !cfg.practice && idx > 0 ? el("button", { class: "btn btn--ghost btn--full ex-back", onclick: () => { i = idx - 1; ask(); window.scrollTo(0, 0); } }, t("◀ 上一題（可以回去改）")) : null;
    const view = el("div", {}, el("div", { class: "bp-sec" }, t(`第${q.sec.no}大題・${q.sec.name}`)),
      el("div", { class: "c-qcard ex-q" }, q.prompt, el("button", { class: `icon-btn icon-btn--accent m-speak${q.listen ? " m-speak--listen" : ""}`, onclick: () => q.say(), "aria-label": q.listen ? "聽題目" : "念題目" }, "🔊")),
      grid, hintBtn || "", fb, el("div", { class: "bp-next__hint" }, t(q.pen ? "選好、描好再按下一題（描的不算分）" : q.mount ? "拼好了再按（一定要作答）" : "選好了再按下一題（一定要選一個）")), nextBtn, backBtn);
    views[idx] = view;
    body.replaceChildren(view);
    if (typeof guard !== "undefined") { guard.shownAt = Date.now(); guard.wrongs = 0; }
    setTimeout(() => q.listen ? q.say() : autoRead(q.say), 250);
  };
  const finish = () => {
    progressLabel.textContent = "交卷了";
    // 手寫的國字電腦沒辦法看（連不到網路）→ 請大人看一看寫對了沒有，再算分數
    const pend = qs.map((q, k) => [q, picks[k]]).filter(([, p]) => p?.check);
    if (pend.length) {
      const rows = pend.map(([q, p]) => {
        const mark = ok => { p.ok = ok; p.check = false; p.text = ok ? q.answerText : "寫錯了"; row.querySelectorAll(".pen-chk__btn").forEach((b, i) => b.classList.toggle("pen-chk__btn--on", i === (ok ? 0 : 1))); if (pend.every(([, x]) => !x.check)) go.disabled = false; };
        const row = el("div", { class: "pen-chk__row" }, el("img", { class: "pen-img pen-img--big", src: p.img, alt: "" }),
          el("div", { class: "pen-chk__ans" }, t("答案："), el("b", { "data-nobopo": "1" }, q.answerText)),
          el("div", { class: "pen-chk__btns" }, el("button", { class: "btn btn--ghost pen-chk__btn", onclick: () => mark(true) }, t("✓ 寫對了")), el("button", { class: "btn btn--ghost pen-chk__btn", onclick: () => mark(false) }, t("✗ 寫錯了"))));
        return row;
      });
      const go = el("button", { class: "btn btn--accent btn--full btn--xl", disabled: true, onclick: finish }, t("看成績 ▶"));
      body.replaceChildren(el("div", { class: "pen-chk" }, el("div", { class: "zh-missed__title" }, t("✍️ 網路連不到，電腦看不到手寫的國字，請爸爸媽媽對一對：")), rows, go));
      window.scrollTo(0, 0);
      return;
    }
    // noScore（照樣寫短語、造句這種沒有標準答案的）不計分；percent：原卷沒寫配分，照答對幾題換成 100 分
    const rows = cfg.sections.map(sec => ({ no: sec.no, got: 0, max: sec.qs.filter(q => !q.noScore).length * sec.pts })).filter(r => r.max > 0);
    let score = 0;
    const wrong = [];
    if (!cfg.practice) qs.forEach((q, k) => q.rec?.(!!picks[k]?.ok)); // 模擬考可以回去改，交卷時才記學習紀錄
    qs.forEach((q, k) => { if (q.noScore) return; const r = rows.find(x => x.no === q.sec.no); if (picks[k].ok) { score += q.sec.pts; r.got += q.sec.pts; } else wrong.push([q, picks[k]]); });
    if (cfg.percent) { const max = rows.reduce((n, r) => n + r.max, 0); score = max ? Math.round(score * 100 / max) : 0; }
    if (!wrong.length) { dingCorrect(); confetti(); } else buzzWrong();
    cfg.onFinish?.({ qs, picks });
    // 錯的再練一次：只留錯的題目、練習版（馬上對答案）＋每題可以先看提示
    const redo = () => {
      const bad = new Set(wrong.map(([q]) => q.src));
      const sections = cfg.sections.map(sec => ({ ...sec, qs: sec.qs.filter(q => bad.has(q)).map(q => q.options ? { ...q, options: shuffle([...q.options]) } : q) })).filter(sec => sec.qs.length);
      document.getElementById("app").replaceChildren(renderChoiceExam({ ...cfg, title: "🔁 錯題再練", practice: true, review: true, percent: false, sections }));
      window.scrollTo(0, 0);
    };
    const wrongList = wrong.length ? el("div", { class: "bp-missed ex-wrong" }, el("div", { class: "zh-missed__title" }, t(`❌ 錯了${wrong.length}題，錯在這裡：`)),
      wrong.map(([q, p]) => el("div", { class: "bp-missed__row" }, el("div", { class: "bp-missed__q" }, typeof q.review === "string" ? t(q.review) : q.review),
        el("span", { class: "bp-missed__ans" }, t("你寫"), p.img ? el("img", { class: "pen-img", src: p.img, alt: "" }) : el("b", { class: "bp-missed__bad", "data-nobopo": "1" }, p.text), t("，答案是"), el("b", { class: "bp-missed__ok", "data-nobopo": "1" }, q.options ? q.options.find(o => o.ok).text : q.answerText)),
        el("div", { class: "bp-missed__tip" }, "📌 ", typeof q.tip === "string" ? t(q.tip) : q.tip)))) : null;
    body.replaceChildren(el("div", { class: "ws-result" },
      el("div", { class: "ws-result__big" }, `${score} 分`),
      wrong.length ? el("button", { class: "btn btn--accent btn--full btn--xl", onclick: redo }, t(`🔁 錯的${wrong.length}題再練一次（有提示教你）`)) : el("div", { class: "ws-result__msg" }, t(cfg.review ? "錯的都會了！太棒了 🌟" : "全對！太厲害了 🌟")),
      wrongList,
      gate ? mockResult(u, score, gate.secs(), rows, cfg.key, wrong.map(([q,p]) => {
        const title = typeof q.review === "string" ? q.review : q.review?.textContent || "第" + q.sec.no + "大題";
        return title + (p.text ? "・你寫 " + p.text : "") + "・答案 " + (q.options?.find(o => o.ok)?.text ?? q.answerText ?? "");
      })) : el("div", { class: "mock-result" }, el("div", { class: "mock-result__rows" }, rows.map(r => el("div", { class: `mock-result__row${r.got < r.max ? " mock-result__row--miss" : ""}` }, el("span", {}, t(`第${r.no}大題`)), el("b", { "data-nobopo": "" }, `${r.got}/${r.max}`))))),
      el("button", { class: `btn ${wrong.length ? "" : "btn--accent"} btn--full btn--xl`, onclick: () => navigate(cfg.retryHash + (cfg.retryHash.includes("?") ? "&" : "?") + `r=${Date.now()}`) }, t(cfg.review ? "🔁 整份再考一次" : "🔁 再考一次（題目會換）")),
      el("button", { class: "btn btn--ghost btn--full", onclick: () => navigate(cfg.back) }, t("回上一頁"))));
    window.scrollTo(0, 0);
  };
  // cfg.intro：先看教學卡（例如「選擇題怎麼寫」），按「我知道了」才開始
  if (gate) gate.el.querySelector(".btn--accent").addEventListener("click", () => ask());
  else if (cfg.intro) body.replaceChildren(cfg.intro, el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => { ask(); window.scrollTo(0, 0); } }, t("我知道了，開始練習 ▶")));
  else ask();
  return root;
}

// 首頁入口：📄 期中考複習卷（家長：首頁找不到考卷）；kind＝zh 國語卷、math 數學卷，這個年級沒有就不顯示
function renderMidEntry(kind) {
  if (typeof MID_PAPERS === "undefined") return null;
  const ps = Object.values(MID_PAPERS).filter(P => P.grade === profileGrade(getProfile()) && (kind === "math" ? P.math : !P.math));
  if (!ps.length) return null;
  return el("button", { class: "tp-home mid-home", onclick: () => navigate("#/midterm") },
    el("span", { class: "tp-home__icon mid-home__icon" }, "📄"),
    el("span", { class: "tp-home__text" }, t("期中考複習卷（老師的考卷）"),
      el("span", { class: "tp-home__sub" }, t(ps.map(P => P.title).join("、")))),
    el("span", { class: "tp-home__go" }, "▶"));
}

// === 📝 期中考複習（#/midterm）：把各科的模擬考集中在一頁，首頁的期中考提醒卡會開這裡 ===
function renderMidterm() {
  const root = el("div", {});
  root.appendChild(renderHeader("📝 期中考複習", { back: "#/" }));
  const app = el("main", { class: "app" });
  const exam = allExams(getProfile(), Infinity).find(x => x.hash === "#/midterm" && x.date >= dayISO());
  if (exam) app.appendChild(el("div", { class: "m-hint" }, t(`${exam.label}：每一科都考考看，錯的看怎麼記`)));
  const row = (label, hash, key) => el("div", { class: "mt-row" },
    el("button", { class: "btn btn--full btn--xl", onclick: () => navigate(hash) }, t(label)),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(mockSummary(key))));
  const sec = (title, rows) => rows.length ? app.appendChild(el("section", { class: "section" }, el("div", { class: "section__title" }, t(title)), rows)) : null;
  sec("📖 國語", (ZH?.lessons || []).filter(l => l.kind === "chars").map(l => row(`${l.title}・模擬小考`, `#/zhplay/exam?l=${l.id}`, `zh:${l.id}`))
    .concat((ZH?.lessons || []).some(l => l.kind !== "chars") ? [row("🔤 注音大會考", "#/bopo/exam", "zh:bopo")] : []));
  const papers = typeof MID_PAPERS !== "undefined" ? Object.values(MID_PAPERS).filter(P => P.grade === profileGrade(getProfile())) : [];
  // 11/10 注音總結評量：家長要的三步驟（原卷重考 → 錯的加強 → 類似考題混合考）
  if (papers.some(P => P.id.startsWith("g1zh10"))) {
    const step = (no, label, sub, btns) => el("div", { class: "mt-row zs-step" }, el("div", { class: "mt-paper" }, t(`${no} ${label}`)), el("div", { class: "progress-note", style: "text-align: center;" }, t(sub)), el("div", { class: "mt-paper__btns" }, btns));
    const go = (label, hash, accent) => el("button", { class: `btn btn--xl${accent ? " btn--accent" : ""}`, onclick: () => navigate(hash) }, t(label));
    app.appendChild(el("section", { class: "section" }, el("div", { class: "section__title" }, t("🎯 11/10注音總結評量：照順序練")),
      step("①", "原卷重考", "跟考卷一模一樣的題目，一整張寫完再交卷", [go("📄 原卷（一）", "#/zhsheet/g1zh10a?mode=exam", true), go("📄 原卷（二）", "#/zhsheet/g1zh10b?mode=exam", true)]),
      el("div", { class: "progress-note", style: "text-align: center;" }, t(`原卷（一）${mockSummary("sheet:g1zh10a")}・原卷（二）${mockSummary("sheet:g1zh10b")}`)),
      step("②", "錯的加強訓練", "✓和○看清楚、看圖只選一個、ㄣㄥㄔㄘ、聲調、寫錯的詞（每次題目不一樣，錯了馬上教）", [go("🎯 開始練", "#/midpaper/zh10drill", true)]),
      step("③", "類似考題混合考", "七種題目重新抽題混在一起，像真的考試", [go("🔀 混合考", "#/midpaper/zh10mix?mode=exam", true)]),
      el("div", { class: "progress-note", style: "text-align: center;" }, t(mockSummary("mid:zh10mix")))));
  }
  if (papers.length) app.appendChild(el("section", { class: "section" }, el("div", { class: "section__title" }, t("📄 老師的考卷")),
    papers.map(P => el("div", { class: "mt-row" }, el("div", { class: "mt-paper" }, t(P.title)), P.sub ? el("div", { class: "progress-note", style: "text-align: center;" }, t(P.sub)) : null,
      el("div", { class: "mt-paper__btns" },
        el("button", { class: "btn btn--accent btn--xl", onclick: () => navigate(`#/midpaper/${P.id}?mode=exam`) }, t("📝 模擬考")),
        el("button", { class: "btn btn--xl", onclick: () => navigate(`#/midpaper/${P.id}`) }, t("📄 練習（馬上對答案）"))),
      P.school ? el("button", { class: "btn btn--full btn--xl mt-book", onclick: () => navigate(`#/midpaper/${P.id}?mode=format`) }, t(P.formatSecs ? "✏️ 考卷題目怎麼寫（✓和○、看圖只選一個）" : "✏️ 考卷題目怎麼寫（選擇題、填入）")) : null,
      P.school ? el("button", { class: "btn btn--full btn--xl mt-book", onclick: () => navigate(`#/midpaper/${P.id}?mode=school`) }, t(`🏫 ${P.school.label}${P.school.ids.length}題・再練`)) : null,
      mpBook(P.id).length ? el("button", { class: "btn btn--full btn--xl mt-book", onclick: () => navigate(`#/midpaper/${P.id}?mode=book`) }, t(`📒 錯題本：${mpBook(P.id).length}題要再練`)) : null,
      el("div", { class: "progress-note", style: "text-align: center;" }, t(mockSummary(`mid:${P.id}`)))))));
  sec("➕ 數學", (MATH?.units || []).filter(u => u.kind === "calc" || (typeof FILL_SHEETS !== "undefined" && FILL_SHEETS[u.id]) || u.id === "u2").map(u => row(`${u.title}・模擬小考`, `#/mathplay/exam?u=${u.id}`, mockKey(u))));
  const en = typeof nextExam === "function" ? nextExam() : null;
  sec("🔤 英文", en ? [row(`${en.title}・模擬小考`, `#/play/mock?set=${encodeURIComponent(en.setKey)}`, `en:${en.setKey}`)] : []);
  root.appendChild(app);
  return root;
}

// 原題卷交卷後：錯在哪裡（點一下跳到那一題）＋錯的觀念再練（這個單元的練習題）
function sheetWrongNav(items, u) {
  if (!items.length) return null;
  return el("div", { class: "bp-missed ex-wrong" }, el("div", { class: "zh-missed__title" }, t("❌ 錯在這裡（點一下跳過去看正確答案）：")),
    el("div", { class: "sw-chips" }, items.map(({ label, node }) => el("button", { class: "sw-chip", onclick: () => { node?.scrollIntoView({ behavior: "smooth", block: "center" }); node?.classList.add("sw-flash"); setTimeout(() => node?.classList.remove("sw-flash"), 1600); } }, t(label)))),
    el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/mix?u=${u.id}`) }, t("🧠 錯的觀念再練一次（練習題，答錯會教）")));
}

// === 單元頁：選題型 / 小考 ===
function renderMathUnit(id) {
  const u = mathUnit(id);
  if (!u) return renderEmpty("#/", "找不到這個單元");
  if (u.kind === "calc") return renderMath2Unit(u);
  const prog = mathProgressOf();
  const root = el("div", {});
  root.appendChild(renderHeader(`${u.emoji} ${u.title}`, { back: "#/" }));
  const app = el("main", { class: "app" });
  app.appendChild(questEntryBtn("math", u.id));
  app.appendChild(el("section", { class: "section" },
    el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/exam?u=${u.id}`) }, t("📝 模擬小考")),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(mockSummary(mockKey(u)))),
    el("button", { class: "btn btn--full btn--xl", style: "margin-top: 10px;", onclick: () => navigate(`#/mathplay/sheet?u=${u.id}`) }, t(u.sheetLabel || "📄 評量卷原題（第6、7頁）")),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(u.sheetNote || "跟學校的評量卷一樣的題目和順序")),
    el("button", { class: "btn btn--full btn--xl", style: "margin-top: 10px;", onclick: () => navigate(`#/mathplay/mix?u=${u.id}`) }, t("📝 小考（隨機 12 題）")),
    el("div", { class: "progress-note", style: "text-align: center;" }, "每次都不一樣的題目，練熟概念")));
  app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t("🎯 一種一種練")),
    el("div", { class: "mode-grid" }, u.topics.map(tp => {
      const r = prog[tp];
      return el("button", { class: "mode-btn", onclick: () => navigate(`#/mathplay/${tp}?u=${u.id}`) },
        el("span", { class: "mode-btn__emoji" }, MATH_TOPICS[tp].emoji), t(MATH_TOPICS[tp].name),
        el("span", { class: "mode-btn__sub" }, r ? `答對 ${r.correct} / ${r.seen}` : "還沒練"));
    }))));
  root.appendChild(app);
  return root;
}

// 一題（一年級畫圖題）放進 container；答對時呼叫 onDone(第一次就對)；不限時間，答錯可以再選
function mountMathQ(q, container, onDone, tp = q.topic, onWrong) {
  let locked = false, tries = 0;
  const feedback = el("div", { class: "quiz-feedback" });
  const finish = (ok) => {
    if (ok) {
      feedback.textContent = "答對了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
      recordMath(tp, true); dingCorrect(); locked = true; onDone(tries === 0);
    } else {
      tries++; recordMath(tp, false); buzzWrong();
      feedback.textContent = "再看一次，仔細比比看"; feedback.className = "quiz-feedback quiz-feedback--wrong shake";
      onWrong?.();
    }
  };
  const board = svg("svg", { viewBox: `0 0 400 ${q.h}`, class: "m-board" });
  if (q.extra) board.appendChild(q.extra); // 題目的圖（不能點，例如分合圖）
  q.items.forEach(it => {
    const b = it.node.bbox;
    it.node.classList.add("m-item");
    const hit = svg("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 14, class: "m-hit" });
    it.node.insertBefore(hit, it.node.firstChild);
    board.appendChild(it.node);
    if (q.topic === "tf") return;
    it.node.addEventListener("click", () => {
      if (locked) return;
      if (it.correct) { it.node.classList.add("m-item--ok"); finish(true); }
      else { it.node.classList.add("m-item--bad"); finish(false); }
    });
  });
  const parts = [el("div", { class: "m-card" }, el("div", { class: "m-prompt" }, mathStudyView() ? mathKeywords(q.prompt) : q.prompt),
    el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(q.prompt), "aria-label": "念題目" }, "🔊"),
    board)];
  if (q.topic === "tf") {
    parts.push(el("div", { class: "m-tf" }, [[true, "✓ 對"], [false, "✗ 不對"]].map(([v, label]) => {
      const b = el("button", { class: `m-tf__btn ${v ? "m-tf__btn--yes" : "m-tf__btn--no"}` }, t(label));
      b.addEventListener("click", () => {
        if (locked) return;
        if (v === q.tf) { b.classList.add("m-tf__btn--ok"); finish(true); }
        else { b.disabled = true; finish(false); }
      });
      return b;
    })));
  } else parts.push(el("div", { class: "m-hint" }, t("點一下你的答案")));
  container.replaceChildren(...parts, feedback);
  setTimeout(() => autoRead(() => speakZh(q.prompt)), 250);
}

// === 練習：一題一題畫 ===
function renderMathPlay(topic, unitId) {
  const u = mathUnit(unitId) || MATH?.units[0];
  if (!u) return renderEmpty("#/", "找不到這個單元");
  if (u.kind === "calc") return renderMath2Play(topic, u);
  if (topic === "sheet" || topic === "exam") return typeof FILL_SHEETS !== "undefined" && FILL_SHEETS[u.id] ? renderFillSheet(u, topic === "exam") : renderMathSheet(u.id, topic === "exam");
  const isMix = topic === "mix";
  const total = isMix ? 12 : 8;
  const topics = isMix ? u.topics : [topic];
  if (!isMix && !MATH_TOPICS[topic]) return renderEmpty(`#/math/${u.id}`, "找不到這種題型");
  const title = isMix ? "📝 小考" : `${MATH_TOPICS[topic].emoji} ${MATH_TOPICS[topic].name}`;
  const root = el("div", {});
  const header = renderHeader(title, { back: `#/math/${u.id}` });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: "app" });
  root.appendChild(app);
  let i = 0, score = 0;
  const wrongTopics = new Set();

  function render() {
    if (i >= total) {
      app.replaceChildren(renderResultBlock(`答對 ${score} / ${total}`, score === total ? "🌟" : score >= total * 0.7 ? "🎉" : "💪", "再來一次", () => navigate(`#/mathplay/${topic}?u=${u.id}`),
        wrongTopics.size ? el("div", { class: "zh-missed" }, el("div", { class: "zh-missed__title" }, t("要再練的：")), [...wrongTopics].map(tp =>
          el("button", { class: "zh-chip", onclick: () => navigate(`#/mathplay/${tp}?u=${u.id}`) }, MATH_TOPICS[tp].emoji, t(MATH_TOPICS[tp].name)))) : null));
      return;
    }
    const tp = isMix ? u.topics[i % u.topics.length] : topic;
    const q = MATH_TOPICS[tp].gen();
    progressLabel.textContent = `${i + 1}/${total}・${score}分`;
    mountMathQ(q, app, firstTry => {
      if (firstTry) score++; else wrongTopics.add(tp);
      setTimeout(() => { i++; render(); }, 1100);
    }, tp);
  }
  render();
  return root;
}

// =====================================================================
// 📄 評量卷原題：一上第3回（p.6-7）22 小題，順序、圖、答案都照卷子
// =====================================================================
const WOOD = "#c9a26b", INK = "#3b3a4a";
function wsRope(x, y, len, wavy) {
  const d = wavy
    ? `M ${x} ${y} ` + Array.from({ length: 4 }, (_, i) => `q ${len / 8} -28 ${len / 4} 0`).join(" ")
    : `M ${x} ${y} L ${x + len} ${y}`;
  const g = svg("g", {}, svg("path", { d, fill: "none", stroke: WOOD, "stroke-width": 9, "stroke-linecap": "round" }),
    svg("rect", { x: x - 6, y: y - 9, width: 10, height: 18, rx: 3, fill: INK }), svg("rect", { x: x + len - 4, y: y - 9, width: 10, height: 18, rx: 3, fill: INK }));
  g.bbox = { x: x - 12, y: y - 40, w: len + 24, h: 80 }; return g;
}
function wsClip(x, y, len, h) {
  const r = h / 2;
  const g = svg("g", {}, svg("rect", { x, y, width: len, height: h, rx: r, fill: "none", stroke: "#8a8fa3", "stroke-width": 5 }),
    svg("rect", { x: x + 10, y: y + 8, width: len - 24, height: h - 16, rx: (h - 16) / 2, fill: "none", stroke: "#8a8fa3", "stroke-width": 5 }));
  g.bbox = { x: x - 8, y: y - 8, w: len + 16, h: h + 16 }; return g;
}
function wsPants(x, y, legLen, color) {
  const g = svg("g", {}, svg("rect", { x, y, width: 70, height: 14, rx: 3, fill: "#555" }),
    svg("rect", { x, y: y + 12, width: 32, height: legLen, rx: 4, fill: color }), svg("rect", { x: x + 38, y: y + 12, width: 32, height: legLen, rx: 4, fill: color }));
  g.bbox = { x: x - 8, y: y - 8, w: 86, h: legLen + 28 }; return g;
}
function wsSignpost(x, baseY, h) {
  const g = svg("g", {}, svg("rect", { x: x - 5, y: baseY - h, width: 10, height: h, fill: WOOD }));
  [0, 18, 36].forEach((dy, i) => g.appendChild(svg("rect", { x: x - 30 + (i % 2) * 8, y: baseY - h + 6 + dy, width: 52, height: 12, rx: 3, fill: "#ffb020" })));
  g.bbox = { x: x - 40, y: baseY - h - 8, w: 80, h: h + 12 }; return g;
}
function wsTable(x, baseY, h, w) {
  const g = svg("g", {}, svg("rect", { x, y: baseY - h, width: w, height: 12, rx: 3, fill: WOOD }));
  [4, w - 14].forEach(dx => g.appendChild(svg("rect", { x: x + dx, y: baseY - h + 12, width: 10, height: h - 12, fill: "#a07c4a" })));
  g.bbox = { x: x - 8, y: baseY - h - 8, w: w + 16, h: h + 12 }; return g;
}
function wsLighthouse(x, baseY, h) {
  const g = svg("g", {}, svg("polygon", { points: `${x - 26},${baseY} ${x + 26},${baseY} ${x + 18},${baseY - h * 0.8} ${x - 18},${baseY - h * 0.8}`, fill: "#f7f3e8", stroke: INK, "stroke-width": 2 }),
    svg("rect", { x: x - 22, y: baseY - h * 0.8 - 10, width: 44, height: 10, fill: "#6b8cff" }),
    svg("path", { d: `M ${x - 14} ${baseY - h * 0.8 - 10} a 14 14 0 0 1 28 0 z`, fill: "#ff6fa3" }),
    svg("rect", { x: x - 6, y: baseY - h * 0.35, width: 12, height: 18, fill: INK }));
  g.bbox = { x: x - 36, y: baseY - h - 8, w: 72, h: h + 12 }; return g;
}
function wsVase(x, baseY, h, color) {
  const g = svg("g", {}, svg("path", { d: `M ${x - 14} ${baseY - h} h 28 c -4 ${h * 0.25} 24 ${h * 0.35} 14 ${h * 0.75} q -4 ${h * 0.25} -28 ${h * 0.25} q -24 0 -28 ${-h * 0.25} c -10 ${-h * 0.4} 18 ${-h * 0.5} 14 ${-h * 0.75} z`, fill: color }));
  [[-6, 0.45], [8, 0.65]].forEach(([dx, dy]) => g.appendChild(svg("circle", { cx: x + dx, cy: baseY - h * dy, r: 7, fill: "#fff", opacity: 0.8 })));
  g.bbox = { x: x - 40, y: baseY - h - 8, w: 80, h: h + 12 }; return g;
}
function wsPizza(x, y, thick) {
  const g = svg("g", {}, svg("polygon", { points: `${x},${y + 60} ${x + 100},${y + 60} ${x + 50},${y}`, fill: "#ffd166", stroke: "#e0952e", "stroke-width": 3 }),
    svg("rect", { x, y: y + 60, width: 100, height: thick, fill: "#e0952e" }));
  [[35, 38], [60, 45], [48, 22]].forEach(([dx, dy]) => g.appendChild(svg("circle", { cx: x + dx, cy: y + dy, r: 6, fill: "#d64545" })));
  g.bbox = { x: x - 8, y: y - 8, w: 116, h: 60 + thick + 16 }; return g;
}
function wsBurger(x, baseY, patties) {
  const g = svg("g", {});
  let y = baseY;
  g.appendChild(svg("rect", { x: x - 40, y: y - 14, width: 80, height: 14, rx: 5, fill: "#f2c177" })); y -= 14;
  for (let i = 0; i < patties; i++) { g.appendChild(svg("rect", { x: x - 42, y: y - 12, width: 84, height: 12, rx: 4, fill: "#7a4b2a" })); y -= 12; g.appendChild(svg("rect", { x: x - 38, y: y - 6, width: 76, height: 6, rx: 3, fill: "#ffd166" })); y -= 6; }
  g.appendChild(svg("path", { d: `M ${x - 42} ${y} a 42 22 0 0 1 84 0 z`, fill: "#f2c177" }));
  g.bbox = { x: x - 50, y: y - 30, w: 100, h: baseY - y + 38 }; return g;
}
function wsStarPencil(x, y, len) { const g = drawPencil(x, y, len, "#ff6fa3"); [20, 36, 52].forEach(dx => g.appendChild(svg("text", { x: x + dx, y: y + 17, "font-size": 14, fill: "#fff" }, document.createTextNode("★")))); return g; }
function wsPen(x, y, len) {
  const g = svg("g", {}, svg("rect", { x, y, width: len - 16, height: 16, rx: 8, fill: "#6b8cff" }), svg("polygon", { points: `${x + len - 16},${y + 2} ${x + len},${y + 8} ${x + len - 16},${y + 14}`, fill: "#3b3a4a" }),
    svg("rect", { x: x + 6, y: y + 14, width: 40, height: 5, rx: 2, fill: "#3b3a4a" }));
  g.bbox = { x: x - 6, y: y - 10, w: len + 12, h: 36 }; return g;
}
function wsBookUp(x, baseY, thick, h, color) {
  const g = svg("g", {}, svg("rect", { x, y: baseY - h, width: thick, height: h, rx: 3, fill: color }), svg("rect", { x: x + thick, y: baseY - h + 4, width: 6, height: h - 8, fill: "#f7f3e8" }),
    svg("rect", { x: x + 6, y: baseY - h * 0.75, width: Math.max(thick - 12, 6), height: 22, rx: 3, fill: "#fff", opacity: 0.8 }));
  g.bbox = { x: x - 8, y: baseY - h - 8, w: thick + 22, h: h + 12 }; return g;
}
function wsKid(x, baseY, h, color, stool) {
  const g = svg("g", {});
  let base = baseY;
  if (stool) { g.appendChild(svg("rect", { x: x - 22, y: baseY - stool, width: 44, height: 8, fill: WOOD })); [-18, 12].forEach(dx => g.appendChild(svg("rect", { x: x + dx, y: baseY - stool + 8, width: 6, height: stool - 8, fill: WOOD }))); base = baseY - stool; }
  g.appendChild(svg("rect", { x: x - 10, y: base - h * 0.35, width: 8, height: h * 0.35, fill: "#555" })); g.appendChild(svg("rect", { x: x + 2, y: base - h * 0.35, width: 8, height: h * 0.35, fill: "#555" }));
  g.appendChild(svg("rect", { x: x - 16, y: base - h * 0.7, width: 32, height: h * 0.36, rx: 6, fill: color }));
  g.appendChild(svg("circle", { cx: x, cy: base - h * 0.85, r: h * 0.15, fill: "#ffe0bd" }));
  g.appendChild(svg("path", { d: `M ${x - h * 0.15} ${base - h * 0.87} a ${h * 0.15} ${h * 0.15} 0 0 1 ${h * 0.3} 0 z`, fill: "#5a3a1e" }));
  g.bbox = { x: x - 30, y: base - h - 8, w: 60, h: (baseY - base) + h + 12 }; return g;
}
function wsLineItem(kind) {
  const paths = {
    wave: "M 60 60 q 20 -40 40 0 t 40 0 t 40 0 t 40 0",
    vert: "M 200 10 L 200 110",
    diag: "M 130 15 L 250 100 Q 268 114 290 80", // 卷子上是斜斜往下、最後往上彎的曲線
    loop: "M 40 70 c 30 -60 70 -60 60 -10 c -10 40 40 40 50 0 c 10 -50 60 -40 80 10",
  };
  const g = svg("g", {}, svg("path", { d: paths[kind], fill: "none", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }));
  g.bbox = { x: 20, y: 0, w: 360, h: 130 }; return g;
}
// 虛線（卷子上用來對齊的參考線）
const dash = (x1, y1, x2, y2) => svg("line", { x1, y1, x2, y2, stroke: "#aaa", "stroke-width": 2, "stroke-dasharray": "6 6" });

// 評量卷：每一大題 { no, instr(照卷子的說明), points, how, qs:[...] }
//   how: "mark2" 在(　)裡打✓或畫○（一）、"paren" 點括弧寫記號（二、四）、"circle" 圈起來（三、五）、"box" 方框打✓✗（六）
//   小題 { n, prompt?, w?, h, extra?, items:[{ node, correct }], answer? }
//   paren 記號位置由 items 的 bbox 自動算（parenPos: "right" / "below"）
const SHEET_U2 = {
  id: "u2", title: "一上 第3回", sub: "2-1 比長短　2-2 高矮與厚薄",
  sections: [
    { no: "一", instr: "哪些是直線？在(　)裡打✓，哪些是曲線？在(　)裡畫○：每題4分，共16分", points: 4, how: "mark2", marks: ["✓", "○"], parenPos: "below", qs: [
      { n: 1, h: 180, items: [{ node: () => wsLineItem("wave") }], answer: "○" },
      { n: 2, h: 180, items: [{ node: () => wsLineItem("vert") }], answer: "✓" },
      { n: 3, h: 180, items: [{ node: () => wsLineItem("diag") }], answer: "○" },
      { n: 4, h: 180, items: [{ node: () => wsLineItem("loop") }], answer: "○" },
    ] },
    { no: "二", instr: "比一比，比較長的在(　)裡畫○：每題5分，共20分", points: 5, how: "paren", mark: "○", parenPos: "right", qs: [
      { n: 1, w: 470, h: 200, extra: () => [dash(40, 20, 40, 180), dash(360, 20, 360, 180)], items: [{ node: () => wsRope(40, 60, 320, false), correct: false }, { node: () => wsRope(40, 140, 320, true), correct: true }] },
      { n: 2, w: 470, h: 200, items: [{ node: () => wsClip(60, 30, 260, 60), correct: true }, { node: () => wsClip(60, 120, 150, 50), correct: false }] },
      { n: 3, w: 470, h: 200, extra: () => [dash(40, 20, 40, 180)], items: [{ node: () => drawPencil(40, 50, 300, "#ffb020"), correct: true }, { node: () => drawPencil(40, 130, 170, "#ffb020"), correct: false }] },
      { n: 4, h: 260, parenPos: "below", extra: () => [svg("rect", { x: 20, y: 20, width: 360, height: 8, rx: 3, fill: WOOD })], items: [{ node: () => wsPants(90, 30, 70, "#6b8cff"), correct: false }, { node: () => wsPants(240, 30, 170, "#4a64c9"), correct: true }] },
    ] },
    { no: "三", instr: "圈出比較高的物件：每題5分，共20分", points: 5, how: "circle", qs: [
      { n: 1, h: 250, extra: () => [dash(20, 230, 380, 230)], items: [{ node: () => wsSignpost(130, 230, 190), correct: true }, { node: () => wsSignpost(270, 230, 130), correct: false }] },
      { n: 2, h: 250, extra: () => [dash(20, 230, 380, 230)], items: [{ node: () => wsTable(40, 230, 70, 140), correct: false }, { node: () => wsTable(220, 230, 130, 140), correct: true }] },
      { n: 3, h: 250, extra: () => [dash(20, 230, 380, 230)], items: [{ node: () => wsLighthouse(130, 230, 140), correct: false }, { node: () => wsLighthouse(270, 230, 200), correct: true }] },
      { n: 4, h: 250, extra: () => [dash(20, 230, 380, 230)], items: [{ node: () => wsVase(130, 230, 200, "#b388ff"), correct: true }, { node: () => wsVase(270, 230, 140, "#4ec9a8"), correct: false }] },
    ] },
    { no: "四", instr: "哪一個比較薄？在(　)裡打✓：每題5分，共20分", points: 5, how: "paren", mark: "✓", parenPos: "below", qs: [
      { n: 1, h: 215, items: [{ node: () => wsPizza(40, 40, 12), correct: true }, { node: () => wsPizza(240, 40, 34), correct: false }] }, // 卷子：左邊薄、右邊厚
      { n: 2, h: 215, items: [{ node: () => drawBook(30, 160, 14, WOOD, 130), correct: true }, { node: () => drawBook(220, 160, 44, WOOD, 130), correct: false }] },
      { n: 3, h: 225, items: [{ node: () => drawBook(30, 170, 60, "#6b8cff", 130), correct: false }, { node: () => drawBook(220, 170, 16, "#ff6fa3", 130), correct: true }] },
      { n: 4, h: 245, extra: () => [svg("rect", { x: 20, y: 190, width: 360, height: 10, rx: 4, fill: "#ddd" })], items: [{ node: () => wsBurger(120, 190, 3), correct: false }, { node: () => wsBurger(280, 190, 1), correct: true }] },
    ] },
    { no: "五", instr: "比一比，圈圈看：每題5分，共20分", points: 5, how: "circle", qs: [
      { n: 1, prompt: "哪一枝筆最短？", h: 260, extra: () => [dash(30, 20, 30, 240)], items: [{ node: () => wsStarPencil(30, 40, 210), correct: false }, { node: () => drawPencil(30, 115, 150, "#ffb020"), correct: true }, { node: () => wsPen(30, 195, 330), correct: false }] },
      { n: 2, prompt: "哪一棵樹最高？", h: 260, extra: () => [dash(20, 245, 380, 245)], items: [{ node: () => drawTree(80, 245, 220, "#4ec9a8"), correct: true }, { node: () => drawTree(200, 245, 150, "#4ec9a8"), correct: false }, { node: () => drawTree(320, 245, 185, "#4ec9a8"), correct: false }] },
      { n: 3, prompt: "哪一塊吐司最厚？", h: 240, items: [{ node: () => drawBook(15, 210, 90, "#f3c98b", 95), correct: true }, { node: () => drawBook(145, 210, 14, "#f3c98b", 95), correct: false }, { node: () => drawBook(275, 210, 40, "#f3c98b", 95), correct: false }] },
      { n: 4, prompt: "哪一本書最薄？", h: 240, extra: () => [dash(20, 225, 380, 225)], items: [{ node: () => wsBookUp(40, 225, 70, 170, "#6b8cff"), correct: false }, { node: () => wsBookUp(160, 225, 70, 170, "#4ec9a8"), correct: false }, { node: () => wsBookUp(290, 225, 40, 170, "#ff6fa3"), correct: true }] },
    ] },
    { no: "六", instr: "比一比，對的打✓，不對的打✗：每題2分，共4分", points: 2, how: "box", marks: ["✓", "✗"], qs: [
      { n: 1, prompt: "兩枝筆一樣長", h: 280, answer: "✗", hint: "斜放的那枝比較長，兩邊對齊不代表一樣長",
        extra: () => [dash(40, 20, 40, 200), dash(330, 20, 330, 200)], items: [{ node: () => { const g = drawPencil(40, 60, 310, "#ffb020"); g.setAttribute("transform", "rotate(-14 40 71)"); g.bbox = { x: 30, y: 0, w: 330, h: 90 }; return g; } }, { node: () => drawPencil(40, 150, 290, "#ffb020") }] },
      { n: 2, prompt: "小珊比小玉高", h: 320, answer: "✓", hint: "小玉是站在椅子上，所以小珊比較高",
        extra: () => [dash(20, 30, 380, 30), dash(20, 245, 380, 245), svg("text", { x: 140, y: 300, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: INK }, document.createTextNode("小珊")), svg("text", { x: 260, y: 300, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: INK }, document.createTextNode("小玉"))], items: [{ node: () => wsKid(140, 245, 215, "#6b8cff", 0) }, { node: () => wsKid(260, 245, 165, "#ff6fa3", 50) }] },
    ] },
  ],
};
const SHEETS = { u2: SHEET_U2 };
const SHEET_TOTAL = s => s.sections.reduce((n, sec) => n + sec.qs.length, 0);

const RED = "#e0393e", GREEN = "#1b9e6a";
// (　) 括弧：回傳 <g>，有 setMark(text, color)
function parenSlot(cx, cy) {
  const g = svg("g", { class: "ws-paren" },
    svg("rect", { x: cx - 34, y: cy - 24, width: 68, height: 48, rx: 10, class: "ws-paren__hit" }),
    svg("text", { x: cx, y: cy + 9, "text-anchor": "middle", "font-size": 30, fill: INK, "font-weight": 700 }, document.createTextNode("(　)")));
  const mark = svg("text", { x: cx, y: cy + 10, "text-anchor": "middle", "font-size": 30, "font-weight": 900, fill: RED });
  g.appendChild(mark);
  g.setMark = (txt, color = RED) => { mark.textContent = txt || ""; mark.setAttribute("fill", color); };
  return g;
}
function parenPosFor(b, pos) { return pos === "right" ? { cx: b.x + b.w + 44, cy: b.y + b.h / 2 } : { cx: b.x + b.w / 2, cy: b.y + b.h + 26 }; }
function circleMark(b, color) {
  return svg("ellipse", { cx: b.x + b.w / 2, cy: b.y + b.h / 2, rx: b.w / 2 + 10, ry: b.h / 2 + 10, fill: "none", stroke: color, "stroke-width": 5, class: "ws-circle pop" });
}

function renderMathSheet(unitId, exam = false, review = null) {
  const openedAt = Date.now();
  const u = mathUnit(unitId) || MATH?.units[0];
  const S = SHEETS[u.id] || SHEET_U2;
  const total = SHEET_TOTAL(S);
  const root = el("div", {});
  const header = renderHeader(exam ? "📝 模擬小考" : "📄 評量卷原題", { back: `#/math/${u.id}` });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: `app ws${exam ? " is-exam" : ""}` });
  root.appendChild(app);

  const scoreBox = el("span", { class: "ws-score__num" }, "");
  app.appendChild(el("div", { class: "ws-title" },
    el("div", { class: "ws-title__main" }, t(S.title)),
    el("div", { class: "ws-title__sub" }, t(S.sub)),
    el("div", { class: "ws-score" }, t("得分"), scoreBox)));
  const body = el("div", {});
  const gate = exam ? mockGate(body, u, `#/mathplay/sheet?u=${u.id}`) : null;
  if (gate) app.appendChild(gate.el);
  app.appendChild(body);
  body.appendChild(el("div", { class: "ws-howto" }, t("跟考卷一樣寫：點(　)寫記號、點圖把它圈起來。全部寫完按「交卷」")));

  const answered = {}; // key -> 使用者答案
  const graders = []; // 每小題 { key, points, check(), showAnswer(ok) }
  let locked = false;
  const update = () => { if (!review && Object.keys(answered).length && !EXAM.on && !locked) examStart(); progressLabel.textContent = `寫了 ${Object.keys(answered).length}/${total} 題`; graders.forEach(g => { if (g.key in answered) g.card.classList.remove("fs-need"); }); };

  S.sections.forEach(sec => {
    const secEl = el("section", { class: "ws-sec" });
    secEl.appendChild(el("div", { class: "ws-sec__head" },
      el("span", { class: "ws-sec__no" }, sec.no),
      el("div", { class: "ws-sec__instr" }, t(sec.instr)),
      el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(sec.instr.replace(/[(　)]/g, "括弧").replace(/✓/g, "勾").replace(/○/g, "圈").replace(/✗/g, "叉")), "aria-label": "念題目" }, "🔊")));
    const grid = el("div", { class: "ws-grid" });
    sec.qs.forEach(q => {
      const key = `${sec.no}-${q.n}`;
      if (review && review.ref.key !== key) return;
      const w = q.w || 400;
      const board = svg("svg", { viewBox: `0 0 ${w} ${q.h}`, class: "ws-board" });
      (q.extra ? q.extra() : []).forEach(n => board.appendChild(n));
      const nodes = q.items.map(it => { const node = it.node(); node.classList.add("m-item"); node.insertBefore(svg("rect", { x: node.bbox.x, y: node.bbox.y, width: node.bbox.w, height: node.bbox.h, rx: 14, class: "m-hit" }), node.firstChild); board.appendChild(node); return node; });
      const badge = el("span", { class: "ws-q__badge" });
      const card = el("div", { class: "ws-q" }, el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `${q.n}.`), q.prompt ? el("span", { class: "ws-q__prompt" }, t(q.prompt)) : null, badge));
      const marksRow = el("div", { class: "ws-marks" });
      let correctFn, showAnswer;
      const pos = q.parenPos || sec.parenPos;

      if (sec.how === "paren") {
        const slots = q.items.map((it, i) => { const p = parenPosFor(nodes[i].bbox, pos); const s = parenSlot(p.cx, p.cy); board.appendChild(s); return s; });
        const choose = i => { if (locked) return; slots.forEach((s, j) => s.setMark(j === i ? sec.mark : "")); answered[key] = i; update(); };
        slots.forEach((s, i) => s.addEventListener("click", () => choose(i)));
        nodes.forEach((n, i) => n.addEventListener("click", () => choose(i)));
        correctFn = () => q.items[answered[key]]?.correct === true;
        showAnswer = ok => { if (!ok) q.items.forEach((it, i) => { if (it.correct) slots[i].setMark(sec.mark, GREEN); }); };
      } else if (sec.how === "circle") {
        let ring = null;
        const choose = i => { if (locked) return; ring?.remove(); ring = circleMark(nodes[i].bbox, RED); board.appendChild(ring); answered[key] = i; update(); };
        nodes.forEach((n, i) => n.addEventListener("click", () => choose(i)));
        correctFn = () => q.items[answered[key]]?.correct === true;
        showAnswer = ok => { if (!ok) q.items.forEach((it, i) => { if (it.correct) board.appendChild(circleMark(nodes[i].bbox, GREEN)); }); };
      } else { // mark2 / box：一個括弧或方框 + 兩個記號按鈕
        let slot;
        if (sec.how === "box") {
          slot = svg("g", { class: "ws-paren" }, svg("rect", { x: w / 2 - 26, y: q.h - 56, width: 52, height: 52, rx: 8, fill: "#fff", stroke: INK, "stroke-width": 3 }));
          const mark = svg("text", { x: w / 2, y: q.h - 17, "text-anchor": "middle", "font-size": 36, "font-weight": 900, fill: RED });
          slot.appendChild(mark); slot.setMark = (txt, color = RED) => { mark.textContent = txt || ""; mark.setAttribute("fill", color); };
          // 讓圖不要壓到方框：圖已在上方，方框放最下面
        } else {
          const b = nodes[0].bbox; const p = parenPosFor(b, "below"); slot = parenSlot(p.cx, p.cy);
        }
        board.appendChild(slot);
        const btns = sec.marks.map(m => el("button", { class: "ws-mark" }, m));
        const choose = m => { if (locked) return; slot.setMark(m); btns.forEach(b => b.classList.toggle("ws-mark--on", b.textContent === m)); answered[key] = m; update(); };
        btns.forEach(b => b.addEventListener("click", () => choose(b.textContent)));
        slot.addEventListener("click", () => { // 點括弧：輪流切換
          const i = sec.marks.indexOf(answered[key]); choose(sec.marks[(i + 1) % sec.marks.length]);
        });
        marksRow.append(...btns);
        correctFn = () => answered[key] === q.answer;
        showAnswer = ok => { if (!ok) { slot.setMark(q.answer, GREEN); btns.forEach(b => b.classList.toggle("ws-mark--ok", b.textContent === q.answer)); } };
      }
      card.appendChild(board);
      if (marksRow.childElementCount) card.appendChild(marksRow);
      if (q.hint) { const h = el("div", { class: "ws-q__hint" }, t(`💡 ${q.hint}`)); h.hidden = true; card.appendChild(h); q._hintEl = h; }
      graders.push({ key, card, points: sec.points, check: correctFn, show: ok => { showAnswer(ok); badge.textContent = ok ? "⭕" : "❌"; card.classList.add(ok ? "ws-q--ok" : "ws-q--bad"); if (!ok && q._hintEl) q._hintEl.hidden = false; } });
      grid.appendChild(card);
    });
    secEl.appendChild(grid);
    body.appendChild(secEl);
  });

  if (review) {
    const g = graders[0];
    return paperRefControls(body, [{ node:g.card, get:() => answered[g.key], check:g.check, show:g.show }],review);
  }
  const result = el("div", { class: "ws-result" });
  const submit = el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => {
    const left = total - Object.keys(answered).length;
    // 每一題都要寫完才能交卷：沒寫的題目標黃色、捲過去
    if (left > 0) {
      const empty = graders.filter(g => !(g.key in answered));
      app.querySelectorAll(".fs-need").forEach(x => x.classList.remove("fs-need"));
      empty.forEach(g => g.card.classList.add("fs-need"));
      submit.replaceChildren(t(`還有${left}題沒寫，每一題都要寫完才能交卷`));
      buzzWrong(); empty[0]?.card.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    locked = true; submit.hidden = true; submit.style.display = "none";
    let score = 0, got = 0; const wrong = [];
    graders.forEach(g => { const ok = g.check(); g.show(ok); if (ok) { score += g.points; got++; } else wrong.push(g.key); recordMath("sheet", ok); });
    for (const key of wrong) rememberAttempt(getProfile(),{ subject:"math", scope:u.id, key, paper:"figure", index:0, label:"第"+key.replace("-","大題第")+"題" },false);
    scoreBox.textContent = String(score); scoreBox.classList.add("pop");
    if (got === total) dingCorrect(); else buzzWrong();
    const rows = S.sections.map(sec => { const gs = graders.filter(g => g.key.startsWith(`${sec.no}-`)); return { no: sec.no, got: gs.reduce((n, g) => n + (wrong.includes(g.key) ? 0 : g.points), 0), max: gs.reduce((n, g) => n + g.points, 0) }; });
    result.replaceChildren(...[ // replaceChildren 會把 null 變成「null」字，要先拿掉
      el("div", { class: "ws-result__big" }, `${score} 分`),
      el("div", { class: "ws-result__msg" }, got === total ? t("全對！太厲害了 🌟") : t(`答對 ${got} 題，錯的題目看一下綠色的正確答案 💪`)),
      sheetWrongNav(graders.filter(g => wrong.includes(g.key)).map(g => ({ label: `第${g.key.replace("-", "大題第")}題`, node: g.card })), u),
      mockResult(u, score, exam ? gate.secs() : Math.round((Date.now() - openedAt)/1000), rows, exam ? mockKey(u) : "worksheet:" + u.id, wrong.map(k => "第" + k.replace("-", "大題第") + "題")),
      el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/${exam ? "exam" : "sheet"}?u=${u.id}&r=${Date.now()}`) }, t(exam ? "🔁 再考一次" : "🔁 再寫一次")),
      el("button", { class: "btn btn--ghost btn--full", onclick: () => navigate(`#/math/${u.id}`) }, t("回數學"))].filter(Boolean));
    result.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => app.querySelector(".ws-q--bad")?.scrollIntoView({ behavior: "smooth", block: "center" }), 1200);
  } }, t("✅ 交卷"));
  body.appendChild(el("div", { class: "ws-submit" }, submit, result));
  update();
  return root;
}
