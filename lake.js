const lots = [
  [
    "South Lot",
    "Soldier Field South Lot",
    "South of Waldron, look for the rows of grills. Bring Italian sausage, extra rolls and a jar of hot giardiniera.",
    "M158 310L214 286V218L182 196",
  ],
  [
    "Waldron Deck",
    "Waldron Parking Deck",
    "Meet on the open upper deck. Save the lower level for parking. No open flames downstairs.",
    "M162 249L213 242V219L182 196",
  ],
  [
    "Adler Lot",
    "Adler Planetarium Parking Lot",
    "Start with the skyline over the water. Private tailgate areas require reservations. Bring a thermos and meet your crew before the walk west.",
    "M328 85L272 93L226 121L216 167L182 196",
  ],
];
const maps = (place, mode) =>
  "https://maps.apple.com/?daddr=" +
  encodeURIComponent(place + ", Chicago IL") +
  "&dirflg=" +
  mode;
export function lake() {
  return `<section class="campus"><small>Museum Campus • Chicago</small><h2>From the grill to the gate</h2>
<div class="planner"><div class="chart">
<svg viewBox="0 0 400 360" role="img" aria-label="North up schematic. Adler east of Soldier Field. Waldron Deck and South Lot south of the stadium.">
<defs><pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M15 0H0V15" fill="none" stroke="#6589b5" opacity=".18"/></pattern></defs>
<rect width="400" height="360" fill="#102f50"/>
<path fill="#111e31" stroke="#49708e" stroke-width="2" d="M0 0H170L213 32L236 28L248 61L212 90L274 74L324 40L372 63L367 98L326 108L273 101L256 130L231 144L220 310L196 360H0Z"/>
<path stroke="#57738f" fill="none" stroke-width="7" d="M8 0Q60 50 61 155T53 360M0 94H180L284 89L337 69M0 218H215M0 284H210M83 101V354"/>
<rect width="400" height="360" fill="url(#grid)"/>
<g fill="#acc2d8" font-size="10" font-weight="bold" letter-spacing="1">
<text x="102" y="61">FIELD MUSEUM</text><text x="276" y="157">LAKE</text><text x="276" y="171">MICHIGAN</text>
<text transform="translate(40 328) rotate(-90)">LAKE SHORE DRIVE</text>
<text x="14" y="24">↑ N</text><text x="238" y="344">NOT TO SCALE</text></g>
<rect x="103" y="111" width="102" height="98" rx="38" fill="#263950" stroke="#99b5d1" stroke-width="4"/>
<rect x="127" y="122" width="55" height="77" fill="#1b4b49" stroke="white"/>
<path stroke="white" opacity=".5" d="M127 133H182M127 143H182M127 153H182M127 163H182M127 173H182M127 183H182"/>
<rect x="88" y="146" width="132" height="27" fill="#061528"/>
<text x="154" y="164" fill="white" font-size="14" font-weight="bold" text-anchor="middle">SOLDIER FIELD</text>
<path id="walk" fill="none" stroke="#ff702b" stroke-width="4" stroke-dasharray="7 4"/>
</svg>
${lots.map(([name], i) => `<button data-lot="${i}">${name}</button>`).join("")}</div>
<div class="itinerary"><small>Your tailgate</small><div id="lot" aria-live="polite"></div>
<p>Use your parking pass for vehicle entry. Follow event signs to the gate on your ticket.</p>
<a class="source" href="https://www.soldierfield.com/plan-your-visit/tailgating" target="_blank" rel="noopener">Stadium tailgate rules</a></div></div></section>
<details class="tradition"><summary>Chicago’s game-day menu</summary><p><b>Before kickoff</b> • Split a French roll, pile the beef high and dip it in hot jus. Sweet peppers on one end, hot giardiniera on the other.</p><p><b>For the walk in</b> • Pass around the caramel and cheddar popcorn. Pack up the grill, take a skyline photo and let the first “Bear Down” travel down the line.</p></details>
<section class="duel" aria-labelledby="duel-title">
<small>Lakefront arcade • Chicago vs Detroit</small>
<div class="duel-title"><h2 id="duel-title">The Big Chug</h2><span class="stopwatch">0.00 s</span></div>
<div class="faceoff">
  <video muted playsinline loop preload="auto" poster="art/story5.webp" src="art/chug.mp4" aria-label="The Chicago bear and Detroit lion chugging at the tailgate"></video>
  <video muted playsinline loop preload="auto" poster="art/story5.webp" src="art/chug.mp4" aria-hidden="true"></video>
  <div class="win" hidden><img src="art/champ.webp" alt="The bear celebrates with a crushed can as the lion looks down"><strong>Chicago wins!</strong></div>
</div>
<div class="race">
  <div><b>Chicago</b><span>0 / 24</span><progress max="24" value="0" aria-label="Chicago"></progress></div>
  <div><b>Detroit</b><span>0 / 24</span><progress max="24" value="0" aria-label="Detroit"></progress></div>
</div>
<button class="primary" id="tap">Tap to chug</button>
<output id="result">Race to 24 taps. Keep tapping to keep the bear drinking.</output>
</section>`;
}
export function startLake(tone) {
  const $ = (s) => document.querySelector(s);
  function choose(i) {
    const [name, address, story, path] = lots[i];
    localStorage.setItem("midway-lot", i);
    $("#walk").setAttribute("d", path);
    for (const b of document.querySelectorAll("[data-lot]"))
      b.setAttribute("aria-pressed", Number(b.dataset.lot) === i);
    $("#lot").innerHTML =
      `<h3>${name}</h3><p>${story}</p><a class="primary" href="${maps(address, "d")}">Drive to ${name}</a><a class="primary" href="${maps("Soldier Field, 1410 Special Olympics Dr", "w")}">Walk to Soldier Field</a>`;
  }
  choose(Number(localStorage.getItem("midway-lot")) || 0);
  document
    .querySelectorAll("[data-lot]")
    .forEach((b, i) => (b.onclick = () => choose(i)));
  bindRace(tone);
}

