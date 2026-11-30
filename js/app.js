// 慢慢来 · 界面与交互
const APP_VERSION = "1.0.0";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const main = $("#main");
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
};

/* ============ 本地数据 ============ */
const KEY = "manman.v1";
const store = (() => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === "object") return { settings: { theme: "system", ...(d.settings || {}) }, fav: d.fav || [], read: d.read || [], records: d.records || [] };
  } catch {}
  return { settings: { theme: "system" }, fav: [], read: [], records: [] };
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ============ 主题 ============ */
const mq = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const t = store.settings.theme === "system" ? (mq.matches ? "dark" : "light") : store.settings.theme;
  document.documentElement.dataset.theme = t;
  $('meta[name="theme-color"]').content = t === "dark" ? "#0f1716" : "#f3faf6";
}
mq.addEventListener?.("change", () => store.settings.theme === "system" && applyTheme());
$("#themeBtn").addEventListener("click", () => {
  store.settings.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  save(); applyTheme();
  if (route.name === "about") renderAbout();
});
applyTheme();

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ============ 路由：#home  #topic/know  #card/alarm  #tools  #tool/breathe  #fav  #about ============ */
const route = { name: "home", arg: "" };
let cleanup = null; // 离开页面时停止呼吸计时等
function go(hash) { location.hash = hash; }
function onRoute() {
  cleanup?.(); cleanup = null;
  const [name, arg = ""] = location.hash.slice(1).split("/");
  const prev = { ...route };
  route.name = name || "home";
  route.arg = decodeURIComponent(arg);
  const tabOf = { home: "home", topic: "home", card: "home", tools: "tools", tool: "tools", fav: "fav", about: "about" };
  $$(".tab").forEach((t) => (t.dataset.view === (tabOf[route.name] || "home") ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current")));
  const r = { home: renderHome, topic: renderTopic, card: renderCard, tools: renderTools, tool: renderTool, fav: renderFav, about: renderAbout }[route.name] || renderHome;
  r(prev);
  if (!(route.name === "card" && prev.name === "card")) window.scrollTo({ top: 0 });
}
$$(".tab").forEach((t) => t.addEventListener("click", () => go(t.dataset.view)));
addEventListener("hashchange", onRoute);

const topicOf = (c) => TOPIC_MAP.get(c.g);
const cardsOf = (g) => CARDS.filter((c) => c.g === g);
const isRead = (id) => store.read.includes(id);

/* ============ 首页 ============ */
function dailyCard() {
  const d = new Date();
  const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return CARDS[(n * 7919) % CARDS.length];
}
function renderHome() {
  const d = new Date(), hr = d.getHours();
  const hi = hr < 5 ? "夜深了，早点休息" : hr < 11 ? "早上好，今天也慢慢来" : hr < 14 ? "中午好，记得歇一会儿" : hr < 18 ? "下午好，喝口水吧" : "晚上好，辛苦了一天";
  const c = dailyCard(), tp = topicOf(c);
  const tile = (hash, e, name, desc, color) => `<a class="qtile" href="#${hash}" style="--c:${color}"><span class="e">${e}</span><b>${name}</b><span>${desc}</span></a>`;
  main.innerHTML = `
  <section class="view">
    <div class="hello"><div class="date">${d.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" })}</div><h1>${hi}</h1></div>
    <div class="panel daily" style="--c:${tp.color}">
      ${art(c.art, tp.color)}
      <div class="info">
        <div class="lbl">今日一张卡 · ${h(tp.name)}</div>
        <h2>${h(c.t)}</h2><p>${h(c.s)}</p>
        <div class="row"><a class="btn primary sm" href="#card/${c.id}">读一读</a><button class="btn ghost sm" id="randBtn">随便翻翻</button></div>
      </div>
    </div>
    <div class="sec-title">需要的时候 <small>跟着做几分钟</small></div>
    <div class="quick">
      ${tile("tool/breathe", "🌬️", "呼吸练习", "跟着圆圈，慢慢呼气", "#ef9a72")}
      ${tile("tool/ground", "🌼", "5-4-3-2-1", "用五感回到此刻", "#4fb892")}
      ${tile("tool/record", "📝", "想法记录", "把念头摊开看看", "#5b9ee6")}
    </div>
    <div class="sec-title">翻一翻 <small>${CARDS.length} 张卡片</small></div>
    <div class="topics">${TOPICS.map((t) => {
      const list = cardsOf(t.id), done = list.filter((x) => isRead(x.id)).length;
      const first = list[0];
      return `<a class="topic" href="#topic/${t.id}" style="--c:${t.color}">${art(first.art, t.color)}<div class="tx"><b>${t.icon} ${h(t.name)}</b><span>${h(t.desc)}</span><div class="prog" aria-label="已读 ${done}/${list.length}"><i style="width:${(done / list.length) * 100}%"></i></div></div></a>`;
    }).join("")}</div>
    <p class="foot-note">这些内容整理自认知行为疗法（CBT）常用的自助方法，适合平时了解和练习，<br>不能代替专业的诊断和治疗。如果你正在经历很大的痛苦，<a href="#about">这里有求助热线</a>。</p>
  </section>`;
  $("#randBtn").onclick = () => {
    const unread = CARDS.filter((x) => !isRead(x.id));
    const pool = unread.length ? unread : CARDS;
    go("card/" + pool[Math.floor(Math.random() * pool.length)].id);
  };
}

/* ============ 主题页 ============ */
function renderTopic() {
  const t = TOPIC_MAP.get(route.arg);
  if (!t) return go("home");
  main.innerHTML = `
  <section class="view" style="--c:${t.color}">
    <a class="back" href="#home">${ICON.back}首页</a>
    <div class="topic-head"><span class="e">${t.icon}</span><div><h1>${h(t.name)}</h1><p>${h(t.desc)}</p></div></div>
    <div class="clist">${cardsOf(t.id).map((c) => `<a class="citem" href="#card/${c.id}" style="--c:${t.color}">${art(c.art, t.color)}<div class="tx"><b>${h(c.t)}</b><span>${h(c.s)}</span>${isRead(c.id) ? '<span class="read">✓ 读过</span>' : ""}</div></a>`).join("")}</div>
  </section>`;
}

/* ============ 卡片详情 ============ */
function bodyHTML(blocks) {
  return blocks.map((b) => (typeof b === "string" ? `<p>${h(b)}</p>` : b.list ? `<ul>${b.list.map((x) => `<li>${h(x)}</li>`).join("")}</ul>` : `<ol>${b.steps.map((x) => `<li>${h(x)}</li>`).join("")}</ol>`)).join("");
}
const TOOL_NAME = { breathe: "去做呼吸练习", ground: "开始 5-4-3-2-1", record: "写一条想法记录" };

function renderCard(prev) {
  const c = CARD_MAP.get(route.arg);
  if (!c) return go("home");
  const t = topicOf(c), list = cardsOf(c.g), i = list.indexOf(c);
  const p = list[i - 1], n = list[i + 1];
  if (!isRead(c.id)) { store.read.push(c.id); save(); }
  const faved = store.fav.includes(c.id);
  // 同主题内左右切换时带一点滑动动画
  let anim = "";
  if (prev?.name === "card") { const pi = list.findIndex((x) => x.id === prev.arg); if (pi >= 0) anim = pi < i ? "slide-l" : "slide-r"; }
  main.innerHTML = `
  <section class="view card-view ${anim}" style="--c:${t.color}">
    <a class="back" href="#topic/${t.id}">${ICON.back}${h(t.name)}</a>
    <article class="panel card">
      ${art(c.art, t.color)}
      <div class="inner">
        <div class="tagline"><span class="tag">${t.icon} ${h(t.name)}</span><button class="fav" id="favBtn" aria-pressed="${faved}" aria-label="${faved ? "取消收藏" : "收藏"}">${ICON.heart}</button></div>
        <h1>${h(c.t)}</h1>
        <p class="sub">${h(c.s)}</p>
        <div class="body">${bodyHTML(c.body)}</div>
        <div class="try"><b>试一试</b><p>${h(c.try)}</p></div>
        <p class="key">${h(c.key)}</p>
        ${c.tool ? `<div class="tool-link"><a class="btn primary" href="#tool/${c.tool}">${TOOL_NAME[c.tool]} →</a></div>` : ""}
      </div>
    </article>
    <div class="pager">
      ${p ? `<a class="btn ghost sm" href="#card/${p.id}">← 上一张</a>` : `<span></span>`}
      <span class="n">${i + 1} / ${list.length}</span>
      ${n ? `<a class="btn ghost sm" href="#card/${n.id}">下一张 →</a>` : `<a class="btn ghost sm" href="#topic/${t.id}">看完啦 ✓</a>`}
    </div>
    <div class="swipe-hint">左右滑动切换卡片</div>
  </section>`;
  $("#favBtn").onclick = (e) => {
    const on = !store.fav.includes(c.id);
    store.fav = on ? [...store.fav, c.id] : store.fav.filter((x) => x !== c.id);
    save();
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.setAttribute("aria-label", on ? "取消收藏" : "收藏");
    toast(on ? "已收藏，在「收藏」里能找到" : "已取消收藏");
  };
  // 手势：左右滑动切换
  const view = $(".card-view");
  let sx = 0, sy = 0;
  view.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  view.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && n) go("card/" + n.id);
    if (dx > 0 && p) go("card/" + p.id);
  });
  const key = (e) => {
    if (e.target.matches?.("input,textarea")) return;
    if (e.key === "ArrowRight" && n) go("card/" + n.id);
    if (e.key === "ArrowLeft" && p) go("card/" + p.id);
  };
  addEventListener("keydown", key);
  cleanup = () => removeEventListener("keydown", key);
}

