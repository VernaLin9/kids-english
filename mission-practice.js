// 只有教學、練習檢視使用這些提示。原題卷沿用紙本題面。
const MATH_MEMORY = [
  { topics: ["addPic","subPic","compareStory","saleStory","word","twoStep"], title: "先看問什麼", tip: "合起來、又來、一共是在找全部。拿走、吃掉後問還有幾個，是在找剩下的。" },
  { topics: ["compareStory","word"], title: "多幾個", tip: "把兩排一個對一個，多出來的就是差。用大的數減小的數。" },
  { topics: ["addZero","subZero","zero"], title: "加減和0", tip: "3＋0＝3，5－0＝5。5－5＝0，全部拿走了。" },
  { topics: ["saleStory","addPic"], title: "賣出也可能要加", tip: "早上賣出3個，下午賣出4個，問共賣幾個。把兩次合起來。吃了幾個也要先看問的是全部還是剩下。" },
  { topics: ["clockRead","clockAbout","clockAfter","clockHours"], title: "先時針，再分針", tip: "短針在兩個數字中間，讀剛走過的小時。長針指4，數四個5分，是20分。" },
  { topics: ["mul2548","mulMeaning","mulWord","times","timesBlank","timesSay"], title: "每份幾個", tip: "每份幾個 × 有幾份。每盤2個、有4盤，寫2×4＝8。" },
  { topics: ["bond","word","check","vert"], title: "方框是多少", tip: "□＋18＝45。從全部的45拿走已知的18，算45－18＝27，再把27放回去檢查。" }
];
function mathKeywords(text) {
  const pieces = String(text).split(/(合起來|一共|總共|剩下|吃掉|賣掉|拿走|還有|又|共)/g);
  return el("span", {}, pieces.map((s,i) => i % 2 ? el("strong", { class: /剩下|吃掉|賣掉|拿走|還有/.test(s) ? "kw-sub" : "kw-add" }, t(s)) : t(s)));
}
function mathStudyView() {
  return /^#\/(teach\/math|mission\/(practice|review)|mathplay\/(?!exam|sheet))/.test(location.hash);
}
function storyQuestion(compare) {
  const a = rnd(1,5), b = rnd(1,5), total = a+b;
  const prompt = compare ? `小美有${total}個球，小明有${a}個球，小美比小明多幾個球？` :
    `早上賣出${a}個西瓜，下午又賣出${b}個。一共賣出幾個西瓜？`;
  return { topic: compare ? "compareStory" : "saleStory", prompt, h: 160, items: fsChoices(compare ? b : total,10)
    .map((v,i) => ({ node: FS_NUM_CARD(30+i*125,70,v), correct: v === (compare ? b : total) })) };
}
MATH_TOPICS.compareStory = { name: "比較多幾個", gen: () => storyQuestion(true) };
MATH_TOPICS.saleStory = { name: "兩次共幾個", gen: () => storyQuestion(false) };

