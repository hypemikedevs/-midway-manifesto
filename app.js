import { play } from "./game.js";
import { toggleSound, tone } from "./audio.js";
const $ = (s) => document.querySelector(s);
const main = $("main");
const routes = [
  "tunnel",
  "field",
  "hall",
  "war",
  "lake",
  "huddle",
  "vault",
  "arcade",
  "manifesto",
];
const names = [
  "The Tunnel",
  "Soldier Field",
  "Halas Hall",
  "The War Room",
  "The Lakefront",
  "Daily Huddle",
  "The Vault",
  "The Arcade",
  "The Manifesto",
];
const images = [
  "art/arrival.webp",
  ...["0", "1", "2", "3", "scene0", "scene1", "scene2"].map(
    (i) => "art/" + i + ".webp",
  ),
  "cover.jpg",
];
const categories = [
  "Home",
  "Game day",
  "Team intel",
  "Playoff picture",
  "Fan culture",
  "Newsroom",
  "History",
  "Hail Mary",
  "Original issue",
];
const link = (i) => `<a href="#${routes[i]}">${names[i]}</a>`;
$("header nav").innerHTML = [0, 1, 2, 3, 7].map(link).join("");
$("#drawer").innerHTML = routes.map((_, i) => link(i)).join("");
function menu(open) {
  $("#drawer").hidden = !open;
  $("#menu").setAttribute("aria-expanded", open);
  $("main").inert = open;
}
$("#menu").onclick = () => menu($("#drawer").hidden);
$("#drawer").onclick = () => menu(false);
$("#sound").onclick = toggleSound;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    menu(false);
    $("#menu").focus();
  }
});
const read = async (path) => (await fetch("./data/" + path + ".json")).json();
let c, w, reports;
try {
  [c, w, reports] = await Promise.all(
    ["club", "week", "edition-2026-12-21"].map(read),
  );
} catch (e) {
  main.innerHTML = "<p>Edition unavailable. Reconnect and reload.</p>";
  throw e;
}
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const source = (url, name) =>
  `<a class="source" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}<svg aria-hidden="true" width="16" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 11 13 2H5m8 0v8"/></svg></a>`;
function table([head, ...rows]) {
  const line = (r, tag) =>
    "<tr>" + r.map((v) => `<${tag}>${esc(v)}</${tag}>`).join("") + "</tr>";
  return (
    '<div class="scroll" tabindex="0"><table><thead>' +
    line(head, "th") +
    "</thead><tbody>" +
    rows.map((r) => line(r, "td")).join("") +
    "</tbody></table></div>"
  );
}
const panels = (data) =>
  Object.entries(data)
    .map(
      ([k, v], i) =>
        `<details ${i ? "" : "open"}><summary>${esc(k)}</summary>${table(v)}</details>`,
    )
    .join("");
const arrow =
  '<svg width="21" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 10h18m-7-7 7 7-7 7"/></svg>';
