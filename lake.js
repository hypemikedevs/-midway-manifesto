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
<section class="duel"><small>Lakefront arcade • Chicago vs Detroit</small><h2>The Big Chug</h2><img src="art/story5.webp" alt="A grizzly in navy and a lion in Detroit blue drinking from Bears cans"/>
<div class="race"><b>CHI</b><progress max="24" value="0" aria-label="Chicago"></progress><b>DET</b><progress max="24" value="0" aria-label="Detroit"></progress></div>
<button class="primary" id="tap">Tap to chug</button><output id="result">24 taps to finish. Detroit always fumbles the last sip.</output></section>`;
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
  const [chi, det] = document.querySelectorAll(".duel progress"),
    button = $("#tap"),
    output = $("#result");
  let start = 0,
    frame;
  function cpu(t) {
    if (!button.isConnected || chi.value >= 24) return;
    det.value = Math.min(23, Math.max(0, (t - start) / 190));
    frame = requestAnimationFrame(cpu);
  }
  button.onkeydown = (e) => {
    if (e.repeat) e.preventDefault();
  };
  button.onclick = () => {
    if (chi.value === 24) {
      chi.value = 0;
      det.value = 0;
    }
    if (!chi.value) {
      start = performance.now();
      frame = requestAnimationFrame(cpu);
      button.textContent = "Chug!";
      output.textContent = "Go Chicago!";
    }
    chi.value++;
    tone(160 + 10 * chi.value);
    if (chi.value === 24) {
      cancelAnimationFrame(frame);
      const elapsed = (performance.now() - start) / 1000;
      const best = Math.min(
        elapsed,
        Number(localStorage.getItem("chug-best")) || Infinity,
      );
      localStorage.setItem("chug-best", best);
      output.textContent = `Chicago wins! ${elapsed.toFixed(2)}s • Best ${best.toFixed(2)}s`;
      button.textContent = "Race again";
      tone(660);
    }
  };
}
