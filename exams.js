// 課表只給考試週的英文考試保留起訖日，聯絡簿確認後才換成確定日期。
const EXAM_SUBJECTS = { en: "英文", zh: "國語", math: "數學", school: "學校" };
function shiftExamDate(iso, days) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  return dayISO(d);
}
function examDateLabel(iso) {
  const d = new Date(iso + "T12:00:00");
  return `${d.getMonth()+1}/${d.getDate()}(${"日一二三四五六"[d.getDay()]})`;
}
function englishExam(week, units) {
  if (!/quiz|midterm|final|exam/i.test(week.progress)) return null;
  const m = week.progress.match(/Unit\s*(\d+)(?:\s*-\s*(\d+))?/i);
  const ids = m ? units.filter(u => {
    const n = Number(u.id.replace(/^unit-/, ""));
    return n >= +m[1] && n <= +(m[2] || m[1]);
  }).map(u => u.id) : [];
  const setKey = ids.length ? "units-" + ids.join(",") : "week-" + week.num;
  return { date: week.start, end: week.end, subject: "en", label: week.progress, setKey,
    hash: "#/play/mock?set=" + encodeURIComponent(setKey), key: "en:" + setKey, go: "模擬小考" };
}
function notebookMatch(exam, grade, schedule) {
  const { label, subject, date } = exam;
  if (subject === "math" && /小\s*A/i.test(label)) {
    const m = label.match(/(?:p\.?\s*|第)(\d+)\s*[.、，,～~\-至]\s*(\d+)/i);
    const u = m && MATH_DATA[grade]?.units.find(u => u.sheetLabel?.includes(`第${m[1]}、${m[2]}頁`));
    if (u) return { itemId: u.id, key: "math:" + u.id, hash: "#/mathplay/sheet?u=" + u.id, go: "寫原題卷" };
  }
  const words = s => s.toLowerCase().replace(/[\s()（）]/g, "");
  const exact = schedule.find(e => e.subject === subject && date >= e.date && date <= (e.end || e.date) &&
    (words(label).includes(words(e.label)) || (subject === "en" && /(?:unit|quiz)\s*\d+/ig.test(label) &&
      (label.match(/(?:unit|quiz)\s*\d+/ig) || []).every(part => (e.label.toLowerCase().match(/(?:unit|quiz)\s*\d+/ig) || []).map(words).includes(words(part))))));
  return exact || {};
}
function allExams(profile, days = 14, today = dayISO()) {
  const grade = profileGrade(profile), en = GRADES[grade].data, zh = ZH_DATA[grade];
  const entries = en.WEEKS.map(w => englishExam(w, en.UNITS)).filter(Boolean);
  for (const l of zh?.lessons || []) if (l.exam) {
    const e = l.exam, hash = e.hash || (e.mode === "lesson" ? "#/zh/" + l.id : `#/zhplay/${e.mode}?l=${l.id}`);
    entries.push({ ...e, label: e.label.includes(l.title) ? e.label : l.title + "・" + e.label,
      subject: "zh", itemId: l.id, hash, key: (hash.startsWith("#/dictation") ? "dict:" : "zh:") + l.id });
  }
  for (const u of MATH_DATA[grade]?.units || []) if (u.exam) entries.push({ ...u.exam, subject: "math", itemId: u.id,
    key: "math:" + u.id, hash: `#/mathplay/${u.exam.mode}?u=${u.id}`, go: u.exam.mode === "exam" ? "模擬小考" : "寫原題卷" });
  for (const e of zh?.exams || []) entries.push({ ...e, subject: e.subject === "注音" ? "zh" : "school",
    key: e.hash.startsWith("#/bopo") ? "zh:bopo" : null });
  const schedule = entries.slice();
  for (const note of Object.values(profile?.notebook || {})) {
    if (note.deleted) continue;
    for (const e of note.exams || []) {
      const match = notebookMatch(e, grade, schedule);
      const existing = entries.find(x => e.date >= x.date && e.date <= (x.end || x.date) && x.subject === e.subject &&
        ((match.key && x.key === match.key) || (match.hash && x.hash === match.hash) || x.label === e.label));
      if (existing) Object.assign(existing, match, e, { end: null });
      else entries.push({ ...match, ...e, end: null });
    }
  }
  const start = shiftExamDate(today, -3), end = Number.isFinite(days) ? shiftExamDate(today, days) : "9999-12-31";
  return entries.filter(e => (e.end || e.date) >= start && e.date <= end)
    .sort((a,b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label))
    .map(e => {
      const scores = profile?.mockExams?.[e.key] || [];
      const last = scores.reduce((best, r) => !best || r.at > best.at ? r : best, null);
      return { ...e, past: (e.end || e.date) < today, score: last?.score ?? null };
    });
}
function nextExam() {
  const e = allExams(getProfile(), Infinity).find(e => e.setKey && !e.past);
  return e && { ...e, title: e.label };
}
function renderExamAgenda(profile) {
  const exams = allExams(profile);
  return el("section", { class: "exam-agenda" }, el("h1", {}, t("📅 這週要考")),
    exams.length ? exams.map(e => el("div", { class: "agenda-row", "data-subject": e.subject },
      el("div", {}, el("div", { class: "agenda-meta" }, t((e.past ? "✓ " : "") + examDateLabel(e.date) +
        (e.end ? "～" + examDateLabel(e.end) + " 考試週" : "")), el("b", {}, t(EXAM_SUBJECTS[e.subject]))),
        el("strong", {}, t(e.label)), e.past ? el("div", {}, t(e.score == null ? "還沒有模擬考分數" : `上次模擬考${e.score}分`)) : null),
      e.hash ? el("button", { class: "btn agenda-go", onclick: () => navigate(e.hash) }, t(e.go || "去練習")) : el("span", {}, t("提醒"))))
    : el("p", {}, t("接下來兩週沒有排定考試。")));
}
