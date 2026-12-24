(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Телефон и планшет: те же анимации, но их ведёт видеочип, а не скрипт, поэтому они не спорят с прокруткой. На компьютере false. Класс touch ставится в index.html */
  const phone = document.documentElement.classList.contains('touch');
  let lang = 'ru';

  /* Ответы: [слова для поиска, русский, английский, ссылка, подпись ссылки] */
  const ANSWERS = {
    best: [/лучш|главн|фрукт|fruit|хакатон|airi|best|hackathon/i,
      'FruitLens. Он находит и считает фрукты на фото, и с ним мы стали призёрами хакатона AIRI.',
      'FruitLens. It finds and counts fruit in photos, and it won us a prize at the AIRI hackathon.', '#fruitlens', 'Посмотреть проект', 'See the project'],
    skills: [/уме|навык|стек|язык|технолог|python|skill|stack|can you do|know/i,
      'Пишу на Python: агенты, работа с языковыми моделями, компьютерное зрение, бэкенд на FastAPI. На C делаю учебные лабораторные.',
      'I write Python: agents, language models, computer vision, FastAPI backends. I use C for my university labs.', '#skills', 'Подробнее', 'More on that'],
    wins: [/выигр|побед|приз|олимпиад|наград|диплом|won|win|award|olympiad/i,
      'НТО по ядерным технологиям, лично и с командой. А на Всероссийском турнире юных физиков стал лучшим докладчиком.',
      'The National Technology Olympiad in nuclear technologies, individually and with my team. I was also named best speaker at the All-Russian Young Physicists\' Tournament.', '#wins', 'Все победы', 'All wins'],
    hire: [/команд|стаж|работ|нанять|ваканс|связ|контакт|телеграм|написа|team|intern|hire|job|contact|telegram/i,
      'Давай обсудим. Напиши в телеграм, что делаете и кого ищете.',
      'Let\'s talk. Message me on Telegram about what you\'re building and who you need.', 'https://t.me/hecker27', 'Написать @hecker27', 'Message @hecker27'],
    agents: [/агент|нейро|llm|gpt|ready|(^|\s)ии(\s|$)|agent|\bai\b/i,
      'Сейчас это моя главная тема. В Get Ready пять агентов вместе помогают учить язык.',
      'That\'s my main interest right now. In Get Ready, five agents work together to help you learn a language.', '#getready', 'Посмотреть Get Ready', 'See Get Ready'],
    study: [/(^|\s)уч|кто ты|о себе|новосиб|who are you|about you|мифи|сунц|нгу|курс|универ|школ|stud|universit|school|mephi/i,
      'Первый курс МИФИ, программная инженерия ИИ, учусь на бюджете. До этого три года учился в СУНЦ НГУ.',
      'First year at MEPhI, AI software engineering, on a state-funded place. Before that I spent three years at SESC NSU.', '#path', 'Как я сюда пришёл', 'How I got here'],
    photo: [/фот|видео|снима|камер|photo|video|camera/i,
      'Да, снимаю и фото, и видео. Пара кадров есть внизу страницы.',
      'Yes, both photos and videos. There are a few shots at the bottom of the page.', '#photo', 'Показать кадры', 'Show me'],
    hello: [/привет|здравств|хай|(^|\s)ку(\s|$)|hello|hi\b|hey/i, 'Привет! Спроси про проекты, победы или стажировку.', 'Hi! Ask me about projects, wins or internships.'],
    none: [null, 'На это у меня нет готового ответа. Напиши в телеграм, отвечу сам.', 'I don\'t have an answer ready for that. Message me on Telegram and I\'ll reply myself.', 'https://t.me/hecker27', 'Написать @hecker27', 'Message @hecker27'],
  };
  const ORDER = ['wins', 'photo', 'hire', 'agents', 'study', 'skills', 'best', 'hello'];
  const log = $('#log'); let turn = 0;
  const bubble = (text, mine) => {
    const p = document.createElement('p');
    p.className = 'msg new' + (mine ? ' me-q' : ' late'); p.textContent = text; log.append(p); return p;
  };
  function ask(text, key) {
    key = key || ORDER.find(k => ANSWERS[k][0].test(text.replace(/[?!.,]/g, ' '))) || 'none';
    const en = lang === 'en', a = ANSWERS[key];
    log.classList.add('open'); log.replaceChildren(); bubble(text, true);
    const wait = calm ? 0 : 700, t = ++turn;
    if (wait) { const d = document.createElement('p'); d.className = 'msg new late typing'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i>'; log.append(d); }
    setTimeout(() => {
      if (t !== turn) return;
      $('.typing')?.remove(); const p = bubble(a[en ? 2 : 1]);
      if (a[3]) { const l = document.createElement('a'); l.href = a[3]; l.textContent = a[en ? 5 : 4]; p.append(' ', l); }
      if (!calm) $('#tile img').animate([{ translate: '0 0' }, { translate: '0 -5%', offset: .35 }, { translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)' });
    }, wait);
  }
  $$('#asks button').forEach(b => b.onclick = () => ask(b.textContent, b.dataset.q));
  $('#form').onsubmit = e => { e.preventDefault(); const q = $('#q'), v = q.value.trim(); if (v) { ask(v); q.value = ''; } else q.focus(); };

  /* Карусель */
  const reel = $('#reel'), slides = $$('.slide'), sec = $('#projects'); let cur = 0;
  let gap = 0; const step = () => phone && gap || (gap = slides[1].offsetLeft - slides[0].offsetLeft);
  const mark = i => {
    cur = i; $('#prev').disabled = !i; $('#next').disabled = i === slides.length - 1;
    $('#count').textContent = `${i + 1} ${lang === 'en' ? 'of' : 'из'} ${slides.length}`;
    slides.forEach((s, j) => { s.inert = j !== i; if (phone) { s.classList.toggle('left', j < i); s.classList.toggle('right', j > i); } });
  };
  const go = i => reel.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * step(), behavior: calm ? 'auto' : 'smooth' });
  reel.addEventListener('scroll', () => { const i = Math.round(reel.scrollLeft / step()); if (i !== cur && slides[i]) mark(i); }, { passive: true });
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
  reel.onkeydown = e => { if (e.target !== reel) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } };
  let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; gap = 0; reel.scrollTo({ left: cur * step(), behavior: 'instant' }); } });
  let from = null;
  reel.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.target.closest('a')) from = { x: e.clientX, l: reel.scrollLeft }; };
  addEventListener('pointermove', e => { if (from) { reel.classList.add('drag'); reel.scrollLeft = from.l - (e.clientX - from.x); } });
  addEventListener('pointerup', e => { if (!from) return; const d = e.clientX - from.x, i = Math.round(from.l / step()); from = null; const b = slides[i].getBoundingClientRect(), side = Math.abs(d) < 6 ? (e.clientX > b.right) - (e.clientX < b.left) : 0; go(side ? i + side : Math.abs(d) > 60 ? i - Math.sign(d) : i); setTimeout(() => reel.classList.remove('drag'), 450); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const i = slides.findIndex(s => '#' + s.id === a.getAttribute('href')), to = i < 0 ? $(a.getAttribute('href')) : sec;
    if (i < 0 && (!phone || a.matches('.skip'))) return;
    e.preventDefault();
    if (phone) { // далеко: сначала прыжок поближе, потом плавно, чтобы не мотать через весь сайт
      const d = to.getBoundingClientRect().top; if (Math.abs(d) > innerHeight * 2) scrollBy({ top: d - Math.sign(d) * innerHeight, behavior: 'instant' });
      history.pushState(null, '', a.getAttribute('href'));
    }
    to.scrollIntoView(); if (i >= 0) go(i);
  });

  /* Пиксельные буквы: собираются из точек, когда попадают на экран, и рассыпаются рядом с курсором */
  const REST = { w: 640, s: 6 }, NEAR = { w: 330, s: 8 }, OFF = -1e4;
  let groups = [], raf = 0, mx = OFF, my = OFF, gx = OFF, gy = OFF, moved = 0, prev = 0;
  const paint = c => { if (phone) return; c.el.style.fontVariationSettings = `'wght' ${(REST.w + (NEAR.w - REST.w) * c.p).toFixed(0)}, 'ELSH' ${(REST.s + (NEAR.s - REST.s) * c.p).toFixed(2)}, 'ELGR' 1`; };
  const wake = () => { if (!phone && !raf) raf = requestAnimationFrame(tick); };
  /* На телефоне буква двойная: снизу россыпь точек (::before), сверху сплошная. Меняется только прозрачность верхней */
  const letters = word => [...word].map(ch => {
    const i = document.createElement('i'); if (!phone) { i.textContent = ch; return i; }
    const s = document.createElement('span'); s.className = 'solid'; s.textContent = i.dataset.c = ch; i.append(s); return i;
  });
  const born = g => { g.box.classList.remove('raw'); g.cells.forEach(c => {
    const o = { duration: 620, delay: c.d, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.3,1)' };
    c.el.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], o); c.el.animate([{ transform: 'scale(.82)' }, { transform: 'none' }], { ...o, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }); };
  const crumble = (c, k, delay = 0) => c.el.firstChild.animate([{ opacity: 1 }, { opacity: 1 - k, offset: .3 }, { opacity: 1 }], { duration: 950, delay, easing: 'ease-in-out' });
  const near = new IntersectionObserver(es => es.forEach(e => {
    const g = groups.find(g => g.box === e.target); if (!g) return;
    g.on = e.isIntersecting; if (g.on && !g.born) { g.born = performance.now(); if (phone) born(g); } if (g.on) wake();
  }), { rootMargin: '0px 0px -12% 0px' });
  function split() {
    near.disconnect();
    groups = $$('.px, h2, .beats h3, .year h3').map((box, n) => {
      if (box.classList.contains('px')) box.replaceChildren(...letters(box.getAttribute(lang === 'en' ? 'data-px-en' : 'data-px')));
      else {
        const text = box.textContent; box.setAttribute('aria-label', text);
        box.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.append(...letters(w)); return i ? [' ', s] : [s]; }));
      }
      return { box, on: false, born: 0, cells: $$('i', box).map((el, i) => ({ el, p: calm ? 0 : 1, d: (i + (n === 1 ? 3 : 0)) * (n < 2 ? 70 : 35) })) };
    });
    groups.forEach(g => { g.cells.forEach(paint); if (!calm) { if (phone) g.box.classList.add('raw'); near.observe(g.box); } });
  }
  function tick(now) {
    raf = 0; let busy = false; const dt = Math.min(80, now - prev || 16); prev = now;
    for (const g of groups) {
      if (!g.on) continue;
      const boxes = g.cells.map(c => c.el.getBoundingClientRect());
      g.cells.forEach((c, i) => {
        if (now - g.born < c.d) { busy = true; return; }
        const r = boxes[i], x = r.left + r.width / 2, y = r.top + r.height / 2, reach = Math.max(180, r.width * 1.5);
        const far = Math.min(Math.hypot(mx - x, (my - y) * .8), Math.hypot(gx - x, (gy - y) * .5));
        const d = Math.max(0, 1 - far / reach) - c.p, glide = 1 - Math.exp(-dt / 140);
        if (Math.abs(d) > .004) { c.p += d * glide; paint(c); busy = true; }
      });
    }
    if (busy) wake();
  }
  if (!calm) {
    const hero = $('.hero');
    addEventListener('pointermove', e => {
      if (phone && e.pointerType !== 'mouse') return; // палец листает страницу, буквы отвечают на касание ниже
      mx = e.clientX; my = e.clientY; moved = performance.now(); wake();
      if (e.pointerType === 'mouse' && scrollY < innerHeight) {
        hero.style.setProperty('--lx', (mx / innerWidth - .5).toFixed(3)); hero.style.setProperty('--ly', (my / innerHeight - .5).toFixed(3));
      }
    }, { passive: true });
    document.addEventListener('pointerleave', e => { if (phone && e.pointerType !== 'mouse') return; mx = my = OFF; wake(); });
    if (phone) addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; mx = e.clientX; my = e.clientY; moved = performance.now(); kick();
      groups.forEach(g => { if (!g.on) return; const rs = g.cells.map(c => c.el.getBoundingClientRect()); rs.forEach((r, i) => {
        const far = Math.hypot(mx - r.left - r.width / 2, (my - r.top - r.height / 2) * .8), k = 1 - far / Math.max(180, r.width * 1.5); if (k > 0) crumble(g.cells[i], k, far * .6);
      }); });
    });
    const lift = e => { if (e.pointerType !== 'mouse') setTimeout(() => { mx = my = OFF; wake(); }, 400); };
    addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    /* пока никто не водит курсором, по имени три раза пробегает волна */
    let waves = 3;
    const wave = () => {
      if (!waves) return; setTimeout(wave, 6500);
      if (document.hidden || scrollY > innerHeight * .5 || performance.now() - moved < 4000) return;
      waves--; const t0 = performance.now(), r = hero.getBoundingClientRect();
      if (phone) { groups.slice(0, 2).forEach(g => { const rs = g.cells.map(c => c.el.getBoundingClientRect().left); g.cells.forEach((c, i) => crumble(c, .9, rs[i] / innerWidth * 1100)); }); return; }
      const run = now => { const k = (now - t0) / 1700; if (k > 1) { gx = gy = OFF; wake(); return; } gx = -200 + k * (innerWidth + 400); gy = r.top + r.height * .45; wake(); requestAnimationFrame(run); };
      requestAnimationFrame(run);
    };
    setTimeout(wave, 4500);
  }

  /* Рассказ о себе: портрет из точек перестраивается в новую фигуру на каждом шаге прокрутки */
  const FACE = '0000000000000011111111111111110000000000000000000000000000000001111111211111111121110000000000000000000000000000001111111111111111112111100000000000000000000000000001111112222111111111111111100000000000000000000000001111212111122221111111222110000000000000000000000001111222111112222212111112111100000000000000000000000111122222222211222121111112111000000000000000000000021112221221222111221222121111100000000000000000000011112222222221111111222222211111000000000000000000001222122121211221122212221221111100000000000000000000112222212221122122221112121111111000000000000000000011211111122221111121122212111111110000000000000000001111211211112111211111111112211111000000000000000000111111112211111121665544533411111110000000000000000011111112245566677776776666554212111000000000000000002112135567667777766666666666542211100000000000000000121234556666666666666566566555322121000000000000000012244555666655666666666665666542322200000000000000001223455655566777766666666666555322220000000000000000122455555567777777666666666655541222000000000000000012345544668888887788767765555555222210000000000000001234544666667778876556655333344542221000000000000000013433433357888889863322244332344222100000000000000001322431247889999998866899986434422210000000000000000121345689988889999999999999985442222000000000000000012379999998776778888664557888854222200000000000000000258987777765466676756221526787431136000000000000000027864322467356665676753365568754148840000000000000002683482257536776558878898777765428875000000000000000266456467844777665478999877776652876600000000000000036557899963568767655678887777665268850000000000000004556788974546775676677777777766534895000000000000000555566765553677657777778888876653889500000000000000055656666664477875688778888887764386740000000000000004566677666268987546988888888776446460000000000000000266667777538999975479988888877645787000000000000000006666777735999999876999988887654588500000000000000000576677784889998688799998887765469870000000000000000027667789786888888789999887766543450000000000000000000566778987678998678889988776655000000000000000000000046667877656998765567887776665600000000000000000000002566666544565567776678776666560000000000000000000000046665545678888899877787666655000000000000000000000003665555788888668989888766665500000000000000000000000056556797444345557999766666550000000000000000000000004556878656777766899876666655000000000000000000000000255687756777888999887666664600000000000000000000000005567887878899999888765665560000000000000000000000000257788889878899988876665556000000000000000000000000004678888988899888887556556600000000000000000000000000357778888888888788656655660000000000000000000000000005677788888888877765555666000000000000000000000000000456678788988987666655666630000000000000000000000000045567878898888866665566654000000000000000000000000000655787888888887665666666500000000000000000000000000055467888888898766676776550000000000000000000000000005655788788888766677777655400000000000000000000000000566567888888776787777765560000000000', FW = 52, FH = 58;
  const C = { white: '#fbfdff', hot: '#ff4f14', sky: '#cfe0f5', star: '#ffc928', red: '#ff5a4a', green: '#3fd49a', blue: '#7fb2ff' }, PALETTE = Object.values(C);
  const face = [...FACE].flatMap((c, n) => {
    if (c === '0') return []; const y = n / FW | 0, v = +c, dark = v < 3 && y < 25, fade = Math.min(1, (FH + 1 - y) / 12);
    return [[(n % FW + .5 - FW / 2) / FH, (y + .5) / FH - .5, (dark ? .3 : .1 + v / 9 * .43) * fade / FH, PALETTE.indexOf(dark ? C.hot : C.white)]];
  });
  const G = 40;
  function shape(draw) {
    const cv = document.createElement('canvas'); cv.width = cv.height = G * 8; const x = cv.getContext('2d', { willReadFrequently: true });
    x.scale(8, 8); x.lineCap = x.lineJoin = 'round'; draw(x);
    const px = x.getImageData(0, 0, G * 8, G * 8).data, rgb = PALETTE.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), out = [];
    for (let b = 0; b < G; b++) for (let a = 0; a < G; a++) {
      const o = ((b * 8 + 4) * G * 8 + a * 8 + 4) * 4; if (px[o + 3] < 128) continue;
      let best = 0, dist = 1e9; rgb.forEach((c, i) => { const d = Math.abs(c[0] - px[o]) + Math.abs(c[1] - px[o + 1]) + Math.abs(c[2] - px[o + 2]); if (d < dist) { dist = d; best = i; } });
      out.push([(a + .5) / G - .5, (b + .5) / G - .5, .41 / G, best]);
    }
    return out;
  }
  const line = (x, c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  const disc = (x, c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const SHAPES = [
    x => { x.translate(20, 20); for (let i = 0; i < 6; i++) { line(x, C.sky, 2.2, [0, 0], [0, -18]); line(x, C.white, 2, [-4.5, -15.5], [0, -10.5], [4.5, -15.5]); line(x, C.blue, 2, [-3.5, -8.5], [0, -5], [3.5, -8.5]); x.rotate(Math.PI / 3); } },
    x => { x.translate(20, 20); [C.white, C.sky, C.blue].forEach(c => { x.strokeStyle = c; x.lineWidth = 1.7; x.beginPath(); x.ellipse(0, 0, 18.5, 7, 0, 0, 7); x.stroke(); x.rotate(Math.PI / 3); }); disc(x, C.hot, 0, 0, 4); disc(x, C.star, 18, 0, 2); disc(x, C.star, -9, 15.6, 2); disc(x, C.star, -9, -15.6, 2); },
    x => { x.strokeStyle = C.star; x.lineWidth = 2.6; x.beginPath(); x.ellipse(9.5, 11, 5, 6, 0, 0, 7); x.ellipse(30.5, 11, 5, 6, 0, 0, 7); x.stroke(); x.fillStyle = C.star; x.beginPath(); x.moveTo(9, 3); x.lineTo(31, 3); x.bezierCurveTo(31, 17, 27, 23, 20, 24); x.bezierCurveTo(13, 23, 9, 17, 9, 3); x.fill(); x.fillRect(18, 23, 4, 7); x.fillRect(13, 30, 14, 3); x.fillStyle = C.hot; x.fillRect(10, 33, 20, 5); x.clearRect(18.5, 8, 3, 10); x.clearRect(16.5, 9.5, 3, 2.5); },
    x => { x.fillStyle = C.white; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const w = lang === 'en' ? ['ME', 'PhI'] : ['МИ', 'ФИ']; w.forEach((t, i) => { x.font = '700 25px Handjet'; x.font = `700 ${25 * 34 / Math.max(20, x.measureText(t).width)}px Handjet`; x.fillStyle = i ? C.hot : C.white; const m = x.measureText(t), k = 17 / m.actualBoundingBoxAscent; x.save(); x.translate(20, i ? 38.5 : 18.5); x.scale(1, k); x.fillText(t, 0, 0); x.restore(); }); },
    x => { x.fillStyle = C.red; x.beginPath(); x.moveTo(20, 13); x.bezierCurveTo(28, 7, 38, 12, 37, 22); x.bezierCurveTo(36, 32, 28, 41, 20, 37); x.bezierCurveTo(12, 41, 4, 32, 3, 22); x.bezierCurveTo(2, 12, 12, 7, 20, 13); x.fill(); line(x, C.white, 2, [20, 12], [20.5, 7], [22, 3]); x.fillStyle = C.green; x.beginPath(); x.ellipse(28, 5, 6, 3, -.35, 0, 7); x.fill(); line(x, C.white, 2, [9, 18], [8, 22], [9, 27]); },
    x => { x.fillStyle = C.white; x.beginPath(); x.roundRect(2, 10, 36, 25, 4); x.fill(); x.fillRect(13, 5, 14, 7); disc(x, C.blue, 20, 23, 9.5); disc(x, C.hot, 20, 23, 5.5); disc(x, C.star, 32.5, 15, 1.8); },
  ];
  const cv = $('#dots'), ctx = cv.getContext('2d'), scene = $('#path'), beats = $$('#beats > li'), texts = beats.map(b => b.firstElementChild);
  let stir = 0; const awake = () => { stir = performance.now(); };
  let figs = [], dots = [], at = 0, live = false, frame = 0, last = 0, W = 0, H = 0, S = 0, cx = 0, cy = 0, small = false;
  const swirl = pts => [...pts].sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]) || a[0] - b[0]);
  function build() {
    const all = [face, ...SHAPES.map(shape)].map(swirl), n = Math.max(...all.map(a => a.length));
    figs = all.map(a => Array.from({ length: n }, (_, i) => a[Math.floor(i * a.length / n)]));
    if (dots.length !== n) dots = Array.from({ length: n }, () => ({ d: Math.random(), c: (Math.random() - .5) * .5, ox: 0, oy: 0 }));
  }
  function fit() {
    const r = cv.getBoundingClientRect(), k = Math.min(phone ? 1.75 : 2, devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = W * k; cv.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0); small = W <= 860;
    S = small ? Math.min(W * .84, H * .5) : Math.min(W * .44, H * .8); cx = small ? W / 2 : W * .71; cy = small ? H * .33 : H / 2;
  }
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  function draw(now) {
    frame = 0; if (!figs.length) return;
    /* телефон: в покое 30 кадров вместо 60, а через 8 секунд без касаний точки замирают */
    const rest = phone ? now - stir : 0; if (rest > 700 && now - last < 30) { frame = requestAnimationFrame(draw); return; }
    const sway = phone ? Math.max(0, Math.min(1, (8000 - rest) / 1500)) : 1;
    const top = scene.getBoundingClientRect().top, bh = beats[0].offsetHeight || 1, want = Math.max(0, Math.min(figs.length - 1, -top / bh));
    const glide = 1 - Math.exp(-Math.min(80, now - last) / 95); last = now;
    at = calm || Math.abs(want - at) > 1.5 ? want : at + (want - at) * glide;
    const box = cv.getBoundingClientRect(), px = mx - box.left, py = my - box.top;
    texts.forEach((t, i) => { const off = i - -top / bh; if (phone) { const on = calm || off < .65 && off > -.2; if (t.o !== on) t.classList.toggle('off', !(t.o = on)); return; } const o = calm ? 1 : Math.max(0, Math.min(1, off > 0 ? 1.9 - off * 2.2 : 1.7 + off * (small ? 4.4 : 2.6))).toFixed(3); if (t.o !== o) t.style.opacity = t.o = o; });
    const n = Math.min(figs.length - 2, Math.floor(at)), f = Math.max(0, Math.min(1, (at - n - .28) / .5)), A = figs[n], B = figs[n + 1], paths = PALETTE.map(() => new Path2D());
    dots.forEach((d, i) => {
      const a = A[i], b = B[i]; if (phone && i && (f === 0 ? a === A[i - 1] : f === 1 ? b === B[i - 1] : a === A[i - 1] && b === B[i - 1])) return; // совпавшие точки не рисуем дважды
      const q = calm ? +(f > .5) : ease(Math.max(0, Math.min(1, f * 1.7 - d.d * .7))), arc = Math.sin(q * Math.PI), dx = b[0] - a[0], dy = b[1] - a[1];
      let x = a[0] + dx * q - (dy + .25) * arc * d.c, y = a[1] + dy * q + (dx + .25) * arc * d.c;
      if (!calm) y += Math.sin(now / 900 + x * 7) * .0045 * sway;
      x = cx + x * S; y = cy + y * S;
      const far = Math.hypot(x - px, y - py), push = !calm && far < 110 ? (110 - far) * .45 / (far || 1) : 0;
      d.ox += ((x - px) * push - d.ox) * glide; d.oy += ((y - py) * push - d.oy) * glide;
      const r = (a[2] + (b[2] - a[2]) * q) * (1 - arc * .4) * S, p = paths[q < .5 ? a[3] : b[3]]; x += d.ox; y += d.oy;
      p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832);
    });
    ctx.clearRect(0, 0, W, H); paths.forEach((p, i) => { ctx.fillStyle = PALETTE[i]; ctx.fill(p); });
    if (live && !calm && rest < 8000) frame = requestAnimationFrame(draw);
  }
  const kick = () => { awake(); if (live && !frame) frame = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; kick(); }, { rootMargin: '10% 0px' }).observe(scene);
  addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(() => { fit(); kick(); }).observe(cv);
  document.fonts.load('700 25px Handjet', 'МИФИMEPhI').then(() => { build(); kick(); });

  /* Живые примеры: проигрываются, когда попадают на экран, и по кнопке */
  const play = el => { el.classList.remove('run', 'wait'); void el.offsetWidth; el.classList.add('run'); };
  $$('[data-play]').forEach(b => b.onclick = () => play($('#' + b.dataset.play)));

  const PICS = Object.fromEntries(['scan-1', 'scan-2', 'scan-3', 'fruit-trick', 'fruit-dark', 'fruit-light'].map(n => [n, phone && n[0] === 'f' ? `img/m/${n}.webp` : `img/${n}.jpg`]));
  /* Чтение с картинки: настоящие тестовые картинки Get Ready и то, что прочитала модель */
  const READS = ['If you ____ (be) tired, you should rest.', 'If she ___ (not / call) me, I will go to the cinema alone.', 'She is ___ best student in our class.'];
  const read = $('#read'), words = $('#words'); let page = 0;
  const reading = n => {
    page = n; $('img', read).src = PICS[`scan-${n + 1}`];
    words.setAttribute('aria-label', READS[n]);
    words.replaceChildren(...READS[n].split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i); return i ? [' ', s] : [s]; }));
    if (!calm) play(read);
  };
  $('#more').onclick = () => reading((page + 1) % READS.length);

  /* FruitLens: рамки посчитаны весами weights/best.pt, порог 0,54; числа в процентах от кадра: x, y, ширина, высота */
  const FRUIT = {
    trick: { boxes: [[12.4, 48.2, 19.8, 26.1], [34.1, 50.2, 18.1, 24.6], [72.0, 46.3, 24.1, 31.2]],
      ru: ['3 яблока', 'Третий слева помидор. Модель его не тронула.', 'Три яблока и помидор на подоконнике'], en: ['3 apples', 'The third one from the left is a tomato. The model left it alone.', 'Three apples and a tomato on a windowsill'] },
    dark: { boxes: [[15.6, 25.7, 27.8, 33.1], [19.5, 29.5, 49.8, 68.4], [33.6, 5.3, 29.1, 30.0], [53.3, 18.7, 30.8, 41.0], [59.5, 2.1, 26.4, 29.7]],
      ru: ['5 яблок', 'Почти без света, и всё равно нашлись все пять.', 'Пять яблок почти в полной темноте'], en: ['5 apples', 'Almost no light, and it still found all five.', 'Five apples in near darkness'] },
    light: { boxes: [[13.8, 22.4, 27.0, 31.6], [8.8, 44.0, 40.2, 54.4], [33.7, 1.5, 27.4, 37.2], [44.9, 26.4, 28.5, 39.2], [58.7, 1.4, 27.1, 35.5]],
      ru: ['5 яблок', 'Те же пять яблок при свете.', 'Пять яблок на старом стуле'], en: ['5 apples', 'The same five apples in good light.', 'Five apples on an old chair'] },
  };
  const scan = $('#scan'), curtain = $('#curtain'), marks = $('#boxes'), found = $('#found'); let auto = 0, shot = 'trick', ride = null;
  const halt = () => { cancelAnimationFrame(auto); ride?.cancel(); ride = null; };
  const shift = v => {
    if (!ride) scan.style.setProperty('--x', v); let n = 0;
    [...marks.children].forEach((el, i) => { const [x, , w] = FRUIT[shot].boxes[i], on = v >= x + w / 2; el.classList.toggle('on', on); n += on; });
    const s = found.textContent; if (s === '' + n) return; found.textContent = n; if (!calm) found.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  };
  const sweep = () => {
    halt(); shift(0); const t0 = performance.now();
    if (phone) ride = $('.line', scan).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: 2100, delay: 350, fill: 'both' });
    const go = now => { const v = Math.min(1, Math.max(0, now - t0 - 350) / 2100) * 100; if (v === 100) halt(); if (!ride) curtain.value = v; shift(v); auto = v < 100 ? requestAnimationFrame(go) : 0; };
    auto = requestAnimationFrame(go);
  };
  const caption = () => { const f = FRUIT[shot], [total, hint, alt] = f[lang]; $('#hint').textContent = hint; $('#fruit').alt = alt; curtain.setAttribute('aria-valuetext', total); };
  const pick = key => {
    shot = key; $('#fruit').src = PICS['fruit-' + key]; $$('#picks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.shot === key));
    marks.replaceChildren(...FRUIT[key].boxes.map(([x, y, w, h]) => { const i = document.createElement('i'); i.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; return i; }));
    caption(); calm ? shift(100) : sweep();
  };
  $$('#picks button').forEach(b => b.onclick = () => pick(b.dataset.shot));
  curtain.oninput = () => { halt(); shift(+curtain.value); };
  /* Телефон: шторку можно вести пальцем по любому месту фото, вертикальный жест листает страницу */
  let grab = null;
  const slide = e => { const r = scan.getBoundingClientRect(), v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)); halt(); curtain.value = v; shift(v); };
  scan.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') grab = { x: e.clientX, on: false }; });
  scan.addEventListener('pointermove', e => { if (!grab) return; if (!grab.on && Math.abs(e.clientX - grab.x) > 6) { grab.on = true; scan.setPointerCapture(e.pointerId); } if (grab.on) slide(e); });
  scan.addEventListener('pointerup', e => { if (grab) slide(e); grab = null; });
  scan.addEventListener('pointercancel', () => { grab = null; });
  if (phone) {
    /* Нижнее меню: стоит на месте всё время между обложкой и контактами, прячется, пока печатают вопрос */
    const dock = $('#dock'), hide = { hero: true, end: false, typing: false };
    const set = (k, v) => { hide[k] = v; const on = !hide.hero && !hide.end && !hide.typing; dock.inert = !on; dock.classList.toggle('on', on); };
    new IntersectionObserver(([e]) => set('hero', e.isIntersecting), { rootMargin: '-30% 0px 100% 0px' }).observe($('.hero'));
    new IntersectionObserver(([e]) => set('end', e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -25% 0px' }).observe($('#contact'));
    $('#q').addEventListener('focus', () => set('typing', true)); $('#q').addEventListener('blur', () => set('typing', false));
    const here = new IntersectionObserver(es => es.forEach(e => { const a = $(`a[href="#${e.target.id}"]`, dock); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -55% 0px' });
    ['#projects', '#path', '#wins'].forEach(s => here.observe($(s)));

    /* Появление блоков: на компьютере оно привязано к прокрутке, здесь запускается один раз при входе снизу.
       Назад сбрасывается, только когда блок снова ушёл под нижний край */
    if (!calm) {
      const enter = new IntersectionObserver(es => es.forEach(e => {
        const el = e.target.matches('.edge') ? e.target.parentElement : e.target;
        if (e.isIntersecting) el.classList.add('in'); else if (e.boundingClientRect.top > innerHeight / 2) el.classList.remove('in');
      }), { rootMargin: '0px 0px -7% 0px' });
      $$('.tile, .team, .frames figure').forEach(el => enter.observe(el));
      $$('.dotty').forEach(el => { const i = document.createElement('i'); i.className = 'edge'; i.setAttribute('aria-hidden', 'true'); el.append(i); enter.observe(i); });
    }
  }

  /* Пример проигрывается каждый раз, когда к нему возвращаются. Карточки накрывают друг друга,
     поэтому считаем открытую часть: до края экрана или до верха следующей карточки */
  if (!calm) {
    const labs = $$('.lab'), demos = labs.map(l => ({ el: $('.demo', l), ready: true })); let due = 0;
    const rewind = el => { if (el === scan) { halt(); curtain.value = 0; shift(0); } else { el.classList.remove('run'); el.classList.add('wait'); } };
    const check = () => {
      due = 0; const tops = labs.map(l => l.getBoundingClientRect().top);
      demos.forEach((d, i) => {
        const r = d.el.getBoundingClientRect(), open = (Math.min(r.bottom, innerHeight, tops[i + 1] ?? Infinity) - Math.max(r.top, 0)) / r.height;
        if (open <= 0 && !d.ready) { d.ready = true; rewind(d.el); }
        else if (open > .4 && d.ready) { d.ready = false; d.el === scan ? sweep() : play(d.el); }
      });
    };
    const plan = () => { if (!due) due = requestAnimationFrame(check); };
    addEventListener('scroll', plan, { passive: true }); addEventListener('resize', plan);
    setTimeout(() => { demos.forEach(d => rewind(d.el)); plan(); });
  }

  /* Язык */
  const MAP = [['data-en', null], ['data-en-alt', 'alt'], ['data-en-aria', 'aria-label'], ['data-en-ph', 'placeholder']];
  const items = MAP.flatMap(([d, at]) => $$(`[${d}]`).map(el => ({ el, at, en: el.getAttribute(d), ru: at ? el.getAttribute(at) : el.textContent })));
  const titles = { ru: document.title, en: 'Mark Voronov: AI agents, computer vision, hackathons' };
  function setLang(l) {
    lang = l; document.documentElement.lang = l; document.title = titles[l];
    items.forEach(i => i.at ? i.el.setAttribute(i.at, i[l]) : i.el.textContent = i[l]);
    const b = $('#lang'); b.textContent = l === 'en' ? 'Русский' : 'English'; b.lang = l === 'en' ? 'ru' : 'en';
    turn++; if ($('.msg.me-q')) { const m = items.find(i => i.el.classList.contains('msg')); m.el.textContent = m[l]; log.replaceChildren(m.el); }
    split(); mark(cur); caption(); if (figs.length) { build(); kick(); } try { localStorage.setItem('lang', l); } catch {}
  }
  $('#lang').onclick = () => setLang(lang === 'ru' ? 'en' : 'ru');
  let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
  const want = new URLSearchParams(location.search).get('lang') || saved;
  setLang(want === 'en' ? 'en' : 'ru');
  reading(0); pick('trick');
})();
