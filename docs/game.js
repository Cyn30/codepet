"use strict";
const $ = (id) => document.getElementById(id);
const breeds = [
  ["Ragdoll", "布偶猫", "Mochi"],
  ["Devon Rex", "德文卷毛猫", "Pixel"],
  ["Golden Shaded", "金渐层", "Toast"],
  ["Golden Retriever", "金毛犬", "Maple"],
  ["German Shepherd", "德国牧羊犬", "Scout"],
  ["Scottish Collie", "苏格兰牧羊犬", "Biscuit"],
];
const icons = {
  star: ["#fff5b0", "M12 2l3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z"],
  heart: ["#ff8380", "M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z"],
  apple: [
    "#ff9768",
    "M12 8C1 2-1 18 8 22l4-1 4 1C25 18 23 2 12 8ZM12 8Q11 2 17 2q0 5-5 6",
  ],
  moon: ["#abafff", "M20 15A9 9 0 1110 3a9 9 0 0010 12Z"],
  bolt: ["#ffcf59", "M13 2 3 14h7l-1 8 12-13h-9z"],
  game: [
    "#fff4cd",
    "M8 6h8c4 0 5 3 6 11q0 5-5-1H7q-5 6-5 1C3 9 4 6 8 6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1",
  ],
  download: ["none", "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"],
  edit: ["none", "M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4"],
  share: ["none", "M8 12H3v9h18v-9h-5M12 15V2m-5 5 5-5 5 5"],
  sun: [
    "#ffd55c",
    "M18 12a6 6 0 11-12 0 6 6 0 0112 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1",
  ],
};
function icon(id) {
  const [fill, path] = icons[id];
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
    fill +
    '" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    path +
    '"/></svg>'
  );
}
document
  .querySelectorAll("i[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const labels = {
  desktop: ["Desktop app", "桌面版"],
  star: ["Star on GitHub", "GitHub 收藏"],
  garden: ["Pixel Meadow", "像素草地"],
  share: ["Share pet", "分享宠物"],
  feed: ["Feed", "喂食"],
  pat: ["Pet", "摸摸"],
  nap: ["Nap", "小睡"],
  play: ["Play Star Catch", "开始接星星"],
  friends: ["Your companions", "我的伙伴"],
  switch: ["Switch pets anytime", "点击切换宠物"],
  footer: [
    "Progress stays in this browser. Get the desktop app to earn rewards from GitHub activity.",
    "进度保存在当前浏览器。下载桌面版可通过 GitHub 活动获得奖励。",
  ],
  more: ["About CodePet ↗", "了解 CodePet ↗"],
};
const key = "codepet.meadow.v1";
let saved;
try {
  saved = JSON.parse(localStorage.getItem(key));
} catch {}
const params = new URLSearchParams(location.hash.slice(1));
const invite = /^[0-5]$/.test(params.get("pet"));
const clamp = (n, max = 100) =>
  Number.isInteger(n) ? Math.min(max, Math.max(0, n)) : 0;
function clean(s) {
  return typeof s === "string"
    ? Array.from(
        s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "").trim(),
      )
        .slice(0, 16)
        .join("")
    : "";
}
let zh =
  typeof saved?.zh === "boolean"
    ? saved.zh
    : navigator.language.startsWith("zh");
const t = (en, cn) => (zh ? cn : en);
let selected = invite ? Number(params.get("pet")) : clamp(saved?.selected, 5);
const challenge = clamp(Number(params.get("best")), 24);
const pets = breeds.map((b, i) => {
  const data = saved?.pets?.[i];
  const hours = Number.isFinite(data?.cared)
    ? Math.max(0, Math.floor((Date.now() - data.cared) / 3600000))
    : 0;
  const stats = [60, 75, 85].map((n, j) =>
    Number.isInteger(data?.stats?.[j])
      ? clamp(data.stats[j] - Math.min(hours, 8) * [4, 3, 2][j])
      : n,
  );
  return {
    cared: hours > 0 ? Date.now() : data?.cared || Date.now(),
    name:
      clean(data?.name) ||
      (invite && i === selected ? clean(params.get("name")) : "") ||
      b[2],
    xp: clamp(data?.xp, 999999),
    best: clamp(data?.best, 30),
    stats,
  };
});
let current = pets[selected];
let theme = clamp(saved?.theme, 2);
function themeCount() {
  return 1 + Math.min(2, Math.floor(Math.max(...pets.map((p) => p.xp)) / 50));
}
$("theme").onclick = () => {
  theme = (theme + 1) % themeCount();
  render();
};
let sessionOnly = false;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ pets, selected, zh, theme }));
    sessionOnly = false;
  } catch {
    sessionOnly = true;
  }
  $("saved").textContent = sessionOnly
    ? t("Session only", "仅本次有效")
    : t("Saved locally", "已本地保存");
  if (sessionOnly) $("saved").style.display = "inline";
}
const field = $("field"),
  canvas = $("pet"),
  ctx = canvas.getContext("2d");
