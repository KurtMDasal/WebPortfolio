{
const $ = id => document.getElementById(id);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

document.querySelectorAll('.pre').forEach(e => e.remove());

/* Work carousel ---------------------------------------------- */
const reel = $('reel');
const cards = WORK.filter(w => w.tall).map(w => {
  const li = el('li');
  const b = el('button');
  b.type = 'button';
  b.setAttribute('aria-label', `Play ${w.title}, ${clock(w.secs)}`);
  const img = el('img');
  img.fetchPriority = 'low';
  img.src = `assets/poster/${w.id}.webp`;
  img.alt = '';
  const v = el('video');
  v.muted = v.loop = v.playsInline = true;
  v.preload = 'none';
  v.dataset.src = `assets/preview/${w.id}.mp4`;
  v.onplaying = () => v.classList.add('on');
  b.append(img, v, el('span', 'len', clock(w.secs)));
  li.append(b);
  reel.append(li);
  const c = { li, b, v, w };
  b.onclick = () => openPlayer(w.id);
  b.onfocus = () => { if (b.matches(':focus-visible')) go(c); };
  return c;
});
let list = cards, current = cards[2];

/* Long-form grid ---------------------------------------------- */
for (const w of WORK.filter(w => !w.tall)) {
  const li = el('li');
  const b = el('button');
  b.type = 'button';
  b.onclick = () => openPlayer(w.id);
  const shot = el('span', 'shot');
  const img = el('img');
  img.src = `assets/poster/${w.id}.webp`;
  img.alt = '';
  img.loading = 'lazy';
  const v = el('video');
  v.muted = v.loop = v.playsInline = true;
  v.preload = 'none';
  v.dataset.src = `assets/preview/${w.id}.mp4`;
  v.onplaying = () => v.classList.add('on');
  shot.append(img, v, el('span', 'len', clock(w.secs)));
  const cap = el('span', 'cap');
  cap.append(el('strong', '', w.title), el('span', '', w.note));
  b.append(shot, cap);
  li.append(b);
  $('wide').append(li);
}

function go(c, smooth = true) {
  reel.scrollTo({ left: c.li.offsetLeft + c.li.offsetWidth / 2 - reel.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'instant' });
}
/* Cards turn away from the middle; the middle one is the current edit */
function turn() {
  const mid = reel.scrollLeft + reel.clientWidth / 2;
  let best = Infinity;
  for (const c of list) {
    const off = c.li.offsetLeft + c.li.offsetWidth / 2 - mid;
    if (Math.abs(off) < best) { best = Math.abs(off); current = c; }
    const d = Math.max(-1, Math.min(1, off / (reel.clientWidth * .55)));
    c.b.style.transform = calm ? '' : `translateX(var(--shift, 0)) perspective(1100px) rotateY(${-d * 38}deg) scale(${1 - Math.abs(d) * .16})`;
  }
  for (const c of cards) c.li.classList.toggle('mid', c === current);
  const n = String(list.indexOf(current) + 1).padStart(2, '0');
  if ($('num').textContent !== n || $('nowt').textContent !== current.w.title) {
    $('num').textContent = n;
    $('nowt').textContent = current.w.title;
    $('nown').textContent = current.w.note;
    sync();
  }
}
reel.addEventListener('scroll', () => requestAnimationFrame(turn), { passive: true });
const step = n => go(list[Math.max(0, Math.min(list.length - 1, list.indexOf(current) + n))]);
$('back').onclick = () => step(-1);
$('fwd').onclick = () => step(1);
reel.onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  step(e.key === 'ArrowLeft' ? -1 : 1);
};
const filters = document.querySelectorAll('[data-for]');
for (const f of filters) f.onclick = () => {
  for (const x of filters) x.setAttribute('aria-pressed', x === f);
  const who = f.dataset.for;
  list = cards.filter(c => {
    const keep = who === 'all' || c.w.who === who;
    c.li.hidden = !keep;
    return keep;
  });
  go(list[Math.min(1, list.length - 1)], false);
  turn();
};

