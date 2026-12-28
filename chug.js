export function chug() {
  return `<section class="duel" aria-labelledby="duel-title">
<small>Rivalry series • Chicago vs Detroit</small>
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
export function bindRace(tone) {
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
    if (t - lastTap > 490 && (bear.currentTime > 0 || t - lastTap > 2500)) bear.pause();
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
