// render-maze-map-and-hud.js — draws the whole screen: the maze you can see,
// the marked exit, the map that fills as you walk, and the timed, counted run.
import { DISTRICTS_OF_BELLWALL, volumeFooterLine } from "./twenty-four-named-districts.js";
import { formatRunClock, mapPercentFilled, ghostCellOnSolution, playerProgressAlongSolution, tidePercent, exitCompassPoint } from "./thread-ghost-and-bell-race.js";

const INK = "#0d1120", PANEL = "#171d33", CREAM = "#f6ead2", AMBER = "#ffb43a",
  BRASS = "#e8c15a", TEAL = "#2fd4c4", RED = "#ff5d5d", VIOLET = "#b18cff", MUTED = "#9fb0d8";
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(232,193,90,.45)"; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, value, x, y, size, color, weight = 700, align = "left") {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(value, x, y);
}
export function drawBellIcon(ctx, cx, cy, scale, ringing) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ringing ? Math.sin(Date.now() / 60) * 0.18 : 0.06); ctx.scale(scale, scale);
  ctx.fillStyle = BRASS; ctx.beginPath();
  ctx.moveTo(-16, 14); ctx.quadraticCurveTo(-14, -16, 0, -20); ctx.quadraticCurveTo(14, -16, 16, 14);
  ctx.lineTo(20, 20); ctx.lineTo(-20, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6420"; ctx.fillRect(-20, 20, 40, 5);
  ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(0, 30, 6, 0, 7); ctx.fill();
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(0, -24, 5, 0, 7); ctx.fill();
  ctx.restore();
  if (ringing) { ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
    for (const r of [34, 48]) { ctx.beginPath(); ctx.arc(cx, cy, r * scale, -0.9, 0.9); ctx.stroke(); } }
}
function drawMazeDistrict(ctx, run, x, y, w, h) {
  const { maze } = run;
  const cell = Math.min(w / maze.cols, h / maze.rows);
  const ox = x + (w - cell * maze.cols) / 2, oy = y + (h - cell * maze.rows) / 2;
  const cx = (c) => ox + (c.x + 0.5) * cell, cy = (c) => oy + (c.y + 0.5) * cell;
  for (const c of maze.cells) {
    const mapped = run.mappedCells.has(c.y * maze.cols + c.x);
    ctx.fillStyle = mapped ? ((c.x + c.y) % 2 ? "#26335c" : "#2b3a68") : "#141a2e";
    ctx.fillRect(ox + c.x * cell, oy + c.y * cell, cell + 1, cell + 1);
  }
  // THE TIDE: floodwater over the lowest rows, wave-line on its surface.
  if (run.tideRows > 0.15) {
    const waterTop = oy + (maze.rows - run.tideRows) * cell;
    const flood = ctx.createLinearGradient(0, waterTop, 0, oy + maze.rows * cell);
    flood.addColorStop(0, "rgba(47,160,212,.42)"); flood.addColorStop(1, "rgba(24,80,160,.66)");
    ctx.fillStyle = flood;
    ctx.fillRect(ox, waterTop, maze.cols * cell, run.tideRows * cell);
    ctx.strokeStyle = "#7fd8f2"; ctx.lineWidth = 3; ctx.beginPath();
    for (let px = 0; px <= maze.cols * cell; px += 8)
      ctx.lineTo(ox + px, waterTop + Math.sin(px / 26 + run.seconds * 2) * 3);
    ctx.stroke();
    text(ctx, `🌊 TIDE RISING — ${tidePercent(run)}% FLOODED`, ox + 18, waterTop + 16, 16, "#bdeaff", 900);
  }
  // Ariadne thread: the red line of everywhere you have walked.
  ctx.strokeStyle = RED; ctx.lineWidth = Math.max(3, cell * 0.16); ctx.lineJoin = "round"; ctx.beginPath();
  run.threadTrail.forEach((c, i) => { if (i === 0) ctx.moveTo(cx(c), cy(c)); else ctx.lineTo(cx(c), cy(c)); });
  ctx.stroke();
  for (const coin of run.coins) if (!coin.taken) {
    ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(cx(coin), cy(coin), cell * 0.17, 0, 7); ctx.fill();
    ctx.fillStyle = "#8a5a00"; ctx.beginPath(); ctx.arc(cx(coin), cy(coin), cell * 0.08, 0, 7); ctx.fill();
  }
  for (const key of run.keys) if (!key.taken) text(ctx, "⚷", cx(key), cy(key), cell * 0.72, BRASS, 900, "center");
  for (const spool of run.spools) if (!spool.taken) {
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(cx(spool), cy(spool), cell * 0.26, 0, 7); ctx.fill();
    text(ctx, "🧵", cx(spool), cy(spool), cell * 0.5, CREAM, 400, "center");
  }
  // Exit gate: a glowing doorway worth finding, labelled so no one can miss it.
  const ex = ox + run.exit.x * cell, ey = oy + run.exit.y * cell;
  const glow = ctx.createRadialGradient(cx(run.exit), cy(run.exit), 2, cx(run.exit), cy(run.exit), cell * 1.6);
  glow.addColorStop(0, "rgba(47,212,196,.85)"); glow.addColorStop(1, "rgba(47,212,196,0)");
  ctx.fillStyle = glow; ctx.fillRect(ex - cell, ey - cell, cell * 3, cell * 3);
  ctx.fillStyle = TEAL; roundRect(ctx, ex + 3, ey + 2, cell - 6, cell - 4, 6); ctx.fill();
  text(ctx, "EXIT", cx(run.exit), cy(run.exit) - 2, Math.max(11, cell * 0.34), "#06302b", 900, "center");
  text(ctx, "▼ way out", cx(run.exit) - cell * 0.7, ey - 12, 15, TEAL, 900, "center");
  text(ctx, "START", cx(run.start) + cell * 0.4, cy(run.start) - cell * 0.62, 13, MUTED, 900, "center");
  // Walls, then brass bell-walls with slide arrows on top.
  ctx.strokeStyle = "#e9dcc0"; ctx.lineWidth = Math.max(3, cell * 0.14); ctx.lineCap = "round";
  ctx.beginPath();
  for (const c of maze.cells) {
    const px = ox + c.x * cell, py = oy + c.y * cell;
    if (c.north) { ctx.moveTo(px, py); ctx.lineTo(px + cell, py); }
    if (c.west) { ctx.moveTo(px, py); ctx.lineTo(px, py + cell); }
    if (c.south && c.y === maze.rows - 1) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
    if (c.east && c.x === maze.cols - 1) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
  }
  ctx.stroke();
  for (const wall of run.bellWalls) {
    const px = ox + wall.x * cell, py = oy + wall.y * cell;
    ctx.strokeStyle = wall.open ? TEAL : BRASS; ctx.lineWidth = Math.max(6, cell * 0.3);
    ctx.beginPath();
    if (wall.side === "east") { const slide = wall.open ? cell * 0.55 : 0; ctx.moveTo(px + cell, py + slide); ctx.lineTo(px + cell, py + cell - (wall.open ? 0 : 0)); }
    else { const slide = wall.open ? cell * 0.55 : 0; ctx.moveTo(px + slide, py + cell); ctx.lineTo(px + cell, py + cell); }
    ctx.stroke();
    const mx = wall.side === "east" ? px + cell : px + cell / 2, my = wall.side === "east" ? py + cell / 2 : py + cell;
    text(ctx, wall.open ? "⇪" : "⇩", mx, my, Math.max(14, cell * 0.5), wall.open ? TEAL : "#3a2a00", 900, "center");
  }
  // The Cartographer's ghost, racing the same solution.
  const ghost = ghostCellOnSolution(run);
  ctx.globalAlpha = 0.75; ctx.fillStyle = VIOLET;
  ctx.beginPath(); ctx.arc(cx(ghost), cy(ghost), cell * 0.34, Math.PI, 0); ctx.lineTo(cx(ghost) + cell * 0.34, cy(ghost) + cell * 0.36);
  ctx.lineTo(cx(ghost) - cell * 0.34, cy(ghost) + cell * 0.36); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  text(ctx, "GHOST", cx(ghost), cy(ghost) - cell * 0.62, 12, VIOLET, 900, "center");
  // You, with your lantern.
  const lantern = ctx.createRadialGradient(cx(run.player), cy(run.player), 2, cx(run.player), cy(run.player), cell * 2.1);
  lantern.addColorStop(0, "rgba(255,180,58,.55)"); lantern.addColorStop(1, "rgba(255,180,58,0)");
  ctx.fillStyle = lantern; ctx.fillRect(cx(run.player) - cell * 2.1, cy(run.player) - cell * 2.1, cell * 4.2, cell * 4.2);
  ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(cx(run.player), cy(run.player), cell * 0.36, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx(run.player) - cell * 0.12, cy(run.player) - cell * 0.05, cell * 0.06, 0, 7);
  ctx.arc(cx(run.player) + cell * 0.12, cy(run.player) - cell * 0.05, cell * 0.06, 0, 7); ctx.fill();
  text(ctx, "YOU", cx(run.player), cy(run.player) - cell * 0.66, 13, AMBER, 900, "center");
  // ECHO PING: sonar rings blooming off you, labelled with the exit bearing.
  if (run.seconds < run.echoUntil) {
    for (let ring = 0; ring < 3; ring++) {
      const phase = (run.echoPhase + ring / 3) % 1;
      ctx.strokeStyle = `rgba(127,216,242,${0.85 - phase * 0.7})`;
      ctx.lineWidth = 3.5 - phase * 2;
      ctx.beginPath(); ctx.arc(cx(run.player), cy(run.player), cell * (0.8 + phase * 4.6), 0, 7); ctx.stroke();
    }
    ctx.fillStyle = "rgba(13,17,32,.85)"; roundRect(ctx, cx(run.player) - 92, cy(run.player) - cell * 2.5, 184, 30, 10); ctx.fill();
    ctx.strokeStyle = "#7fd8f2"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `📡 ECHO PING → EXIT ${exitCompassPoint(run)}`, cx(run.player), cy(run.player) - cell * 2.5 + 15, 15, "#bdeaff", 900, "center");
  }
  return { ox, oy, cell };
}
function drawMapThatFills(ctx, run, x, y, w, h) {
  text(ctx, `MAP FILLS AS YOU WALK — ${mapPercentFilled(run)}%`, x, y - 4, 19, CREAM, 900);
  const cell = Math.min(w / run.maze.cols, h / run.maze.rows);
  const ox = x + (w - cell * run.maze.cols) / 2, oy = y + 12;
  for (const c of run.maze.cells) {
    ctx.fillStyle = run.mappedCells.has(c.y * run.maze.cols + c.x) ? AMBER : "#232c4a";
    ctx.fillRect(ox + c.x * cell + 0.5, oy + c.y * cell + 0.5, cell - 1, cell - 1);
  }
  ctx.fillStyle = TEAL; ctx.fillRect(ox + run.exit.x * cell - 2, oy + run.exit.y * cell - 2, cell + 4, cell + 4);
  const ghost = ghostCellOnSolution(run);
  ctx.fillStyle = VIOLET; ctx.beginPath(); ctx.arc(ox + (ghost.x + .5) * cell, oy + (ghost.y + .5) * cell, 6, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ox + (run.player.x + .5) * cell, oy + (run.player.y + .5) * cell, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
}
export function drawWholeBellwallScreen(ctx, run, ui) {
  const W = 1280, H = 720;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#141a33"); sky.addColorStop(0.55, "#1d2447"); sky.addColorStop(1, "#2a1e3f");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(246,234,210,.8)";
  for (let i = 0; i < 70; i++) ctx.fillRect((i * 173) % W, (i * 97) % 90, 2, 2);
  text(ctx, "BELLWALL", 26, 34, 46, AMBER, 900);
  text(ctx, "RING THE BELL — THE WALLS SLIDE", 278, 36, 30, CREAM, 900);
  text(ctx, `District ${run.districtIndex + 1} of 24 · ${run.district.name} · beat THE CARTOGRAPHER to the EXIT · echo the map, outrun the tide`, 28, 74, 19, MUTED, 700);
  const ringing = run.seconds < run.bellBannerUntil;
  drawBellIcon(ctx, 1078, 42, 1.05, ringing);
  text(ctx, ringing ? "TOLL!" : `NEXT BELL 0:${String(Math.max(0, Math.ceil(run.nextBellIn))).padStart(2, "0")}`, 1178, 42, 19, ringing ? AMBER : CREAM, 900, "center");
  panel(ctx, 20, 94, 772, 548);
  drawMazeDistrict(ctx, run, 34, 108, 744, 520);
  if (ringing) {
    ctx.fillStyle = "rgba(13,17,32,.88)"; roundRect(ctx, 90, 300, 632, 58, 14); ctx.fill();
    ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, run.bellBanner, 406, 330, 25, AMBER, 900, "center");
  }
  panel(ctx, 806, 94, 454, 548);
  const chips = [
    ["⏱ TIME", formatRunClock(run.seconds)], ["👣 STEPS", String(run.steps)],
    ["🪙 COINS", `${run.coinsTaken}/${run.district.coins}`], ["⚷ KEYS", `${run.keysTaken}/${run.district.keys}`],
    ["🧵 THREAD", `${Math.round(run.thread)}%`], ["🔔 BELLS", String(run.bellsRung)],
    ["📡 ECHOES", String(run.echoesPinged)], ["🌊 TIDE", `${tidePercent(run)}%`],
  ];
  chips.forEach(([label, value], i) => {
    const x = 822 + (i % 4) * 108, y = 112 + Math.floor(i / 4) * 56;
    ctx.fillStyle = "#10162b"; roundRect(ctx, x, y, 100, 48, 10); ctx.fill();
    text(ctx, label, x + 8, y + 14, 11.5, MUTED, 900);
    const threadRunningLow = label.includes("THREAD") && run.thread < 25;
    const tideHigh = label.includes("TIDE") && tidePercent(run) >= 30;
    text(ctx, threadRunningLow ? `${value} !` : value, x + 8, y + 34, 19, threadRunningLow || tideHigh ? RED : CREAM, 900);
  });
  drawMapThatFills(ctx, run, 822, 252, 422, 150);
  const you = Math.round(playerProgressAlongSolution(run) * 100), ghost = Math.round(run.ghostProgress * 100);
  text(ctx, `GHOST RACE — YOU ${you}% vs CARTOGRAPHER ${ghost}%`, 822, 438, 16.5, CREAM, 900);
  ctx.fillStyle = "#10162b"; roundRect(ctx, 822, 452, 422, 16, 8); ctx.fill();
  ctx.fillStyle = AMBER; roundRect(ctx, 822, 452, 422 * you / 100, 16, 8); ctx.fill();
  ctx.fillStyle = VIOLET; ctx.fillRect(822 + 422 * ghost / 100 - 3, 446, 6, 28);
  text(ctx, you >= ghost ? "You lead the ghost — keep the thread taut!" : "The ghost is ahead — ring the bell for a shortcut!", 822, 484, 16, you >= ghost ? TEAL : VIOLET, 800);
  const windowStart = Math.max(0, Math.min(12, run.districtIndex - 5));
  DISTRICTS_OF_BELLWALL.slice(windowStart, windowStart + 12).forEach((d, slot) => {
    const i = windowStart + slot;
    const x = 822 + (slot % 2) * 214, y = 512 + Math.floor(slot / 2) * 21;
    const mark = i < run.districtIndex ? "✓" : i === run.districtIndex ? "▶" : "·";
    text(ctx, `${mark} ${i + 1}. ${d.name}`, x, y, 14.5, i === run.districtIndex ? AMBER : i < run.districtIndex ? TEAL : MUTED, i === run.districtIndex ? 900 : 600);
  });
  ctx.fillStyle = "#10162b"; ctx.fillRect(0, 652, W, 68);
  text(ctx, volumeFooterLine(), 26, 674, 19, CREAM, 800);
  text(ctx, "Arrows/WASD walk · SPACE ring bell early (−6 thread) · E echo ping (−4) · R rewind thread · click a neighbour cell or the bell", 26, 700, 15, MUTED, 700);
  text(ctx, run.log[0] || "", 1254, 674, 16, TEAL, 800, "right");
  if (run.finished || ui.showWin) {
    ctx.fillStyle = "rgba(13,17,32,.82)"; ctx.fillRect(0, 0, W, H);
    panel(ctx, 330, 170, 620, 360);
    drawBellIcon(ctx, 640, 245, 1.6, true);
    text(ctx, `EXIT REACHED — ${run.district.name.toUpperCase()}`, 640, 320, 30, AMBER, 900, "center");
    text(ctx, `Time ${formatRunClock(run.seconds)} · ${run.steps} steps · ${run.coinsTaken} coins · ${run.keysTaken} keys · ${run.bellsRung} bells · ${run.echoesPinged} echoes`, 640, 362, 19, CREAM, 800, "center");
    text(ctx, you >= ghost ? "You beat THE CARTOGRAPHER's ghost!" : "The ghost slipped out first — rematch?", 640, 398, 20, TEAL, 900, "center");
    text(ctx, run.districtIndex >= 23 ? "THE BELL BELOW — city saved. Press N to play again." : `Press N for District ${run.districtIndex + 2}: ${DISTRICTS_OF_BELLWALL[run.districtIndex + 1].name}`, 640, 448, 19, CREAM, 800, "center");
  }
  if (ui.showHelp) {
    ctx.fillStyle = "rgba(13,17,32,.88)"; ctx.fillRect(0, 0, W, H);
    panel(ctx, 290, 130, 700, 450);
    text(ctx, "HOW BELLWALL WORKS", 640, 180, 34, AMBER, 900, "center");
    const lines = ["Walk the maze to the glowing EXIT before the ghost does.",
      "Every 12 seconds the bell tolls and brass walls SLIDE —",
      "shortcuts open, old roads shut. SPACE rings it early (−6 thread).",
      "E fires an ECHO PING: sonar reveals the map, points to the exit (−4).",
      "The TIDE floods the lowest rows as you dawdle; wading frays thread.",
      "Your red Ariadne thread thins as you walk; R rewinds along it.",
      "The map fills only where you have walked. Coins and brass",
      "keys raise your score across all 24 districts."];
    lines.forEach((line, i) => text(ctx, line, 640, 240 + i * 38, 21, CREAM, 700, "center"));
    text(ctx, "Press H or click to play", 640, 520, 19, TEAL, 900, "center");
  }
}
