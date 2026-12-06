// 數學（二年級，南一版二上）：單元 kind:"calc"
// 第4單元 加減的關係與應用（課本原題 p.54-63）、第5單元 容量（課本 p.68 起）
// 每題：{ topic, text, visual?, steps:[{ type:"choice", label, options:[{label, ok}] } | { type:"num", label, answer, unit } | { type:"pick3" }], hint }
// 一題所有步驟第一次就對才算分；答錯會顯示提示，可以再試

const MATH2_NAMES = ["小可", "樂樂", "洋洋", "小悅", "芊芊", "青岳"];
const r2 = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick2 = arr => arr[r2(0, arr.length - 1)];

// 兩位數減法：一半有退位、一半沒有
function subPair(minT = 20, maxT = 99) {
  for (let k = 0; k < 50; k++) {
    const T = r2(minT, maxT), A = r2(10, T - 5);
    const borrow = (T % 10) < (A % 10);
    if (Math.random() < 0.55 ? borrow : !borrow) return [T, A];
  }
  return [52, 27];
}
function addPair(maxSum = 99) {
  for (let k = 0; k < 50; k++) {
    const A = r2(10, 70), B = r2(6, 45);
    if (A + B <= maxSum) return [A, B];
  }
  return [28, 16];
}

// === 線段圖（像課本：上面分兩段，下面括起來是全部）===
// parts: [{ label, val }]，val 是 null 就畫 □；total: { label, val }
function barModel(parts, total, unit) {
  const sum = parts.reduce((s, p) => s + (p.val ?? 0), 0) || 1;
  const known = parts.filter(p => p.val != null).reduce((s, p) => s + p.val, 0);
  const T = total.val ?? sum;
  const widths = parts.map(p => p.val != null ? p.val / T : Math.max(0.18, (T - known) / T));
  const norm = widths.reduce((a, b) => a + b, 0);
  const box = v => v == null ? el("span", { class: "b2-q" }, "?") : el("span", { class: "b2-v" }, String(v));
  return el("div", { class: "b2" },
    el("div", { class: "b2-row" }, parts.map((p, i) =>
      el("div", { class: `b2-seg b2-seg--${i}`, style: `flex: ${widths[i] / norm};` },
        el("div", { class: "b2-seg__label" }, t(p.label), " ", box(p.val), t(unit))))),
    el("div", { class: "b2-total" }, el("span", { class: "b2-brace" }), el("span", { class: "b2-total__label" }, t(total.label), " ", box(total.val), t(unit))));
}

const eqText = (a, op, b) => `${a} ${op} ${b}`;
// 減法題的算式選項：正確、改成加法、大減小顛倒（小朋友常犯）
function subEqOptions(T, A) {
  return shuffle([{ label: eqText(T, "−", A), ok: true }, { label: eqText(T, "+", A), ok: false }, { label: eqText(A, "−", T), ok: false }]);
}
function addEqOptions(A, B) {
  const big = Math.max(A, B), small = Math.min(A, B);
  return shuffle([{ label: eqText(A, "+", B), ok: true }, { label: eqText(big, "−", small), ok: false }]);
}

// === 第4單元 題型 ===
const WORD_TEMPLATES = [
  () => { const [T, A] = subPair(20, 60); return { text: `蒸籠裡有${A}個肉包和一些菜包，合起來有${T}個，蒸籠裡有幾個菜包？`, parts: [{ label: "肉包", val: A }, { label: "菜包", val: null }], total: { label: "合起來", val: T }, unit: "個", op: "sub", T, A }; },
  () => { const [T, A] = subPair(25, 60); return { text: `袋子裡原有${A}片餅乾，${pick2(MATH2_NAMES)}再放進一些後，全部有${T}片，放進幾片餅乾？`, parts: [{ label: "原有", val: A }, { label: "再放", val: null }], total: { label: "全部有", val: T }, unit: "片", op: "sub", T, A }; },
  () => { const [T, A] = subPair(40, 99); return { text: `${pick2(MATH2_NAMES)}有${A}元，最少要再存幾元，才可以買一個${T}元的蛋糕？`, parts: [{ label: "有", val: A }, { label: "再存", val: null }], total: { label: "蛋糕", val: T }, unit: "元", op: "sub", T, A }; },
  () => { const [T, B] = subPair(30, 99); return { text: `${pick2(MATH2_NAMES)}用${T}元買了一包色紙，找回${B}元，一包色紙是幾元？`, parts: [{ label: "色紙", val: null }, { label: "找回", val: B }], total: { label: "原有", val: T }, unit: "元", op: "sub", T, A: B }; },
  () => { const [T, B] = subPair(30, 90); return { text: `架子上有${T}包書套，賣掉一些後，還剩下${B}包，賣掉的書套有幾包？`, parts: [{ label: "賣掉", val: null }, { label: "剩下", val: B }], total: { label: "原有", val: T }, unit: "包", op: "sub", T, A: B }; },
  () => { const [T, B] = subPair(30, 80); return { text: `${pick2(MATH2_NAMES)}的集點卡有${T}點，兌換筆記本用掉一些後，還剩下${B}點，用掉幾點？`, parts: [{ label: "用掉", val: null }, { label: "剩下", val: B }], total: { label: "原有", val: T }, unit: "點", op: "sub", T, A: B }; },
  () => { const [T, A] = subPair(30, 99); return { text: `${pick2(MATH2_NAMES)}有${T}元，買餅乾花了${A}元，還剩下幾元？`, parts: [{ label: "花了", val: A }, { label: "剩下", val: null }], total: { label: "原有", val: T }, unit: "元", op: "sub", T, A }; },
  () => { const [T, A] = subPair(25, 70); return { text: `商店裡有牛奶和果汁共${T}罐，其中果汁有${A}罐，牛奶有幾罐？`, parts: [{ label: "果汁", val: A }, { label: "牛奶", val: null }], total: { label: "共", val: T }, unit: "罐", op: "sub", T, A }; },
  () => { const [T, A] = subPair(20, 99); return { text: `一條長${T}公分的繩子剪成兩段，一段是${A}公分，另一段是幾公分？`, parts: [{ label: "一段", val: A }, { label: "另一段", val: null }], total: { label: "全長", val: T }, unit: "公分", op: "sub", T, A }; },
  () => { const [A, B] = addPair(); return { text: `一條繩子剪成兩段，一段是${A}公分，另一段是${B}公分，繩子原來長幾公分？`, parts: [{ label: "一段", val: A }, { label: "另一段", val: B }], total: { label: "原來", val: null }, unit: "公分", op: "add", A, B }; },
  () => { const [A, B] = addPair(); return { text: `籃子裡有${A}個藍色球和${B}個紅色球，全部有幾個球？`, parts: [{ label: "藍色球", val: A }, { label: "紅色球", val: B }], total: { label: "全部", val: null }, unit: "個", op: "add", A, B }; },
];
function genWord() {
  const w = pick2(WORD_TEMPLATES)();
  const ans = w.op === "add" ? w.A + w.B : w.T - w.A;
  return {
    topic: "word", text: w.text, visual: barModel(w.parts, w.total, w.unit), calc: w.op === "add" ? { op: "add", a: w.A, b: w.B } : { op: "sub", a: w.T, b: w.A },
    steps: [
      { type: "choice", label: "① 要用哪一個算式？", options: w.op === "add" ? addEqOptions(w.A, w.B) : subEqOptions(w.T, w.A) },
      { type: "num", label: "② 答案是多少？", answer: ans, unit: w.unit },
    ],
    hint: w.op === "add" ? "兩段合起來就是全部，用加法" : "全部的數量減掉知道的那一段，就是不知道的那一段（大的數減小的數）",
  };
}

