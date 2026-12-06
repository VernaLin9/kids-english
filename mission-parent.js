function goKidReview(name,e) {
  parentSession = false;
  const hash = missionUrl(e,"review");
  if (STORE.active === name && profileGrade() === CURRENT_GRADE) return navigate(hash);
  STORE.active = name;
  saveStore(name);
  location.hash = hash;
  if (profileGrade() !== CURRENT_GRADE) location.reload();
}
function renderParentDashboard() {
  const {root,app} = parentPage("👪 家長模式");
  const header = root.querySelector("header");
  const exit = el("button",{class:"header__back","aria-label":"離開家長模式",onclick:() => { parentSession = false; navigate("#/"); }},"←");
  header.firstElementChild.replaceWith(exit);
  for (const [name,p] of Object.entries(STORE.profiles)) {
    const list = agendaExams(p), next = list.filter(e => !e.past && missionDayGap(e.date,dayISO()) <= 6);
    const card = el("section",{class:"mission-panel kid-readiness"},el("h2",{},name),el("strong",{},"這週要考"+next.length+"個"));
    for (const e of list) {
      const state = missionState(p,e);
      const labels = state.weak.slice(0,3).map(k => refLabel({subject:e.subject,key:k}));
      card.append(el("article",{"data-subject":e.subject},el("b",{},e.label),el("small",{},missionWhen(e)),
        missionMeter(state),el("div",{},"完成"+state.count+"/4步・最近模擬考 "+(state.mock ? state.mock.score+"分" : "尚無分數")),
        el("div",{},labels.length ? "再練這些："+labels.join("、") : "目前沒有錯題紀錄"),
        el("button",{class:"btn",onclick:() => goKidReview(name,e)},"再加強"),
        e.past ? schoolScoreField(name,e) : null));
    }
    app.append(card);
  }
  if (!Object.keys(STORE.profiles).length) app.append(el("p",{},"到設定新增第一位小孩。"));
  const count = picReportList().filter(r => !r.fixed).length;
  app.append(el("nav",{class:"parent-tools"},recordsButton(STORE.active),missionButton("📒 聯絡簿","#/parent/notebook"),
    missionButton("🚩 圖示回報"+(count ? " ("+count+")" : ""),"#/parent/picreports"),missionButton("⚙️ 設定","#/parent/settings")));
  return root;
}
function schoolScoreField(name,e) {
  const p = STORE.profiles[name], saved = p.schoolScores?.[e.id]?.score;
  const input = el("input",{type:"number",min:0,max:100,step:"any",value:saved ?? "",placeholder:"選填","aria-label":e.label+"學校實際分數"});
  const msg = el("small",{role:"status"});
  const save = () => {
    if (!input.reportValidity()) return;
    const profile = STORE.profiles[name];
    profile.schoolScores ||= {};
    profile.schoolScores[e.id] = {score:input.value === "" ? null : input.valueAsNumber,at:Date.now(),date:e.date,label:e.label,subject:e.subject};
    saveStore(name); msg.textContent = "已儲存";
  };
  return el("div",{class:"school-score"},el("label",{},"學校實際分數 ",input),el("button",{class:"btn",onclick:save},"儲存"),msg);
}
function schoolRecords(name,subject) {
  const p = STORE.profiles[name], list = allExams(p,0,dayISO(),true).filter(e => e.past && (subject === "all" || subject === e.subject)).reverse();
  const section = el("details",{class:"parent-entry"},el("summary",{},"學校實際分數與模擬考 ("+list.length+")"));
  for (const e of list) {
    const mock = missionState(p,e).mock;
    section.append(el("article",{class:"score-row"},el("strong",{},examDateLabel(e.date)+" "+e.label),
      el("div",{},"最近模擬考 "+(mock ? mock.score+"分" : "尚無分數")),schoolScoreField(name,e)));
  }
  return section;
}
function scopeChecks(p,subject,selected) {
  return el("fieldset",{class:"scope-checks"},el("legend",{},"考試範圍"),scopeCatalog(p,subject).map(s =>
    el("label",{},el("input",{type:"checkbox",value:s.id,checked:selected.includes(s.id)}),s.title)));
}
function finalExamSettings(name) {
  const p = STORE.profiles[name], grade = profileGrade(p), today = dayISO();
  const wrap = el("details",{class:"parent-entry"},el("summary",{},name+"・期末考日期與範圍"),
    el("p",{},"期末考推估約1/12～1/16。依學校通知填日期，考前14天開始複習。"));
  for (const subject of ["en","zh","math"]) {
    const current = Object.entries(p.finalExams || {}).find(([,f]) => f.grade === grade && f.subject === subject && f.date >= today);
    const date = el("input",{type:"date",value:current?.[1].date || ""});
    const checks = scopeChecks(p,subject,current?.[1].scopes || []);
    const msg = el("div",{role:"status"});
    wrap.append(el("details",{},el("summary",{},EXAM_SUBJECTS[subject]),el("label",{},"考試日期 ",date),checks,
      el("button",{class:"btn",onclick:() => {
        const scopes = [...checks.querySelectorAll(":checked")].map(n => n.value);
        if (!date.value || !scopes.length) { msg.textContent = "請填日期，並勾選至少一個範圍。"; return; }
        const child = STORE.profiles[name];
        const id = current?.[0] || [grade,subject,"final",date.value].join("|");
        child.finalExams ||= {};
        child.finalExams[id] = {grade,subject,date:date.value,scopes,at:Date.now()};
        saveStore(name); route();
      }},"儲存期末考"),
      current ? el("button",{class:"btn",onclick:() => {
        if (!confirm("取消這次期末考設定？")) return;
        STORE.profiles[name].finalExams[current[0]] = {...current[1],date:"",at:Date.now()};
        saveStore(name); route();
      }},"取消這次設定") : null,msg));
  }
  return wrap;
}
function unmatchedSettings(name) {
  const p = STORE.profiles[name];
  const unmatched = allExams(p,Infinity).filter(e => !e.past && (!missionScopes(p,e).length || e.bound));
  if (!unmatched.length) return null;
  return el("details",{class:"parent-entry"},el("summary",{},name+"・聯絡簿考試範圍"),unmatched.map(e => {
    const select = el("select",{});
    for (const subject of ["en","zh","math"]) for (const s of scopeCatalog(p,subject))
      select.append(el("option",{value:subject+"/"+s.id,selected:e.subject === subject && e.scopes?.includes(s.id)},EXAM_SUBJECTS[subject]+" "+s.title));
    return el("div",{},el("p",{},e.date+" "+e.label),select,el("button",{class:"btn",onclick:() => {
      const [subject,id] = select.value.split("/");
      const child = STORE.profiles[name]; child.examBindings ||= {};
      child.examBindings[e.id] = {subject,scopes:[id],at:Date.now()}; saveStore(name); route();
    }},"套用範圍"));
  }));
}

