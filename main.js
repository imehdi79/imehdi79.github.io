(() => {
  'use strict';
  const root = document.documentElement;
  const $$ = (sel) => document.querySelectorAll(sel);

  // Theme toggle
  const toggle = document.querySelector('[data-theme-toggle]');
  const stored = () => {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  };
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (toggle) toggle.setAttribute('aria-pressed', String(theme === 'dark'));
  };
  if (toggle) {
    toggle.hidden = false;
    applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode: theme still flips for this page */ }
    });
  }
  const mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', (e) => {
      const s = stored();
      if (s !== 'light' && s !== 'dark') applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  // Copy email
  const copyBtn = document.querySelector('[data-copy-email]');
  const status = document.querySelector('[data-copy-status]');
  if (copyBtn && navigator.clipboard && window.isSecureContext) {
    let timer;
    const say = (msg) => {
      if (!status) return;
      status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2000);
    };
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-copy-email');
      navigator.clipboard.writeText(email).then(
        () => say('Email copied'),
        () => say("Couldn't copy, the address is " + email)
      );
    });
  }

  // Active nav link on scroll
  const links = new Map();
  $$('a[data-nav]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const section = href.charAt(0) === '#' && document.getElementById(href.slice(1));
    if (section) links.set(section, a);
  });
  if (links.size && 'IntersectionObserver' in window) {
    const sections = Array.from(links.keys());
    const last = sections[sections.length - 1];
    let current = null;
    const mark = (section) => {
      links.forEach((a, s) => {
        if (s === section) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    // A short last section may never reach the band, so the page bottom forces it.
    const update = () => {
      const atBottom = innerHeight + scrollY >= root.scrollHeight - 2;
      mark(atBottom ? last : current);
    };
    // Thin band at the upper third of the viewport: the section crossing it is current.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) current = e.target;
        else if (current === e.target) current = null;
      });
      update();
    }, { rootMargin: '-33% 0px -66% 0px' });
    sections.forEach((s) => io.observe(s));
    addEventListener('scroll', update, { passive: true });
  }

  // Demo health check: hide demo links whose host does not answer
  if (window.fetch && window.AbortController) {
    $$('a[data-health-check]').forEach((link) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      // An opaque no-cors response only proves the host answered, not that it returned 200.
      fetch(link.href, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
        .catch(() => { link.hidden = true; })
        .then(() => clearTimeout(timer));
    });
  }
})();
