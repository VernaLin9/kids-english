// 🚩 圖不對回報（12/6 家長：小孩發現「微波爐卻是紙箱」→ 讓小孩自己按「這個圖是錯的」，大人／AI 再反查修改）
// 存在 profile.picReports[單字] = { emoji, zh, at, page, fixed }，跟著 profile 一起雲端同步。家長模式 #/parent/picreports 看清單、複製、標已修好。
function picReportBtn(w) {
  const info = WORDS[w] || {};
  const done = () => !!getProfile()?.picReports?.[w];
  const b = el("button", { class: "pic-report", "aria-label": "圖不對", "data-nobopo": "1" }, done() ? "🚩 已回報" : "🚩 圖不對");
  b.addEventListener("click", e => {
    e.stopPropagation();
    const p = getProfile(); if (!p || done()) return;
    if (!confirm(`「${w}」是「${info.zh || ""}」。\n這個圖畫錯了嗎？`)) return;
    p.picReports = p.picReports || {};
    p.picReports[w] = { emoji: (typeof picOldEmoji !== "undefined" && picOldEmoji[w]) || info.emoji || "", zh: info.zh || "", at: Date.now(), page: location.hash, fixed: false };
    saveStore();
    b.textContent = "🚩 已回報";
    if (typeof mascot !== "undefined" && mascot.say) mascot.say("謝謝你！爸爸媽媽會修好它");
    else alert("謝謝你！爸爸媽媽會修好它");
  });
  return b;
}
function picReportList() {
  const rows = [];
  for (const [kid, p] of Object.entries(STORE.profiles || {})) {
    for (const [w, r] of Object.entries(p.picReports || {})) rows.push({ kid, w, ...r });
  }
  return rows.sort((a, b) => b.at - a.at);
}
function renderPicReports() {
  const { root, app } = parentPage("🚩 圖示回報");
  const rows = picReportList();
  const open = rows.filter(r => !r.fixed);
  const text = open.map(r => `${r.w}（${r.zh}）目前圖：${r.emoji || "無"}｜${r.kid}回報 ${new Date(r.at).toLocaleDateString()}`).join("\n");
  app.append(el("p", {}, `小孩在單字卡按「🚩 圖不對」會出現在這裡。還沒修好 ${open.length} 個。`),
    el("button", { class: "btn btn--full", onclick: async () => { try { await navigator.clipboard.writeText(text || "沒有回報"); alert("已複製，可以貼給 AI 修"); } catch { prompt("複製下面這段", text); } } }, "📋 複製還沒修好的清單"));
  if (!rows.length) app.append(el("p", { class: "empty" }, "還沒有回報。"));
  rows.forEach(r => {
    const fix = el("button", { class: "btn btn--small" }, r.fixed ? "改回沒修好" : "標成已修好");
    fix.addEventListener("click", () => { const p = STORE.profiles[r.kid]; p.picReports[r.w].fixed = !r.fixed; saveStore(r.kid); route(); });
    app.append(el("div", { class: `pic-report-row${r.fixed ? " pic-report-row--fixed" : ""}` },
      el("span", { class: "pic-report-row__pic" }, WORDS[r.w]?.emoji || r.emoji || "—"),
      el("span", { class: "pic-report-row__w" }, `${r.w}（${r.zh}）`),
      el("span", { class: "pic-report-row__meta" }, `${r.kid}・${new Date(r.at).toLocaleDateString()}${r.fixed ? "・已修好" : ""}`), fix));
  });
  return root;
}
