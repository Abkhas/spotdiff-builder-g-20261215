// HUD: giant race pills, the stake headline, numbered priced options,
// narrated finds, the footer spec strip, atlas and finale screens.
import { STALL_NAMES, AISLES, STAKE_TABLE, TOOLS, SUSPECTS,
  TOTAL_SWAPS, TOTAL_LOOKALIKES, SWAP_CLASSES, STALLS } from "./swap-classes.js";
import { drawStall, PANEL_W, PANEL_H, slotRect } from "./stall-art.js";
import { variantsFor, leftCount, youCount, mabelCount } from "./market-state.js";

export const W = 1024, H = 640;
export const PANEL_L = { x: 10, y: 104 }, PANEL_R = { x: 522, y: 104 };
const INK = "#2e2113", TEAL = "#12403c", AMBER = "#f4b942", PAPER = "#fdf6e3";

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(g, s, x, y, size, color, weight = 800, align = "center") {
  g.fillStyle = color; g.font = `${weight} ${size}px Georgia, serif`;
  g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y);
}
function pill(g, x, y, w, h, fill, label, size = 21, color = "#fff") {
  g.fillStyle = fill; rr(g, x, y, w, h, h / 2); g.fill();
  txt(g, label, x + w / 2, y + h / 2 + 1, size, color, 900);
}

export function drawHeader(g, s) {
  g.fillStyle = TEAL; g.fillRect(0, 0, W, 58);
  txt(g, "THE SUNDAY FLEA MARKET", 14, 20, 23, AMBER, 900, "left");
  txt(g, `Stall ${s.stall + 1}/30 · ${STALL_NAMES[s.stall]} · ${AISLES[Math.floor(s.stall / 6)]}`,
    14, 43, 14.5, PAPER, 700, "left");
  pill(g, 372, 8, 196, 42, "#1d7a6f", `YOU ${youCount(s)} — MABEL ${mabelCount(s)}`, 21);
  pill(g, 578, 8, 128, 42, "#c0392b", `${leftCount(s)} LEFT`, 24);
  const clock = s.frozenFor > 0 ? `MABEL FROZEN ${Math.ceil(s.frozenFor)}s`
    : `MABEL CLAIMS IN ${Math.max(0, Math.ceil(s.mabelIn))}s`;
  pill(g, 716, 8, 298, 42, s.mabelIn <= 10 && s.frozenFor <= 0 ? "#c0392b" : "#27548f", clock, 20);
  // stake headline: the decision, the number, the loss
  g.fillStyle = AMBER; g.fillRect(0, 58, W, 40);
  const st = STAKE_TABLE[s.stake - 1];
  txt(g, `STAKE ${st.mult}× → +${st.pay}${st.refund ? " +REFUND" : ""} · MISS BURNS ${st.mult}× AND MABEL CLAIMS FREE`,
    14, 79, 21, INK, 900, "left");
  STAKE_TABLE.forEach((t, i) => {
    const x = 812 + i * 68;
    g.fillStyle = s.stake === t.mult ? TEAL : "#fff7e6"; rr(g, x, 63, 60, 30, 8); g.fill();
    txt(g, `${t.mult}× +${t.pay}`, x + 30, 79, 15, s.stake === t.mult ? "#fff" : INK, 900);
  });
}