/* Silent loops: load and play only while on screen ----------- */
const loops = [...document.querySelectorAll('.montage, .long video, .reel video')];
const seen = new Set();
let paused = calm || !!navigator.connection?.saveData;
/* Text, font and pictures come first. Videos wait until the page has loaded */
let loaded = document.readyState === 'complete';
if (!loaded) addEventListener('load', () => { loaded = true; sync(); }, { once: true });
function sync() {
  $('toggle').textContent = paused ? 'Play motion' : 'Pause motion';
  $('page').classList.toggle('still', paused);
  for (const v of loops) {
    /* In the carousel only the middle clip plays, which keeps scrolling light */
    const wanted = !v.closest('.reel') || v === current.v;
    if (loaded && !paused && wanted && seen.has(v) && !$('player').open) {
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v.pause();
  }
}
const watch = new IntersectionObserver(es => {
  for (const e of es) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
  sync();
}, { threshold: .2 });
loops.forEach(v => watch.observe(v));
$('toggle').onclick = () => { paused = !paused; sync(); };

/* The line: one path down the whole page, drawn as you scroll.
   Each section shows its own slice of it in its own color. ---- */
const page = $('page');
const NS = 'http://www.w3.org/2000/svg';
const slices = [...page.querySelectorAll('[data-ink]')].map(sec => {
  const svg = document.createElementNS(NS, 'svg');
  const path = document.createElementNS(NS, 'path');
  svg.setAttribute('class', 'thread');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(path);
  sec.prepend(svg);
  return { sec, path, top: 0, end: 0 };
});
const marks = [...document.querySelectorAll('.work .hot, .promise .hot')].map(el => ({ el, y: 0 }));
const shorts3 = [...document.querySelectorAll('.month b')].slice(1);
let cardsY = 0;
let total = 0, reach = [], drawn = 0, target = 0;

function box(e) {
  /* Layout position, so motion transforms never bend the line */
  let x = 0, y = 0;
  const w = e.offsetWidth, h = e.offsetHeight;
  for (let n = e; n && n !== page; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w, h, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 };
}
function loop(P, cx, cy, rx, ry, from, turns) {
  const n = Math.ceil(Math.abs(turns) * 16);
  for (let i = 0; i <= n; i++) {
    const a = (from + 360 * turns * i / n) * Math.PI / 180;
    P.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
}
function route() {
  const W = page.clientWidth, P = [], small = W < 900;
  const h1 = box(document.querySelector('h1')), pill = box($('pill')), l2 = box($('l2')), work = box($('work'));
  if (small) {
    /* On phones the headline fills the width, so the line keeps to the edge and CSS rings the clip */
    P.push([W * .62, h1.y - 16], [W - 26, h1.y + 6], [W - 10, pill.cy]);
  } else {
    P.push([h1.x + 4, h1.y - 26], [h1.x + pill.x * .3, h1.y - 20]);
    loop(P, pill.cx, pill.cy, pill.w / 2 + 24, pill.h / 2 + 16, 250, 1.36);
  }
  if (!small && W - l2.r > 160) {
    loop(P, l2.r + 110, l2.cy, 44, 28, -90, 1.2);
    P.push([l2.r + 190, l2.b + 60]);
  }
  const cue = box($('go')), form = box($('brief'));
  if (small) P.push([W - 8, h1.b + 40], [W - 10, work.y - 30], [W * .95, work.y + 40]);
  else P.push([cue.x - 28, cue.y - 40], [cue.x - 28, work.y - 24], [W * .93, work.y + 90]);
  const w2 = box($('w2')), reelb = box(reel), srv = box($('services')), lng = box($('long'));
  if (small) P.push([W - 8, w2.b], [W - 8, reelb.b], [W - 8, lng.b], [W - 8, srv.y + 40]);
  else {
    loop(P, w2.r + 110, w2.cy, 48, 30, 90, 1);
    P.push([w2.cx, w2.b + 16], [W * .04, reelb.y + reelb.h * .4], [W * .5, reelb.b - 20], [W * .58, reelb.b + 70], [W * .72, lng.y + 60]);
    const g2 = box($('g2')), wide = box($('wide'));
    loop(P, Math.max(W * .72, g2.r + 80), g2.cy - 20, 52, 32, -40, 1.35);
    P.push([W * .5, wide.y + 10], [W * .5, wide.cy], [W * .5, wide.b - 6]);
    const pr = box($('promise')), two = box(document.querySelectorAll('.deal li')[1]), fan = box($('fan')), pf = box($('proof')), of = box($('offer'));
    P.push([W * .62, pr.y - 30], [W * .9, pf.y + 10], [W * .93, fan.y + 60], [W * .84, fan.b - 40], [W * .5, fan.b + 34], [two.x - 34, two.y + 10], [two.x - 34, pr.b - 60], [W * .25, of.y + 34], [W * .06, of.y + 58], [18, of.y + 130], [18, of.cy], [18, of.b - 110], [W * .1, of.b - 34], [W * .3, srv.y + 14]);
  }
  const o = box($('oval')), prc = box($('process'));
  const items = document.querySelectorAll('.process li');
  if (!small) {
    P.push([o.cx - o.w * .3, o.y - 12]);
    loop(P, o.cx, o.cy, o.w / 2, o.h / 2, -90, 1.5);
    P.push([o.cx - o.w * .22, o.b + 34]);
  }
  else {
    const s = document.querySelectorAll('.side li');
    P.push([W - 8, box(s[0]).y - 70], [W * .5, box(s[0]).y - 24]);
    for (const li of s) { const b = box(li); P.push([b.x - 26, b.y + 16]); }
  }
  P.push(small ? [6, prc.y + 60] : [W * .5, prc.y + 60]);
  if (small) P.push([6, box(items[0]).y - 40]);
  for (const li of items) {
    const b = box(li), x = small ? b.x + 20 : b.x - 40, y = b.y + (small ? 30 : 40), k = small ? 8 : 14;
    P.push([x, y - 44]);
    loop(P, x - k, y, k, k, 0, 1);
    P.push([x, y + 44]);
  }
  const con = box($('contact')), mail = box($('mail'));
  const t = box(document.querySelector('.touch'));
  if (small) P.push([6, t.y - 30], [6, t.b + 8], [W - 7, con.y - 6], [W - 7, mail.y - 60], [W * .7, mail.y - 16]);
  else P.push([W * .56, con.y - 40], [form.x - 44, con.y + 190], [form.x - 44, mail.y - 40]);
  loop(P, mail.cx, mail.cy, mail.w / 2 + 16, mail.h / 2 + 13, small ? -60 : 215, small ? -1.1 : 1.1);

  /* Smooth curve through the points */
  let d = `M${P[0]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
    /* Handles scale with the distance to the next point, so tight loops stay round */
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const k1 = len / 3 / (Math.hypot(b[0] - a[0], b[1] - a[1]) + len);
    const k2 = len / 3 / (Math.hypot(e[0] - c[0], e[1] - c[1]) + len);
    d += `C${b[0] + (c[0] - a[0]) * k1},${b[1] + (c[1] - a[1]) * k1} ${c[0] - (e[0] - b[0]) * k2},${c[1] - (e[1] - b[1]) * k2} ${c}`;
  }
  for (const s of slices) {
    s.path.setAttribute('d', d);
    const b = box(s.sec);
    s.top = b.y;
    s.end = b.b;
    s.path.setAttribute('transform', `translate(0 ${-b.y})`);
  }
  for (const m of marks) m.y = box(m.el).y;
  cardsY = box($('month')).y;
  total = slices[0].path.getTotalLength();
  /* How far the line has gone by the time it reaches each height */
  reach = [];
  let low = -1;
  for (let i = 0; i <= 300; i++) {
    const l = total * i / 300, y = slices[0].path.getPointAtLength(l).y;
    if (y > low) low = y;
    reach.push(low);
  }
  for (const s of slices) s.path.style.strokeDasharray = total;
  aim();
  paint();
}
function aim() {
  const y = scrollY + innerHeight * (scrollY < 40 ? .62 : .72);
  const end = scrollY + innerHeight > document.documentElement.scrollHeight - 80;
  let i = reach.findIndex(r => r > y);
  if (i < 0 || end) i = 300;
  target = calm ? total : total * i / 300;
  move();
}
/* Only the sections on screen are redrawn */
const onScreen = s => s.end > scrollY - 100 && s.top < scrollY + innerHeight + 100;
const paint = () => { for (const s of slices) if (onScreen(s)) s.path.style.strokeDashoffset = total - drawn; };

/* Movement tied to scroll position ---------------------------- */
const hero = $('top'), tall = document.querySelector('.run img');
const run = document.querySelector('.run'), big = document.querySelector('.big');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function move() {
  if (calm) return;
  /* Highlighter: starts once the words are properly in view, never before the first scroll */
  for (const m of marks) {
    const start = Math.min(innerHeight * .78, m.y - 60), at = m.y - scrollY;
    m.el.style.setProperty('--mark', clamp((start - at) / (innerHeight * .34)).toFixed(4));
  }
  /* Three shorts: the second card fills, then the third */
  const on = (innerHeight * .64 - (cardsY - scrollY)) / (innerHeight * .22);
  shorts3.forEach((c, i) => c.style.setProperty('--fill', clamp(on - i).toFixed(4)));
  const y = scrollY, vh = innerHeight, [h, w, , , , , p, c] = slices;
  if (y < h.end) {
    /* The hero drifts back while the work slides over it */
    hero.style.transform = `translate3d(0,${y * .32}px,0)`;
  }
  if (onScreen(w)) reel.style.setProperty('--shift', (1 - clamp((y + vh - w.top) / vh)) * 22 + 'vw');
  if (onScreen(p)) tall.style.transform = `scale(1.14) translate3d(0,${5 - clamp((y + vh - p.top - run.offsetTop) / (p.end - p.top)) * 10}%,0)`;
  if (onScreen(c)) {
    big.style.transform = `translate3d(0,${clamp((c.end - y - vh) / (vh * .6)) * 45}%,0)`;
  }
}

/* Momentum for wheel and trackpad. Touch keeps its native feel */
const lenis = calm || !window.Lenis ? null : new Lenis({ lerp: .09, wheelMultiplier: 1, anchors: { duration: 1.4 } });
let lastY = -1;
function frame(t) {
  lenis?.raf(t);
  if (cursor.classList.contains('on')) follow();
  spin(t);
  if (scrollY !== lastY) { lastY = scrollY; aim(); }
  const gap = target - drawn;
  if (gap) {
    drawn = Math.abs(gap) < 1 || calm ? target : drawn + gap * .09;
    paint();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* The opening line comes in word by word, like captions */
const line = $('foot').querySelector('p');
line.replaceChildren(...line.textContent.trim().split(/\s+/).flatMap((w, i) => {
  const s = el('i', '', w);
  s.style.setProperty('--i', i);
  return [s, ' '];
}));

/* Headlines, services and steps arrive as you reach them */
const arrive = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); arrive.unobserve(e.target); }
}, { rootMargin: '0px 0px -14% 0px' });
document.querySelectorAll('.month b').forEach((e, i) => e.style.setProperty('--i', i));
document.querySelectorAll('#page h1, #page h2, #foot, #month, .long li, .deal li, .side li, .process li').forEach(e => arrive.observe(e));

let wide = 0;
const layout = () => {
  route();
  if (wide !== innerWidth) { const c = wide ? current : cards[2]; wide = innerWidth; go(c, false); turn(); }
};
const sizeWatch = new ResizeObserver(layout);
document.fonts.ready.then(() => sizeWatch.observe(page));

/* Player ------------------------------------------------------ */
const player = $('player'), pv = $('pvideo');
/* Previous and Next stay within short-form or long-form */
let now = 0, set = WORK;
function load(i) {
  now = (i + set.length) % set.length;
  const w = set[now];
  player.classList.toggle('tall', w.tall);
  pv.poster = `assets/poster/${w.id}.webp`;
  pv.src = `assets/video/${w.id}.mp4`;
  $('ptitle').textContent = w.title;
  $('pnote').textContent = w.note;
  player.dataset.id = w.id;
  pv.play().catch(() => {});
}
function openPlayer(id) {
  player.showModal();
  cursor.classList.remove('on');
  lenis?.stop();
  const pick = WORK.find(w => w.id === id);
  set = WORK.filter(w => w.tall === pick.tall);
  load(set.indexOf(pick));
  sync();
}
$('pill').onclick = () => openPlayer(WORK[0].id);
$('prev').onclick = () => load(now - 1);
$('next').onclick = () => load(now + 1);
$('close').onclick = () => player.close();
player.onclick = e => { if (e.target === player) player.close(); };
player.onclose = () => { lenis?.start(); pv.pause(); pv.removeAttribute('src'); pv.load(); sync(); };

/* Copy address ------------------------------------------------ */
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText('kurtdasal@gmail.com');
    $('copy').textContent = 'Copied';
  } catch { $('copy').textContent = 'Select the address to copy it'; }
  setTimeout(() => $('copy').textContent = 'Copy address', 2500);
};

/* Project form: writes the message, then hands it to email or WhatsApp */
const TIMES = {
  'Short-form': 'Short-form: first cut in 2 to 3 business days, with two rounds of changes included.',
  'Long-form': 'Long-form: first cut in 5 to 7 business days, with two rounds of changes included.',
  'AI reel': "AI reel: tell me the idea and the length and I'll reply with a date and a price.",
  'Motion graphics': "Motion graphics: tell me the length and I'll reply with a date and a price.",
  'Not sure yet': "That's fine. Describe the idea and I'll suggest a format.",
};
const brief = $('brief'), about = $('about');
let filled = '';
const picked = n => brief.querySelector(`[name=${n}]:checked`)?.value;
function message() {
  const kind = picked('kind'), when = picked('when'), text = about.value.trim(), who = $('who').value.trim();
  const lines = ['Hi Kurt,', '', 'I saw your portfolio and have a project for you.', ''];
  if (kind) lines.push(`Type: ${kind}`);
  if (when) lines.push(`Timing: ${when}`);
  if (text) lines.push(`About it: ${text}`);
  if (who) lines.push('', 'Thanks,', who);
  return lines.join('\n').trim();
}
const known = () => { const k = picked('kind'); return k && k !== 'Not sure yet' ? k : ''; };
function write() {
  const kind = picked('kind');
  if (kind) $('expect').textContent = TIMES[kind] + (known() && picked('when') === 'As soon as possible' ? ' Rush orders are available for an extra fee.' : '');
  $('wa').href = `https://wa.me/639995919355?text=${encodeURIComponent(message())}`;
}
brief.addEventListener('input', write);
write();

/* Where this visitor came from, for your inbox only: ?utm_source=instagram on the link,
   or else the site they clicked from. Nothing is stored and no cookies are set. */
function cameFrom() {
  const q = new URLSearchParams(location.search);
  const tag = k => (q.get(k) || '').replace(/[^\w .-]/g, '').trim().slice(0, 60);
  const src = tag('utm_source'), camp = tag('utm_campaign');
  if (src) return src[0].toUpperCase() + src.slice(1) + (camp ? ` (${camp})` : '');
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, '');
    if (host && host !== location.hostname.replace(/^www\./, '')) return host;
  } catch {}
  return 'Direct or unknown';
}

