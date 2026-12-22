export function play(root, tone) {
  root.innerHTML =
    '<h2>Hail Mary</h2><canvas width="320" height="180" aria-label="Chicago trails by four on the final play"></canvas><output aria-live="polite"></output><button class="primary">Snap</button><p>Tap or press Space. Throw inside the orange band, away from red coverage. Catch as the ball reaches the receiver. Three misses end the run.</p>';
  const canvas = root.querySelector("canvas"),
    g = canvas.getContext("2d"),
    button = root.querySelector("button"),
    out = root.querySelector("output");
  const orange = "#ff7426",
    white = "#fff",
    navy = "#091732",
    red = "#ed2948";
  let score = 0,
    best = Number(localStorage.getItem("midway-best")) || 0,
    level = 1,
    lives = 3;
  let state = "Snap",
    start = 0,
    target = 150,
    defender = 120,
    aim = 160,
    flight = 0,
    margin = 32,
    win = false;
  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function label(s, x, y, color = white) {
    g.fillStyle = color;
    g.fillText(s, x, y);
  }
  function athlete(x, y, color, run, jump) {
    const step = run ? Math.round(3 * Math.sin(performance.now() / 60)) : 0;
    rect(x - 4, y - 16, 9, 7, color);
    rect(x + 1, y - 13, 5, 3, "#d79d62");
    rect(x - 5, y - 9, 11, 8, color);
    rect(x - 2, y - 7, 5, 4, white);
    for (let d of [-1, 1]) {
      rect(x + d * 6, y - (jump ? 15 : 8), 2, 8, orange);
      rect(x + d * 3 - 1, y - 1, 3, 6 + d * step, white);
      rect(x + d * 3 - 1, y + 4 + d * step, 5, 2, navy);
    }
  }
  function update(t) {
    if (state === "Throw") {
      aim =
        160 +
        124 * Math.sin((t - start) * Math.min(0.005, 0.0018 + level * 0.00025));
      defender = target + margin * Math.sin((t - start) * 0.003);
    }
    if (state === "Catch")
      flight = (t - start) / Math.max(720, 1500 - level * 75);
  }
  function finish(message, success) {
    win = success;
    state = "Next play";
    if (success) {
      score += Math.round(
        level * 100 + 100 * (1 - Math.abs(aim - target) / margin),
      );
      level++;
      best = Math.max(best, score);
      localStorage.setItem("midway-best", best);
      [392, 523, 659, 784].forEach((f, i) =>
        setTimeout(() => tone(f), i * 115),
      );
    } else {
      lives--;
      tone(110);
    }
    if (!lives) state = "Play again";
    out.textContent = message + " • " + score + " points • Best " + best;
    button.textContent = state;
  }
  function action() {
    const t = performance.now();
    update(t);
    if (state === "Throw") {
      if (Math.abs(aim - target) > margin) return finish("Off target", false);
      if (Math.abs(aim - defender) < 8) return finish("Intercepted", false);
      state = "Catch";
      flight = 0;
      start = t;
      tone(440);
      out.textContent = "Catch at the orange line!";
    } else if (state === "Catch") {
      const good = Math.abs(flight - 1) < 0.14;
      return finish(
        good ? "Touchdown!" : flight < 1 ? "Too early" : "Too late",
        good,
      );
    } else {
      if (!lives) {
        score = 0;
        level = 1;
        lives = 3;
      }
      start = t;
      state = "Throw";
      win = false;
      target = 78 + Math.random() * 164;
      margin = Math.max(15, 36 - level * 2);
      tone(260);
      out.textContent = "Hit orange. Avoid red.";
    }
    button.textContent = state;
  }
  button.onclick = action;
  canvas.onclick = action;
  document.onkeydown = (e) => {
    if (
      !document.querySelector("main").inert &&
      e.code === "Space" &&
      !e.repeat &&
      !document.activeElement.closest("header,nav")
    ) {
      e.preventDefault();
      action();
    }
  };
  function draw(t) {
    if (!canvas.isConnected) return;
    update(t);
    if (state === "Catch" && flight > 1.14) finish("Dropped pass", false);
    g.font = "bold 10px monospace";
    rect(0, 0, 320, 180, navy);
    label(
      "CHI " +
        (win ? 26 : 20) +
        "  VIS 24   Q4  0:0" +
        (win ? 0 : 1) +
        "   LV " +
        level +
        "   ♥ " +
        lives,
      12,
      12,
    );
    for (let i = 0; i < 160; i++)
      rect(
        (i % 80) * 4,
        20 + Math.floor(i / 80) * 7 + (win ? Math.sin(i + t / 100) * 3 : 0),
        3,
        4,
        [white, orange, "#557396"][i % 3],
      );
    rect(0, 36, 320, 120, "#116246");
    for (let j = 0; j < 5; j++) rect(0, 58 + j * 18, 320, 9, "#166c4f");
    for (const x of [5, 312]) rect(x, 36, 3, 120, white);
    for (let y = 58; y < 154; y += 4) {
      for (const x of [95, 219]) rect(x, y, 5, 1, "#acd0bc");
    }
    for (let j = 1; j < 5; j++) {
      for (const x of [18, 290])
        label(String(j * 10), x, 61 + j * 18, "#c1dbcd");
    }
    for (let i = 0; i < 6; i++) {
      rect(0, 58 + i * 18, 320, 1, "#9ebeb4");
      rect(38, 58 + i * 18, 1, 4, white);
      rect(280, 58 + i * 18, 1, 4, white);
    }
    rect(0, 36, 320, 22, "#12325b");
    label("BEARS", 16, 50, orange);
    label("BEARS", 270, 50, orange);
    for (let x = 54; x < 261; x += 8) rect(x, 37, 4, 2, orange);
    const flying = state === "Catch",
      p = win ? 1 : flying ? Math.min(1, flight) : 0;
    const pressure = Math.min(1, (t - start) / 1300);
    for (const side of [-1, 1]) {
      athlete(160 + side * 33, 126, navy, false, false);
      athlete(160 + side * 32, 108, red, flying, false);
      athlete(
        160 + side * 66,
        104 + (flying ? pressure * 27 : 0),
        red,
        flying,
        false,
      );
      athlete(160 + side * 103, 95 - p * 31, navy, flying, false);
    }
    athlete(160, 143, navy, false, flying);
    athlete(target + (aim - target) * p, 57, navy, flying, p > 0.8 || win);
    athlete(defender, 78 - 17 * p, red, state === "Throw", flying);
    rect(
      157 + (aim - 160) * p,
      129 - 89 * p - 42 * Math.sin(p * Math.PI),
      7,
      4,
      orange,
    );
    rect(10, 163, 302, 7, "#42506b");
    if (flying) {
      rect(237, 161, 75, 11, orange);
      rect(10 + 265 * flight, 157, 4, 18, white);
    } else {
      rect(target - margin, 161, margin * 2, 11, orange);
      rect(defender - 8, 161, 16, 11, red);
      rect(aim - 2, 157, 4, 18, white);
    }
    if (win) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        for (let i = 0; i < 4; i++) {
          const r = (t / 22 + i * 15) % 44;
          rect(i * 80, 15, 65, 3, r > 22 ? orange : white);
          for (let a = 0; a < 6.2; a += 0.4)
            rect(
              40 + i * 80 + r * Math.cos(a),
              62 + r * Math.sin(a),
              2,
              2,
              i % 2 ? white : orange,
            );
        }
      rect(111, 95, 98, 21, navy);
      label("TOUCHDOWN!", 130, 109, orange);
    }
    requestAnimationFrame(draw);
  }
  out.textContent = "Final play • Best " + best;
  requestAnimationFrame(draw);
}
