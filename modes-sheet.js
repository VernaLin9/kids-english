// 📄 小A本／評量卷原題：要「填數字」和「連連看」的卷子（老師會考一模一樣的題目）
// 版面、題目文字、圖裡的數量、配分都照家長拍的照片；作答方式也照卷子：
//   (　)、□ 點一下選數字；連連看先點上面再點下面畫線；寫完按「交卷」照配分算分
// 一上 第9回（4-3 0的認識、4-4 分與合，小A本 p.18-19，照片 Drive IMG_8819）
// 一上 第10回（5-1 堆疊與分類、5-2 認識形狀，小A本 p.20-21，照片 Drive IMG_5099）：圈圈看、填代號、三欄連連看

const FS_INK = "#3b3a4a", FS_RED = "#e0393e", FS_GREEN = "#1b9e6a";
const fsvg = (tag, attrs = {}, ...kids) => svg(tag, attrs, ...kids.map(k => typeof k === "string" ? document.createTextNode(k) : k));

// --- 卷子上的圖 ---
// 碗裡的湯圓（k 顆）
function fsBowl(k) {
  const pos = [[30, 40], [52, 37], [74, 41], [22, 55], [44, 57], [66, 58], [86, 60], [36, 71], [60, 72]].slice(0, k);
  return fsvg("svg", { viewBox: "0 0 110 100", class: "fs-pic fs-pic--bowl" },
    fsvg("line", { x1: 62, y1: 50, x2: 80, y2: 4, stroke: FS_INK, "stroke-width": 6, "stroke-linecap": "round" }),
    fsvg("path", { d: "M 6 48 Q 55 112 104 48 Z", fill: "#e6e6e6", stroke: FS_INK, "stroke-width": 3 }),
    fsvg("ellipse", { cx: 55, cy: 52, rx: 48, ry: 26, fill: "#cfcfcf", stroke: FS_INK, "stroke-width": 3 }),
    ...pos.map(([x, y]) => fsvg("circle", { cx: x, cy: y, r: 9, fill: "#fff", stroke: FS_INK, "stroke-width": 2 })));
}
// 一串番茄（k 顆）
function fsSkewer(k) {
  return fsvg("svg", { viewBox: "0 0 80 110", class: "fs-pic fs-pic--skewer" },
    fsvg("line", { x1: 12, y1: 6, x2: 66, y2: 104, stroke: "#999", "stroke-width": 4, "stroke-linecap": "round" }),
    ...Array.from({ length: k }, (_, i) => fsvg("circle", { cx: 18 + i * 11, cy: 18 + i * 20, r: 12, fill: "#e0393e", stroke: "#8c1d20", "stroke-width": 2 })));
}
// 香腸：on 根串在竹籤上、off 根沒串（散在旁邊）
function fsSausages(on, off) {
  const sausage = (x, y, rot) => fsvg("rect", { x: x - 17, y: y - 7, width: 34, height: 14, rx: 7, fill: "#c97b5a", stroke: "#7a3e26", "stroke-width": 2, transform: `rotate(${rot} ${x} ${y})` });
  const onPos = [[24, 20], [36, 36], [48, 52], [60, 68]].slice(0, on);
  const offPos = [[96, 18, 70], [110, 40, 80], [16, 78, 20], [24, 98, 15], [6, 40, 75]].slice(0, off);
  return fsvg("svg", { viewBox: "0 0 125 115", class: "fs-pic fs-pic--sausage" },
    fsvg("line", { x1: 12, y1: 4, x2: 92, y2: 108, stroke: "#999", "stroke-width": 4, "stroke-linecap": "round" }),
    ...onPos.map(([x, y]) => sausage(x, y, 52)), ...offPos.map(([x, y, r]) => sausage(x, y, r)));
}
// 小朋友投籃：籃子裡 inN 顆、地上 outN 顆
function fsBasket(kid, inN, outN) {
  return el("div", { class: "fs-basket" },
    el("span", { class: "fs-basket__kid" }, kid),
    el("div", { class: "fs-basket__box" }, el("div", { class: "fs-basket__in", "data-nobopo": "" }, "🏐".repeat(inN))),
    el("div", { class: "fs-basket__out", "data-nobopo": "" }, "🏐".repeat(outN)));
}

// --- 卷子資料 ---
const FILL_SHEETS = {
  u4: {
    title: "一上 第9回", sub: "4-3 0的認識　4-4 分與合", pages: "第18、19頁",
    sections: [
      { no: "1", instr: "填填看：每格3分，共18分", pts: 3, items: [
        { n: 1, pic: "🍍🍍🍍🍍🍍　🍍🍍🍍", lines: [["5顆和", { a: 3 }, "顆合起來是8顆，"], ["8顆可以分成5顆和", { a: 3 }, "顆。"]] },
        { n: 2, pic: "🍰🍰　🍥🍥🍥🍥", lines: [["2塊和", { a: 4 }, "塊合起來是6塊，"], ["6塊可以分成2塊和", { a: 4 }, "塊。"]] },
        { n: 3, pic: "⚾⚾　⚫⚫⚫⚫⚫⚫⚫⚫", lines: [[{ a: 2 }, "顆和8顆合起來是10顆，"], [{ a: 10 }, "顆可以分成2顆和8顆。"]] },
      ] },
      { no: "2", instr: "有3位小朋友，每位小朋友投5顆球，看圖填填看：每格4分，共24分", pts: 4, kind: "basket", items: [
        { n: 1, kid: "👧", in: 3, out: 2 }, { n: 2, kid: "👦", in: 1, out: 4 }, { n: 3, kid: "🧒", in: 5, out: 0 },
      ] },
      { no: "3", instr: "把合起來是10的數連起來：每題3分，共15分", pts: 3, kind: "match",
        top: [6, 8, 3, 0, 1], bottom: [["ㄅ", 2], ["ㄆ", 4], ["ㄇ", 9], ["ㄈ", 7], ["ㄉ", 10]] },
      { no: "4", instr: "數數看，填填看：每格3分，共18分", pts: 3, kind: "count", groups: [
        { label: "1. 碗裡有幾顆湯圓？", unit: "顆", items: [9, 5, 0].map(k => ({ pic: () => fsBowl(k), a: k })) },
        { label: "2. 一串有幾顆番茄？", unit: "顆", items: [3, 0, 2].map(k => ({ pic: () => fsSkewer(k), a: k })) },
      ] },
      { no: "5", instr: "把已經串好的香腸數量填入□裡：每題3分，共9分", pts: 3, kind: "count", groups: [
        { label: "", unit: "個", items: [[4, 1], [1, 4], [0, 5]].map(([on, off], i) => ({ n: i + 1, pic: () => fsSausages(on, off), a: on })) },
      ] },
      { no: "6", instr: "灰色色塊上的數字可以怎麼分與合？填填看：每格4分，共16分", pts: 4, kind: "bond",
        // top: 上面一列；bot: 下面一列；灰色那一格是「全部」
        items: [{ gray: "top", total: 9, parts: [2, { a: 7 }] }, { gray: "bot", total: 9, parts: [5, { a: 4 }] }, { gray: "top", total: 7, parts: [7, { a: 0 }] }, { gray: "bot", total: 7, parts: [4, { a: 3 }] }] },
    ],
  },
};

// 選數字的小鍵盤（0～10），點空格時跳出來；不擋題目，放在畫面最下面
let fsPadEl = null;
let fsPen = false; // 模擬小考：空格用手寫（penPopup，像拿筆寫考卷）
let fsBigPad = false; // 二年級隨堂演練：數字會到 59，用可以打兩位數的鍵盤
function fsOpenPad(onPick) {
  fsPadEl?.remove();
  const close = () => { fsPadEl?.remove(); fsPadEl = null; };
  if (fsBigPad) {
    let v = "";
    const disp = el("span", { class: "fs-pad__disp", "data-nobopo": "" }, "　");
    const show = () => { disp.textContent = v || "　"; };
    fsPadEl = el("div", { class: "fs-pad fs-pad--big" }, el("div", { class: "fs-pad__top" }, disp),
      el("div", { class: "fs-pad__keys" }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => el("button", { class: "fs-pad__key", onclick: () => { if (v.length < 2 && !(v === "0")) v += n; else if (v === "0") v = String(n); show(); } }, String(n))),
        el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: () => { v = v.slice(0, -1); show(); } }, "⌫"),
        el("button", { class: "fs-pad__key fs-pad__key--ok", onclick: () => { onPick(v === "" ? null : Number(v)); close(); } }, "✓"),
        el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: close }, "✕")));
    document.body.appendChild(fsPadEl);
    return;
  }
  fsPadEl = el("div", { class: "fs-pad" },
    el("div", { class: "fs-pad__keys" }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => el("button", { class: "fs-pad__key", onclick: () => { onPick(n); close(); } }, String(n))),
      el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: () => { onPick(null); close(); } }, "⌫"),
      el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: close }, "✕")));
  document.body.appendChild(fsPadEl);
}

// 第17回 塗顏色：蠟筆鍵（數字＋顏色）
function fsOpenColorPad(colors, onPick) {
  fsPadEl?.remove();
  const close = () => { fsPadEl?.remove(); fsPadEl = null; };
  fsPadEl = el("div", { class: "fs-pad" }, el("div", { class: "fs-pad__keys fs-pad__keys--color" },
    colors.map(c => el("button", { class: "fs-pad__key fs-pad__key--color", style: `background:${c.c}`, onclick: () => { onPick(c.v); close(); } }, el("span", { "data-nobopo": "" }, `${c.v} `), t(c.name))),
    el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: () => { onPick(null); close(); } }, "⌫"),
    el("button", { class: "fs-pad__key fs-pad__key--soft", onclick: close }, "✕")));
  document.body.appendChild(fsPadEl);
}