function studyExample(ref) {
  const u = mathUnit(ref.scope), calc = u.kind === "calc";
  const q = (calc ? MATH2_TOPICS : MATH_TOPICS)[ref.key].gen();
  const c = calc && calcOf(q);
  let visual = q.visual, equation, answer;
  if (calc) {
    const steps = q.steps.map(s => s.type === "choice" ? s.options.find(o => o.ok)?.label : s.type === "num" ? String(s.answer) : "1＋5＋9＝15");
    equation = steps.join(" → ");
    const last = q.steps.at(-1);
    answer = last.type === "num" ? last.answer + (last.unit || "") : steps.at(-1);
  } else {
    visual = svg("svg", { viewBox: "0 0 400 " + q.h, class: "m-board" });
    if (q.extra) visual.append(q.extra);
    q.items.forEach(it => { if (it.correct) it.node.classList.add("tc-demo__ok"); visual.append(it.node); });
    const nums = q.prompt.match(/\d+/g)?.map(Number) || [];
    const [a,b] = nums;
    if (["addPic","saleStory","addZero","subPic","subZero","compareStory"].includes(ref.key) && nums.length >= 2) {
      const add = ["addPic","saleStory","addZero"].includes(ref.key);
      const value = add ? a+b : a-b;
      equation = `${a}${add ? "＋" : "－"}${b}＝${value}`;
      answer = ref.key === "saleStory" ? `一共賣出${value}個西瓜。` : ref.key === "compareStory" ? `小美多${value}個球。` : `答案是${value}個。`;
    } else { equation = q.tf == null ? "把每一個選項跟題目比一比。" : "逐一看圖，再判斷對不對。"; answer = q.tf == null ? "選圖中標出的答案。" : q.tf ? "對。" : "不對。"; }
  }
  if (["saleStory","compareStory"].includes(ref.key)) {
    const [a,b] = q.prompt.match(/\d+/g).map(Number);
    visual = el("div",{},el("div",{},"●".repeat(a)),el("div",{},"●".repeat(b)));
  }
  return el("div", { class: "example-card" }, el("b", {}, t("① 圈關鍵字")), mathKeywords(q.text || q.prompt),
    el("b", {}, t("② 畫圖想一想")), visual || (c ? barModel([{val:c.op === "add" ? c.a : c.a-c.b,label:"第一段"},{val:c.b,label:"第二段"}],{val:c.op === "add" ? c.a+c.b : c.a,label:"全部"},"") : t(q.hint || "在紙上畫一畫。")),
    el("b", {}, t("③ 列式或比一比")), t(equation), el("b", {}, t("④ 寫答句")), t("答：" + answer));
}
function refLabel(r) {
  if (r.label) return r.label;
  return r.subject === "math" ? (MATH_TOPICS[r.key] || MATH2_TOPICS[r.key])?.name || r.key : r.key;
}
function memoryCard(r) {
  if (r.paper) return paperMemory(r);
  if (r.subject === "math") {
    const tips = MATH_MEMORY.filter(x => x.topics.includes(r.key));
    return el("div", {}, el("strong", {}, t(refLabel(r))), tips.length ? tips.map(x => el("p", {}, mathKeywords(x.tip))) : studyExample(r));
  }
  const item = questItems(r.subject,r.scope).find(i => i.key === r.key);
  if (!item) return t(r.key);
  return el("div", {}, learnCard(item), learnTipEl(item), r.subject === "en" ? phonicsEl(item.key) : null,
    r.subject === "en" ? picReportBtn(item.key) : null);
}
function wrongRefs(p,e) {
  const scope = missionItems(p,e), keys = new Set(scope.map(r => r.subject + "/" + r.scope));
  const rows = [...(p.log || [])].reverse().filter(row => row[4] === 0);
  const out = Object.values(p.missionErrors || {}).filter(r => keys.has(r.subject + "/" + r.scope))
    .sort((a,b) => b.at-a.at);
  for (const row of rows) {
    const r = scope.find(ref => withinScope(row,ref));
    if (r && !out.some(x => x.key === r.key && x.scope === r.scope)) out.push(r);
  }
  return out;
}
function interleaveRefs(refs) {
  const groups = new Map();
  for (const r of shuffle(refs)) {
    if (!groups.has(r.scope)) groups.set(r.scope,[]);
    groups.get(r.scope).push(r);
  }
  const out = [];
  while (out.length < refs.length) for (const group of groups.values()) if (group.length) out.push(group.shift());
  return out;
}
function roundRefs(p,e,step,today = dayISO()) {
  const size = missionSize(p), items = missionItems(p,e), weak = wrongRefs(p,e);
  if (step === 4) return weak.slice(0,size);
  if (!items.length) return [];
  const plan = [], seen = new Set();
  const push = r => { if (r && !seen.has(refId(r)) && plan.length < size) { plan.push(r); seen.add(refId(r)); } };
  // 先回想錯題，保留位置給舊週與期末範圍。這些題也算在同一回合內。
  weak.slice(0,2).forEach(push);
  reviewDue(p,today).slice(0,2).forEach(push);
  const finals = allExams(p,14,today).filter(x => x.final && !x.past && missionDayGap(x.date,today) <= 14);
  if (finals.length) {
    const pool = interleaveRefs(finals.flatMap(f => missionItems(p,f)));
    pool.slice(0,2).forEach(push);
  }
  if (e.subject === "en" && !e.final) {
    const w = e.week || Number(e.scopes?.[0]?.split("-")[1]);
    const old = scopeCatalog(p,"en").filter(s => Number(s.id.slice(5)) < w)
      .flatMap(s => s.words.filter(k => !items.some(r => r.key === k)).map(key => ({ subject:"en", scope:s.id, key })));
    shuffle(old).slice(0,profileGrade(p) === "g1" ? 1 : 2).forEach(push);
  }
  interleaveRefs(items).forEach(push);
  while (plan.length < size) plan.push(...interleaveRefs(items).slice(0,size-plan.length));
  return plan;
}
let missionAnswerScope = null;
function rememberAttempt(p,ref,correct) {
  const id = refId(ref);
  if (!correct) {
    p.missionErrors ||= {};
    p.missionErrors[id] = { ...ref, at: Date.now() };
  } else {
    p.missionReviewed ||= {};
    p.missionReviewed[id] = { day: dayISO(), at: Date.now() };
  }
  saveStore();
}
function renderRound(e,step) {
  const p = getProfile(), refs = roundRefs(p,e,step), seen = new Set();
  const header = renderHeader(MISSION_STEPS[step], { back: missionUrl(e) });
  const app = el("main", { class:"app mission-round" });
  const root = el("div",{},header,app);
  let i = 0, score = 0;
  const finish = () => {
    finishMission(e,step,refs.length ? Math.round(score*100/refs.length) : null);
    app.replaceChildren(t(refs.length ? `第一次就答對${score}／${refs.length}題　⭐` : "全部答對，沒有錯題需要再練！"),
      missionButton("回今天的任務","#/"), missionButton("看考前任務",missionUrl(e)));
  };
  function show() {
    if (i === refs.length) return finish();
    const ref = refs[i], box = el("div",{}), help = el("div",{}), actions = el("div",{});
    const index = i;
    $(".header__progress",header).textContent = (i+1) + "/" + refs.length;
    app.replaceChildren(help,box,actions);
    document.body.classList.toggle("zh-v",ref.subject === "zh");
    missionAnswerScope = ref.scope;
    const done = first => {
      if (index !== i || actions.childElementCount || !app.isConnected) return;
      if (first) score++;
      rememberAttempt(getProfile(),ref,first);
      actions.append(el("button",{ class:"btn btn--accent btn--full", onclick: () => { i++; show(); window.scrollTo(0,0); } },t(i+1 === refs.length ? "完成" : "下一題")));
    };
    if (ref.paper) return mountPaperRef(ref,box,done);
    if (ref.subject === "math") {
      const u = mathUnit(ref.scope), calc = u.kind === "calc";
      const q = (calc ? MATH2_TOPICS : MATH_TOPICS)[ref.key].gen();
      const first = !seen.has(ref.key);
      if (first) {
        seen.add(ref.key);
        const example = el("details",{},el("summary",{},t("👀 看示範")));
        example.addEventListener("toggle",() => { if (example.open && example.childElementCount === 1) example.append(studyExample(ref)); });
        help.append(example);
      }
      if (calc) mountMath2Q(q,box,missed => done(!missed));
      else mountMathQ(q,box,done,ref.key);
    } else {
      const items = questItems(ref.subject,ref.scope), item = items.find(i => i.key === ref.key);
      mountChoiceCard(item,items,ref.subject,box,done,null,true);
    }
  }
  if (refs.length) show();
  else if (step === 4 && missionState(p,e).steps[2]?.score === 100)
    app.append(t("這次全對！"),el("button",{ class:"btn",onclick:finish },t("完成檢查")));
  else app.append(t("還沒有可以再練的錯題。先做一次練習或交卷。"),missionButton("回考前任務",missionUrl(e)));
  return root;
}


