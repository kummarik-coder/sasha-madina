/* =========================================================
   Саша & Мадина — счётчик, появление, настроения, лайтбокс
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Сколько они вместе ---------- */

  var START = new Date(2025, 11, 14); // 14 декабря 2025, локальная дата

  function dayOnly(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function plural(n, one, few, many) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function monthsBetween(from, to) {
    var months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    var probe = new Date(from.getFullYear(), from.getMonth() + months, from.getDate());
    if (probe > to) {
      months -= 1;
      probe = new Date(from.getFullYear(), from.getMonth() + months, from.getDate());
    }
    return { months: Math.max(0, months), rest: Math.round((to - probe) / 86400000) };
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  (function countTogether() {
    var today = dayOnly(new Date());
    var start = dayOnly(START);
    var total = Math.round((today - start) / 86400000);

    if (total < 0) {
      setText('days-total', '0');
      setText('days-sub', 'всё только начинается');
      return;
    }

    var m = monthsBetween(start, today);

    setText('days-total', total.toLocaleString('ru-RU'));
    setText('days-sub', m.months + ' ' + plural(m.months, 'месяц', 'месяца', 'месяцев') +
      ' и ' + m.rest + ' ' + plural(m.rest, 'день', 'дня', 'дней') + ' · с 14 декабря 2025');

    setText('top-days', total.toLocaleString('ru-RU'));
    setText('foot-days', total.toLocaleString('ru-RU'));
    setText('foot-months', m.months);
    setText('foot-rest', m.rest);
  })();

  /* ---------- 2. Лепестки в первом экране ---------- */

  (function petals() {
    var host = document.getElementById('petals');
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var count = window.innerWidth < 640 ? 9 : 16;
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var size = 6 + Math.random() * 8;
      p.style.setProperty('--x', (Math.random() * 100).toFixed(2) + 'vw');
      p.style.setProperty('--size', size.toFixed(1) + 'px');
      p.style.setProperty('--drift', (Math.random() * 120 - 60).toFixed(0) + 'px');
      p.style.setProperty('--dur', (14 + Math.random() * 16).toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * 30).toFixed(1) + 's');
      p.style.opacity = (0.28 + Math.random() * 0.4).toFixed(2);
      frag.appendChild(p);
    }
    host.appendChild(frag);
  })();

  /* ---------- 3. Эквалайзер в карточке «диджея» ---------- */

  (function equalizer() {
    var eq = document.getElementById('eq');
    if (!eq) return;
    var pattern = [0.45, 0.8, 0.35, 0.95, 0.6, 0.75, 0.4, 1, 0.55, 0.85, 0.3, 0.7, 0.5, 0.9];
    var frag = document.createDocumentFragment();
    pattern.forEach(function (h, i) {
      var bar = document.createElement('span');
      bar.style.animationDelay = (-(i * 0.13)).toFixed(2) + 's';
      bar.style.animationDuration = (1.15 + (i % 5) * 0.18).toFixed(2) + 's';
      bar.style.height = Math.round(h * 100) + '%';
      frag.appendChild(bar);
    });
    eq.appendChild(frag);
  })();

  /* ---------- 4. Настроения ---------- */

  (function moods() {
    var section = document.getElementById('music');
    if (!section) return;

    var data = {
      tender: {
        label: 'нежность',
        track: 'плейлист на двоих',
        line: 'Тихий вечер, один плейлист на двоих — и больше ничего не нужно.'
      },
      vibe: {
        label: 'вайб',
        track: 'трек на репите',
        line: 'Трек на репите, разговоры до утра и ощущение, что всё правильно.'
      },
      home: {
        label: 'дом',
        track: 'как дома',
        line: 'Любимое место — рядом с любимым человеком. Всё остальное — декорации.'
      }
    };

    var buttons = section.querySelectorAll('[data-mood-btn]');
    var line = document.getElementById('mood-line');
    var track = document.getElementById('now-track');
    var nowMood = document.getElementById('now-mood');

    function apply(key) {
      var item = data[key];
      if (!item) return;

      section.setAttribute('data-mood', key);
      if (line) {
        line.style.opacity = '0';
        window.setTimeout(function () {
          line.textContent = item.line;
          line.style.opacity = '1';
        }, 160);
      }
      if (track) track.textContent = item.track;
      if (nowMood) nowMood.textContent = item.label;

      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mood-btn') === key));
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.getAttribute('data-mood-btn'));
      });
    });
  })();

  /* ---------- 5. Появление блоков при скролле ---------- */

  (function reveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- 6. Прогресс чтения + подсказка ---------- */

  (function scrollFx() {
    var bar = document.getElementById('progress');
    var hint = document.getElementById('hero-hint');
    var ticking = false;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      if (bar) bar.style.width = pct.toFixed(2) + '%';
      if (hint) hint.style.opacity = String(Math.max(0, 1 - window.scrollY / 320));
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- 7. Лайтбокс для фото ---------- */

  (function lightbox() {
    var dialog = document.getElementById('lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    var big = dialog.querySelector('img');
    var closeBtn = document.getElementById('lightbox-close');

    document.querySelectorAll('.photo img').forEach(function (img) {
      img.addEventListener('click', function () {
        if (!img.naturalWidth) return; // рамка без фото — не открываем пустой просмотр
        big.src = img.currentSrc || img.src;
        big.alt = img.alt || '';
        dialog.showModal();
      });
    });

    function close() {
      dialog.close();
      big.removeAttribute('src');
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) close();
    });
    dialog.addEventListener('cancel', function () {
      big.removeAttribute('src');
    });
  })();
})();
