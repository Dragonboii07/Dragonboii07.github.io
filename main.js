// Orges Gurakuqi — Interactive Portfolio Logic

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Scroll progress bar
const progressEl = document.getElementById("scrollProgress");
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressEl.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// 2. Smooth scroll-in reveals
const fadeEls = document.querySelectorAll(".fade-up");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in-view");
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.08 }
);
fadeEls.forEach((el) => revealObserver.observe(el));

// 3. Skill Filter Pills
const filterPills = document.querySelectorAll(".filter-pill");
const rows = document.querySelectorAll(".showcase-row");
filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    const target = pill.dataset.filter;
    rows.forEach((row) => {
      if (target === "all") {
        row.classList.remove("dimmed", "matched");
        return;
      }
      const stack = (row.dataset.stack || "").split(" ");
      const hit = stack.includes(target);
      row.classList.toggle("matched", hit);
      row.classList.toggle("dimmed", !hit);
    });
  });
});

// 4. Copy email toast
const toast = document.getElementById("toast");
let toastTimer;
function copyEmail() {
  navigator.clipboard?.writeText("orgesgurakuqi@gmail.com").catch(() => {});
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}
document.getElementById("copyEmailHero")?.addEventListener("click", copyEmail);
document.getElementById("copyEmailFooter")?.addEventListener("click", copyEmail);

// 5. Magnetic buttons + smooth cursor ring (desktop)
let globalMouse = { x: -999, y: -999 };
window.addEventListener("mousemove", (e) => {
  globalMouse.x = e.clientX;
  globalMouse.y = e.clientY;
});

if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });

  const ring = document.getElementById("cursorRing");
  let rx = -100, ry = -100;
  window.addEventListener("mousemove", () => ring.classList.add("visible"));
  document.addEventListener("mouseleave", () => ring.classList.remove("visible"));
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("active"));
    el.addEventListener("mouseleave", () => ring.classList.remove("active"));
  });

  (function loopRing() {
    rx += (globalMouse.x - rx) * 0.16;
    ry += (globalMouse.y - ry) * 0.16;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(loopRing);
  })();
}

// 6. Magnetic Vector-Field Background Canvas (calm physical robotics/sensor vibe)
if (!reducedMotion) {
  const bg = document.getElementById("fieldCanvas");
  const bctx = bg.getContext("2d");
  let bw = 0, bh = 0;

  function resizeBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bw = window.innerWidth;
    bh = window.innerHeight;
    bg.width = bw * dpr;
    bg.height = bh * dpr;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBg();
  window.addEventListener("resize", resizeBg);

  function drawField() {
    bctx.clearRect(0, 0, bw, bh);
    const gap = 58;
    for (let x = gap * 0.5; x < bw; x += gap) {
      for (let y = gap * 0.5; y < bh; y += gap) {
        const dx = globalMouse.x - x;
        const dy = globalMouse.y - y;
        const dist = Math.hypot(dx, dy);
        const influence = Math.max(0, 1 - dist / 240);
        const angle = Math.atan2(dy, dx);
        const len = 3 + influence * 7;

        bctx.strokeStyle = influence > 0.05
          ? `rgba(240, 140, 66, ${(0.08 + influence * 0.28).toFixed(3)})`
          : "rgba(240, 236, 228, 0.055)";
        bctx.lineWidth = 1;
        bctx.beginPath();
        bctx.moveTo(x - Math.cos(angle) * len * 0.5, y - Math.sin(angle) * len * 0.5);
        bctx.lineTo(x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5);
        bctx.stroke();
      }
    }
    requestAnimationFrame(drawField);
  }
  requestAnimationFrame(drawField);
}

// Helper for crisp HiDPI canvases
function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const tw = Math.round(rect.width * dpr);
  const th = Math.round(rect.height * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  return { w: rect.width, h: rect.height, dpr };
}

// 7. Interactive ECG Oscilloscope (hover caliper + Normal/PVC toggle)
const ecgCanvas = document.getElementById("ecgCanvas");
const ecgCtx = ecgCanvas.getContext("2d");
const ecgReadout = document.getElementById("ecgReadout");
let ecgMode = "nsr";
let ecgPhase = 0;
let ecgHoverX = -1;

ecgCanvas.addEventListener("mousemove", (e) => {
  const r = ecgCanvas.getBoundingClientRect();
  ecgHoverX = e.clientX - r.left;
});
ecgCanvas.addEventListener("mouseleave", () => { ecgHoverX = -1; });

document.querySelectorAll("[data-ecg]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-ecg]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    ecgMode = btn.dataset.ecg;
    ecgReadout.textContent = ecgMode === "nsr" ? "72 BPM · Normal Sinus" : "88 BPM · PVC Detected";
  });
});

function ecgWave(t, pvc) {
  const g = (mu, s, a) => a * Math.exp(-0.5 * ((t - mu) / s) ** 2);
  if (pvc) return g(0.32, 0.018, -0.22) + g(0.38, 0.028, 1.15) + g(0.45, 0.024, -0.58) + g(0.62, 0.055, -0.32);
  return g(0.18, 0.026, 0.14) + g(0.31, 0.01, -0.14) + g(0.35, 0.012, 1.0) + g(0.385, 0.011, -0.26) + g(0.6, 0.045, 0.28);
}

