import { initIntel } from "./intel.js";
import { crest, comparison, chase, bindChase } from "./visuals.js";
import { issue, bindIssue, film } from "./issue.js";
import { lake, startLake } from "./lake.js";
let releaseBook;
import { arcade, launch } from "./arcade.js";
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
  "Loop Arcade",
  "Inside the Loop",
];
const images = [
  "art/clinch.webp",
  ...["0", "1", "2", "3", "scene0", "scene1", "scene2"].map(
    (i) => "art/" + i + ".webp",
  ),
  "art/loop.webp",
];
const categories = [
  "Home",
  "Game day",
  "Team intel",
  "Playoff picture",
  "Fan culture",
  "Newsroom",
  "History",
  "Game selection",
  "Playoff atlas",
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
  if (e.key === "Escape" && !$("#inbox").open) {
    menu(false);
    $("#menu").focus();
  }
});
const read = async (path) => (await fetch("./data/" + path + ".json")).json();
let c, w, reports, faces, profiles, finals, services, inbox;
try {
  [c, w, reports, faces, profiles, finals, services, inbox] = await Promise.all(
    [
      "club",
      "week",
      "edition-2026-12-25",
      "portraits",
      "profiles",
      "finals",
      "services",
      "inbox",
    ].map(read),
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
    "The Bear Down",
    "Loop",
    w.seeds.find(([name]) => name === "Chicago")[1] + " • " + w.status,
    1,
    "Lions preview",
  ],
  [w.opponent, "Is next", w.nextLine, 3, "The War Room"],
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
 <a class="wire" href="#war"><b>NFC • ${w.raceBoard.results[0][0]}</b> ${w.raceBoard.title} ${arrow}</a><section class="explore"><div class="railTitle"><h2>Explore the Loop</h2><i></i><button aria-label="Scroll left">${arrow}</button><button aria-label="Scroll right">${arrow}</button></div>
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
    $(".hero video")?.remove();
    if (index === 1) $(".hero").insertAdjacentHTML("afterbegin", film());
    $("#copy").innerHTML =
      `<div class="label">${index === 0 ? "Stay in the Loop! Bear Down!" : "Chicago Bears Fan Universe"}</div><div class="sceneTitle"><h1>${a}<br><em>${b}</em></h1>${index === 0 ? '<button id="whatsNew" aria-haspopup="dialog" aria-controls="inbox">—&gt; See What’s New! &lt;—</button>' : ""}</div>${index === 0 ? `<div class="finalScore"><b>FINAL • CHI</b> ${reports.quarters[1][5]} <span>–</span> ${reports.quarters[2][5]} <b>GB</b></div>` : ""}<p>${line}</p><div class="actions"><a class="primary" href="#${d === 7 ? "arcade/hail" : routes[d]}">${cta} ${arrow}</a><a href="#${index === 2 ? "field" : "arcade"}"><svg width="22" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4h12q3 0 4 6l1 6q-1 4-6-2H7q-5 6-6 2l1-6q1-6 4-6ZM5 9h6M8 6v6m7-3h2m1-2h2"/></svg>${index === 2 ? "Game day" : "Play Arcade"}</a></div>`;
    if (index === 0) $("#whatsNew").onclick = () => $("#bell").click();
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
  snowfall();
}
function snowfall() {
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
function poster() {
  return '<a class="grated" href="art/grated.webp" target="_blank" rel="noopener"><img src="art/grated.webp" alt="Cheese fully grated. Bear down! Lions are next!"><span>Open full poster</span></a>';
}
function recap() {
  return `<section class="recap"><div><small>Christmas Day • Soldier Field</small>
 <h2>${reports.teamNames.map((name, i) => name + " " + reports.quarters[i + 1][5]).join(" • ")}</h2>
 ${table(reports.quarters)}
 <h3>One stop. Two knees.</h3><p>${reports.story}</p>
 ${source(reports.pbp, "Final drive")}${source(reports.clinch, "Playoff berth confirmed")}</div>${poster()}</section>
 <h3>Game balls</h3><section class="stars">${reports.stars.map(([name, num, line]) => `<div>${headshot(name)}<div><b>${name}</b><strong>${num}</strong>${line}</div></div>`).join("")}</section>
 <h3>How the lead changed</h3><small>Score • Chicago first</small>
 ${reports.plays.map(([time, play, score]) => `<div class="scoring"><time>${time}</time><span>${esc(play)}</span><b>${score}</b></div>`).join("")}
 <h3>Inside the win</h3>
 <p>${reports.inside}</p>
 ${table(reports.team)}
 <h3>23:07 off the clock</h3>
 <p>All three Bears touchdowns came on drives of at least 12 plays. The longest went 94 yards before Williams found Odunze from the one.</p>
 ${table(reports.drives)}${source(reports.pbp, "ESPN play-by-play")}<details><summary>Chicago player box score</summary>${panels(reports.box)}</details>${source(reports.url, "ESPN box score")}
 <hr class="divider">`;
}
function showdown() {
  const record = Object.fromEntries(w.seeds);
  return `<section class="northGame"><small>NFC North • Week ${w.week}</small><h2>${esc(w.issue)}</h2>
 <div>${["Detroit", "Chicago"].map((name) => `<div>${crest(name)}<strong>${record[name]}</strong>${name}</div>`).join("<span>AT</span>")}</div>
 <p>${esc(w.nextLine)}</p>${source(w.race, "Division tiebreakers")}</section>`;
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
  return (
    showdown() +
    `<small>Up next • Week ${w.week} • ${day} CT</small><h2>Chicago vs ${w.opponent}</h2><div id="clock"></div><p>${w.broadcast}</p>${source(w.weather, w.forecast + " • NWS " + w.date)}
 <h3>Keys to victory • Analysis</h3>${w.keys.map((k) => "<p>" + k + "</p>").join("")}${comparison(w.comparison)}${source(w.scouting, "Monday box score")}${source(c.urls.stats, "Chicago")}${source(w.opponentSource, w.opponent)}
 <details><summary>Last game • Packers at Bears</summary>${recap()}</details><h3>Regular season</h3>${c.games.map((g) => '<p class="row">Week ' + esc(g.replace(/(AT|VS) (\w+) (.*?) \2/, "$1 $3 $2").replace("FINAL ", "")) + "</p>").join("")}${source(c.urls.schedule, "Official schedule")}`
  );
}
function headshot(name) {
  const profile = profiles[name];
  if (!profile) return crest("CHI");
  return `<a class="headshot" href="${esc(profile.profile)}" target="_blank" rel="noopener" aria-label="${esc(name)} on ChicagoBears.com"><img loading="lazy" src="${esc(profile.photo)}" alt="${esc(name)}"></a>`;
}
main.addEventListener(
  "error",
  (event) => {
    const img = event.target;
    if (img.matches?.(".headshot img")) img.outerHTML = crest("CHI");
  },
  true,
);
function portraits() {
  const rows = c.roster.Active.slice(1);
  const leaders = [
    ["Passing", 0, 3],
    ["Receiving", 1, 2],
    ["Rushing", 0, 2],
  ];
  return (
    '<div class="railTitle"><h2>Player gallery</h2><i></i><button aria-label="Previous players">' +
    arrow +
    '</button><button aria-label="Next players">' +
    arrow +
    '</button></div><div class="portraits" tabindex="0" role="region" aria-label="Active players">' +
    faces
      .map((name, i) => {
        const player = rows.find((r) => r[0] === name);
        if (!player) return "";
        const [cat, row, col] = leaders[i] || [];
        const stat = cat && c.stats[cat][row + 1];
        return `<figure data-jersey="${esc(player[1])}">${headshot(name)}<figcaption>${esc(name)}<br><b>#${player[1]} • ${player[2]}</b> ${stat && stat[0] === name ? stat[col] + " YDS" : esc(player[7])}</figcaption></figure>`;
      })
      .join("") +
    '</div><p class="date">Photos • Chicago Bears active roster</p>'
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
    headline(w.headlines[0]) +
      "<h2>Week 16 • Final injury report</h2><p>Practice participation and pregame status for December 25. Detroit week designations are pending.</p><p>DNP · Did not practice &nbsp; LP · Limited &nbsp; FP · Full &nbsp; (–) · No designation</p>" +
      c.injury
        .map((rows, i) => "<h3>" + reports.teamNames[i] + "</h3>" + table(rows))
        .join("") +
      source(c.urls.injury, "Official injury report"),
    "<h2>Through Week 16</h2><p>Season totals include the Christmas final. League ranks reflect yards per game through all 16 Week 16 finals.</p>" +
      table(w.metrics) +
      Object.entries(w.sources)
        .map(([k, url]) => source(url, k))
        .join("") +
      source(c.urls.stats, "Team statistics") +
      source(reports.url, "Week 16 additions") +
      "<p>Season tables reflect the club’s published player totals.</p>" +
      panels(c.stats),
  ][i];
  if (!i)
    $("#panel input").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      document
        .querySelectorAll(".portraits figure")
        .forEach((f) => (f.hidden = !f.textContent.toLowerCase().includes(q)));
      for (const d of main.querySelectorAll("details")) {
        for (const r of d.querySelectorAll("tbody tr"))
          r.hidden = ![...r.cells]
            .slice(0, 3)
            .some((cell) => cell.textContent.toLowerCase().includes(q));
        d.open = !!q || d === $("#panel details");
        d.hidden = !d.querySelector("tbody tr:not([hidden])");
      }
    };
}
function headline([title, body, url, label, players = []]) {
  const art = players
    .map((name) => {
      if (!profiles[name]) return "";
      const row = c.stats.Rushing.find((r) => r[0] === name);
      return `<div class="feature">${headshot(name)}<div><small>${row ? "Rushing • Season" : "Chicago • Safety"}</small><strong>${esc(name)}</strong>${row ? `<b>${row[2]} YDS　 ${row[5]} TD</b>` : ""}</div></div>`;
    })
    .join("");

  return `<div class="features">${art}</div><h2>${esc(title)}</h2><p>${esc(body)}</p>${source(url, label)}`;
}
function board() {
  const b = w.raceBoard;
  return `<section class="road">
 <small>NFC playoff picture</small><h2>One game back of San Francisco</h2>
 ${w.seeds
   .slice(0, 2)
   .map(
     ([team, record], i) =>
       `<div class="pace"><b>0${i + 1}</b>${crest(team)}<span>${esc(team)}</span><strong>${record}</strong></div>`,
   )
   .join("")}
 <p>${esc(b.deck)}</p></section>
 ${chase(b.wins)}
 <h3>What changed</h3>
 ${b.results.map(([score, impact, id]) => `<div class="impact">${source("https://www.espn.com/nfl/game/_/gameId/" + id, score)}<p>${esc(impact)}</p></div>`).join("")}
 <h3>Who to pull for</h3>
 ${b.watch.map(([date, match, team]) => `<div class="cheer"><small>${esc(date)}</small><span>${esc(match)}</span><b>${crest(team)}</b></div>`).join("")}
 <h3>Play out the finish</h3><p>Philadelphia kicks off in San Francisco at the same time as Bears–Lions. Pull for the Eagles.</p>
 <p>Give Chicago two wins and a 14–3 finish. Pick the winners of San Francisco’s last two games. No ties.</p>
 <section class="sim">${b.watch
   .filter((row) => row[1].includes("49ers"))
   .map(
     ([date, match], i) =>
       `<fieldset><legend>${date} • ${match}</legend>${match
         .split(" at ")
         .map(
           (t) =>
             `<label><input type="radio" name="pick${i}" value="${t}" ${t === "49ers" ? "checked" : ""}><span>${t}</span></label>`,
         )
         .join("")}</fieldset>`,
   )
   .join("")}<output aria-live="polite" id="verdict"></output></section>
 <details><summary>All four finishes</summary>${table(b.scenarios)}</details>
 <p>${esc(b.explanation)}</p><p>Common opponents • ${esc(b.opponents)}</p>
 ${source(b.rules, "NFL tiebreakers")}${b.schedules.map((s, i) => source(s, i ? "49ers schedule" : "Bears schedule")).join("")}
 <hr class="divider">`;
}
function bindBoard() {
  const sim = $(".sim");
  function update() {
    const index = Array.from(sim.querySelectorAll("input:checked")).reduce(
      (n, p, i) => n + (p.value === "49ers" ? 0 : 2 ** i),
      0,
    );
    const [finish, record, result] = w.raceBoard.scenarios[index + 1];
    $("#verdict").innerHTML =
      `<small>SF ${record} • ${finish}</small><strong>Chicago • ${result}</strong>${esc(w.raceBoard.outcomes[index])}`;
  }
  sim.onchange = update;
  update();
}