canvas.width = 960;
canvas.height = 600;
const images = breeds.map(([breed], i) => {
  const button = document.createElement("button");
  button.innerHTML =
    "<canvas width='128' height='128'></canvas><span></span><small></small>";
  button.onclick = () => choose(i);
  $("friends").append(button);
  const image = new Image();
  image.onload = () =>
    button.firstChild
      .getContext("2d")
      .drawImage(image, 0, 0, 128, 128, 0, 0, 128, 128);
  image.onerror = () => say(t("Refresh to load pets", "请刷新加载宠物"));
  image.src = "sprites/" + breed.toLowerCase().replaceAll(" ", "-") + ".png";
  return image;
});
const buttons = [...$("friends").children];
const actions = ["feed", "pat", "nap"];
let game = null,
  x = 0.5,
  target = x,
  facing = 1,
  mode = 0,
  until = 0,
  last = 0;
const held = new Set();
const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
function say(line) {
  $("bubble").textContent = line;
}
function greet() {
  say(t("Hi, I’m " + current.name + "!", "你好，我是" + current.name + "！"));
}
function render() {
  document.documentElement.lang = zh ? "zh-CN" : "en";
  for (const el of document.querySelectorAll("[data-t]"))
    el.textContent = labels[el.dataset.t][+zh];
  const themes = themeCount();
  if (theme >= themes) theme = 0;
  field.dataset.theme = theme;
  $("theme").disabled = themes === 1;
  $("theme").textContent =
    themes === 1
      ? t("Sunset at Lv. 2", "2级解锁黄昏")
      : (zh ? ["白天", "黄昏", "夜晚"] : ["Day", "Sunset", "Night"])[theme] +
        " ↻";
  $("theme").title = t(
    "Level 2 unlocks sunset. Level 3 unlocks night.",
    "2级解锁黄昏，3级解锁夜晚。",
  );
  $("download").ariaLabel = t("Download desktop app", "下载桌面版");
  $("lang").textContent = t("中文", "EN");
  $("name").textContent = current.name;
  $("breed").textContent = breeds[selected][+zh];
  $("edit").ariaLabel = t("Rename pet", "修改名字");
  $("level").textContent =
    t("Lv. ", "等级 ") + (1 + Math.floor(current.xp / 50));
  $("xp").textContent = (current.xp % 50) + " / 50 XP";
  const names = zh ? ["饱腹", "心情", "精力"] : ["Food", "Joy", "Energy"];
  $("stats").innerHTML = current.stats
    .map(
      (n, i) =>
        '<div class="stat"><i>' +
        icon(["apple", "heart", "bolt"][i]) +
        "</i>" +
        names[i] +
        "<b>" +
        n +
        '</b><div class="track"><div style="width:' +
        n +
        "%;--fill:" +
        ["#ff9463", "#f58199", "#7cca82"][i] +
        '"></div></div></div>',
    )
    .join("");
  buttons.forEach((b, i) => {
    b.setAttribute("aria-pressed", i === selected);
    b.querySelector("span").textContent = pets[i].name;
    b.lastChild.textContent = breeds[i][+zh];
  });
  const goal =
    invite &&
    selected === Number(params.get("pet")) &&
    challenge > current.best;
  $("record").textContent = goal
    ? t(
        "Beat " + challenge + " stars in 20s",
        "20 秒内挑战 " + challenge + " 颗星",
      )
    : t(
        "20 sec  ·  Best: " + current.best + " stars",
        "20 秒  ·  最佳 " + current.best + " 颗星",
      );
  $("hint").textContent = game
    ? t("Drag or use ← → to catch stars", "拖动或按 ← → 接星星")
    : t(
        "Tap the grass to move · Tap your pet for love",
        "点草地移动 · 点宠物摸摸",
      );
  field.ariaLabel = t(
    "Move with arrows, press Enter to pet",
    "方向键移动，回车摸摸",
  );
  $("stop").ariaLabel = t("Stop round", "结束游戏");
  save();
}
function choose(index) {
  selected = index;
  current = pets[index];
  mode = 0;
  x = target = 0.5;
  facing = 1;
  until = 0;
  render();
  greet();
}
function animate(action, ms) {
  target = x;
  mode = action;
  until = performance.now() + ms;
}
function reward(n, line) {
  current.cared = Date.now();
  const next = (current.xp % 50) + n >= 50;
  const previousCount = themeCount();
  current.xp += n;
  if (themeCount() > previousCount) theme = themeCount() - 1;
  say(
    line +
      (n ? "  +" + n + " XP" : "") +
      (next ? t(" · Level up!", " · 升级！") : ""),
  );
  render();
}
actions.forEach((id, i) => ($(id).onclick = () => care(i)));
function care(i) {
  if (game) return;
  const full = current.stats[i] === 100;

  current.stats[i] = clamp(current.stats[i] + 20);
  animate([3, 4, 5][i], [2100, 1080, 4300][i]);
  const normal = zh
    ? ["好香！", "再摸一下！", "呼呼…"]
    : ["Yum!", "More, please!", "Zzz…"];
  const maxed = zh
    ? ["吃饱啦", "最喜欢你了！", "精神满满！"]
    : ["I’m full!", "Best friends!", "Wide awake!"];
  reward(full ? 0 : 5, full ? maxed[i] : normal[i]);
}
$("lang").onclick = () => {
  zh = !zh;
  render();
  greet();
};
const modal = $("modal"),
  input = $("value");