function drawECG(dt) {
  const { w, h, dpr } = fitCanvas(ecgCanvas);
  if (!w || !h) return;
  ecgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ecgCtx.clearRect(0, 0, w, h);

  // Subtle grid
  ecgCtx.strokeStyle = "rgba(67, 217, 151, 0.05)";
  ecgCtx.lineWidth = 1;
  ecgCtx.beginPath();
  for (let x = 0; x < w; x += 24) { ecgCtx.moveTo(x, 0); ecgCtx.lineTo(x, h); }
  for (let y = 0; y < h; y += 24) { ecgCtx.moveTo(0, y); ecgCtx.lineTo(w, y); }
  ecgCtx.stroke();

  if (!reducedMotion && ecgHoverX < 0) ecgPhase += dt * 0.22;
  const base = h * 0.58;
  const amp = h * 0.34;
  const cycles = 2.4;

  // Grad-CAM glow bands
  for (let x = 0; x < w; x += 4) {
    const tt = (x / w) * cycles + ecgPhase;
    const bi = Math.floor(tt);
    const lt = tt - bi;
    const isPvc = ecgMode === "pvc" && bi % 2 === 1;
    const d = Math.abs(lt - (isPvc ? 0.39 : 0.35));
    const spread = isPvc ? 0.09 : 0.045;
    if (d < spread) {
      const a = (1 - d / spread) * 0.2;
      ecgCtx.fillStyle = isPvc ? `rgba(240, 140, 66, ${a.toFixed(3)})` : `rgba(67, 217, 151, ${a.toFixed(3)})`;
      ecgCtx.fillRect(x, 12, 4, h - 24);
    }
  }

  // Signal line
  ecgCtx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const tt = (x / w) * cycles + ecgPhase;
    const bi = Math.floor(tt);
    const lt = tt - bi;
    const isPvc = ecgMode === "pvc" && bi % 2 === 1;
    const y = base - ecgWave(lt, isPvc) * amp;
    if (x === 0) ecgCtx.moveTo(x, y); else ecgCtx.lineTo(x, y);
  }
  ecgCtx.strokeStyle = ecgMode === "pvc" ? "#f08c42" : "#43d997";
  ecgCtx.lineWidth = 2;
  ecgCtx.stroke();

  // Interactive hover caliper
  if (ecgHoverX >= 0 && ecgHoverX <= w) {
    const tt = (ecgHoverX / w) * cycles + ecgPhase;
    const bi = Math.floor(tt);
    const lt = tt - bi;
    const isPvc = ecgMode === "pvc" && bi % 2 === 1;
    const val = ecgWave(lt, isPvc);
    const y = base - val * amp;

    ecgCtx.strokeStyle = "rgba(240, 236, 228, 0.28)";
    ecgCtx.setLineDash([3, 3]);
    ecgCtx.beginPath();
    ecgCtx.moveTo(ecgHoverX, 0);
    ecgCtx.lineTo(ecgHoverX, h);
    ecgCtx.stroke();
    ecgCtx.setLineDash([]);

    ecgCtx.fillStyle = "#f0ece4";
    ecgCtx.beginPath();
    ecgCtx.arc(ecgHoverX, y, 4, 0, Math.PI * 2);
    ecgCtx.fill();
  }
}

// 8. Interactive DRACO 3D Particle Sphere (tilts smoothly toward pointer)
const dracoCanvas = document.getElementById("dracoCanvas");
const dracoCtx = dracoCanvas.getContext("2d");
const dracoReadout = document.getElementById("dracoReadout");
let dracoMode = "companion";
let dracoMix = 0;
let dracoSpin = 0;
let tiltX = 0, tiltY = 0, targetTiltX = 0, targetTiltY = 0;

dracoCanvas.addEventListener("mousemove", (e) => {
  const r = dracoCanvas.getBoundingClientRect();
  targetTiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.9;
  targetTiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
});
dracoCanvas.addEventListener("mouseleave", () => { targetTiltX = 0; targetTiltY = 0; });

document.querySelectorAll("[data-draco]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-draco]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    dracoMode = btn.dataset.draco;
    dracoReadout.textContent = dracoMode === "companion" ? "Qwen 3.5 9B · Companion" : "118 FAU PDFs · Study Tutor";
  });
});

const pts = Array.from({ length: 220 }, (_, i) => {
  const y = 1 - (i / 219) * 2;
  const r = Math.sqrt(1 - y * y);
  const t = Math.PI * (3 - Math.sqrt(5)) * i;
  return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
});

