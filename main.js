/* Ambaji Elevator - site scripts */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '919049090550';
  var EMAIL = 'ambajielevator@gmail.com';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lets the CSS hide .fade-up elements only when this script is actually running
  document.documentElement.classList.add('js');

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* ---------- Mobile navigation ---------- */
    var navbar = document.querySelector('.navbar');
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');

    function setMenu(open) {
      if (!toggle || !links) return;
      links.classList.toggle('open', open);
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (toggle && links) {
      toggle.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
      links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
      window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
    }

    /* ---------- Scroll state: navbar shadow + back-to-top ---------- */
    var scrollTop = document.querySelector('.scroll-top');
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (navbar) navbar.classList.toggle('scrolled', y > 10);
      if (scrollTop) scrollTop.classList.toggle('show', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (scrollTop) {
      scrollTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    /* ---------- Scroll reveal ---------- */
    var fades = document.querySelectorAll('.fade-up');
    if ('IntersectionObserver' in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      fades.forEach(function (el) { revealObserver.observe(el); });
    } else {
      fades.forEach(function (el) { el.classList.add('visible'); });
    }

    /* ---------- Animated counters (data-count / data-suffix) ---------- */
    var counters = document.querySelectorAll('[data-count]');
    function runCounter(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var duration = 1400, start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
      var counterObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCounter(entry.target); obs.unobserve(entry.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
      counters.forEach(runCounter);
    }

    /* ---------- Broken image fallback (keeps the layout intact) ---------- */
    var placeholder = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">' +
      '<rect width="600" height="450" fill="#12305a"/>' +
      '<rect x="235" y="105" width="130" height="190" rx="8" fill="none" stroke="#4fd1ff" stroke-width="5" opacity=".7"/>' +
      '<line x1="300" y1="105" x2="300" y2="295" stroke="#4fd1ff" stroke-width="5" opacity=".7"/>' +
      '<text x="300" y="350" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" fill="#a6b6cc">Image coming soon</text>' +
      '</svg>'
    );
    function useFallback(img) {
      if (img.dataset.fallback) return;
      img.dataset.fallback = '1';
      img.src = placeholder;
    }
    document.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () { useFallback(img); });
      if (img.complete && img.naturalWidth === 0) useFallback(img);
    });

    /* ---------- Enquiry forms: send via WhatsApp or e-mail ---------- */
    function enquiryText(form) {
      var get = function (name) {
        var f = form.elements[name];
        return f && f.value ? f.value.trim() : '';
      };
      var lines = ['New enquiry from the Ambaji Elevator website', ''];
      lines.push('Name: ' + get('name'));
      lines.push('Phone: ' + get('phone'));
      if (get('email')) lines.push('Email: ' + get('email'));
      if (get('interest')) lines.push('Interested in: ' + get('interest'));
      if (get('message')) { lines.push(''); lines.push(get('message')); }
      return lines.join('\n');
    }
    document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
      var note = form.querySelector('.form-note');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(enquiryText(form));
        window.open(url, '_blank', 'noopener');
        if (note) note.textContent = 'WhatsApp opened with your enquiry. Press send there to reach us.';
      });
      var mailBtn = form.querySelector('[data-send-email]');
      if (mailBtn) {
        mailBtn.addEventListener('click', function () {
          if (!form.reportValidity()) return;
          var subject = 'Enquiry: ' + (form.elements.interest && form.elements.interest.value ? form.elements.interest.value : 'Ambaji Elevator');
          window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(enquiryText(form));
          if (note) note.textContent = 'Your email app should open with the enquiry filled in.';
        });
      }
    });
  });
})();