// exam＝模擬小考：先按「開始考試」才出題、圖的順序打亂（考觀念不是背位置）、交卷後記分數
function renderFillSheet(u, exam = false, review = null) {
  const openedAt = Date.now();
  const seed = review ? review.ref.seed : exam ? Math.floor(Math.random()*0xffffffff) : 0;
  const S = seed ? fsShuffled(FILL_SHEETS[u.id], paperShuffle(seed)) : FILL_SHEETS[u.id];
  fsBigPad = !!S.bigPad;
  const book = S.book || "小A本";
  const root = el("div", {});
  const header = renderHeader(exam ? "📝 模擬小考" : `📄 ${book}原題`, { back: `#/math/${u.id}` });
  root.appendChild(header);
  const progressLabel = $(".header__progress", header);
  const app = el("main", { class: `app ws fs${exam ? " is-exam" : ""}` });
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
  body.appendChild(el("div", { class: "ws-howto" }, t(`跟${book}${S.pages}一樣寫：${S.howto || "點(　)或□選數字，連連看先點上面再點下面"}。寫完按「交卷」`)));

  const blanks = []; // { get, ans, pts, show(ok) }
  let locked = false;
  const update = () => { blanks.forEach(b => { if (b.get() != null) b.node?.classList.remove("fs-need"); }); const done = blanks.filter(b => b.get() != null).length; if (done && !review && !locked && !EXAM.on) examStart(); /* 寫了第一格就算開始（滑出去會先問） */ progressLabel.textContent = `寫了 ${done}/${blanks.length} ${S.unitWord || "格"}`; };
  // 一個要填數字的空格；style: "paren" (　)、"box" □
  const blank = (ans, pts, style = "paren") => {
    let val = null;
    const b = el("button", { class: `fs-blank fs-blank--${style}`, "aria-label": "填數字" });
    const draw = () => b.replaceChildren(style === "paren" ? el("span", { class: "fs-blank__p" }, "(") : "", el("span", { class: "fs-blank__v", "data-nobopo": "" }, val == null ? "　" : String(val)), style === "paren" ? el("span", { class: "fs-blank__p" }, ")") : "");
    draw();
    b.addEventListener("click", () => { if (locked) return; app.querySelectorAll(".fs-blank--on").forEach(x => x.classList.remove("fs-blank--on")); b.classList.add("fs-blank--on"); const done = n => { val = n; draw(); b.classList.remove("fs-blank--on"); update(); }; if (fsPen) penPopup("num", PEN_DIGITS, done, ans); else fsOpenPad(done); });
    blanks.push({ node: b, get: () => val, ans, pts, show: ok => { b.classList.add(ok ? "fs-blank--ok" : "fs-blank--bad"); if (!ok) b.append(el("span", { class: "fs-blank__ans", "data-nobopo": "" }, String(ans))); } });
    return b;
  };
  // ( 多 ， 少 )：點一個把它圈起來
  const choice = (opts, ans, pts) => {
    let val = null;
    const btns = opts.map(o => { const b = el("button", { class: "fs-choice__opt" }, t(o)); b.addEventListener("click", () => { if (locked) return; val = o; btns.forEach(x => x.classList.toggle("fs-choice__opt--on", x === b)); update(); }); return b; });
    const node = el("span", { class: "fs-choice" }, el("span", { class: "fs-blank__p" }, "("), btns.flatMap((b, i) => i ? [el("span", { class: "fs-choice__sep" }, "，"), b] : [b]), el("span", { class: "fs-blank__p" }, ")"));
    blanks.push({ node, get: () => val, ans, pts, show: ok => { node.classList.add(ok ? "fs-choice--ok" : "fs-choice--bad"); if (!ok) btns[opts.indexOf(ans)].classList.add("fs-choice__opt--ans"); } });
    return node;
  };
  // □ 裡寫符號（+ − ×），點一下換一個
  const opBox = (ans, pts, ops = ["+", "−", "×"]) => {
    let k = -1;
    const b = el("button", { class: "fs-blank fs-blank--box fs-op", "aria-label": "寫符號" }, el("span", { class: "fs-blank__v", "data-nobopo": "" }, "　"));
    b.addEventListener("click", () => { if (locked) return; k = (k + 1) % ops.length; b.firstChild.textContent = ops[k]; update(); });
    blanks.push({ node: b, get: () => k < 0 ? null : ops[k], ans, pts, show: ok => { b.classList.add(ok ? "fs-blank--ok" : "fs-blank--bad"); if (!ok) b.append(el("span", { class: "fs-blank__ans", "data-nobopo": "" }, ans)); } });
    return b;
  };
  const sectionHead = sec => el("div", { class: "ws-sec__head" }, el("span", { class: "ws-sec__no" }, sec.no),
    el("div", { class: "ws-sec__instr" }, t(sec.instr)),
    el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(sec.instr.replace(/□/g, "方框")), "aria-label": "念題目" }, "🔊"));

  S.sections.forEach(sec => {
    if (review && sec.no !== review.ref.sec) return;
    const first = blanks.length;
    const secEl = el("section", { class: "ws-sec" }, sectionHead(sec));
    if (!sec.kind) {
      sec.items.forEach(it => secEl.appendChild(el("div", { class: "ws-q fs-fill" },
        el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `${it.n}.`)),
        el("div", { class: "fs-pics", "data-nobopo": "" }, it.pic),
        it.lines.map(line => el("div", { class: "fs-line" }, line.map(p => typeof p === "string" ? t(p) : blank(p.a, sec.pts, "paren")))))));
    } else if (sec.kind === "basket") {
      secEl.appendChild(el("div", { class: "fs-row3" }, sec.items.map(it => el("div", { class: "ws-q fs-bk" },
        el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `${it.n}.`)),
        fsBasket(it.kid, it.in, it.out),
        el("div", { class: "fs-bond" }, el("div", { class: "fs-bond__top fs-bond__gray", "data-nobopo": "" }, "5"),
          el("div", { class: "fs-bond__row" }, blank(it.in, sec.pts, "box"), blank(it.out, sec.pts, "box"))),
        el("div", { class: "fs-bond__labels" }, t("有投進"), t("沒投進"))))));
    } else if (sec.kind === "match") {
      secEl.appendChild(fsMatch(sec, (key, getter, ans, show) => blanks.push({ get: getter, ans, pts: sec.pts, show }), () => locked, update));
    } else if (sec.kind === "count") {
      sec.groups.forEach(g => secEl.appendChild(el("div", { class: "ws-q" }, g.label ? el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__prompt" }, t(g.label))) : null,
        el("div", { class: "fs-row3" }, g.items.map(it => el("div", { class: "fs-count" }, it.n ? el("span", { class: "ws-q__no" }, `${it.n}.`) : null, it.pic(),
          el("div", { class: "fs-count__ans" }, blank(it.a, sec.pts, "box"), t(g.unit))))))));
    } else if (sec.kind === "bond") {
      secEl.appendChild(el("div", { class: "fs-bonds" }, sec.items.map(it => {
        const parts = el("div", { class: "fs-bond__row" }, it.parts.map(p => typeof p === "object" ? blank(p.a, sec.pts, "box") : el("div", { class: "fs-bond__cell", "data-nobopo": "" }, String(p))));
        const total = el("div", { class: "fs-bond__top fs-bond__gray", "data-nobopo": "" }, String(it.total));
        return el("div", { class: "fs-bond fs-bond--box" }, it.gray === "top" ? [total, parts] : [parts, total]);
      })));
    } else if (sec.kind === "circle") {
      sec.qs.forEach(q => secEl.appendChild(fsCircleQ(q, sec.pts, x => blanks.push(x), () => locked, update)));
    } else if (sec.kind === "codes") {
      secEl.appendChild(fsCodesQ(sec, x => blanks.push(x), () => locked, update));
    } else if (sec.kind === "match3") {
      secEl.appendChild(fsMatch3(sec, x => blanks.push(x), () => locked, update));
    } else if (sec.kind === "eq") {
      sec.items.forEach(it => {
        // 減法（第16回）：op "-"，前後不能換；style "paren" 用 (　)
        const minus = (it.op || sec.op) === "-", st = sec.style || "box";
        const first = blanks.length, sum = minus ? it.parts[0] - it.parts[1] : it.parts[0] + it.parts[1];
        // given：卷子上已經印好兩個加數（第14回第1題 6＋0），只要寫等於和答句
        const fixed = v => el("span", { class: "fs-blank fs-blank--box fs-blank--given", "data-nobopo": "" }, String(v));
        const bA = it.given ? fixed(it.parts[0]) : blank(it.parts[0], sec.pts, st), bB = it.given ? fixed(it.parts[1]) : blank(it.parts[1], sec.pts, st);
        const bC = blank(sum, sec.pts, st), bD = blank(sum, sec.pts, st);
        // pickOp（第17回 寫出算式做做看）：卷子沒印＋−，要自己決定加法還是減法（「賣出」不一定是減法）
        const opEl = sec.pickOp ? opBox(minus ? "−" : "+", sec.pts, ["+", "−"]) : el("span", { class: "fs-eq__op" }, minus ? "−" : "+");
        if (!it.given && !minus) {
          const [xa, xb] = blanks.slice(first, first + 2);
          const key = arr => [...arr].sort((m, n) => m - n).join(",");
          xa.check = xb.check = () => key([xa.get(), xb.get()]) === key(it.parts); // 2+3、3+2 都對
        }
        const card = el("div", { class: "ws-q fs-eq" },
          el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `${it.n}.`), el("span", { class: "ws-q__prompt" }, t(it.prompt)),
            el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(it.prompt), "aria-label": "念題目" }, "🔊")),
          it.pair ? el("div", { class: "fs-pair" }, it.pair.map(([e, n, empty]) => el("div", { class: `fs-pair__box${n ? "" : " fs-pair__box--empty"}` },
            n ? el("span", { class: "fs-pair__pics", "data-nobopo": "" }, e.repeat(n)) : t(empty || "空的")))) : null,
          it.pic ? el("div", { class: "fs-pics", "data-nobopo": "" }, it.pic) : null, it.picNote ? el("div", { class: "fs-eq__note" }, t(it.picNote)) : null,
          it.strike ? fsStrikePics(...it.strike) : null,
          it.draw ? fsDrawRow(sec.cross) : null,
          el("div", { class: "fs-eq__line" }, it.formula ? el("span", { class: "fs-eq__label" }, t("算式：")) : null, bA, opEl, bB, el("span", { class: "fs-eq__op" }, "="), bC),
          el("div", { class: "fs-eq__ans" }, t(it.pre), bD, t(it.unit)));
        if (sec.group) {
          const subs = blanks.splice(first, (it.given ? 2 : 4) + (sec.pickOp ? 1 : 0)), okOf = x => x.check ? x.check() : x.get() === x.ans;
          blanks.push({ node: card, get: () => subs.every(x => x.get() != null) ? "x" : null, pts: sec.pts, check: () => subs.every(okOf), show: () => subs.forEach(x => x.show(okOf(x))) });
        }
        secEl.appendChild(card);
      });
    } else if (sec.kind === "g2") {
      // 二年級隨堂演練：題目文字照原書（( ) 直接寫在句子裡）＋時鐘圖／鐘面數字框／三個鐘選一個
      sec.items.forEach(it => {
        const q = el("div", { class: "ws-q fs-g2" },
          el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `(${it.n})`), it.text ? el("span", { class: "ws-q__prompt" }, t(it.text)) : null,
            it.text ? el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(it.text), "aria-label": "念題目" }, "🔊") : null));
        const body2 = el("div", { class: `fs-g2__body${it.pic && it.lines ? " fs-g2__body--side" : ""}` });
        if (it.pic) body2.appendChild(el("div", { class: "fs-g2__pic" }, typeof it.pic === "function" ? it.pic() : el("span", { "data-nobopo": "" }, it.pic)));
        if (it.dial) {
          // 鐘面：數字旁邊的框框填分鐘（照原書位置）
          const wrapD = el("div", { class: "fs-dial" }, clockSvg(12, 0, { size: 220, hands: false }));
          it.dial.forEach(d => { const ang = d.num * 30 * Math.PI / 180, x = 50 + Math.sin(ang) * 47, y = 50 - Math.cos(ang) * 47;
            const node = d.given != null ? el("span", { class: "fs-blank fs-blank--box fs-blank--given", "data-nobopo": "" }, String(d.given)) : blank(d.a, sec.pts, "box");
            node.classList.add("fs-dial__box"); node.style.left = `${x}%`; node.style.top = `${y}%`; wrapD.appendChild(node); });
          body2.appendChild(wrapD);
        }
        if (it.pick) {
          // 三個時鐘選一個（在□或( )裡打✓）
          let val = null;
          const marks = it.pick.clocks.map((_, i) => "①②③"[i]);
          const boxes = it.pick.clocks.map((c, i) => { const b = el("button", { class: `fs-pick__box fs-pick__box--${it.pick.mark || "sq"}` }, "");
            b.addEventListener("click", () => { if (locked) return; val = i; boxes.forEach((x, k) => { x.textContent = k === i ? "✓" : ""; x.classList.toggle("fs-pick__box--on", k === i); }); update(); }); return b; });
          const row = el("div", { class: "fs-pick" }, it.pick.clocks.map((c, i) => el("div", { class: "fs-pick__item" },
            it.pick.mark === "paren" ? null : el("div", { class: "fs-pick__top" }, el("span", { class: "fs-pick__no" }, marks[i]), boxes[i]),
            clockSvg(c[0], c[1], { size: 130 }),
            it.pick.mark === "paren" ? el("div", { class: "fs-pick__paren" }, "(", boxes[i], ")") : null)));
          blanks.push({ node: row, get: () => val, ans: it.pick.a, pts: sec.pts, show: ok => { boxes[it.pick.a].classList.add("fs-pick__box--ans"); if (!ok && val != null) boxes[val].classList.add("fs-pick__box--bad"); row.classList.add(ok ? "fs-choice--ok" : "fs-choice--bad"); } });
          body2.appendChild(row);
        }
        if (it.lines) body2.appendChild(el("div", { class: "fs-g2__lines" }, it.lines.map(line => el("div", { class: "fs-line" },
          line.map(p => typeof p === "string" ? t(p) : p.o ? opBox(p.o, sec.pts) : p.c ? choice(p.c, p.a, sec.pts) : blank(p.a ?? p.b, sec.pts, p.b != null ? "box" : "paren"))))));
        q.appendChild(body2);
        secEl.appendChild(q);
      });
    } else if (sec.kind === "calc") {
      // 算式□：7+2=□（第14回 加加看）
      secEl.appendChild(el("div", { class: "fs-calc" }, sec.items.map(it => el("div", { class: "fs-calc__q" },
        el("span", { class: "ws-q__no" }, `${it.n}.`), el("span", { class: "fs-calc__e", "data-nobopo": "" }, `${it.e}=`), blank(it.a, sec.pts, "box")))));
    } else if (sec.kind === "color") {
      // 第17回：算出答案再塗顏色（蠟筆 3黃 5紅 6綠 8藍；點圓圈→選蠟筆）
      const colorOf = v => sec.colors.find(c => c.v === v);
      secEl.appendChild(el("div", { class: "fs-crayons" }, sec.colors.map(c => el("div", { class: "fs-crayon" },
        el("span", { class: "fs-crayon__stick", style: `background:${c.c}`, "data-nobopo": "" }, String(c.v)), el("span", { class: "fs-crayon__lab" }, t(c.name))))));
      const bug = el("div", { class: "fs-bug" }, el("div", { class: "fs-bug__head", "data-nobopo": "" }, "😊"));
      sec.items.forEach(it => {
        let val = null;
        const b = el("button", { class: "fs-bug__seg", "aria-label": "塗顏色" }, el("span", { "data-nobopo": "" }, it.e));
        b.addEventListener("click", () => { if (locked) return; app.querySelectorAll(".fs-bug__seg--on").forEach(x => x.classList.remove("fs-bug__seg--on")); b.classList.add("fs-bug__seg--on");
          fsOpenColorPad(sec.colors, v => { val = v; b.style.background = v == null ? "" : colorOf(v).c; b.classList.remove("fs-bug__seg--on"); update(); }); });
        blanks.push({ node: b, get: () => val, ans: it.a, pts: sec.pts, show: ok => { b.classList.add(ok ? "fs-bug__seg--ok" : "fs-bug__seg--bad"); if (!ok) b.append(el("span", { class: "fs-bug__ans" }, t(`要塗${colorOf(it.a).name}`))); } });
        bug.appendChild(b);
      });
      secEl.appendChild(bug);
    } else if (sec.kind === "sheep") {
      // 第17回：把答案是 target 的算式圈起來；每隻羊各自算分（該圈的圈了、不該圈的沒圈都對）。點過任何一隻才算寫了這一大題
      const st = { touched: false }, field = el("div", { class: "fs-grass" });
      sec.items.forEach(it => {
        let on = false; const want = it.a === sec.target;
        const b = el("button", { class: "fs-sheep", "aria-label": "圈起來" }, el("span", { class: "fs-sheep__e", "data-nobopo": "" }, "🐑"), el("span", { class: "fs-sheep__x", "data-nobopo": "" }, it.e));
        b.addEventListener("click", () => { if (locked) return; on = !on; st.touched = true; b.classList.toggle("fs-sheep--on", on); update(); });
        blanks.push({ node: b, get: () => st.touched ? on : null, ans: want, pts: sec.pts, show: ok => { b.classList.add(ok ? "fs-sheep--ok" : "fs-sheep--bad"); if (!ok) b.append(el("span", { class: "fs-sheep__tip" }, t(want ? "要圈" : "不用圈"))); } });
        field.appendChild(b);
      });
      secEl.appendChild(field);
    } else if (sec.kind === "check") {
      secEl.appendChild(fsCheckQ(sec, x => blanks.push(x), () => locked, update));
    } else if (sec.kind === "spot") {
      secEl.appendChild(fsSpotQ(sec, x => blanks.push(x), () => locked, update));
    } else if (sec.kind === "fill") {
      // 一張圖＋好幾題：{ a: 數字 } 點(　)選數字、{ c: ["多","少"], a } 把對的圈起來
      const qs = sec.items.map(it => el("div", { class: "fs-fill__q" }, el("span", { class: "ws-q__no" }, `${it.n}.`),
        el("div", {}, it.lines.map(line => el("div", { class: "fs-line" }, line.map(p => typeof p === "string" ? t(p) : p.c ? choice(p.c, p.a, sec.pts) : blank(p.a, sec.pts, "paren")))))));
      secEl.appendChild(el("div", { class: `ws-q fs-fillpic${sec.side ? " fs-fillpic--side" : ""}` }, el("div", { class: "fs-fillpic__pic" }, sec.pic()), el("div", { class: "fs-fillpic__qs" }, qs)));
    }
    blanks.slice(first).forEach(b => { b.sec = sec.no; b.secEl = secEl; });
    body.appendChild(secEl);
  });

  if (review) return paperRefControls(body, blanks, review);
  const result = el("div", { class: "ws-result" });
  const total = blanks.length;
  const submit = el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => {
    const left = blanks.filter(b => b.get() == null).length;
    // 每一題都要寫（家長：不能亂寫一寫就交卷）→ 沒寫的標黃色、捲過去
    if (left > 0) {
      const empty = blanks.filter(b => b.get() == null);
      app.querySelectorAll(".fs-need").forEach(x => x.classList.remove("fs-need"));
      empty.forEach(b => b.node?.classList.add("fs-need"));
      submit.replaceChildren(t(`還有${left}${S.unitWord || "格"}沒寫，每一題都要寫完才能交卷`));
      buzzWrong(); empty.find(b => b.node)?.node.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    locked = true; submit.hidden = true; submit.style.display = "none"; fsPadEl?.remove(); examEnd();
    let score = 0, got = 0;
    blanks.forEach(b => { const ok = b.ok = b.check ? b.check() : b.get() === b.ans; b.show(ok); if (ok) { score += b.pts; got++; } recordMath("sheet", ok); });
    if (S.percent) { score = Math.round(got * 100 / total); blanks.forEach(b => { b.pts = 100 / total; }); } // 原書沒寫配分：照答對格數換成 100 分
    savePaperErrors(u, S, blanks, seed);
    scoreBox.textContent = String(score); scoreBox.classList.add("pop");
    if (got === total) { dingCorrect(); confetti(); } else buzzWrong();
    const rows = S.sections.map(sec => { const bs = blanks.filter(b => b.sec === sec.no); return S.percent ? { no: sec.no, got: bs.filter(b => b.ok).length, max: bs.length } : { no: sec.no, got: bs.reduce((n, b) => n + (b.ok ? b.pts : 0), 0), max: bs.reduce((n, b) => n + b.pts, 0) }; });
    result.replaceChildren(...[ // replaceChildren 會把 null 變成「null」字，要先拿掉
      el("div", { class: "ws-result__big" }, `${score} 分`),
      el("div", { class: "ws-result__msg" }, got === total ? t("全對！太厲害了 🌟") : t(`答對 ${got} ${S.unitWord || "格"}，錯的地方看綠色的正確答案 💪`)),
      sheetWrongNav(S.sections.map(sec => { const bad = blanks.filter(b => b.sec === sec.no && !b.ok); return bad.length ? { label: `第${sec.no}大題：錯${bad.length}${S.unitWord || "格"}`, node: bad.find(b => b.node)?.node || bad[0].secEl } : null; }).filter(Boolean), u),
      mockResult(u, score, exam ? gate.secs() : Math.round((Date.now() - openedAt)/1000), rows, exam ? mockKey(u) : "worksheet:" + u.id, S.sections.flatMap(sec => blanks.filter(b => b.sec === sec.no).flatMap((b,i) => b.ok ? [] : ["第" + sec.no + "大題第" + (i+1) + "格"]))),
      el("button", { class: "btn btn--accent btn--full btn--xl", onclick: () => navigate(`#/mathplay/${exam ? "exam" : "sheet"}?u=${u.id}&r=${Date.now()}`) }, t(exam ? "🔁 再考一次（圖的順序會換）" : "🔁 再寫一次")),
      el("button", { class: "btn btn--ghost btn--full", onclick: () => navigate(`#/math/${u.id}`) }, t("回數學"))].filter(Boolean));
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  } }, t("✅ 交卷"));
  body.appendChild(el("div", { class: "ws-submit" }, submit, result));
  update();
  return root;
}

