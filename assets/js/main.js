/* ==========================================================================
   Ashab Ud Dawla Khan — Portfolio
   Vanilla JavaScript. No dependencies, no build step.
   ========================================================================== */
(function () {
  "use strict";

  var S = window.SITE || {};
  var SITES = window.SITES || [];
  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var raf = window.requestAnimationFrame.bind(window);

  root.classList.add("js");

  /* ---------- Real refraction filter (Chromium only) ---------- */
  var ua = navigator.userAgent;
  var isChromium = /Chrome\/\d+/.test(ua) && !/(CriOS|FxiOS|Firefox)/.test(ua) && !/iPhone|iPad|iPod/.test(ua);
  if (isChromium) {
    root.classList.add("chromium");
    document.body.insertAdjacentHTML(
      "afterbegin",
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
        '<filter id="liquid" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="2" seed="8" result="n"/>' +
        '<feGaussianBlur in="n" stdDeviation="2.2" result="nb"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="nb" scale="30" xChannelSelector="R" yChannelSelector="G"/>' +
        "</filter></svg>"
    );
  }

  /* ---------- Settings binding ---------- */
  var digits = (S.whatsapp || "").replace(/\D/g, "");
  var contactable = !!(S.email || S.formspree);
  var socialAny = S.social && Object.keys(S.social).some(function (k) { return S.social[k]; });
  var flags = {
    calendly: !!S.calendly, email: !!S.email, whatsapp: !!digits, contactable: contactable,
    social: !!socialAny, formspree: !!S.formspree, anycontact: !!(contactable || digits || socialAny)
  };
  $$("[data-if]").forEach(function (el) {
    var key = el.getAttribute("data-if");
    var neg = key.charAt(0) === "!";
    var val = !!flags[neg ? key.slice(1) : key];
    if (neg ? val : !val) el.hidden = true;
  });
  $$("[data-email]").forEach(function (el) {
    if (!S.email) { el.hidden = true; return; }
    el.setAttribute("href", "mailto:" + S.email);
    var t = $("[data-text]", el); if (t) t.textContent = S.email;
  });
  $$("[data-whatsapp]").forEach(function (el) {
    if (!digits) { el.hidden = true; return; }
    el.setAttribute("href", "https://wa.me/" + digits);
    el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener");
  });
  $$("[data-social]").forEach(function (el) {
    var url = S.social && S.social[el.getAttribute("data-social")];
    if (!url) { el.hidden = true; return; }
    el.setAttribute("href", url); el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener noreferrer");
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Calendly ---------- */
  var calParams = "hide_gdpr_banner=1&background_color=0d1534&text_color=eaf1ff&primary_color=6ee7da";
  function calUrl() { return S.calendly + (S.calendly.indexOf("?") > -1 ? "&" : "?") + calParams; }
  var calendlyLoading;
  function loadCalendly() {
    if (window.Calendly) return Promise.resolve(window.Calendly);
    if (calendlyLoading) return calendlyLoading;
    calendlyLoading = new Promise(function (resolve) {
      var link = document.createElement("link");
      link.rel = "stylesheet"; link.href = "https://assets.calendly.com/assets/external/widget.css";
      document.head.appendChild(link);
      var s = document.createElement("script");
      s.src = "https://assets.calendly.com/assets/external/widget.js"; s.async = true;
      s.onload = function () { resolve(window.Calendly); };
      s.onerror = function () { resolve(null); };
      document.head.appendChild(s);
    });
    return calendlyLoading;
  }
  $$("[data-book]").forEach(function (a) {
    if (!S.calendly) { a.setAttribute("href", "/contact/"); return; }
    a.setAttribute("href", S.calendly);
    a.addEventListener("click", function (e) {
      e.preventDefault();
      loadCalendly().then(function (C) {
        if (C) C.initPopupWidget({ url: calUrl() });
        else window.open(S.calendly, "_blank", "noopener");
      });
    });
  });
  $$("[data-cal-direct]").forEach(function (a) { if (S.calendly) a.setAttribute("href", S.calendly); });
  var inline = $("#calendly");
  if (inline && S.calendly) {
    loadCalendly().then(function (C) {
      if (C) { inline.innerHTML = ""; C.initInlineWidget({ url: calUrl(), parentElement: inline }); }
      else { inline.innerHTML = '<div class="booking-empty"><p>The booking calendar could not load.</p><a class="btn btn-primary" href="' + S.calendly + '" target="_blank" rel="noopener">Open my calendar</a></div>'; }
    });
  }

  /* ---------- Pointer-following specular light on glass ---------- */
  var pending = null;
  document.addEventListener("pointermove", function (e) {
    var g = e.target.closest && e.target.closest(".glass");
    if (!g) return;
    pending = { g: g, x: e.clientX, y: e.clientY };
    raf(function () {
      if (!pending) return;
      var r = pending.g.getBoundingClientRect();
      pending.g.style.setProperty("--mx", pending.x - r.left + "px");
      pending.g.style.setProperty("--my", pending.y - r.top + "px");
      pending = null;
    });
  }, { passive: true });

  /* ---------- Dock: sliding liquid bubble ---------- */
  var nav = $("#dock nav");
  if (nav) {
    var bubble = $(".bubble", nav);
    var links = $$(".navlink", nav);
    var current = links.filter(function (l) { return l.getAttribute("aria-current") === "page"; })[0] || null;
    var place = function (l, instant) {
      if (!l) { bubble.classList.remove("on"); return; }
      if (instant) bubble.style.transition = "none";
      bubble.style.width = l.offsetWidth + "px";
      bubble.style.transform = "translateX(" + l.offsetLeft + "px)";
      bubble.classList.add("on");
      if (instant) { void bubble.offsetWidth; bubble.style.transition = ""; }
    };
    links.forEach(function (l) {
      l.addEventListener("pointerenter", function () { place(l); });
      l.addEventListener("focus", function () { place(l); });
    });
    nav.addEventListener("pointerleave", function () { place(current); });
    nav.addEventListener("focusout", function () { place(current); });
    window.addEventListener("resize", function () { place(current, true); });
    place(current, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(current, true); });
  }

  /* ---------- Buttons: magnetic pull + liquid ripple ---------- */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerdown", function (e) {
      var r = b.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2;
      var rp = document.createElement("span");
      rp.className = "ripple";
      rp.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (e.clientX - r.left - size / 2) + "px;top:" + (e.clientY - r.top - size / 2) + "px";
      b.appendChild(rp);
      setTimeout(function () { rp.remove(); }, 850);
    });
    if (finePointer && !reduceMotion) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = "translate(" + dx * 9 + "px," + dy * 7 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    }
  });

  /* ---------- Hero: portrait parallax ---------- */
  var hero = $(".hero");
  var lensImg = $(".lens img");
  if (hero && lensImg && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      lensImg.style.setProperty("--px", (-x * 22).toFixed(1) + "px");
      lensImg.style.setProperty("--py", (-y * 18).toFixed(1) + "px");
    });
    hero.addEventListener("pointerleave", function () {
      lensImg.style.setProperty("--px", "0px"); lensImg.style.setProperty("--py", "0px");
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealIO = ("IntersectionObserver" in window && !reduceMotion)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })
    : null;
  var revealCount = 0;
  function watchReveal(el) {
    if (!revealIO) { el.classList.add("in"); return; }
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (revealCount++ % 4) * 0.07 + "s");
    revealIO.observe(el);
  }
  $$("[data-reveal]").forEach(watchReveal);

  /* ---------- Process timeline fills as you scroll ---------- */
  var process = $(".process");
  if (process) {
    var steps = $$(".step", process);
    var tick = function () {
      var r = process.getBoundingClientRect();
      var mid = window.innerHeight * 0.55;
      var pct = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      process.style.setProperty("--fill", (pct * 100).toFixed(1) + "%");
      steps.forEach(function (s) {
        var sr = s.getBoundingClientRect();
        s.classList.toggle("on", sr.top < mid);
      });
    };
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      raf(function () { tick(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", tick);
    tick();
  }

  /* ======================================================================
     Work: live site previews + full-size viewer
     ====================================================================== */
  var KIND_LABEL = { all: "All sites", multi: "Multi-page", single: "Single page", store: "Online store" };
  var ICON = {
    desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14 21 3M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'
  };
  var pathOf = function (s) { return "/sites/" + s.slug + "/index.html"; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var grid = $("[data-sites]");
  if (grid && SITES.length) {
    var limit = parseInt(grid.getAttribute("data-limit"), 10) || SITES.length;
    var list = SITES.slice(0, limit);
    grid.innerHTML = list.map(function (s, i) {
      return '<article class="site-card glass" data-kind="' + s.kind + '" data-slug="' + s.slug + '" data-reveal>' +
        '<div class="browser">' +
          '<div class="browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>Live preview</span></div>' +
          '<div class="preview" data-src="' + pathOf(s) + '">' +
            '<button class="preview-open" type="button" aria-label="Open ' + esc(s.title) + ' full size"><span>Open full size</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="site-meta">' +
          '<h3>' + esc(s.title) + '</h3>' +
          '<p>' + esc(s.blurb) + '</p>' +
          '<div class="tags">' + s.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
        "</div></article>";
    }).join("");

    var cards = $$(".site-card", grid);
    cards.forEach(watchReveal);

    // scale each 1440px-wide iframe to the card width
    var fit = function (pv) { pv.style.setProperty("--s", (pv.clientWidth / 1440).toFixed(4)); };
    var ro = "ResizeObserver" in window ? new ResizeObserver(function (en) { en.forEach(function (e) { fit(e.target); }); }) : null;

    // load previews only when near the viewport
    var loadIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var pv = en.target; loadIO.unobserve(pv);
        var f = document.createElement("iframe");
        f.title = "Preview of " + pv.closest(".site-card").querySelector("h3").textContent;
        f.setAttribute("tabindex", "-1"); f.setAttribute("aria-hidden", "true"); f.setAttribute("loading", "lazy");
        f.addEventListener("load", function () { f.classList.add("ready"); var sh = pv; sh.classList.add("loaded"); });
        f.src = pv.getAttribute("data-src");
        pv.insertBefore(f, pv.firstChild);
      });
    }, { rootMargin: "300px 0px" });
    $$(".preview", grid).forEach(function (pv) { fit(pv); if (ro) ro.observe(pv); loadIO.observe(pv); });
    window.addEventListener("resize", function () { $$(".preview", grid).forEach(fit); });

    // hover: gently scroll the live preview so people see there is more below
    if (finePointer && !reduceMotion) {
      cards.forEach(function (card) {
        var pv = $(".preview", card), rafId = 0, dir = 0, y = 0, last = 0;
        var frame = function (t) {
          var f = $("iframe", pv); if (!f) return;
          try {
            var w = f.contentWindow, d = f.contentDocument.documentElement;
            var max = d.scrollHeight - w.innerHeight;
            var dt = Math.min(48, t - last) || 16; last = t;
            y += dir * dt * (dir > 0 ? 0.28 : 1.2);
            y = Math.max(0, Math.min(max, y));
            w.scrollTo({ top: y, behavior: "instant" });
            if ((dir > 0 && y < max) || (dir < 0 && y > 0)) rafId = raf(frame);
          } catch (err) { /* cross-origin (file://) — skip silently */ }
        };
        card.addEventListener("pointerenter", function () { dir = 1; last = performance.now(); cancelAnimationFrame(rafId); rafId = raf(frame); });
        card.addEventListener("pointerleave", function () { dir = -1; last = performance.now(); cancelAnimationFrame(rafId); rafId = raf(frame); });
      });
    }

    // filters
    var bar = $("[data-filters]");
    if (bar) {
      var kinds = ["all"].concat(["multi", "single", "store"].filter(function (k) { return SITES.some(function (s) { return s.kind === k; }); }));
      bar.innerHTML = kinds.map(function (k, i) { return '<button type="button" data-kind="' + k + '" aria-pressed="' + (i === 0) + '">' + KIND_LABEL[k] + "</button>"; }).join("");
      bar.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        $$("button", bar).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var k = b.getAttribute("data-kind");
        cards.forEach(function (c) {
          var show = k === "all" || c.getAttribute("data-kind") === k;
          c.hidden = !show;
          if (show) { c.classList.add("in"); c.animate && !reduceMotion && c.animate([{ opacity: 0, transform: "scale(.94) translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" }); }
        });
      });
    }

    // full-size viewer
    var dlg, stage, frame, titleEl, subEl, idx = 0, lastFocus;
    var build = function () {
      dlg = document.createElement("dialog");
      dlg.className = "viewer";
      dlg.setAttribute("aria-label", "Website viewer");
      dlg.innerHTML =
        '<div class="viewer-shell glass">' +
          '<div class="viewer-bar">' +
            '<div class="viewer-title"><span data-v-title></span><small data-v-sub></small></div>' +
            '<div class="seg" role="group" aria-label="Preview size">' +
              '<button type="button" data-size="desktop" aria-pressed="true">' + ICON.desktop + "Desktop</button>" +
              '<button type="button" data-size="tablet" aria-pressed="false">' + ICON.tablet + "Tablet</button>" +
              '<button type="button" data-size="phone" aria-pressed="false">' + ICON.phone + "Phone</button>" +
            "</div>" +
            '<button class="icon-btn" type="button" data-v-prev aria-label="Previous site">' + ICON.prev + "</button>" +
            '<button class="icon-btn" type="button" data-v-next aria-label="Next site">' + ICON.next + "</button>" +
            '<a class="icon-btn" data-v-ext target="_blank" rel="noopener" aria-label="Open in a new tab">' + ICON.ext + "</a>" +
            '<button class="icon-btn" type="button" data-v-close aria-label="Close viewer">' + ICON.close + "</button>" +
          "</div>" +
          '<div class="viewer-stage"><iframe title="Website preview"></iframe></div>' +
        "</div>";
      document.body.appendChild(dlg);
      stage = $(".viewer-stage", dlg); frame = $("iframe", dlg);
      titleEl = $("[data-v-title]", dlg); subEl = $("[data-v-sub]", dlg);
      frame.addEventListener("load", function () { stage.classList.remove("loading"); });
      $("[data-v-close]", dlg).addEventListener("click", close);
      $("[data-v-prev]", dlg).addEventListener("click", function () { show(idx - 1); });
      $("[data-v-next]", dlg).addEventListener("click", function () { show(idx + 1); });
      $$("[data-size]", dlg).forEach(function (b) {
        b.addEventListener("click", function () {
          var loading = stage.classList.contains("loading");
          stage.className = "viewer-stage" + (b.dataset.size === "desktop" ? "" : " " + b.dataset.size) + (loading ? " loading" : "");
          $$("[data-size]", dlg).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        });
      });
      dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
      dlg.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" && e.target.tagName !== "IFRAME") show(idx + 1);
        if (e.key === "ArrowLeft" && e.target.tagName !== "IFRAME") show(idx - 1);
      });
    };
    var show = function (i) {
      idx = (i + SITES.length) % SITES.length;
      var s = SITES[idx];
      titleEl.textContent = s.title;
      subEl.textContent = s.tags.join("  ·  ") + "  —  scroll inside the window to explore";
      stage.classList.add("loading");
      frame.src = pathOf(s);
      $("[data-v-ext]", dlg).setAttribute("href", pathOf(s));
      try { history.replaceState(null, "", "#" + s.slug); } catch (err) { /* ignore */ }
    };
    var open = function (i) {
      if (!dlg) build();
      lastFocus = document.activeElement;
      show(i);
      if (!dlg.open) dlg.showModal();
    };
    var close = function () {
      if (!dlg || !dlg.open) return;
      var done = function () {
        dlg.classList.remove("closing"); dlg.close(); frame.src = "about:blank";
        try { history.replaceState(null, "", location.pathname + location.search); } catch (err) { /* ignore */ }
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      };
      if (reduceMotion) { done(); return; }
      dlg.classList.add("closing");
      setTimeout(done, 300);
    };
    grid.addEventListener("click", function (e) {
      var card = e.target.closest(".site-card"); if (!card) return;
      if (!e.target.closest(".preview-open, h3")) return;
      var slug = card.getAttribute("data-slug");
      open(SITES.findIndex(function (s) { return s.slug === slug; }));
    });
    var fromHash = function () { return SITES.findIndex(function (s) { return "#" + s.slug === location.hash; }); };
    if (fromHash() > -1) open(fromHash());
    window.addEventListener("hashchange", function () { var i = fromHash(); if (i > -1 && (!dlg || !dlg.open || SITES[idx].slug !== SITES[i].slug)) open(i); });
  }

  /* ======================================================================
     Packages: hosting toggle
     ====================================================================== */
  var sw = $("[data-hosting-switch]");
  if (sw) {
    var plansEl = $(".plans");
    var setHosting = function (on) {
      sw.setAttribute("aria-checked", String(on));
      plansEl.classList.toggle("on-hosting", on);
      $$(".plan", plansEl).forEach(function (p) {
        var host = p.getAttribute("data-host");
        if (!host) return; // Starter has no hosting option
        var per = $(".per", p);
        per.textContent = on ? "one-time + $" + host + "/month hosting" : "one-time, you own the site";
        var line = $(".hosting-line strong", p);
        if (line) line.textContent = on ? "Added" : "+$" + host + "/month";
        if (!reduceMotion && per.animate) per.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
      });
    };
    sw.addEventListener("click", function () { setHosting(sw.getAttribute("aria-checked") !== "true"); });
    setHosting(false);
  }

  /* ======================================================================
     Contact form
     ====================================================================== */
  var form = $("#contact-form");
  if (form) {
    var status = $(".form-status", form);
    var say = function (msg, cls) { status.textContent = msg; status.className = "form-status " + (cls || ""); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (data.company) return; // honeypot
      delete data.company;
      var btn = $("button[type=submit]", form);
      if (S.formspree) {
        btn.disabled = true; say("Sending…");
        fetch(S.formspree, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
          .then(function (r) {
            if (!r.ok) throw new Error("bad response");
            form.reset(); say("Thanks — your message is in. I'll reply within one business day.", "ok");
          })
          .catch(function () { say("That didn't send. Please try again" + (S.email ? " or email " + S.email + "." : "."), "err"); })
          .then(function () { btn.disabled = false; });
      } else if (S.email) {
        var subject = "Website enquiry from " + data.name;
        var body = "Name: " + data.name + "\nEmail: " + data.email + "\nPackage: " + (data.package || "Not sure yet") + "\n\n" + data.message;
        window.location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        say("Opening your email app with the message ready to send.", "ok");
      }
    });
    // preselect package from ?plan=
    var plan = new URLSearchParams(location.search).get("plan");
    var sel = $("select[name=package]", form);
    if (plan && sel) { $$("option", sel).forEach(function (o) { if (o.value.toLowerCase().indexOf(plan.toLowerCase()) === 0) sel.value = o.value; }); }
  }
})();
