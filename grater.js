const target = 30,
  turns = 16;
export function grater() {
  return `<section class="grater">
 <div class="grateHud"><span>CHI <b id="points">00</b> / ${target}</span><span id="quarter">Q1 • 1/4</span><span>BEST <b id="record"></b></span></div>
 <div class="ice"><canvas width="768" height="512" aria-label="The Chicago bear grates Green Bay cheddar"></canvas><strong hidden></strong></div>
 <div class="slicer"><span></span><i></i></div>
 <button class="primary" disabled>Loading…</button>
 <output role="status">Score 30 in 16 strokes to beat Green Bay.</output>
 <p>Tap or press Space when the blade crosses orange for 2 points. Hit gold for 3. Every third hit in a row earns a bonus point. Four strokes per quarter. The blade speeds up each quarter.</p>
 <details><summary>Why the grater?</summary><p>In 1987 Ralph Bruno carved a wedge out of couch foam and wore it to a Brewers game. Wisconsin turned “cheesehead” into a badge of pride. Chicago fans answered with giant foam cheese graters. Our No. 85 bear takes that comeback to Soldier Field.</p>
 <a class="source" href="https://www.cbsnews.com/chicago/news/man-created-cheese-hat-from-moms-couch/" target="_blank" rel="noopener">CBS Chicago • The wedge ↗</a>
 <a class="source" href="https://www.tmj4.com/news/local-news/bears-fans-embrace-cheese-grater-hats-in-rivalry-with-packers-cheeseheads" target="_blank" rel="noopener">TMJ4 • The grater ↗</a></details>
 </section>`;
}
export function startGrater(tone) {
  const root = document.querySelector(".grater"),
    get = (s) => root.querySelector(s);
  const canvas = get("canvas"),
    g = canvas.getContext("2d"),
    btn = get("button"),
    blade = get(".slicer i"),
    zone = get(".slicer span"),
    out = get("output"),
    banner = get(".ice strong");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sheet = new Image(),
    key = "midway-grate-best";
  let best = Number(localStorage.getItem(key)) || 0;
  get("#record").textContent = best;
  let turn = 0,
    score = 0,
    chain = 0,
    start = 0,
    stroke = -1000,
    center = 50,
    width = 40,
    position = 0,
    running = false,
    particles = [],
    frame = -1;
  function setup(now) {
    const q = Math.floor(turn / 4);
    center = [50, 31, 66, 44, 69, 37, 56, 24, 42, 73, 35, 60, 25, 47, 72, 39][
      turn
    ];
    width = 40 - 4 * q;
    zone.style.left = center - width / 2 + "%";
    zone.style.width = width + "%";
    get("#quarter").textContent = `Q${q + 1} • ${(turn % 4) + 1}/4`;
    start = now;
  }
  function spray(count, win) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const r = Math.random;
      particles.push({
        x: win ? r() * 768 : 540,
        y: win ? 0 : 380,
        vx: (r() - 0.55) * 530,
        vy: -r() * 510,
        spin: r() * 12,
        color: (win
          ? ["#ff6520", "#fff", "#ffca36"]
          : ["#ffb116", "#ffdb65", "#ffe593"])[i % 3],
      });
    }
  }
  let prev = 0;
  function draw(now) {
    if (!root.isConnected) return;
    const dt = Math.min(0.04, (now - prev) / 1000);
    prev = now;
    if (running) {
      const phase =
        Math.max(0, now - start) / (1050 - Math.floor(turn / 4) * 155);
      position = 100 * Math.abs(((phase + 1) % 2) - 1);
      blade.style.left = position + "%";
    }
    const age = now - stroke;
    const next = reduced || age > 310 ? 0 : age < 75 ? 1 : age < 215 ? 2 : 3;
    if (frame !== next || particles.length) {
      frame = next;
      g.drawImage(
        sheet,
        (frame % 2) * 768 + 2,
        Math.floor(frame / 2) * 512 + 2,
        764,
        508,
        0,
        0,
        768,
        512,
      );
      particles = particles.filter((p) => {
        p.x += p.vx * dt;
        p.vy += 1120 * dt;
        p.y += p.vy * dt;
        g.save();
        g.translate(p.x, p.y);
        g.rotate((p.spin * now) / 1000);
        g.fillStyle = p.color;
        g.fillRect(-10, -3, 20, 6);
        g.restore();
        return p.y < 540;
      });
    }
    if (running || particles.length || age < 330) requestAnimationFrame(draw);
    else animating = false;
  }
  let animating = false;
  function tick() {
    if (!animating) {
      animating = true;
      requestAnimationFrame(draw);
    }
  }
  function tap() {
    const now = performance.now();
    if (now - stroke < 330) return;
    if (!running) {
      score = turn = chain = position = 0;
      particles = [];
      frame = -1;
      running = true;
      banner.hidden = true;
      get("#points").textContent = "00";
      btn.textContent = "Grate!";
      out.textContent = "Aim for gold";
      setup(now);
      tick();
      return;
    }
    stroke = now;
    const distance = Math.abs(position - center);
    const hit = distance <= width / 2,
      perfect = distance <= width / 6;
    chain = hit ? chain + 1 : 0;
    const bonus = hit && chain % 3 === 0;
    const points = (perfect ? 3 : hit ? 2 : 0) + Number(bonus);
    score += points;
    turn++;
    get("#points").textContent = String(score).padStart(2, "0");
    out.textContent = `${perfect ? "Perfect" : hit ? "Shredded" : "Miss"} · +${points}  •  ${chain} streak${bonus ? " • Bonus!" : ""}`;
    spray(points * 10, false);
    tone(perfect ? 740 : hit ? 440 : 95);
    if (turn === turns) {
      running = false;
      const won = score >= target;
      const record = score > best;
      best = Math.max(score, best);
      localStorage.setItem(key, best);
      get("#record").textContent = best;
      banner.textContent = won ? "Chicago wins!" : "Green Bay escapes";
      banner.hidden = false;
      btn.textContent = "Play again";
      out.textContent = `${banner.textContent} • ${score} points${record ? " • New best!" : ""}`;
      if (won) {
        spray(145, true);
        tone(880);
      }
    } else setup(now + 280);
  }
  btn.onclick = tap;
  canvas.onclick = () => {
    if (!btn.disabled) tap();
  };
  document.onkeydown = (e) => {
    if (
      e.code !== "Space" ||
      e.target.closest("summary,a,input,button:not(.grater button)")
    )
      return;
    e.preventDefault();
    if (!e.repeat && !btn.disabled) tap();
  };
  sheet.onload = () => {
    btn.disabled = false;
    btn.textContent = "Start game";
    setup(performance.now());
    tick();
  };
  sheet.onerror = () => {
    btn.textContent = "Retry";
    btn.disabled = false;
    btn.onclick = () => {
      btn.disabled = true;
      btn.onclick = tap;
      sheet.src = "art/grind.webp";
    };
  };
  sheet.src = "art/grind.webp";
}
