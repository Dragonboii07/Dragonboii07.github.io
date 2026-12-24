// Orges Gurakuqi — Portfolio Interactions

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Scroll progress bar at the top of the page
const scrollBar = document.getElementById("scrollBar");
function updateScrollBar() {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
  scrollBar.style.width = `${pct}%`;
}
window.addEventListener("scroll", updateScrollBar, { passive: true });
updateScrollBar();

// 2. Smooth scroll-in reveals
const revealEls = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(i * 60, 180)}ms`;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
revealEls.forEach((el) => observer.observe(el));

// 3. Interactive Skill Filter (dims non-matching projects smoothly)
const chips = document.querySelectorAll(".chip");
const cards = document.querySelectorAll(".project-card");

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");

    const skill = chip.dataset.skill;
    cards.forEach((card) => {
      if (skill === "all") {
        card.classList.remove("dimmed", "matched");
        return;
      }
      const list = (card.dataset.skills || "").split(" ");
      const hit = list.includes(skill);
      card.classList.toggle("matched", hit);
      card.classList.toggle("dimmed", !hit);
    });
  });
});

// 4. Copy email with toast feedback
const toast = document.getElementById("toast");
let toastTimeout;

function copyEmail() {
  navigator.clipboard?.writeText("orgesgurakuqi@gmail.com").catch(() => {});
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2000);
}

document.getElementById("copyEmailBtn")?.addEventListener("click", copyEmail);
document.getElementById("copyEmailBtn2")?.addEventListener("click", copyEmail);

// 5. Gentle 3D tilt on project cards + magnetic pull on buttons (desktop)
if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (card.classList.contains("dimmed")) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // 6. Smooth trailing cursor ring
  const ring = document.getElementById("cursorRing");
  let mouseX = -100, mouseY = -100;
  let ringX = -100, ringY = -100;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    ring.classList.add("active");
  });

  document.addEventListener("mouseleave", () => ring.classList.remove("active"));

  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("hovering"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hovering"));
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }
  requestAnimationFrame(animateRing);
}

// 7. Calm drifting background particles (very subtle, reacts gently to pointer)
if (!reducedMotion) {
  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0;
  let pointer = { x: -999, y: -999 };

  const dots = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00018,
    vy: (Math.random() - 0.5) * 0.00018,
    r: 1 + Math.random() * 1.4,
    warm: Math.random() > 0.35
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; });

  function drawBg() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      d.x = (d.x + d.vx + 1) % 1;
      d.y = (d.y + d.vy + 1) % 1;

      const px = d.x * width;
      const py = d.y * height;

      // Subtle connecting lines to nearby dots
      for (let j = i + 1; j < dots.length; j++) {
        const d2 = dots[j];
        const dx = px - d2.x * width;
        const dy = py - d2.y * height;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.06;
          ctx.strokeStyle = `rgba(235, 148, 71, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(d2.x * width, d2.y * height);
          ctx.stroke();
        }
      }

      // Soft glow near cursor
      const mDist = Math.hypot(px - pointer.x, py - pointer.y);
      const boost = mDist < 160 ? (1 - mDist / 160) * 0.35 : 0;

      ctx.fillStyle = d.warm
        ? `rgba(235, 148, 71, ${(0.18 + boost).toFixed(2)})`
        : `rgba(237, 234, 228, ${(0.14 + boost).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawBg);
  }
  requestAnimationFrame(drawBg);
}
