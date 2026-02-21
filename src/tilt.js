import VanillaTilt from 'vanilla-tilt';

export function initTilt() {
  // Skip on touch devices — tilt doesn't make sense without a mouse
  if (window.matchMedia('(hover: none)').matches) return;
  // Skip if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selectors = [
    { query: '.skill-category[data-tilt]', max: 8,  glare: true,  maxGlare: 0.10 },
    { query: '.project-card[data-tilt]',   max: 6,  glare: true,  maxGlare: 0.12 },
    { query: '.stat-box[data-tilt]',        max: 8,  glare: true,  maxGlare: 0.08 },
    { query: '.hero-stat-card[data-tilt]',  max: 12, glare: true,  maxGlare: 0.10 },
  ];

  selectors.forEach(({ query, max, glare, maxGlare }) => {
    const elements = document.querySelectorAll(query);
    if (!elements.length) return;

    VanillaTilt.init(elements, {
      max,
      speed: 400,
      glare,
      'max-glare': maxGlare,
      scale: 1.02,
      perspective: 800,
      easing: 'cubic-bezier(.03,.98,.52,.99)',
      reset: true,
      'full-page-listening': false,
    });
  });
}
