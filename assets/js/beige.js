/* Slava_PLT — бежевая версия. Данные в data.js */
{
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rub = n => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₽';

  // карточка ролика: постер + тихий луп, по клику полный ролик
  const clip = (w, cls = '') =>
    `<button class="clip ${cls}" data-id="${esc(w.id)}" data-title="${esc(w.title)}">` +
    `<img src="assets/img/${esc(w.id)}_poster.webp" alt="" loading="lazy">` +
    `<video muted loop playsinline preload="none" data-src="assets/video/${esc(w.id)}_loop.mp4"></video>` +
    `<span class="clip__play" aria-hidden="true">▶</span>` +
    `<span class="clip__cap"><small>${esc(w.tag)}</small>${esc(w.title)}</span></button>`;

  $('.reels').innerHTML = (S.showreel || []).concat(S.works).map(w => clip(w)).join('');
  $('.i360__clip').innerHTML = clip({ id: 'insta360', tag: 'Insta360 · съёмка 360°', title: 'Камчатка: монтаж с камеры Insta360' });
  const wide = S.wide;
  $('.wide').innerHTML = wide.map(w =>
    `<div class="wide__item">${clip(w, 'clip--wide')}<div><small>${esc(w.tag)}</small><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div></div>`).join('');

  // стили анимации (двойной ряд для бесшовной прокрутки)
  const st = S.styles.map(([id, n]) => `<figure><img src="assets/img/style_${id}.webp" alt="" loading="lazy"><figcaption>${esc(n)}</figcaption></figure>`).join('');
  $('.strip__track').innerHTML = st + st;

  // калькулятор
  let tab = 0, q = 1;
  $('.tabs').innerHTML = S.prices.map((p, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(p.name)}</button>`).join('');
  $('.qty').innerHTML = S.qty.map((n, i) => `<button role="radio" aria-checked="${i === q}" data-i="${i}">${n.toLocaleString('ru-RU')}</button>`).join('');
  const calc = () => {
    const list = S.prices[tab].list, one = list[q], n = S.qty[q];
    $('.calc__one').textContent = rub(one);
    $('.calc__sum').textContent = rub(one * n);
    const save = Math.round((1 - one / list[0]) * 100);
    $('.calc__save').textContent = save > 0 ? `дешевле на ${save}% чем поштучно` : '';
    $$('.tabs button').forEach((b, i) => b.setAttribute('aria-selected', i === tab));
    $$('.qty button').forEach((b, i) => b.setAttribute('aria-checked', i === q));
  };
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = +b.dataset.i; calc(); } });
  $('.qty').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { q = +b.dataset.i; calc(); } });
  calc();

  // результаты, клиенты, отзывы
  const big = n => n >= 1e6 ? (n / 1e6).toFixed(2).replace('.', ',') + ' млн' : Math.round(n / 1000) + ' тыс.';
  $('.nums').innerHTML = S.results.map(r => `<div class="num"><b>${big(r.n)}</b><span>${esc(r.label)}</span></div>`).join('');
  $('.clients').innerHTML = S.clients.map(c => {
    const inner = `${esc(c.name)}<small>${esc(c.meta)}</small>`;
    return c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${inner}</a>` : `<span>${inner}</span>`;
  }).join('');
  $('.voices').innerHTML = S.voices.map(v =>
    `<div class="voice"><b>${esc(v.title)}</b><audio controls preload="none" src="${esc(v.src)}"></audio><p>${esc(v.text)}</p></div>`).join('');
  $('.cards').innerHTML = S.reviews.map(r => `<div class="card"><p>${esc(r.text)}</p><b>${esc(r.who)}</b><small>${esc(r.what)}</small></div>`).join('');
  $('.faq').innerHTML = S.faq.map(([qq, a]) => `<details><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('');

  // лупы играют только на экране
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = $('video', e.target);
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => e.target.classList.add('is-playing')).catch(() => {});
    } else v.pause();
  }), { rootMargin: '100px' });
  $$('.clip').forEach(c => vio.observe(c));

  // появление блоков
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => rio.observe(el));

  // первый экран: фото -> без волос (волосы улетают вверх) -> удивлённое
  (() => {
    const pin = $('.hero-pin'), fig = $('.hero__photo');
    if (!pin || !fig || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const first = $('.hp--first', fig), hair = $('.hp--hair', fig), back = $('.hp--back', fig), shock = $('.hp--shock', fig);
    const cl = (v) => Math.min(1, Math.max(0, v));
    const seg = (p, a, b) => cl((p - a) / (b - a));
    const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const desk = innerWidth > 860 && innerHeight >= 720;
      let p;
      if (desk) p = (72 - pin.getBoundingClientRect().top) / 900;
      else p = scrollY / Math.max(600, $('.hero').offsetHeight - fig.offsetHeight - 80);
      p = cl(p);
      first.style.setProperty('--w', `${ease(seg(p, .04, .28)) * 118 - 18}%`);
      back.style.opacity = 1 - seg(p, .3, .4);
      const h = ease(seg(p, .3, .68));
      hair.style.transform = `translateY(${-h * 105}%) rotate(${-h * 4}deg)`;
      hair.style.opacity = 1 - seg(h, .7, 1);
      shock.style.opacity = ease(seg(p, .72, .86));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  })();

  // шапка
  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('is-scrolled', scrollY > 10), { passive: true });

  // стрелки ленты
  $$('.arrow').forEach(b => b.addEventListener('click', () => {
    const r = $('.reels'); r.scrollBy({ left: +b.dataset.dir * r.clientWidth * .8, behavior: 'smooth' });
  }));

  // просмотр
  const lb = $('.lb'), lv = $('video', lb);
  const close = () => { lv.pause(); lv.removeAttribute('src'); lv.load(); lb.hidden = true; };
  document.addEventListener('click', e => {
    const c = e.target.closest('.clip'); if (!c) return;
    const id = c.dataset.id;
    lv.onerror = () => { lv.onerror = null; lv.src = `assets/video/${id}_loop.mp4`; lv.play().catch(() => {}); };
    lv.poster = `assets/img/${id}_poster.webp`;
    lv.src = `assets/video/${id}.mp4`;
    $('.lb__title', lb).textContent = c.dataset.title;
    lb.hidden = false; lv.play().catch(() => {});
    $('.lb__x').focus();
  });
  $('.lb__x').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
}
