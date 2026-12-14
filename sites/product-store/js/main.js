// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const closeBtn = document.querySelector('.mobile-nav .close-btn');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => mobileNav.classList.add('open'));
  }
  if (closeBtn && mobileNav) {
    closeBtn.addEventListener('click', () => mobileNav.classList.remove('open'));
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = 1;
          entry.target.style.transform = 'translateY(0)';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .7s ease, transform .7s ease';
      io.observe(el);
    });
  }

  // Product gallery
  const thumbs = document.querySelectorAll('.gallery-thumbs button');
  const mainImg = document.querySelector('.gallery-main img');
  thumbs.forEach(btn => {
    btn.addEventListener('click', () => {
      thumbs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const src = btn.getAttribute('data-full');
      if (mainImg && src) {
        mainImg.style.opacity = 0;
        setTimeout(() => {
          mainImg.setAttribute('src', src);
          mainImg.style.opacity = 1;
        }, 150);
      }
    });
  });

  // Color swatches (visual only, ties to gallery colorway)
  const swatches = document.querySelectorAll('.swatch');
  swatches.forEach(sw => {
    sw.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      const colorName = document.getElementById('selected-color');
      if (colorName) colorName.textContent = sw.getAttribute('data-name');
    });
  });

  // Quantity selector
  const qtyMinus = document.querySelector('.qty-box .minus');
  const qtyPlus = document.querySelector('.qty-box .plus');
  const qtyVal = document.querySelector('.qty-box span');
  if (qtyMinus && qtyPlus && qtyVal) {
    let qty = 1;
    qtyMinus.addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      qtyVal.textContent = qty;
    });
    qtyPlus.addEventListener('click', () => {
      qty = Math.min(10, qty + 1);
      qtyVal.textContent = qty;
    });
  }

  // Add to cart -> simple confirmation (static site, no real cart backend)
  const cartBtns = document.querySelectorAll('[data-add-to-cart]');
  cartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const original = btn.textContent;
      btn.textContent = 'Added ✓';
      setTimeout(() => { btn.textContent = original; }, 1600);
    });
  });
});
