(() => {
  // ===== CONFIG =====
  const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/56YJDN2QD9';

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header
  const header = document.getElementById('header');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger?.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    nav.classList.toggle('is-open');
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
  }));

  // Phone mask
  document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  // ===== FORM SUBMIT =====
  document.querySelectorAll('.leadForm').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;

      const fd = new FormData(form);
      const payload = {};
      fd.forEach((v, k) => { payload[k] = v; });

      if (payload._gotcha) return;

      if (!payload.name || !payload.phone || payload.phone.replace(/\D/g, '').length < 11) {
        alert('Заполните имя и телефон');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Отправляем...';
      form.querySelector('.form__fail')?.remove();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);

      try {
        const resp = await fetch(LEAD_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: ctrl.signal,
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        btn.textContent = 'Заявка отправлена ✓';
        form.reset();
      } catch (err) {
        console.error(err);
        btn.textContent = 'Ошибка, попробуйте ещё раз';
        const fail = document.createElement('p');
        fail.className = 'form__fail';
        fail.setAttribute('role', 'alert');
        fail.style.cssText = 'margin:12px 0 0;font-size:15px;line-height:1.5';
        fail.innerHTML = 'Заявка не отправилась. Позвоните <a href="tel:+79998036585" style="text-decoration:underline">+7 999 803-65-85</a> или <a href="https://max.ru/u/f9LHodD0cOJgO6peRQNPILQHI05TbeVEGwHFwjnreoG7O0PzGfiy62sOcVg" target="_blank" rel="noopener" style="text-decoration:underline">напишите в MAX</a>.';
        btn.after(fail);
      } finally {
        clearTimeout(timer);
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 3000);
      }
    });
  });

  // Prefill package from tariff buttons
  document.querySelectorAll('[data-package]').forEach(a => a.addEventListener('click', () => {
    const sel = document.getElementById('f-package');
    if (sel) sel.value = a.dataset.package;
  }));

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href.length <= 1) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // Reveal on scroll
  const targets = document.querySelectorAll(
    '.srv, .offer-card, .tariff, .step, .versus__col, .contact-card, .faq__item, .form, .stat, .furniture-row, .review, .included div, .cmp-card'
  );
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(el => io.observe(el));

  // Before / after sliders
  document.querySelectorAll("[data-cmp]").forEach(c => {
    const r = c.querySelector(".cmp__range");
    const set = v => c.style.setProperty("--pos", v + "%");
    set(r.value);
    r.addEventListener("input", () => set(r.value));
  });

  // Counters
  const counters = document.querySelectorAll('[data-target]');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.target, 10);
      if (Number.isNaN(target)) return;
      const dur = 1100, start = performance.now();
      const tick = t => {
        const p = Math.min(1, (t - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => countIO.observe(el));
})();
