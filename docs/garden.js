// A 384 x 240 pixel diorama, painted once behind the moving sprites.
function paintMeadow(canvas) {
  const c = canvas.getContext("2d");
  let seed = 49830;
  const rand = (n) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const radius = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)));
      box(x - radius, y + i, 2 * radius, 1, color);
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 144);
  sky.addColorStop(0, "#77cef2");
  sky.addColorStop(1, "#fff4c2");
  box(0, 0, 384, 158, sky);
  oval(280, 44, 23, 23, "#fff5b058");
  oval(280, 44, 18, 18, "#ffeda1");
  oval(280, 44, 15, 15, "#fff9cd");
  for (const [x, y, w] of [
    [49, 46, 74],
    [117, 18, 33],
    [231, 65, 56],
    [304, 29, 60],
    [84, 71, 30],
  ]) {
    for (let i = 0; i < 6; i++) {
      const r = rand(7) + 3;
      oval(x + (i * w) / 6, y - r / 2, r + 5, r, "#fffdf1");
    }
    box(x - 8, y, w + 12, 3, "#fffdf1");
    box(x - 3, y + 3, w, 2, "#e1f3ee");
    box(x + w + 7, y - 2, 8, 2, "#fffdf1");
  }
  for (const [base, amp, color] of [
    [102, 20, "#91c7c9"],
    [117, 16, "#69b8aa"],
    [131, 10, "#499e85"],
  ]) {
    for (let x = 0; x < 384; x += 2) {
      const y =
        base +
        Math.sin((x + base * 5) / 35) * amp +
        Math.sin(x / 11) * 3 +
        rand(2);
      box(x, y, 2, 60, color);
      if (base > 105 && rand(3) === 0) {
        const height = rand(11) + 2;
        for (let i = 0; i < height; i++)
          box(x - (i >> 2), y - height + i, 1 + 2 * (i >> 2), 1, color);
      }
    }
  }
  box(0, 136, 384, 30, "#7bd4dc");
  for (let i = 0; i < 110; i++)
    box(
      rand(384),
      137 + rand(23),
      rand(16) + 2,
      1,
      i % 3 ? "#b6ede2" : "#fff7d4",
    );
  box(0, 157, 384, 83, "#99ce61");
  for (let i = 0; i < 160; i++)
    oval(rand(384), 162, rand(10) + 4, rand(11) + 2, "#99ce61");
  for (let i = 0; i < 440; i++)
    box(
      rand(384),
      159 + rand(81),
      rand(12) + 1,
      rand(2) + 1,
      ["#88c35a", "#badd65", "#a8d964"][i % 3],
    );
  // Far cottage, chimney, shingles and window panes.
  function cottage(x, y) {
    box(x + 25, y - 33, 6, 16, "#9f5d46");
    box(x + 24, y - 34, 8, 3, "#734538");
    box(x, y - 15, 37, 23, "#905438");
    box(x + 2, y - 14, 33, 20, "#ffe1a0");
    box(x + 22, y - 14, 13, 20, "#d89b65");
    for (let i = 0; i < 17; i++) {
      box(x + 10 - i * 0.8, y - 32 + i, 17 + Math.floor(i * 1.6), 1, "#964437");
      box(
        x + 12 - i * 0.8,
        y - 32 + i,
        13 + Math.floor(i * 1.6),
        1,
        i % 4 ? "#e36a42" : "#ff9954",
      );
      box(x + 11 - i * 0.8, y - 32 + i, Math.floor(i * 1.45), 1, "#ffe1a0");
    }
    box(x + 7, y - 7, 8, 14, "#704130");
    box(x + 8, y - 6, 5, 13, "#b35b3b");
    box(x + 12, y + 1, 1, 1, "#fff188");
    for (const dy of [-1, 3])
      for (const dx of [24, 28]) box(x + dx, y - 6 + dy, 3, 3, "#fff5ab");
    box(x + 9, y - 21, 5, 5, "#91604a");
    box(x + 10, y - 20, 3, 3, "#7acddd");
  }
  cottage(282, 140);
  function leaves(x, y, r, colors) {
    for (let i = 0; i < 4; i++) {
      const cy = y - i * r * 0.19;
      oval(x, cy, r - i, (r * 0.59) | 0, colors[i]);
      for (let j = 0; j < 12; j++) {
        const a = j * 0.54;
        oval(
          x + r * 0.83 * Math.cos(a),
          cy + r * 0.49 * Math.sin(a),
          (r * 0.32) | 0,
          (r * 0.26) | 0,
          colors[i],
        );
      }
    }
    for (let i = 0; i < r; i++)
      box(
        x + rand(r * 2) - r,
        y - r + rand(r),
        rand(4) + 1,
        2,
        i % 2 ? colors[2] : "#c3e474",
      );
  }
  const green = ["#2a7255", "#438a4e", "#68af49", "#94cc53"];
  for (let i = 0; i < 16; i++)
    leaves(i % 2 ? rand(119) : 264 + rand(120), 150, rand(9) + 7, green);
  for (const x of [0, 259]) {
    for (const y of [145, 157]) {
      box(x, y, 125, 6, "#9a583a");
      box(x, y, 125, 4, "#e69950");
      box(x, y, 125, 1, "#ffcc7b");
    }
    for (let i = x + 7; i < x + 125; i += 22) {
      box(i, 138, 8, 31, "#945137");
      box(i + 1, 137, 6, 30, "#e7a65a");
      box(i + 1, 137, 2, 29, "#ffd48a");
      box(i + 2, 136, 4, 2, "#ffdd9c");
      for (const y of [146, 158]) box(i + 3, y, 2, 2, "#80513a");
    }
  }
  for (const x of [15, 373]) {
    oval(x, 175, 48, 8, "#62a855");
    for (let i = 0; i < 100; i++) {
      const radius = 9 + Math.max(0, Math.floor((i - 78) * 0.65));
      box(x - radius, 76 + i, radius * 2, 1, "#713e31");
      box(x - radius + 4, 76 + i, radius, 1, "#af5d38");
      box(x - 4, 76 + i, 4, 1, "#d07c42");
      if (i < 45)
        box(x + (x < 100 ? 1 : -1) * (45 - i), 76 + i, 10, 3, "#844631");
    }
    for (const [dx, y, r] of [
      [0, 94, 37],
      [34, 75, 27],
      [0, 52, 43],
      [45, 39, 26],
      [69, 10, 25],
      [8, 8, 46],
    ]) {
      leaves(x + (x < 100 ? 1 : -1) * dx, y, r, green);
    }
    leaves(x, 179, 25, green);
  }
  for (let i = 0; i < 170; i++) {
    const x = rand(384),
      y = 166 + rand(74);
    if (Math.abs(x - 192) < 95 && y < 222) continue;
    box(x, y, 1, 4, "#5da347");
    box(x - 2, y + 1, 2, 1, "#77b04c");
    if (i % 3) continue;
    const f = ["#fffcec", "#ffb5ad", "#ffee75", "#ff9075"][rand(4)];
    box(x - 1, y - 3, 3, 5, f);
    box(x - 2, y - 2, 5, 3, f);
    box(x, y - 1, 1, 1, "#dd7e3a");
  }
}
paintMeadow(document.getElementById("garden"));