// 模擬小考的卷子：題目一樣，圈圈看、填代號、三欄連連看的圖換位置（代號照新位置重排 ㄅ～ㄌ）
function fsShuffled(S, mix = shuffle) {
  return { ...S, sections: S.sections.map(sec => {
    if (sec.kind === "circle") return { ...sec, qs: sec.qs.map(q => ({ ...q, items: mix([...q.items]) })) };
    if (sec.kind === "codes") return { ...sec, pics: mix([...sec.pics]) };
    if (sec.kind === "color" || sec.kind === "sheep") return { ...sec, items: mix([...sec.items]) };
    if (sec.kind === "check") return { ...sec, figs: mix([...sec.figs]).map((f, i) => ({ ...f, n: i + 1 })) };
    if (sec.kind === "match3") {
      const order = mix(sec.labels.map((_, i) => i)); // 中間第 i 格放原本第 order[i] 個形狀（第14回有 5 格）
      const side = list => mix([...list]).map(([k, a]) => [k, order.indexOf(a)]);
      return { ...sec, labels: order.map(i => sec.labels[i]), left: side(sec.left), right: side(sec.right) };
    }
    return sec;
  }) };
}

// 連連看：上面一排（青蛙）點一下、下面一排點一下，就畫一條線
function fsMatch(sec, addBlank, isLocked, update) {
  const wrap = el("div", { class: "ws-q fs-match" });
  const topRow = el("div", { class: "fs-match__row" }), botRow = el("div", { class: "fs-match__row" });
  const lines = fsvg("svg", { class: "fs-match__lines" });
  const pairs = {}; // top index -> bottom index
  let pick = null;
  const draw = () => {
    const wr = wrap.getBoundingClientRect();
    lines.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`); lines.setAttribute("width", wr.width); lines.setAttribute("height", wr.height);
    lines.replaceChildren(...Object.entries(pairs).map(([ti, bi]) => {
      const a = topDots[ti].getBoundingClientRect(), b = botDots[bi].getBoundingClientRect();
      const st = pairStatus[ti];
      return fsvg("line", { x1: a.left + a.width / 2 - wr.left, y1: a.top + a.height / 2 - wr.top, x2: b.left + b.width / 2 - wr.left, y2: b.top + b.height / 2 - wr.top, stroke: st === "ok" ? FS_GREEN : st === "bad" ? FS_RED : "#3b6bff", "stroke-width": 5, "stroke-linecap": "round" });
    }));
  };
  const pairStatus = {};
  const topDots = sec.top.map((n, i) => {
    const dot = el("span", { class: "fs-match__dot" });
    const b = el("button", { class: "fs-match__item fs-match__item--top" }, el("span", { class: "fs-match__no" }, `${i + 1}.`), el("span", { class: "fs-frog" }, el("span", { class: "fs-frog__face" }, "🐸"), el("span", { class: "fs-frog__n", "data-nobopo": "" }, String(n))), dot);
    b.addEventListener("click", () => { if (isLocked()) return; pick = i; topRow.querySelectorAll(".fs-match__item").forEach((x, j) => x.classList.toggle("fs-match__item--on", j === i)); });
    topRow.appendChild(b);
    const ans = sec.bottom.findIndex(([, v]) => v + n === 10);
    addBlank(i, () => pairs[i] ?? null, ans, ok => { pairStatus[i] = ok ? "ok" : "bad"; if (!ok) pairs[i] = ans; draw(); });
    return dot;
  });
  const botDots = sec.bottom.map(([label, v], j) => {
    const dot = el("span", { class: "fs-match__dot" });
    const b = el("button", { class: "fs-match__item fs-match__item--bot" }, dot, el("span", { class: "fs-match__label" }, label), el("span", { class: "fs-match__circle", "data-nobopo": "" }, String(v)));
    b.addEventListener("click", () => { if (isLocked() || pick == null) return; Object.keys(pairs).forEach(k => { if (pairs[k] === j) delete pairs[k]; }); pairs[pick] = j; pick = null; topRow.querySelectorAll(".fs-match__item").forEach(x => x.classList.remove("fs-match__item--on")); draw(); update(); });
    botRow.appendChild(b);
    return dot;
  });
  wrap.append(el("div", { class: "fs-match__hint" }, t("先點上面的青蛙，再點下面的圓圈，就會連一條線")), topRow, el("div", { class: "fs-match__gap" }), botRow, lines);
  new ResizeObserver(draw).observe(wrap);
  return wrap;
}

// === 第9回的練習題型（不是原題，用來練觀念；遊戲也會用）===
const FS_NUM_CARD = (x, y, n) => { const g = fsvg("g", {}, fsvg("rect", { x, y, width: 90, height: 70, rx: 14, fill: "#fff", stroke: FS_INK, "stroke-width": 3 }), fsvg("text", { x: x + 45, y: y + 50, "text-anchor": "middle", "font-size": 40, "font-weight": 900, fill: FS_INK }, String(n))); g.bbox = { x, y, w: 90, h: 70 }; return g; };
function fsChoices(ans, max) {
  const set = new Set([ans]);
  for (const d of shuffle([1, -1, 2, -2, 3])) { if (set.size >= 3) break; const v = ans + d; if (v >= 0 && v <= max) set.add(v); }
  while (set.size < 3) set.add(rnd(0, max));
  return shuffle([...set]);
}
// 分與合：數字分合圖，下面一格是空的
function genSplit() {
  const T = rnd(3, 10), a = rnd(0, T), ans = T - a;
  const bond = fsvg("g", {},
    fsvg("rect", { x: 130, y: 10, width: 140, height: 56, rx: 8, fill: "#bdbdbd", stroke: FS_INK, "stroke-width": 3 }),
    fsvg("text", { x: 200, y: 50, "text-anchor": "middle", "font-size": 34, "font-weight": 900, fill: FS_INK }, String(T)),
    fsvg("rect", { x: 130, y: 66, width: 70, height: 56, fill: "#fff", stroke: FS_INK, "stroke-width": 3 }),
    fsvg("text", { x: 165, y: 106, "text-anchor": "middle", "font-size": 32, "font-weight": 900, fill: FS_INK }, String(a)),
    fsvg("rect", { x: 200, y: 66, width: 70, height: 56, fill: "#fff8d6", stroke: FS_INK, "stroke-width": 3 }),
    fsvg("text", { x: 235, y: 106, "text-anchor": "middle", "font-size": 32, "font-weight": 900, fill: FS_RED }, "?"));
  const opts = fsChoices(ans, 10);
  const items = opts.map((n, i) => ({ node: FS_NUM_CARD(30 + i * 125, 150, n), correct: n === ans }));
  return { topic: "split", prompt: `${T}可以分成${a}和多少？`, h: 240, items: [...items], extra: bond };
}
// 合起來是10
function genMake10() {
  const a = rnd(0, 10), ans = 10 - a;
  const opts = fsChoices(ans, 10);
  return { topic: "make10", prompt: `${a}和多少合起來是10？`, h: 110, items: opts.map((n, i) => ({ node: FS_NUM_CARD(30 + i * 125, 20, n), correct: n === ans })) };
}
// 0的認識：哪一個是0個？
function genZero() {
  const kinds = [["bowl", "哪一碗沒有湯圓？", fsBowl], ["skewer", "哪一串沒有番茄？", fsSkewer]];
  const [, prompt, draw] = kinds[rnd(0, 1)];
  const counts = shuffle([0, rnd(1, 4), rnd(5, 9)]);
  const items = counts.map((k, i) => {
    const pic = draw(k);
    const g = fsvg("g", { transform: `translate(${12 + i * 130},10)` });
    [...pic.childNodes].forEach(c => g.appendChild(c));
    const s = 110 / (pic.viewBox.baseVal.width || 110);
    g.setAttribute("transform", `translate(${12 + i * 130},10) scale(${s})`);
    g.bbox = { x: 12 + i * 130, y: 8, w: 115, h: 115 };
    return { node: g, correct: k === 0 };
  });
  return { topic: "zero", prompt, h: 135, items };
}
MATH_TOPICS.split = { name: "分與合", emoji: "🔀", gen: genSplit };
MATH_TOPICS.make10 = { name: "合起來是10", emoji: "🔟", gen: genMake10 };
MATH_TOPICS.zero = { name: "0的認識", emoji: "0️⃣", gen: genZero };

// === 一上 第10回（小A本 p.20-21）===
// 卷子上的東西：照照片畫成簡單的線條圖（viewBox 0 0 100 100；不放國字，避免自動注音塞進 SVG）
const FS_LINE = { stroke: FS_INK, "stroke-width": 3, "stroke-linejoin": "round" };
const fsPic = (...kids) => fsvg("svg", { viewBox: "0 0 100 100", class: "fs-pic fs-obj" }, ...kids);
const fsPoly = (pts, fill, extra = {}) => fsvg("polygon", { points: pts, fill, ...FS_LINE, ...extra });
const fsBox3 = (x, y, w, h, d, fills) => [ // 長方體：正面、上面、側面（d＝往右上的深度）
  fsPoly(`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`, fills[1]),
  fsPoly(`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`, fills[2]),
  fsvg("rect", { x, y, width: w, height: h, fill: fills[0], ...FS_LINE })];
const fsCyl = (cx, top, rx, h, fill, topFill) => [ // 圓柱：身體＋上面的橢圓
  fsvg("path", { d: `M ${cx - rx} ${top} L ${cx - rx} ${top + h} A ${rx} ${rx * 0.32} 0 0 0 ${cx + rx} ${top + h} L ${cx + rx} ${top}`, fill, ...FS_LINE }),
  fsvg("ellipse", { cx, cy: top, rx, ry: rx * 0.32, fill: topFill, ...FS_LINE })];
const fsDots = (pts, r = 5, fill = FS_INK) => pts.map(([cx, cy]) => fsvg("circle", { cx, cy, r, fill }));
const FS10 = {
  baseball: () => fsPic(fsvg("circle", { cx: 50, cy: 52, r: 36, fill: "#fff", ...FS_LINE }),
    fsvg("path", { d: "M 26 26 Q 42 52 26 78 M 74 26 Q 58 52 74 78", fill: "none", stroke: FS_RED, "stroke-width": 3, "stroke-dasharray": "4 3" })),
  triChoco: () => fsPic(fsPoly("38,40 78,20 98,70 68,90", "#d9bf94"), fsPoly("8,90 38,40 68,90", "#ecd6b2"), fsPoly("28,82 38,64 48,82", "#8a6a3a")),
  can: () => fsPic(...fsCyl(50, 20, 21, 64, "#d8434b", "#ddd"), fsvg("path", { d: "M 34 40 Q 52 52 40 66 Q 56 74 62 86", fill: "none", stroke: "#fff", "stroke-width": 4 })),
  cookieBox: () => fsPic(...fsBox3(4, 46, 74, 38, 20, ["#f6c7d3", "#fbe0e7", "#eeb0c1"]), ...fsDots([[60, 66], [70, 66]], 6, "#a0522d")),
  volleyball: () => fsPic(fsvg("circle", { cx: 50, cy: 52, r: 38, fill: "#fff", ...FS_LINE }),
    fsvg("path", { d: "M 18 34 Q 50 46 62 88 M 30 22 Q 66 34 84 72 M 14 60 Q 40 64 44 90", fill: "none", stroke: "#e0a020", "stroke-width": 7 })),
  pencilBox: () => fsPic(...fsBox3(4, 56, 76, 22, 20, ["#c9d3e0", "#e3e9f1", "#aebccd"]), fsvg("line", { x1: 40, y1: 48, x2: 76, y2: 46, stroke: FS_INK, "stroke-width": 2 })),
  teaCarton: () => fsPic(...fsBox3(26, 36, 38, 54, 16, ["#f3e3c3", "#fbf0dc", "#e4cfa6"]), fsvg("rect", { x: 34, y: 20, width: 34, height: 6, fill: "#fbf0dc", ...FS_LINE }), ...fsDots([[38, 62], [48, 70]], 5, "#c98b6b")),
  chipsTube: () => fsPic(...fsCyl(50, 14, 19, 74, "#cfe6b5", "#9ac27a"), fsvg("path", { d: "M 40 50 Q 50 36 60 50 Q 50 64 40 50 Z", fill: "#7fae5a", stroke: FS_INK, "stroke-width": 2 })),
  giftCube: () => fsPic(...fsBox3(14, 40, 50, 50, 22, ["#e9e9e9", "#f6f6f6", "#d4d4d4"]), ...[22, 30, 38, 46, 54].map(x => fsvg("line", { x1: x, y1: 40, x2: x, y2: 90, stroke: "#888", "stroke-width": 2 })),
    fsvg("ellipse", { cx: 50, cy: 33, rx: 11, ry: 5, fill: "#fff", stroke: FS_INK, "stroke-width": 2 })),
  hexTube: () => fsPic(fsPoly("26,20 38,28 38,94 26,86", "#d6d6d6"), fsPoly("38,28 62,28 62,94 38,94", "#ececec"), fsPoly("62,28 74,20 74,86 62,94", "#d6d6d6"),
    fsPoly("26,20 38,12 62,12 74,20 62,28 38,28", "#f7f7f7"), fsvg("circle", { cx: 50, cy: 58, r: 8, fill: "#fff", stroke: FS_INK, "stroke-width": 2 })),
  dice3D: () => fsPic(...fsBox3(30, 48, 32, 32, 16, ["#fff", "#fff", "#eee"]), ...fsDots([[37, 55], [46, 64], [55, 73]], 3), ...fsDots([[54, 42]], 3), ...fsDots([[67, 50], [73, 66]], 3)),
  beachBall: () => fsPic(fsvg("circle", { cx: 50, cy: 52, r: 44, fill: "#fff", ...FS_LINE }),
    fsvg("path", { d: "M 26 16 Q 70 30 72 92 M 50 8 Q 96 30 92 66 M 10 44 Q 30 80 50 96", fill: "none", stroke: "#9aa", "stroke-width": 9 }),
    fsvg("ellipse", { cx: 24, cy: 50, rx: 8, ry: 13, fill: "#fff", stroke: FS_INK, "stroke-width": 2 })),
  cd: () => fsPic(fsvg("circle", { cx: 50, cy: 50, r: 42, fill: "#e4e4ea", ...FS_LINE }), fsvg("circle", { cx: 50, cy: 50, r: 15, fill: "#fff", stroke: FS_INK, "stroke-width": 2 }), fsvg("circle", { cx: 50, cy: 50, r: 6, fill: "#bbb", stroke: FS_INK, "stroke-width": 2 })),
  envelope: () => fsPic(fsvg("rect", { x: 4, y: 22, width: 92, height: 58, fill: "#fff", ...FS_LINE }), fsvg("path", { d: "M 4 22 Q 50 72 96 22 M 4 80 L 38 52 M 96 80 L 62 52", fill: "none", stroke: FS_INK, "stroke-width": 2.5 })),
  triRuler: () => fsPic(fsvg("path", { d: "M 4 86 L 50 22 L 96 86 Z M 30 76 L 70 76 L 50 46 Z", fill: "#e2e2e2", "fill-rule": "evenodd", ...FS_LINE }),
    ...Array.from({ length: 15 }, (_, i) => fsvg("line", { x1: 12 + i * 5.4, y1: 86, x2: 12 + i * 5.4, y2: i % 5 ? 82 : 79, stroke: FS_INK, "stroke-width": 1.5 }))),
  postcard: () => fsPic(fsvg("rect", { x: 26, y: 4, width: 48, height: 92, fill: "#fff", ...FS_LINE }), fsvg("rect", { x: 30, y: 8, width: 10, height: 12, fill: "#bbb", stroke: FS_INK, "stroke-width": 1.5 }),
    ...[52, 58, 64].map(x => fsvg("rect", { x, y: 9, width: 5, height: 5, fill: "#fff", stroke: FS_INK, "stroke-width": 1.2 })), fsvg("rect", { x: 44, y: 26, width: 16, height: 60, fill: "#fff", stroke: FS_INK, "stroke-width": 2 })),
  flowerTile: () => fsPic(fsvg("rect", { x: 8, y: 8, width: 84, height: 84, fill: "#f2f2f2", ...FS_LINE }),
    ...[[28, 26], [62, 24], [44, 46], [24, 58], [74, 56], [32, 80], [56, 78], [78, 82]].map(([x, y]) => fsvg("g", {}, ...[0, 72, 144, 216, 288].map(a => fsvg("circle", { cx: x + 5 * Math.cos(a * Math.PI / 180), cy: y + 5 * Math.sin(a * Math.PI / 180), r: 3.5, fill: "#fff", stroke: FS_INK, "stroke-width": 1.2 }))))),
  clock: () => fsPic(fsvg("circle", { cx: 50, cy: 50, r: 44, fill: "#fff", ...FS_LINE }),
    ...Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return fsvg("line", { x1: 50 + 38 * Math.sin(a), y1: 50 - 38 * Math.cos(a), x2: 50 + 42 * Math.sin(a), y2: 50 - 42 * Math.cos(a), stroke: FS_INK, "stroke-width": 2 }); }),
    ...[[12, 50, 23], [3, 80, 54], [6, 50, 85], [9, 20, 54]].map(([n, x, y]) => fsvg("text", { x, y, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: FS_INK }, String(n))),
    fsvg("line", { x1: 50, y1: 50, x2: 50, y2: 82, stroke: FS_INK, "stroke-width": 3.5, "stroke-linecap": "round" }), fsvg("line", { x1: 50, y1: 50, x2: 68, y2: 60, stroke: FS_INK, "stroke-width": 4.5, "stroke-linecap": "round" })),
  nameCard: () => fsPic(fsvg("rect", { x: 4, y: 28, width: 92, height: 48, fill: "#fff", ...FS_LINE }), fsvg("rect", { x: 10, y: 34, width: 36, height: 5, fill: "#999" }), fsvg("rect", { x: 26, y: 50, width: 34, height: 6, fill: "#666" }),
    fsvg("line", { x1: 48, y1: 66, x2: 88, y2: 66, stroke: "#666", "stroke-width": 2 }), fsvg("circle", { cx: 80, cy: 42, r: 8, fill: "#e8c39e", stroke: FS_INK, "stroke-width": 1.5 })),
  diceFace: () => fsPic(fsvg("rect", { x: 14, y: 14, width: 72, height: 72, rx: 3, fill: "#fff", ...FS_LINE }), ...fsDots([[32, 32], [68, 32], [50, 50], [32, 68], [68, 68]], 6)),
  cdBunny: () => fsPic(fsvg("circle", { cx: 50, cy: 50, r: 42, fill: "#eee", ...FS_LINE }), fsvg("path", { d: "M 9 60 A 42 42 0 0 0 91 60 Z", fill: "#c7c7c7" }),
    fsvg("circle", { cx: 50, cy: 50, r: 9, fill: "#fff", stroke: FS_INK, "stroke-width": 2 }), fsvg("circle", { cx: 50, cy: 24, r: 7, fill: "#fff", stroke: FS_INK, "stroke-width": 1.5 }),
    fsvg("path", { d: "M 46 18 L 44 6 M 54 18 L 56 6", stroke: FS_INK, "stroke-width": 2 })),
  triDots: () => fsPic(fsPoly("6,92 50,8 94,92", "#d9d9d9"), ...[[50, 30], [42, 46], [58, 46], [34, 62], [50, 62], [66, 62], [26, 78], [42, 78], [58, 78], [74, 78]].map(([x, y]) => fsvg("circle", { cx: x, cy: y, r: 2.2, fill: FS_INK }))),
  squarePic: () => fsPic(fsvg("rect", { x: 8, y: 8, width: 84, height: 84, fill: "#fff", ...FS_LINE }), fsvg("path", { d: "M 8 78 Q 50 58 92 72 L 92 92 L 8 92 Z", fill: "#cfcfcf" }),
    fsvg("ellipse", { cx: 28, cy: 22, rx: 11, ry: 5, fill: "#bbb" }), fsvg("ellipse", { cx: 66, cy: 22, rx: 13, ry: 5, fill: "#bbb" }), fsvg("circle", { cx: 80, cy: 82, r: 5, fill: "#fff", stroke: FS_INK, "stroke-width": 1.5 })),
  warning: () => fsPic(fsPoly("6,90 50,10 94,90", "#fff", { "stroke-width": 7 }), fsvg("rect", { x: 46, y: 38, width: 8, height: 30, rx: 3, fill: FS_INK }), fsvg("circle", { cx: 50, cy: 77, r: 5, fill: FS_INK })),
  puppetBook: () => fsPic(fsvg("rect", { x: 24, y: 4, width: 52, height: 92, fill: "#fff", ...FS_LINE }), fsvg("rect", { x: 30, y: 10, width: 40, height: 8, fill: "#ddd" }),
    fsvg("path", { d: "M 34 50 Q 50 30 66 50 Z", fill: "#888", stroke: FS_INK, "stroke-width": 2 }), fsvg("circle", { cx: 50, cy: 64, r: 13, fill: "#f3d2b5", stroke: FS_INK, "stroke-width": 2 }),
    fsvg("line", { x1: 50, y1: 64, x2: 72, y2: 64, stroke: FS_INK, "stroke-width": 3, "stroke-linecap": "round" })),
  coin10: () => fsPic(fsvg("circle", { cx: 50, cy: 50, r: 42, fill: "#d9d9d9", ...FS_LINE }), fsvg("circle", { cx: 50, cy: 50, r: 32, fill: "none", stroke: FS_INK, "stroke-width": 2 }),
    fsvg("text", { x: 50, y: 64, "text-anchor": "middle", "font-size": 36, "font-weight": 900, fill: FS_INK }, "10")),
};
// 第四大題的平面圖形（照片上的大小、方向；單位＝照片的 1/3）：pts 多邊形、sq 正方形邊長＋旋轉、rect 長方形、c 圓的直徑
function fsShape(s, k = 1.6) {
  let pts;
  if (s.c) {
    const d = s.c * k;
    return fsvg("svg", { viewBox: `0 0 ${d + 8} ${d + 8}`, width: d + 8, height: d + 8, class: "fs-shape" }, fsvg("circle", { cx: d / 2 + 4, cy: d / 2 + 4, r: d / 2, fill: "#d8d8d8", ...FS_LINE, "stroke-width": 2 }));
  }
  if (s.sq || s.rect) {
    const [w, h] = s.rect || [s.sq, s.sq], a = (s.rot || 0) * Math.PI / 180;
    pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  } else pts = s.pts;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const W = (Math.max(...xs) - x0) * k + 8, H = (Math.max(...ys) - y0) * k + 8;
  return fsvg("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fs-shape" },
    fsPoly(pts.map(([x, y]) => `${(x - x0) * k + 4},${(y - y0) * k + 4}`).join(" "), "#d8d8d8", { "stroke-width": 2 }));
}
const fsShapes = (list) => list.map(([s, not]) => ({ pic: () => fsShape(s), correct: !!not }));

FILL_SHEETS.u5 = {
  title: "一上 第10回", sub: "5-1 堆疊與分類　5-2 認識形狀", pages: "第20、21頁", unitWord: "題",
  howto: "點圖把它圈起來（再點一次取消），點方框選代號，連連看先點圖再點中間的形狀",
  sections: [
    { no: "1", instr: "圈圈看：每題12分，共36分", pts: 12, kind: "circle", qs: [
      { n: 1, prompt: "哪些東西比較容易滾動？", items: [["baseball", 1], ["triChoco"], ["can", 1], ["cookieBox"]].map(([k, ok]) => ({ pic: FS10[k], correct: !!ok })) },
      { n: 2, prompt: "哪個東西有平平的面，也有彎彎的面？", items: [["volleyball"], ["pencilBox"], ["teaCarton"], ["chipsTube", 1]].map(([k, ok]) => ({ pic: FS10[k], correct: !!ok })) },
      { n: 3, prompt: "哪一個東西看起來和左邊的圖很像？", ref: FS10.giftCube, items: [["hexTube"], ["dice3D", 1], ["beachBall"]].map(([k, ok]) => ({ pic: FS10[k], correct: !!ok })) },
    ] },
    { no: "2", instr: "用下面這些東西可以描出什麼形狀？填入代號：每題5分，共20分", pts: 5, kind: "codes",
      // [東西, 是第幾個方框的形狀]；代號照位置 ㄅ～ㄌ（原卷：正方形ㄉㄌ、圓形ㄅㄊ、長方形ㄆㄈㄋ、三角形ㄇ）
      pics: [["cd", 1], ["envelope", 2], ["triRuler", 3], ["postcard", 2], ["flowerTile", 0], ["clock", 1], ["nameCard", 2], ["diceFace", 0]],
      boxes: ["1. 正方形", "2. 圓形", "3. 長方形", "4. 三角形"] },
    { no: "3", instr: "連連看，下面的東西像哪一種形狀？每題4分，共32分", pts: 4, kind: "match3",
      labels: ["三角形", "正方形", "圓形", "長方形"],
      // [東西, 連到中間第幾個]；左邊①～④、右邊⑤～⑧
      left: [["cdBunny", 2], ["triDots", 0], ["postcard", 3], ["squarePic", 1]],
      right: [["flowerTile", 1], ["warning", 0], ["puppetBook", 3], ["coin10", 2]] },
    { no: "4", instr: "圈圈看：每題4分，共12分", pts: 4, kind: "circle", qs: [
      { n: 1, prompt: "哪些不是三角形？", shapes: true, items: fsShapes([
        [{ pts: [[29, 43], [56, 18], [56, 70]] }], [{ pts: [[83, 33], [106, 7], [128, 33]] }], [{ sq: 21, rot: 40 }, 1], [{ pts: [[63, 87], [92, 69], [92, 87]] }],
        [{ pts: [[136, 61], [136, 86], [168, 73]] }], [{ pts: [[208, 43], [208, 67], [298, 55]] }], [{ pts: [[256, 32], [297, 7], [339, 32]] }],
        [{ pts: [[283, 86], [312, 61], [340, 86]] }], [{ pts: [[340, 59], [354, 34], [379, 59]] }], [{ rect: [94, 29] }, 1], [{ pts: [[406, 70], [462, 70], [434, 87]] }]]) },
      { n: 2, prompt: "哪些不是正方形？", shapes: true, items: fsShapes([
        [{ sq: 37 }], [{ pts: [[0, 0], [0, 25], [26, 25]] }, 1], [{ sq: 18, rot: 40 }], [{ sq: 19 }], [{ sq: 52 }], [{ sq: 27 }], [{ rect: [74, 28] }, 1], [{ sq: 20, rot: 30 }], [{ sq: 34, rot: 45 }]]) },
      { n: 3, prompt: "哪些不是圓形？", shapes: true, items: fsShapes([
        [{ c: 48 }], [{ c: 13 }], [{ rect: [26, 13], rot: 15 }, 1], [{ c: 37 }], [{ c: 40 }], [{ c: 33 }], [{ pts: [[0, 12], [25, 0], [23, 28]] }, 1], [{ c: 23 }], [{ c: 52 }], [{ c: 53 }]]) },
    ] },
  ],
};

// === 一上 第11回（小A本 p.22-23，5-3 拼一拼）===
// 圖照照片的位置、大小重畫（座標＝照片的像素；灰色、白色照原卷）
const FS_G = "#bdbdbd", FS_LG = "#dcdcdc";
const fsR = (x1, y1, x2, y2, fill = "#fff") => fsvg("rect", { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill, ...FS_LINE });
const fsC = (cx, cy, r, fill = "#fff") => fsvg("circle", { cx, cy, r, fill, ...FS_LINE });
const fsT = (pts, fill = "#fff") => fsPoly(pts.map(p => p.join(",")).join(" "), fill);
const fsFig = (vb, ...kids) => fsvg("svg", { viewBox: vb, class: "fs-fig" }, ...kids);
const FS11 = {
  // 第一大題的四個圖
  house: () => fsFig("40 100 265 295", fsT([[48, 230], [172, 108], [295, 230]]), fsR(58, 240, 124, 388), fsR(220, 240, 285, 388)),
  robot: () => fsFig("840 100 290 295", fsC(943, 137, 31, FS_G), fsC(1026, 137, 31, FS_G), fsR(903, 175, 1067, 338), fsC(872, 257, 26, FS_G), fsC(1097, 257, 26, FS_G),
    fsT([[900, 388], [940, 345], [980, 388]], FS_G), fsT([[990, 388], [1030, 345], [1070, 388]], FS_G)),
  person: () => fsFig("25 528 320 336", fsC(185, 570, 35), fsR(122, 610, 250, 740), fsT([[35, 677], [115, 628], [115, 722]], FS_G), fsT([[257, 628], [257, 722], [337, 677]], FS_G),
    fsR(133, 748, 180, 860), fsR(192, 748, 239, 860)),
  sun: () => fsFig("870 562 255 250", fsC(998, 688, 63, FS_G), fsT([[962, 615], [998, 572], [1036, 615]]), fsT([[962, 760], [1036, 760], [998, 803]]),
    fsT([[922, 650], [922, 725], [880, 688]]), fsT([[1072, 650], [1072, 725], [1117, 688]])),
  // 第三大題：ㄅ ㄆ ㄇ 三個圖（SVG 裡只放注音符號）
  build3: () => fsFig("70 -10 1400 470",
    ...[["ㄅ", 90, 100], ["ㄆ", 600, 100], ["ㄇ", 1195, 20]].map(([s, x, y]) => fsvg("text", { x, y, "font-size": 48, "font-weight": 700, fill: FS_INK }, s)),
    fsT([[172, 130], [220, 130], [196, 178]]), fsT([[237, 130], [285, 130], [261, 178]]), fsR(170, 185, 292, 222), fsR(130, 231, 304, 283), fsR(99, 290, 347, 352),
    fsC(156, 386, 27), fsC(284, 386, 27), fsR(329, 157, 452, 197), fsT([[331, 283], [368, 212], [406, 283]]),
    fsR(685, 113, 747, 175), fsR(778, 113, 840, 175), fsR(673, 183, 853, 362), fsC(887, 258, 30), fsT([[923, 218], [923, 298], [977, 258]]), fsC(712, 400, 30), fsC(809, 400, 30),
    fsC(1321, 37, 27), fsT([[1283, 108], [1321, 68], [1360, 108]]), fsT([[1252, 166], [1321, 117], [1391, 166]]), fsT([[1206, 298], [1321, 172], [1437, 298]]), fsR(1291, 305, 1352, 450)),
  // 第四大題：飛機和小鳥
  count4: () => fsFig("30 95 1170 830",
    fsR(42, 240, 235, 288), fsR(597, 240, 790, 288),
    fsT([[258, 250], [405, 110], [405, 250]]), fsT([[428, 110], [428, 250], [572, 250]]), fsT([[258, 272], [405, 272], [405, 418]]), fsT([[428, 272], [575, 272], [428, 418]]),
    ...[[308, 152], [523, 152], [62, 347], [308, 372], [523, 372], [770, 347]].map(([x, y]) => fsC(x, y, 17)),
    fsR(367, 442, 468, 632), fsR(367, 658, 468, 848),
    fsR(276, 512, 328, 562), fsR(506, 512, 558, 562), fsR(276, 728, 328, 778), fsR(506, 728, 558, 778),
    fsC(807, 530, 95), fsC(937, 720, 125), fsT([[660, 355], [770, 420], [700, 475]]), fsT([[873, 380], [928, 397], [882, 450]]), fsT([[897, 465], [972, 470], [955, 418]]),
    fsT([[1065, 690], [1160, 612], [1187, 698]]), fsT([[866, 907], [898, 855], [930, 907]]), fsT([[958, 907], [990, 855], [1022, 907]])),
};
// 第二大題：雪人找不同（左右兩張圖；座標以圖框左上角為 0,0，圖框 622×655）
// 每個地方：c 圈的中心、r 圈的大小、hits 點到附近就算點到這裡；diff＝不一樣的地方
const FS_SNOW_PARTS = [
  { id: "nose", c: [270, 322], r: 66, diff: true }, { id: "btn1", c: [212, 455], r: 34 }, { id: "btn2", c: [212, 515], r: 34, diff: true },
  { id: "top", c: [499, 244], r: 62, diff: true }, { id: "ball", c: [499, 355], r: 70 }, { id: "base", c: [500, 461], r: 56, diff: true },
  { id: "eyeL", c: [170, 255], r: 26 }, { id: "eyeR", c: [252, 255], r: 26 }, { id: "armL", c: [60, 395], r: 48 }, { id: "armR", c: [350, 395], r: 48 },
  { id: "moon", c: [557, 57], r: 42 },
  { id: "head", c: [202, 307], r: 116, hits: [[202, 205], [118, 320], [150, 372]] },
  { id: "body", c: [202, 495], r: 154, hits: [[100, 510], [305, 510], [202, 590], [130, 440]] },
];
function fsSnowman(right) {
  const twig = (x1, y1, x2, y2, f) => [fsvg("line", { x1, y1, x2, y2, stroke: "#777", "stroke-width": 5, "stroke-linecap": "round" }),
    fsvg("line", { x1: x2, y1: y2, x2: x2 + 26 * f, y2: y2 - 10, stroke: "#777", "stroke-width": 4, "stroke-linecap": "round" }),
    fsvg("line", { x1: x2 + 10 * f, y1: y2 + 6, x2: x2 + 2 * f, y2: y2 - 22, stroke: "#777", "stroke-width": 4, "stroke-linecap": "round" })];
  const thin = { stroke: "#777", "stroke-width": 2 };
  return fsvg("svg", { viewBox: "-4 -4 630 663", class: "fs-snow__pic" },
    fsvg("rect", { x: 0, y: 0, width: 622, height: 655, fill: "#ababab" }),
    fsvg("path", { d: "M 0 512 Q 330 330 622 268 L 622 655 L 0 655 Z", fill: "#fff" }),
    fsvg("circle", { cx: 557, cy: 57, r: 32, fill: "#fff" }), fsvg("circle", { cx: 572, cy: 45, r: 30, fill: "#ababab" }),
    ...twig(92, 422, 40, 372, -1), ...twig(316, 422, 370, 372, 1),
    fsvg("ellipse", { cx: 202, cy: 495, rx: 152, ry: 112, fill: "#fff", ...thin }),
    fsvg("circle", { cx: 202, cy: 307, r: 111, fill: "#fff", ...thin }),
    fsvg("circle", { cx: 170, cy: 255, r: 9, fill: "#222" }), fsvg("circle", { cx: 252, cy: 255, r: 9, fill: "#222" }),
    right ? fsvg("rect", { x: 214, y: 310, width: 122, height: 34, fill: FS_LG, ...thin, transform: "rotate(-2 275 327)" }) : fsvg("polygon", { points: "219,303 314,305 222,343", fill: FS_LG, ...thin }),
    fsvg("rect", { x: 194, y: 437, width: 36, height: 36, fill: FS_LG, ...thin }),
    right ? fsvg("circle", { cx: 212, cy: 515, r: 18, fill: FS_LG, ...thin }) : fsvg("rect", { x: 194, y: 497, width: 36, height: 36, fill: FS_LG, ...thin }),
    right ? fsvg("rect", { x: 452, y: 205, width: 82, height: 82, fill: "#fff", ...thin }) : fsvg("polygon", { points: "429,288 499,180 569,288", fill: "#fff", ...thin }),
    fsvg("circle", { cx: 499, cy: 355, r: 63, fill: "#555" }),
    right ? fsvg("rect", { x: 474, y: 417, width: 50, height: 88, fill: FS_LG, ...thin }) : fsvg("rect", { x: 457, y: 417, width: 87, height: 88, fill: FS_LG, ...thin }),
    fsvg("rect", { x: 0, y: 0, width: 622, height: 655, fill: "none", stroke: FS_INK, "stroke-width": 4 }));
}

FILL_SHEETS.u6 = {
  title: "一上 第11回", sub: "5-3 拼一拼", pages: "第22、23頁",
  howto: "點(　)打✓（再點一次取消），點圖上不一樣的地方圈起來，點(　)選數字，點「多」或「少」圈起來",
  sections: [
    { no: "1", instr: "下面的圖形是用哪些圖卡拼出來的？請打✓：每格2分，共32分", pts: 2, kind: "check",
      rows: ["三角形", "長方形", "正方形", "圓形"],
      // 用到的圖卡（照原卷的圖）
      figs: [{ n: 1, pic: FS11.house, ans: ["三角形", "長方形"] }, { n: 2, pic: FS11.robot, ans: ["三角形", "正方形", "圓形"] },
        { n: 3, pic: FS11.person, ans: ["三角形", "長方形", "正方形", "圓形"] }, { n: 4, pic: FS11.sun, ans: ["三角形", "圓形"] }] },
    { no: "2", instr: "下面兩張圖，有4個地方不同，找找看，把左右兩張圖不一樣的地方都圈起來：每個3分，共12分", pts: 3, kind: "spot", parts: FS_SNOW_PARTS, find: 4 },
    { no: "3", instr: "老師用圖卡拼出下面圖形，看圖填填看、圈圈看，並回答問題，填入代號：每答5分，共40分", pts: 5, kind: "fill", pic: FS11.build3, items: [
      { n: 1, lines: [["ㄅ圖形用了", { a: 4 }, "個長方形；"], ["ㄆ圖形用了", { a: 0 }, "個長方形；"], ["ㄇ圖形用了", { a: 1 }, "個長方形。"]] },
      { n: 2, lines: [["ㄅ圖形用的長方形比ㄆ圖形用的長方形", { c: ["多", "少"], a: "多" }, "。"]] },
      { n: 3, lines: [["ㄅ圖形用了", { a: 0 }, "個正方形；"], ["ㄆ圖形用了", { a: 3 }, "個正方形；"], ["ㄇ圖形用了", { a: 0 }, "個正方形；"]] },
      { n: 4, lines: [["ㄇ圖形用的正方形比ㄆ圖形用的正方形", { c: ["多", "少"], a: "少" }, "。"]] },
    ] },
    { no: "4", instr: "數一數，填一填：每題4分，共16分", pts: 4, kind: "fill", pic: FS11.count4, side: true, items: [
      { n: 1, lines: [["正方形有", { a: 4 }, "個。"]] }, { n: 2, lines: [["長方形有", { a: 4 }, "個。"]] },
      { n: 3, lines: [["三角形有", { a: 10 }, "個。"]] }, { n: 4, lines: [["圓形有", { a: 8 }, "個。"]] },
    ] },
  ],
};

// 打✓：每個圖四格，每格自己算分；一個圖至少要打一個✓才算寫了
function fsCheckQ(sec, addBlank, isLocked, update) {
  const wrap = el("div", { class: "fs-checks" });
  sec.figs.forEach(f => {
    const on = new Set();
    const rows = sec.rows.map(name => {
      const mark = el("span", { class: "fs-check__v" }, "");
      const b = el("button", { class: "fs-check", "aria-label": `${name}打勾` }, el("span", { class: "fs-blank__p" }, "("), mark, el("span", { class: "fs-blank__p" }, ")"), el("span", { class: "fs-check__name" }, t(name)));
      b.addEventListener("click", () => { if (isLocked()) return; on.has(name) ? on.delete(name) : on.add(name); mark.textContent = on.has(name) ? "✓" : ""; update(); });
      const ans = f.ans.includes(name) ? "v" : "";
      addBlank({ node: b, get: () => on.size ? (on.has(name) ? "v" : "") : null, ans, pts: sec.pts,
        show: ok => { b.classList.add(ok ? "fs-check--ok" : "fs-check--bad"); if (!ok && ans) mark.replaceChildren(el("span", { class: "fs-check__ans" }, "✓")); } });
      return b;
    });
    wrap.appendChild(el("div", { class: "ws-q fs-checkfig" }, el("span", { class: "ws-q__no" }, `${f.n}.`), el("div", { class: "fs-checkfig__pic" }, f.pic()), el("div", { class: "fs-checkfig__rows" }, rows)));
  });
  return wrap;
}

// 找不同：點左邊或右邊的圖，點到的地方兩張圖都畫圈；最多圈 find 個（原卷說有4個地方不同）
function fsSpotQ(sec, addBlank, isLocked, update) {
  const on = new Set();
  const tip = el("div", { class: "fs-spot__tip" }, t(`圈了 0 個，要找 ${sec.find} 個`));
  const layers = [];
  const pics = [false, true].map(right => {
    const pic = fsSnowman(right);
    const layer = fsvg("g", {});
    pic.appendChild(layer); layers.push(layer);
    pic.addEventListener("click", e => {
      if (isLocked()) return;
      const pt = pic.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(pic.getScreenCTM().inverse());
      let best = null, bd = 90;
      sec.parts.forEach(part => (part.hits || [part.c]).concat([part.c]).forEach(([x, y]) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = part; } }));
      if (!best) return;
      if (on.has(best.id)) on.delete(best.id);
      else if (on.size >= sec.find) { tip.replaceChildren(t(`已經圈 ${sec.find} 個了，先點一個圈圈取消再圈別的`)); buzzWrong(); return; }
      else on.add(best.id);
      draw(); update();
    });
    return el("div", { class: "fs-snow" }, pic);
  });
  const ring = (part, cls) => fsvg("circle", { cx: part.c[0], cy: part.c[1], r: part.r, fill: "none", class: `fs-ring ${cls}` });
  let marks = null; // 交卷後：id -> "ok" | "miss" | "bad"
  const draw = () => {
    layers.forEach(layer => layer.replaceChildren(...sec.parts.filter(part => on.has(part.id) || marks?.[part.id]).map(part => ring(part, marks ? `fs-ring--${marks[part.id]}` : ""))));
    if (!marks) tip.replaceChildren(t(`圈了 ${on.size} 個，要找 ${sec.find} 個`));
  };
  const diffs = sec.parts.filter(p => p.diff);
  const card = el("div", { class: "ws-q" }, tip, el("div", { class: "fs-snows" }, pics));
  diffs.forEach((part, k) => addBlank({ node: card, get: () => on.size > k ? on.has(part.id) : null, ans: true, pts: sec.pts,
    show: () => {
      if (!marks) { marks = {}; sec.parts.forEach(p => { if (p.diff) marks[p.id] = on.has(p.id) ? "ok" : "miss"; else if (on.has(p.id)) marks[p.id] = "bad"; }); }
      draw();
      const got = diffs.filter(p => on.has(p.id)).length;
      tip.replaceChildren(t(got === diffs.length ? "4個都找到了 ⭕" : `找到 ${got} 個；綠色虛線圈是沒找到的地方`));
    } }));
  return card;
}

// 圈圈看（可以圈好幾個）：每小題全部圈對才給分
function fsCircleQ(q, pts, addBlank, isLocked, update) {
  const on = new Set();
  const badge = el("span", { class: "ws-q__badge" });
  const card = el("div", { class: "ws-q" }, el("div", { class: "ws-q__head" }, el("span", { class: "ws-q__no" }, `${q.n}.`), el("span", { class: "ws-q__prompt" }, t(q.prompt)),
    el("button", { class: "icon-btn icon-btn--accent m-speak", onclick: () => speakZh(q.prompt), "aria-label": "念題目" }, "🔊"), badge));
  const btns = q.items.map((it, i) => {
    const b = el("button", { class: `fs-pick${q.shapes ? " fs-pick--shape" : ""}`, "aria-label": "圈起來" }, it.pic());
    b.addEventListener("click", () => { if (isLocked()) return; on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle("fs-pick--on", on.has(i)); update(); });
    return b;
  });
  const row = el("div", { class: `fs-picks${q.shapes ? " fs-picks--shapes" : ""}` }, btns);
  card.append(q.ref ? el("div", { class: "fs-picks-ref" }, el("div", { class: "fs-ref" }, q.ref()), row) : row);
  const ans = q.items.map((it, i) => it.correct ? i : -1).filter(i => i >= 0).join(",");
  addBlank({ node: card, get: () => on.size ? [...on].sort((a, b) => a - b).join(",") : null, ans, pts,
    show: ok => { badge.textContent = ok ? "⭕" : "❌"; card.classList.add(ok ? "ws-q--ok" : "ws-q--bad");
      if (!ok) btns.forEach((b, i) => { if (q.items[i].correct) b.classList.add("fs-pick--ans"); else if (on.has(i)) b.classList.add("fs-pick--bad"); }); } });
  return card;
}

// 填代號：上面是東西（ㄅ～ㄌ），下面四個方框；點方框跳出代號鍵（可以選好幾個）
const FS_CODES = [..."ㄅㄆㄇㄈㄉㄊㄋㄌ"];
function fsCodesQ(sec, addBlank, isLocked, update) {
  const codes = FS_CODES.slice(0, sec.pics.length);
  const wrap = el("div", { class: "ws-q fs-codes" },
    el("div", { class: "fs-codes__pics" }, sec.pics.map(([k], i) => el("div", { class: "fs-codes__pic" }, el("span", { class: "fs-codes__code" }, codes[i]), FS10[k]()))));
  const boxes = el("div", { class: "fs-codes__boxes" });
  sec.boxes.forEach((label, bi) => {
    const ans = codes.filter((c, i) => sec.pics[i][1] === bi).join("");
    let val = [];
    const v = el("span", { class: "fs-codes__val" });
    const box = el("button", { class: "fs-codes__box", "aria-label": "填代號" }, v);
    const draw = () => v.textContent = val.join(" ");
    box.addEventListener("click", () => {
      if (isLocked()) return;
      wrap.querySelectorAll(".fs-codes__box--on").forEach(x => x.classList.remove("fs-codes__box--on")); box.classList.add("fs-codes__box--on");
      const done = picked => { val = picked; draw(); box.classList.remove("fs-codes__box--on"); update(); };
      if (fsPen) penPopup("codes", codes, done); else fsOpenCodePad(codes, val, done);
    });
    boxes.appendChild(el("div", { class: "fs-codes__cell" }, el("div", { class: "fs-codes__label" }, t(label)), box));
    addBlank({ node: box, get: () => val.length ? val.join("") : null, ans, pts: sec.pts,
      show: ok => { box.classList.add(ok ? "fs-codes__box--ok" : "fs-codes__box--bad"); if (!ok) box.append(el("span", { class: "fs-codes__ans" }, [...ans].join(" "))); } });
  });
  wrap.appendChild(boxes);
  return wrap;
}
function fsOpenCodePad(codes, current, onDone) {
  fsPadEl?.remove();
  const sel = new Set(current);
  const close = () => { fsPadEl?.remove(); fsPadEl = null; };
  const keys = codes.map(c => { const b = el("button", { class: `fs-pad__key${sel.has(c) ? " fs-pad__key--on" : ""}` }, c);
    b.addEventListener("click", () => { sel.has(c) ? sel.delete(c) : sel.add(c); b.classList.toggle("fs-pad__key--on", sel.has(c)); }); return b; });
  fsPadEl = el("div", { class: "fs-pad" },
    el("div", { class: "fs-pad__tip" }, t("可以選好幾個，選好按「好了」")),
    el("div", { class: "fs-pad__keys fs-pad__keys--codes" }, keys,
      el("button", { class: "fs-pad__key fs-pad__key--done", onclick: () => { onDone(codes.filter(c => sel.has(c))); close(); } }, t("好了"))));
  document.body.appendChild(fsPadEl);
}

// 三欄連連看：左邊、右邊的東西連到中間的形狀（先點圖再點形狀，或先點形狀再點圖）
function fsMatch3(sec, addBlank, isLocked, update) {
  const wrap = el("div", { class: "ws-q fs-m3" });
  const lines = fsvg("svg", { class: "fs-match__lines" });
  const links = {}; // "L0" / "R2" -> 形狀 index
  const status = {};
  let pick = null; // { pic: "L0" } 或 { label: 1 }
  const picDots = {}, labelDots = [];
  const clearOn = () => wrap.querySelectorAll(".fs-m3--on").forEach(x => x.classList.remove("fs-m3--on"));
  const draw = () => {
    const wr = wrap.getBoundingClientRect();
    lines.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`); lines.setAttribute("width", wr.width); lines.setAttribute("height", wr.height);
    const c = d => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top]; };
    lines.replaceChildren(...Object.entries(links).map(([key, li]) => {
      const [x1, y1] = c(picDots[key]), [x2, y2] = c(labelDots[li][key[0] === "L" ? 0 : 1]);
      return fsvg("line", { x1, y1, x2, y2, stroke: status[key] === "ok" ? FS_GREEN : status[key] === "bad" ? FS_RED : "#3b6bff", "stroke-width": 4, "stroke-linecap": "round" });
    }));
  };
  const link = (key, li) => { links[key] = li; pick = null; clearOn(); draw(); update(); };
  const picBtn = (side, [k, ans], i) => {
    const no = "①②③④⑤⑥⑦⑧"[side === "L" ? i : i + sec.left.length];
    const key = side + i, dot = el("span", { class: "fs-match__dot" });
    picDots[key] = dot;
    const b = el("button", { class: `fs-m3__pic fs-m3__pic--${side}` }, sec.noNum ? null : el("span", { class: "fs-m3__no" }, no), sec.text ? el("span", { class: "fs-m3__expr", "data-nobopo": "" }, k) : FS10[k](), dot);
    b.addEventListener("click", () => { if (isLocked()) return; if (pick?.label != null) return link(key, pick.label); pick = { pic: key }; clearOn(); b.classList.add("fs-m3--on"); });
    addBlank({ node: b, get: () => links[key] ?? null, ans, pts: sec.pts, show: ok => { status[key] = ok ? "ok" : "bad"; if (!ok) links[key] = ans; draw(); } });
    return b;
  };
  const grid = el("div", { class: "fs-m3__grid" });
  sec.labels.forEach((label, li) => {
    const dl = el("span", { class: "fs-match__dot" }), dr = el("span", { class: "fs-match__dot" });
    labelDots.push([dl, dr]);
    const lb = el("button", { class: "fs-m3__label" }, dl, t(label), dr);
    lb.addEventListener("click", () => { if (isLocked()) return; if (pick?.pic) return link(pick.pic, li); pick = { label: li }; clearOn(); lb.classList.add("fs-m3--on"); });
    grid.append(sec.left[li] ? picBtn("L", sec.left[li], li) : el("span", {}), lb, sec.right[li] ? picBtn("R", sec.right[li], li) : el("span", {}));
  });
  wrap.append(el("div", { class: "fs-match__hint" }, t(sec.hint || "先點一個東西，再點中間的形狀，就會連一條線")), grid, lines);
  new ResizeObserver(draw).observe(wrap);
  return wrap;
}

