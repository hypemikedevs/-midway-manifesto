let context,
  bed,
  index = -1;
const tracks = [
  "Bear Down • Crowd chant",
  "Lake Effect • Hip hop",
  "Sunday Brass • Fanfare",
];
export function toggleSound(event) {
  const button = event.currentTarget;
  context ??= new AudioContext();
  context.resume();
  bed?.pause();
  bed?.remove();
  index = index === 2 ? -1 : index + 1;
  const title = tracks[index] || "Music off";
  button.setAttribute("aria-pressed", index >= 0);
  button.setAttribute(
    "aria-label",
    title + ". Next: " + (tracks[index + 1] || "Off"),
  );
  let note = document.querySelector("#nowPlaying");
  if (!note) {
    note = document.createElement("span");
    note.id = "nowPlaying";
    note.role = "status";
    button.after(note);
  }
  note.textContent = title;
  clearTimeout(note.timer);
  note.timer = setTimeout(() => (note.textContent = ""), 2800);
  bed = null;
  if (index >= 0) {
    const song = new Audio("./art/music" + index + ".mp3");
    song.loop = true;
    document.body.append(song);
    bed = song;
    song.play().catch(() => {
      if (bed === song) note.textContent = "Track unavailable";
    });
  }
}
export function tone(hz) {
  if (!bed) return;
  const osc = context.createOscillator(),
    gain = context.createGain();
  osc.frequency.value = hz;
  osc.connect(gain).connect(context.destination);
  gain.gain.value = 0.07;
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
  osc.start();
  osc.stop(context.currentTime + 0.18);
}
