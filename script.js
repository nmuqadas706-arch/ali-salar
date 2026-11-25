/* ══════════════════════════════════════════════
   ALI SALAR — PREMIUM PORTFOLIO  |  script.js
   Vanilla JavaScript — No frameworks
══════════════════════════════════════════════ */

'use strict';

/* ── LOADER ───────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 1800);
  });

  // Safety fallback
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
  }, 3500);
})();

/* ── NAVBAR SCROLL STATE ──────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── ACTIVE NAV LINK HIGHLIGHTING ─────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const updateActive = () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

/* ── HAMBURGER / MOBILE NAV ───────────────── */
(function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  const closeMenu = () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('active');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ── SCROLL ANIMATIONS ────────────────────── */
(function initScrollAnimations() {
  const animEls = document.querySelectorAll('[data-anim]');
  if (!animEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || '0', 10);
        setTimeout(() => {
          entry.target.classList.add('animated');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  animEls.forEach(el => observer.observe(el));
})();

/* ── ANIMATED COUNTERS ────────────────────── */
(function initCounters() {
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (!statNums.length) return;

  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    let startTime = null;

    // Wrap content to control suffix separately
    const updateDisplay = (val) => {
      el.innerHTML = formatNum(val) + (suffix ? `<span class="counter-suffix">${suffix}</span>` : '');
    };

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);
      const current = Math.round(easedProgress * target);
      updateDisplay(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        updateDisplay(target);
      }
    };

    requestAnimationFrame(step);
  };

  const formatNum = (n) => {
    if (n >= 1000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, '') + (n >= 1000 ? ',' : '') + (n >= 1000 ? '000'.substring(0, 3 - String(n % 1000).length) + String(n % 1000) : '');
    return n.toLocaleString();
  };

  // Better format function
  const fmtNum = (n) => n.toLocaleString('en-US');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1800 + Math.random() * 400;
        let startTime = null;

        const step = (timestamp) => {
          if (!startTime) startTime = timestamp;
          const elapsed = timestamp - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = easeOutExpo(progress);
          const current = Math.round(easedProgress * target);
          el.innerHTML = fmtNum(current) + (suffix ? `<span class="counter-suffix">${suffix}</span>` : '');
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.innerHTML = fmtNum(target) + (suffix ? `<span class="counter-suffix">${suffix}</span>` : '');
          }
        };

        requestAnimationFrame(step);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.4 });

  statNums.forEach(el => {
    el.innerHTML = '0';
    observer.observe(el);
  });
})();

/* ── HERO ROLE ROTATOR ────────────────────── */
(function initRoleRotator() {
  const roles = document.querySelectorAll('.role-item');
  if (roles.length < 2) return;

  let current = 0;

  const rotate = () => {
    roles[current].classList.remove('active');
    current = (current + 1) % roles.length;
    roles[current].classList.add('active');
  };

  setInterval(rotate, 2800);
})();

/* ── SMOOTH SCROLL FOR ANCHOR LINKS ─────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar')?.offsetHeight || 70;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    });
  });
})();

/* ── PORTFOLIO CARD TILT EFFECT ───────────── */
(function initCardTilt() {
  const cards = document.querySelectorAll('.portfolio-card, .project-card, .expertise-col');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const cx    = rect.left + rect.width  / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width  / 2);
      const dy    = (e.clientY - cy) / (rect.height / 2);
      const tiltX = -(dy * 4);
      const tiltY =  (dx * 4);
      card.style.transform = `translateY(-6px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
})();

/* ── STAT CARDS PARALLAX SHIMMER ─────────── */
(function initStatHover() {
  const cards = document.querySelectorAll('.stat-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    });
  });
})();

/* ── CONTACT ITEM MICRO-ANIMATION ─────────── */
(function initContactItems() {
  document.querySelectorAll('.contact-item').forEach((item, i) => {
    item.style.transitionDelay = `${i * 80}ms`;
  });
})();

/* ── FOOTER YEAR ──────────────────────────── */
(function updateYear() {
  const copyrightEls = document.querySelectorAll('.site-footer p');
  const year = new Date().getFullYear();
  copyrightEls.forEach(el => {
    el.innerHTML = el.innerHTML.replace('2026', String(year));
  });
})();

/* ── PERFORMANCE: Lazy load images ─────────── */
(function initLazyImages() {
  if ('loading' in HTMLImageElement.prototype) return; // native lazy load supported

  const images = document.querySelectorAll('img[loading="lazy"]');
  if (!images.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
        observer.unobserve(img);
      }
    });
  });

  images.forEach(img => observer.observe(img));
})();

/* ── SCROLL PROGRESS INDICATOR ─────────────── */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 2px;
    background: linear-gradient(90deg, #1769E0, #3B82F6);
    z-index: 10000;
    width: 0%;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
})();

/* ── CONSOLE SIGNATURE ──────────────────────── */
console.log(
  '%c ALI SALAR — Premium Executive Portfolio ',
  'background: #1769E0; color: #fff; font-size: 14px; font-weight: bold; padding: 10px 20px; border-radius: 6px;'
);
console.log('%c Digital Marketing · Business Development · E-commerce', 'color: #3B82F6; font-size: 12px;');