/* Sends straight to your inbox. FORM_KEY is in work.js */
const result = $('result'), send = $('mail');
const say = (text, bad) => { result.textContent = text; result.classList.toggle('bad', !!bad); };
brief.onsubmit = async e => {
  e.preventDefault();
  const from = $('from');
  if (!from.value.trim() || !from.checkValidity()) {
    say(from.value.trim() ? 'Check your email address, so I can reply.' : 'Add your email, so I can reply.', true);
    from.focus();
    return;
  }
  if (!FORM_KEY) { say("This form isn't connected yet. WhatsApp works, or email kurtdasal@gmail.com.", true); return; }
  send.disabled = true;
  send.textContent = 'Sending';
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: FORM_KEY,
        subject: `${known() || 'Video'} project from ${$('who').value.trim() || from.value.trim()}`,
        name: $('who').value.trim(),
        email: from.value.trim(),
        type: picked('kind') || '',
        timing: picked('when') || '',
        message: about.value.trim() || '(no details)',
        came_from: cameFrom(),
        botcheck: $('trap').checked,
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.success) throw 0;
    brief.reset();
    filled = '';
    $('expect').textContent = "Pick a type and I'll tell you how long a first cut takes.";
    write();
    say("Sent. I'll reply to your email, typically within 24 hours.");
  } catch {
    say("That didn't send. Your message is still here, so try again or use WhatsApp.", true);
  }
  send.disabled = false;
  send.textContent = 'Send message';
};

