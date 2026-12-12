/* =========================================================
   BASAVARAJ RAHUTAR — PORTFOLIO INTERACTIONS
   Lightweight: cached measurements, rAF scroll, and typing
   paused whenever the tab is hidden.

   Contact form:
   - Saves to Supabase when supabase-config.js is filled in.
   - Falls back to FormSubmit (email) automatically.
   - Works without JavaScript through the HTML form action.
   ========================================================= */

(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------- Theme ----------------------------- */
    var themeBtn = $('themeBtn');
    var themeColor = document.querySelector('meta[name="theme-color"]');

    function syncThemeMeta() {
      var isLight = root.getAttribute('data-theme') === 'light';
      if (themeColor) themeColor.setAttribute('content', isLight ? '#f4efe6' : '#14120f');
      if (themeBtn) themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }

    // Inline <head> script already applied the saved theme before paint.
    syncThemeMeta();

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var isLight = root.getAttribute('data-theme') === 'light';
        if (isLight) {
          root.removeAttribute('data-theme');
          store('br-theme', 'dark');
        } else {
          root.setAttribute('data-theme', 'light');
          store('br-theme', 'light');
        }
        syncThemeMeta();
      });
    }

    /* -------------------------- Mobile menu -------------------------- */
    var menuBtn = $('menuBtn');
    var navLinks = $('navLinks');
    var navbar = $('navbar');
    var navItems = navLinks ? Array.prototype.slice.call(navLinks.querySelectorAll('.nav-link')) : [];
    var mainEl = $('main-content');
    var footerEl = document.querySelector('.footer');
    var menuOpen = false;
    var mobileQuery = window.matchMedia('(max-width: 820px)');

    function setMenu(open, returnFocus) {
      if (!menuBtn || !navLinks) return;
      menuOpen = open;
      navLinks.classList.toggle('open', open);
      menuBtn.classList.toggle('open', open);
      navbar.classList.toggle('menu-active', open);
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

      // Keep keyboard focus inside the header while the overlay is open
      if (mainEl && 'inert' in mainEl) mainEl.inert = open;
      if (footerEl && 'inert' in footerEl) footerEl.inert = open;

      if (open) {
        var first = navLinks.querySelector('a');
        if (first) {
          window.setTimeout(function () {
            if (menuOpen) first.focus({ preventScroll: true });
          }, 120);
        }
      } else if (returnFocus) {
        menuBtn.focus({ preventScroll: true });
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', function () { setMenu(!menuOpen, false); });
    }

    navItems.forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false, false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) setMenu(false, true);
    });

    function onViewportChange(e) {
      if (!e.matches && menuOpen) setMenu(false, false);
      measure();
      update();
    }
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onViewportChange);
    else if (mobileQuery.addListener) mobileQuery.addListener(onViewportChange);

    /* ------------------ Scroll: progress + nav state ------------------ */
    var progress = $('scrollProgress');
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var sectionTops = [];
    var revealTops = [];
    var docHeight = 0;
    var ticking = false;
    var currentId = '';
    var scrolled = false;

    function measure() {
      var y = window.pageYOffset || root.scrollTop || 0;
      docHeight = Math.max(0, root.scrollHeight - window.innerHeight);
      sectionTops = sections.map(function (section) { return section.offsetTop; });
      // Cache one position per reveal element, so scrolling never forces layout.
      revealTops = revealEls.map(function (el) {
        return el.getBoundingClientRect().top + y;
      });
    }

    function update() {
      ticking = false;

      var y = window.pageYOffset || root.scrollTop || 0;

      // Navbar solid state
      var isScrolled = y > 30;
      if (isScrolled !== scrolled) {
        scrolled = isScrolled;
        navbar.classList.toggle('scrolled', isScrolled);
      }

      // Progress bar (transform = no layout)
      if (progress) {
        var ratio = docHeight > 0 ? Math.min(1, y / docHeight) : 0;
        progress.style.transform = 'scaleX(' + ratio + ')';
      }

      // Active link
      var activeId = '';
      for (var i = 0; i < sectionTops.length; i++) {
        if (y >= sectionTops[i] - 140) activeId = sections[i].id;
      }
      // Reached the bottom: highlight the last section (contact).
      // Uses the cached height so scrolling never triggers a layout read.
      if (y >= docHeight - 8 && sections.length) {
        activeId = sections[sections.length - 1].id;
      }

      if (activeId !== currentId) {
        currentId = activeId;
        navItems.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
        });
      }

      // Reveal anything that has entered the viewport — including sections
      // skipped by a fast scroll or an anchor jump, so content never stays hidden.
      var revealLine = y + window.innerHeight - 30;
      for (var j = 0; j < revealTops.length; j++) {
        if (revealTops[j] <= revealLine && !revealEls[j].classList.contains('visible')) {
          revealEls[j].classList.add('visible');
          revealEls[j].classList.add('in-view');
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    var resizeTimer = null;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { measure(); update(); }, 150);
    }, { passive: true });
    window.addEventListener('load', function () { measure(); update(); });

    // Recalculate when fonts finish loading (text height can change)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measure(); update(); });
    }

    measure();
    update();

    /* ------------------------- Scroll reveal ------------------------- */
    // Reveals are driven by the rAF scroll loop above, using cached offsets.
    // Reduced-motion users see all content immediately.
    if (reduceMotion) {
      revealEls.forEach(function (el) {
        el.classList.add('visible');
        el.classList.add('in-view');
      });
    }

    /* --------------------------- Typing effect -------------------------- */
    var typingEl = $('typingText');
    if (typingEl) {
      var roles = [
        'Aspiring Web Developer',
        'BCA Student',
        'Java & Python Learner',
        'Curious Builder',
        'Always Growing'
      ];

      if (reduceMotion) {
        typingEl.textContent = roles[0];
      } else {
        var roleIdx = 0;
        var charIdx = roles[0].length;
        var deleting = true; // the first role is already shown; start by erasing it
        var timerId = null;
        var paused = false;

        var tick = function () {
          if (paused) return;

          var text = roles[roleIdx];

          if (!deleting) {
            charIdx++;
            typingEl.textContent = text.slice(0, charIdx);
            if (charIdx >= text.length) {
              deleting = true;
              timerId = window.setTimeout(tick, 2200);
              return;
            }
            timerId = window.setTimeout(tick, 85);
          } else {
            charIdx--;
            typingEl.textContent = text.slice(0, charIdx);
            if (charIdx <= 0) {
              deleting = false;
              roleIdx = (roleIdx + 1) % roles.length;
              timerId = window.setTimeout(tick, 320);
              return;
            }
            timerId = window.setTimeout(tick, 40);
          }
        };

        timerId = window.setTimeout(tick, 2200);

        // Pause work while the tab is in the background
        document.addEventListener('visibilitychange', function () {
          paused = document.hidden;
          if (paused) {
            window.clearTimeout(timerId);
          } else {
            timerId = window.setTimeout(tick, 700);
          }
        });
      }
    }

    /* --------------------------- Contact form -------------------------- */
    var form = $('contactForm');
    var formStatus = $('formStatus');
    var submitBtn = $('submitBtn');
    var sending = false;

    var FORM_ENDPOINT = 'https://formsubmit.co/ajax/basavarajrahutar@gmail.com';
    var SUPABASE_SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    var sdkPromise = null;

    function setFormStatus(kind, text, allowLink) {
      if (!formStatus) return;
      formStatus.className = 'form-status' + (kind ? ' ' + kind : '');
      if (allowLink) {
        formStatus.innerHTML = 'Could not send right now. Please email me at ' +
          '<a href="mailto:basavarajrahutar@gmail.com">basavarajrahutar@gmail.com</a>.';
      } else {
        formStatus.textContent = text || '';
      }
    }

    function loadSupabaseSdk() {
      if (window.supabase) return Promise.resolve(window.supabase);
      if (sdkPromise) return sdkPromise;

      sdkPromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = SUPABASE_SDK;
        script.async = true;
        script.onload = function () {
          if (window.supabase) resolve(window.supabase);
          else reject(new Error('Supabase library did not load.'));
        };
        script.onerror = function () {
          reject(new Error('Supabase library could not be loaded.'));
        };
        document.head.appendChild(script);
      });

      return sdkPromise;
    }

    function sendWithSupabase(payload) {
      return loadSupabaseSdk().then(function () {
        var client = typeof window.BR_SUPABASE_CLIENT === 'function'
          ? window.BR_SUPABASE_CLIENT()
          : null;

        if (!client) throw new Error('Supabase is not configured.');

        var controller = window.AbortController ? new AbortController() : null;
        var timeoutId = window.setTimeout(function () {
          if (controller) controller.abort();
        }, 20000);

        var request = client.from('messages').insert({
          name: payload.name,
          email: payload.email,
          subject: payload.subject || null,
          message: payload.message
        });

        if (controller && request.abortSignal) {
          request = request.abortSignal(controller.signal);
        }

        return request.then(function (result) {
          window.clearTimeout(timeoutId);
          if (result.error) throw result.error;
          return true;
        }, function (error) {
          window.clearTimeout(timeoutId);
          throw error;
        });
      });
    }

    function sendWithFormSubmit(payload) {
      var controller = window.AbortController ? new AbortController() : null;
      var timeoutId = window.setTimeout(function () {
        if (controller) controller.abort();
      }, 15000);

      return fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            if (!response.ok) throw new Error(data.message || 'Request failed');
            return data;
          });
        })
        .then(function (data) {
          window.clearTimeout(timeoutId);
          return data;
        }, function (error) {
          window.clearTimeout(timeoutId);
          throw error;
        });
    }

    function finishSending(originalLabel) {
      sending = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      }
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        // Let the browser show its native required-field messages first.
        if (!form.checkValidity()) return;

        event.preventDefault();
        if (sending) return;

        var payload = {};
        new FormData(form).forEach(function (value, key) { payload[key] = value; });

        // Spam trap: bots fill every field. Pretend it worked and do nothing.
        if (payload._honey) {
          form.reset();
          setFormStatus('success', 'Thank you! Your message has been received.');
          return;
        }

        payload.name = String(payload.name || '').trim();
        payload.email = String(payload.email || '').trim();
        payload.subject = String(payload.subject || '').trim();
        payload.message = String(payload.message || '').trim();

        if (!payload.name || !payload.email || !payload.message) {
          setFormStatus('error', 'Please fill in your name, email and message.');
          return;
        }

        if (!window.fetch || !window.FormData) {
          // Very old browser: let the normal HTML form post take over.
          return;
        }

        sending = true;
        var originalLabel = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending…';
        }
        setFormStatus('', 'Sending your message…');

        var useSupabase = typeof window.BR_SUPABASE_READY === 'function' && window.BR_SUPABASE_READY();
        var request = useSupabase ? sendWithSupabase(payload) : sendWithFormSubmit(payload);

        request
          .then(function () {
            form.reset();
            setFormStatus('success', 'Thank you! Your message is in my inbox — I will get back to you soon.');
          })
          .catch(function (error) {
            if (window.console) console.error('[contact form]', error);

            // If the Supabase library itself could not load, the message was
            // never inserted — so it is safe to deliver it by email instead.
            var message = String((error && error.message) || '');
            var libraryFailed = useSupabase && /library|configured/i.test(message);

            if (libraryFailed) {
              return sendWithFormSubmit(payload).then(function () {
                form.reset();
                setFormStatus('success', 'Thank you! Your message is in my inbox — I will get back to you soon.');
              }).catch(function () {
                setFormStatus('error', '', true);
              });
            }

            setFormStatus('error', '', true);
          })
          .then(function () {
            finishSending(originalLabel);
          });
      });
    }

    /* ------------------------------ Year ------------------------------- */
    var yearEl = $('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Tells the inline <head> safety net that everything booted correctly.
    window.__brReady = true;
  });
})();
