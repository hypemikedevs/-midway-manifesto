const marks = {
  CHI: ["#112844", "#ff793a"],
  SF: ["#990522", "#f7cd90"],
  DET: ["#005783", "#b3e3ff"],
  MIN: ["#502582", "#ffc742"],
  GB: ["#154134", "#ffce46"],
  PHI: ["#005159", "#cbe0e4"],
  NYG: ["#163974", "#ff5c65"],
  ARI: ["#8f142c", "#ffc745"],
};
export function crest(code) {
  code =
    {
      Chicago: "CHI",
      "San Francisco": "SF",
      Detroit: "DET",
      Minnesota: "MIN",
      "Green Bay": "GB",
    }[code] || code;
  if (!marks[code]) return "";
  const [base, rim] = marks[code];
  return `<svg class="crest" viewBox="0 0 64 62" role="img" aria-label="${code}"><path d="M3 6L32 1 61 6 57 40 32 60 7 40Z" stroke="${rim}" stroke-width="3" fill="${base}"/><path stroke="${rim}" stroke-width="4" d="M16 12H48M23 45H41"/><text x="32" y="37" font-family="Anton,sans-serif" font-size="21" fill="white" text-anchor="middle">${code}</text></svg>`;
}
export function comparison(rows) {
  return `<section class="matchStats"><div>${crest("CHI")}${rows[0][1]}<i></i>${rows[0][2]}${crest(rows[0][2].split(" (")[0])}</div>${rows
    .slice(1)
    .map(([label, left, right]) => {
      const val = (s) => parseFloat(s.split("·").pop());
      const max = Math.max(val(left), val(right), 1);
      return `<div class="measure"><b>${left}</b><span>${label}</span><b>${right}</b></div><div class="tracks" aria-hidden="true">${[left, right].map((s) => `<i style="--size:${(val(s) * 100) / max}%"></i>`).join("")}</div>`;
    })
    .join("")}</section>`;
}
export function chase(lines) {
  const count = lines[0].length;
  const x = (i) => 12 + (300 * i) / (count - 1);
  const y = (n) => 139 - n * 8;
  return `<section class="chase"><label for="gameIndex">Cumulative wins • Game <output id="gameNo">${count}</output></label>
 <div class="scoreline">${crest("CHI")}<strong id="homeWins"></strong><span>WINS</span><strong id="awayWins"></strong>${crest("SF")}</div>
 <svg viewBox="0 0 326 154" aria-hidden="true">
 ${[0, 5, 10, 15].map((v) => `<path stroke="#ffffff35" stroke-dasharray="3 4" d="M12 ${y(v)}H312"/><text x="0" y="${y(v) - 3}" font-size="9" fill="#becde0">${v}</text>`).join("")}
 ${lines.map((line, i) => `<polyline points="${line.map((n, j) => x(j) + "," + y(n)).join(" ")}" fill="none" stroke="${i ? "#ffda97" : "#ff6a21"}" stroke-width="${i ? 2 : 4}" pathLength="1" />`).join("")}
 <path id="cursor" stroke="white" d="M0 6V144"/>
 <circle r="5" fill="#ff7025" stroke="white"/><circle r="3" fill="#ffda97" stroke="#09162b"/></svg>
 <input id="gameIndex" type="range" min="1" max="${count}" value="${count}">
 <div class="axis">Opening game<span>Latest final</span></div></section>`;
}
export function bindChase(lines) {
  const root = document.querySelector(".chase"),
    slider = root.querySelector("input");
  slider.oninput = () => {
    const i = slider.value - 1,
      x = 12 + (300 * i) / (slider.max - 1);
    root
      .querySelector("#cursor")
      .setAttribute("transform", `translate(${x} 0)`);
    root.querySelector("#gameNo").value = i + 1;
    root.querySelectorAll("circle").forEach((dot, j) => {
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", 139 - lines[j][i] * 8);
      root.querySelector(j ? "#awayWins" : "#homeWins").textContent =
        lines[j][i];
    });
    slider.setAttribute(
      "aria-valuetext",
      `Game ${i + 1}, Chicago ${lines[0][i]} wins, San Francisco ${lines[1][i]} wins`,
    );
  };
  slider.oninput();
}
