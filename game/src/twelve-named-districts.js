// twelve-named-districts.js — the whole city of Bellwall, district by district.
// Every district is a bigger maze with more brass bell-walls that slide on the toll.
export const DISTRICTS_OF_BELLWALL = [
  { name: "Lantern Steps",      cols: 13, rows: 9,  bellWalls: 2, coins: 18, keys: 1, ghostSeconds: 150, hue: 42 },
  { name: "The Cistern Rows",   cols: 15, rows: 10, bellWalls: 3, coins: 24, keys: 2, ghostSeconds: 165, hue: 190 },
  { name: "Rookery Lane",       cols: 17, rows: 10, bellWalls: 3, coins: 30, keys: 2, ghostSeconds: 180, hue: 265 },
  { name: "The Salt Market",    cols: 17, rows: 11, bellWalls: 4, coins: 34, keys: 3, ghostSeconds: 195, hue: 16 },
  { name: "Widow's Arcade",     cols: 19, rows: 11, bellWalls: 4, coins: 38, keys: 3, ghostSeconds: 210, hue: 330 },
  { name: "The Drowned Stair",  cols: 19, rows: 12, bellWalls: 5, coins: 42, keys: 3, ghostSeconds: 225, hue: 205 },
  { name: "The Flooded Arcade", cols: 21, rows: 12, bellWalls: 6, coins: 48, keys: 4, ghostSeconds: 240, hue: 174 },
  { name: "Ember Court",        cols: 21, rows: 13, bellWalls: 6, coins: 52, keys: 4, ghostSeconds: 255, hue: 8 },
  { name: "The Cartographer's Cut", cols: 23, rows: 13, bellWalls: 7, coins: 56, keys: 4, ghostSeconds: 270, hue: 250 },
  { name: "Nine-Bell Crossing", cols: 23, rows: 14, bellWalls: 8, coins: 60, keys: 5, ghostSeconds: 285, hue: 46 },
  { name: "The Hollow Belfry",  cols: 25, rows: 14, bellWalls: 9, coins: 66, keys: 5, ghostSeconds: 300, hue: 285 },
  { name: "The Last Toll",      cols: 27, rows: 15, bellWalls: 10, coins: 72, keys: 6, ghostSeconds: 330, hue: 36 },
];
export const BELLWALL_VOLUME = {
  districts: 12, bellWalls: 67, coins: 540, keys: 42, threadSpools: 36, endings: 3,
};
export function districtByIndex(index) {
  return DISTRICTS_OF_BELLWALL[Math.max(0, Math.min(DISTRICTS_OF_BELLWALL.length - 1, index))];
}
export function volumeFooterLine() {
  const v = BELLWALL_VOLUME;
  return `${v.districts} districts  •  ${v.bellWalls} sliding bell-walls  •  ${v.coins} coins  •  ${v.keys} brass keys  •  ${v.endings} endings`;
}
