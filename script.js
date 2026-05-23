/* ================================================================
   KARANLIK ANADOLU — Script
   Navigation, scroll reveals, parallax, mobile menu
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initNavigation();
  initScrollReveal();
  initHeroParallax();
  initMobileMenu();
  setCurrentYear();
});

/* ----------------------------------------------------------------
   SCROLL PROGRESS INDICATOR
   ---------------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
        bar.style.transform = `scaleX(${Math.min(progress, 1)})`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ----------------------------------------------------------------
   NAVIGATION
   ---------------------------------------------------------------- */
function initNavigation() {
  const nav = document.querySelector('.nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if (!nav) return;

  let lastScroll = 0;
  let navTicking = false;

  // --- Scroll behavior: background + hide/show ---
  window.addEventListener('scroll', () => {
    if (!navTicking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;

        // Background
        nav.classList.toggle('scrolled', y > 60);

        // Hide on scroll down, show on scroll up
        if (y > lastScroll && y > 300) {
          nav.classList.add('nav-hidden');
        } else {
          nav.classList.remove('nav-hidden');
        }

        lastScroll = y;
        navTicking = false;
      });
      navTicking = true;
    }
  }, { passive: true });

  // --- Smooth scroll on click ---
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.getAttribute('href');
      const target = document.querySelector(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // --- Active section tracking ---
  const observerOpts = {
    threshold: 0,
    rootMargin: '-35% 0px -35% 0px'
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, observerOpts);

  sections.forEach(s => sectionObserver.observe(s));
}

/* ----------------------------------------------------------------
   SCROLL REVEAL (Intersection Observer)
   ---------------------------------------------------------------- */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  // Check for reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger delay for elements inside a .reveal-stagger container
        const parent = entry.target.closest('.reveal-stagger');
        if (parent) {
          const siblings = Array.from(parent.querySelectorAll(':scope > .reveal, .reveal'));
          const idx = siblings.indexOf(entry.target);
          if (idx >= 0) {
            entry.target.style.transitionDelay = `${idx * 80}ms`;
          }
        }

        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -8% 0px'
  });

  reveals.forEach(el => observer.observe(el));

  // Reveal lines
  const lines = document.querySelectorAll('.reveal-line');
  const lineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        lineObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });

  lines.forEach(el => lineObserver.observe(el));
}

/* ----------------------------------------------------------------
   HERO PARALLAX
   ---------------------------------------------------------------- */
function initHeroParallax() {
  const hero = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');

  if (!hero || !heroContent) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const h = hero.offsetHeight;

        if (y < h) {
          const progress = y / h;
          heroContent.style.transform = `translateY(${y * 0.22}px)`;
          heroContent.style.opacity = 1 - progress * 0.65;
        }

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ----------------------------------------------------------------
   MOBILE MENU
   ---------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  const links = document.querySelectorAll('.mobile-menu-link');

  if (!toggle || !menu) return;

  function open() {
    menu.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    menu.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    menu.classList.contains('open') ? close() : open();
  });

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.getAttribute('href');
      close();
      setTimeout(() => {
        const target = document.querySelector(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 350);
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      close();
    }
  });
}

/* ----------------------------------------------------------------
   UTILITIES
   ---------------------------------------------------------------- */
function setCurrentYear() {
  const el = document.querySelector('.current-year');
  if (el) el.textContent = new Date().getFullYear();
}
