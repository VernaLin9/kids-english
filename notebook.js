// 日期以通知當天為準，週一開週。缺日期留空，請家長補上。
function notebookDate(line, base) {
  const m = line.match(/(?:(\d{4})[/-])?(\d{1,2})[/-](\d{1,2})(?!\d)/);
  if (m) {
    let year = Number(m[1] || base.slice(0,4));
    if (!m[1] && base.slice(5,7) === "12" && +m[2] === 1) year++;
    const d = new Date(year, +m[2]-1, +m[3], 12);
    return d.getMonth()+1 === +m[2] && d.getDate() === +m[3] ? dayISO(d) : "";
  }
  if (line.includes("後天")) return shiftExamDate(base,2);
  if (line.includes("明天")) return shiftExamDate(base,1);
  if (line.includes("今天")) return base;
  const w = line.match(/(下|本|這)?(?:週|周|星期|禮拜)([一二三四五六日天])/);
  if (!w) return "";
  const weekday = (new Date(base + "T12:00:00").getDay()+6)%7;
  const delta = "一二三四五六日".indexOf(w[2].replace("天","日")) - weekday;
  return shiftExamDate(base, delta + (w[1] === "下" || !w[1] && delta < 0 ? 7 : 0));
}
function parseNotebook(text, base) {
  // 有「考」或測驗類字眼才算考試（老師也會寫「英文Unit 4 quiz」「聽寫三」「第三課評量」）
  return text.split(/\r?\n/).filter(s => /考|測驗|評量|quiz|test|聽寫|默寫/i.test(s)).map(s => {
    const subject = /小\s*A|數學/i.test(s) ? "math" : /國語|聽寫|圈詞|生字/.test(s) ? "zh" :
      /英文|unit|quiz/i.test(s) ? "en" : "school";
    const clean = s.trim().replace(/^\d+[.、)）]\s*/, "");
    const after = clean.includes("考") ? clean.replace(/^.*?考(?:試)?\s*/, "").trim() : "";
    // 「數學考第三單元」要留科目，「明天考數學」則只留考試內容。
    const before = clean.split("考")[0].replace(/(?:\d{4}[/-])?\d{1,2}[/-]\d{1,2}(?:[（(][日一二三四五六][)）])?|[下本這]?(?:週|周|星期|禮拜)[一二三四五六日天]|[今明後]天/g,"").trim();
    return { date: notebookDate(s,base), subject, label: (before + after).trim() || clean };
  });
}
const photoKey = id => "kids-english:notebook:photo:" + id;
async function notebookPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve,reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
    const ratio = Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1,Math.round(img.naturalWidth*ratio)); c.height = Math.max(1,Math.round(img.naturalHeight*ratio));
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL("image/jpeg",.74);
  } finally { URL.revokeObjectURL(url); }
}
function renderNotebook() {
  const { root, app } = parentPage("📒 聯絡簿");
  const names = Object.keys(STORE.profiles);
  if (!names.length) { app.append("先在家長模式新增小孩。"); return root; }
  const editor = el("div"), list = el("div");
  const add = el("button", { class:"btn btn--accent", onclick: () => openForm(STORE.active || names[0]) }, "新增聯絡簿");
  app.append(add,editor,list);
  const button = (label,fn) => el("button", { type:"button", class:"btn", onclick:fn }, label);
  function showList() {
    list.replaceChildren();
    const notes = names.flatMap(name => Object.entries(STORE.profiles[name].notebook || {}).filter(([,n]) => !n.deleted).map(([id,n]) => ({name,id,n})));
    notes.sort((a,b) => b.n.date.localeCompare(a.n.date) || b.n.updatedAt-a.n.updatedAt);
    if (!notes.length) list.append(el("p", {}, "還沒有聯絡簿。"));
    for (const {name,id,n} of notes) {
      const photo = n.photoId && localStorage.getItem(photoKey(n.photoId));
      list.append(el("article", { class:"parent-entry" }, el("h2", {}, n.date + "・" + name),
        el("p", { class:"note-text" }, n.text),
        photo ? el("img", { class:"note-photo", src:photo, alt:"聯絡簿照片" }) : n.photoId ? el("p", {}, "照片在加入照片的裝置上") : null,
        (n.exams || []).map(e => el("p", {}, e.date + "・" + EXAM_SUBJECTS[e.subject] + "・" + e.label)),
        el("div", { class:"parent-fields" }, button("編輯", () => openForm(name,id,n)), button("刪除", () => {
          if (!confirm("刪除這筆聯絡簿和它的考試提醒？")) return;
          const book = STORE.profiles[name].notebook, previous = book[id];
          book[id] = { deleted:true, updatedAt:Date.now() };
          try { saveStore(name); } catch { book[id] = previous; alert("儲存失敗，請再試一次"); return; }
          if (n.photoId) localStorage.removeItem(photoKey(n.photoId));
          closeForm(); showList();
        }))));
    }
  }
  function closeForm() { editor.replaceChildren(); add.hidden = false; }
  function openForm(name,id,n) {
    add.hidden = true;
    const date = el("input", { type:"date", required:true, value:n?.date || dayISO() });
    const kid = el("select", {}, names.map(k => el("option", { value:k, selected:k===name }, k)));
    const body = el("textarea", { rows:6, required:true }); body.value = n?.text || "";
    const file = el("input", { type:"file", accept:"image/*" });
    const removePhoto = el("input", { type:"checkbox" });
    const rows = el("div");
    function examRow(e) {
      const d = el("input", { type:"date", required:true, value:e.date });
      const sub = el("select", {}, Object.entries(EXAM_SUBJECTS).map(([k,v]) => el("option", {value:k,selected:k===e.subject}, v)));
      const label = el("input", { required:true, value:e.label });
      const row = el("div", {class:"note-exam"}, el("label", {}, "考試日期", d), el("label", {}, "科目",sub),
        el("label", {}, "考什麼",label), button("移除這個考試", () => row.remove()));
      row.readExam = () => ({date:d.value, subject:sub.value, label:label.value.trim()});
      rows.append(row);
    }
    function preview() {
      rows.replaceChildren();
      if (date.value) parseNotebook(body.value,date.value).forEach(examRow);
    }
    (n?.exams || []).forEach(examRow);
    body.addEventListener("input",preview); date.addEventListener("change",preview);
    const status = el("p", {role:"status"});
    const save = el("button", {type:"submit",class:"btn btn--accent"}, "儲存聯絡簿和考試");
    const form = el("form", {class:"parent-entry note-form"}, el("label", {}, "聯絡簿日期",date), el("label", {}, "小孩",kid),
      el("label", {}, "老師的通知",body), el("label", {}, "照片(只存在這台裝置)",file),
      n?.photoId ? el("label", {}, removePhoto, "移除原照片") : null,
      el("h2", {}, "確認考試提醒"), el("p", {}, "改好日期、科目和內容後再儲存。"), rows,
      button("加一個考試", () => examRow({date:date.value,subject:"school",label:""})),
      status, el("div", {class:"parent-fields"}, save,button("取消",closeForm)));
    form.addEventListener("submit",async event => {
      event.preventDefault(); if (save.disabled) return;
      const exams = Array.from(rows.children, r => r.readExam());
      if (!body.value.trim() || exams.some(e => !e.label)) { status.textContent = "請填寫內容。"; return; }
      save.disabled = true;
      const dest = kid.value, noteId = id || crypto.randomUUID(), now = Date.now();
      let newPhoto, photoId = removePhoto.checked ? null : n?.photoId;
      try {
        if (file.files[0]) {
          const jpeg = await notebookPhoto(file.files[0]); newPhoto = crypto.randomUUID();
          localStorage.setItem(photoKey(newPhoto),jpeg); photoId = newPhoto;
        }
      } catch { status.textContent = "照片無法讀取或空間不足。請換一張，或清除照片後只存文字。"; save.disabled = false; return; }
      const destBook = STORE.profiles[dest].notebook ||= {};
      const oldBook = STORE.profiles[name].notebook || {}, previous = destBook[noteId];
      destBook[noteId] = {date:date.value, text:body.value.trim(), exams, photoId, updatedAt:now};
      if (id && dest !== name) oldBook[id] = {deleted:true,updatedAt:now};
      try { saveStore(id && dest !== name ? [name,dest] : dest); }
      catch {
        if (previous) destBook[noteId] = previous; else delete destBook[noteId];
        if (id && dest !== name) oldBook[id] = n;
        if (newPhoto) localStorage.removeItem(photoKey(newPhoto));
        status.textContent = "空間不足，請縮短內容或移除照片後再儲存。"; save.disabled = false; return;
      }
      if (n?.photoId && n.photoId !== photoId) localStorage.removeItem(photoKey(n.photoId));
      closeForm(); showList();
    });
    editor.replaceChildren(form); form.scrollIntoView({block:"start"});
  }
  showList(); return root;
}
