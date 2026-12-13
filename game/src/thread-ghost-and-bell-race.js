// thread-ghost-and-bell-race.js — the run itself: a timed, counted race against
// THE CARTOGRAPHER's ghost, on a thinning Ariadne thread you can rewind along.
// The bell tolls every 12 seconds and every brass bell-wall slides. Two more
// pressures: an ECHO PING you fire to reveal the map around you (it costs
// thread), and a TIDE that floods the lowest rows as the clock runs.
import { districtByIndex } from "./twenty-four-named-districts.js";
import { carvePerfectMaze, placeSlidingBellWalls, canWalk, shortestPathToExit, scatterPickups, DIRECTIONS } from "./seeded-maze-and-bellwalls.js";

export const BELL_EVERY_SECONDS = 12;
export function newBellwallRun(districtIndex, seedBase = 20261212) {
  const district = districtByIndex(districtIndex);
  const seed = seedBase + districtIndex * 104729;
  const maze = carvePerfectMaze(district.cols, district.rows, seed);
  const bellWalls = placeSlidingBellWalls(maze, district.bellWalls, seed);
  const start = { x: 0, y: maze.rows - 1 };
  const exit = { x: maze.cols - 1, y: 0 };
  const solution = shortestPathToExit(maze, bellWalls.map((b) => ({ ...b, open: true })), start, exit);
  const coins = scatterPickups(maze, district.coins, seed + 31, [start, exit]);
  const keys = scatterPickups(maze, district.keys, seed + 57, [start, exit, ...coins]);
  const spools = scatterPickups(maze, 3, seed + 91, [start, exit, ...coins, ...keys]);
  const run = {
    districtIndex, district, maze, bellWalls, start, exit, solution, coins, keys, spools,
    player: { ...start }, ghostProgress: 0, mappedCells: new Set(), threadTrail: [{ ...start }],
    seconds: 0, steps: 0, coinsTaken: 0, keysTaken: 0, bellsRung: 0, thread: 100,
    echoesPinged: 0, echoUntil: 0, echoPhase: 0, tideRows: 0,
    nextBellIn: BELL_EVERY_SECONDS, bellBanner: "", bellBannerUntil: 0, finished: false,
    log: [`13 Dec — entered ${district.name}`, "The Cartographer set off ahead of you"],
  };
  revealAroundPlayer(run);
  return run;
}
export function revealAroundPlayer(run) {
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const x = run.player.x + dx, y = run.player.y + dy;
    if (x >= 0 && y >= 0 && x < run.maze.cols && y < run.maze.rows) run.mappedCells.add(y * run.maze.cols + x);
  }
}
export function mapPercentFilled(run) {
  return Math.round((100 * run.mappedCells.size) / (run.maze.cols * run.maze.rows));
}
// ECHO PING: fire a sonar ring off the bell-metal. It reveals every cell in a
// radius of five and points at the exit, but the vibration frays your thread.
export function pingTheEcho(run) {
  if (run.finished || run.thread < 4) return false;
  run.echoesPinged += 1;
  run.thread = Math.max(0, run.thread - 4);
  run.echoUntil = run.seconds + 2.2;
  run.echoPhase = 0;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    if (dx * dx + dy * dy > 27) continue;
    const x = run.player.x + dx, y = run.player.y + dy;
    if (x >= 0 && y >= 0 && x < run.maze.cols && y < run.maze.rows) run.mappedCells.add(y * run.maze.cols + x);
  }
  run.log.unshift(`Echo ping ${run.echoesPinged} — the map blooms, exit ${exitCompassPoint(run)}`);
  return true;
}
export function exitCompassPoint(run) {
  const dx = run.exit.x - run.player.x, dy = run.exit.y - run.player.y;
  const ns = dy < -1 ? "N" : dy > 1 ? "S" : "";
  const ew = dx > 1 ? "E" : dx < -1 ? "W" : "";
  return (ns + ew) || "HERE";
}
// THE TIDE: floodwater climbs one row every 45 seconds, capping at 45% of the
// district. Wading a flooded cell drags at your thread.
export function tidePercent(run) {
  return Math.round((100 * run.tideRows) / run.maze.rows);
}
export function cellIsFlooded(run, x, y) {
  return y >= run.maze.rows - run.tideRows;
}
export function tryStep(run, directionLabel) {
  if (run.finished) return false;
  const direction = DIRECTIONS.find((d) => d.label === directionLabel);
  if (!direction || !canWalk(run.maze, run.bellWalls, run.player.x, run.player.y, direction)) return false;
  run.player = { x: run.player.x + direction.dx, y: run.player.y + direction.dy };
  run.steps += 1;
  run.thread = Math.max(0, run.thread - 0.35);
  if (cellIsFlooded(run, run.player.x, run.player.y)) {
    run.thread = Math.max(0, run.thread - 1.2);
    if (run.steps % 9 === 0) run.log.unshift("Wading the tide — your thread drags in the flood");
  }
  run.threadTrail.push({ ...run.player });
  revealAroundPlayer(run);
  for (const coin of run.coins) if (!coin.taken && coin.x === run.player.x && coin.y === run.player.y) { coin.taken = true; run.coinsTaken += 1; }
  for (const key of run.keys) if (!key.taken && key.x === run.player.x && key.y === run.player.y) { key.taken = true; run.keysTaken += 1; run.log.unshift(`Brass key ${run.keysTaken}/${run.district.keys} — the exit gate listens`); }
  for (const spool of run.spools) if (!spool.taken && spool.x === run.player.x && spool.y === run.player.y) { spool.taken = true; run.thread = Math.min(100, run.thread + 30); run.log.unshift("Thread spool — your Ariadne thread is whole again"); }
  if (run.player.x === run.exit.x && run.player.y === run.exit.y) {
    run.finished = true;
    run.log.unshift(`EXIT REACHED in ${formatRunClock(run.seconds)} — district ${run.districtIndex + 1} of 24 done`);
  }
  return true;
}
export function ringTheBell(run, rungByHand) {
  let opened = 0, shut = 0;
  for (const wall of run.bellWalls) { wall.open = !wall.open; wall.slidePhase = 1; if (wall.open) opened++; else shut++; }
  run.bellsRung += 1;
  run.nextBellIn = BELL_EVERY_SECONDS;
  if (rungByHand) run.thread = Math.max(0, run.thread - 6);
  run.bellBanner = `BELL TOLLS — ${opened} WALLS SLIDE OPEN, ${shut} SLIDE SHUT`;
  run.bellBannerUntil = run.seconds + 2.6;
  run.log.unshift(`Bell ${run.bellsRung}: ${opened} passages opened, ${shut} closed`);
}
export function rewindAlongThread(run, cellsBack = 10) {
  if (run.threadTrail.length <= 1 || run.thread < 4) return false;
  const target = run.threadTrail[Math.max(0, run.threadTrail.length - 1 - cellsBack)];
  run.player = { ...target };
  run.threadTrail = run.threadTrail.slice(0, run.threadTrail.length - cellsBack);
  run.thread = Math.max(0, run.thread - 4);
  run.steps += cellsBack;
  revealAroundPlayer(run);
  run.log.unshift(`Rewound ${cellsBack} steps along your thread`);
  return true;
}
export function tickTheRace(run, deltaSeconds) {
  if (run.finished) return;
  run.seconds += deltaSeconds;
  run.nextBellIn -= deltaSeconds;
  run.ghostProgress = Math.min(1, run.seconds / run.district.ghostSeconds);
  const tideBefore = Math.floor(run.tideRows);
  run.tideRows = Math.min(run.maze.rows * 0.45, run.seconds / 45);
  if (Math.floor(run.tideRows) > tideBefore)
    run.log.unshift(`Tide climbs — row ${run.maze.rows - Math.floor(run.tideRows)} is under water`);
  if (run.seconds < run.echoUntil) run.echoPhase = Math.min(1, run.echoPhase + deltaSeconds / 2.2);
  for (const wall of run.bellWalls) wall.slidePhase = Math.max(0, wall.slidePhase - deltaSeconds * 1.4);
  if (run.nextBellIn <= 0) ringTheBell(run, false);
}
export function ghostCellOnSolution(run) {
  const index = Math.min(run.solution.length - 1, Math.floor(run.ghostProgress * run.solution.length));
  return run.solution[index] || run.start;
}
export function playerProgressAlongSolution(run) {
  let best = 0;
  run.solution.forEach((cell, i) => { if (cell.x === run.player.x && cell.y === run.player.y) best = Math.max(best, i); });
  return run.solution.length > 1 ? best / (run.solution.length - 1) : 0;
}
export function formatRunClock(seconds) {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60), t = Math.floor((seconds % 1) * 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${t}`;
}
export function stageMidRunForScreenshot(run, fractionAlong, seconds, steps, coinsTaken) {
  // Open every bell-wall while staging so the walk follows the solution,
  // then restore the alternating open/shut pattern for the picture.
  run.bellWalls.forEach((wall) => { wall.open = true; });
  const upto = Math.max(1, Math.floor(run.solution.length * fractionAlong));
  for (let i = 1; i < upto; i++) {
    const from = run.solution[i - 1], to = run.solution[i];
    const label = DIRECTIONS.find((d) => d.dx === to.x - from.x && d.dy === to.y - from.y)?.label;
    if (label) tryStep(run, label);
  }
  run.bellWalls.forEach((wall, i) => { wall.open = i % 2 === 0; });
  run.seconds = seconds; run.steps = steps; run.coinsTaken = coinsTaken;
  run.coins.slice(0, coinsTaken).forEach((c) => { c.taken = true; });
  run.keysTaken = Math.min(2, run.district.keys);
  run.keys.slice(0, run.keysTaken).forEach((k) => { k.taken = true; });
  run.bellsRung = Math.floor(seconds / BELL_EVERY_SECONDS);
  run.nextBellIn = 4;
  run.ghostProgress = Math.min(0.97, fractionAlong + 0.07);
  run.thread = 61;
  // Stage the new pressures mid-run: tide already up, an echo ring mid-bloom.
  run.tideRows = Math.min(run.maze.rows * 0.45, seconds / 45);
  run.echoesPinged = Math.max(1, Math.floor(seconds / 40));
  run.echoUntil = seconds + 99;
  run.echoPhase = 0.55;
  pingRevealOnly(run);
  run.log.unshift(`Echo ping ${run.echoesPinged} — exit ${exitCompassPoint(run)}, tide at ${tidePercent(run)}%`);
  return run;
}
function pingRevealOnly(run) {
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    if (dx * dx + dy * dy > 27) continue;
    const x = run.player.x + dx, y = run.player.y + dy;
    if (x >= 0 && y >= 0 && x < run.maze.cols && y < run.maze.rows) run.mappedCells.add(y * run.maze.cols + x);
  }
}