function war() {
  const seed = (n) => n + " • " + w.seeds[n - 1][0];
  return (
    showdown() +
    board() +
    `<details id="finals"><summary>Around the Loop • NFL Week ${finals.week} • ${finals.finals.length} games</summary>${finals.finals.map((f) => '<div class="row">' + source("https://www.espn.com/nfl/game/_/gameId/" + f.id, f.score) + "</div>").join("")}</details>` +
    "<small>Playoff berth clinched • NFC No. 2</small><h2>NFC North</h2>" +
    w.north
      .map(
        ([team, wins, losses]) =>
          `<div class="division">${crest(team)}<div>${team}<div class="tracks"><i style="--size:${(wins / 17) * 100}%"></i></div></div><strong>${wins}–${losses}</strong></div>`,
      )
      .join("") +
    "<h3>Chicago through 15 games</h3>" +
    table(reports.splits) +
    source(reports.standings, "NFL standings") +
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
    source(w.race, "Chicago Bears playoff scenarios") +
    source(reports.standings, "NFL standings")
  );
}
const pages = [
  null,
  field,
  hall,
  war,
  () =>
    `${lake()}<h2>The skyline walk</h2><p>Start with the skyline at Adler Planetarium. Follow the water west past the Shedd Aquarium, then turn south for the stadium colonnades. On a winter Sunday the last stretch smells like charcoal and grilled onions.</p><h3>Tailgate roll call</h3>${["Navy & orange layers", "Hand warmers", "Italian beef & giardiniera", "Mobile tickets", "Portable charger"].map((s, i) => `<label class="row"><input type="checkbox" data-item="${i}"> ${s}</label>`).join("")}`,
  () =>
    `<a class="wire" href="#war">${w.raceBoard.title} • War Room ${arrow}</a>` +
    headline([
      "Winner takes the North",
      w.raceBoard.deck,
      w.race,
      "Bears • Playoff scenarios",
    ]) +
    w.headlines.map(headline).join("") +
    "<small>Christmas at Soldier Field</small><h2>Back to the playoffs</h2><p>" +
    reports.history +
    "</p><p>" +
    reports.story +
    "</p>" +
    source(reports.pbp, "Play by play") +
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
    '<div class="recap"><div><small>December 25, 2026</small><h2>Cheese fully grated</h2><p>' +
    reports.history +
    "</p><p>" +
    reports.story +
    "</p>" +
    source(reports.clinch, "Bears archive") +
    "</div>" +
    poster() +
    "</div>" +
    w.years
      .map(
        ([y, title, t], j) =>
          `<details open><summary>${y} • ${title}</summary><img class="memory" src="art/story${j}.webp" alt="Illustrated scene from ${y}"><p>${t}</p></details>`,
      )
      .join("") +
    source(w.history, "Pro Football Hall of Fame"),
  arcade,
  () => issue(c, w, reports),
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
  releaseBook?.();
  releaseBook = null;
  if (location.hash === "#lake/chug")
    history.replaceState(null, "", "#arcade/chug");
  const i = Math.max(0, routes.indexOf(location.hash.slice(1).split("/")[0]));
  document.onkeydown = null;
  menu(false);
  document.title = names[i] + " | The Bear Down Loop";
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
    main.innerHTML = `<article><div class="banner" style="--image:url(${images[i]})"><div class="label">${categories[i]}</div><h1>${names[i]}</h1></div><div class="content">${[1, 2, 3, 5].includes(i) ? '<p class="date">Snapshot • ' + w.stamp + "</p>" : ""}${pages[i]()}</div></article>`;
  if (i === 1 || i === 8) $(".banner").insertAdjacentHTML("afterbegin", film());
  if (i === 3) {
    const hero = $(".banner");
    hero.classList.add("hunt");
    hero.insertAdjacentHTML(
      "afterbegin",
      '<canvas aria-hidden="true"></canvas>',
    );
    snowfall();
    bindBoard();
    bindChase(w.raceBoard.wins);
  }
  if (i === 4) startLake(tone);
  if (i === 8) {
    $("article").classList.add("publication");
    releaseBook = bindIssue();
  }
  if (i === 2) {
    document
      .querySelectorAll(".tabs button")
      .forEach((b, n) => (b.onclick = () => selectTab(n)));
    document.querySelectorAll(".railTitle button").forEach(
      (b, n) =>
        (b.onclick = () =>
          $(".portraits").scrollBy({
            left: (n ? 1 : -1) * $(".portraits").clientWidth,
            behavior: "smooth",
          })),
    );
    selectTab(0);
  }
  if (i === 4)
    main.querySelectorAll("input").forEach((box) => {
      const key = "tailgate" + box.dataset.item;
      box.checked = localStorage.getItem(key) === "yes";
      box.onchange = () =>
        localStorage.setItem(key, box.checked ? "yes" : "no");
    });
  if (i === 7) launch(tone);

  clock();
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
initIntel(services, inbox);
window.onhashchange = render;
render();
setInterval(clock, 1000);
if ("serviceWorker" in navigator) {
  const workers = navigator.serviceWorker;
  let active = workers.controller;
  workers.addEventListener("controllerchange", () => {
    if (active && workers.controller !== active) location.reload();
    active = workers.controller;
  });
  workers
    .register("./sw.js", { updateViaCache: "none" })
    .then((registration) => {
      const checkForUpdate = () => {
        if (!document.hidden && navigator.onLine)
          registration.update().catch(() => {});
      };
      document.addEventListener("visibilitychange", checkForUpdate);
      window.addEventListener("online", checkForUpdate);
    });
}
