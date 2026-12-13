// keyboard-mouse-and-bell-sound.js — boots Bellwall, wires keyboard + mouse,
// synthesises the bell toll, and stages the four screenshot states.
import { newBellwallRun, tryStep, ringTheBell, rewindAlongThread, tickTheRace, stageMidRunForScreenshot, pingTheEcho } from "./thread-ghost-and-bell-race.js";
import { drawWholeBellwallScreen } from "./render-maze-map-and-hud.js";

const canvas = document.getElementById("bellwall-canvas");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
let run = newBellwallRun(6);
const ui = { showHelp: false, showWin: false };
let audio = null;
export function tollTheSynthesisedBell() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    for (const [freq, gain] of [[196, 0.22], [294, 0.12], [392, 0.07]]) {
      const osc = audio.createOscillator(), amp = audio.createGain();
      osc.frequency.value = freq; amp.gain.setValueAtTime(gain, audio.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1.6);
      osc.connect(amp).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + 1.7);
    }
  } catch { /* sound is a garnish; the game plays silent too */ }
}
export function stageScreenshotState(name) {
  if (name === "cover") { run = stageMidRunForScreenshot(newBellwallRun(13), 0.58, 147.4, 264, 41); }
  if (name === "bell") {
    run = stageMidRunForScreenshot(newBellwallRun(15), 0.44, 126.2, 217, 34);
    ringTheBell(run, true); run.bellBannerUntil = run.seconds + 99; run.nextBellIn = 12;
  }
  if (name === "map") { run = stageMidRunForScreenshot(newBellwallRun(19), 0.83, 251.8, 392, 61); run.thread = 38; }
  if (name === "win") {
    run = stageMidRunForScreenshot(newBellwallRun(23), 0.99, 324.6, 468, 91);
    run.finished = true; run.ghostProgress = 0.91; ui.showWin = true;
  }
}
if (shot) stageScreenshotState(shot);
const KEY_TO_STEP = { ArrowUp: "up", KeyW: "up", ArrowRight: "right", KeyD: "right", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left" };
window.addEventListener("keydown", (event) => {
  if (KEY_TO_STEP[event.code]) { tryStep(run, KEY_TO_STEP[event.code]); event.preventDefault(); }
  else if (event.code === "Space") { ringTheBell(run, true); tollTheSynthesisedBell(); event.preventDefault(); }
  else if (event.code === "KeyE") { if (pingTheEcho(run)) tollTheSynthesisedBell(); }
  else if (event.code === "KeyR") rewindAlongThread(run);
  else if (event.code === "KeyH") ui.showHelp = !ui.showHelp;
  else if (event.code === "KeyN" && run.finished) { run = newBellwallRun((run.districtIndex + 1) % 24); ui.showWin = false; }
});
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (1280 / rect.width), y = (event.clientY - rect.top) * (720 / rect.height);
  if (ui.showHelp) { ui.showHelp = false; return; }
  if (x > 1080 && y < 100) { ringTheBell(run, true); tollTheSynthesisedBell(); return; }
  const cell = Math.min(744 / run.maze.cols, 520 / run.maze.rows);
  const ox = 34 + (744 - cell * run.maze.cols) / 2, oy = 108 + (520 - cell * run.maze.rows) / 2;
  const gx = Math.floor((x - ox) / cell), gy = Math.floor((y - oy) / cell);
  const dx = gx - run.player.x, dy = gy - run.player.y;
  if (Math.abs(dx) + Math.abs(dy) === 1)
    tryStep(run, dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up");
});
let last = performance.now();
function frame(now) {
  const delta = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    const bellsBefore = run.bellsRung;
    tickTheRace(run, delta);
    if (run.bellsRung > bellsBefore) tollTheSynthesisedBell();
  }
  drawWholeBellwallScreen(ctx, run, ui);
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
