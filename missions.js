// 考試範圍一律從孩子的年級取。家長查看另一位孩子時，不使用目前畫面的 WORDS / MATH。
const MISSION_STEPS = ["", "① 學一學", "② 練一練", "③ 原題卷／模擬考", "④ 錯題再練", "快速複習"];
const missionDayGap = (date, today) => Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
const missionUrl = (e, page = "") => "#/mission" + (page ? "/" + page : "") + "?e=" + encodeURIComponent(e.id);
const missionSize = p => profileGrade(p) === "g1" ? 5 : 8;

function scopeCatalog(p, subject) {
  const grade = profileGrade(p);
  if (subject === "zh") return ZH_DATA[grade].lessons;
  if (subject === "math") return MATH_DATA[grade].units;
  if (subject === "en") return GRADES[grade].data.WEEKS.filter(w => w.words.length)
    .map(w => ({ id: "week-" + w.num, title: "第" + w.num + "週", words: w.words }));
  return [];
}
function missionScopes(p, e) {
  if (e.scopes) return scopeCatalog(p, e.subject).filter(s => e.scopes.includes(s.id));
  if (e.itemId) return scopeCatalog(p, e.subject).filter(s => s.id === e.itemId);
  if (e.subject !== "en" || !e.setKey) return [];
  const data = GRADES[profileGrade(p)].data;
  const week = data.WEEKS.find(w => w.num === e.week);
  if (week?.words.length && !/midterm|final/i.test(e.label)) return [{ id: "week-" + week.num, title: "第" + week.num + "週", words: week.words }];
  const units = e.setKey.replace(/^units-/, "").split(",");
  const words = [...new Set(data.UNITS.filter(u => units.includes(u.id)).flatMap(u => u.words))];
  return words.length ? [{ id: e.setKey, title: e.label, words }] : [];
}
function missionTitle(p, e) {
  const s = missionScopes(p, e);
  return e.final || e.fallback || !s.length ? e.label : EXAM_SUBJECTS[e.subject] + " " + s.map(x => x.title).join("、");
}
function fallbackExam(p, today) {
  const weeks = GRADES[profileGrade(p)].data.WEEKS.filter(w => w.words.length);
  const week = weeks.filter(w => w.start <= today).pop() || weeks[0];
  return { id: "daily|" + today, subject: "en", week: week.num, setKey: "week-" + week.num,
    date: today, fallback: true, label: "第" + week.num + "週單字複習" };
}
function findMission(p, id, today = dayISO()) {
  if (id === "daily|" + today) return fallbackExam(p, today);
  return allExams(p, Infinity, today, true).find(e => e.id === id);
}
function missionItems(p, e) {
  return missionScopes(p, e).flatMap(s => {
    const keys = e.subject === "math" ? s.topics : e.subject === "en" ? s.words : (s.chars || s.words).map(w => w.zh);
    return keys.map(key => ({ subject: e.subject, scope: s.id, key }));
  });
}
const refId = r => [r.subject, r.scope, r.key, r.paper || "", r.seed ?? ""].join("|");
function loggedScope(row) {
  if (row[7]) return row[7];
  const params = new URLSearchParams((row[2] || "").split("?")[1]);
  return params.get("u") || params.get("l") || params.get("c") || params.get("set");
}
function withinScope(row, ref) {
  return row[1] === ref.subject && row[3] === ref.key && (ref.subject !== "math" || loggedScope(row) === ref.scope);
}
function paperKeys(e) {
  return new Set([e.key, ...(e.subject === "math" && e.itemId ? ["worksheet:" + e.itemId] : [])].filter(Boolean));
}
function missionPapers(p, e) {
  const keys = paperKeys(e);
  // 同一單元可能每週都考。舊紀錄沒有考試 id，只配給作答當天最近的同範圍考試。
  const siblings = allExams(p, Infinity, e.date, true).filter(x => x.key && x.key === e.key);
  return Object.entries(p.mockExams || {}).filter(([k]) => keys.has(k)).flatMap(([k,list]) => list.filter(r => {
    if (r.missionId) return r.missionId === e.id;
    const date = dayISO(new Date(r.at));
    return (siblings.find(x => (x.end || x.date) >= date) || siblings.at(-1))?.id === e.id;
  }).map(r => ({ ...r, key: k }))).sort((a,b) => b.at - a.at);
}
function missionState(p, e) {
  const papers = missionPapers(p, e);
  const events = Object.values(p.missionDone || {}).filter(r => r.id === e.id).sort((a,b) => b.at - a.at);
  const steps = [1,2,3,4].map(step => events.find(r => r.step === step) || (step === 3 ? papers[0] : null) || null);
  const refs = missionItems(p, e), counts = new Map();
  const add = (label, n = 1) => counts.set(label, (counts.get(label) || 0) + n);
  for (const row of p.log || []) if (row[4] === 0 && refs.some(ref => withinScope(row, ref))) add(row[3]);
  for (const key of paperKeys(e)) for (const id of p.wrongBook?.[key] || []) add(String(id));
  for (const r of Object.values(p.missionErrors || {})) if (r.paper && refs.some(x => x.subject === r.subject && x.scope === r.scope)) add(r.label || r.key);
  for (const r of papers) for (const w of r.wrong || []) add(w.split("・你寫")[0].split("・答案")[0]);
  const weak = [...counts].sort((a,b) => b[1] - a[1]).map(([key]) => key);
  return { steps, count: steps.filter(Boolean).length, mock: papers.find(r => !r.key.startsWith("worksheet:")) || null, weak };
}
function missionDone(p, e, step, day = dayISO()) {
  return p.missionDone?.[[day, e.id, step].join("/")] || null;
}
function finishMission(e, step, score = null) {
  const p = getProfile(), day = dayISO(), key = [day, e.id, step].join("/");
  p.missionDone ||= {};
  if (!p.missionDone[key]) p.stars = (p.stars || 0) + 1;
  p.missionDone[key] = { id: e.id, step, day, at: Date.now(), score };
  saveStore();
}
// 每次答錯建立新的起點；錯後第1、3、7天各提取一次，錯過一天可補做。
function reviewDue(p, today) {
  const refs = new Map();
  for (const subject of ["en","zh","math"]) {
    for (const s of scopeCatalog(p,subject)) {
      const items = missionItems(p,{ subject, scopes: [s.id] });
      for (const r of items) {
        const k = subject + "/" + r.key;
        if (!refs.has(k)) refs.set(k, []);
        refs.get(k).push(r);
      }
    }
  }
  const errors = new Map();
  for (const row of p.log || []) {
    if (row[4] !== 0) continue;
    const choices = refs.get(row[1] + "/" + row[3]) || [];
    const ref = choices.find(r => r.scope === loggedScope(row)) || (row[1] !== "math" ? choices[0] : null);
    if (ref && row[7] && p.missionErrors?.[refId(ref)]) continue;
    if (ref) errors.set(refId(ref), { ...ref, at: row[0] });
  }
  for (const [key,r] of Object.entries(p.missionErrors || {})) errors.set(key,r);
  return [...errors.values()].filter(r => {
    const age = missionDayGap(today, dayISO(new Date(r.at)));
    const round = [7,3,1].find(n => age >= n);
    const last = p.missionReviewed?.[refId(r)]?.day;
    return round && (!last || last < shiftExamDate(dayISO(new Date(r.at)),round));
  }).sort((a,b) => a.at - b.at);
}
function countdownSteps(e, today) {
  if (e.fallback) return [2];
  if (e.end && today >= e.date && today <= e.end) return [1,2];
  const gap = missionDayGap(e.date,today);
  if (gap < 0) return [];
  return gap === 0 ? [5] : gap === 1 ? [3,4] : gap === 2 ? [2] : [1,2];
}
function todayMissions(p, today = dayISO()) {
  const exams = allExams(p, Infinity, today).filter(e => !e.past && (!e.final || missionDayGap(e.date,today) <= 14) &&
    (missionScopes(p,e).length || e.key === "zh:bopo"));
  const priority = e => e.end && e.date <= today ? 3 : Math.max(0,missionDayGap(e.date,today));
  exams.sort((a,b) => priority(a) - priority(b) || Number(!!a.end) - Number(!!b.end));
  if (!exams.length) exams.push(fallbackExam(p,today));
  const cap = profileGrade(p) === "g1" ? 2 : 3;
  const plan = [];
  for (const e of exams) {
    for (const step of countdownSteps(e,today)) {
      if (e.key === "zh:bopo" && step === 1) continue;
      plan.push({ e, step });
      if (plan.length === cap) break;
    }
    if (plan.length === cap || priority(e) === 0) break;
  }
  const review = fallbackExam(p,today);
  if (!plan.some(t => [2,4,5].includes(t.step)) && reviewDue(p,today).length && plan.length < cap) plan.push({ e: review, step: 2 });
  return plan;
}
const playgroundOpen = p => todayMissions(p).every(({e,step}) => missionDone(p,e,step));