// 加減的關係：數字分合圖，一格是空的
function bondEl(top, left, right, hide) {
  const cell = (v, k) => el("div", { class: `b2-bond__cell ${hide === k ? "b2-bond__cell--q" : ""}` }, hide === k ? "?" : String(v));
  return el("div", { class: "b2-bond" }, el("div", { class: "b2-bond__top" }, cell(top, "top")), el("div", { class: "b2-bond__lines" }),
    el("div", { class: "b2-bond__bottom" }, cell(left, "left"), cell(right, "right")));
}
function genBond() {
  const [A, B] = addPair(90); const T = A + B;
  const hide = pick2(["top", "left", "right"]);
  const answer = hide === "top" ? T : hide === "left" ? A : B;
  const eq = hide === "top" ? `${A} + ${B} = ?` : hide === "left" ? `${T} − ${B} = ?` : `${T} − ${A} = ?`;
  return { topic: "bond", text: `看分合圖，?是多少？（${eq}）`, visual: bondEl(T, A, B, hide), calc: hide === "top" ? { op: "add", a: A, b: B } : { op: "sub", a: T, b: hide === "left" ? B : A },
    steps: [{ type: "num", label: "?是多少？", answer }], hint: hide === "top" ? "兩個合起來是上面的數，用加法" : "上面的數減掉知道的那一個，就是另一個" };
}
// 加減關係：看一個算式，寫出另一個
function genFamily() {
  const [A, B] = addPair(90); const T = A + B;
  const k = r2(0, 3);
  const [given, ask, ans] = [
    [`${A} + ${B} = ${T}`, `${T} − ${A} = ?`, B],
    [`${A} + ${B} = ${T}`, `${T} − ${B} = ?`, A],
    [`${T} − ${A} = ${B}`, `${B} + ${A} = ?`, T],
    [`${T} − ${B} = ${A}`, `${A} + ? = ${T}`, B],
  ][k];
  return { topic: "bond", text: `已經知道「${given}」，`, visual: el("div", { class: "b2-eq" }, ask), calc: [{ op: "sub", a: T, b: A }, { op: "sub", a: T, b: B }, { op: "add", a: B, b: A }, { op: "sub", a: T, b: A }][k],
    steps: [{ type: "num", label: "?是多少？（不用重算，想想加減的關係）", answer: ans }], hint: "加法和減法是一家人：部分＋部分＝全部，全部−部分＝另一部分" };
}

// 驗算
function genCheck() {
  if (Math.random() < 0.5) {
    const [T, A] = subPair(); const C = T - A;
    return { topic: "check", text: `${T} − ${A} = ${C}，要怎麼驗算？`, visual: null, calc: { op: "add", a: C, b: A },
      steps: [{ type: "choice", label: "選一個驗算的算式", options: shuffle([{ label: `${C} + ${A} = ${T}`, ok: true }, { label: `${C} − ${A} = ${Math.abs(C - A)}`, ok: false }, { label: `${T} + ${A} = ${T + A}`, ok: false }]) }],
      hint: "減法用加法驗算：答案＋減掉的數，要等於原來的數" };
  }
  const [T, A] = subPair(30, 99);
  const right = T - A;
  const wrongs = [right + 10, right - 10, right + 1, right - 1].filter(v => v > 0);
  const shown = Math.random() < 0.5 ? right : pick2(wrongs);
  const name = pick2(MATH2_NAMES);
  return { topic: "check", text: `${name}算出「${T} − ${A} = ${shown}」，用驗算檢查看看，算對了嗎？`, visual: el("div", { class: "b2-eq b2-eq--sm" }, `${shown} + ${A} = ?`),
    steps: [{ type: "num", label: `先算 ${shown} + ${A} = ?`, answer: shown + A }, { type: "choice", label: `要等於 ${T} 才對，所以${name}…`, options: [{ label: "✓ 算對了", ok: shown === right }, { label: "✗ 算錯了", ok: shown !== right }] }],
    hint: `${shown} + ${A} 要等於 ${T} 才算對` };
}

// 直式加減
function vertEl(a, op, b) {
  return el("div", { class: "b2-vert" }, el("div", { class: "b2-vert__row" }, el("span", {}, ""), el("span", {}, String(a))),
    el("div", { class: "b2-vert__row" }, el("span", {}, op), el("span", {}, String(b))), el("div", { class: "b2-vert__line" }));
}
function genVert() {
  if (Math.random() < 0.6) { const [T, A] = subPair(); return { topic: "vert", text: `用直式算算看：${T} − ${A}`, visual: vertEl(T, "−", A), calc: { op: "sub", a: T, b: A }, steps: [{ type: "num", label: "答案", answer: T - A }], hint: T % 10 < A % 10 ? "個位不夠減，要向十位借 1 個十（變成 10）" : "先算個位，再算十位，個位夠減不用借位" }; }
  const [A, B] = addPair(); return { topic: "vert", text: `用直式算算看：${A} + ${B}`, visual: vertEl(A, "+", B), calc: { op: "add", a: A, b: B }, steps: [{ type: "num", label: "答案", answer: A + B }], hint: A % 10 + B % 10 >= 10 ? "個位滿 10 要進位到十位" : "先算個位，再算十位，個位沒有滿 10 不用進位" };
}

// 大於、小於、等於
function exprOf(v) {
  if (Math.random() < 0.5 && v > 12) { const a = r2(5, v - 5); return [`${a} + ${v - a}`, v]; }
  const b = r2(5, 40); return [`${v + b} − ${b}`, v];
}
function genCmp() {
  const rel = pick2([">", "<", "="]);
  const L = r2(15, 80);
  const R = rel === "=" ? L : rel === ">" ? L - r2(1, 5) : L + r2(1, 5);
  const [le] = exprOf(L);
  const right = Math.random() < 0.5 ? String(R) : exprOf(R)[0];
  const lm = le.match(/(\d+) ([+−]) (\d+)/);
  return { topic: "cmp", calc: lm ? { op: lm[2] === "+" ? "add" : "sub", a: +lm[1], b: +lm[3] } : null, text: "在□中填入 >、< 或 =", visual: el("div", { class: "b2-cmp" }, el("span", {}, le), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, right)),
    steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(s => ({ label: s, ok: s === rel })) }],
    hint: "先把兩邊都算出來，再比大小" };
}

// 神機妙算：3 張加起來剛好 15
function genFifteen() {
  if (Math.random() < 0.5) {
    for (let k = 0; k < 50; k++) {
      const a = r2(1, 9), b = r2(1, 9), c = 15 - a - b;
      if (a === b || c < 1 || c > 9 || c === a || c === b) continue;
      const rest = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== a && x !== b && x !== c)).slice(0, 3);
      return { topic: "fifteen", text: `神機妙算：你手上有 ${a} 和 ${b}，再拿哪一張，3 張加起來剛好是 15，你就贏了？`, visual: el("div", { class: "b2-cards" }, [a, b].map(n => el("span", { class: "b2-card b2-card--mine" }, String(n)))),
        steps: [{ type: "choice", label: "拿哪一張？", options: shuffle([c, ...rest]).map(n => ({ label: String(n), ok: n === c })) }], hint: `${a} + ${b} = ${a + b}，還差幾才到 15？` };
    }
  }
  return { topic: "fifteen", text: "神機妙算：從 1～9 選 3 張卡，加起來剛好是 15", visual: null, steps: [{ type: "pick3" }], hint: "例如先選一張大的，再找兩張合起來補到 15" };
}

