const SITE_LINKS = {
  telegramChannel: "https://t.me/mohinur_zafarjonovna_academy",
  instagram: "https://www.instagram.com/mohinur_zafarjonovna?hvrq=MnBheXV6ZGF0ZDE4",
  telegramAdmin: "https://t.me/MOKHINUR_ZAFARJONOVNA1"
};

// Apply links if edited here
const tgChannelEl = document.getElementById("link-tg-channel");
const igEl = document.getElementById("link-instagram");
const tgAdminEl = document.getElementById("link-tg-admin");
const modalRegEl = document.getElementById("modal-register-link");

if (tgChannelEl) tgChannelEl.href = SITE_LINKS.telegramChannel;
if (igEl) igEl.href = SITE_LINKS.instagram;
if (tgAdminEl) tgAdminEl.href = SITE_LINKS.telegramAdmin;
if (modalRegEl) modalRegEl.href = SITE_LINKS.telegramAdmin;

// 3D tilt on cards
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-3px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
  });
});

// Modal controls
const modal = document.getElementById("info-modal");
const openBtn = document.getElementById("open-info-modal");
const closeBtn = document.getElementById("close-info-modal");

openBtn?.addEventListener("click", () => modal?.classList.add("open"));
closeBtn?.addEventListener("click", () => modal?.classList.remove("open"));
modal?.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("open");
});

// Lightweight 3D-feel particle canvas
const canvas = document.getElementById("bg-canvas");
const ctx = canvas?.getContext("2d");
let particles = [];

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initParticles() {
  particles = Array.from({ length: 42 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 1.2 + Math.random() * 2.8,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    alpha: 0.2 + Math.random() * 0.55
  }));
}

function animate() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(226, 199, 153, ${p.alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(animate);
}

resizeCanvas();
initParticles();
animate();
window.addEventListener("resize", () => {
  resizeCanvas();
  initParticles();
});
