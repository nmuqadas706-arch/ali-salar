/**
 * ================================================================
 *  ALI SALAR — PREMIUM ANIMATED PORTFOLIO  |  js/script.js
 *  Vanilla JavaScript — Zero dependencies
 *  Modules:
 *    1. Page Loader
 *    2. Scroll Progress Bar
 *    3. Navbar — scroll state + active link spy
 *    4. Mobile Burger Menu
 *    5. Cursor Glow (desktop only)
 *    6. Hero Particle Canvas
 *    7. Typing / Role Rotator
 *    8. Hero Entrance Animations
 *    9. Intersection Observer — Scroll Reveals
 *   10. Animated Number Counters
 *   11. Card Tilt Effect
 *   12. Back to Top Button
 *   13. Smooth Anchor Scroll
 *   14. Footer Year
 * ================================================================
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   UTILITY
───────────────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// Respect reduced motion
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Easing functions
const ease = {
  outExpo : t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  outBack : t => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }
};

/* ─────────────────────────────────────────────────────────
   1. PAGE LOADER
───────────────────────────────────────────────────────── */
(function PageLoader() {
  const loader = qs('#page-loader');
  if (!loader) return;

  const hide = () => loader.classList.add('done');

  if (document.readyState === 'complete') {
    setTimeout(hide, 1800);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 1800));
  }
  // Absolute fallback
  setTimeout(hide, 4000);
})();

/* ─────────────────────────────────────────────────────────
   2. SCROLL PROGRESS BAR
───────────────────────────────────────────────────────── */
(function ScrollProgress() {
  const bar = qs('#scroll-bar');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  }, { passive: true });
})();

/* ─────────────────────────────────────────────────────────
   3. NAVBAR — SCROLL STATE + ACTIVE LINK SPY
───────────────────────────────────────────────────────── */
(function Navbar() {
  const header  = qs('#header');
  const navItems = qsa('.nav-item');
  const sections = qsa('section[id]');
  if (!header) return;

  const updateScrolled = () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  };

  const updateActive = () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 110) current = sec.id;
    });
    navItems.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  };

  window.addEventListener('scroll', () => { updateScrolled(); updateActive(); }, { passive: true });
  updateScrolled();
  updateActive();
})();

/* ─────────────────────────────────────────────────────────
   4. MOBILE BURGER MENU
───────────────────────────────────────────────────────── */
(function BurgerMenu() {
  const burger  = qs('#burger');
  const menu    = qs('#navMenu');
  if (!burger || !menu) return;

  const close = () => {
    burger.classList.remove('open');
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  qsa('a', menu).forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => e.key === 'Escape' && close());
  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && !menu.contains(e.target)) close();
  });
})();

/* ─────────────────────────────────────────────────────────
   5. CURSOR GLOW (desktop only)
───────────────────────────────────────────────────────── */
(function CursorGlow() {
  if (prefersReducedMotion) return;
  const glow = qs('#cursor-glow');
  if (!glow || window.innerWidth < 768) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, rafId;

  document.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });

  const animate = () => {
    cx += (tx - cx) * 0.1;
    cy += (ty - cy) * 0.1;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    rafId = requestAnimationFrame(animate);
  };
  rafId = requestAnimationFrame(animate);
})();

/* ─────────────────────────────────────────────────────────
   6. HERO PARTICLE CANVAS
───────────────────────────────────────────────────────── */
(function HeroCanvas() {
  if (prefersReducedMotion) return;
  const canvas = qs('#hero-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W, H, particles = [], animFrame;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - .5) * .4;
      this.vy = (Math.random() - .5) * .4;
      this.r  = Math.random() * 1.5 + .4;
      this.a  = Math.random() * .6 + .1;
      this.color = Math.random() > .5 ? '23,105,224' : '59,130,246';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.a})`;
      ctx.fill();
    }
  }

  const COUNT = Math.min(90, Math.floor(W * H / 14000));

  const init = () => {
    resize();
    particles = Array.from({ length: COUNT }, () => new Particle());
  };

  const drawConnections = () => {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(23,105,224,${.12 * (1 - dist/110)})`;
          ctx.lineWidth = .5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  };

  const loop = () => {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrame = requestAnimationFrame(loop);
  };

  init();
  loop();

  const ro = new ResizeObserver(() => { resize(); particles.forEach(p => p.reset()); });
  ro.observe(canvas.parentElement);
})();

/* ─────────────────────────────────────────────────────────
   7. TYPING / ROLE ROTATOR
───────────────────────────────────────────────────────── */
(function TypeWriter() {
  const el = qs('#typed-text');
  if (!el) return;

  const roles = [
    'Digital Marketing Specialist',
    'Business Development Professional',
    'E-commerce Manager',
    'Business Growth Advisor',
    'Meta Ads & Lead Generation Expert',
  ];

  let ri = 0, ci = 0, deleting = false, pauseTimer = null;
  const SPEED_TYPE = 70, SPEED_DELETE = 35, PAUSE_END = 1800, PAUSE_START = 350;

  const tick = () => {
    const word = roles[ri];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) {
        deleting = true;
        pauseTimer = setTimeout(tick, PAUSE_END);
        return;
      }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        pauseTimer = setTimeout(tick, PAUSE_START);
        return;
      }
    }
    pauseTimer = setTimeout(tick, deleting ? SPEED_DELETE : SPEED_TYPE);
  };

  setTimeout(tick, 1200);
})();

