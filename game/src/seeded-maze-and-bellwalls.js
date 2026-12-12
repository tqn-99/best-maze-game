// seeded-maze-and-bellwalls.js — a perfect maze from a fixed seed, plus brass
// bell-walls: wall segments that SLIDE OPEN or SHUT every time the bell tolls.
// The base maze is always solvable; bell-walls only ever add shortcuts.
export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export const DIRECTIONS = [
  { dx: 0, dy: -1, wall: "north", opposite: "south", label: "up" },
  { dx: 1, dy: 0, wall: "east", opposite: "west", label: "right" },
  { dx: 0, dy: 1, wall: "south", opposite: "north", label: "down" },
  { dx: -1, dy: 0, wall: "west", opposite: "east", label: "left" },
];
export function carvePerfectMaze(cols, rows, seed) {
  const random = makeSeededRandom(seed);
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
    cells.push({ x, y, north: true, east: true, south: true, west: true, visited: false });
  const at = (x, y) => cells[y * cols + x];
  const stack = [at(0, 0)]; at(0, 0).visited = true;
  while (stack.length) {
    const cell = stack[stack.length - 1];
    const options = DIRECTIONS
      .map((d) => ({ d, next: (cell.x + d.dx >= 0 && cell.y + d.dy >= 0 && cell.x + d.dx < cols && cell.y + d.dy < rows) ? at(cell.x + d.dx, cell.y + d.dy) : null }))
      .filter((o) => o.next && !o.next.visited);
    if (!options.length) { stack.pop(); continue; }
    const { d, next } = options[Math.floor(random() * options.length)];
    cell[d.wall] = false; next[d.opposite] = false; next.visited = true; stack.push(next);
  }
  // Knock out a few extra walls so the maze has loops worth racing through.
  for (let i = 0; i < Math.floor(cols * rows / 14); i++) {
    const cell = at(1 + Math.floor(random() * (cols - 2)), 1 + Math.floor(random() * (rows - 2)));
    const d = DIRECTIONS[Math.floor(random() * 4)];
    const next = at(cell.x + d.dx, cell.y + d.dy);
    if (next) { cell[d.wall] = false; next[d.opposite] = false; }
  }
  return { cols, rows, cells, at };
}
export function placeSlidingBellWalls(maze, count, seed) {
  const random = makeSeededRandom(seed * 7919 + 13);
  const candidates = [];
  for (const cell of maze.cells) {
    if (cell.east && cell.x < maze.cols - 1) candidates.push({ x: cell.x, y: cell.y, side: "east" });
    if (cell.south && cell.y < maze.rows - 1) candidates.push({ x: cell.x, y: cell.y, side: "south" });
  }
  const bellWalls = [];
  for (let i = 0; i < count && candidates.length; i++) {
    const pick = candidates.splice(Math.floor(random() * candidates.length), 1)[0];
    bellWalls.push({ ...pick, open: i % 2 === 0, slidePhase: 0 });
  }
  return bellWalls;
}
export function bellWallBetween(bellWalls, x, y, direction) {
  return bellWalls.find((b) =>
    (direction.wall === "east" && b.side === "east" && b.x === x && b.y === y) ||
    (direction.wall === "west" && b.side === "east" && b.x === x - 1 && b.y === y) ||
    (direction.wall === "south" && b.side === "south" && b.x === x && b.y === y) ||
    (direction.wall === "north" && b.side === "south" && b.x === x && b.y === y - 1)) || null;
}
export function canWalk(maze, bellWalls, x, y, direction) {
  const nx = x + direction.dx, ny = y + direction.dy;
  if (nx < 0 || ny < 0 || nx >= maze.cols || ny >= maze.rows) return false;
  const bell = bellWallBetween(bellWalls, x, y, direction);
  if (bell) return bell.open;
  return !maze.at(x, y)[direction.wall];
}
export function shortestPathToExit(maze, bellWalls, start, exit) {
  const key = (x, y) => y * maze.cols + x;
  const cameFrom = new Map([[key(start.x, start.y), null]]);
  const queue = [start];
  while (queue.length) {
    const cell = queue.shift();
    if (cell.x === exit.x && cell.y === exit.y) break;
    for (const d of DIRECTIONS) {
      if (!canWalk(maze, bellWalls, cell.x, cell.y, d)) continue;
      const next = { x: cell.x + d.dx, y: cell.y + d.dy };
      if (!cameFrom.has(key(next.x, next.y))) { cameFrom.set(key(next.x, next.y), cell); queue.push(next); }
    }
  }
  if (!cameFrom.has(key(exit.x, exit.y))) return [];
  const path = []; let cell = exit;
  while (cell) { path.unshift(cell); cell = cameFrom.get(key(cell.x, cell.y)); }
  return path;
}
export function scatterPickups(maze, count, seed, avoid) {
  const random = makeSeededRandom(seed);
  const spots = maze.cells.filter((c) => !avoid.some((a) => a.x === c.x && a.y === c.y));
  const picked = [];
  for (let i = 0; i < count && spots.length; i++)
    picked.push(spots.splice(Math.floor(random() * spots.length), 1)[0]);
  return picked.map((c) => ({ x: c.x, y: c.y, taken: false }));
}