function bindRace(tone) {
  const root = document.querySelector(".duel");
  const [bear, lion] = root.querySelectorAll("video");
  const [chi, det] = root.querySelectorAll("progress");
  const [home, away] = root.querySelectorAll(".race span");
  const win = root.querySelector(".win"),
    clock = root.querySelector(".stopwatch");
  const button = root.querySelector("#tap"),
    output = root.querySelector("#result");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const limit = chi.max;
  let start, lastTap, frame;
  function play(video, speed) {
    if (reduced.matches) return;
    video.playbackRate = speed;
    if (video.paused) video.play().catch(() => {}); // Keep the poster on low-power devices.
  }
  function scoreDetroit(t) {
    const count = Math.min(limit - 1, Math.floor(Math.max(0, t - start) / 190));
    if (det.value !== count) {
      det.value = count;
      away.textContent = count + " / " + limit;
      if (count === limit - 1) {
        lion.pause();
        output.textContent = "Detroit fumbled the last sip! Finish strong.";
      }
    }
  }
  function tick(t) {
    if (!root.isConnected) {
      bear.pause();
      lion.pause();
      return;
    }
    clock.textContent = (Math.max(0, t - start) / 1000).toFixed(2) + " s";
    scoreDetroit(t);
    if (t - lastTap > 490) bear.pause();
    if (reduced.matches) {
      bear.pause();
      lion.pause();
    }
    frame = requestAnimationFrame(tick);
  }
  function begin(t) {
    win.hidden = true;
    chi.value = det.value = 0;
    away.textContent = "0 / " + limit;
    start = t;
    lastTap = t - 230;
    bear.currentTime = lion.currentTime = 0;
    play(lion, 1);
    frame = requestAnimationFrame(tick);
    button.textContent = "Chug!";
    output.textContent = "Go Chicago!";
  }
  function finish(t) {
    cancelAnimationFrame(frame);
    scoreDetroit(t);
    bear.pause();
    lion.pause();
    const elapsed = (t - start) / 1000;
    clock.textContent = elapsed.toFixed(2) + " s";
    const best = Math.min(
      elapsed,
      Number(localStorage.getItem("chug-best")) || Infinity,
    );
    localStorage.setItem("chug-best", best);
    win.hidden = false;
    output.textContent =
      "Chicago wins! " +
      limit +
      "–" +
      det.value +
      " • Best " +
      best.toFixed(2) +
      " s";
    button.textContent = "Race again";
    tone(660);
  }
  button.onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  button.onclick = () => {
    const t = performance.now();
    if (chi.value === limit && t - lastTap < 650) return;
    if (!chi.value || chi.value === limit) begin(t);
    play(bear, Math.min(1.65, Math.max(0.85, 250 / (t - lastTap))));
    lastTap = t;
    chi.value++;
    home.textContent = chi.value + " / " + limit;
    tone(160 + 10 * chi.value);
    if (chi.value === limit) finish(t);
  };
}