// === 第5單元 容量（課本只拍到 p.68 開頭頁，題型依課本主題：直接比較、倒水比較、用杯子量）===
const WATER = "#7fc8f8";
function jarSvg(x, baseY, w, h, fill, label) {
  const g = svg("g", {});
  g.appendChild(svg("rect", { x, y: baseY - h, width: w, height: h, rx: 12, fill: "#f4fbff", stroke: "#8aa", "stroke-width": 3 }));
  if (fill > 0) g.appendChild(svg("rect", { x: x + 3, y: baseY - h * fill + 3, width: w - 6, height: h * fill - 6, rx: 9, fill: WATER }));
  g.appendChild(svg("rect", { x: x - 4, y: baseY - h - 8, width: w + 8, height: 12, rx: 5, fill: "#cfe3ea", stroke: "#8aa", "stroke-width": 2 }));
  const tx = svg("text", { x: x + w / 2, y: baseY + 30, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "#3b3a4a" }); tx.textContent = label; g.appendChild(tx);
  return g;
}
function cupsSvg(n, y, color) {
  const g = svg("g", {});
  for (let i = 0; i < n; i++) {
    const x = 20 + (i % 10) * 36, yy = y + Math.floor(i / 10) * 40;
    g.appendChild(svg("path", { d: `M ${x} ${yy} h 26 l -4 30 h -18 z`, fill: color, stroke: "#557", "stroke-width": 1.5 }));
  }
  return g;
}
function genCapPour() {
  const h1 = r2(35, 85) / 100; let h2 = r2(35, 85) / 100; if (Math.abs(h1 - h2) < 0.12) h2 = h1 > 0.6 ? h1 - 0.2 : h1 + 0.2;
  const board = svg("svg", { viewBox: "0 0 400 250", class: "m-board" });
  board.appendChild(jarSvg(80, 200, 90, 170, h1, "甲")); board.appendChild(jarSvg(230, 200, 90, 170, h2, "乙"));
  return { topic: "capPour", text: "把甲、乙兩個罐子都裝滿水，再分別倒進兩個一樣大的瓶子裡，結果像下圖。哪一個罐子裝的水比較多？", visual: board,
    steps: [{ type: "choice", label: "", options: [{ label: "甲罐", ok: h1 > h2 }, { label: "乙罐", ok: h2 > h1 }] }], hint: "倒進一樣大的瓶子，水比較高的，原來裝的水比較多" };
}
function genCapCups() {
  const a = r2(3, 9); let b = r2(3, 9); if (a === b) b = a + 2;
  const [n1, n2] = pick2([["甲壺", "乙壺"], ["水桶", "水壺"], ["大碗", "鍋子"]]);
  const board = svg("svg", { viewBox: `0 0 400 ${a > 10 || b > 10 ? 260 : 170}`, class: "m-board" });
  const l1 = svg("text", { x: 20, y: 30, "font-size": 20, "font-weight": 800, fill: "#3b3a4a" }); l1.textContent = n1; board.appendChild(l1); board.appendChild(cupsSvg(a, 40, "#ffd166"));
  const l2 = svg("text", { x: 20, y: 110, "font-size": 20, "font-weight": 800, fill: "#3b3a4a" }); l2.textContent = n2; board.appendChild(l2); board.appendChild(cupsSvg(b, 120, "#b388ff"));
  const more = a > b ? n1 : n2;
  return { topic: "capCups", text: `用同樣大的杯子裝水，${n1}裝滿可以倒出${a}杯，${n2}裝滿可以倒出${b}杯。`, visual: board,
    steps: [{ type: "choice", label: "① 哪一個裝的水比較多？", options: [{ label: n1, ok: a > b }, { label: n2, ok: b > a }] }, { type: "num", label: `② ${more}多幾杯？`, answer: Math.abs(a - b), unit: "杯" }],
    hint: "杯子一樣大，倒出比較多杯的，裝的水比較多；多幾杯用減法" };
}
function genCapOverflow() {
  const over = Math.random() < 0.5;
  return { topic: "capOverflow", text: over ? "把甲罐裝滿水，全部倒進空的乙罐。乙罐滿了，甲罐的水還有剩下。哪一個罐子的容量比較大？" : "把甲罐裝滿水，全部倒進空的乙罐。甲罐的水倒完了，乙罐還沒有滿。哪一個罐子的容量比較大？",
    visual: el("div", { class: "b2-emoji" }, over ? "🫙➡️🫙💦" : "🫙➡️🫙"),
    steps: [{ type: "choice", label: "", options: [{ label: "甲罐", ok: over }, { label: "乙罐", ok: !over }] }], hint: over ? "乙裝不下甲的水，表示甲裝得比較多" : "甲的水全部倒進去乙都還沒滿，表示乙裝得比較多" };
}
function genCapTF() {
  const same = Math.random() < 0.5;
  const a = r2(4, 8), b = a + r2(1, 3);
  return { topic: "capTF", text: same ? `用同一個杯子量，水壺裝了${b}杯，水瓶裝了${a}杯。所以水壺裝的水比較多，對不對？` : `用大杯子量，水壺裝了${a}杯；用小杯子量，水瓶裝了${b}杯。所以水瓶裝的水比較多，對不對？`, visual: null,
    steps: [{ type: "choice", label: "", options: [{ label: "✓ 對", ok: same }, { label: "✗ 不對", ok: !same }] }], hint: same ? "杯子一樣大，杯數多的裝得多" : "杯子不一樣大，不能只比杯數" };
}

const MATH2_TOPICS = {
  word:        { emoji: "📖", name: "解題（線段圖）", gen: genWord },
  bond:        { emoji: "🔗", name: "加減的關係", gen: () => (Math.random() < 0.5 ? genBond() : genFamily()) },
  check:       { emoji: "✅", name: "驗算", gen: genCheck },
  vert:        { emoji: "🧮", name: "直式加減", gen: genVert },
  cmp:         { emoji: "⚖️", name: "大於小於等於", gen: genCmp },
  fifteen:     { emoji: "🃏", name: "神機妙算", gen: genFifteen },
  capPour:     { emoji: "🫙", name: "倒水比一比", gen: genCapPour },
  capCups:     { emoji: "🥤", name: "用杯子量", gen: genCapCups },
  capOverflow: { emoji: "💦", name: "誰裝得多", gen: genCapOverflow },
  capTF:       { emoji: "🤔", name: "對不對", gen: genCapTF },
  twoStep:     { emoji: "👣", name: "兩步驟的加減", gen: genTwoStep },
};