/* ============ 练习 ============ */
function renderTools() {
  const tile = (id, artKind, color, name, desc) => `<a class="tool-tile" href="#tool/${id}">${art(artKind, color)}<div class="tx"><b>${name}</b><p>${desc}</p></div></a>`;
  main.innerHTML = `
  <section class="view">
    <div class="hello"><div class="date">练习</div><h1>给自己几分钟</h1></div>
    <div class="tools">
      ${tile("breathe", "breath", "#ef9a72", "🌬️ 呼吸练习", "跟着圆圈的大小吸气、呼气。呼气比吸气更长，帮身体慢慢松下来。")}
      ${tile("ground", "flower", "#4fb892", "🌼 5-4-3-2-1 着陆", "焦虑上来、脑子停不下来时，用五种感官把自己带回此刻。")}
      ${tile("record", "note", "#5b9ee6", "📝 想法记录", `把让你不安的想法写下来，看看证据，找一个更平衡的想法。已写 ${store.records.length} 条。`)}
    </div>
  </section>`;
}
function renderTool() {
  const f = { breathe: renderBreathe, ground: renderGround, record: renderRecord }[route.arg];
  if (!f) return go("tools");
  f();
}
const backToTools = `<a class="back" href="#tools">${ICON.back}练习</a>`;

