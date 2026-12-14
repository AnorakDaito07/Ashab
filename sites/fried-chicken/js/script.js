// Mobile nav toggle
const burger = document.querySelector('.nav-burger');
const navLinks = document.querySelector('.nav-links');
const navCta = document.querySelector('.nav-cta');

if (burger) {
  burger.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex';
    navLinks.style.display = open ? 'none' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'absolute';
    navLinks.style.top = '100%';
    navLinks.style.left = '0';
    navLinks.style.right = '0';
    navLinks.style.background = 'rgba(8,18,38,.98)';
    navLinks.style.padding = '20px 28px';
    navLinks.style.gap = '18px';

    if (navCta) {
      navCta.style.display = open ? 'none' : 'flex';
    }
  });
}

// Menu page scroll-spy
const menuNavLinks = document.querySelectorAll('.menu-nav a');
const menuSections = document.querySelectorAll('.menu-section[id]');

if (menuNavLinks.length && menuSections.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        menuNavLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

  menuSections.forEach(section => observer.observe(section));
}
