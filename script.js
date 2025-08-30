/* ========= THEME TOGGLE (persist) ========= */
const root = document.documentElement;
const toggleBtn = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark' || (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
  toggleBtn.textContent = '☀️ Light Mode';
}
toggleBtn?.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
  const dark = document.documentElement.classList.contains('dark');
  toggleBtn.textContent = dark ? '☀️ Light Mode' : '🌙 Dark Mode';
  localStorage.setItem('theme', dark ? 'dark' : 'light');
});

/* ========= SMOOTH SCROLL FOR SIDEBAR LINKS ========= */
document.querySelectorAll('.nav-link[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ========= Button ripple position for fancy buttons ========= */
document.querySelectorAll('.fancy-btn').forEach(btn => {
  btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--x', `${e.clientX - r.left}px`);
    btn.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
});

/* ========= GSAP Animations (entrance + scroll) ========= */
window.addEventListener('load', () => {
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero
  gsap.from('.hero-title', { y: 30, opacity: 0, duration: .9, ease: 'power3.out' });
  gsap.from('.hero .lead', { y: 20, opacity: 0, duration: .9, delay: .12 });

  // Section headings
  gsap.utils.toArray('.section-heading').forEach(h => {
    gsap.from(h, {
      y: 20, opacity: 0, duration: .6, ease: 'power2.out',
      scrollTrigger: { trigger: h, start: 'top 85%' }
    });
  });

  // Cards reveal
  gsap.utils.toArray('.hover-card').forEach((card, i) => {
    gsap.from(card, {
      y: 20, opacity: 0, duration: .7, delay: i * 0.06,
      scrollTrigger: { trigger: card, start: 'top 92%' }
    });
  });

  // Project images parallax
  gsap.to('.hero-photo', {
    yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // timeline items pop
  gsap.utils.toArray('.timeline-item').forEach((el) => {
    gsap.from(el, { y: 30, opacity: 0, duration: .6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%' }});
  });

  // Hover float micro animation using quickTo
  document.querySelectorAll('.hover-card').forEach(card => {
    const up = gsap.quickTo(card, "y", { duration: .2, ease: "power2.out" });
    card.addEventListener('mouseenter', () => up(-6));
    card.addEventListener('mouseleave', () => up(0));
  });
});

/* ========= COUNTERS (animate when in view) ========= */
const counters = document.querySelectorAll('.counter');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.target;
    let start = 0;
    const step = Math.max(1, Math.floor(target / 100));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = start;
      }
    }, 14);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(c => counterObserver.observe(c));

/* ========= SPARKLE / MAGIC CURSOR EFFECT =========
   Canvas-based small particle bursts following the pointer.
   Lightweight and pauses when not moving.
*/
(() => {
  const canvas = document.getElementById('sparkle-canvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = innerWidth;
  let H = canvas.height = innerHeight;
  const particles = [];
  const maxParticles = 120;

  // handle resize
  window.addEventListener('resize', () => {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  });

  // particle constructor
  function Particle(x, y) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 1.2;
    this.vy = (Math.random() - 0.7) * 1.2 - 1.1;
    this.size = Math.random() * 2.2 + 0.8;
    this.life = 40 + Math.random() * 30;
    this.ttl = this.life;
    this.hue = 140 + Math.random() * 40; // greenish range
  }
  Particle.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.03; // gravity
    this.ttl--;
  };
  Particle.prototype.draw = function(ctx) {
    ctx.beginPath();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `hsla(${this.hue}, 70%, 60%, ${Math.max(0, this.ttl / this.life)})`;
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  };

  // spawn around pointer
  let pointer = { x: W / 2, y: H / 2, moving: false };
  function spawn(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      if (particles.length < maxParticles) particles.push(new Particle(x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8));
    }
  }

  // pointer listeners
  window.addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.moving = true;
    spawn(pointer.x, pointer.y, 5);
  });
  // subtle auto-spawn while moving on some devices
  let idle = 0;
  setInterval(() => {
    if (!pointer.moving) { idle++; if (idle > 90) return; }
    spawn(pointer.x + (Math.random() - 0.5) * 30, pointer.y + (Math.random() - 0.5) * 30, 1);
    pointer.moving = false;
  }, 120);

  // animation loop
  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw(ctx);
      if (p.ttl <= 0 || p.y > H + 50) particles.splice(i, 1);
    }
    requestAnimationFrame(loop);
  }
  loop();
})();