/* ─────────────────────────────────────────────────────────
   8. HERO ENTRANCE ANIMATIONS
───────────────────────────────────────────────────────── */
(function HeroEntrance() {
  if (prefersReducedMotion) return;

  // Trigger hero reveals after loader hides
  const trigger = () => {
    qsa('.reveal-up, .reveal-left').forEach(el => {
      el.classList.add('visible');
    });
  };

  setTimeout(trigger, 1900);
})();

/* ─────────────────────────────────────────────────────────
   9. INTERSECTION OBSERVER — SCROLL REVEALS
───────────────────────────────────────────────────────── */
(function ScrollReveal() {
  const els = qsa('.animate-in, .animate-in-left, .animate-in-right');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = parseInt(entry.target.dataset.delay || 0, 10);
      setTimeout(() => entry.target.classList.add('visible'), delay);
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  els.forEach(el => observer.observe(el));
})();

/* ─────────────────────────────────────────────────────────
   10. ANIMATED NUMBER COUNTERS
───────────────────────────────────────────────────────── */
(function AnimatedCounters() {
  const els = qsa('.ach-num[data-target]');
  if (!els.length) return;

  const fmt = n => n >= 1000 ? n.toLocaleString('en-US') : String(n);

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.target, 10);
    const suffix   = el.dataset.suffix || '';
    const duration = prefersReducedMotion ? 0 : (1600 + Math.random() * 600);
    let start = null;

    const step = ts => {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / duration, 1);
      const val = Math.round(ease.outExpo(pct) * target);
      el.innerHTML = fmt(val) + (suffix ? `<span class="suffix">${suffix}</span>` : '');
      if (pct < 1) requestAnimationFrame(step);
      else el.innerHTML = fmt(target) + (suffix ? `<span class="suffix">${suffix}</span>` : '');
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  els.forEach(el => {
    el.innerHTML = '0';
    observer.observe(el);
  });
})();

/* ─────────────────────────────────────────────────────────
   11. CARD TILT EFFECT (desktop only)
───────────────────────────────────────────────────────── */
(function CardTilt() {
  if (prefersReducedMotion || window.innerWidth < 768) return;

  const cards = qsa('.p-card, .exp-col, .ab-block, .tl-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const cx  = r.left + r.width  / 2;
      const cy  = r.top  + r.height / 2;
      const dx  = (e.clientX - cx) / (r.width  / 2);
      const dy  = (e.clientY - cy) / (r.height / 2);
      const tX  = -(dy * 5);
      const tY  =  (dx * 5);
      card.style.transform = `translateY(-8px) rotateX(${tX}deg) rotateY(${tY}deg)`;
      card.style.transition = 'transform .05s linear';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
    });
  });
})();

/* ─────────────────────────────────────────────────────────
   12. BACK TO TOP BUTTON
───────────────────────────────────────────────────────── */
(function BackToTop() {
  const btn = qs('#back-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ─────────────────────────────────────────────────────────
   13. SMOOTH ANCHOR SCROLL
───────────────────────────────────────────────────────── */
(function SmoothScroll() {
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const id  = anchor.getAttribute('href');
    const target = qs(id);
    if (!target) return;
    e.preventDefault();
    const offset = (qs('#header')?.offsetHeight || 72) + 8;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ─────────────────────────────────────────────────────────
   14. FOOTER YEAR & MISC
───────────────────────────────────────────────────────── */
(function FooterYear() {
  const el = qs('#copy-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ─────────────────────────────────────────────────────────
   ACHIEVEMENT CARDS — shimmer on mouse pos
───────────────────────────────────────────────────────── */
(function AchCardShimmer() {
  if (prefersReducedMotion) return;
  qsa('.ach-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  * 100).toFixed(1);
      const y = ((e.clientY - r.top)  / r.height * 100).toFixed(1);
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(59,130,246,.12), rgba(8,11,18,.75) 60%)`;
    });
    card.addEventListener('mouseleave', () => { card.style.background = ''; });
  });
})();

/* ─────────────────────────────────────────────────────────
   HERO ORBS — subtle mouse parallax
───────────────────────────────────────────────────────── */
(function OrbParallax() {
  if (prefersReducedMotion || window.innerWidth < 768) return;
  const orbs = qsa('.orb');
  if (!orbs.length) return;

  document.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth  - .5) * 2;
    const my = (e.clientY / window.innerHeight - .5) * 2;
    orbs.forEach((orb, i) => {
      const strength = (i + 1) * 12;
      orb.style.transform = `translate(${mx * strength}px, ${my * strength}px)`;
    });
  }, { passive: true });
})();

/* ─────────────────────────────────────────────────────────
   DEV SIGNATURE
───────────────────────────────────────────────────────── */
console.log(
  '%c✦ ALI SALAR — Premium Portfolio ',
  'background:linear-gradient(90deg,#1769E0,#3B82F6);color:#fff;font-size:14px;font-weight:900;padding:10px 24px;border-radius:8px;'
);
console.log('%cDigital Marketing · Business Development · E-commerce', 'color:#3B82F6;font-size:12px;padding:4px 0;');