/* From a video straight to the form, with that video as the reference */
$('like').onclick = () => {
  const w = WORK.find(x => x.id === player.dataset.id);
  $(/motion graphic|animation/i.test(w.note) ? 'k3' : w.tall ? 'k1' : 'k2').checked = true;
  if (!about.value.trim() || about.value === filled) about.value = filled = `Something like "${w.title}". `;
  write();
  player.close();
  if (lenis) { lenis.start(); lenis.scrollTo(brief, { offset: -60, duration: 1.6 }); }
  else brief.scrollIntoView();
  about.focus({ preventScroll: true });
};

/* Reviews: a fan that opens, keeps turning, and can be dragged */
const fan = $('fan');
const hand = REVIEWS.map((r, i) => {
  const li = el('li');
  if (r.big) li.append(el('p', 'big4', r.big));
  else {
    const top = el('div');
    const mark = el('p', 'mark', '\u201C');
    mark.setAttribute('aria-hidden', 'true');
    top.append(mark, el('blockquote', '', r.quote));
    li.append(top);
  }
  const foot = el('footer'), by = el('div');
  by.append(el('b', '', r.name), r.job || '');
  foot.append(by);
  if (r.stars) {
    const st = el('span', 'stars', '\u2605'.repeat(r.stars));
    st.setAttribute('role', 'img');
    st.setAttribute('aria-label', `${r.stars} out of 5 stars`);
    foot.append(st);
  }
  li.append(foot);
  fan.append(li);
  return li;
});
/* spot is a running position: 2 means card 2 is in front, 2.5 is halfway to the next */
const many = hand.length;
let spot = 0, goal = null, spread = calm ? 1 : .35, opened = 0, holdUntil = 0, grab = null, fanSeen = false, last = 0;
function lay() {
  hand.forEach((li, i) => {
    let k = ((i - spot) % many + many) % many;
    if (k > many / 2) k -= many;
    const a = Math.abs(k);
    li.style.setProperty('--k', (k * spread).toFixed(4));
    li.style.zIndex = 100 - Math.round(a * 10);
    li.style.opacity = clamp((2.6 - a) / .5);
    li.style.pointerEvents = a > 2.3 ? 'none' : '';
    li.classList.toggle('front', a < .5);
  });
}
/* Called every frame. Lingers on each card, then sweeps to the next */
function spin(t) {
  const dt = Math.min(.05, (t - last) / 1000);
  last = t;
  if (!fanSeen || player.open) return;
  if (spread < 1) { /* opens in under half a second */
    opened = Math.min(1, opened + dt / .45);
    spread = 1 - .65 * (1 - opened) ** 3;
  }
  if (grab) { /* follows the hand */ }
  else if (goal !== null) {
    spot += (goal - spot) * (calm ? 1 : Math.min(1, dt * 7));
    if (Math.abs(goal - spot) < .004) { spot = goal; goal = null; holdUntil = t + 2200; }
  } else if (!paused && t > holdUntil) {
    const f = spot - Math.floor(spot), d = Math.min(f, 1 - f);
    spot += (.05 + 1.5 * (2 * d) ** 1.4) * dt * (fan.matches(':hover') ? .25 : 1);
  }
  lay();
}
const turnTo = n => { goal = Math.round(goal ?? spot) + n; };
$('rback').onclick = () => turnTo(-1);
$('rfwd').onclick = () => turnTo(1);
fan.onpointerdown = e => {
  if (e.button) return;
  grab = { x: e.clientX, from: spot, moved: false, card: e.target.closest('li') };
  goal = null;
};
addEventListener('pointermove', e => {
  if (!grab) return;
  const dx = e.clientX - grab.x;
  if (Math.abs(dx) > 6) { grab.moved = true; fan.classList.add('held'); }
  if (grab.moved) spot = grab.from - dx / 230;
});
function letGo() {
  if (!grab) return;
  if (grab.moved) goal = Math.round(spot);
  else if (grab.card) goal = Math.round(spot) + Math.round(parseFloat(grab.card.style.getPropertyValue('--k')));
  grab = null;
  fan.classList.remove('held');
}
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);
const fanWatch = new IntersectionObserver(es => { fanSeen = es[0].isIntersecting; }, { threshold: .12 });
fanWatch.observe(fan);
lay();

