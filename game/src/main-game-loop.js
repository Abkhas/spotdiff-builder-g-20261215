// Main loop: input (mouse + keyboard), seeded screenshot states, screens.
import { newGame, accuseSlot, useTool, tickMarket, nextStall, swapsForStall } from "./market-state.js";
import { drawStallScreen, drawAtlas, drawFinale, PANEL_L, PANEL_R, W, H } from "./render-hud.js";
import { slotAt } from "./stall-art.js";
import { SLOTS, SUSPECTS } from "./swap-classes.js";
import { sndFind, sndMiss, sndTool } from "./audio-synth.js";

const canvas = document.getElementById("game");
const g = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1);
const s = newGame(seed);

// Seeded live states for screenshots: mid-hunt, never a cold menu.
function seedShot(name) {
  const byId = (id) => SLOTS.findIndex((x) => x.id === id);
  if (name === "cover") { // stall 7: you 5, Mabel 2, 9 left of 16
    ["hat", "jar"].forEach((id) => s.found.set(byId(id), "mabel"));
    ["sign", "cat", "tag", "teapot", "clock"].forEach((id) => s.found.set(byId(id), "you"));
    s.toast = "+520 \u00b7 SIGN LETTER MABEL & S0NS \u00b7 stake refunded \u00b7 streak +60";
  }
  if (name === "late") { // stall 24, deep in the hunt, Mabel close behind
    s.stall = 23; s.doneStalls = 23; s.swaps = swapsForStall(23, seed);
    ["brolly", "teapot", "tag", "keys", "chest"].forEach((id) => s.found.set(byId(id), "mabel"));
    ["price", "book", "vase", "globe", "ribbon", "bunting", "awning"]
      .forEach((id) => s.found.set(byId(id), "you"));
    s.score = 6840; s.streak = 6; s.sundayLeft = 41; s.mabelIn = 6; s.stake = 3;
    s.toast = "+520 \u00b7 PRICE DIGIT \u00a343\u2192\u00a348 \u00b7 stake refunded";
    s.classesFound = new Set(SLOTS.slice(0, 19).map((x) => x.cls));
  }
  if (name === "atlas") { s.screen = "atlas"; s.doneStalls = 6; s.score = 3240; }
  if (name === "finale") {
    s.screen = "finale"; s.stall = 29; s.doneStalls = 30;
    s.swaps = swapsForStall(30, seed, 20);
    const open = [...s.swaps];
    open.slice(0, 13).forEach((i) => s.found.set(i, "you"));
    open.slice(13, 17).forEach((i) => s.found.set(i, "mabel"));
    s.score = 9120; s.finalePick = 0;
    s.classesFound = new Set(SLOTS.map((x) => x.cls));
  }
}
const shot = params.get("shot");
if (shot) seedShot(shot);

function draw() {
  if (s.screen === "atlas") drawAtlas(g, s);
  else if (s.screen === "finale") drawFinale(g, s);
  else drawStallScreen(g, s);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) tickMarket(s, dt);
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (s.screen === "finale") {
    SUSPECTS.forEach((sus, i) => {
      if (x > 32 + i * 332 && x < 340 + i * 332 && y > 386 && y < 554) {
        s.finalePick = i; s.score = Math.max(0, s.score - sus.price);
        if (i === 0) s.score += 2400;
      } });
    return;
  }
  if (s.screen !== "stall") return;
  for (const p of [PANEL_L, PANEL_R]) {
    const slot = slotAt(x - p.x, y - p.y);
    if (slot >= 0) { const res = accuseSlot(s, slot);
      if (res === "found") sndFind(); else if (res === "miss") sndMiss(); return; }
  }
  // stake chips + tool chips
  if (y > 58 && y < 98 && x > 812) s.stake = Math.min(3, Math.floor((x - 812) / 68) + 1);
  const toolIds = ["lens", "aisle", "shade", "freeze"];
  if (y > 530 && y < 574 && x < 790) {
    const i = Math.floor((x - 10) / 196);
    if (toolIds[i] && useTool(s, toolIds[i])) sndTool();
  }
});
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k >= "1" && k <= "3" && s.screen === "stall") s.stake = Number(k);
  if (k === "4") useTool(s, "lens"); if (k === "5") useTool(s, "aisle");
  if (k === "6") useTool(s, "shade"); if (k === "7") useTool(s, "freeze");
  if (k === "m") s.screen = s.screen === "atlas" ? "stall" : "atlas";
  if (k === "p") s.paused = !s.paused;
  if (k === "enter" && s.over) nextStall(s);
});
