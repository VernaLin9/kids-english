// 🖼️ 自畫單字圖（12/6 家長：小孩反應圖跟單字對不上；emoji 沒有微波爐、桌子、橡皮擦、冰箱…）
// 做法：WORD_PICS 的字，WORDS[w].emoji 換成一個私用字元（PIC_CHAR），畫面上任何地方出現這個字元都會被
// MutationObserver 換成 SVG（跟 autoBopo 同一招），所以單字卡、選擇題、遊戲、夜市…不用一處一處改。
// SVG 寬高 1.1em，跟著原本 emoji 的字級縮放。要加新圖：WORD_PICS 加一筆就好。
const PIC_S = 'stroke="#3a3530" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
const WORD_PICS = {
  microwave: `<rect x="8" y="22" width="84" height="58" rx="8" fill="#e8edf2" ${PIC_S}/><rect x="16" y="30" width="50" height="42" rx="4" fill="#9fd3e8" ${PIC_S}/><path d="M24 40 q8 -6 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="72" y="30" width="13" height="10" rx="2" fill="#5fd38a" ${PIC_S}/><circle cx="78.5" cy="52" r="3.5" fill="#3a3530"/><circle cx="78.5" cy="63" r="3.5" fill="#3a3530"/><rect x="14" y="80" width="10" height="6" rx="2" fill="#3a3530"/><rect x="76" y="80" width="10" height="6" rx="2" fill="#3a3530"/>`,
  table: `<rect x="8" y="34" width="84" height="12" rx="3" fill="#c98a4b" ${PIC_S}/><rect x="16" y="46" width="9" height="40" rx="2" fill="#a86d36" ${PIC_S}/><rect x="75" y="46" width="9" height="40" rx="2" fill="#a86d36" ${PIC_S}/><path d="M46 34 v-10 h10 v10" fill="#ff7b7b" ${PIC_S}/>`,
  eraser: `<g transform="rotate(-18 50 50)"><rect x="16" y="34" width="68" height="32" rx="6" fill="#6aaeff" ${PIC_S}/><path d="M22 34 h24 v32 h-24 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6z" fill="#f7a8b8" ${PIC_S}/></g>`,
  erasing: `<path d="M8 30 q10 -10 20 0 t20 0 t20 0" fill="none" stroke="#3a3530" stroke-width="4" stroke-linecap="round"/><path d="M48 30 t20 0" fill="none" stroke="#ccc" stroke-width="4" stroke-dasharray="3 5"/><g transform="rotate(-25 62 62)"><rect x="40" y="50" width="48" height="24" rx="5" fill="#6aaeff" ${PIC_S}/><rect x="40" y="50" width="18" height="24" rx="5" fill="#f7a8b8" ${PIC_S}/></g><path d="M20 70 l4 4 m0 -4 l-4 4 M30 82 l3 3 m0 -3 l-3 3" stroke="#c9c2b8" stroke-width="2.5"/>`,
  glue: `<path d="M44 10 l12 0 l4 16 h-20z" fill="#ff9f43" ${PIC_S}/><rect x="30" y="26" width="40" height="64" rx="8" fill="#ffffff" ${PIC_S}/><rect x="30" y="44" width="40" height="22" fill="#ffd23f" ${PIC_S}/><text x="50" y="60" font-size="13" font-weight="900" text-anchor="middle" fill="#3a3530" font-family="Arial">GLUE</text>`,
  gluing: `<rect x="10" y="62" width="80" height="28" rx="3" fill="#fff8dc" ${PIC_S}/><g transform="rotate(35 50 32)"><path d="M44 2 l12 0 l4 14 h-20z" fill="#ff9f43" ${PIC_S}/><rect x="32" y="16" width="36" height="40" rx="7" fill="#fff" ${PIC_S}/><rect x="32" y="28" width="36" height="14" fill="#ffd23f" ${PIC_S}/></g><path d="M38 56 q-4 8 0 10 q4 -2 0 -10z" fill="#bfe3ff" ${PIC_S}/><ellipse cx="36" cy="72" rx="10" ry="4" fill="#bfe3ff" stroke="#3a3530" stroke-width="2"/>`,
  using: `<rect x="14" y="66" width="72" height="22" rx="3" fill="#fff8dc" ${PIC_S}/><path d="M26 78 q10 -8 20 0 t20 0" fill="none" stroke="#e5484d" stroke-width="3.5" stroke-linecap="round"/><g transform="rotate(40 60 40)"><rect x="54" y="6" width="12" height="52" fill="#ffd23f" ${PIC_S}/><path d="M54 58 l6 12 l6 -12z" fill="#f2c9a0" ${PIC_S}/></g><circle cx="74" cy="34" r="14" fill="#f2c9a0" ${PIC_S}/>`,
  swing: `<path d="M14 90 L26 12 M86 90 L74 12" stroke="#a86d36" stroke-width="6" stroke-linecap="round"/><path d="M20 12 h60" stroke="#a86d36" stroke-width="7" stroke-linecap="round"/><path d="M38 14 v52 M62 14 v52" stroke="#3a3530" stroke-width="2.5"/><rect x="32" y="64" width="36" height="8" rx="3" fill="#ff7b7b" ${PIC_S}/><circle cx="50" cy="44" r="9" fill="#f2c9a0" ${PIC_S}/><path d="M44 54 h12 v10 h-12z" fill="#6aaeff" ${PIC_S}/>`,
  rug: `<rect x="14" y="24" width="72" height="52" rx="3" fill="#ff9f9f" ${PIC_S}/><rect x="24" y="33" width="52" height="34" rx="2" fill="#ffd23f" ${PIC_S}/><path d="M50 38 l8 12 l-8 12 l-8 -12z" fill="#5fd38a" ${PIC_S}/><path d="M8 30 h6 M8 40 h6 M8 50 h6 M8 60 h6 M8 70 h6 M86 30 h6 M86 40 h6 M86 50 h6 M86 60 h6 M86 70 h6" stroke="#3a3530" stroke-width="3" stroke-linecap="round"/>`,
  shelves: `<path d="M14 10 v80 M86 10 v80" stroke="#a86d36" stroke-width="6" stroke-linecap="round"/><path d="M14 34 h72 M14 62 h72 M14 88 h72" stroke="#a86d36" stroke-width="6" stroke-linecap="round"/><rect x="22" y="14" width="8" height="20" fill="#e5484d" ${PIC_S}/><rect x="31" y="17" width="8" height="17" fill="#6aaeff" ${PIC_S}/><rect x="40" y="15" width="8" height="19" fill="#5fd38a" ${PIC_S}/><path d="M62 62 h14 l-2 -12 h-10z" fill="#c98a4b" ${PIC_S}/><path d="M69 50 q-8 -12 0 -14 q8 2 0 14" fill="#5fd38a" ${PIC_S}/><circle cx="34" cy="78" r="8" fill="#ffd23f" ${PIC_S}/>`,
  stove: `<rect x="10" y="44" width="80" height="44" rx="5" fill="#e8edf2" ${PIC_S}/><rect x="10" y="38" width="80" height="10" rx="3" fill="#b8c2cc" ${PIC_S}/><ellipse cx="32" cy="38" rx="13" ry="4" fill="#3a3530"/><ellipse cx="68" cy="38" rx="13" ry="4" fill="#3a3530"/><path d="M26 34 q2 -10 6 -14 q4 4 6 14z M62 34 q2 -10 6 -14 q4 4 6 14z" fill="#6aaeff" ${PIC_S}/><circle cx="30" cy="66" r="6" fill="#fff" ${PIC_S}/><circle cx="50" cy="66" r="6" fill="#fff" ${PIC_S}/><circle cx="70" cy="66" r="6" fill="#fff" ${PIC_S}/>`,
  armchair: `<path d="M26 22 q24 -12 48 0 v36 h-48z" fill="#5fd38a" ${PIC_S}/><rect x="10" y="44" width="18" height="34" rx="8" fill="#4cc27a" ${PIC_S}/><rect x="72" y="44" width="18" height="34" rx="8" fill="#4cc27a" ${PIC_S}/><rect x="26" y="56" width="48" height="22" rx="4" fill="#7fe0a3" ${PIC_S}/><path d="M18 78 v10 M82 78 v10" stroke="#3a3530" stroke-width="5" stroke-linecap="round"/>`,
  refrigerator: `<rect x="24" y="6" width="52" height="88" rx="7" fill="#e8f4fb" ${PIC_S}/><path d="M24 40 h52" stroke="#3a3530" stroke-width="3.5"/><rect x="66" y="16" width="5" height="16" rx="2" fill="#3a3530"/><rect x="66" y="48" width="5" height="22" rx="2" fill="#3a3530"/><circle cx="38" cy="24" r="4" fill="#ff7b7b"/><rect x="34" y="52" width="10" height="8" rx="2" fill="#ffd23f" ${PIC_S}/>`,
  "put away": `<path d="M14 54 h72 v34 h-72z" fill="#c98a4b" ${PIC_S}/><path d="M14 54 l-6 -12 h84 l-6 12" fill="#e0a865" ${PIC_S}/><circle cx="34" cy="20" r="10" fill="#e5484d" ${PIC_S}/><rect x="56" y="10" width="20" height="20" rx="3" fill="#6aaeff" ${PIC_S}/><path d="M50 30 v14 m-6 -6 l6 6 l6 -6" fill="none" stroke="#1fa45a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  inside: `<path d="M16 40 h68 v46 h-68z" fill="#f3d9b1" fill-opacity=".55" ${PIC_S}/><path d="M16 40 l12 -14 h44 l12 14" fill="none" ${PIC_S}/><circle cx="50" cy="66" r="14" fill="#e5484d" ${PIC_S}/><path d="M40 60 q10 -6 20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  behind: `<g><path d="M34 40 l-6 -14 l12 8z M66 40 l6 -14 l-12 8z" fill="#ff9f43" ${PIC_S}/><circle cx="50" cy="44" r="18" fill="#ffb562" ${PIC_S}/><circle cx="43" cy="40" r="2.5" fill="#3a3530"/><circle cx="57" cy="40" r="2.5" fill="#3a3530"/></g><rect x="14" y="48" width="72" height="40" rx="3" fill="#c98a4b" ${PIC_S}/><path d="M14 58 h72" stroke="#3a3530" stroke-width="2.5"/>`,
  "in front of": `<rect x="10" y="14" width="56" height="44" rx="3" fill="#c98a4b" ${PIC_S}/><path d="M10 24 h56" stroke="#3a3530" stroke-width="2.5"/><path d="M56 56 l-5 -13 l11 7z M80 56 l5 -13 l-11 7z" fill="#ff9f43" ${PIC_S}/><ellipse cx="68" cy="80" rx="20" ry="12" fill="#ffb562" ${PIC_S}/><circle cx="68" cy="60" r="15" fill="#ffb562" ${PIC_S}/><circle cx="62" cy="57" r="2.5" fill="#3a3530"/><circle cx="74" cy="57" r="2.5" fill="#3a3530"/>`,
};
const PIC_CHAR = {}, PIC_BY_CHAR = {};
Object.keys(WORD_PICS).forEach((w, i) => { const ch = String.fromCharCode(0xE100 + i); PIC_CHAR[w] = ch; PIC_BY_CHAR[ch] = w; });
const PIC_RE = new RegExp(`[${Object.values(PIC_CHAR).join("")}]`);
// 原本的 emoji 記在 picOldEmoji，給「🚩 圖不對」回報用
const picOldEmoji = {};
function picSvg(w) { return `<svg class="word-pic" viewBox="0 0 100 100" width="1.1em" height="1.1em" role="img" aria-label="${w}">${WORD_PICS[w]}</svg>`; }
function applyWordPics() {
  [typeof GRADE1 !== "undefined" ? GRADE1.WORDS : null, typeof GRADE2 !== "undefined" ? GRADE2.WORDS : null, typeof WORDS !== "undefined" ? WORDS : null].forEach(W => {
    if (!W) return;
    Object.keys(WORD_PICS).forEach(w => { if (W[w] && W[w].emoji !== PIC_CHAR[w]) { picOldEmoji[w] = W[w].emoji; W[w].emoji = PIC_CHAR[w]; } });
  });
}
function picReplaceText(node) {
  if (!PIC_RE.test(node.nodeValue) || !node.parentElement || node.parentElement.closest("svg, script, style, textarea, input, option")) return;
  const frag = document.createDocumentFragment();
  for (const part of node.nodeValue.split(new RegExp(`(${PIC_RE.source})`))) {
    if (!part) continue;
    if (PIC_BY_CHAR[part]) { const s = document.createElement("span"); s.className = "word-pic-wrap"; s.innerHTML = picSvg(PIC_BY_CHAR[part]); frag.appendChild(s); }
    else frag.appendChild(document.createTextNode(part));
  }
  node.replaceWith(frag);
}
function picScan(root) {
  if (root.nodeType === Node.TEXT_NODE) return picReplaceText(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) if (PIC_RE.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
  nodes.forEach(picReplaceText);
}
new MutationObserver(muts => { for (const m of muts) { if (m.type === "characterData") picReplaceText(m.target); else m.addedNodes.forEach(picScan); } })
  .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
applyWordPics();
