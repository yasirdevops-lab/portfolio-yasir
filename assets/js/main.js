/* ============================================================
   GHULAM YASIR — PORTFOLIO JAVASCRIPT
   Scroll animations, nav, contact form, interactions
   ============================================================ */

'use strict';

/* ── Navbar: scroll effect & active link ──────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (!navbar) return;

  // Scroll effect
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // Highlight active section in nav (index page only)
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    let currentId = '';
    sections.forEach(function (section) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 100 && rect.bottom >= 100) {
        currentId = section.id;
      }
    });

    document.querySelectorAll('.nav-link[href^="#"]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }
})();


/* ── Scroll Reveal Animation ──────────────────────────────── */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach(function (el) {
    observer.observe(el);
  });
})();


/* ── Smooth Scroll for anchor links ───────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar')?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();


/* ── Contact Form: validation + mailto ───────────────────── */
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

    if (!fields.name.el.value.trim()) {
      setFieldState(fields.name, false);
      valid = false;
    } else {
      setFieldState(fields.name, true);
    }

    if (!validateEmail(fields.email.el.value.trim())) {
      setFieldState(fields.email, false);
      valid = false;
    } else {
      setFieldState(fields.email, true);
    }

    if (!fields.subject.el.value.trim()) {
      setFieldState(fields.subject, false);
      valid = false;
    } else {
      setFieldState(fields.subject, true);
    }

    if (!fields.message.el.value.trim()) {
      setFieldState(fields.message, false);
      valid = false;
    } else {
      setFieldState(fields.message, true);
    }

    return valid;
  }

  // Live validation on blur
  Object.values(fields).forEach(function (field) {
    if (!field.el) return;
    field.el.addEventListener('blur', function () {
      if (field === fields.email) {
        setFieldState(field, validateEmail(field.el.value.trim()));
      } else {
        setFieldState(field, !!field.el.value.trim());
      }
    });

    field.el.addEventListener('input', function () {
      if (field.el.classList.contains('error')) {
        if (field === fields.email) {
          setFieldState(field, validateEmail(field.el.value.trim()));
        } else {
          setFieldState(field, !!field.el.value.trim());
        }
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateAll()) return;

    const name    = fields.name.el.value.trim();
    const email   = fields.email.el.value.trim();
    const subject = fields.subject.el.value.trim();
    const message = fields.message.el.value.trim();

    const body = encodeURIComponent(
      'Name: ' + name + '\n' +
      'Email: ' + email + '\n\n' +
      message
    );

    const mailtoLink =
      'mailto:ghulamyasirdevops@gmail.com' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + body;

    // Button loading state
    if (submitBtn) {
      submitBtn.classList.add('loading');
      submitBtn.querySelector('.btn-text').textContent = 'Opening email client...';
    }

    window.location.href = mailtoLink;

    // Reset after short delay
    setTimeout(function () {
      if (submitBtn) {
        submitBtn.classList.remove('loading');
        submitBtn.querySelector('.btn-text').textContent = 'Send Message';
      }
      form.reset();
    }, 2500);
  });
})();


/* ── Typing effect for hero subtitle (optional, subtle) ──── */
(function initTypingEffect() {
  const subtitle = document.querySelector('.hero-subtitle');
  if (!subtitle) return;

  const text = subtitle.textContent;
  subtitle.textContent = '';
  subtitle.style.opacity = '1';

  let i = 0;
  const speed = 40;
  const startDelay = 800;

  setTimeout(function type() {
    if (i < text.length) {
      subtitle.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }, startDelay);
})();


/* ── Skill tags: stagger on section enter ─────────────────── */
(function initSkillStagger() {
  const categories = document.querySelectorAll('.skill-category');
  if (!categories.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const tags = entry.target.querySelectorAll('.skill-tag');
          tags.forEach(function (tag, i) {
            tag.style.transitionDelay = (i * 40) + 'ms';
            tag.style.opacity = '0';
            tag.style.transform = 'translateY(8px)';
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                tag.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
                tag.style.opacity = '1';
                tag.style.transform = 'translateY(0)';
              });
            });
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  categories.forEach(function (cat) {
    observer.observe(cat);
  });
})();


/* ── Project cards: subtle entrance ──────────────────────── */
(function initProjectCards() {
  const cards = document.querySelectorAll('.project-card');
  if (!cards.length) return;

  cards.forEach(function (card) {
    card.addEventListener('mouseenter', function () {
      this.style.borderColor = 'rgba(59, 130, 246, 0.3)';
    });
    card.addEventListener('mouseleave', function () {
      this.style.borderColor = '';
    });
  });
})();


/* ── Back to top on logo click ────────────────────────────── */
(function initLogoClick() {
  const logo = document.querySelector('.nav-logo');
  if (!logo) return;

  logo.addEventListener('click', function (e) {
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
})();


/* ── Prefers-reduced-motion: disable animations ──────────── */
(function respectReducedMotion() {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.matches) {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
    });
    document.querySelectorAll('.fade-in').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
})();