function drawDraco(dt) {
  const { w, h, dpr } = fitCanvas(dracoCanvas);
  if (!w || !h) return;
  dracoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dracoCtx.clearRect(0, 0, w, h);

  dracoMix += ((dracoMode === "tutor" ? 1 : 0) - dracoMix) * Math.min(1, dt * 4);
  tiltX += (targetTiltX - tiltX) * Math.min(1, dt * 6);
  tiltY += (targetTiltY - tiltY) * Math.min(1, dt * 6);
  if (!reducedMotion) dracoSpin += dt * 0.3;

  const cx = w * 0.5, cy = h * 0.5;
  const rad = Math.min(w, h) * 0.35;
  const rc = Math.round(240 * (1 - dracoMix) + 96 * dracoMix);
  const gc = Math.round(140 * (1 - dracoMix) + 165 * dracoMix);
  const bc = Math.round(66 * (1 - dracoMix) + 250 * dracoMix);

  const glow = dracoCtx.createRadialGradient(cx, cy, 4, cx, cy, rad * 1.4);
  glow.addColorStop(0, `rgba(${rc}, ${gc}, ${bc}, 0.22)`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  dracoCtx.fillStyle = glow;
  dracoCtx.fillRect(0, 0, w, h);

  const cosY = Math.cos(dracoSpin + tiltY), sinY = Math.sin(dracoSpin + tiltY);
  const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const depth = (z2 + 1.4) / 2.4;
    dracoCtx.fillStyle = `rgba(${rc}, ${gc}, ${bc}, ${(0.18 + depth * 0.72).toFixed(2)})`;
    dracoCtx.beginPath();
    dracoCtx.arc(cx + x1 * rad, cy + y2 * rad, 1 + depth * 1.5, 0, Math.PI * 2);
    dracoCtx.fill();
  }
}

// 9. Interactive Mini Chessboard
const chessStates = [
  {
    eval: "+1.4", move: "1. Nf3 d5 2. c4", hl: [45, 62],
    pieces: [
      "♜","♞","♝","♛","♚","♝","♞","♜",
      "♟","♟","♟","","♟","♟","♟","♟",
      "","","","","","","","",
      "","","","♟","","","","",
      "","","♙","","","","","",
      "","","","","","♘","","",
      "♙","♙","","♙","♙","♙","♙","♙",
      "♖","♘","♗","♕","♔","♗","","♖"
    ]
  },
  {
    eval: "+2.1", move: "2... e6 3. g3 Nf6", hl: [46, 54],
    pieces: [
      "♜","♞","♝","♛","♚","♝","","♜",
      "♟","♟","♟","","","♟","♟","♟",
      "","","","","♟","♞","","",
      "","","","♟","","","","",
      "","","♙","","","","","",
      "","","","","","♘","♙","",
      "♙","♙","","♙","♙","♙","","♙",
      "♖","♘","♗","♕","♔","♗","","♖"
    ]
  },
  {
    eval: "+2.8", move: "4. Bg2 Be7 5. O-O", hl: [60, 62],
    pieces: [
      "♜","♞","♝","♛","","♜","♚","",
      "♟","♟","♟","","♝","♟","♟","♟",
      "","","","","♟","♞","","",
      "","","","♟","","","","",
      "","","♙","","","","","",
      "","","","","","♘","♙","",
      "♙","♙","","♙","♙","♙","♗","♙",
      "♖","♘","♗","♕","","♖","♔",""
    ]
  }
];

let cIdx = 0;
const miniBoard = document.getElementById("miniBoard");
const chessEval = document.getElementById("chessEval");
const chessMove = document.getElementById("chessMove");

function renderBoard(i) {
  const s = chessStates[i];
  miniBoard.innerHTML = "";
  s.pieces.forEach((p, idx) => {
    const sq = document.createElement("div");
    const light = (Math.floor(idx / 8) + (idx % 8)) % 2 === 0;
    sq.className = `sq ${light ? "l" : "d"}${s.hl.includes(idx) ? " hl" : ""}`;
    sq.textContent = p;
    miniBoard.appendChild(sq);
  });
  chessEval.textContent = s.eval;
  chessMove.textContent = s.move;
}
renderBoard(0);
document.getElementById("chessNextBtn")?.addEventListener("click", () => {
  cIdx = (cIdx + 1) % chessStates.length;
  renderBoard(cIdx);
});

// 10. Interactive REST API Preview
const apiSamples = {
  get: `GET /api/persons HTTP/1.1\n\n200 OK · Parameterized SQL Query\n[\n  { "id": 1, "name": "Lukas Weber", "city": "Erlangen" },\n  { "id": 2, "name": "Elena Hoxha", "city": "Nürnberg" }\n]`,
  post: `POST /api/persons HTTP/1.1\n{ "name": "Jonas Klein", "email": "jonas@fau.de" }\n\n201 Created · Server-side validation passed\n{ "id": 3, "status": "inserted" }`,
  put: `PUT /api/persons/3 HTTP/1.1\n{ "city": "Erlangen" }\n\n200 OK · Prepared statement executed\n{ "id": 3, "updated": true }`
};
const apiConsole = document.getElementById("apiConsole");
apiConsole.textContent = apiSamples.get;
document.querySelectorAll("[data-api]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-api]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    apiConsole.textContent = apiSamples[btn.dataset.api];
  });
});

// Single animation loop for ECG + DRACO
let prev = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  drawECG(dt);
  drawDraco(dt);
  if (!reducedMotion) requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
