/* ============================================================
   StudySpace — main.js
   No dependencies. Everything degrades gracefully without JS.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Today's date in the dashboard ---------- */
  var today = $('#todayDate');
  if (today) {
    today.textContent = new Date().toLocaleDateString(undefined, {
      weekday: 'long', month: 'short', day: 'numeric'
    });
  }

  /* ---------- Sticky nav shadow ---------- */
  var nav = $('#nav');
  var onScroll = function () {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var toggle = $('#navToggle');
  var links  = $('#navLinks');
  if (toggle && links) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      links.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (!links.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- Exam countdowns (dates are relative, so they never go stale) ---------- */
  var examList = $('#examList');
  if (examList) {
    var exams = $$('li', examList).map(function (li) {
      var days = parseInt(li.getAttribute('data-in'), 10) || 1;
      var when = new Date();
      when.setDate(when.getDate() + days);
      when.setHours(9, 0, 0, 0);
      return { el: $('.exams__c', li), at: when };
    });

    var tickExams = function () {
      var now = Date.now();
      exams.forEach(function (x) {
        var left = Math.max(0, x.at - now);
        var d = Math.floor(left / 864e5);
        var h = Math.floor(left % 864e5 / 36e5);
        var m = Math.floor(left % 36e5 / 6e4);
        x.el.textContent = d > 0 ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm';
      });
    };
    tickExams();
    setInterval(tickExams, 60000);
  }

  /* ---------- Number counters ---------- */
  var animateCount = function (el) {
    var target   = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix   = el.getAttribute('data-suffix') || '';
    var format   = function (v) {
      return (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString()) + suffix;
    };

    if (reduceMotion) { el.textContent = format(target); return; }

    var start = null;
    var dur = 1500;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Scroll reveal + one-shot animations ---------- */
  var reveals = $$('.reveal');
  var ring = $('.ring');
  var bars = $('#bars');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        $$('[data-count]', entry.target).forEach(animateCount);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach(function (el) { io.observe(el); });

    if (ring) {
      var ringIO = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { ring.classList.add('is-on'); ringIO.disconnect(); }
      }, { threshold: 0.4 });
      ringIO.observe(ring);
    }
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
    $$('[data-count]').forEach(animateCount);
    if (ring) ring.classList.add('is-on');
    if (bars) bars.classList.add('is-on');
  }

  /* ---------- Streak counter in the hero chrome ---------- */
  var streak = $('#streakCount');
  if (streak) {
    if (reduceMotion) {
      streak.textContent = '12';
    } else {
      var n = 0;
      var s = setInterval(function () {
        n += 1;
        streak.textContent = n;
        if (n >= 12) clearInterval(s);
      }, 90);
    }
  }

  /* ---------- Product preview tabs ---------- */
  var tabs  = $$('.ptab');
  var panes = $$('.ppane');

  var selectTab = function (i) {
    tabs.forEach(function (t, idx) {
      var on = idx === i;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panes.forEach(function (p, idx) {
      var on = idx === i;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
    if (i === 3 && bars) bars.classList.add('is-on');
  };

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(i); t.focus(); });
    t.addEventListener('keydown', function (e) {
      var next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (next === null) return;
      e.preventDefault();
      selectTab((next + tabs.length) % tabs.length);
      tabs[(next + tabs.length) % tabs.length].focus();
    });
  });

  /* ---------- Calendar grid (built around the current month) ---------- */
  var grid = $('#calGrid');
  if (grid) {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var first = new Date(y, m, 1);
    var offset = (first.getDay() + 6) % 7;           // Monday-first
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var marks = { 4: ['indigo'], 7: ['indigo', 'amber'], 11: ['cyan'], 14: ['indigo'],
                  18: ['amber'], 21: ['cyan', 'indigo'], 25: ['amber'] };

    var html = '';
    for (var i = 0; i < offset; i++) html += '<div class="cal__cell is-muted"></div>';
    for (var d = 1; d <= daysInMonth; d++) {
      var isToday = d === now.getDate();
      var dots = (marks[d] || []).map(function (c) { return '<i class="mark--' + c + '"></i>'; }).join('');
      html += '<div class="cal__cell' + (isToday ? ' is-today' : '') + '">' +
                '<span>' + d + '</span>' +
                (dots ? '<span class="cal__marks">' + dots + '</span>' : '') +
              '</div>';
    }
    grid.innerHTML = html;
  }

  /* ---------- Pricing toggle ---------- */
  var monthly = $('#billMonthly');
  var yearly  = $('#billYearly');
  var price   = $('#premiumPrice');
  var per     = $('#premiumPer');

  if (monthly && yearly && price && per) {
    var setBilling = function (isYearly) {
      monthly.classList.toggle('is-active', !isYearly);
      yearly.classList.toggle('is-active', isYearly);
      monthly.setAttribute('aria-pressed', String(!isYearly));
      yearly.setAttribute('aria-pressed', String(isYearly));
      price.textContent = isYearly ? '$3.33' : '$4.99';
      per.textContent   = isYearly ? 'per month, billed yearly' : 'per month';
    };
    monthly.addEventListener('click', function () { setBilling(false); });
    yearly.addEventListener('click', function () { setBilling(true); });
  }

  /* ---------- Signup form ---------- */
  var form  = $('#signupForm');
  var email = $('#email');
  var msg   = $('#signupMsg');

  if (form && email && msg) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = email.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      msg.className = 'signup__msg';
      email.classList.remove('is-error');

      if (!valid) {
        email.classList.add('is-error');
        msg.classList.add('is-error');
        msg.textContent = 'Enter an email address so we can create your account.';
        email.focus();
        return;
      }

      msg.classList.add('is-ok');
      msg.textContent = 'Account created. Check ' + value + ' to confirm.';
      form.reset();
      // Connect a real endpoint here — see README.
    });

    email.addEventListener('input', function () {
      email.classList.remove('is-error');
      if (msg.classList.contains('is-error')) { msg.textContent = ''; msg.className = 'signup__msg'; }
    });
  }

  /* ---------- CTA clicks (wire to analytics here) ---------- */
  $$('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (window.dataLayer) {
        window.dataLayer.push({ event: 'cta_click', location: el.getAttribute('data-cta') });
      }
    });
  });

})();
