/**
 * =====================================================================
 *  ALI SALAR — GSAP 3 MOTION ENGINE  |  js/gsap-animations.js
 *  Dependencies: GSAP 3.12+ & ScrollTrigger (loaded via CDN)
 *  Features:
 *    1. Plugin registration & reduced-motion guard
 *    2. Page loader -> Hero Entrance Timeline (power4.out masked reveal)
 *       followed by subtle Nav fade-in
 *    3. ScrollTrigger reveals (work cards y: 60 -> 0 at top 80%,
 *       split headlines, about elements, timeline items)
 *    4. Animated achievement counters on ScrollTrigger enter
 *    5. Continuous infinite horizontal skills marquee
 *    6. 60fps cursor tracking & magnetic buttons via gsap.quickTo()
 *    7. gsap.matchMedia() responsive simplification for mobile
 * =====================================================================
 */

'use strict';

(function initPortfolioMotion() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP or ScrollTrigger failed to load.');
    document.body.classList.remove('is-loading');
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
    const nav = document.getElementById('nav');
    if (nav) nav.style.opacity = '1';
    return;
  }

  // 1. Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  // Helper: populate footer year
  const fyear = document.getElementById('fyear');
  if (fyear) fyear.textContent = new Date().getFullYear();

  // -----------------------------------------------------------------
  // Mobile Navigation & Sticky Navbar Scroll State
  // -----------------------------------------------------------------
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const btt = document.getElementById('btt');

  const toggleMenu = (forceClose = false) => {
    if (!burger || !mobileMenu) return;
    const willOpen = forceClose ? false : !burger.classList.contains('open');
    burger.classList.toggle('open', willOpen);
    mobileMenu.classList.toggle('open', willOpen);
    burger.setAttribute('aria-expanded', String(willOpen));
    mobileMenu.setAttribute('aria-hidden', String(!willOpen));
    document.body.style.overflow = willOpen ? 'hidden' : '';
  };

  if (burger) {
    burger.addEventListener('click', () => toggleMenu());
  }
  document.querySelectorAll('.mm-link').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(true));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMenu(true);
  });

  // Scroll spy & navbar background toggle
  const navLinks = gsap.utils.toArray('.nl');
  const sections = gsap.utils.toArray('section[id]');

  ScrollTrigger.create({
    start: 'top -60',
    onUpdate: () => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle('scrolled', y > 60);
      if (btt) btt.classList.toggle('show', y > 480);

      let activeId = '';
      sections.forEach((sec) => {
        if (y >= sec.offsetTop - 140) activeId = sec.id;
      });
      navLinks.forEach((nl) => {
        nl.classList.toggle('active', nl.getAttribute('href') === '#' + activeId);
      });
    }
  });

  if (btt) {
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = (nav ? nav.offsetHeight : 70) + 6;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth'
      });
    });
  });

  // -----------------------------------------------------------------
  // 2. Infinite Skills Marquee (runs smoothly on all viewports)
  // -----------------------------------------------------------------
  const marqueeTrack = document.getElementById('marqueeTrack');
  const marqueeInner = document.getElementById('marqueeInner');
  if (marqueeTrack && marqueeInner) {
    const clone = marqueeInner.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    marqueeTrack.appendChild(clone);

    const marqueeTween = gsap.to(marqueeTrack, {
      xPercent: -50,
      duration: 28,
      ease: 'none',
      repeat: -1
    });

    marqueeTrack.addEventListener('mouseenter', () => {
      gsap.to(marqueeTween, { timeScale: 0.25, duration: 0.4 });
    });
    marqueeTrack.addEventListener('mouseleave', () => {
      gsap.to(marqueeTween, { timeScale: 1, duration: 0.4 });
    });
  }

  // -----------------------------------------------------------------
  // 3. Responsive & Motion-Safe Animations via gsap.matchMedia()
  // -----------------------------------------------------------------
  mm.add(
    {
      isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;

      // -- Reduced Motion Fallback --
      if (reduceMotion) {
        gsap.set('#loader', { display: 'none' });
        gsap.set('#nav', { opacity: 1 });
        document.body.classList.remove('is-loading');
        document.querySelectorAll('.ach-num[data-target]').forEach((el) => {
          const target = parseInt(el.dataset.target, 10);
          const suffix = el.dataset.suffix || '';
          el.innerHTML = `${target.toLocaleString('en-US')}${suffix ? `<span class="suffix">${suffix}</span>` : ''}`;
        });
        return;
      }

      // -------------------------------------------------------------
      // A. Page Loader -> Hero Entrance Timeline (gsap.timeline)
      // -------------------------------------------------------------
      const masterTl = gsap.timeline({
        onComplete: () => {
          document.body.classList.remove('is-loading');
          ScrollTrigger.refresh();
        }
      });

      // Set initial hidden states (GPU properties only)
      gsap.set('[data-hero-badge], [data-hero-line]', { yPercent: 110 });
      gsap.set('[data-hero-sub], [data-hero-ctas], [data-hero-socials], [data-hero-scroll]', {
        y: 28,
        opacity: 0
      });
      gsap.set('.portrait-img', { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 });
      gsap.set('[data-hero-pill]', { y: 20, opacity: 0, scale: 0.92 });
      gsap.set('#nav', { y: -16, opacity: 0 });

      masterTl
        // Loader bar fills and loader fades out
        .to('.loader-bar', { scaleX: 1, duration: 0.75, ease: 'power3.inOut' })
        .to('#loader', {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => {
            const loader = document.getElementById('loader');
            if (loader) loader.style.display = 'none';
            document.body.classList.remove('is-loading');
          }
        })
        // Staggered masked headline & badge reveal (power4.out)
        .to('[data-hero-badge]', {
          yPercent: 0,
          duration: 0.85,
          ease: 'power4.out'
        }, '-=0.15')
        .to('[data-hero-line]', {
          yPercent: 0,
          duration: 1.05,
          stagger: 0.08,
          ease: 'power4.out'
        }, '-=0.65')
        // Subtitle, CTAs, and Socials
        .to('[data-hero-sub]', {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.65')
        .to('[data-hero-ctas], [data-hero-socials]', {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out'
        }, '-=0.55')
        // Portrait clip-path reveal
        .to('.portrait-img', {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.1,
          ease: 'power4.out'
        }, '-=0.85')
        .to('[data-hero-pill]', {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out'
        }, '-=0.65')
        // Subtle fade-in for the navigation bar after hero headline
        .to('#nav', {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out'
        }, '-=0.35')
        .to('[data-hero-scroll]', {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out'
        }, '-=0.3');

      // Subtle continuous scroll-dot & floating orb motion
      gsap.to('.sc-dot', { y: 12, opacity: 0.2, duration: 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });

      if (isDesktop) {
        gsap.to('.o1', { x: 26, y: -22, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('.o2', { x: -24, y: 20, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }

      // -------------------------------------------------------------
      // B. Scroll-Triggered Reveals (ScrollTrigger)
      // -------------------------------------------------------------
      // Work cards: y: 60 -> 0 and opacity 0 -> 1 at top 80%
      gsap.utils.toArray('[data-work-card]').forEach((card, i) => {
        gsap.from(card, {
          y: 60,
          opacity: 0,
          duration: 0.85,
          delay: isDesktop ? (i % 3) * 0.08 : 0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            once: true
          }
        });
      });

      // Generic reveal elements
      gsap.utils.toArray('[data-reveal], [data-split-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true
          }
        });
      });

      gsap.utils.toArray('[data-reveal-left]').forEach((el) => {
        gsap.from(el, {
          x: isDesktop ? -48 : 0,
          y: isDesktop ? 0 : 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            once: true
          }
        });
      });

      gsap.utils.toArray('[data-reveal-right]').forEach((el) => {
        gsap.from(el, {
          x: isDesktop ? 48 : 0,
          y: isDesktop ? 0 : 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            once: true
          }
        });
      });

      // Timeline items
      gsap.utils.toArray('[data-tl-item]').forEach((item) => {
        gsap.from(item, {
          y: 44,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 82%',
            once: true
          }
        });
      });

      // -------------------------------------------------------------
      // C. Animated Achievement Counters (ScrollTrigger)
      // -------------------------------------------------------------
      gsap.utils.toArray('[data-ach]').forEach((item, idx) => {
        gsap.from(item, {
          y: 36,
          opacity: 0,
          duration: 0.7,
          delay: isDesktop ? (idx % 4) * 0.06 : 0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 85%',
            once: true
          }
        });

        const numEl = item.querySelector('.ach-num[data-target]');
        if (numEl) {
          const target = parseInt(numEl.dataset.target, 10);
          const suffix = numEl.dataset.suffix || '';
          const counter = { val: 0 };

          gsap.to(counter, {
            val: target,
            duration: 1.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 85%',
              once: true
            },
            onUpdate: () => {
              const current = Math.round(counter.val).toLocaleString('en-US');
              numEl.innerHTML = `${current}${suffix ? `<span class="suffix">${suffix}</span>` : ''}`;
            }
          });
        }
      });

      // -------------------------------------------------------------
      // D. 60fps Cursor Tracking & Magnetic Pull (gsap.quickTo)
      //    Desktop Only — cleanly skipped on mobile via matchMedia
      // -------------------------------------------------------------
      if (isDesktop) {
        const cursor = document.getElementById('cursor');
        const cursorDot = document.getElementById('cursor-dot');
        const cursorLabel = document.getElementById('cursor-label');

        if (cursor && cursorDot) {
          const cX = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3.out' });
          const cY = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3.out' });
          const dX = gsap.quickTo(cursorDot, 'x', { duration: 0.08, ease: 'power2.out' });
          const dY = gsap.quickTo(cursorDot, 'y', { duration: 0.08, ease: 'power2.out' });
          const lX = cursorLabel ? gsap.quickTo(cursorLabel, 'x', { duration: 0.22, ease: 'power3.out' }) : null;
          const lY = cursorLabel ? gsap.quickTo(cursorLabel, 'y', { duration: 0.22, ease: 'power3.out' }) : null;

          let cursorVisible = false;
          window.addEventListener('mousemove', (e) => {
            if (!cursorVisible) {
              cursorVisible = true;
              gsap.to([cursor, cursorDot], { opacity: 1, duration: 0.25 });
            }
            cX(e.clientX);
            cY(e.clientY);
            dX(e.clientX);
            dY(e.clientY);
            if (lX && lY) {
              lX(e.clientX);
              lY(e.clientY);
            }
          }, { passive: true });

          document.addEventListener('mouseleave', () => {
            cursorVisible = false;
            gsap.to([cursor, cursorDot, cursorLabel], { opacity: 0, duration: 0.2 });
          });

          // Hover state on project visuals
          document.querySelectorAll('[data-cursor-hover]').forEach((el) => {
            el.addEventListener('mouseenter', () => {
              cursor.classList.add('is-active');
              if (cursorLabel) gsap.to(cursorLabel, { opacity: 1, scale: 1, duration: 0.2 });
            });
            el.addEventListener('mouseleave', () => {
              cursor.classList.remove('is-active');
              if (cursorLabel) gsap.to(cursorLabel, { opacity: 0, scale: 0.85, duration: 0.2 });
            });
          });
        }

        // Magnetic button pull using gsap.quickTo()
        document.querySelectorAll('[data-magnetic]').forEach((btn) => {
          const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
          const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });

          btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const relX = e.clientX - (rect.left + rect.width / 2);
            const relY = e.clientY - (rect.top + rect.height / 2);
            xTo(relX * 0.28);
            yTo(relY * 0.28);
          });

          btn.addEventListener('mouseleave', () => {
            xTo(0);
            yTo(0);
          });
        });
      }
    }
  );
})();
