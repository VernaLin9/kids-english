const missionButton = (label,hash,attrs = {}) => el("button",{ class:"btn",onclick:() => navigate(hash),...attrs },t(label));
function activeMission() {
  const { query } = parseHash();
  const id = query.mission || (parseHash().path[1] === "paper" ? query.e : null);
  return id && findMission(getProfile(),id);
}
function lessonSlice(items,limit = 4) {
  const e = activeMission();
  if (!e || items.length <= limit) return items;
  const day = Math.floor(Date.parse(dayISO())/86400000);
  return Array.from({length:limit},(_,i) => items[(day*limit+i)%items.length]);
}
function missionWhen(e,today = dayISO()) {
  if (e.fallback) return "今天";
  if (e.end) return examDateLabel(e.date) + "～" + examDateLabel(e.end) + " 考試週";
  const d = missionDayGap(e.date,today);
  return d < 0 ? "已考完" : d === 0 ? "今天考" : d === 1 ? "明天考" : d+"天後考";
}
function missionMeter(state) {
  return el("div",{class:"mission-meter",role:"img","aria-label":"完成"+state.count+"/4步"},
    state.steps.map((r,i) => el("span",{class:r ? "done" : ""},r ? "✓" : "①②③④"[i])));
}
function agendaExams(p,today = dayISO()) {
  return allExams(p,6,today);
}
function renderExamAgenda(p) {
  const list = agendaExams(p), section = el("section",{class:"mission-panel"},el("h2",{},t("📅 這週要考")));
  const row = e => el("button",{class:"mission-agenda-row","data-subject":e.subject,onclick:() => navigate(missionUrl(e))},
    el("span",{},el("small",{},t(e.past ? "✓ "+examDateLabel(e.date) : e.final ? missionWhen(e) : examDateLabel(e.date))),el("strong",{},t(e.label))),missionMeter(missionState(p,e)));
  section.append(...list.slice(0,3).map(row));
  if (list.length > 3) section.append(el("details",{},el("summary",{},t("還有"+(list.length-3)+"個考試")),list.slice(3).map(row)));
  if (!list.length) section.append(t("這週沒有排定考試"));
  return section;
}
function taskLabel(p,e,step) {
  if (step === 2) return MISSION_STEPS[2]+" "+missionSize(p)+"題";
  if (step === 5) return "📌 快速複習 5分鐘";
  if (step === 1 && e.subject === "en") return MISSION_STEPS[1]+" "+Math.min(4,missionItems(p,e).length)+"個字";
  return MISSION_STEPS[step];
}
function stepHash(p,e,step) {
  const scopes = missionScopes(p,e), s = scopes[Math.floor(Date.parse(dayISO())/86400000) % Math.max(1,scopes.length)];
  const tag = "&mission="+encodeURIComponent(e.id);
  if (step === 5) return missionUrl(e,"quick");
  if (!s && e.key === "zh:bopo" && step === 3) return "#/bopo/exam?mission="+encodeURIComponent(e.id);
  if (!s) return missionUrl(e);
  if (step === 1) {
    const param = { en:"set",zh:"l",math:"u" }[e.subject];
    return "#/teach/"+e.subject+"?"+param+"="+encodeURIComponent(s.id)+tag;
  }
  if (step === 2 || step === 4) return missionUrl(e,step === 2 ? "practice" : "review");
  if (e.final || e.bound || e.scopes?.length > 1 || e.subject === "zh" && !s.chars) return missionUrl(e,"paper");
  if (e.subject === "math") return "#/mathplay/exam?u="+s.id+tag;
  if (e.subject === "en") return "#/play/mock?set="+encodeURIComponent(e.setKey || s.id)+tag;
  return (e.hash?.startsWith("#/dictation") ? e.hash : "#/zhplay/exam?l="+s.id)+tag;
}
function renderHome(locked = false) {
  const p = getProfile(), plan = todayMissions(p), ready = playgroundOpen(p);
  const header = renderHeader(STORE.active,{back:null,progress:"⭐ "+(p.stars || 0)});
  const name = $(".header__title",header);
  name.replaceChildren(missionButton(STORE.active,"#/profile",{class:"kid-name"}));
  const tasks = el("section",{class:"mission-panel today-tasks"},el("h1",{},t("🎯 今天的任務")),
    el("small",{},t(plan.every(x => x.step === 5) ? "約5分鐘" : profileGrade(p) === "g1" ? "約10分鐘" : "約15分鐘")),
    plan.map(({e,step}) => {
      const done = missionDone(p,e,step);
      return el("article",{class:"today-task","data-subject":e.subject},
        el("small",{},t(missionWhen(e)+"・"+missionTitle(p,e))),
        missionButton((done ? "✓ " : "")+taskLabel(p,e,step), stepHash(p,e,step),{class:"task-action"}));
    }));
  if (ready) tasks.append(missionButton("🎉 今天完成！去遊樂場玩","#/games",{class:"btn reward-btn"}));
  const app = el("main",{class:"app mission-home "+profileGrade(p)},examResumeCard(),tasks,renderExamAgenda(p),
    el("nav",{class:"subject-links"},["en","zh","math"].map(s => missionButton(EXAM_SUBJECTS[s],"#/subject/"+s,{"data-subject":s}))),
    ready ? null : el("button",{class:"btn playground-btn",onclick:() => { tasks.scrollIntoView({block:"start"}); }},t("🔒 遊樂場・完成今天的任務解鎖")),
    locked && !ready ? el("div",{role:"status"},t("完成上面的任務，就可以玩遊戲。")) : null);
  return el("div",{},header,app);
}
function cardStack(refs,limit,onFinish) {
  const deck = refs.slice(0,limit), root = el("section",{class:"mission-panel memory-stack"}); let i = 0;
  function show() {
    const r = deck[i];
    root.replaceChildren(el("h2",{},t("📌 記法卡")),t((i+1)+"／"+deck.length),memoryCard(r),
      el("div",{class:"mission-nav"},
        el("button",{class:"btn",disabled:i===0,onclick:() => { i--; show(); }},t("上一張")),
        el("button",{class:"btn",disabled:i===deck.length-1 && !onFinish,onclick:() => {
          if (i+1 < deck.length) { i++; show(); } else onFinish();
        }},t(i+1 === deck.length && onFinish ? "看完了" : "下一張"))));
  }
  if (deck.length) show(); else root.append(t("還沒有這次範圍的記法卡。"));
  return root;
}
function renderMissionRoute(page,query) {
  const p = getProfile(), e = findMission(p,query.e);
  if (!e) return renderEmpty("#/","找不到這次考試");
  if (page === "practice" || page === "review") return renderRound(e,page === "review" ? 4 : 2);
  if (page === "paper") return combinedPaper(p,e);
  const state = missionState(p,e), refs = missionItems(p,e);
  const header = renderHeader(missionTitle(p,e),{back:page ? missionUrl(e) : "#/",progress:state.count+"/4"});
  const app = el("main",{class:"app mission-detail","data-subject":e.subject},el("h1",{},t(missionWhen(e))));
  if (page === "quick") {
    const missed = wrongRefs(p,e);
    const deck = [...new Map([...missed,...refs].map(r => [refId(r),r])).values()];
    app.append(cardStack(deck,5,() => { finishMission(e,5); navigate("#/"); }));
  } else {
    if (!refs.length) app.append(t("這次考試還沒有對到教材。請家長在設定選擇範圍。"),e.hash ? missionButton("打開原本的複習頁",e.hash) : "");
    const steps = el("div",{class:"mission-steps"});
    MISSION_STEPS.slice(1,5).forEach((label,i) => {
      const result = state.steps[i];
      steps.append(el("article",{class:"mission-panel"},el("small",{},t(result ? "✓ 已完成"+(result.score == null ? "" : "・"+result.score+"分") : "還沒完成")),
        missionButton(label,stepHash(p,e,i+1),{class:"task-action",disabled:!refs.length && !(e.key === "zh:bopo" && i === 2)})));
    });
    app.append(steps);
    if (e.subject === "math" && e.itemId && (FILL_SHEETS[e.itemId] || SHEETS[e.itemId]))
      app.append(missionButton("📄 寫原題卷","#/mathplay/sheet?u="+e.itemId+"&mission="+encodeURIComponent(e.id)));
    if (refs.length) app.append(cardStack(refs,refs.length));
  }
  return el("div",{},header,app);
}
function combinedPaper(p,e) {
  const refs = interleaveRefs(missionItems(p,e)).slice(0,10);
  if (!refs.length) return renderEmpty(missionUrl(e),"還沒有選擇範圍");
  const questions = refs.map(ref => {
    if (ref.subject !== "math") {
      const pool = questItems(ref.subject,ref.scope), item = pool.find(x => x.key === ref.key);
      const q = learnQuestion(item,pool,ref.subject,true);
      return {prompt:q.prompt,say:q.say,listen:q.listen,options:q.options.map(o => ({ok:o.ok,label:o.node,text:o.node.textContent})),
        review:ref.key,tip:learnTip(item),rec:ok => ref.subject === "en" ? recordWord(ref.key,ok) : recordZh(ref.key,ok)};
    }
    const unit = mathUnit(ref.scope);
    const q = (unit.kind === "calc" ? MATH2_TOPICS : MATH_TOPICS)[ref.key].gen();
    let prompt,options;
    if (q.steps) {
      const s = q.steps[0];
      prompt = el("div",{},t(q.text),q.visual,t(s.label || ""));
      if (s.type === "choice") options = s.options;
      else if (s.type === "num") options = shuffle([s.answer,s.answer+1,s.answer+2]).map(n => ({label:String(n),ok:n===s.answer}));
      else options = [{label:"1、5、9",ok:true},{label:"3、4、9",ok:false},{label:"2、4、7",ok:false}];
    } else {
      const board = svg("svg",{viewBox:"0 0 400 "+q.h,class:"m-board"});
      if (q.extra) board.append(q.extra);
      q.items.forEach((it,i) => { board.append(it.node); const b=it.node.bbox;
        board.append(svg("text",{x:b.x+b.w/2,y:b.y+16,"text-anchor":"middle"},document.createTextNode(String(i+1)))); });
      prompt = el("div",{},t(q.prompt),board);
      options = q.tf == null ? q.items.map((it,i) => ({label:String(i+1),ok:it.correct})) : [true,false].map(v => ({label:v ? "對" : "不對",ok:v===q.tf}));
    }
    return { prompt,say:() => speakZh(q.text || q.prompt),options:options.map(o => ({...o,text:o.label})),review:q.text || q.prompt,
      tip:q.hint || "再看一次題目的圖。",rec:ok => { missionAnswerScope = ref.scope; recordMath(ref.key,ok); } };
  });
  return renderChoiceExam({title:missionTitle(p,e)+"・模擬考",back:missionUrl(e),key:e.key || "final:"+e.id,percent:true,
    practiceHash:missionUrl(e,"practice"),retryHash:missionUrl(e,"paper"),sections:[{no:"一",name:"範圍混合題",pts:1,qs:questions}]});
}