function promptUser(sharing) {
  $("prompt").textContent = sharing
    ? t("Share a challenge", "分享挑战")
    : t("Name your pet", "给宠物起名");
  $("details").textContent = sharing
    ? t(
        "This link shares the breed, name and best score. Your save stays here.",
        "链接包含品种、名字和最高分。存档仍在本地。",
      )
    : breeds[selected][+zh];
  input.readOnly = sharing;
  input.maxLength = sharing ? 1024 : 16;
  const hash = new URLSearchParams({
    pet: selected,
    name: current.name,
    best: current.best,
  });
  input.value = sharing
    ? location.href.split("#")[0] + "#" + hash
    : current.name;
  $("ok").textContent = sharing
    ? t("Copy link", "复制链接")
    : t("Save", "保存");
  $("cancel").textContent = t("Close", "关闭");
  modal.showModal();
  input.select();
}
$("share").onclick = () => promptUser(true);
$("edit").onclick = () => promptUser(false);
$("cancel").onclick = () => modal.close();
$("form").onsubmit = async (e) => {
  e.preventDefault();
  if (input.readOnly) {
    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      input.select();
      $("details").textContent = t(
        "Copy the selected link to share.",
        "复制选中的链接即可分享。",
      );
      return;
    }
    say(t("Link copied!", "链接已复制！"));
  } else {
    const name = clean(input.value);
    if (!name) {
      input.focus();
      return;
    }
    current.name = name;
    render();
    greet();
  }
  modal.close();
};