// === 課本原題（第4單元 p.54-63，題目、數字、順序照課本）===
const BOOK_U4 = [
  { page: 54, text: "籃子裡有7個藍色球和5個紅色球。①籃子裡全部有幾個球？", visual: () => barModel([{ label: "藍", val: 7 }, { label: "紅", val: 5 }], { label: "全部", val: null }, "個"), steps: [{ type: "num", label: "7 + 5 = ?", answer: 12, unit: "個" }] },
  { page: 54, text: "籃子裡有12個球，拿走5個紅色球後，還有幾個球？", visual: () => bondEl(12, "?", 5, "left"), steps: [{ type: "num", label: "12 − 5 = ?", answer: 7, unit: "個" }] },
  { page: 55, text: "籃子裡有12個球，拿走7個藍色球後，還有幾個球？", visual: () => bondEl(12, 7, "?", "right"), steps: [{ type: "num", label: "12 − 7 = ?", answer: 5, unit: "個" }] },
  { page: 55, text: "一條長24公分的繩子剪成兩段。①", visual: () => barModel([{ label: "", val: null }, { label: "", val: 8 }], { label: "", val: 24 }, "公分"), steps: [{ type: "num", label: "24 − 8 = ?", answer: 16, unit: "公分" }] },
  { page: 55, text: "一條長24公分的繩子剪成兩段。②", visual: () => barModel([{ label: "", val: 16 }, { label: "", val: null }], { label: "", val: 24 }, "公分"), steps: [{ type: "num", label: "24 − 16 = ?", answer: 8, unit: "公分" }] },
  { page: 55, text: "一條長24公分的繩子剪成兩段。③", visual: () => barModel([{ label: "", val: 16 }, { label: "", val: 8 }], { label: "", val: null }, "公分"), steps: [{ type: "num", label: "16 + 8 = ?", answer: 24, unit: "公分" }, { type: "num", label: "8 + 16 = ?", answer: 24, unit: "公分" }] },
  { page: 56, text: "蒸籠裡有13個肉包和一些菜包，合起來有28個，蒸籠裡有幾個菜包？", visual: () => barModel([{ label: "肉包", val: 13 }, { label: "菜包", val: null }], { label: "合起來", val: 28 }, "個"), steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(28, 13) }, { type: "num", label: "② 28 − 13 = ?", answer: 15, unit: "個" }] },
  { page: 57, text: "袋子裡原有28片餅乾，小悅再放進一些後，全部有34片，小悅放進幾片餅乾？", visual: () => barModel([{ label: "原有", val: 28 }, { label: "再放", val: null }], { label: "全部有", val: 34 }, "片"), steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(34, 28) }, { type: "num", label: "② 34 − 28 = ?", answer: 6, unit: "片" }] },
  { page: 57, text: "樂樂有65元，最少要再存幾元，才可以買一個90元的蛋糕？", visual: () => barModel([{ label: "有", val: 65 }, { label: "再存", val: null }], { label: "", val: 90 }, "元"), steps: [{ type: "choice", label: "① 要用哪一個算式？（大的數減小的數）", options: subEqOptions(90, 65) }, { type: "num", label: "② 90 − 65 = ?", answer: 25, unit: "元" }] },
  { page: 58, text: "青岳用50元買了一包色紙，找回30元，一包色紙是幾元？", visual: () => barModel([{ label: "色紙", val: null }, { label: "找回", val: 30 }], { label: "原有", val: 50 }, "元"), steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(50, 30) }, { type: "num", label: "② 50 − 30 = ?", answer: 20, unit: "元" }] },
  { page: 59, text: "架子上有58包書套，賣掉一些後，還剩下35包，賣掉的書套有幾包？", visual: () => barModel([{ label: "賣掉", val: null }, { label: "剩下", val: 35 }], { label: "原有", val: 58 }, "包"), steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(58, 35) }, { type: "num", label: "② 答案是多少？", answer: 23, unit: "包" }] },
  { page: 59, text: "芊芊的集點卡有48點，兌換筆記本用掉一些後，還剩下17點，兌換筆記本用掉幾點？", visual: () => barModel([{ label: "用掉", val: null }, { label: "剩下", val: 17 }], { label: "原有", val: 48 }, "點"), steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(48, 17) }, { type: "num", label: "② 答案是多少？", answer: 31, unit: "點" }] },
  { page: 60, text: "洋洋有50元，買餅乾花了38元，還剩下幾元？", visual: () => vertEl(50, "−", 38), steps: [{ type: "num", label: "50 − 38 = ?", answer: 12, unit: "元" }, { type: "choice", label: "驗算：要用哪一個？", options: shuffle([{ label: "12 + 38 = 50", ok: true }, { label: "50 + 38 = 88", ok: false }, { label: "38 − 12 = 26", ok: false }]) }] },
  { page: 61, text: "商店裡有牛奶和果汁共31罐，其中果汁有13罐，牛奶有幾罐？", visual: () => barModel([{ label: "果汁", val: 13 }, { label: "牛奶", val: null }], { label: "共", val: 31 }, "罐"), steps: [{ type: "num", label: "31 − 13 = ?", answer: 18, unit: "罐" }, { type: "choice", label: "驗算：18 + 13 和 13 + 18 都等於 31，兩個人都算對了嗎？", options: [{ label: "✓ 都對", ok: true }, { label: "✗ 只有一個對", ok: false }] }] },
  { page: 61, text: "試試看：先用直式算算看，再驗算。65 − 37 = ?", visual: () => vertEl(65, "−", 37), steps: [{ type: "num", label: "65 − 37 = ?", answer: 28 }, { type: "num", label: "驗算：28 + 37 = ?", answer: 65 }] },
  { page: 62, text: "小藍抽到7和8。小藍的總分比12大還是小？", visual: () => el("div", { class: "b2-cmp" }, el("span", {}, "7 + 8"), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, "12")), steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(s => ({ label: s, ok: s === ">" })) }] },
  { page: 62, text: "小綠抽到9和2。小綠的總分比12大還是小？", visual: () => el("div", { class: "b2-cmp" }, el("span", {}, "9 + 2"), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, "12")), steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(s => ({ label: s, ok: s === "<" })) }] },
  { page: 63, text: "小棕抽到10和5，小藍抽到7和8。小棕和小藍的總分誰比誰多？", visual: () => el("div", { class: "b2-cmp" }, el("span", {}, "10 + 5"), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, "7 + 8")), steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(s => ({ label: s, ok: s === "=" })) }] },
  { page: 63, text: "總分比12大才能進入決賽（小藍7+8、小綠9+2、小棕10+5）。誰可以進入決賽？圈圈看。", visual: null, steps: [{ type: "choice", label: "", options: shuffle([{ label: "小藍和小棕", ok: true }, { label: "小綠和小棕", ok: false }, { label: "三個人都可以", ok: false }]) }] },
  ...[["9 + 8", "18", "<"], ["12 + 14", "25", ">"], ["26 + 17", "43", "="], ["11 + 39", "35 + 15", "="], ["69 − 15", "55", "<"], ["50 − 24", "25", ">"]].map(([l, r, s], i) => ({
    page: 63, text: `試試看 ${["①", "②", "③", "④", "⑤", "⑥"][i]}：在□中填入 >、< 或 =`, visual: () => el("div", { class: "b2-cmp" }, el("span", {}, l), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, r)),
    steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(x => ({ label: x, ok: x === s })) }] })),
  // 練習四（p.66-67）
  { page: 66, text: "練習四 1. 看圖填填看。", visual: () => barModel([{ label: "", val: 14 }, { label: "", val: 18 }], { label: "", val: 32 }, ""),
    steps: [{ type: "num", label: "14 + 18 = ?", answer: 32 }, { type: "num", label: "18 + 14 = ?", answer: 32 }, { type: "num", label: "32 − 18 = ?", answer: 14 }, { type: "num", label: "32 − 14 = ?", answer: 18 }] },
  ...[["18 + 15", "32", ">"], ["26", "21 + 5", "="], ["17 + 13", "29", ">"], ["37 + 38", "85", "<"]].map(([l, r, s], i) => ({
    page: 66, text: `練習四 2. 在□中填入 >、< 或 =（${["①", "②", "③", "④"][i]}）`, visual: () => el("div", { class: "b2-cmp" }, el("span", {}, l), el("span", { class: "b2-cmp__box" }, "□"), el("span", {}, r)),
    steps: [{ type: "choice", label: "", sym: true, options: [">", "<", "="].map(x => ({ label: x, ok: x === s })) }] })),
  { page: 66, text: "練習四 3. 用驗算檢查看看，阿力算對了嗎？阿力：34 − 18 = 16", visual: () => el("div", { class: "b2-eq b2-eq--sm" }, "16 + 18 = ?"),
    steps: [{ type: "num", label: "驗算：16 + 18 = ?", answer: 34 }, { type: "choice", label: "對的畫○，錯的打×", options: [{ label: "○ 算對了", ok: true }, { label: "× 算錯了", ok: false }] }] },
  { page: 66, text: "練習四 3. 用驗算檢查看看，阿宏算對了嗎？阿宏：65 − 47 = 13", visual: () => el("div", { class: "b2-eq b2-eq--sm" }, "13 + 47 = ?"),
    steps: [{ type: "num", label: "驗算：13 + 47 = ?", answer: 60 }, { type: "choice", label: "要等於 65 才對，對的畫○，錯的打×", options: [{ label: "○ 算對了", ok: false }, { label: "× 算錯了", ok: true }] }] },
  { page: 67, text: "練習四 4. 把做法用算式記下來。①袋子裡有草莓果凍和葡萄果凍共33個，其中草莓果凍有23個，葡萄果凍有幾個？", visual: () => barModel([{ label: "草莓", val: 23 }, { label: "葡萄", val: null }], { label: "共", val: 33 }, "個"),
    steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(33, 23) }, { type: "num", label: "② 33 − 23 = ?", answer: 10, unit: "個" }] },
  { page: 67, text: "練習四 4. ②鍋子裡原有27顆湯圓，媽媽再放入一些後，共有53顆湯圓，媽媽放入幾顆湯圓？", visual: () => barModel([{ label: "原有", val: 27 }, { label: "放入", val: null }], { label: "共有", val: 53 }, "顆"),
    steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(53, 27) }, { type: "num", label: "② 53 − 27 = ?", answer: 26, unit: "顆" }] },
  { page: 67, text: "練習四 4. ③奶奶帶65元去買了一把青菜，剩下20元，一把青菜是幾元？", visual: () => barModel([{ label: "青菜", val: null }, { label: "剩下", val: 20 }], { label: "帶", val: 65 }, "元"),
    steps: [{ type: "choice", label: "① 要用哪一個算式？", options: subEqOptions(65, 20) }, { type: "num", label: "② 65 − 20 = ?", answer: 45, unit: "元" }] },
];

// === 課本原題（第5單元 容量 p.71-78，能用文字和數字表達的題目；圖要看課本的題目沒有收）===
const cupsRow = (n, label) => el("div", { class: "b2-cups" }, el("span", { class: "b2-cups__label" }, t(label)), el("span", { class: "b2-cups__cups", "data-nobopo": "" }, "🥛".repeat(n)), el("span", { class: "b2-cups__n", "data-nobopo": "" }, `${n}`));
const BOOK_U5 = [
  { page: 71, text: "把水倒進杯子，杯子已經裝滿了。想想看，這個杯子還能不能再裝水？", visual: null,
    steps: [{ type: "choice", label: "", options: shuffle([{ label: "不能，再倒會溢出來", ok: true }, { label: "能，還可以再倒", ok: false }]) }] },
  { page: 74, text: "④ 把甲杯的水倒入乙杯，再把乙杯的水倒回甲杯。水量會減少或增加嗎？", visual: null,
    steps: [{ type: "choice", label: "", options: shuffle([{ label: "不會，水量一樣多", ok: true }, { label: "會減少", ok: false }, { label: "會增加", ok: false }]) }] },
  { page: 75, text: "⑥ 有一瓶綠茶和一瓶豆漿，用一樣大的杯子倒倒看，哪一瓶的量比較多？", visual: () => el("div", {}, cupsRow(5, "豆漿"), cupsRow(6, "綠茶")),
    steps: [{ type: "choice", label: "", options: [{ label: "綠茶", ok: true }, { label: "豆漿", ok: false }] }] },
  ...[["⚽", "球", false], ["🚿", "澆水壺", true], ["🥤", "紙杯", true], ["🪣", "水桶", true]].map(([e, name, ok]) => ({
    page: 76, text: `練習五 1. 下面物品，哪些是容器？${e} ${name}是容器嗎？`, visual: null,
    steps: [{ type: "choice", label: "是容器的打✓，不是的打×", options: [{ label: "✓ 是容器", ok }, { label: "× 不是容器", ok: !ok }] }] })),
  { page: 77, text: "練習五 4. 看圖填填看。ㄅ瓶的水倒滿3杯，ㄆ瓶的水倒滿6杯。ㄅ瓶的容量比ㄆ瓶的容量（　）。", visual: () => el("div", {}, cupsRow(3, "ㄅ瓶"), cupsRow(6, "ㄆ瓶")),
    steps: [{ type: "choice", label: "", options: [{ label: "少", ok: true }, { label: "多", ok: false }] }] },
  { page: 78, text: "加油小站 ① 比一比，容量最多的是哪一個？", visual: () => el("div", {}, cupsRow(5, "澆水壺"), cupsRow(2, "水瓢"), cupsRow(8, "木桶")),
    steps: [{ type: "choice", label: "", options: shuffle([{ label: "木桶", ok: true }, { label: "澆水壺", ok: false }, { label: "水瓢", ok: false }]) }] },
];

