import './style.css';
import { initThreeBg } from './three-bg.js';
import { initTilt } from './tilt.js';

// ── Three.js background (hero only) ───────────────────────────
initThreeBg();

// ── 3D tilt on cards ──────────────────────────────────────────
// Run after DOM is ready; tilt needs elements to be painted
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTilt);
} else {
  initTilt();
}

// ── Navbar: scroll effect & active link ───────────────────────
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (!navbar) return;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;
    let currentId = '';
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 100 && rect.bottom >= 100) currentId = section.id;
    });
    document.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }
})();

// ── Scroll Reveal ──────────────────────────────────────────────
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

// ── Smooth Scroll ──────────────────────────────────────────────
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar')?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

// ── Contact Form ───────────────────────────────────────────────
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('name'),    err: document.getElementById('nameError') },
    email:   { el: document.getElementById('email'),   err: document.getElementById('emailError') },
    subject: { el: document.getElementById('subject'), err: document.getElementById('subjectError') },
    message: { el: document.getElementById('message'), err: document.getElementById('messageError') },
  };

  const submitBtn = document.getElementById('submitBtn');

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setFieldState(field, isValid) {
    field.el.classList.toggle('error', !isValid);
    field.err.classList.toggle('visible', !isValid);
  }

  function validateAll() {
    let valid = true;

    if (!fields.name.el.value.trim()) { setFieldState(fields.name, false); valid = false; }
    else setFieldState(fields.name, true);

    if (!validateEmail(fields.email.el.value.trim())) { setFieldState(fields.email, false); valid = false; }
    else setFieldState(fields.email, true);

    if (!fields.subject.el.value.trim()) { setFieldState(fields.subject, false); valid = false; }
    else setFieldState(fields.subject, true);

    if (!fields.message.el.value.trim()) { setFieldState(fields.message, false); valid = false; }
    else setFieldState(fields.message, true);

    return valid;
  }

  Object.values(fields).forEach(field => {
    if (!field.el) return;
    field.el.addEventListener('blur', () => {
      if (field === fields.email) setFieldState(field, validateEmail(field.el.value.trim()));
      else setFieldState(field, !!field.el.value.trim());
    });
    field.el.addEventListener('input', () => {
      if (!field.el.classList.contains('error')) return;
      if (field === fields.email) setFieldState(field, validateEmail(field.el.value.trim()));
      else setFieldState(field, !!field.el.value.trim());
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    const name    = fields.name.el.value.trim();
    const email   = fields.email.el.value.trim();
    const subject = fields.subject.el.value.trim();
    const message = fields.message.el.value.trim();

    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    const mailtoLink = `mailto:ghulamyasirdevops@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;

    if (submitBtn) {
      submitBtn.classList.add('loading');
      submitBtn.querySelector('.btn-text').textContent = 'Opening email client...';
    }

    window.location.href = mailtoLink;

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.classList.remove('loading');
        submitBtn.querySelector('.btn-text').textContent = 'Send Message';
      }
      form.reset();
    }, 2500);
  });
})();

// ── Typing effect on hero subtitle ────────────────────────────
(function initTypingEffect() {
  const subtitle = document.querySelector('.hero-subtitle');
  if (!subtitle) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const text = subtitle.textContent;
  subtitle.textContent = '';
  subtitle.style.opacity = '1';

  let i = 0;
  setTimeout(function type() {
    if (i < text.length) {
      subtitle.textContent += text.charAt(i++);
      setTimeout(type, 38);
    }
  }, 900);
})();

// ── Skill tag stagger ──────────────────────────────────────────
(function initSkillStagger() {
  const categories = document.querySelectorAll('.skill-category');
  if (!categories.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.skill-tag').forEach((tag, i) => {
          tag.style.opacity = '0';
          tag.style.transform = 'translateY(8px)';
          tag.style.transitionDelay = `${i * 40}ms`;
          requestAnimationFrame(() => requestAnimationFrame(() => {
            tag.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
            tag.style.opacity = '1';
            tag.style.transform = 'translateY(0)';
          }));
        });
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  categories.forEach(cat => observer.observe(cat));
})();

// ── Reduced motion: skip animations ───────────────────────────
(function respectReducedMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  document.querySelectorAll('.fade-in').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
})();