function paperShuffle(seed) {
  return list => {
    const a = [...list];
    for (let i = a.length-1; i > 0; i--) {
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  };
}
function savePaperErrors(u,sheet,blanks,seed) {
  const p = getProfile();
  p.missionErrors ||= {};
  for (const sec of sheet.sections) {
    blanks.filter(b => b.sec === sec.no).forEach((b,index) => {
      if (b.ok) return;
      const it = sec.items?.[index];
      const label = (sec.kind === "eq" && sec.group && it?.prompt) || (["calc","color","sheep"].includes(sec.kind) && it?.e) || "第"+sec.no+"大題第"+(index+1)+"格";
      const ref = { subject:"math", scope:u.id, paper:"fill", seed, sec:sec.no, index, key:sec.no+"-"+index, label };
      p.missionErrors[refId(ref)] = { ...ref, at:Date.now() };
    });
  }
}
function mountPaperRef(ref,box,done) {
  const review = { ref,done };
  const view = ref.paper === "fill" ? renderFillSheet(mathUnit(ref.scope),false,review) : renderMathSheet(ref.scope,false,review);
  box.replaceChildren(view);
}
function paperRefControls(body, blanks, {ref,done}) {
  const target = blanks[ref.index], status = el("div",{role:"status"});
  const node = target.node;
  body.querySelectorAll(".ws-howto,.ws-sec:empty").forEach(n => n.remove());
  if (node) {
    node.classList.add("review-target");
    body.querySelectorAll(".ws-q,.fs-calc__q,.fs-sheep,.fs-bug__seg").forEach(n => {
      if (!n.contains(node) && !node.contains(n)) n.hidden = true;
    });
  }
  let missed = false;
  const check = el("button",{ class:"btn btn--full", onclick:() => {
    if (target.get() == null) { status.replaceChildren(t("先寫答案")); return; }
    const ok = target.check ? target.check() : target.get() === target.ans;
    if (ok) { check.disabled = true; status.replaceChildren(t("答對了！")); done(!missed); }
    else { missed = true; status.replaceChildren(t("再看一次，改好再檢查。")); buzzWrong(); }
  } },t("檢查答案"));
  return el("div",{class:"ws fs"},t(ref.label),body,check,status);
}

function paperMemory(ref) {
  if (ref.paper === "figure") {
    const sec = SHEETS[ref.scope]?.sections.find(s => ref.key.startsWith(s.no+"-"));
    const q = sec?.qs.find(q => sec.no+"-"+q.n === ref.key);
    return el("div",{},t(ref.label),t(q?.prompt || sec?.instr || ""),t(q?.hint || "對齊一端，再比較。"));
  }
  const source = FILL_SHEETS[ref.scope];
  const sec = (ref.seed ? fsShuffled(source,paperShuffle(ref.seed)) : source).sections.find(s => s.no === ref.sec);
  const it = sec.items?.[ref.index];
  let tip = sec.instr;
  if (sec.kind === "eq" && sec.group) {
    const minus = (it.op || sec.op) === "-";
    tip = it.parts[0]+(minus ? "－" : "＋")+it.parts[1]+"＝"+(minus ? it.parts[0]-it.parts[1] : it.parts[0]+it.parts[1]);
  } else if (["calc","color","sheep"].includes(sec.kind)) tip = it.e+"＝"+it.a;
  return el("div",{},el("strong",{},t(ref.label)),el("p",{},mathKeywords(tip)));
}