/* The starter batch fills in the form too */
for (const [id, text] of [
  ['batch', "I'd like to start with the first short for $60. If I'm happy, I'll get the other two ($165 for all 3). "],
]) $(id).addEventListener('click', () => {
  $('k1').checked = true;
  if (!about.value.trim() || about.value === filled) about.value = filled = text;
  write();
});

/* Floating button: shows after the opening, steps aside for the form and other controls */
const float = $('float'), near = new Set([$('go')]);
const floatWatch = new IntersectionObserver(es => {
  for (const e of es) e.isIntersecting ? near.add(e.target) : near.delete(e.target);
  float.classList.toggle('up', !near.size && scrollY > 200);
});
floatWatch.observe($('go'));
floatWatch.observe($('contact'));
floatWatch.observe(document.querySelector('.mid .btn'));
floatWatch.observe($('batch'));
floatWatch.observe(document.querySelector('.steps'));

/* A play label follows the mouse over the videos */
const cursor = $('cursor');
let cx = 0, cy = 0, tx = 0, ty = 0;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  tx = e.clientX;
  ty = e.clientY;
  const on = !!e.target.closest?.('.reel button, .shot');
  if (on && !cursor.classList.contains('on')) { cx = tx; cy = ty; }
  cursor.classList.toggle('on', on);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('on'));
function follow() {
  cx += (tx - cx) * .22;
  cy += (ty - cy) * .22;
  cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
}

sync();
}