// === 第10回的練習題型（不是原題，用來練觀念；遊戲也會用）===
// 把卷子上的圖放進 400 寬的題目板
function fsPlace(pic, x, y, size) {
  const g = fsvg("g", { transform: `translate(${x},${y}) scale(${size / 100})` });
  [...pic.childNodes].forEach(c => g.appendChild(c));
  g.bbox = { x: x - 4, y: y - 4, w: size + 8, h: size + 8 };
  return g;
}
const FS_SHAPE_NAMES = ["三角形", "正方形", "長方形", "圓形"];
function fsShapePic(name) {
  const rot = [0, 0, 15, 30, 45][rnd(0, 4)];
  const s = name === "三角形" ? { pts: shuffle([[[0, 40], [24, 0], [48, 40]], [[0, 0], [0, 40], [44, 40]], [[0, 0], [48, 20], [0, 40]], [[0, 0], [60, 14], [10, 36]]])[0] }
    : name === "正方形" ? { sq: rnd(28, 40), rot } : name === "長方形" ? { rect: [rnd(48, 60), rnd(18, 26)], rot } : { c: rnd(30, 44) };
  const sv = fsShape(s, 2);
  const vb = sv.viewBox.baseVal, sc = 100 / Math.max(vb.width, vb.height);
  const pic = fsvg("svg", { viewBox: "0 0 100 100" });
  const g = fsvg("g", { transform: `translate(${(100 - vb.width * sc) / 2},${(100 - vb.height * sc) / 2}) scale(${sc})` }, ...[...sv.childNodes]);
  pic.appendChild(g);
  return pic;
}
// 哪一個是○○形？（正方形和長方形最容易搞混，一起出）
function genShapeName() {
  const ans = FS_SHAPE_NAMES[rnd(0, 3)];
  const others = shuffle(FS_SHAPE_NAMES.filter(n => n !== ans));
  if (ans === "正方形" && !others.slice(0, 2).includes("長方形")) others.unshift("長方形");
  if (ans === "長方形" && !others.slice(0, 2).includes("正方形")) others.unshift("正方形");
  const names = shuffle([ans, others[0], others[1]]);
  return { topic: "shapeName", prompt: `哪一個是${ans}？`, h: 130, items: names.map((n, i) => ({ node: fsPlace(fsShapePic(n), 22 + i * 130, 14, 100), correct: n === ans })) };
}
// 用這個東西可以描出什麼形狀？
const FS_TRACE = [["cd", "圓形"], ["clock", "圓形"], ["coin10", "圓形"], ["envelope", "長方形"], ["postcard", "長方形"], ["nameCard", "長方形"], ["puppetBook", "長方形"], ["flowerTile", "正方形"], ["diceFace", "正方形"], ["triRuler", "三角形"], ["warning", "三角形"]];
function genShapeTrace() {
  const [k, ans] = FS_TRACE[rnd(0, FS_TRACE.length - 1)];
  const names = shuffle([ans, ...shuffle(FS_SHAPE_NAMES.filter(n => n !== ans)).slice(0, 2)]);
  const obj = fsPlace(FS10[k](), 150, 6, 100);
  return { topic: "shapeTrace", prompt: "用這個東西可以描出什麼形狀？", h: 250, extra: obj, items: names.map((n, i) => ({ node: fsPlace(fsShapePic(n), 22 + i * 130, 130, 100), correct: n === ans })) };
}
// 會滾動嗎？／有平平的面也有彎彎的面
function genShapeRoll() {
  const roll = ["baseball", "can", "chipsTube", "volleyball", "beachBall"], flatCurve = ["can", "chipsTube"];
  const boxes = ["triChoco", "cookieBox", "pencilBox", "teaCarton", "giftCube", "hexTube", "dice3D"];
  const both = rnd(0, 1) === 1;
  const ans = shuffle(both ? flatCurve : roll)[0];
  const wrongs = shuffle(both ? [...boxes, "baseball", "volleyball", "beachBall"] : boxes).slice(0, 2);
  const keys = shuffle([ans, ...wrongs]);
  return { topic: "shapeRoll", prompt: both ? "哪個東西有平平的面，也有彎彎的面？" : "哪一個東西比較容易滾動？", h: 130,
    items: keys.map((k, i) => ({ node: fsPlace(FS10[k](), 22 + i * 130, 14, 100), correct: k === ans })) };
}
MATH_TOPICS.shapeName = { name: "認識形狀", emoji: "🔺", gen: genShapeName };
MATH_TOPICS.shapeTrace = { name: "描出形狀", emoji: "✏️", gen: genShapeTrace };
MATH_TOPICS.shapeRoll = { name: "會滾動嗎", emoji: "⚽", gen: genShapeRoll };