const pad = (n) => String(n).padStart(2, "0");
const slides = [
  [
    "Monsters",
    "Unleashed",
    "One City. One Team. One Obsession.",
    1,
    "Enter Soldier Field",
  ],
  [
    "The North",
    "Awaits",
    "Every seed. Every matchup. Every path.",
    3,
    "The War Room",
  ],
  [
    "Fourth &",
    "Forever",
    "One throw. One catch. Zero time left.",
    7,
    "Play Hail Mary",
  ],
];
function tunnel() {
  main.innerHTML = `<section class="hero"><canvas aria-hidden="true"></canvas><div id="copy"></div>
 <div class="pager"><button aria-label="Previous scene">${arrow}</button><span></span><button aria-label="Next scene">${arrow}</button></div></section>
 <section class="explore"><div class="railTitle"><h2>Explore the Midway</h2><i></i><button aria-label="Scroll left">${arrow}</button><button aria-label="Scroll right">${arrow}</button></div>
 <div class="rail">${routes
   .slice(1)
   .map(
     (_, j) =>
       `<a href="#${routes[j + 1]}" style="background-image:url(${images[j + 1]})"><small>${categories[j + 1]}</small>${names[j + 1]}${arrow}</a>`,
   )
   .join("")}</div></section>`;
  let index = 0;
  function scene(n) {
    index = (n + slides.length) % slides.length;
    const [a, b, line, d, cta] = slides[index];
    $(".hero").style.setProperty(
      "--image",
      "url(" + images[[0, 2, 3][index]] + ")",
    );
    $("#copy").innerHTML =
      `<div class="label">Chicago Bears Fan Universe</div><h1>${a}<br><em>${b}</em></h1><p>${line}</p><div class="actions"><a class="primary" href="#${routes[d]}">${cta} ${arrow}</a><a href="#${index === 2 ? "field" : "arcade"}"><svg width="22" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4h12q3 0 4 6l1 6q-1 4-6-2H7q-5 6-6 2l1-6q1-6 4-6ZM5 9h6M8 6v6m7-3h2m1-2h2"/></svg>${index === 2 ? "Game day" : "Play Arcade"}</a></div>`;
    $(".pager span").innerHTML =
      pad(index + 1) +
      ' <i style="--progress:' +
      ((index + 1) * 100) / 3 +
      '%"></i> 03';
  }
  scene(0);
  $(".pager button").onclick = () => scene(index - 1);
  $(".pager button:last-child").onclick = () => scene(index + 1);
  document.querySelectorAll(".railTitle button").forEach(
    (b, i) =>
      (b.onclick = () =>
        $(".rail").scrollBy({
          left: (i ? 1 : -1) * ($(".rail a").offsetWidth + 18),
          behavior: "smooth",
        })),
  );
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d");
  const dots = Array.from({ length: 95 }, () => [
    Math.random(),
    Math.random(),
    Math.random() * 1.6 + 0.4,
  ]);
  function snow(t) {
    if (
      !canvas.isConnected ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    if (
      canvas.width !== canvas.clientWidth ||
      canvas.height !== canvas.clientHeight
    ) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    } else ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff88";
    for (const [x, y, r] of dots)
      ctx.fillRect(
        ((x + (t * r) / 48000) % 1) * canvas.width,
        ((y + (t * r) / 14000) % 1) * canvas.height,
        r,
        r,
      );
    requestAnimationFrame(snow);
  }
  requestAnimationFrame(snow);
}
function field() {
  const day = new Date(w.kickoff).toLocaleString("en-US", {
    timeZone: "America/Chicago",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `<small>Week ${w.week} • ${day} CT</small><h2>Chicago vs ${w.opponent}</h2><div id="clock"></div><p>${w.broadcast}</p>${source(w.weather, w.forecast + " • NWS " + w.date)}
 <h3>Keys to victory • Analysis</h3>${w.keys.map((k) => "<p>" + k + "</p>").join("")}${table(w.comparison)}${source(c.urls.stats, "Chicago")}${source(w.packers, "Green Bay")}
 <h3>Regular season</h3>${c.games.map((g) => '<p class="row">Week ' + esc(g.replace(/(AT|VS) (\w+) (.*?) \2/, "$1 $3 $2").replace("FINAL ", "")) + "</p>").join("")}${source(c.urls.schedule, "Official schedule")}`;
}
function portraits() {
  const leaders = [
    ["Passing", 0, 3],
    ["Receiving", 1, 2],
    ["Rushing", 0, 2],
  ];
  return (
    '<div class="portraits">' +
    leaders
      .map(([category, row, col], i) => {
        const player = c.stats[category][row + 1];
        if (player[0] !== ["Caleb Williams", "Rome Odunze", "D'Andre Swift"][i])
          return "";
        return `<figure><img src="art/player${i}.webp" alt=""><figcaption>${player[0]}<br><b>${player[col]} YDS</b> • ${category}</figcaption></figure>`;
      })
      .join("") +
    "</div>"
  );
}
function hall() {
  return `${portraits()}<div class="tabs">${["Roster", "Depth chart", "Injuries", "Statistics"].map((t) => "<button>" + t + "</button>").join("")}</div><section id="panel"></section>`;
}
function selectTab(i) {
  document
    .querySelectorAll(".tabs button")
    .forEach((b, n) => b.setAttribute("aria-pressed", i === n));
  $("#panel").innerHTML = [
    '<input type="search" placeholder="Find a player or position" aria-label="Find a player or position">' +
      panels(c.roster) +
      source(c.urls.roster, "Roster & portraits"),
    "<p>As of " +
      w.depthDate +
      "</p>" +
      panels(c.depth) +
      source(c.urls.depth, "Club depth chart"),
    (c.injury.length
      ? c.injury.map(table).join("")
      : "<p>No official practice participation or game designations published in this snapshot.</p>") +
      source(c.urls.injury, "Official injury report") +
      "<h3>Media reports • " +
      reports.date +
      "</h3><p>" +
      reports.note +
      "</p>" +
      table([["Player", "Issue", "Report"], ...reports.injuries]) +
      source(reports.sources[1], "Windy City Gridiron"),
    table(w.metrics) +
      Object.entries(w.sources)
        .map(([k, url]) => source(url, k))
        .join("") +
      source(c.urls.stats, "Team statistics") +
      panels(c.stats),
  ][i];
  if (!i)
    $("input").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      for (const d of document.querySelectorAll("details")) {
        for (const r of d.querySelectorAll("tbody tr"))
          r.hidden = ![...r.cells]
            .slice(0, 3)
            .some((cell) => cell.textContent.toLowerCase().includes(q));
        d.open = !!q || d === $("details");
        d.hidden = !d.querySelector("tbody tr:not([hidden])");
      }
    };
}
function war() {
  const seed = (n) => n + " • " + w.seeds[n - 1][0];
  return (
    "<h2>NFC North</h2>" +
    table([["Club", "W", "L"], ...reports.north]) +
    "<h3>Clinching & rooting guide</h3><p>" +
    w.guide +
    "</p><p>" +
    w.ties +
    "</p><h3>Wild card • If the season ended today</h3><p>" +
    seed(1) +
    " — bye</p>" +
    table([["Away", "Home"], ...[2, 3, 4].map((n) => [seed(9 - n), seed(n)])]) +
    "<h3>NFC race</h3>" +
    table([
      ["Seed", "Club", "Record"],
      ...w.seeds.map((r, i) => [i + 1, ...r]),
    ]) +
    source(w.race, "Chicago Bears playoff scenarios")
  );
}
function reader() {
  return '<div class="book"><div><button>← Back</button><output></output><button>Next →</button></div><img alt=""></div>';
}
function turnBook() {
  let page = 0,
    x;
  const img = $(".book img");
  function turn(n) {
    page = Math.max(0, Math.min(6, n));
    img.src = page ? "page" + page + ".jpg" : "cover.jpg";
    $("output").textContent = img.alt = page
      ? "Page " + page + " of 6"
      : "Cover";
    $(".book button").disabled = !page;
    $(".book button:last-child").disabled = page === 6;
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      img.animate(
        [
          { transform: "perspective(900px) rotateY(-40deg)", opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 360 },
      );
  }
  turn(0);
  $(".book button").onclick = () => turn(page - 1);
  $(".book button:last-child").onclick = () => turn(page + 1);
  img.ontouchstart = (e) => (x = e.touches[0].clientX);
  img.ontouchend = (e) => {
    let dx = x - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 55) turn(page + Math.sign(dx));
  };
  document.onkeydown = (e) => {
    if (e.key.startsWith("Arrow") && ["Left", "Right"].includes(e.key.slice(5)))
      turn(page + (e.key === "ArrowRight" ? 1 : -1));
  };
}
const pages = [
  null,
  field,
  hall,
  war,
  () =>
    `<h2>From the grill to the grandstand</h2><p>Start with the skyline at Adler Planetarium. Follow the water west past the Shedd Aquarium, then turn south for the stadium colonnades. On a winter Sunday the last stretch smells like charcoal and grilled onions.</p><h3>Tailgate roll call</h3>${["Navy & orange layers", "Hand warmers", "Italian beef & giardiniera", "Mobile tickets", "Portable charger"].map((s, i) => `<label class="row"><input type="checkbox" data-item="${i}"> ${s}</label>`).join("")}`,
  () =>
    "<h2>From Halas Hall</h2>" +
    c.news
      .map(
        ([title, url]) =>
          '<div class="row">' +
          source(
            url,
            title.split(
              / (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d/,
            )[0],
          ) +
          "</div>",
      )
      .join("") +
    "<h2>Transactions</h2>" +
    table([["Date", "Move"], ...c.moves.slice(1)]) +
    source(c.urls.moves, "Transactions"),
  () =>
    w.years
      .map(
        ([y, title, t]) =>
          `<details open><summary>${y} • ${title}</summary><p>${t}</p></details>`,
      )
      .join("") + source(w.history, "Pro Football Hall of Fame"),
  () => '<section id="game"></section>',
  reader,
];
function clock() {
  const el = $("#clock");
  if (!el) return;
  const t = Math.floor((Date.parse(w.kickoff) - Date.now()) / 1000);
  el.textContent =
    t > 0
      ? [86400, 3600, 60, 1]
          .map(
            (v, i) =>
              pad(Math.floor(t / v) % [1000, 24, 60, 60][i]) +
              ["d", "h", "m", "s"][i],
          )
          .join(" ")
      : "Kickoff time passed";
}
function render() {
  const i = Math.max(0, routes.indexOf(location.hash.slice(1)));
  document.onkeydown = null;
  menu(false);
  document.title = names[i] + " | Midway Manifesto";
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.setAttribute(
        "aria-current",
        a.hash === "#" + routes[i] ? "page" : "false",
      ),
    );
  if (!i) tunnel();
  else
    main.innerHTML = `<article><div class="banner" style="--image:url(${images[i]})"><div class="label">${categories[i]}</div><h1>${names[i]}</h1></div><div class="content">${[1, 2, 3, 5].includes(i) ? '<p class="date">Snapshot • ' + ([1, 3].includes(i) ? w.date : c.date) + "</p>" : ""}${pages[i]()}</div></article>`;
  if (i === 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $(".banner").insertAdjacentHTML(
      "afterbegin",
      '<video src="art/lights.mp4" muted autoplay playsinline loop aria-hidden="true"></video>',
    );
  }
  if (i === 2) {
    document
      .querySelectorAll(".tabs button")
      .forEach((b, n) => (b.onclick = () => selectTab(n)));
    selectTab(0);
  }
  if (i === 4)
    document.querySelectorAll("input").forEach((box) => {
      const key = "tailgate" + box.dataset.item;
      box.checked = localStorage.getItem(key) === "yes";
      box.onchange = () =>
        localStorage.setItem(key, box.checked ? "yes" : "no");
    });
  if (i === 7) play($("#game"), tone);
  if (i === 8) turnBook();
  clock();
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
window.onhashchange = render;
render();
setInterval(clock, 1000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
