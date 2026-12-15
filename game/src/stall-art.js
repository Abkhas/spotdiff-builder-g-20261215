// Stall art: one sunlit flea-market stall drawn twice. Every object is the
// same object in both panels; a swapped slot changes exactly one quiet
// attribute (a digit, a stripe, a knot side), never the whole picture.
import { SLOTS } from "./swap-classes.js";

export const PANEL_W = 492, PANEL_H = 418;
const COLS = 6, CELL_W = 80, CELL_H = 82, GRID_X = 6, GRID_Y = 58;
export function slotRect(i) {
  return { x: GRID_X + (i % COLS) * CELL_W, y: GRID_Y + Math.floor(i / COLS) * CELL_H, w: CELL_W, h: CELL_H };
}
export function slotAt(px, py) {
  const c = Math.floor((px - GRID_X) / CELL_W), r = Math.floor((py - GRID_Y) / CELL_H);
  if (c < 0 || c >= COLS || r < 0 || r >= 4) return -1;
  return r * COLS + c;
}
const AWNINGS = [["#c0392b", "#fdf3e0"], ["#1d7a6f", "#fdf3e0"], ["#27548f", "#fdf3e0"], ["#d98a1f", "#fff7e6"], ["#7a3b69", "#fdf3e0"]];

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(g, s, x, y, size, color, weight = 800, align = "center") {
  g.fillStyle = color; g.font = `${weight} ${size}px Georgia, serif`;
  g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y);
}

export function drawStall(g, ox, oy, stall, variants, marks) {
  const [awn, cream] = AWNINGS[stall % AWNINGS.length];
  g.save(); g.translate(ox, oy);
  // sunlit wall + floorboards
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, "#fdf6e3"); grad.addColorStop(0.72, "#f7e8c8"); grad.addColorStop(1, "#e8cf9e");
  g.fillStyle = grad; rr(g, 0, 0, PANEL_W, PANEL_H, 10); g.fill();
  g.strokeStyle = "#8a6a3b"; g.lineWidth = 3; rr(g, 1, 1, PANEL_W - 2, PANEL_H - 2, 10); g.stroke();
  g.fillStyle = "rgba(180,130,60,.16)";
  for (let dx = 22; dx < PANEL_W - 10; dx += 34)
    for (let dy = 74; dy < PANEL_H - 14; dy += 34) {
      g.beginPath(); g.arc(dx + ((dy / 34) % 2) * 17, dy, 2.4, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#7a4a1f"; g.fillRect(2, 36, 9, PANEL_H - 40); g.fillRect(PANEL_W - 11, 36, 9, PANEL_H - 40);
  g.fillStyle = "#96662f"; g.fillRect(4, 36, 3, PANEL_H - 40); g.fillRect(PANEL_W - 9, 36, 3, PANEL_H - 40);
  // striped awning with scalloped edge (identical both panels)
  for (let i = 0; i < 12; i++) {
    let col = i % 2 ? cream : awn;
    g.fillStyle = col; g.fillRect(4 + i * 40.3, 4, 40.3, 34);
    g.beginPath(); g.arc(24 + i * 40.3, 38, 20, 0, Math.PI); g.fill();
  }
  g.strokeStyle = "rgba(90,60,20,.35)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(4, 38); g.lineTo(PANEL_W - 4, 38); g.stroke();
  // bunting string under the awning (identical both panels)
  const flagCols = ["#c0392b", "#d98a1f", "#1d7a6f", "#27548f", "#7a3b69"];
  g.strokeStyle = "#8a6a3b"; g.beginPath(); g.moveTo(8, 46);
  g.quadraticCurveTo(PANEL_W / 2, 62, PANEL_W - 8, 46); g.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 14 + t * (PANEL_W - 28), y = 47 + Math.sin(t * Math.PI) * 8;
    let col = flagCols[i % 5];
    g.fillStyle = col; g.beginPath();
    g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x, y + 15); g.closePath(); g.fill();
  }
  // shelf boards under each row of objects
  for (let r = 0; r < 4; r++) {
    const y = GRID_Y + r * CELL_H + CELL_H - 8;
    g.fillStyle = "#a4713a"; g.fillRect(8, y, PANEL_W - 16, 7);
    g.fillStyle = "#c08b4d"; g.fillRect(8, y, PANEL_W - 16, 2.5);
    g.fillStyle = "rgba(90,60,20,.5)";
    g.fillRect(14, y + 7, 6, 6); g.fillRect(PANEL_W - 20, y + 7, 6, 6);
    for (let c = 0; c < 6; c++) { const tx = GRID_X + c * CELL_W + 58;
      g.strokeStyle = "rgba(90,60,20,.65)"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(tx, y + 7); g.lineTo(tx, y + 13); g.stroke();
      g.fillStyle = "#fff7e6"; rr(g, tx - 10, y + 13, 20, 12, 2); g.fill();
      g.strokeStyle = "rgba(90,60,20,.5)"; rr(g, tx - 10, y + 13, 20, 12, 2); g.stroke();
      txt(g, "£" + ((stall * 7 + r * 13 + c * 5) % 40 + 3), tx, y + 19.5, 8.5, "#6b5636", 800); }
  }
  // the 24 objects
  SLOTS.forEach((slot, i) => {
    const { x, y, w, h } = slotRect(i);
    g.fillStyle = "rgba(120,85,35,.14)";
    g.beginPath(); g.ellipse(x + w / 2, y + h - 12, 27, 5, 0, 0, Math.PI * 2); g.fill();
    drawObject(g, slot.id, x + w / 2, y + h / 2 - 4, variants[i] ? 1 : 0, stall);
  });
  // found / claimed rings on both panels
  marks.forEach((m) => {
    const { x, y, w, h } = slotRect(m.slot);
    g.strokeStyle = m.who === "you" ? "#1d9e57" : "#c0392b";
    g.lineWidth = 4; g.setLineDash(m.who === "you" ? [] : [7, 5]);
    g.beginPath(); g.ellipse(x + w / 2, y + h / 2 - 4, 33, 31, 0, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.fillStyle = m.who === "you" ? "#1d9e57" : "#c0392b";
    g.beginPath(); g.arc(x + w - 13, y + 13, 10, 0, Math.PI * 2); g.fill();
    txt(g, m.who === "you" ? "✓" : "M", x + w - 13, y + 13.5, 12, "#fff", 900);
  });
  g.restore();
}

