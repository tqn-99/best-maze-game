// twenty-four-named-districts.js — the whole city of Bellwall, district by
// district: 24 named districts, each a bigger maze with more brass bell-walls
// that slide on the toll, a faster ghost, and a tide that climbs higher.
export const DISTRICTS_OF_BELLWALL = [
  { name: "Lantern Steps",      cols: 13, rows: 9,  bellWalls: 2,  coins: 18,  keys: 1,  ghostSeconds: 150, hue: 42 },
  { name: "The Cistern Rows",   cols: 15, rows: 10, bellWalls: 3,  coins: 24,  keys: 2,  ghostSeconds: 165, hue: 190 },
  { name: "Rookery Lane",       cols: 17, rows: 10, bellWalls: 3,  coins: 30,  keys: 2,  ghostSeconds: 180, hue: 265 },
  { name: "The Salt Market",    cols: 17, rows: 11, bellWalls: 4,  coins: 34,  keys: 3,  ghostSeconds: 195, hue: 16 },
  { name: "Widow's Arcade",     cols: 19, rows: 11, bellWalls: 4,  coins: 38,  keys: 3,  ghostSeconds: 210, hue: 330 },
  { name: "The Drowned Stair",  cols: 19, rows: 12, bellWalls: 5,  coins: 42,  keys: 3,  ghostSeconds: 225, hue: 205 },
  { name: "The Flooded Arcade", cols: 21, rows: 12, bellWalls: 6,  coins: 48,  keys: 4,  ghostSeconds: 240, hue: 174 },
  { name: "Ember Court",        cols: 21, rows: 13, bellWalls: 6,  coins: 52,  keys: 4,  ghostSeconds: 255, hue: 8 },
  { name: "The Cartographer's Cut", cols: 23, rows: 13, bellWalls: 7, coins: 56, keys: 4, ghostSeconds: 270, hue: 250 },
  { name: "Nine-Bell Crossing", cols: 23, rows: 14, bellWalls: 8,  coins: 60,  keys: 5,  ghostSeconds: 285, hue: 46 },
  { name: "The Hollow Belfry",  cols: 25, rows: 14, bellWalls: 9,  coins: 66,  keys: 5,  ghostSeconds: 300, hue: 285 },
  { name: "The Last Toll",      cols: 27, rows: 15, bellWalls: 10, coins: 72,  keys: 6,  ghostSeconds: 330, hue: 36 },
  { name: "The Sunken Choir",   cols: 27, rows: 15, bellWalls: 11, coins: 76,  keys: 6,  ghostSeconds: 345, hue: 200 },
  { name: "Gargoyle Row",       cols: 29, rows: 15, bellWalls: 11, coins: 80,  keys: 6,  ghostSeconds: 360, hue: 120 },
  { name: "The Velvet Cistern", cols: 29, rows: 16, bellWalls: 12, coins: 84,  keys: 7,  ghostSeconds: 375, hue: 300 },
  { name: "Mothlight Arcade",   cols: 31, rows: 16, bellWalls: 12, coins: 88,  keys: 7,  ghostSeconds: 390, hue: 55 },
  { name: "The Brine Stair",    cols: 31, rows: 17, bellWalls: 13, coins: 92,  keys: 7,  ghostSeconds: 405, hue: 185 },
  { name: "Widow's Belfry",     cols: 33, rows: 17, bellWalls: 13, coins: 96,  keys: 8,  ghostSeconds: 420, hue: 335 },
  { name: "The Cartographer's Vault", cols: 33, rows: 18, bellWalls: 14, coins: 100, keys: 8, ghostSeconds: 435, hue: 255 },
  { name: "Thousand-Bell Deep", cols: 35, rows: 18, bellWalls: 14, coins: 104, keys: 8,  ghostSeconds: 450, hue: 45 },
  { name: "The Drowned Cathedral", cols: 35, rows: 19, bellWalls: 15, coins: 108, keys: 9, ghostSeconds: 465, hue: 210 },
  { name: "Emberfall Rows",     cols: 37, rows: 19, bellWalls: 15, coins: 112, keys: 9,  ghostSeconds: 480, hue: 14 },
  { name: "The Final Thread",   cols: 37, rows: 20, bellWalls: 16, coins: 116, keys: 9,  ghostSeconds: 495, hue: 0 },
  { name: "The Bell Below",     cols: 39, rows: 20, bellWalls: 18, coins: 128, keys: 10, ghostSeconds: 540, hue: 38 },
];
export const BELLWALL_VOLUME = {
  districts: 24, bellWalls: 231, coins: 1724, keys: 136, threadSpools: 72, endings: 3,
};
export function districtByIndex(index) {
  return DISTRICTS_OF_BELLWALL[Math.max(0, Math.min(DISTRICTS_OF_BELLWALL.length - 1, index))];
}
export function volumeFooterLine() {
  const v = BELLWALL_VOLUME;
  return `${v.districts} districts  •  ${v.bellWalls} sliding bell-walls  •  ${v.coins} coins  •  ${v.keys} brass keys  •  echo ping + rising tide  •  ${v.endings} endings`;
}