// Star Catch. Time is simulation time, so a hidden tab cannot lose a round.
function controls(running) {
  for (const button of [
    ...buttons,
    ...actions.map($),
    $("play"),
    $("edit"),
    $("share"),
  ])
    button.disabled = running;
  $("bubble").hidden = running;
  $("clock").hidden = !running;
  field.classList.toggle("playing", running);
  held.clear();
}
$("play").onclick = () => {
  if (current.stats[2] < 10 || current.stats[0] < 10) {
    say(
      current.stats[0] < 10
        ? t("Feed me first!", "先吃点东西吧！")
        : t("A quick nap first?", "先睡一会儿吧！"),
    );
    return;
  }
  game = { time: 0, count: 0, stars: [], next: 0 };
  x = target = 0.5;
  mode = 0;
  until = 0;
  controls(true);
  render();
  field.focus({ preventScroll: true });
  field.scrollIntoView({ block: "nearest" });
};
function finish(abort = false) {
  const n = game.count;
  game = null;
  controls(false);
  target = x;
  if (abort) {
    render();
    greet();
    return;
  }
  const best = n > current.best;
  current.best = Math.max(n, current.best);
  current.stats[0] -= 10;
  current.stats[1] = clamp(current.stats[1] + 10);
  current.stats[2] -= 10;
  animate(4, 1080);
  reward(
    n * 2,
    t(best ? "New best! " : "Caught ", best ? "新纪录！" : "接到 ") + n + " ★",
  );
}
$("stop").onclick = () => finish(true);
function aim(event) {
  const r = field.getBoundingClientRect();
  const pos = (event.clientX - r.left) / r.width;
  if (
    !game &&
    Math.abs(pos - x) < 0.105 &&
    (event.clientY - r.top) / r.height > 0.35
  ) {
    care(1);
    return;
  }
  target = Math.max(0.105, Math.min(0.895, pos));
  until = 0;
}
canvas.parentElement.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  field.focus({ preventScroll: true });
  if (game) field.setPointerCapture(e.pointerId);
  aim(e);
});
field.onpointermove = (e) => {
  if (game && field.hasPointerCapture(e.pointerId)) aim(e);
};
field.onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    held.add(e.key);
    until = 0;
  } else if (e.key === "Escape" && game) finish(true);
  else if (e.key === "Enter" && e.target === field && !e.repeat) care(1);
};
field.onkeyup = (e) => held.delete(e.key);
field.onblur = () => held.clear();
function drop(dt) {
  game.time += dt;
  if (game.time >= 20000) {
    finish();
    return;
  }
  if (game.next <= game.time && game.next < 18500) {
    game.stars.push({ x: 0.12 + Math.random() * 0.76, y: -0.04 });
    game.next += 800;
  }
  for (const star of game.stars) {
    star.y += dt / 2100;
    if (star.y > 0.62 && star.y < 0.82 && Math.abs(star.x - x) < 0.11) {
      game.count++;
      star.y = 2;
    }
  }
  game.stars = game.stars.filter((s) => s.y < 0.9);
  $("seconds").textContent = Math.ceil((20000 - game.time) / 1000) + "s";
  $("score").textContent = "★ " + game.count;
}
function drawStar(s) {
  ctx.save();
  ctx.translate(s.x * 960, s.y * 600);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 14 : 29;
    ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = "#ffdf42";
  ctx.strokeStyle = "#734324";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(-6, -9, 7, 7);
  ctx.restore();
}
const ms = [180, 105, 75, 130, 135, 240];
let start = 0,
  previous = -1;
function frame(time) {
  const dt = Math.min(80, time - last);
  last = time;
  if (game && !document.hidden) drop(dt);
  const direction =
    Number(held.has("ArrowRight")) - Number(held.has("ArrowLeft"));
  if (direction)
    target = Math.max(0.105, Math.min(0.895, x + direction * dt * 0.00085));
  const d = target - x;
  if (Math.abs(d) > 0.001) {
    facing = Math.sign(d);
    mode = game ? 2 : 1;
    x += facing * Math.min(Math.abs(d), dt * (game ? 0.00085 : 0.00036));
  } else if (time > until) mode = 0;
  if (mode !== previous) {
    start = time;
    previous = mode;
  }
  const index = quiet && !mode ? 0 : Math.floor((time - start) / ms[mode]) % 8;
  const image = images[selected];
  ctx.clearRect(0, 0, 960, 600);
  if (theme === 2) {
    ctx.fillStyle = "#fff7c0";
    for (let i = 1; i <= 38; i++) {
      ctx.globalAlpha = quiet ? 0.8 : 0.55 + 0.45 * Math.sin(time / 560 + i);
      ctx.fillRect(((i * 139) % 820) + 70, 20 + ((i * 43) % 191), 5, 5);
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(x * 960, 502);
  ctx.fillStyle = "#48603259";
  ctx.beginPath();
  ctx.ellipse(0, -11, 94, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(facing, 1);
  if (image.naturalWidth)
    ctx.drawImage(
      image,
      index * 128,
      mode * 128,
      128,
      128,
      -126,
      -252,
      252,
      252,
    );
  ctx.restore();
  if (game) game.stars.forEach(drawStar);
  requestAnimationFrame(frame);
}
render();
greet();
requestAnimationFrame(frame);