/* ---------- 呼吸 ---------- */
const PATTERNS = {
  relax: { name: "放松 4-6", phases: [["吸气", 4, 1], ["呼气", 6, 0.42]] },
  box: { name: "方块 4-4-4-4", phases: [["吸气", 4, 1], ["屏住", 4, 1], ["呼气", 4, 0.42], ["屏住", 4, 0.42]] },
  sleep: { name: "助眠 4-7-8", phases: [["吸气", 4, 1], ["屏住", 7, 1], ["呼气", 8, 0.42]] },
};
const bs = { pat: "relax", min: 3 };
function renderBreathe() {
  main.innerHTML = `
  <section class="view breathe">
    <div style="text-align:left">${backToTools}</div>
    <div class="seg" role="group" aria-label="呼吸节奏">${Object.entries(PATTERNS).map(([k, v]) => `<button data-pat="${k}" aria-pressed="${bs.pat === k}">${v.name}</button>`).join("")}</div>
    <div class="b-stage">
      <div class="b-ring"></div>
      <div class="b-ball" id="ball"></div>
      <div class="b-text"><b id="bCue">准备好了吗</b><span id="bSec"></span></div>
    </div>
    <div class="b-meta" id="bMeta">找一个舒服的姿势，肩膀放松</div>
    <div class="b-ctrl">
      <div class="seg" role="group" aria-label="时长">${[1, 3, 5].map((m) => `<button data-min="${m}" aria-pressed="${bs.min === m}">${m} 分钟</button>`).join("")}</div>
      <button class="btn primary" id="bStart" style="min-width:160px">开始</button>
    </div>
    <p class="foot-note">如果感到头晕或不舒服，就停下来，恢复平常的呼吸。</p>
  </section>`;
  let timer = 0, tick = 0, running = false;
  const ball = $("#ball"), cue = $("#bCue"), sec = $("#bSec"), meta = $("#bMeta"), btn = $("#bStart");
  const stop = (done) => {
    running = false; clearTimeout(timer); clearInterval(tick);
    ball.style.transitionDuration = "1.2s"; ball.style.transform = "scale(0.42)";
    cue.textContent = done ? "做得很好" : "准备好了吗"; sec.textContent = "";
    meta.textContent = done ? "感受一下现在的身体，是不是松了一点？" : "找一个舒服的姿势，肩膀放松";
    btn.textContent = done ? "再来一次" : "开始";
  };
  const run = () => {
    const ph = PATTERNS[bs.pat].phases, end = Date.now() + bs.min * 60000;
    let i = 0, cycles = 0;
    running = true; btn.textContent = "停止";
    const step = () => {
      if (!running) return;
      if (i === 0 && Date.now() >= end) return stop(true);
      const [name, s, scale] = ph[i];
      cue.textContent = name;
      ball.style.transitionDuration = s + "s";
      ball.style.transform = `scale(${scale})`;
      let left = s;
      sec.textContent = left;
      clearInterval(tick);
      tick = setInterval(() => { left--; if (left > 0) sec.textContent = left; }, 1000);
      const rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      meta.textContent = `第 ${cycles + 1} 轮 · 还剩 ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`;
      i = (i + 1) % ph.length;
      if (i === 0) cycles++;
      timer = setTimeout(step, s * 1000);
    };
    step();
  };
  btn.onclick = () => (running ? stop(false) : run());
  $$("[data-pat]", main).forEach((b) => (b.onclick = () => { bs.pat = b.dataset.pat; stop(false); $$("[data-pat]", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  $$("[data-min]", main).forEach((b) => (b.onclick = () => { bs.min = +b.dataset.min; $$("[data-min]", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  cleanup = () => { running = false; clearTimeout(timer); clearInterval(tick); };
}

/* ---------- 5-4-3-2-1 ---------- */
function renderGround() {
  let step = 0;
  const draw = () => {
    if (step >= GROUND.length) {
      main.innerHTML = `<section class="view ground">${backToTools}<div class="panel" style="margin-top:8px"><div class="g-icon">🌿</div><div class="g-title">你回到这里了</div>
        <p class="g-hint">慢慢呼一口气。此时此刻，你在这里，你是安全的。</p>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn ghost" id="again">再做一次</button><a class="btn primary" href="#tool/breathe">接着做呼吸练习</a></div></div></section>`;
      $("#again").onclick = () => { step = 0; draw(); };
      return;
    }
    const g = GROUND[step];
    main.innerHTML = `
    <section class="view ground">
      <div style="text-align:left">${backToTools}</div>
      <div class="panel">
        <div class="g-steps" aria-label="第 ${step + 1} 步，共 5 步">${GROUND.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>
        <div class="g-icon">${g.icon}</div>
        <div class="g-title">${g.n} 样你${g.sense}的</div>
        <p class="g-hint">${h(g.hint)}</p>
        <div class="g-dots" role="group" aria-label="每说出一样，点一下">${Array.from({ length: g.n }, (_, i) => `<button aria-pressed="false" aria-label="第 ${i + 1} 样">${i + 1}</button>`).join("")}</div>
        <p class="muted" style="font-size:13px;margin:0 0 14px">每在心里说出一样，就点一个圆圈</p>
        <button class="btn primary" id="next" style="min-width:150px">${step === GROUND.length - 1 ? "完成" : "下一步"}</button>
      </div>
    </section>`;
    const dots = $$(".g-dots button", main);
    dots.forEach((b) => (b.onclick = () => {
      const on = !b.classList.contains("on");
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      if (dots.every((x) => x.classList.contains("on"))) setTimeout(() => { step++; draw(); }, 450);
    }));
    $("#next").onclick = () => { step++; draw(); };
  };
  draw();
}

/* ---------- 想法记录 ---------- */
function renderRecord() {
  const list = [...store.records].sort((a, b) => b.at - a.at);
  main.innerHTML = `
  <section class="view">
    ${backToTools}
    <div class="hello" style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap"><div style="flex:1"><div class="date">想法记录</div><h1>把念头摊开看看</h1></div><button class="btn primary sm" id="newBtn">＋ 写一条</button></div>
    <div id="formBox"></div>
    <div id="recList">${list.length ? list.map(recHTML).join("") : `<div class="panel empty"><span class="emo">📝</span>还没有记录。<br>下次心里不舒服时，花 5 分钟写一条试试。</div>`}</div>
    <p class="foot-note">记录只保存在这台设备的浏览器里，不会上传。</p>
  </section>`;
  $("#newBtn").onclick = openForm;
  bindRecs();
}
function recHTML(r) {
  const d = new Date(r.at);
  const delta = r.after != null && r.before != null ? r.before - r.after : null;
  return `<div class="rec" data-id="${h(r.id)}">
    <button aria-expanded="false"><div class="mid"><div class="d">${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} · ${h(r.emotion || "情绪")}</div><div class="t">${h(r.thought || r.situation || "（未填写）")}</div></div>${delta != null ? `<span class="delta">${r.before} → ${r.after}</span>` : ""}</button>
    <div class="detail"><dl>
      ${[["情境", r.situation], ["自动想法", r.thought], ["情绪", `${r.emotion || ""} ${r.before ?? ""}`], ["可能的思维陷阱", (r.traps || []).join("、")], ["支持的证据", r.pro], ["不支持的证据", r.con], ["更平衡的想法", r.alt], ["现在的情绪", r.after ?? ""]].filter(([, v]) => String(v ?? "").trim()).map(([k, v]) => `<div><dt>${k}</dt><dd>${h(v)}</dd></div>`).join("")}
    </dl><div style="margin-top:12px;text-align:right"><button class="btn sm danger" data-del="${h(r.id)}">删除</button></div></div>
  </div>`;
}
function bindRecs() {
  $$(".rec > button", main).forEach((b) => (b.onclick = () => { const el = b.parentElement; const o = !el.classList.contains("open"); el.classList.toggle("open", o); b.setAttribute("aria-expanded", o); }));
  $$("[data-del]", main).forEach((b) => (b.onclick = () => {
    if (!confirm("删除这条记录？")) return;
    store.records = store.records.filter((r) => r.id !== b.dataset.del);
    save(); renderRecord(); toast("已删除");
  }));
}
function openForm() {
  const box = $("#formBox");
  const traps = new Set();
  const area = (id, label, hint, ph) => `<label class="field"><span>${label}${hint ? `<small>${hint}</small>` : ""}</span><textarea class="input" id="${id}" rows="2" maxlength="600" placeholder="${ph}"></textarea></label>`;
  const slider = (id, label) => `<div class="field"><span>${label}</span><div class="range"><input type="range" id="${id}" min="0" max="100" step="5" value="60" aria-label="${label}" /><b id="${id}V">60</b></div></div>`;
  box.innerHTML = `<form class="panel form" id="recForm" style="margin-bottom:16px" autocomplete="off">
    ${area("fSit", "① 发生了什么", "时间、地点、和谁", "例如：周一组会前，被通知要汇报")}
    ${area("fTh", "② 当时冒出的想法", "脑子里那句话", "例如：我肯定会讲砸，大家会觉得我不行")}
    <label class="field"><span>③ 情绪是什么</span><input class="input" id="fEmo" maxlength="20" placeholder="例如：紧张、害怕、羞愧" /></label>
    ${slider("fBefore", "情绪强度（0–100）")}
    <div class="field"><span>④ 可能掉进了哪些思维陷阱<small>可多选，也可以不选</small></span><div class="traps">${TRAPS.map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join("")}</div></div>
    ${area("fPro", "⑤ 支持这个想法的证据", "只写事实", "例如：上次汇报时卡壳了一下")}
    ${area("fCon", "⑥ 不支持这个想法的证据", "", "例如：之前几次汇报大家反馈还行；我准备了提纲")}
    ${area("fAlt", "⑦ 一个更平衡的想法", "像对朋友说话那样", "例如：我可能会紧张，但准备好了，讲得不完美也没关系")}
    ${slider("fAfter", "现在的情绪强度（0–100）")}
    <div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="btn ghost" id="fCancel">取消</button><button class="btn primary">保存</button></div>
  </form>`;
  $("#newBtn").hidden = true;
  $$(".traps button", box).forEach((b) => (b.onclick = () => { const on = !traps.has(b.textContent); on ? traps.add(b.textContent) : traps.delete(b.textContent); b.setAttribute("aria-pressed", on); }));
  ["fBefore", "fAfter"].forEach((id) => $("#" + id).addEventListener("input", (e) => ($(`#${id}V`).textContent = e.target.value)));
  $("#fCancel").onclick = () => { box.innerHTML = ""; $("#newBtn").hidden = false; };
  $("#fSit").focus();
  $("#recForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => $("#" + id).value.trim();
    if (!v("fSit") && !v("fTh")) return toast("至少写一下情境或想法吧");
    store.records.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), situation: v("fSit"), thought: v("fTh"), emotion: v("fEmo"), before: +$("#fBefore").value, traps: [...traps], pro: v("fPro"), con: v("fCon"), alt: v("fAlt"), after: +$("#fAfter").value });
    save();
    const b = +$("#fBefore").value, a = +$("#fAfter").value;
    renderRecord();
    toast(a < b ? `情绪从 ${b} 降到了 ${a}，做得好 🌿` : "已保存。写下来本身就很不容易");
  });
}

/* ============ 收藏 ============ */
function renderFav() {
  const list = store.fav.map((id) => CARD_MAP.get(id)).filter(Boolean);
  main.innerHTML = `
  <section class="view">
    <div class="hello"><div class="date">收藏</div><h1>想再看看的卡片</h1></div>
    ${list.length ? `<div class="clist">${list.map((c) => { const t = topicOf(c); return `<a class="citem" href="#card/${c.id}" style="--c:${t.color}">${art(c.art, t.color)}<div class="tx"><b>${h(c.t)}</b><span>${t.icon} ${h(t.name)}</span></div></a>`; }).join("")}</div>`
      : `<div class="panel empty"><span class="emo">🤍</span>还没有收藏。<br>看到有用的卡片，点右上角的心就能存到这里。</div>`}
    <div class="sec-title">我的想法记录 <small>${store.records.length} 条</small></div>
    <a class="tool-tile" href="#tool/record">${art("note", "#5b9ee6")}<div class="tx"><b>📝 查看和书写</b><p>${store.records.length ? "回头看看以前的记录，会发现很多担心并没有发生。" : "还没有记录，下次不舒服的时候试试。"}</p></div></a>
  </section>`;
}

/* ============ 关于 ============ */
let installEvt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; if (route.name === "about") renderAbout(); });
function renderAbout() {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const read = store.read.filter((id) => CARD_MAP.has(id)).length;
  const hl = (name, desc, num, tel) => `<a href="tel:${tel}"><div><b>${name}</b><span>${desc}</span></div><em>${num}</em></a>`;
  main.innerHTML = `
  <section class="view stack">
    <div class="hello"><div class="date">关于</div><h1>写给你的几句话</h1></div>
    <div class="panel warn">
      <h2>🆘 如果你现在很难受</h2>
      <p class="muted" style="margin:0;font-size:14.5px">如果出现伤害自己的想法，或者感觉撑不住了，请马上联系身边信任的人，或拨打下面的电话。</p>
      <div class="hotline">
        ${hl("全国心理援助热线", "免费，全国统一号码", "12356", "12356")}
        ${hl("希望 24 热线", "24 小时心理危机干预", "400-161-9995", "4001619995")}
        ${hl("北京心理危机研究与干预中心", "24 小时", "010-82951332", "01082951332")}
        ${hl("紧急情况", "生命安全受到威胁时", "120 / 110", "120")}
      </div>
    </div>
    <div class="panel about">
      <h2>🌱 这是什么</h2>
      <p>认知行为疗法（CBT）认为：让我们难受的，常常不只是事情本身，还有我们对它的看法，以及随之而来的回避和身体反应。调整其中一环，整个循环就会松动。</p>
      <p>这里把 CBT 里常用的自助方法做成了 ${CARDS.length} 张小卡片，闲下来翻几张就好，不用一次看完。已读 ${read} 张。</p>
      <p>这些内容用于了解和日常练习，<b>不能代替心理咨询师或医生的专业帮助</b>。如果焦虑已经持续很久、明显影响生活，请考虑去医院的心理科或精神科，或者找正规的心理咨询机构。</p>
    </div>
    <div class="panel">
      <h2>⚙️ 设置</h2>
      <div class="set-row"><div class="lbl"><b>主题</b><span>右上角按钮也能快速切换</span></div>
        <div class="seg">${[["light", "浅色"], ["dark", "深色"], ["system", "跟随系统"]].map(([v, l]) => `<button data-th="${v}" aria-pressed="${store.settings.theme === v}">${l}</button>`).join("")}</div></div>
      <div class="set-row"><div class="lbl"><b>安装到桌面</b><span>${standalone ? "✓ 已经以应用模式运行，断网也能看" : "装好后像 App 一样打开，断网也能看"}</span></div>
        ${standalone ? "" : installEvt ? `<button class="btn sm primary" id="install">安装</button>` : `<span class="muted" style="font-size:13px">iPhone：Safari → 分享 → 添加到主屏幕<br>安卓 / 电脑：浏览器菜单 → 安装应用</span>`}</div>
      <div class="set-row"><div class="lbl"><b>清除我的数据</b><span>已读记录、收藏和 ${store.records.length} 条想法记录，只存在这台设备上</span></div>
        <button class="btn sm danger" id="clear">清除</button></div>
    </div>
    <p class="foot-note">慢慢来 v${APP_VERSION} · 不需要登录，不收集任何数据</p>
  </section>`;
  $$("[data-th]", main).forEach((b) => (b.onclick = () => { store.settings.theme = b.dataset.th; save(); applyTheme(); renderAbout(); }));
  $("#install")?.addEventListener("click", async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; renderAbout(); });
  $("#clear").onclick = () => {
    if (!confirm("清除已读记录、收藏和所有想法记录？此操作无法撤销。")) return;
    store.fav = []; store.read = []; store.records = []; save(); toast("已清除"); renderAbout();
  };
}

/* ============ 启动 ============ */
onRoute();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