export function drawFooter(g, s) {
  const y = PANEL_L.y + PANEL_H + 8; // 530
  TOOLS.forEach((t, i) => {
    const x = 10 + i * 196;
    g.fillStyle = s.tools[t.id] > 0 ? "#fffdf4" : "#e6dcc4"; rr(g, x, y, 186, 44, 9); g.fill();
    g.strokeStyle = TEAL; g.lineWidth = 2; rr(g, x, y, 186, 44, 9); g.stroke();
    txt(g, `${i + 4} ${t.name} −${t.price}`, x + 12, y + 15, 17, TEAL, 900, "left");
    txt(g, `${t.blurb} · ×${s.tools[t.id]}`, x + 12, y + 33, 13, INK, 700, "left");
  });
  g.fillStyle = TEAL; rr(g, 794, y, 220, 44, 9); g.fill();
  txt(g, `SCORE ${s.score}`, 904, y + 15, 20, AMBER, 900);
  txt(g, `streak ${s.streak} · Sunday ${Math.max(0, Math.ceil(s.sundayLeft))}s`, 904, y + 34, 13.5, PAPER, 700);
  // narrated find toast
  g.fillStyle = s.toastKind === "miss" ? "#c0392b" : s.toastKind === "tool" ? "#27548f" : "#1d7a4f";
  rr(g, 10, y + 50, 1004, 30, 8); g.fill();
  txt(g, s.aisleHint && s.toastKind !== "miss" ? `${s.toast}   ·   ${s.aisleHint}` : s.toast,
    512, y + 66, 17.5, "#fff", 900);
  // footer spec strip: the honest scale, in numerals
  txt(g, `${STALLS} STALLS · ${TOTAL_SWAPS} SWAPPED DETAILS · ${TOTAL_LOOKALIKES} LOOKALIKES · ${SWAP_CLASSES.length} SWAP CLASSES · 5 AISLES · NAME THE SWAPPER FINALE`,
    512, 628, 16.5, TEAL, 900);
}

export function drawStallScreen(g, s) {
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  drawHeader(g, s);
  const marks = [...s.found.entries()].map(([slot, who]) => ({ slot, who }));
  drawStall(g, PANEL_L.x, PANEL_L.y, s.stall, SLOTS_OFF, marks);
  drawStall(g, PANEL_R.x, PANEL_R.y, s.stall, variantsFor(s.stall, s.seed, s.swaps.size), marks);
  pill(g, PANEL_L.x + 8, PANEL_L.y + PANEL_H - 34, 150, 26, TEAL, "BEFORE", 14, AMBER);
  pill(g, PANEL_R.x + PANEL_W - 158, PANEL_R.y + PANEL_H - 34, 150, 26, "#c0392b", "AFTER — SWAPPED", 13.5);
  if (s.lensSlot >= 0 && !s.found.has(s.lensSlot)) {
    [PANEL_L, PANEL_R].forEach((p) => { const r = slotRect(s.lensSlot);
      g.strokeStyle = "#27548f"; g.lineWidth = 3.5; g.setLineDash([8, 6]);
      g.beginPath(); g.ellipse(p.x + r.x + r.w / 2, p.y + r.y + r.h / 2 - 4, 36, 34, 0, 0, Math.PI * 2);
      g.stroke(); g.setLineDash([]); });
  }
  drawFooter(g, s);
  if (s.over) {
    g.fillStyle = "rgba(18,64,60,.88)"; rr(g, 262, 252, 500, 130, 16); g.fill();
    txt(g, `STALL ${s.stall + 1} DONE — YOU ${youCount(s)} · MABEL ${mabelCount(s)}`, 512, 292, 26, AMBER, 900);
    txt(g, s.stall >= 29 ? "Press ENTER: name the swapper" : "Press ENTER: next stall", 512, 336, 19, "#fff", 800);
  }
}
const SLOTS_OFF = Array(24).fill(false);

