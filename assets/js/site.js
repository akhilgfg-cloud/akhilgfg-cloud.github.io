(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // menu
  const btn = document.querySelector('.menu-btn'), sheet = document.getElementById('sheet');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.classList.toggle('open', open); document.body.style.overflow = open ? 'hidden' : '';
    [...sheet.children].forEach((a, i) => { a.style.transitionDelay = open ? `${Math.min(i * 50, 350)}ms` : '0ms'; });
    if (open) sheet.querySelector('a').focus();
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('open')) { setMenu(false); btn.focus(); } });

  // the problem line lights up word by word as it crosses the middle of the screen
  const line = document.querySelector('.reveal-line');
  if (line) line.innerHTML = line.textContent.split(/(\s+)/).map((w) => (/\S/.test(w) ? `<span class="w">${w}</span>` : w)).join('');
  const words = line ? [...line.querySelectorAll('.w')] : [];
  if (reduce) words.forEach((w) => w.classList.add('on'));
  else {
    let ticking = false;
    const update = () => { ticking = false; const y = innerHeight * 0.62; words.forEach((w) => w.classList.toggle('on', w.getBoundingClientRect().top < y)); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // nav: clear over the hero photo, a dark bar once the page scrolls
  const nav = document.getElementById('nav');
  const solid = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();

  // the founding pass tilts toward the pointer and catches the light
  const pass = document.querySelector('[data-tilt]');
  if (pass && !reduce) {
    pass.addEventListener('pointermove', (e) => { const r = pass.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      pass.style.setProperty('--ry', `${x * 14}deg`); pass.style.setProperty('--rx', `${-y * 10}deg`); pass.style.setProperty('--shine', `${x * 120}%`); });
    pass.addEventListener('pointerleave', () => { pass.style.setProperty('--ry', '0deg'); pass.style.setProperty('--rx', '0deg'); pass.style.setProperty('--shine', '-60%'); });
  }

  // nav: mark the section in view
  const navLinks = [...document.querySelectorAll('.links a')];
  const secs = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
  const nio = new IntersectionObserver((es) => es.forEach((e) => {
    const a = navLinks[secs.indexOf(e.target)]; if (!a) return;
    if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px -50% 0px' });
  secs.forEach((s) => s && nio.observe(s));

  // founding seats and the wall. Real numbers only: the server shows a count once 25 have
  // joined and opens the wall at 8 members; until then the page shows open seats.
  const dots = document.getElementById('dots');
  const C = [1, 2, 3, 4, 5, 6].map((n) => `var(--face${n})`);
  const openSeats = (n) => Array.from({ length: n }, (_, i) => `<li class="open"><span class="av" aria-hidden="true"></span><span>Seat ${i + 1}</span></li>`).join('');
  dots.innerHTML = openSeats(16);
  const MD = window.MD || {};
  if (!MD.SUPABASE_URL) return;
  const rpc = (name) => fetch(`${MD.SUPABASE_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: MD.ANON_KEY, 'Content-Type': 'application/json' }, body: '{}' }).then((r) => (r.ok ? r.json() : null));
  rpc('founding_public').then((d) => {
    if (!d) return;
    if (d.price_cents == null) { document.getElementById('seats-left').textContent = 'All 1,000 passes are taken'; document.getElementById('seats').hidden = false; return; }
    const early = d.price_cents === 4900;
    document.getElementById('tier49').classList.toggle('now', early); document.getElementById('tier99').classList.toggle('now', !early);
    if (d.show_count) {
      document.getElementById('seats').hidden = false;
      document.getElementById('seats-left').textContent = early ? `${d.seats_left_at_49} of 100 left at $49` : `${d.seats_left} of 1,000 left`;
      document.getElementById('seats-then').textContent = early ? 'then $99' : '';
      const pct = early ? (100 - d.seats_left_at_49) : (1000 - d.seats_left) / 10;
      requestAnimationFrame(() => { document.getElementById('seats-fill').style.setProperty('--fill', Math.max(2, pct) / 100); });
    }
  }).catch(() => {});
  rpc('founders_wall_list').then((d) => {
    if (!d || !d.open || !Array.isArray(d.members) || !d.members.length) return;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const real = d.members.map((m, i) => {
      const ok = typeof m.photo === 'string' && /^https:\/\//.test(m.photo);
      return `<li><span class="av" style="--c:${C[i % C.length]}">${ok ? `<img src="${esc(m.photo)}" alt="" loading="lazy">` : esc((m.name || '?').trim().charAt(0))}</span><span>${esc(m.name || 'Founder')}</span></li>`;
    }).join('');
    dots.innerHTML = real + openSeats(Math.max(0, 16 - d.members.length)).replace(/Seat (\d+)/g, (_, n) => `Seat ${Number(n) + d.members.length}`);
    document.getElementById('wall-note').textContent = 'Founding members who chose to appear, with their first name and photo.';
  }).catch(() => {});
})();