// === 數字鍵盤 ===
function numPad(onSubmit) {
  let val = "";
  const display = el("div", { class: "b2-pad__display" }, "");
  const show = () => { display.textContent = val || " "; };
  const key = (label, fn, cls = "") => { const b = el("button", { class: `b2-pad__key ${cls}` }, label); b.addEventListener("click", fn); return b; };
  const wrap = el("div", { class: "b2-pad" }, display,
    el("div", { class: "b2-pad__keys" },
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => key(String(n), () => { if (val === "0") val = String(n); else if (val.length < 3) val += n; show(); })),
      key("⌫", () => { val = val.slice(0, -1); show(); }, "b2-pad__key--soft"),
      // 0：答案可以是 0（例：107 的十位數字是 0）；前面已經是 0 就不再加
      key("0", () => { if (!val) val = "0"; else if (val !== "0" && val.length < 3) val += "0"; show(); }),
      key("✓", () => { if (val) onSubmit(Number(val), () => { val = ""; show(); }); }, "b2-pad__key--ok")));
  show();
  wrap.flash = ok => { display.classList.remove("b2-pad__display--ok", "b2-pad__display--bad"); display.classList.add(ok ? "b2-pad__display--ok" : "b2-pad__display--bad"); };
  return wrap;
}

// === 三張卡湊 15 ===
function pick3El(onDone) {
  const chosen = new Set();
  const sumEl = el("div", { class: "b2-pick3__sum" }, "");
  const update = () => { const s = [...chosen].reduce((a, b) => a + b, 0); sumEl.textContent = chosen.size ? `${[...chosen].join(" + ")} = ${s}` : "選 3 張"; };
  const cards = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).map(n => {
    const b = el("button", { class: "b2-card b2-card--btn" }, String(n));
    b.addEventListener("click", () => {
      if (chosen.has(n)) { chosen.delete(n); b.classList.remove("b2-card--on"); }
      else if (chosen.size < 3) { chosen.add(n); b.classList.add("b2-card--on"); }
      update();
      if (chosen.size === 3) {
        const ok = [...chosen].reduce((a, c) => a + c, 0) === 15;
        onDone(ok, () => { chosen.clear(); cards.forEach(c => c.classList.remove("b2-card--on")); update(); });
      }
    });
    return b;
  });
  update();
  return el("div", { class: "b2-pick3" }, el("div", { class: "b2-pick3__grid" }, cards), sumEl);
}

// === 第6單元 兩步驟的加減（習作 p.46-53，題目、數字、順序照習作；p.50 沒有照片）===
// 習作要寫「先算：＿＿　再算：＿＿　答：＿＿」→ 這裡分四步：選先算的算式→算出來→選再算的算式→算出答案
function twoStepQ({ page, text, unit, s1, s2, w1, w2, hint, bar, topic = "twoStep", src }) {
  const eq = ([a, op, b]) => `${a} ${op} ${b}`;
  const opt = (right, wrong) => shuffle([{ label: eq(right), ok: true }, ...wrong.map(l => ({ label: l, ok: false }))]);
  return {
    page, src, topic, multi: true, text, hint,
    visual: bar ? (src ? () => barModel(bar[0], bar[1], unit) : barModel(bar[0], bar[1], unit)) : null,
    calc: { op: s1[1] === "+" ? "add" : "sub", a: s1[0], b: s1[2] },
    steps: [
      { type: "choice", label: "① 先算：要用哪一個算式？", options: opt(s1, w1) },
      { type: "num", label: `② 先算：${eq(s1)} = ?`, answer: s1[3] },
      { type: "choice", label: "③ 再算：要用哪一個算式？", options: opt(s2, w2) },
      { type: "num", label: `④ 再算：${eq(s2)} = ?`, answer: s2[3], unit },
    ],
  };
}
const TS_HINT = {
  add3: "三樣東西合起來：先把兩樣加起來，再加上第三樣",
  sub2: "先減掉第一次用掉的，再從剩下的減掉第二次的",
  subAdd: "先減掉離開的（拿走的），再加上又進來的（又給的）",
  more: "先算「比較多的那一個」有多少（加），再把兩個合起來",
  less: "先算「比較少的那一個」有多少（減），再把兩個合起來",
  chain: "一個一個比下去：先算中間那一個，再算最後問的那一個",
};
const wb = o => twoStepQ({ ...o, src: "習作" });
const BOOK_WB6 = [
  wb({ page: 46, text: "架上原有42枝鉛筆和56枝色鉛筆，再放上去34枝彩色筆後，架上合起來有幾枝筆？", unit: "枝", s1: [42, "+", 56, 98], s2: [98, "+", 34, 132], w1: ["56 − 42"], w2: ["98 − 34", "42 + 34"], hint: TS_HINT.add3,
    bar: [[{ label: "鉛筆", val: 42 }, { label: "色鉛筆", val: 56 }, { label: "彩色筆", val: 34 }], { label: "合起來", val: null }] }),
  wb({ page: 46, text: "瓶子裡原有50顆黃球，先放進去36顆紅球，再放進去40顆綠球，瓶子裡合起來有幾顆球？", unit: "顆", s1: [50, "+", 36, 86], s2: [86, "+", 40, 126], w1: ["50 − 36"], w2: ["86 − 40", "50 + 40"], hint: TS_HINT.add3,
    bar: [[{ label: "黃球", val: 50 }, { label: "紅球", val: 36 }, { label: "綠球", val: 40 }], { label: "合起來", val: null }] }),
  wb({ page: 47, text: "桶子裡有16枝百合花、32枝海芋和24枝雛菊，桶子裡合起來有幾枝花？", unit: "枝", s1: [16, "+", 32, 48], s2: [48, "+", 24, 72], w1: ["32 − 16"], w2: ["48 − 24", "16 + 24"], hint: TS_HINT.add3,
    bar: [[{ label: "百合花", val: 16 }, { label: "海芋", val: 32 }, { label: "雛菊", val: 24 }], { label: "合起來", val: null }] }),
  wb({ page: 47, text: "花店進貨25枝玫瑰花、28枝鬱金香和45枝向日葵，花店共進貨幾枝花？", unit: "枝", s1: [25, "+", 28, 53], s2: [53, "+", 45, 98], w1: ["28 − 25"], w2: ["53 − 45", "25 + 45"], hint: TS_HINT.add3,
    bar: [[{ label: "玫瑰花", val: 25 }, { label: "鬱金香", val: 28 }, { label: "向日葵", val: 45 }], { label: "共", val: null }] }),
  wb({ page: 48, text: "運動用品店裡有64枝桌球拍，上午賣出18枝，下午賣出35枝後，店裡還有幾枝桌球拍？", unit: "枝", s1: [64, "−", 18, 46], s2: [46, "−", 35, 11], w1: ["64 + 18", "35 − 18"], w2: ["46 + 35", "64 − 35"], hint: TS_HINT.sub2,
    bar: [[{ label: "上午", val: 18 }, { label: "下午", val: 35 }, { label: "還有", val: null }], { label: "原有", val: 64 }] }),
  wb({ page: 48, text: "阿貴買了24個羽球，先給弟弟8個，再給妹妹6個後，阿貴還有幾個羽球？", unit: "個", s1: [24, "−", 8, 16], s2: [16, "−", 6, 10], w1: ["24 + 8", "8 − 6"], w2: ["16 + 6", "24 − 6"], hint: TS_HINT.sub2,
    bar: [[{ label: "弟弟", val: 8 }, { label: "妹妹", val: 6 }, { label: "還有", val: null }], { label: "買了", val: 24 }] }),
  wb({ page: 49, text: "哥哥帶90元到運動用品店，買了35元的護腕和50元的毛巾後，還剩下幾元？", unit: "元", s1: [90, "−", 35, 55], s2: [55, "−", 50, 5], w1: ["90 + 35", "50 − 35"], w2: ["55 + 50", "90 − 50"], hint: TS_HINT.sub2,
    bar: [[{ label: "護腕", val: 35 }, { label: "毛巾", val: 50 }, { label: "剩下", val: null }], { label: "帶", val: 90 }] }),
  wb({ page: 49, text: "紅色、黃色和藍色的運動服共32件，紅色有12件，黃色有8件，藍色有幾件？", unit: "件", s1: [32, "−", 12, 20], s2: [20, "−", 8, 12], w1: ["32 + 12", "12 − 8"], w2: ["20 + 8", "32 − 8"], hint: "全部減掉紅色，再減掉黃色，剩下的就是藍色",
    bar: [[{ label: "紅", val: 12 }, { label: "黃", val: 8 }, { label: "藍", val: null }], { label: "共", val: 32 }] }),
  wb({ page: 51, text: "公園裡有78個人，28個人離開後，又進來13個人，公園裡現在有幾個人？", unit: "個", s1: [78, "−", 28, 50], s2: [50, "+", 13, 63], w1: ["78 + 28", "28 + 13"], w2: ["50 − 13", "78 + 13"], hint: TS_HINT.subAdd }),
  wb({ page: 51, text: "品安有50元，買飲料花了38元後，媽媽再給她25元，品安現在有幾元？", unit: "元", s1: [50, "−", 38, 12], s2: [12, "+", 25, 37], w1: ["50 + 38", "38 + 25"], w2: ["25 − 12", "50 + 25"], hint: TS_HINT.subAdd }),
  wb({ page: 52, text: "阿吉採收44個橘子，阿福比阿吉多採收26個，兩人共採收幾個橘子？", unit: "個", s1: [44, "+", 26, 70], s2: [70, "+", 44, 114], w1: ["44 − 26"], w2: ["70 − 44", "70 + 26"], hint: "阿福比阿吉「多」→先算阿福：44 + 26；「兩人共」→再把阿福和阿吉加起來" }),
  wb({ page: 52, text: "阿閎種了33個西瓜，小君比阿閎少種12個，兩人共種了幾個西瓜？", unit: "個", s1: [33, "−", 12, 21], s2: [21, "+", 33, 54], w1: ["33 + 12"], w2: ["33 − 21", "21 + 12"], hint: "小君比阿閎「少」→先算小君：33 − 12；「兩人共」→再把小君和阿閎加起來" }),
  wb({ page: 53, text: "農場裡有23隻羊，牛比羊多6隻，兔子比牛多3隻，兔子有幾隻？", unit: "隻", s1: [23, "+", 6, 29], s2: [29, "+", 3, 32], w1: ["23 − 6", "6 − 3"], w2: ["29 − 3", "23 + 3"], hint: "兔子是跟「牛」比，所以先算牛：23 + 6，再算兔子：牛 + 3" }),
  wb({ page: 53, text: "1瓶鮮奶是94元，1瓶草莓牛奶比鮮奶少39元，1瓶蘋果牛奶比草莓牛奶少18元，1瓶蘋果牛奶是幾元？", unit: "元", s1: [94, "−", 39, 55], s2: [55, "−", 18, 37], w1: ["94 + 39", "39 − 18"], w2: ["55 + 18", "94 − 18"], hint: "蘋果牛奶是跟「草莓牛奶」比，所以先算草莓牛奶：94 − 39，再減 18" }),
];