export function drawAtlas(g, s) {
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = TEAL; g.fillRect(0, 0, W, 92);
  txt(g, "SUNDAY ATLAS — 30 STALLS, 500 SWAPS, 240 LOOKALIKES", 512, 30, 27, AMBER, 900);
  txt(g, `classes found ${s.classesFound.size}/24 · score ${s.score} · Mabel claims every 22s, faster each aisle`,
    512, 64, 17, PAPER, 800);
  for (let i = 0; i < 30; i++) {
    const x = 14 + (i % 6) * 168, y = 104 + Math.floor(i / 6) * 96;
    const state = i < s.doneStalls ? "done" : i === s.stall ? "now" : "locked";
    g.fillStyle = state === "now" ? "#fff3cf" : state === "done" ? "#dff2e4" : "#efe6cf";
    rr(g, x, y, 158, 86, 10); g.fill();
    g.strokeStyle = state === "now" ? "#c0392b" : TEAL; g.lineWidth = state === "now" ? 3.5 : 2;
    rr(g, x, y, 158, 86, 10); g.stroke();
    txt(g, `${i + 1}`, x + 16, y + 18, 20, TEAL, 900, "left");
    txt(g, state === "done" ? "✓ CLEARED" : state === "now" ? "▶ NOW" : "🔒",
      x + 148, y + 18, 14, state === "now" ? "#c0392b" : TEAL, 900, "right");
    const name = STALL_NAMES[i];
    txt(g, name.length > 21 ? name.slice(0, 20) + "…" : name, x + 79, y + 44, 13.5, INK, 800);
    txt(g, `${AISLES[Math.floor(i / 6)]} · 16 swaps`, x + 79, y + 66, 13, "#6b5636", 700);
  }
  txt(g, "30 STALLS · 500 SWAPPED DETAILS · 240 LOOKALIKES · 24 SWAP CLASSES · 5 AISLES · NAME THE SWAPPER FINALE",
    512, 606, 16.5, TEAL, 900);
  txt(g, "Mabel races every stall: out-claim her or she keeps the pitch.  Press M to return.",
    512, 628, 14.5, INK, 700);
}

export function drawFinale(g, s) {
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = TEAL; g.fillRect(0, 0, W, 84);
  txt(g, "NAME THE SWAPPER — THE 20-SWAP FINALE STALL", 512, 28, 27, AMBER, 900);
  txt(g, `You found ${youCount(s)} of 20 · accuse right +2,400 · accuse wrong −900 and she walks`,
    512, 60, 17.5, PAPER, 800);
  const marks = [...s.found.entries()].map(([slot, who]) => ({ slot, who }));
  g.save(); g.translate(266, 92); g.scale(0.62, 0.62);
  drawStall(g, 0, 0, 29, variantsFor(30, s.seed, 20), marks); g.restore();
  txt(g, "the finale stall, after Mabel's last round", 512, 362, 14.5, TEAL, 800);
  SUSPECTS.forEach((sus, i) => {
    const x = 32 + i * 332, y = 386;
    g.fillStyle = s.finalePick === i ? "#fff3cf" : "#fffdf4"; rr(g, x, y, 308, 168, 14); g.fill();
    g.strokeStyle = s.finalePick === i ? "#c0392b" : TEAL; g.lineWidth = 3; rr(g, x, y, 308, 168, 14); g.stroke();
    // suspect portrait: simple bold figure
    g.fillStyle = ["#c0392b", "#27548f", "#e8913a"][i];
    g.beginPath(); g.arc(x + 54, y + 52, 30, 0, Math.PI * 2); g.fill();
    txt(g, i === 2 ? "🐱" : i === 0 ? "👒" : "🧢", x + 54, y + 50, 30, "#fff");
    txt(g, `${i + 1}  ${sus.name}`, x + 100, y + 34, 24, INK, 900, "left");
    txt(g, sus.role, x + 100, y + 62, 15, "#6b5636", 700, "left");
    txt(g, `tell: ${sus.tell}`, x + 100, y + 90, 15.5, INK, 800, "left");
    pill(g, x + 20, y + 122, 268, 34, TEAL, `ACCUSE −${sus.price} · RIGHT +2,400`, 16, AMBER);
  });
  txt(g, "30 STALLS · 500 SWAPPED DETAILS · 240 LOOKALIKES · 24 SWAP CLASSES · 5 AISLES · NAME THE SWAPPER FINALE",
    512, 592, 16.5, TEAL, 900);
  txt(g, `score ${s.score} · classes found ${s.classesFound.size}/24 · Sunday is nearly over`,
    512, 618, 15, INK, 800);
}
