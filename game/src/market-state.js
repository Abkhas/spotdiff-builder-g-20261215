// Market state: seeded swap picks, the stake economy, Mabel's claim clock,
// priced tools, campaign progress and the name-the-swapper finale.
import { SLOTS, STAKE_TABLE, TOOLS, SWAPS_PER_STALL, FINALE_SWAPS } from "./swap-classes.js";

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Which 16 of the 24 slots Mabel swapped at this stall (seeded, stable).
export function swapsForStall(stall, seed = 1, count = SWAPS_PER_STALL) {
  const rnd = seededRandom(seed * 7919 + stall * 104729 + 13);
  const order = SLOTS.map((_, i) => i).sort(() => rnd() - 0.5);
  return new Set(order.slice(0, count));
}
export function variantsFor(stall, seed, count) {
  const swaps = swapsForStall(stall, seed, count);
  return SLOTS.map((_, i) => swaps.has(i));
}

export function newGame(seed = 1) {
  return {
    seed, screen: "stall", stall: 6, // stall 7 of 30 on the cover
    swaps: swapsForStall(6, seed), found: new Map(), // slot -> "you"|"mabel"
    score: 1240, stake: 3, streak: 4, sundayLeft: 96, mabelIn: 9,
    mabelEvery: 22, frozenFor: 0, tools: Object.fromEntries(TOOLS.map((t) => [t.id, t.charges])),
    toast: "+520 · PRICE DIGIT £43→£48 · stake refunded", toastKind: "win",
    lensSlot: -1, aisleHint: "", doneStalls: 6, classesFound: new Set(["PRICE DIGIT", "SIGN LETTER", "TAG NUMBER", "TAIL CURL", "HAT BAND", "JAR STRIPES", "SPOUT TURN"]),
    finalePick: -1, paused: false, over: false,
  };
}
export const leftCount = (s) => s.swaps.size - s.found.size;
export const youCount = (s) => [...s.found.values()].filter((w) => w === "you").length;
export const mabelCount = (s) => [...s.found.values()].filter((w) => w === "mabel").length;

// A click on a slot: a real swap pays the stake table; a lookalike burns
// the whole stake, breaks the streak and hands Mabel a free claim, so
// blind pressing is negative-EV.
export function accuseSlot(s, slot) {
  if (s.over || s.found.has(slot)) return "again";
  const stake = STAKE_TABLE[s.stake - 1];
  if (s.swaps.has(slot)) {
    s.found.set(slot, "you"); s.streak += 1;
    const bonus = s.streak >= 5 ? 60 : 0;
    s.score += stake.pay + bonus;
    s.classesFound.add(SLOTS[slot].cls);
    s.toast = `+${stake.pay + bonus} · ${SLOTS[slot].cls} on the ${SLOTS[slot].label}` +
      (stake.refund ? " · stake refunded" : "") + (bonus ? " · streak +60" : "");
    s.toastKind = "win"; return "found";
  }
  s.score = Math.max(0, s.score - stake.pay); s.streak = 0;
  s.toast = `MISS · burned ${s.stake}× stake (−${stake.pay}) · Mabel claims free`;
  s.toastKind = "miss"; mabelClaims(s); return "miss";
}

// Mabel claims the most obvious swap still standing, every 22 seconds.
export function mabelClaims(s) {
  const open = [...s.swaps].filter((i) => !s.found.has(i))
    .sort((a, b) => SLOTS[a].subtle - SLOTS[b].subtle);
  if (!open.length) return -1;
  s.found.set(open[0], "mabel");
  return open[0];
}
export function tickMarket(s, dt) {
  if (s.paused || s.over || s.screen !== "stall") return;
  s.sundayLeft -= dt;
  if (s.frozenFor > 0) s.frozenFor -= dt;
  else { s.mabelIn -= dt;
    if (s.mabelIn <= 0) { const c = mabelClaims(s); s.mabelIn = s.mabelEvery;
      if (c >= 0) { s.toast = `MABEL CLAIMED the ${SLOTS[c].label} (${SLOTS[c].cls})`;
        s.toastKind = "miss"; } } }
  if (leftCount(s) <= 0 || s.sundayLeft <= 0) s.over = true;
}
export function useTool(s, id) {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool || s.tools[id] <= 0 || s.score < tool.price) return false;
  s.tools[id] -= 1; s.score -= tool.price;
  const open = [...s.swaps].filter((i) => !s.found.has(i));
  if (id === "lens" && open.length) s.lensSlot = open[Math.floor(open.length / 2)];
  if (id === "aisle" && open.length)
    s.aisleHint = `AISLE: a swap hides on shelf ${Math.floor(open[0] / 6) + 1}`;
  if (id === "shade") s.sundayLeft += 20;
  if (id === "freeze") s.frozenFor = 30;
  s.toast = `${tool.name} −${tool.price} · ${tool.blurb}`; s.toastKind = "tool";
  return true;
}
export function nextStall(s) {
  s.doneStalls = Math.max(s.doneStalls, s.stall + 1);
  if (s.stall >= 29) { s.screen = "finale"; s.swaps = swapsForStall(30, s.seed, FINALE_SWAPS);
    s.found = new Map(); return; }
  s.stall += 1; s.swaps = swapsForStall(s.stall, s.seed);
  s.found = new Map(); s.sundayLeft = 120; s.mabelIn = s.mabelEvery;
  s.mabelEvery = Math.max(14, 22 - Math.floor(s.stall / 6)); s.over = false;
  s.lensSlot = -1; s.aisleHint = "";
}