// 練習題：照習作的六種題型換數字
const TS_TEMPLATES = [
  () => { const A = r2(12, 48), B = r2(12, 48), C = r2(10, 40); return { kind: "add3", text: `書架上原有${A}本故事書和${B}本圖畫書，再放上去${C}本漫畫書後，書架上合起來有幾本書？`, unit: "本", s1: [A, "+", B], s2: ["S", "+", C], w1: [`${Math.max(A, B)} − ${Math.min(A, B)}`], w2: ["S − " + C, `${A} + ${C}`], bar: [[{ label: "故事書", val: A }, { label: "圖畫書", val: B }, { label: "漫畫書", val: C }], { label: "合起來", val: null }] }; },
  () => { const A = r2(10, 30), B = r2(10, 30), T = A + B + r2(5, 35); return { kind: "sub2", text: `文具店有${T}枝鉛筆，上午賣出${A}枝，下午賣出${B}枝後，還有幾枝鉛筆？`, unit: "枝", s1: [T, "−", A], s2: ["S", "−", B], w1: [`${T} + ${A}`, `${Math.max(A, B)} − ${Math.min(A, B)}`], w2: ["S + " + B, `${T} − ${B}`], bar: [[{ label: "上午", val: A }, { label: "下午", val: B }, { label: "還有", val: null }], { label: "原有", val: T }] }; },
  () => { const n = pick2(MATH2_NAMES), A = r2(15, 35), B = r2(10, 30), T = A + B + r2(5, 30); return { kind: "sub2", text: `${n}帶${T}元去書店，買了${A}元的筆和${B}元的尺後，還剩下幾元？`, unit: "元", s1: [T, "−", A], s2: ["S", "−", B], w1: [`${T} + ${A}`, `${Math.max(A, B)} − ${Math.min(A, B)}`], w2: ["S + " + B, `${T} − ${B}`], bar: [[{ label: "筆", val: A }, { label: "尺", val: B }, { label: "剩下", val: null }], { label: "帶", val: T }] }; },
  () => { const T = r2(40, 90), A = r2(10, T - 10), B = r2(8, 35); return { kind: "subAdd", text: `公車上有${T}個人，到站有${A}個人下車後，又上來${B}個人，公車上現在有幾個人？`, unit: "個", s1: [T, "−", A], s2: ["S", "+", B], w1: [`${T} + ${A}`, `${A} + ${B}`], w2: ["S − " + B, `${T} + ${B}`] }; },
  () => { const n = pick2(MATH2_NAMES), T = r2(30, 80), A = r2(12, T - 5), B = r2(10, 40); return { kind: "subAdd", text: `${n}有${T}元，買點心花了${A}元後，爸爸再給${n}${B}元，${n}現在有幾元？`, unit: "元", s1: [T, "−", A], s2: ["S", "+", B], w1: [`${T} + ${A}`, `${A} + ${B}`], w2: ["S − " + B, `${T} + ${B}`] }; },
  () => { const [n1, n2] = shuffle(MATH2_NAMES.slice()).slice(0, 2), A = r2(15, 50), B = r2(6, 30); return { kind: "more", text: `${n1}有${A}張貼紙，${n2}比${n1}多${B}張，兩人共有幾張貼紙？`, unit: "張", s1: [A, "+", B], s2: ["S", "+", A], w1: [`${A} − ${B}`], w2: ["S − " + A, `S + ${B}`] }; },
  () => { const [n1, n2] = shuffle(MATH2_NAMES.slice()).slice(0, 2), A = r2(25, 60), B = r2(5, 20); return { kind: "less", text: `${n1}摺了${A}隻紙鶴，${n2}比${n1}少摺${B}隻，兩人共摺了幾隻紙鶴？`, unit: "隻", s1: [A, "−", B], s2: ["S", "+", A], w1: [`${A} + ${B}`], w2: ["S − " + A, `S + ${B}`] }; },
  () => { const A = r2(15, 45), B = r2(4, 15), C = r2(3, 12); return { kind: "chain", text: `池塘裡有${A}隻青蛙，烏龜比青蛙多${B}隻，鴨子比烏龜多${C}隻，鴨子有幾隻？`, unit: "隻", s1: [A, "+", B], s2: ["S", "+", C], w1: [`${A} − ${B}`, `${Math.max(B, C)} − ${Math.min(B, C)}`], w2: ["S − " + C, `${A} + ${C}`] }; },
  () => { const A = r2(60, 95), B = r2(12, 30), C = r2(8, 20); return { kind: "chain", text: `一本故事書是${A}元，一本圖畫書比故事書便宜${B}元，一本筆記本比圖畫書便宜${C}元，一本筆記本是幾元？`, unit: "元", s1: [A, "−", B], s2: ["S", "−", C], w1: [`${A} + ${B}`, `${B} − ${C}`], w2: ["S + " + C, `${A} − ${C}`] }; },
];
function genTwoStep() {
  const w = pick2(TS_TEMPLATES)();
  const calc = ([a, op, b]) => op === "+" ? a + b : a - b;
  const s1 = [...w.s1, calc(w.s1)], mid = s1[3];
  const s2raw = w.s2.map(x => x === "S" ? mid : x), s2 = [...s2raw, calc(s2raw)];
  const fix = l => l.replace(/^S /, `${mid} `).replace(/ S$/, ` ${mid}`).replace(/^S$/, String(mid));
  // 干擾選項不能剛好等於正確算式
  const right1 = `${s1[0]} ${s1[1]} ${s1[2]}`, right2 = `${s2[0]} ${s2[1]} ${s2[2]}`;
  const w1 = [...new Set(w.w1.map(fix))].filter(l => l !== right1), w2 = [...new Set(w.w2.map(fix))].filter(l => l !== right2);
  return twoStepQ({ text: w.text, unit: w.unit, s1, s2, w1, w2, hint: TS_HINT[w.kind], bar: w.bar });
}

