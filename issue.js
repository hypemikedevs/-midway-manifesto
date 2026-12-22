import { PageFlip } from "./vendor/flip.js";
export const film = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  navigator.connection?.saveData
    ? ""
    : '<video class="film" muted autoplay playsinline loop aria-hidden="true" src="art/stadium.mp4"></video>';
function bars(rows) {
  const max = Math.max(...rows.map((r) => r[1]));
  return rows
    .map(
      ([name, n]) =>
        `<p class="bar">${name}<b>${n.toLocaleString()}</b><i style="width:${(n / max) * 100}%"></i></p>`,
    )
    .join("");
}
export function issue(c, w, reports) {
  const games = c.games
    .map((g) => g.match(/FINAL ([WL]) (\d+) - (\d+)/))
    .filter(Boolean);
  const spread = games.map((g) => g[2] - g[3]);
  const pages = [
    [
      "arrival",
      "Midway<br>Manifesto",
      `<p>Monsters Unleashed</p><strong>${w.seeds.find((r) => r[0] === "Chicago")[1]}</strong><p>The road to the postseason</p>`,
    ],
    [
      "0",
      "Margins",
      `<strong>+${spread.reduce((a, b) => a + b, 0)}</strong><p>Point differential • ${games.length} games</p><div class="margins">${spread.map((n, i) => `<i style="height:${Math.abs(n) * 1.8}%;${n < 0 ? "top:50%;background:#95badc" : "top:" + (50 - n * 1.8) + "%"}" title="Game ${i + 1}: ${n}"></i>`).join("")}</div><p>Scoring margin by game, oldest first. Orange bars mark wins.</p>`,
    ],
    [
      "1",
      "The North",
      bars(reports.north.map(([name, win]) => [name, win])) +
        "<p>Wins • Chicago holds the head-to-head edge over Detroit.</p>",
    ],
    [
      "2",
      "Ground game",
      bars(
        w.comparison[0]
          .slice(1)
          .map((name, i) => [
            name,
            Number(w.comparison[2][i + 1].replace(",", "")),
          ]),
      ) +
        "<p>Rushing yards • " +
        w.keys[0] +
        "</p>",
    ],
    [
      "scene1",
      "Finish drives",
      `<div class="rings">${w.metrics
        .slice(-2)
        .map(
          ([k, v]) =>
            `<div><b style="--pct:${v.split(" · ")[1]}">${v.split(" · ")[1]}</b>${k}</div>`,
        )
        .join(
          "",
        )}</div><p>Red-zone touchdowns and third-down conversions through ${games.length} games.</p>`,
    ],
    [
      "3",
      "Air attack",
      bars(
        c.stats.Receiving.slice(1)
          .sort((a, b) => b[2] - a[2])
          .slice(0, 3)
          .map((r) => [r[0], +r[2]]),
      ) + "<p>Receiving yards • Top three targets by yardage</p>",
    ],
    [
      "0",
      "The bracket",
      `<p>If the season ended today</p><small>Bye • ${w.seeds[0][0]}</small>${[2, 3, 4].map((n) => `<p class="pair">${9 - n} ${w.seeds[8 - n][0]} <b>at</b> ${n} ${w.seeds[n - 1][0]}</p>`).join("")}<p>${w.guide.split(".")[0]}.</p>`,
    ],
  ];
  return `<div class="book"><div class="turn"><button>← Back</button><output>Cover</output><button>Next →</button></div><div id="leaves">${pages.map(([image, title, body], i) => `<section class="leaf plate-${image}"><small>MM / 0${i + 1} • ${w.date}</small><h2>${title}</h2>${body}</section>`).join("")}</div>
 <p><a href="#hall">Team statistics</a> &nbsp; <a href="#war">Playoff sources</a></p>
 <details><summary>Original publication</summary>${Array.from({ length: 7 }, (_, i) => `<img loading="lazy" src="${i ? "page" + i : "cover"}.jpg" alt="Original issue • ${i ? "Page " + i : "Cover"}">`).join("")}</details></div>`;
}
export function bindIssue() {
  const leaves = document.querySelector("#leaves");
  const flip = new PageFlip(leaves, {
    width: 520,
    height: 730,
    size: "stretch",
    minWidth: 265,
    maxWidth: 520,
    minHeight: 372,
    maxHeight: 730,
    usePortrait: true,
    flippingTime: 760,
    showPageCorners: true,
    maxShadowOpacity: 0.55,
    mobileScrollSupport: false,
  });
  const [prev, next] = document.querySelectorAll(".turn button");
  function update(i) {
    document.querySelector(".turn output").textContent = i
      ? "Page " + i + " of 6"
      : "Cover";
    prev.disabled = i === 0;
    next.disabled = i === 6;
  }
  flip.on("flip", (e) => update(e.data));
  flip.loadFromHTML(leaves.querySelectorAll(".leaf"));
  update(0);
  const go = (dir) => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches)
      flip.turnToPage(flip.getCurrentPageIndex() + dir);
    else if (dir > 0) flip.flipNext("top");
    else flip.flipPrev("top");
  };
  prev.onclick = () => go(-1);
  next.onclick = () => go(1);
  document.onkeydown = (e) => {
    if (e.key === "ArrowRight") next.click();
    if (e.key === "ArrowLeft") prev.click();
  };
  return () => flip.destroy();
}
