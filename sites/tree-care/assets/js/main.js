/* ==========================================================================
   Tito's Tree Trimming Services LLC — site behaviour
   --------------------------------------------------------------------------
   Plain ES2015+ JavaScript. No framework, no bundler, no dependencies, no
   source maps. Everything here is progressive enhancement: with JavaScript
   disabled the site still reads, navigates and submits (the form falls back to
   a normal POST, and the map section shows a link instead of an embed).

   Contents
     1.  Utilities
     2.  Header, scroll progress and mobile navigation
     3.  Scroll reveal
     4.  Animated counters
     5.  Click-to-load Google map (no requests until the visitor asks)
     6.  Quote and contact form
     7.  Smooth in-page anchors with focus management
     8.  Footer year
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------- 1. Utilities */

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  /* Small rAF throttle: one callback per frame, never a queue of them. */
  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) { return; }
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  var supportsObserver = typeof window.IntersectionObserver === 'function';

  /* ---------------------------------- 2. Header, progress and navigation */

  function initHeader() {
    var header = $('.site-header');
    var bar = $('.scroll-progress');
    var doc = document.documentElement;

    var update = rafThrottle(function () {
      var y = window.pageYOffset || doc.scrollTop;

      if (header) {
        if (y > 8) { header.classList.add('is-stuck'); }
        else { header.classList.remove('is-stuck'); }
      }

      if (bar) {
        var max = doc.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
    });

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initNav() {
    var toggle = $('.nav-toggle');
    var nav = $('#site-nav');
    if (!toggle || !nav) { return; }

    var label = toggle.querySelector('.nav-toggle__label');
    var wideEnough = window.matchMedia('(min-width: 62.0625rem)');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      if (label) { label.textContent = open ? 'Close' : 'Menu'; }
    }

    function close() { setOpen(false); }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    /* Escape closes the menu and returns focus to the control that opened it. */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });

    /* Clicking outside the open menu closes it. */
    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') { return; }
      if (nav.contains(event.target) || toggle.contains(event.target)) { return; }
      close();
    });

    /* Only one link can be the current page; mark it for assistive tech. */
    $$('.nav__link', nav).forEach(function (link) {
      if (link.getAttribute('aria-current') === 'page') {
        link.setAttribute('aria-current', 'page');
      }
    });

    /* Reset the menu when the viewport becomes wide enough to show it inline. */
    var onWide = function (event) { if (event.matches) { close(); } };
    if (wideEnough.addEventListener) { wideEnough.addEventListener('change', onWide); }
    else if (wideEnough.addListener) { wideEnough.addListener(onWide); }
  }

  /* ---------------------------------------------------- 3. Scroll reveal */

  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) { return; }

    /* Motion is decoration: show everything immediately when it is unwelcome
       or unsupported, so no content can ever be stranded invisible. */
    if (!supportsObserver || prefersReducedMotion.matches) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });

    /* If the visitor switches on reduced motion mid-session, stop animating. */
    var onChange = function (event) {
      if (!event.matches) { return; }
      items.forEach(function (el) { el.classList.add('is-visible'); });
      observer.disconnect();
    };
    if (prefersReducedMotion.addEventListener) { prefersReducedMotion.addEventListener('change', onChange); }
    else if (prefersReducedMotion.addListener) { prefersReducedMotion.addListener(onChange); }
  }

  /* ------------------------------------------------- 4. Animated counters */

  function initCounters() {
    var counters = $$('[data-count-to]');
    if (!counters.length) { return; }

    function settle(el) {
      el.textContent = el.getAttribute('data-count-to') + (el.getAttribute('data-count-suffix') || '');
    }

    if (!supportsObserver || prefersReducedMotion.matches) {
      counters.forEach(settle);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        observer.unobserve(el);

        var target = parseInt(el.getAttribute('data-count-to'), 10);
        var suffix = el.getAttribute('data-count-suffix') || '';
        if (isNaN(target)) { settle(el); return; }

        var duration = 1100;
        var start = null;

        function tick(now) {
          if (start === null) { start = now; }
          var p = Math.min(1, (now - start) / duration);
          /* easeOutCubic */
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) { window.requestAnimationFrame(tick); }
          else { settle(el); }
        }
        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------- 5. Click-to-load map embed */

  function initMapEmbed() {
    var slot = $('[data-map-slot]');
    if (!slot) { return; }

    var button = $('[data-map-load]', slot);
    if (!button) { return; }

    button.addEventListener('click', function () {
      var src = slot.getAttribute('data-map-src');
      if (!src) { return; }

      var frame = document.createElement('div');
      frame.className = 'map-frame';

      var iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = slot.getAttribute('data-map-title') || 'Map';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      /* Fullscreen permission is granted through the allow attribute. Setting
         the legacy allowfullscreen attribute as well makes Chrome warn that
         "allow" will take precedence, so only one of the two is used. */
      iframe.setAttribute('allow', 'fullscreen');

      frame.appendChild(iframe);

      var fallback = $('[data-map-fallback]', slot);

      /* Replace the whole prompt, then move focus to the loaded map so a
         keyboard user is not dumped back at the top of the document. */
      slot.innerHTML = '';
      slot.appendChild(frame);
      if (fallback) { slot.appendChild(fallback); }

      iframe.tabIndex = 0;
      iframe.addEventListener('load', function () { iframe.focus(); });
    });
  }

  /* ------------------------------------------------- 6. Form submission */

  /* Inline validation messages, exposed through aria-describedby so a screen
     reader announces the error with the field it belongs to. */
  var MESSAGES = {
    valueMissing: 'Please fill in this field.',
    typeMismatch: 'Please check the format of this entry.',
    tooShort: 'That looks too short. Please add a little more detail.',
    patternMismatch: 'Please match the requested format.',
    badInput: 'Please check what you typed.',
    default: 'Please check this field.'
  };

  function errorText(field) {
    var validity = field.validity;
    if (validity.valueMissing) { return MESSAGES.valueMissing; }
    if (validity.typeMismatch) { return MESSAGES.typeMismatch; }
    if (validity.tooShort) { return MESSAGES.tooShort; }
    if (validity.patternMismatch) { return MESSAGES.patternMismatch; }
    if (validity.badInput) { return MESSAGES.badInput; }
    return MESSAGES.default;
  }

  function clearError(field) {
    var wrap = field.closest('.field') || field.closest('.check');
    if (!wrap) { return; }
    wrap.removeAttribute('data-invalid');
    field.removeAttribute('aria-invalid');
    var describedBy = (field.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter(function (id) { return id && id.indexOf('-error') === -1; })
      .join(' ');
    if (describedBy) { field.setAttribute('aria-describedby', describedBy); }
    else { field.removeAttribute('aria-describedby'); }
    var msg = $('#' + field.id + '-error');
    if (msg) { msg.remove(); }
  }

  function showError(field) {
    var wrap = field.closest('.field') || field.closest('.check');
    if (!wrap || !field.id) { return; }

    wrap.setAttribute('data-invalid', 'true');
    field.setAttribute('aria-invalid', 'true');

    var id = field.id + '-error';
    var msg = $('#' + id);
    if (!msg) {
      msg = document.createElement('p');
      msg.className = 'error-msg';
      msg.id = id;
      wrap.appendChild(msg);
    }
    msg.textContent = errorText(field);

    var describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (describedBy.indexOf(id) === -1) { describedBy.push(id); }
    field.setAttribute('aria-describedby', describedBy.join(' '));
  }

  function initForms() {
    $$('form[data-ajax-form]').forEach(function (form) {
      var status = $('[data-form-status]', form);
      var submit = form.querySelector('[type="submit"]');

      function setStatus(state, message) {
        if (!status) { return; }
        status.hidden = false;
        status.setAttribute('data-state', state);
        status.textContent = message;
        status.setAttribute('role', state === 'error' ? 'alert' : 'status');
      }

      /* Validate as the visitor corrects a field, but never before they have
         had a chance to fill it in. */
      $$('input, select, textarea', form).forEach(function (field) {
        if (field.type === 'hidden' || field.classList.contains('hp')) { return; }

        field.addEventListener('blur', function () {
          if (field.value === '' && !field.required) { return; }
          if (field.checkValidity()) { clearError(field); } else { showError(field); }
        });

        field.addEventListener('input', function () {
          if ((field.closest('.field') || {}).getAttribute &&
              field.closest('.field').getAttribute('data-invalid') === 'true' &&
              field.checkValidity()) {
            clearError(field);
          }
        });
      });

      /* Spam trap: a field a human never sees and never fills in. Bots that
         parse the markup and fill every input trip it. Treated as success so
         the bot learns nothing. There is deliberately no timing threshold:
         a gate on "too fast" rejects real people who paste their details or
         use browser autofill. */
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (form.getAttribute('data-busy') === 'true') { return; }

        var honey = $('[name="_gotcha"]', form);
        if (honey && honey.value !== '') {
          form.reset();
          setStatus('success', 'Thanks — your request has been sent.');
          return;
        }

        var invalid = null;
        $$('input, select, textarea', form).forEach(function (field) {
          if (field.type === 'hidden') { return; }
          if (!field.checkValidity()) {
            showError(field);
            if (!invalid) { invalid = field; }
          } else {
            clearError(field);
          }
        });

        if (invalid) {
          setStatus('error', 'Please correct the highlighted fields and try again.');
          invalid.focus();
          if (typeof invalid.scrollIntoView === 'function') {
            invalid.scrollIntoView({ block: 'center', behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
          }
          return;
        }

        var endpoint = form.getAttribute('action');
        var configured = endpoint && endpoint.indexOf('http') === 0;

        /* No endpoint is configured yet: do not pretend the message was sent.
           Hand the visitor a route that actually works instead. */
        if (!configured) {
          var fallback = $('[data-form-fallback]', form);
          setStatus('pending', 'This form is not connected to a mailbox yet, so nothing has been sent.');
          if (fallback) { fallback.hidden = false; }
          return;
        }

        form.setAttribute('data-busy', 'true');
        if (submit) { submit.disabled = true; submit.setAttribute('aria-busy', 'true'); }
        setStatus('pending', 'Sending your request…');

        var data = new FormData(form);
        data.append('page', window.location.href);
        data.append('submitted_at', new Date().toISOString());

        fetch(endpoint, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' }
        }).then(function (response) {
          if (!response.ok) { throw new Error('Request failed with status ' + response.status); }
          form.reset();
          setStatus('success', 'Thank you — your request has been sent. We will get back to you as soon as we can. For anything urgent, please call.');
        }).catch(function () {
          setStatus('error', 'Sorry, something went wrong sending that. Please try again, or call us instead.');
          var fallback = $('[data-form-fallback]', form);
          if (fallback) { fallback.hidden = false; }
        }).then(function () {
          form.removeAttribute('data-busy');
          if (submit) { submit.disabled = false; submit.removeAttribute('aria-busy'); }
          if (status) { status.focus({ preventScroll: true }); }
        });
      });
    });
  }

  /* ------------------------------------------- 7. In-page anchor handling */

  function initAnchors() {
    $$('a[href^="#"]').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) { return; }
      if (link.hasAttribute('data-map-load')) { return; }

      link.addEventListener('click', function (event) {
        var target = document.getElementById(href.slice(1));
        if (!target) { return; }
        event.preventDefault();

        target.scrollIntoView({
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });

        /* Move the keyboard position too, otherwise the next Tab press jumps
           back to the top of the page. */
        if (!target.hasAttribute('tabindex')) { target.setAttribute('tabindex', '-1'); }
        target.focus({ preventScroll: true });

        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', href);
        }
      });
    });
  }

  /* ------------------------------------------------------ 8. Footer year */

  function initYear() {
    var el = $('[data-current-year]');
    if (!el) { return; }
    var built = parseInt(el.getAttribute('data-built-year') || '0', 10);
    var now = new Date().getFullYear();
    /* Never show a year earlier than the one baked in at build time. */
    el.textContent = String(built && built > now ? built : now);
  }

  /* --------------------------------------------------------------- boot */

  function boot() {
    initHeader();
    initNav();
    initReveal();
    initCounters();
    initMapEmbed();
    initForms();
    initAnchors();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