// 這一題用到的加減算式（給 🧱 積木圖解用）：題目自己帶 calc，沒有就從步驟的算式找
function calcOf(q) {
  if (q.calc) return q.calc;
  for (const s of [...(q.steps || []).map(x => x.label || ""), q.text || ""]) {
    const m = s.match(/(\d+)\s*([+−])\s*(\d+)\s*=\s*\?/);
    if (m) return { op: m[2] === "+" ? "add" : "sub", a: +m[1], b: +m[3] };
  }
  return null;
}
// 一題（題目卡＋步驟＋回饋）放進 container；全部步驟答對後呼叫 onDone(有沒有錯過)
// 不限時間；答錯會給提示，可以按「🧱 用積木看」一步一步看怎麼算
// exam＝模擬小考：不給提示、不給積木，答錯就記錯、直接換下一題（onDone(true)）；答對也不出聲，交卷才看分數
function mountMath2Q(q, container, onDone, onWrong, exam = false) {
  let step = 0, missed = false;
  if (typeof guard !== "undefined") { guard.wrongs = 0; guard.shownAt = Date.now(); } // 新題目：防亂點重新計時
  const feedback = el("div", { class: "quiz-feedback" });
  const stepWrap = el("div", { class: "b2-step" });
  const calc = calcOf(q);
  // 兩步驟的題目：積木看「現在這一步」的算式
  const stepCalc = () => {
    const s = q.steps[step]; if (!s || !q.multi) return null;
    const m = (s.type === "choice" ? (s.options.find(o => o.ok)?.label || "") : (s.label || "")).match(/(\d+)\s*([+−])\s*(\d+)/);
    return m ? { op: m[2] === "+" ? "add" : "sub", a: +m[1], b: +m[3] } : null;
  };
  const helpBtn = calc && !exam ? el("button", { class: "btn btn--ghost btn--full b2-help", onclick: () => openBlocksTeach(stepCalc() || calc) }, t("🧱 不會算？用積木一步一步看")) : null;
  const card = el("div", { class: "m-card b2-card-q" },
    q.page ? el("div", { class: "m-no" }, t(`${q.src || "課本"}第${q.page}頁`)) : null,
    el("div", { class: "b2-text" }, !exam && mathStudyView() ? mathKeywords(q.text) : t(q.text)),
    el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(q.text), "aria-label": "念題目" }, "🔊"),
    q.visual || null);
  const fail = () => {
    if (exam) { if (q.topic) recordMath(q.topic, false); if (q.tt && typeof ttRecord === "function") ttRecord(...q.tt, false); stepWrap.classList.add("guard-lock--hard"); setTimeout(() => onDone(true), 300); return; }
    missed = true; buzzWrong(); if (q.topic) recordMath(q.topic, false); if (q.tt && typeof ttRecord === "function") ttRecord(...q.tt, false);
    // 數字鍵、三張牌不是選項，modes-guard 抓不到 → 這裡自己鎖一下、出小技巧
    if (q.steps[step]?.type !== "choice" && typeof guardOnWrong === "function") setTimeout(() => guardOnWrong(stepWrap, true), 650);
    feedback.textContent = q.hint ? `再想想：${q.hint}` : "再算一次看看"; feedback.className = "quiz-feedback quiz-feedback--wrong shake";
    if (helpBtn) helpBtn.classList.add("b2-help--hot");
    onWrong?.();
  };
  const pass = () => {
    if (exam) { step++; if (step >= q.steps.length) { if (q.topic) recordMath(q.topic, true); if (q.tt && typeof ttRecord === "function") ttRecord(...q.tt, true); onDone(false); } else showStep(); return; }
    dingCorrect(); feedback.textContent = "答對了！🎉"; feedback.className = "quiz-feedback quiz-feedback--correct pop";
    step++;
    if (step >= q.steps.length) { if (q.topic) recordMath(q.topic, true); if (q.tt && typeof ttRecord === "function") ttRecord(...q.tt, true); onDone(missed); }
    else setTimeout(showStep, 600);
  };
  const showStep = () => {
    const s = q.steps[step];
    feedback.textContent = ""; feedback.className = "quiz-feedback";
    const label = s.label ? el("div", { class: "b2-step__label" }, t(s.label)) : null;
    if (s.type === "choice") {
      let locked = false;
      stepWrap.replaceChildren(label || "", el("div", { class: `b2-opts ${s.sym ? "b2-opts--sym" : ""}` }, s.options.map(o => {
        const b = el("button", { class: `zh-opt b2-opt ${s.sym ? "b2-opt--sym" : ""}`, "data-nobopo": o.label.length <= 12 && !/[一-鿿]/.test(o.label) ? "1" : null }, /[一-鿿]/.test(o.label) ? t(o.label) : o.label);
        b.addEventListener("click", () => { if (locked) return; if (o.ok) { locked = true; b.classList.add("zh-opt--ok"); pass(); } else { b.classList.add("zh-opt--bad"); b.disabled = true; fail(); } });
        return b;
      })));
    } else if (s.type === "num") {
      const pad = numPad((v, reset) => {
        if (v === s.answer) { pad.flash(true); pass(); } else { pad.flash(false); fail(); setTimeout(reset, 600); }
      });
      stepWrap.replaceChildren(label || "", el("div", { class: "b2-num-row" }, s.unit ? el("span", { class: "b2-unit" }, t(`答：□ ${s.unit}`)) : null), pad);
    } else if (s.type === "pick3") {
      stepWrap.replaceChildren(pick3El((ok, reset) => { if (ok) pass(); else { fail(); setTimeout(reset, 800); } }));
    }
  };
  container.replaceChildren(card, stepWrap, feedback, helpBtn || "");
  showStep();
  setTimeout(() => { if (!exam) autoRead(() => speakZh(q.text)); }, 250);
}

// === 共用播放器 ===
function renderMath2Run(u, title, backHash, againHash, questions) {
  const root = el("div", {});
  const header = renderHeader(title, { back: backHash });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: "app" });
  root.appendChild(app);
  let i = 0, score = 0;
  const wrongTopics = new Set(), wrongPages = [];
  const render = () => {
    if (i >= questions.length) {
      const extra = wrongTopics.size ? el("div", { class: "zh-missed" }, el("div", { class: "zh-missed__title" }, t("要再練的：")),
        [...wrongTopics].map(tp => el("button", { class: "zh-chip", onclick: () => navigate(`#/mathplay/${tp}?u=${u.id}`) }, MATH2_TOPICS[tp].emoji, t(MATH2_TOPICS[tp].name))))
        : wrongPages.length ? el("div", { class: "zh-missed" }, el("div", { class: "zh-missed__title" }, t("第一次沒答對的：")), wrongPages.map(p => el("span", { class: "zh-chip" }, t(`${u.bookName || "課本"}第${p}頁`)))) : null;
      app.replaceChildren(renderResultBlock(`答對 ${score} / ${questions.length}`, score === questions.length ? "🌟" : score >= questions.length * 0.7 ? "🎉" : "💪", "再來一次", () => navigate(againHash), extra));
      return;
    }
    const q = questions[i]();
    progressLabel.textContent = `${i + 1}/${questions.length}・${score}分`;
    mountMath2Q(q, app, missed => {
      if (!missed) score++; else { if (q.topic) wrongTopics.add(q.topic); if (q.page) wrongPages.push(q.page); }
      setTimeout(() => { i++; render(); }, 1100);
    });
  };
  render();
  return root;
}

