import { chug, bindRace } from "./chug.js";
import { grater, startGrater } from "./grater.js";
import { play } from "./game.js";

const games = [
  {
    id: "grate",
    title: "Grate Expectations",
    subtitle: "Green Bay • Timing",
    image: "grind",
    view: grater,
    start: startGrater,
  },
  {
    id: "chug",
    title: "The Big Chug",
    subtitle: "Detroit • Speed",
    image: "story5",
    view: chug,
    start: bindRace,
  },
  {
    id: "hail",
    title: "Hail Mary",
    subtitle: "Final play • Accuracy",
    image: "1",
    view: () => '<section id="game"></section>',
    start: (tone) => play(document.querySelector("#game"), tone),
  },
];
const selected = () =>
  games.find((game) => location.hash === "#arcade/" + game.id);
export function arcade() {
  const game = selected();
  if (game)
    return `<div class="cabinet"><a class="backGames" href="#arcade">← All games</a>${game.view()}</div>`;
  return `<div class="games">${games.map(({ id, title, subtitle, image }) => `<a href="#arcade/${id}" style="--poster:url(art/${image}.webp)"><small>${subtitle}</small><h2>${title}</h2><span>Play ▸</span></a>`).join("")}</div>`;
}
export function launch(tone) {
  const game = selected();
  if (!game) return;
  document.title = game.title + " | The Bear Down Loop";
  document.querySelector(".banner h1").textContent = game.title;
  game.start(tone);
}