function drawObject(g, id, cx, cy, v, stall) {
  g.save(); g.translate(cx, cy);
  const ink = "#4a3418";
  switch (id) {
    case "sign": {
      g.fillStyle = "#27548f"; rr(g, -34, -24, 68, 46, 5); g.fill();
      g.strokeStyle = "#f4c542"; g.lineWidth = 2.5; rr(g, -30, -20, 60, 38, 4); g.stroke();
      txt(g, "MABEL", 0, -13, 14, "#fdf3e0", 900);
      txt(g, v ? "& S0NS" : "& SONS", 0, 2, 13, "#fdf3e0", 900);
      txt(g, "EST. 1962", 0, 15, 9, "#f4c542"); break;
    }
    case "clock": {
      g.fillStyle = "#fdfaf0"; g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#7a4a1f"; g.lineWidth = 5; g.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
        g.fillStyle = ink; g.fillRect(Math.sin(a) * 21 - 1.2, -Math.cos(a) * 21 - 1.2, 2.4, 2.4); }
      g.strokeStyle = ink; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 0);
      g.lineTo(0, -16); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0);
      const a = (v ? 5.6 : 4.2); g.lineTo(Math.sin(a) * 20, -Math.cos(a) * 20); g.stroke();
      g.fillStyle = "#c0392b"; g.beginPath(); g.arc(0, 0, 3.5, 0, Math.PI * 2); g.fill(); break;
    }
    case "price": {
      g.fillStyle = "#fffdf4"; rr(g, -34, -26, 68, 50, 4); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2; rr(g, -34, -26, 68, 50, 4); g.stroke();
      txt(g, "TODAY", 0, -16, 10, "#c0392b");
      txt(g, v ? "£48" : "£43", 0, 5, 26, ink, 900); break;
    }
    case "bunting": { // a folded spare flag on the shelf
      g.fillStyle = v ? "#27548f" : "#c0392b";
      g.beginPath(); g.moveTo(-26, -22); g.lineTo(26, -22); g.lineTo(0, 24); g.closePath(); g.fill();
      g.fillStyle = "#fdf3e0"; g.beginPath(); g.arc(0, -8, 7, 0, Math.PI * 2); g.fill(); break;
    }
    case "awning": { // rolled spare awning cloth
      for (let i = 0; i < 5; i++) { g.fillStyle = (i % 2) === (v ? 1 : 0) ? "#c0392b" : "#fdf3e0";
        g.fillRect(-30 + i * 12, -20, 12, 38); }
      g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(-30, -20, 60, 38); break;
    }
    case "tag": {
      g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -14); g.stroke();
      g.fillStyle = "#f4c542"; rr(g, -24, -14, 48, 36, 5); g.fill();
      g.strokeStyle = ink; rr(g, -24, -14, 48, 36, 5); g.stroke();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -7, 4, 0, Math.PI * 2); g.fill(); g.stroke();
      txt(g, v ? "No 9" : "No 7", 0, 9, 17, ink, 900); break;
    }
    case "jar": {
      g.fillStyle = "#e8a13a"; rr(g, -20, -18, 40, 44, 8); g.fill();
      g.fillStyle = "#c0392b"; rr(g, -21, -28, 42, 12, 4); g.fill();
      g.fillStyle = "#fdf3e0"; const n = v ? 3 : 2;
      for (let i = 0; i < n; i++) g.fillRect(-14, -6 + i * 11, 28, 5);
      g.strokeStyle = "rgba(74,52,24,.6)"; g.lineWidth = 2; rr(g, -20, -18, 40, 44, 8); g.stroke(); break;
    }
    case "lamp": {
      g.fillStyle = v ? "#1d7a6f" : "#d98a1f";
      g.beginPath(); g.moveTo(-24, 2); g.lineTo(-13, -26); g.lineTo(13, -26); g.lineTo(24, 2); g.closePath(); g.fill();
      g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 20); g.stroke();
      g.fillStyle = ink; g.fillRect(-16, 20, 32, 5);
      g.fillStyle = "rgba(244,197,66,.85)"; g.beginPath(); g.arc(0, 8, 6, 0, Math.PI * 2); g.fill(); break;
    }
    case "hat": {
      g.fillStyle = "#3b3b4f"; g.beginPath(); g.ellipse(0, 14, 34, 9, 0, 0, Math.PI * 2); g.fill();
      rr(g, -21, -24, 42, 38, 9); g.fill();
      g.fillStyle = v ? "#c0392b" : "#f4c542"; g.fillRect(-21, 2, 42, 9); break;
    }
    case "book": {
      const cols = ["#7a3b69", "#27548f", "#1d7a6f"];
      cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-27 + i * 19, -26 + (i % 2) * 4, 16, 52 - (i % 2) * 4); });
      txt(g, v ? "B" : "A", -19, -2, 15, "#fdf3e0", 900);
      txt(g, "C", 0, 2, 15, "#fdf3e0", 900); txt(g, "D", 19, -2, 15, "#fdf3e0", 900); break;
    }
    case "teapot": {
      const d = v ? -1 : 1;
      g.strokeStyle = "#1b3f66"; g.lineWidth = 6; g.beginPath();
      g.arc(-d * 24, 6, 12, d > 0 ? Math.PI * 0.55 : -Math.PI * 0.45, d > 0 ? Math.PI * 1.45 : Math.PI * 0.45, d < 0); g.stroke();
      g.fillStyle = "#27548f"; g.beginPath(); g.ellipse(0, 8, 25, 19, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(d * 16, 2); g.lineTo(d * 40, -16); g.lineTo(d * 38, -4); g.lineTo(d * 22, 10); g.closePath(); g.fill();
      g.fillStyle = "#1b3f66"; g.beginPath(); g.ellipse(0, -9, 13, 6, 0, Math.PI, 0); g.fill();
      g.fillStyle = "#f4c542"; g.beginPath(); g.arc(0, -16, 5.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fdf3e0"; g.beginPath(); g.arc(-8, 6, 4, 0, Math.PI * 2); g.arc(9, 12, 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1b3f66"; g.fillRect(-15, 25, 30, 4); break;
    }
    case "radio": {
      g.fillStyle = "#8a5a2b"; rr(g, -32, -20, 64, 44, 6); g.fill();
      g.fillStyle = "#f7e8c8"; rr(g, -27, -14, 54, 18, 3); g.fill();
      for (let i = 0; i < 6; i++) { g.fillStyle = ink; g.fillRect(-22 + i * 9, -12, 2, 7); }
      g.fillStyle = "#c0392b"; g.fillRect(v ? 12 : -14, -14, 3.5, 18);
      g.fillStyle = "#5d3d17"; g.beginPath(); g.arc(-16, 14, 7, 0, Math.PI * 2); g.arc(16, 14, 7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24, -20); g.lineTo(38, -36); g.stroke(); break;
    }
    case "boot": {
      g.fillStyle = "#6b4226";
      g.beginPath(); g.moveTo(-16, -28); g.lineTo(8, -28); g.lineTo(8, 8);
      g.lineTo(30, 16); g.lineTo(30, 26); g.lineTo(-16, 26); g.closePath(); g.fill();
      g.strokeStyle = v ? "#c0392b" : "#fdf3e0"; g.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) { g.beginPath();
        g.moveTo(-11, -18 + i * 10); g.lineTo(3, -12 + i * 10); g.stroke(); }
      g.fillStyle = "#3d2712"; g.fillRect(-16, 22, 46, 5); break;
    }
    case "plant": {
      g.fillStyle = "#b5522d"; g.beginPath();
      g.moveTo(-17, 2); g.lineTo(17, 2); g.lineTo(12, 27); g.lineTo(-12, 27); g.closePath(); g.fill();
      g.fillRect(-19, -4, 38, 8);
      g.strokeStyle = "#1d7a4f"; g.lineWidth = 4; const n = v ? 6 : 5;
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42;
        g.beginPath(); g.moveTo(0, -2);
        g.quadraticCurveTo(Math.cos(a) * 16, -2 + Math.sin(a) * 16, Math.cos(a) * 27, -2 + Math.sin(a) * 27); g.stroke();
        g.fillStyle = "#27ae60"; g.beginPath();
        g.ellipse(Math.cos(a) * 27, -2 + Math.sin(a) * 27, 6, 3.6, a, 0, Math.PI * 2); g.fill(); } break;
    }
    case "cat": {
      g.fillStyle = "#e8913a"; g.beginPath(); g.ellipse(0, 12, 25, 15, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(-16, -4, 14, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(-27, -14); g.lineTo(-24, -27); g.lineTo(-15, -17);
      g.moveTo(-12, -17); g.lineTo(-6, -28); g.lineTo(-3, -14); g.fill();
      g.strokeStyle = "#e8913a"; g.lineWidth = 7; g.beginPath();
      if (v) { g.moveTo(22, 16); g.quadraticCurveTo(38, 2, 30, -16); }
      else { g.moveTo(22, 16); g.quadraticCurveTo(40, 20, 36, 2); }
      g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(-20, -6, 2.2, 0, Math.PI * 2); g.arc(-11, -6, 2.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(74,52,24,.7)"; g.lineWidth = 2.5;
      [-4, 6, 16].forEach((x) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 14); g.stroke(); }); break;
    }
    case "ribbon": {
      const d = v ? 1 : -1;
      g.fillStyle = "#c0392b";
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -18); g.lineTo(-30, 14); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(30, -18); g.lineTo(30, 14); g.closePath(); g.fill();
      g.fillStyle = "#922b21"; g.beginPath(); g.arc(d * 6, -2, 8, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#c0392b"; g.lineWidth = 6; g.beginPath();
      g.moveTo(d * 6, 4); g.lineTo(d * 14, 26); g.stroke(); break;
    }
    case "keys": {
      g.strokeStyle = "#8a8f98"; g.lineWidth = 4;
      g.beginPath(); g.arc(0, -18, 11, 0, Math.PI * 2); g.stroke();
      const n = v ? 4 : 3;
      for (let i = 0; i < n; i++) { const x = -18 + i * 12;
        g.strokeStyle = "#b8860b"; g.lineWidth = 4.5;
        g.beginPath(); g.moveTo(x, -10); g.lineTo(x, 20); g.stroke();
        g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 8, 12); g.moveTo(x, 20); g.lineTo(x + 8, 20); g.stroke();
        g.beginPath(); g.arc(x, -13, 5, 0, Math.PI * 2); g.stroke(); } break;
    }
    case "candle": {
      g.fillStyle = "#fdf6e3"; rr(g, -11, -8, 22, 36, 3); g.fill();
      g.strokeStyle = "rgba(74,52,24,.5)"; g.lineWidth = 2; rr(g, -11, -8, 22, 36, 3); g.stroke();
      g.fillStyle = "#b8860b"; g.fillRect(-18, 26, 36, 5);
      const lean = v ? 7 : -2;
      g.fillStyle = "#f39c12"; g.beginPath();
      g.moveTo(0, -10); g.quadraticCurveTo(lean + 7, -22, lean, -32);
      g.quadraticCurveTo(lean - 7, -22, 0, -10); g.fill();
      g.fillStyle = "#fdebd0"; g.beginPath(); g.ellipse(lean * 0.6, -19, 3.4, 6, lean * 0.03, 0, Math.PI * 2); g.fill(); break;
    }
    case "mirror": {
      g.fillStyle = "#cfe8ef"; g.beginPath(); g.ellipse(0, -6, 21, 26, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#b8860b"; g.lineWidth = 5; g.stroke();
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 4; g.beginPath();
      g.moveTo(-11, 8); g.lineTo(4, -18); g.stroke();
      if (v) { g.strokeStyle = "rgba(74,52,24,.75)"; g.lineWidth = 1.8; g.beginPath();
        g.moveTo(6, -24); g.lineTo(1, -8); g.lineTo(10, 2); g.lineTo(4, 14); g.stroke(); }
      g.fillStyle = "#b8860b"; rr(g, -4, 18, 8, 14, 3); g.fill(); break;
    }
    case "brolly": {
      g.fillStyle = "#1d7a6f"; g.beginPath(); g.arc(0, 6, 32, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = v ? "#f4c542" : "#fdf3e0";
      g.beginPath(); g.moveTo(-11, 6); g.quadraticCurveTo(0, -26, 11, 6); g.closePath(); g.fill();
      g.strokeStyle = ink; g.lineWidth = 3.5; g.beginPath();
      g.moveTo(0, -26); g.lineTo(0, 24); g.quadraticCurveTo(0, 34, 10, 30); g.stroke(); break;
    }
    case "vase": {
      g.fillStyle = "#7a3b69"; g.beginPath();
      g.moveTo(-9, -12); g.lineTo(9, -12); g.quadraticCurveTo(22, 4, 14, 26);
      g.lineTo(-14, 26); g.quadraticCurveTo(-22, 4, -9, -12); g.fill();
      g.strokeStyle = "#1d7a4f"; g.lineWidth = 3.5;
      [-14, 0, 14].forEach((x) => { g.beginPath(); g.moveTo(0, -12); g.lineTo(x, -26); g.stroke(); });
      const cols = v ? ["#c0392b", "#f4c542", "#c0392b"] : ["#c0392b", "#e77fb1", "#c0392b"];
      cols.forEach((c, i) => { g.fillStyle = c; const x = [-14, 0, 14][i];
        for (let p = 0; p < 5; p++) { const a = p * Math.PI * 2 / 5;
          g.beginPath(); g.arc(x + Math.cos(a) * 5.5, -29 + Math.sin(a) * 5.5, 4.6, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = "#fdf3e0"; g.beginPath(); g.arc(x, -29, 3.4, 0, Math.PI * 2); g.fill(); }); break;
    }
    case "globe": {
      g.save(); g.rotate(v ? 0.42 : 0.18);
      g.fillStyle = "#7fb3d5"; g.beginPath(); g.arc(0, -6, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#27ae60";
      g.beginPath(); g.ellipse(-9, -14, 10, 7, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(10, 2, 9, 6, -0.4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#b8860b"; g.lineWidth = 3;
      g.beginPath(); g.arc(0, -6, 27, -0.4, Math.PI + 0.4); g.stroke(); g.restore();
      g.fillStyle = "#6b4226"; g.fillRect(-16, 24, 32, 5); break;
    }
    case "scale": {
      g.strokeStyle = "#b8860b"; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 20); g.stroke();
      const tilt = v ? 0.16 : -0.05;
      g.save(); g.translate(0, -24); g.rotate(tilt);
      g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke();
      [-30, 30].forEach((x) => { g.lineWidth = 2; g.beginPath();
        g.moveTo(x, 0); g.lineTo(x - 11, 18); g.moveTo(x, 0); g.lineTo(x + 11, 18); g.stroke();
        g.fillStyle = "#d4ac0d"; g.beginPath(); g.arc(x, 18, 12, 0, Math.PI); g.fill(); });
      g.restore();
      g.fillStyle = "#6b4226"; g.fillRect(-18, 20, 36, 6); break;
    }
    case "chest": {
      g.fillStyle = "#8a5a2b"; rr(g, -32, -14, 64, 40, 4); g.fill();
      g.fillStyle = "#a4713a"; g.beginPath(); g.arc(0, -14, 32, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = "#5d3d17"; g.fillRect(-32, -16, 64, 5);
      g.fillStyle = "#f4c542"; const lx = v ? 10 : 0;
      rr(g, lx - 7, -16, 14, 18, 3); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(lx, -8, 3.4, 0, Math.PI * 2); g.fill();
      g.fillRect(lx - 1.6, -8, 3.2, 7); break;
    }
    default: txt(g, "?", 0, 0, 30, ink);
  }
  g.restore();
}
