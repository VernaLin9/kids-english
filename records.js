// 舊資料有 parts(大題分數)，聽寫的 parts 則是 [答對數, 總數]。
function recordInfo(key, profile) {
  const [kind, ...rest] = key.split(":"), id = rest.join(":");
  const grade = profileGrade(profile);
  const paper = MID_PAPERS[id], unit = MATH_DATA[grade]?.units.find(u => u.id === id);
  const lesson = ZH_DATA[grade]?.lessons.find(l => l.id === id);
  if (kind === "math" || kind === "worksheet" && unit) return { subject: "math", title: (unit?.title || id) + (kind === "worksheet" ? "・原題卷" : "") };
  if (kind === "zh" || kind === "dict") return { subject: "zh", title: id === "bopo" ? "注音大會考" : (lesson?.title || id) + (kind === "dict" ? "・紙上聽寫" : "") };
  if (kind === "en") {
    const units = GRADES[grade].data.UNITS;
    const title = id.startsWith("units-") ? id.slice(6).split(",").map(k => units.find(u => u.id === k)?.name || k).join("、") :
      id.replace(/^week-(\d+)$/, "第$1週單字");
    return { subject: "en", title };
  }
  if (["mid", "sheet", "worksheet"].includes(kind)) {
    const generated = { zh10drill: "錯的加強訓練", zh10mix: "類似考題混合考" };
    return { subject: /數學/.test(paper?.title || "") || /^g\dm/.test(id) ? "math" : "zh",
      title: (paper?.title || generated[id] || id) + (kind === "mid" ? "・期中複習" : kind === "worksheet" ? "・原卷練習" : "・原卷模擬考") };
  }
  return { subject: "school", title: key };
}
function examRecords(p) {
  const records = [];
  for (const [key, list] of Object.entries(p.mockExams || {})) {
    const sorted = [...list].sort((a,b) => a.at - b.at);
    sorted.forEach((r,i) => records.push({ ...recordInfo(key,p), ...r, key, diff: i ? r.score - sorted[i-1].score : null }));
  }
  return records.sort((a,b) => b.at - a.at);
}
function parentPage(title) {
  const app = el("main", { class: "app parent-work" });
  const root = el("div", { "data-nobopo": "" }, el("header", { class: "header" },
    el("button", { class: "header__back", "aria-label": "回家長模式", onclick: () => navigate("#/parent") }, "←"),
    el("div", { class: "header__title" }, title)), app);
  return { root, app };
}
function recordsButton(name) {
  return el("button", { class: "btn btn--full", onclick: () => navigate("#/parent/records?k=" + encodeURIComponent(name || "")) }, "📊 考試紀錄");
}
function renderParentRecords(name, filter = "all") {
  const { root, app } = parentPage("📊 考試紀錄");
  const names = Object.keys(STORE.profiles);
  if (!names.length) { app.append("先在家長模式新增小孩。"); return root; }
  if (!names.includes(name)) name = names.includes(STORE.active) ? STORE.active : names[0];
  const go = (kid, s) => navigate("#/parent/records?k=" + encodeURIComponent(kid) + "&s=" + s);
  const kid = el("select", { onchange: e => go(e.target.value, filter) }, names.map(n => el("option", { value:n, selected:n===name }, n)));
  const subjects = { all: "全部", en: "英文", zh: "國語", math: "數學" };
  app.append(el("div", { class: "parent-fields" }, el("label", {}, "小孩", kid), el("label", {}, "科目",
    el("select", { onchange: e => go(name, e.target.value) }, Object.entries(subjects).map(([s,label]) => el("option", { value:s, selected:s===filter }, label))))));
  app.append(schoolRecords(name,filter));
  const records = examRecords(STORE.profiles[name]).filter(r => filter === "all" || r.subject === filter);
  if (!records.length) app.append(el("p", {}, "還沒有考試紀錄。"));
  let lastWeek;
  for (const r of records) {
    const date = new Date(r.at), iso = dayISO(date), week = shiftExamDate(iso, -((date.getDay()+6)%7));
    if (week !== lastWeek) { app.append(el("h2", {}, week + " ～ " + shiftExamDate(week,6))); lastWeek = week; }
    const diff = r.diff === null ? "首次紀錄" : r.diff === 0 ? "與上次同分" : r.diff > 0 ? `進步${r.diff}分` : `退步${-r.diff}分`;
    const details = el("details", { class: "parent-entry" }, el("summary", {},
      el("strong", {}, EXAM_SUBJECTS[r.subject] + "・" + r.title),
      el("span", {}, iso + " " + LOG_HM(r.at) + "　" + r.score + "分　" + (r.secs == null ? "未記用時" : mockTime(r.secs)) + "　" + diff)));
    if (r.sections) r.sections.forEach(row => details.append(el("p", {}, `第${row.no}大題　${row.got}/${row.max}`)));
    else if (r.key.startsWith("dict:") && r.parts?.length === 2) details.append(el("p", {}, `寫對${r.parts[0]}樣，共${r.parts[1]}樣`));
    else (r.parts || []).forEach((n,i) => details.append(el("p", {}, `第${i+1}大題　${n}`)));
    if (r.wrong?.length) details.append(el("ul", {}, r.wrong.map(w => el("li", {}, w))));
    else details.append(el("p", {}, r.wrong ? "全部答對" : "舊紀錄沒有細節"));
    app.append(details);
  }
  return root;
}