// === 單元頁與播放入口（renderMathUnit / renderMathPlay 遇到 kind:"calc" 會轉來這裡）===
function renderMath2Unit(u) {
  const prog = mathProgressOf();
  const root = el("div", {});
  root.appendChild(renderHeader(`${u.emoji} ${u.title}`, { back: "#/" }));
  const app = el("main", { class: "app" });
  app.appendChild(questEntryBtn("math", u.id));
  if (u.timesTable && typeof timesUnitTop === "function") app.appendChild(timesUnitTop(u)); // ✖️ 九九乘法表
  const top = el("section", { class: "section" });
  const fsheet = typeof FILL_SHEETS !== "undefined" && FILL_SHEETS[u.id];
  if (fsheet) top.append(
    el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/sheet?u=${u.id}`) }, t(u.sheetLabel || "📄 原題卷")),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(u.sheetNote || "跟書上一樣的題目和寫法")));
  if (u.book) top.append(
    el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/book?u=${u.id}`) }, t(`📗 ${u.bookName || "課本"}原題（第${u.pages}頁）`)),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(`${u.bookName || "課本"}上的題目、數字和順序`)));
  top.append(
    el("button", { class: "btn btn--full btn--xl", style: u.book || fsheet ? "margin-top: 10px;" : "", onclick: () => navigate(`#/mathplay/exam?u=${u.id}`) }, t(fsheet ? "📝 模擬小考（整張卷子・寫完才看分數）" : "📝 模擬小考（20題・寫完才看分數）")),
    el("div", { class: "progress-note", style: "text-align: center;" }, t(mockSummary(mockKey(u)))),
    el("button", { class: `btn btn--full btn--xl ${u.book || fsheet ? "" : "btn--accent"}`, style: "margin-top: 10px;", onclick: () => navigate(`#/mathplay/mix?u=${u.id}`) }, t("📝 小考（隨機 12 題）")),
    el("div", { class: "progress-note", style: "text-align: center;" }, t("每次都不一樣的數字，練熟方法")));
  if (u.note) top.append(el("div", { class: "b2-note" }, t(u.note)));
  app.appendChild(top);
  app.appendChild(el("section", { class: "section" },
    el("div", { class: "section__title" }, t("🎯 一種一種練")),
    el("div", { class: "mode-grid" }, u.topics.map(tp => {
      const r = prog[tp];
      return el("button", { class: "mode-btn", onclick: () => navigate(`#/mathplay/${tp}?u=${u.id}`) },
        el("span", { class: "mode-btn__emoji" }, MATH2_TOPICS[tp].emoji), t(MATH2_TOPICS[tp].name),
        el("span", { class: "mode-btn__sub" }, t(r ? `答對 ${r.correct} / ${r.seen}` : "還沒練")));
    }))));
  root.appendChild(app);
  return root;
}
// 📝 模擬小考：課本原題 10 題＋練習題 10 題，每題 5 分；不給提示、答錯直接下一題，交卷才看分數和錯在哪裡
function renderMath2Exam(u) {
  const root = el("div", {});
  const header = renderHeader("📝 模擬小考", { back: `#/math/${u.id}` });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: "app is-exam" });
  root.appendChild(app);
  const body = el("div", {});
  const gate = mockGate(body, u, u.book ? `#/mathplay/book?u=${u.id}` : `#/mathplay/mix?u=${u.id}`);
  app.append(gate.el, body);
  const book = u.book ? shuffle(u.book.map((b, k) => k)).slice(0, 10).sort((a, b) => a - b).map(k => () => ({ ...u.book[k], visual: u.book[k].visual ? u.book[k].visual() : null, sec: "一" })) : [];
  const gens = Array.from({ length: 20 - book.length }, (_, k) => () => ({ ...MATH2_TOPICS[u.topics[k % u.topics.length]].gen(), sec: book.length ? "二" : "一" }));
  const makers = [...book, ...gens];
  const results = [];
  let i = 0;
  const made = []; // 回上一題：同一題重新作答（題目、數字不變），答完回到原本寫到的那一題
  let far = 0;
  const ask = () => {
    if (i >= makers.length) return finish();
    const idx = i, q = made[idx] = made[idx] || makers[idx]();
    progressLabel.textContent = `第${i + 1}/${makers.length}題`;
    const box = el("div", {});
    const backBtn = idx > 0 ? el("button", { class: "btn btn--ghost btn--full ex-back", onclick: () => { i = idx - 1; ask(); window.scrollTo(0, 0); } }, t("◀ 回上一題重新作答")) : null;
    body.replaceChildren(el("div", { class: "bp-sec" }, t(q.sec === "一" && book.length ? `第一大題・${u.bookName || "課本"}原題` : `第${q.sec}大題・練習題`)), box,
      el("div", { class: "bp-next__hint" }, t("想好再作答，答完自動換下一題")), backBtn || "");
    mountMath2Q(q, box, missed => { results[idx] = { q, ok: !missed }; far = Math.max(far, idx + 1); i = far; setTimeout(() => { ask(); window.scrollTo(0, 0); }, 250); }, null, true);
  };
  const finish = () => {
    progressLabel.textContent = "交卷了";
    const secs = [...new Set(results.map(r => r.q.sec))];
    const rows = secs.map(no => { const rs = results.filter(r => r.q.sec === no); return { no, got: rs.filter(r => r.ok).length * 5, max: rs.length * 5 }; });
    const score = results.filter(r => r.ok).length * 5;
    const wrong = results.filter(r => !r.ok);
    if (!wrong.length) { dingCorrect(); confetti(); } else buzzWrong();
    body.replaceChildren(el("div", { class: "ws-result" },
      el("div", { class: "ws-result__big" }, `${score} 分`),
      mockResult(u, score, gate.secs(), rows, mockKey(u), wrong.map(({q}) => "第" + q.sec + "大題・" + q.text)),
      wrong.length ? el("div", { class: "bp-missed" }, el("div", { class: "zh-missed__title" }, t(`錯了${wrong.length}題，看看怎麼想：`)),
        wrong.map(({ q }) => el("div", { class: "bp-missed__row" }, q.page ? el("span", { class: "m-no" }, t(`${q.src || "課本"}第${q.page}頁`)) : null,
          el("div", { class: "bp-missed__q" }, t(q.text)),
          el("div", { class: "bp-missed__tip" }, t(`💡 ${q.hint || "把題目再念一次，想想是合起來還是拿走，再算一次"}`)),
          calcOf(q) ? el("button", { class: "btn btn--ghost", onclick: () => openBlocksTeach(calcOf(q)) }, t("🧱 用積木看怎麼算")) : null))) : el("div", { class: "ws-result__msg" }, t("全對！太厲害了 🌟")),
      wrong.length ? el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => { document.getElementById("app").replaceChildren(renderMath2Run(u, "🔁 錯題再練", `#/math/${u.id}`, `#/mathplay/exam?u=${u.id}`, wrong.map(({ q }) => () => q))); window.scrollTo(0, 0); } }, t(`🔁 錯的${wrong.length}題再練一次（有提示和積木）`)) : null,
      el("button", { class: `btn ${wrong.length ? "" : "btn--accent"} btn--full btn--xl`, onclick: () => navigate(`#/mathplay/exam?u=${u.id}&r=${Date.now()}`) }, t("🔁 再考一次（題目會換）")),
      el("button", { class: "btn btn--ghost btn--full", onclick: () => navigate(`#/math/${u.id}`) }, t("回數學"))));
    window.scrollTo(0, 0);
  };
  gate.el.querySelector(".btn--accent").addEventListener("click", () => ask());
  return root;
}

function renderMath2Play(topic, u) {
  if ((topic === "sheet" || topic === "exam") && typeof FILL_SHEETS !== "undefined" && FILL_SHEETS[u.id]) return renderFillSheet(u, topic === "exam"); // 二年級隨堂演練原題卷（版面照書）
  if (topic === "exam") return renderMath2Exam(u);
  if (topic === "book" && u.book) return renderMath2Run(u, `📗 ${u.bookName || "課本"}原題`, `#/math/${u.id}`, `#/mathplay/book?u=${u.id}`, u.book.map(b => () => ({ ...b, visual: b.visual ? b.visual() : null })));
  if (topic === "mix") return renderMath2Run(u, "📝 小考", `#/math/${u.id}`, `#/mathplay/mix?u=${u.id}`, Array.from({ length: 12 }, (_, k) => () => MATH2_TOPICS[u.topics[k % u.topics.length]].gen()));
  const tp = MATH2_TOPICS[topic];
  if (!tp) return renderEmpty(`#/math/${u.id}`, "找不到這種題型");
  return renderMath2Run(u, `${tp.emoji} ${tp.name}`, `#/math/${u.id}`, `#/mathplay/${topic}?u=${u.id}`, Array.from({ length: 8 }, () => () => tp.gen()));
}

// 課本原題接到單元上（data-math.js 比這個檔先載入）
(MATH_DATA.g2?.units || []).forEach(u => { if (u.bookId === "u4") u.book = BOOK_U4; if (u.bookId === "u5") u.book = BOOK_U5; if (u.bookId === "wb6") u.book = BOOK_WB6; });
