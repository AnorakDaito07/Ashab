/* AVANO — main.js
   GSAP ScrollTrigger snap-scroll + shared interactions */

document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  /* ---------- NAV: shrink on scroll + mobile toggle ---------- */
  const nav = document.querySelector('.site-nav');
  if (nav){
    ScrollTrigger.create({
      start: 80,
      end: 99999,
      onUpdate: (self) => {
        nav.classList.toggle('is-scrolled', self.scroll() > 40);
      }
    });
  }
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links){
    toggle.addEventListener('click', () => {
      const open = links.style.display === 'flex';
      links.style.display = open ? 'none' : 'flex';
      links.style.flexDirection = 'column';
      links.style.position = 'fixed';
      links.style.top = '0'; links.style.right = '0';
      links.style.height = '100vh'; links.style.width = '72vw';
      links.style.background = 'rgba(10,8,7,.98)';
      links.style.padding = '110px 40px';
      links.style.zIndex = '600';
      links.style.gap = '30px';
    });
  }

  /* ---------- generic reveal-on-scroll for non-snap pages ---------- */
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  /* ---------- SNAP SCROLL builder ---------- */
  window.AVANO_initSnap = function (containerSelector, dotNavSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const panels = gsap.utils.toArray(container.querySelectorAll('.panel'));
    const dotNav = dotNavSelector ? document.querySelector(dotNavSelector) : null;

    // build dots
    if (dotNav){
      dotNav.innerHTML = '';
      panels.forEach((p, i) => {
        const b = document.createElement('button');
        if (i === 0) b.classList.add('active');
        b.setAttribute('aria-label', 'Section ' + (i + 1));
        b.addEventListener('click', () => {
          gsap.to(window, {
            duration: 1,
            ease: 'power2.inOut',
            scrollTo: { y: panels[i], autoKill: true }
          });
        });
        dotNav.appendChild(b);
      });
    }

    // snap across whole page based on panel count
    ScrollTrigger.create({
      snap: {
        snapTo: 1 / (panels.length - 1),
        duration: { min: 0.35, max: 0.9 },
        ease: 'power2.inOut'
      }
    });

    // per-panel active dot + content reveal
    panels.forEach((panel, i) => {
      ScrollTrigger.create({
        trigger: panel,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setActive(i),
        onEnterBack: () => setActive(i)
      });

      const revealEls = panel.querySelectorAll('.reveal');
      if (revealEls.length){
        gsap.set(revealEls, { opacity: 0, y: 30 });
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 60%',
          onEnter: () => gsap.to(revealEls, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: 'power3.out' }),
          onEnterBack: () => gsap.to(revealEls, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: 'power3.out' })
        });
      }
    });

    function setActive(i){
      if (!dotNav) return;
      [...dotNav.children].forEach((d, idx) => d.classList.toggle('active', idx === i));
    }
  };

  /* ---------- SNAP SCROLL with pre-existing labeled nav (menu page) ---------- */
  window.AVANO_initLabeledSnap = function (containerSelector, navSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const panels = gsap.utils.toArray(container.querySelectorAll('.panel'));
    const nav = navSelector ? document.querySelector(navSelector) : null;
    const buttons = nav ? [...nav.querySelectorAll('button')] : [];

    buttons.forEach((b, i) => {
      b.addEventListener('click', () => {
        gsap.to(window, {
          duration: 1,
          ease: 'power2.inOut',
          scrollTo: { y: panels[i], autoKill: true }
        });
      });
    });

    ScrollTrigger.create({
      snap: {
        snapTo: 1 / (panels.length - 1),
        duration: { min: 0.35, max: 0.9 },
        ease: 'power2.inOut'
      }
    });

    panels.forEach((panel, i) => {
      ScrollTrigger.create({
        trigger: panel,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setActive(i),
        onEnterBack: () => setActive(i)
      });

      const revealEls = panel.querySelectorAll('.reveal');
      if (revealEls.length){
        gsap.set(revealEls, { opacity: 0, y: 26 });
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 70%',
          onEnter: () => gsap.to(revealEls, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' }),
          onEnterBack: () => gsap.to(revealEls, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'power3.out' })
        });
      }
    });

    function setActive(i){
      buttons.forEach((b, idx) => b.classList.toggle('active', idx === i));
    }
  };

  /* ---------- slow rotating seal (hero signature element) ---------- */
  gsap.utils.toArray('.hero-seal, .spin-seal').forEach((seal) => {
    gsap.to(seal, { rotate: 360, duration: 40, repeat: -1, ease: 'none' });
  });

  /* ---------- hero image slow zoom ---------- */
  gsap.utils.toArray('.hero-media img, .page-hero img').forEach((img) => {
    gsap.to(img, { scale: 1, duration: 6, ease: 'power2.out' });
  });

});