// === 第11回的練習題型（不是原題）：用圖卡拼成的圖，數一數、找出用了哪些 ===
// 隨機排一張「拼圖」：2 排 × 5 格，每格放一張圖卡（三角形會轉方向、長方形有橫有直）
function fsCollage(counts) {
  const list = shuffle(Object.entries(counts).flatMap(([k, n]) => Array(n).fill(k)));
  const cells = shuffle(Array.from({ length: 10 }, (_, i) => i)).slice(0, list.length);
  const g = fsvg("g", {});
  list.forEach((k, i) => {
    const cx = 44 + (cells[i] % 5) * 78, cy = 44 + Math.floor(cells[i] / 5) * 80, s = rnd(44, 58), fill = rnd(0, 1) ? "#fff" : "#d8d8d8";
    if (k === "圓形") g.appendChild(fsvg("circle", { cx, cy, r: s / 2, fill, ...FS_LINE }));
    else if (k === "正方形") g.appendChild(fsvg("rect", { x: cx - s / 2, y: cy - s / 2, width: s, height: s, fill, ...FS_LINE }));
    else if (k === "長方形") { const [w, h] = rnd(0, 1) ? [66, 28] : [28, 66]; g.appendChild(fsvg("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, fill, ...FS_LINE })); }
    else { const a = rnd(0, 3) * 90; g.appendChild(fsvg("polygon", { points: `${cx - s / 2},${cy + s / 2.4} ${cx},${cy - s / 2.4} ${cx + s / 2},${cy + s / 2.4}`, fill, ...FS_LINE, transform: `rotate(${a} ${cx} ${cy})` })); }
  });
  g.appendChild(fsvg("rect", { x: 2, y: 2, width: 396, height: 162, rx: 12, fill: "none", stroke: "#bbb", "stroke-width": 2, "stroke-dasharray": "6 5" }));
  return g;
}
const fsWordCard = (x, y, label) => { const g = fsvg("g", {}, fsvg("rect", { x, y, width: 116, height: 70, rx: 14, fill: "#fff", stroke: FS_INK, "stroke-width": 3 }), fsPlace(fsShapePic(label), x + 23, y + 2, 66)); g.bbox = { x, y, w: 116, h: 70 }; return g; };
// 數一數：這張圖用了幾個○○形？
function genShapeCount() {
  const counts = {}; let left = rnd(6, 10);
  shuffle([...FS_SHAPE_NAMES]).forEach((k, i) => { const n = i === 3 ? left : rnd(0, Math.min(4, left)); counts[k] = n; left -= n; });
  const ask = shuffle(FS_SHAPE_NAMES.filter(k => counts[k] > 0))[0], ans = counts[ask];
  return { topic: "shapeCount", prompt: `圖裡有幾個${ask}？`, h: 260, extra: fsCollage(counts),
    items: fsChoices(ans, 10).map((n, i) => ({ node: FS_NUM_CARD(30 + i * 125, 180, n), correct: n === ans })) };
}
// 哪一種圖卡沒有用到？
function genShapeUsed() {
  const miss = FS_SHAPE_NAMES[rnd(0, 3)], counts = {};
  FS_SHAPE_NAMES.forEach(k => { counts[k] = k === miss ? 0 : rnd(1, 3); });
  const opts = shuffle([miss, ...shuffle(FS_SHAPE_NAMES.filter(k => k !== miss)).slice(0, 2)]);
  return { topic: "shapeUsed", prompt: "這張圖沒有用到哪一種圖卡？", h: 260, extra: fsCollage(counts),
    items: opts.map((k, i) => ({ node: fsWordCard(14 + i * 128, 180, k), correct: k === miss })) };
}
MATH_TOPICS.shapeCount = { name: "數一數圖卡", emoji: "🧩", gen: genShapeCount };
MATH_TOPICS.shapeUsed = { name: "用了哪些圖卡", emoji: "🔍", gen: genShapeUsed };

// === 一上 第13回（小A本 p.26-27，6-1 加法算式）===
// kind:"eq"：□＋□＝□、答句□；兩個加數前後換位置也算對；group:true 一整題全對才給分（每題5分、6分的大題）
FILL_SHEETS.u7 = {
  title: "一上 第13回", sub: "6-1 加法算式", pages: "第26、27頁", unitWord: "題",
  howto: "點□選數字（加起來的兩個數，前後換位置也對）；畫○的地方點一下就畫一個○（不算分）",
  sections: [
    { no: "1", instr: "寫出加法算式：每格3分，共48分", pts: 3, kind: "eq", items: [
      { n: 1, prompt: "共有幾個杯子？", pic: "🥛🥛🥛　　☕☕", parts: [3, 2], pre: "有", unit: "個杯子" },
      { n: 2, prompt: "一共有幾件衣服？", pic: "👚👚　　👕👕👕👕", parts: [2, 4], pre: "有", unit: "件衣服" },
      { n: 3, prompt: "共有幾隻蝴蝶？", pic: "🦋🦋🦋🦋🦋　　🦋🦋🦋", parts: [5, 3], pre: "有", unit: "隻蝴蝶" },
      { n: 4, prompt: "合起來有幾本書？", pic: "📘　　📕📕📕📕", parts: [1, 4], pre: "有", unit: "本書" },
    ] },
    { no: "2", instr: "畫○算算看，再用算式記下來：每題5分，共10分", pts: 5, kind: "eq", group: true, items: [
      { n: 1, prompt: "草原上有5隻黑羊和2隻白羊，草原上合起來有幾隻羊？", draw: true, formula: true, parts: [5, 2], pre: "合起來有", unit: "隻羊" },
      { n: 2, prompt: "麵包店早上賣出1個草莓蛋糕和5個巧克力蛋糕，早上共賣出幾個蛋糕？", draw: true, formula: true, parts: [1, 5], pre: "共賣出", unit: "個蛋糕" },
    ] },
    { no: "3", instr: "看圖完成加法算式：每格2分，共24分", pts: 2, kind: "eq", items: [
      { n: 1, prompt: "教室裡有2位學生，又走進來3位，共有幾位學生？", pic: "🧒🧒　　🚶🚶🚶", parts: [2, 3], pre: "共有", unit: "位學生" },
      { n: 2, prompt: "袋子裡的魚放進魚缸後，共有幾條魚？", pic: "🐟🐟　　🐠🐠🐠🐠🐠🐠🐠🐠", picNote: "魚缸裡　　袋子裡", parts: [2, 8], pre: "共有", unit: "條魚" },
      { n: 3, prompt: "樹上有4隻鳥，又飛來5隻，現在共有幾隻鳥？", pic: "🐦🐦🐦🐦　　🐦🐦🐦🐦🐦", parts: [4, 5], pre: "共有", unit: "隻鳥" },
    ] },
    { no: "4", instr: "寫出算式做做看：每題6分，共18分", pts: 6, kind: "eq", group: true, items: [
      { n: 1, prompt: "老師到文具店買了6枝鉛筆和2枝原子筆，老師共買了幾枝筆？", formula: true, parts: [6, 2], pre: "共買了", unit: "枝筆" },
      { n: 2, prompt: "籠子裡本來有4隻雞，再放進去3隻，現在籠子裡一共有幾隻雞？", formula: true, parts: [4, 3], pre: "一共有", unit: "隻雞" },
      { n: 3, prompt: "公園裡原來有3個小朋友，又來了6個小朋友，現在公園裡共有幾個小朋友？", formula: true, parts: [3, 6], pre: "共有", unit: "個小朋友" },
    ] },
  ],
};
// 畫○的格子：點一下畫一個○，再點一下擦掉（不算分，幫忙算）
// cross：第16回「先畫○再畫掉」→ 點一下畫○、再點一下畫掉（○上一條斜線）、再點一下擦掉
function fsStrikePics(e, n, k) {
  return el("div", { class: "fs-strike", "data-nobopo": "" }, Array.from({ length: n }, (_, i) => el("span", { class: `fs-strike__i${i >= n - k ? " fs-strike__i--x" : ""}` }, e)));
}
function fsDrawRow(cross) {
  return el("div", { class: "fs-draw" }, el("span", { class: "fs-draw__label" }, t(cross ? "畫○再畫掉：" : "畫○：")),
    el("div", { class: "fs-draw__slots" }, Array.from({ length: 10 }, () => { const b = el("button", { class: "fs-draw__slot", "aria-label": "畫圈" }); b.addEventListener("click", () => {
      if (!cross) return b.classList.toggle("fs-draw__slot--on");
      if (b.classList.contains("fs-draw__slot--x")) b.classList.remove("fs-draw__slot--on", "fs-draw__slot--x");
      else if (b.classList.contains("fs-draw__slot--on")) b.classList.add("fs-draw__slot--x");
      else b.classList.add("fs-draw__slot--on");
    }); return b; })));
}
// 練習題型：看圖，合起來有幾個？（不是原題）
function genAddPic() {
  const a = rnd(1, 6), b = rnd(1, 10 - a), ans = a + b;
  const [e1, e2] = shuffle([["🍎", "🍊"], ["🐶", "🐱"], ["🚗", "🚌"], ["🌸", "🌻"], ["⚽", "🏀"], ["🐟", "🐠"]])[0];
  const row = (e, n, y) => Array.from({ length: n }, (_, i) => fsvg("text", { x: 14 + (i % 5) * 36, y: y + Math.floor(i / 5) * 36, "font-size": 30 }, e));
  const extra = fsvg("g", {}, ...row(e1, a, 40), fsvg("line", { x1: 196, y1: 10, x2: 196, y2: 110, stroke: "#bbb", "stroke-width": 2, "stroke-dasharray": "5 5" }),
    ...row(e2, b, 40).map(n => { n.setAttribute("x", +n.getAttribute("x") + 200); return n; }));
  return { topic: "addPic", prompt: `${a}個和${b}個，合起來有幾個？`, h: 230, extra,
    items: fsChoices(ans, 10).map((n, i) => ({ node: FS_NUM_CARD(30 + i * 125, 150, n), correct: n === ans })) };
}
MATH_TOPICS.addPic = { name: "看圖加起來", emoji: "➕", gen: genAddPic };

// === 一上 第14回（小A本 p.28-29，6-2 0的加法、6-3 加法練習；11/21 家長傳的整頁全解圖，11/23 考）===
FILL_SHEETS.u8 = {
  title: "一上 第14回", sub: "6-2 0的加法・6-3 加法練習", pages: "第28、29頁", unitWord: "題",
  howto: "點□選數字（加起來的兩個數，前後換位置也對）；連連看先點算式，再點中間的答案",
  sections: [
    { no: "1", instr: "看圖完成加法算式：每格2分，共44分", pts: 2, kind: "eq", items: [
      { n: 1, prompt: "一共有幾個麵包？", pair: [["🍞", 6], ["", 0, "空盤子"]], given: true, parts: [6, 0], pre: "有", unit: "個麵包" },
      { n: 2, prompt: "合起來有幾顆蛋？", pair: [["", 0, "空蛋盒"], ["🥚", 10]], parts: [0, 10], pre: "有", unit: "顆蛋" },
      { n: 3, prompt: "全部有幾隻蜜蜂？", pair: [["", 0, "🌷🌷 沒有蜜蜂"], ["🐝", 3]], parts: [0, 3], pre: "有", unit: "隻蜜蜂" },
      { n: 4, prompt: "共有幾根棒棒糖？", pair: [["🍭", 5], ["", 0, "空罐子"]], parts: [5, 0], pre: "有", unit: "根棒棒糖" },
      { n: 5, prompt: "一共有幾顆草莓？", pair: [["🍓", 4], ["", 0, "空盤子"]], parts: [4, 0], pre: "有", unit: "顆草莓" },
      { n: 6, prompt: "共有幾顆包子？", pair: [["🥟", 7], ["", 0, "空蒸籠"]], parts: [7, 0], pre: "有", unit: "顆包子" },
    ] },
    { no: "2", instr: "加加看：每題3分，共27分", pts: 3, kind: "calc", items: [
      ["7+2", 9], ["8+0", 8], ["3+7", 10], ["5+1", 6], ["4+5", 9], ["10+0", 10], ["0+6", 6], ["1+7", 8], ["6+3", 9],
    ].map(([e, a], i) => ({ n: i + 1, e, a })) },
    { no: "3", instr: "算算看，連連看：每題3分，共24分", pts: 3, kind: "match3", text: true, hint: "先點一個算式，再點中間的答案，就會連一條線",
      labels: ["10", "9", "8", "7", "6"],
      // [算式, 連到中間第幾個（10、9、8、7、6）]；上面 1～4、下面 5～8
      left: [["8+1", 1], ["1+9", 0], ["0+7", 3], ["3+5", 2]],
      right: [["6+2", 2], ["2+5", 3], ["9+0", 1], ["3+3", 4]] },
    { no: "4", instr: "寫出算式做做看：5分", pts: 5, kind: "eq", group: true, items: [
      { n: 1, prompt: "文文和琪琪排隊拿氣球，文文拿到2顆，琪琪拿到0顆，兩人共拿到幾顆氣球？", pair: [["🎈", 2], ["", 0, "琪琪沒有拿到"]], formula: true, parts: [2, 0], pre: "共拿到", unit: "顆氣球" },
    ] },
  ],
};
// 練習題型：加 0（不是原題）——什麼都沒有＝0，加 0 還是原來的數
function genAddZero() {
  const a = rnd(0, 10), zeroFirst = Math.random() < 0.4, e = zeroFirst ? `0+${a}` : `${a}+0`;
  const [em] = shuffle(["🍎", "🍞", "🍓", "🐝", "🍭", "🥚"]);
  const row = (n, x0) => Array.from({ length: n }, (_, i) => fsvg("text", { x: x0 + (i % 5) * 34, y: 40 + Math.floor(i / 5) * 34, "font-size": 28 }, em));
  const plate = x => fsvg("ellipse", { cx: x + 82, cy: 52, rx: 92, ry: 46, fill: "none", stroke: "#bbb", "stroke-width": 2 });
  const extra = fsvg("g", {}, plate(0), plate(204), ...(zeroFirst ? row(a, 214) : row(a, 10)));
  return { topic: "addZero", prompt: `${e}＝？（空的盤子是0）`, h: 230, extra,
    items: fsChoices(a, 10).map((n, i) => ({ node: FS_NUM_CARD(30 + i * 125, 150, n), correct: n === a })) };
}
MATH_TOPICS.addZero = { name: "0的加法", emoji: "0️⃣", gen: genAddZero };

// === 一上 第16回（小A本 p.32-33，7-1 減法算式、7-2 0的減法；11/28 家長傳的整頁全解圖，11/30 考）===
FILL_SHEETS.u9 = {
  title: "一上 第16回", sub: "7-1 減法算式・7-2 0的減法", pages: "第32、33頁", unitWord: "題",
  howto: "點□或(　)選數字（減法前後不能換位置）；畫○的地方點一下畫○、再點一下畫掉（不算分）",
  sections: [
    { no: "1", instr: "看圖完成減法算式：每格3分，共24分", pts: 3, kind: "eq", op: "-", items: [
      { n: 1, prompt: "有7枝冰棒，吃了4枝，剩下幾枝？", strike: ["🍦", 7, 4], parts: [7, 4], pre: "剩下", unit: "枝" },
      { n: 2, prompt: "有10個布丁，吃掉4個，剩下幾個？", strike: ["🍮", 10, 4], parts: [10, 4], pre: "剩下", unit: "個" },
    ] },
    { no: "2", instr: "填填看：每題4分，共24分", pts: 4, kind: "calc", items: [
      ["3−3", 0], ["6−0", 6], ["2−2", 0], ["7−0", 7], ["8−8", 0], ["5−0", 5],
    ].map(([e, a], i) => ({ n: i + 1, e, a })) },
    { no: "3", instr: "剩下多少？完成減法算式：每格2分，共16分", pts: 2, kind: "eq", op: "-", style: "paren", items: [
      { n: 1, prompt: "小美有6顆糖果，分給妹妹2顆，還剩下幾顆？", strike: ["○", 6, 2], parts: [6, 2], pre: "剩下", unit: "顆" },
      { n: 2, prompt: "一包色紙有10張，姐姐用掉5張，還剩下幾張？", strike: ["○", 10, 5], parts: [10, 5], pre: "剩下", unit: "張" },
    ] },
    { no: "4", instr: "先畫○再畫掉，並寫出算式做做看：每題8分，共24分", pts: 8, kind: "eq", op: "-", group: true, cross: true, items: [
      { n: 1, prompt: "一袋麵包有5個，弟弟吃掉2個，剩下幾個麵包？", draw: true, formula: true, parts: [5, 2], pre: "剩下", unit: "個" },
      { n: 2, prompt: "桌上原來有8杯果汁，發給3個小朋友每人1杯，還剩下幾杯果汁？", draw: true, formula: true, parts: [8, 3], pre: "剩下", unit: "杯" },
      { n: 3, prompt: "公車上原來有9個人，到南科站時有2個人下車，公車上還有幾個人？", draw: true, formula: true, parts: [9, 2], pre: "還有", unit: "個人" },
    ] },
    { no: "5", instr: "寫出算式做做看：每題6分，共12分", pts: 6, kind: "eq", op: "-", group: true, items: [
      { n: 1, prompt: "一條巧克力有3顆，都沒有人吃，還剩下幾顆？", formula: true, parts: [3, 0], pre: "剩下", unit: "顆巧克力" },
      { n: 2, prompt: "一盒布丁有8個，今天家裡來了8個客人，每個人吃1個，剩下幾個布丁？", formula: true, parts: [8, 8], pre: "剩下", unit: "個布丁" },
    ] },
  ],
};
// 練習題型：看圖，剩下幾個？（畫掉的不算；不是原題）
function genSubPic() {
  const n = rnd(2, 10), k = rnd(0, n), ans = n - k;
  const [em] = shuffle(["🍎", "🍦", "🍮", "🍞", "🧃", "🍬"]);
  const items = Array.from({ length: n }, (_, i) => { const x = 18 + (i % 5) * 72, y = 50 + Math.floor(i / 5) * 62;
    return fsvg("g", {}, fsvg("text", { x, y, "font-size": 40 }, em), i >= n - k ? fsvg("line", { x1: x - 4, y1: y + 6, x2: x + 46, y2: y - 40, stroke: "#c2306b", "stroke-width": 5, "stroke-linecap": "round" }) : null); });
  return { topic: "subPic", prompt: `有${n}個，畫掉${k}個，剩下幾個？（${n}−${k}＝？）`, h: 260, extra: fsvg("g", {}, ...items),
    items: fsChoices(ans, 10).map((v, i) => ({ node: FS_NUM_CARD(30 + i * 125, 180, v), correct: v === ans })) };
}
// 0的減法：減 0 不變、自己減自己＝0
function genSubZero() {
  const a = rnd(1, 10), self = Math.random() < 0.5, ans = self ? 0 : a;
  return { topic: "subZero", prompt: `${a}−${self ? a : 0}＝？${self ? "（全部拿走）" : "（一個都沒拿走）"}`, h: 180,
    items: fsChoices(ans, 10).map((v, i) => ({ node: FS_NUM_CARD(30 + i * 125, 90, v), correct: v === ans })) };
}
MATH_TOPICS.subPic = { name: "看圖剩下幾個", emoji: "➖", gen: genSubPic };
MATH_TOPICS.subZero = { name: "0的減法", emoji: "0️⃣", gen: genSubZero };

// === 一上 第17回（小A本 p.34-35，7-3 減法練習、7-4 加一加，減一減；12/6 家長傳的整頁全解圖，12/7 考）===
// 家長：題目樣式要跟課本一樣（小孩看不懂題目），所以照原卷：毛毛蟲塗色、草地小羊圈答案、應用題不印＋−自己選
FILL_SHEETS.u10 = {
  title: "一上 第17回", sub: "7-3 減法練習・7-4 加一加，減一減", pages: "第34、35頁", unitWord: "題",
  howto: "點□選數字；毛毛蟲先點圓圈再選蠟筆；答案是7的小羊點一下圈起來（再點一次取消）；寫算式時中間的□點一下換＋或−",
  sections: [
    { no: "1", instr: "算算看：每題3分，共18分", pts: 3, kind: "calc", items: [
      ["6−1", 5], ["7−5", 2], ["8−7", 1], ["9−6", 3], ["10−2", 8], ["4−3", 1],
    ].map(([e, a], i) => ({ n: i + 1, e, a })) },
    { no: "2", instr: "算出算式的答案，再塗上顏色：每答4分，共32分", pts: 4, kind: "color",
      colors: [{ v: 3, name: "黃色", c: "#ffd23f" }, { v: 5, name: "紅色", c: "#ff7b7b" }, { v: 6, name: "綠色", c: "#5fd38a" }, { v: 8, name: "藍色", c: "#6aaeff" }],
      items: [["6−3", 3], ["4+2", 6], ["4+4", 8], ["9−1", 8], ["2+3", 5], ["8−3", 5], ["1+2", 3], ["10−4", 6]].map(([e, a]) => ({ e, a })) },
    { no: "3", instr: "把答案是7的算式圈起來：每個2分，共14分", pts: 2, kind: "sheep", target: 7,
      items: [["10−3", 7], ["0+5", 5], ["9−3", 6], ["8−1", 7], ["7−0", 7], ["1+7", 8], ["3+4", 7]].map(([e, a]) => ({ e, a })) },
    { no: "4", instr: "寫出算式做做看：每題6分，共36分", pts: 6, kind: "eq", group: true, pickOp: true, items: [
      { n: 1, prompt: "農場裡有4隻公雞，5隻母雞，農場裡有幾隻雞？", formula: true, parts: [4, 5], pre: "有", unit: "隻雞" },
      { n: 2, prompt: "一袋糖果有10顆，分給8位小朋友每人1顆，這袋糖果還有幾顆？", op: "-", formula: true, parts: [10, 8], pre: "還有", unit: "顆" },
      { n: 3, prompt: "衣櫥裡有5件衣服，又掛進了5件，現在衣櫥裡有幾件衣服？", formula: true, parts: [5, 5], pre: "有", unit: "件衣服" },
      // 「賣出」但問早上＋下午共賣幾個 → 加法
      { n: 4, prompt: "水果店早上賣出3個西瓜，下午賣出4個西瓜，水果店今天賣出幾個西瓜？", formula: true, parts: [3, 4], pre: "賣出", unit: "個西瓜" },
      { n: 5, prompt: "小單在義賣園遊會準備了7個玩偶，賣掉了6個，還有幾個玩偶？", op: "-", formula: true, parts: [7, 6], pre: "還有", unit: "個玩偶" },
      { n: 6, prompt: "一盤水餃有8粒，吃掉2粒，還有幾粒？", op: "-", formula: true, parts: [8, 2], pre: "還有", unit: "粒" },
    ] },
  ],
};
