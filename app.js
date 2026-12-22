'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

let lang = store.get('sisi-lang', 'pl'); if (!T[lang]) lang = 'pl';
const t = k => T[lang][k], byId = id => PRODUCTS.find(p => p.id === id);
const src = n => `img/${n}.webp`;
const minPrice = p => p.v ? Math.min(...p.v.map(v => v.price)) : p.price;
const priceText = p => p.v && new Set(p.v.map(v => v.price)).size > 1 ? `${t('from')} ${minPrice(p)} zł` : minPrice(p) == null ? t('ask') : `${minPrice(p)} zł`;

/* ---------- вітрина ---------- */
let filter = 'all', metal = 'any';
function renderGrid() {
  const list = PRODUCTS.filter(p => filter === 'all' || p.kind.includes(filter));
  $('#grid').innerHTML = list.map(p => `<article class="pc" style="view-transition-name:c-${p.id}">
    <button class="im" data-open="${p.id}" aria-label="${esc(p.name[lang])}"><img src="${src(p.imgs[0])}" alt="" loading="lazy">${p.imgs[1] ? `<img src="${src(p.imgs[1])}" alt="" loading="lazy">` : ''}</button>
    <h3>${esc(p.name[lang])}</h3><small>${esc(p.mat[lang])}</small><strong>${priceText(p)}</strong>
    ${p.price ? `<button class="plus" data-add="${p.id}" aria-label="${t('add')}: ${esc(p.name[lang])}"></button>` : ''}</article>`).join('');
}
const chips = (el, keys, cur, pre, fn) => {
  el.innerHTML = keys.map(k => `<button aria-pressed="${k === cur}" data-k="${k}">${t(pre + k)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) { $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.k); } };
};
function renderGift() {
  const r = $('#gR'), max = +r.value;
  r.style.setProperty('--v', (max - r.min) / (r.max - r.min) * 100 + '%');
  $('#gOut').innerHTML = `<small>${t('upto')}</small> ${max} <small>zł</small>`;
  const list = PRODUCTS.filter(p => minPrice(p) && minPrice(p) <= max && (metal === 'any' || p.metal.includes(metal))).sort((a, b) => minPrice(b) - minPrice(a));
  const key = list.map(p => p.id).join() + lang;
  if (renderGift.key === key) return; renderGift.key = key;
  $('#gRes').innerHTML = list.map((p, i) => `<button data-open="${p.id}" style="--i:${i}"><img src="${src(p.imgs[0])}" alt="" loading="lazy"><b>${esc(p.name[lang])}</b>${priceText(p)}</button>`).join('') || `<p>${t('g_0')}</p>`;
  $('#gRes').scrollLeft = 0;
}
function setLang(l) {
  lang = l; store.set('sisi-lang', l); document.documentElement.lang = l === 'ua' ? 'uk' : 'pl';
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('.hotT').innerHTML = `<b>${esc(byId('band').name[l])}</b>190 zł. ${t('hot')}`;
  $('.line .btn').textContent = `${byId('snow').name[l]}, 380 zł`;
  $('#fd').textContent = l === 'pl' ? 'rzędy cyrkonii na jednym pierścionku' : 'ряди цирконіїв на одній каблучці';
  $('#feat').innerHTML = FEATURED.map(byId).map(p => `<button class="fc" data-open="${p.id}"><span class="im"><img src="${src(p.imgs[0])}" alt=""></span><span class="cap"><b>${esc(p.name[l])}</b><span>${priceText(p)}</span><small>${esc(p.mat[l])}</small></span></button>`).join('');
  $('#words').innerHTML = t('story').split(' ').map(w => `<span>${esc(w)}</span>`).join(' ');
  chips($('#chips'), ['all', 'ring', 'neck', 'brace', 'ear', 'set'], filter, 'f_', k => morph(() => { filter = k; renderGrid(); }));
  chips($('#gM'), ['any', 's', 'g'], metal, 'g_', k => { metal = k; renderGift(); });
  renderGrid(); renderGift(); paintBag(); measure();
}
function morph(fn) { if (document.startViewTransition && !calm) return document.startViewTransition(fn); fn(); }

/* ---------- скрол-сцени ---------- */
const hero = $('#hero'), hand = $('.hand'), rail = $('.rail'), track = $('.track'), iris = $('.iris'), scene = $('.scene'), story = $('.txt'), giant = $('.giant'), bar = $('.bar i');
const mouse = { x: .68, y: .46, tx: .68, ty: .46 };
let railMax = 0, W = innerWidth, H = innerHeight;
const cur = { hero: 0, rail: 0, iris: 0 };
function measure() {
  W = innerWidth; H = innerHeight;
  railMax = Math.max(0, track.scrollWidth - W); rail.style.height = railMax + H + 'px';
  for (const c of [$('#glints'), $('#snow')]) { const d = Math.min(devicePixelRatio || 1, 2); c.width = W * d; c.height = c.parentNode.clientHeight * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
}
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - H)); };
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < H + 50; };

function star(c, x, y, r, a) {
  c.globalAlpha = a; c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .09 : r * (i % 4 ? .62 : 1); c.lineTo(x + Math.sin(q) * k, y - Math.cos(q) * k); }
  c.fill();
}
function drawHero(p, now) {
  const z = ease(seg(p, 0, .85)), box = { w: hand.offsetWidth, h: hand.offsetHeight, l: hand.offsetLeft, t: hand.offsetTop };
  const ox = box.l + box.w * .45, oy = box.t + box.h * .515, s = 1 + z * (W < 760 ? .9 : 1.25);
  const dx = (W * .47 - ox) * z + (mouse.x - .5) * -14, dy = (mouse.y - .5) * -10;
  hand.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${s})`;
  const st = hero.firstElementChild.style;
  st.setProperty('--mx', mouse.x * 100 + '%'); st.setProperty('--my', mouse.y * 100 + '%'); st.setProperty('--dim', 1 - z * .55);
  const f = seg(p, .04, .32), cp = $('.copy');
  cp.style.opacity = 1 - f; cp.style.transform = `translateY(${-f * 90}px)`; cp.style.visibility = f === 1 ? 'hidden' : '';
  $('.hint').style.opacity = 1 - seg(p, 0, .1);
  const h = $('.hot'), on = seg(p, .62, .8); h.style.opacity = on; h.style.visibility = on ? '' : 'hidden'; h.classList.toggle('on', on > .5);
  const c = $('#glints').getContext('2d'); c.clearRect(0, 0, W, H); if (calm) return;
  c.fillStyle = '#fff';
  GLINTS.forEach(([gx, gy], i) => {
    const wave = Math.sin(i * 2.399 + now * .0011 + mouse.x * 9 + mouse.y * 5 + p * 26), a = Math.max(0, wave) ** 14;
    if (a > .03) star(c, ox + (gx - .45) * box.w * s + dx, oy + (gy - .515) * box.h * s + dy, (9 + i % 5 * 5) * (.7 + s * .5) * a, a);
  });
}
function drawRail(p) {
  track.style.transform = `translate3d(${-p * railMax}px,0,0)`; bar.style.transform = `scaleX(${p})`;
  $$('.fc').forEach(f => { const r = f.getBoundingClientRect(), k = (r.left + r.width / 2 - W / 2) / W; f.style.setProperty('--px', clamp(k, -1, 1) * -7 + '%'); });
}
const flakes = Array.from({ length: 130 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() ** 3 * 1.6, w: i }));
function drawIris(p, now) {
  const stageH = scene.clientHeight, o = ease(seg(p, .06, .55)), r0 = Math.min(W, H) * .17 * clamp(p * 30 + .25), r = r0 + (Math.hypot(W, stageH) * .7 - r0) * o;
  scene.style.clipPath = o === 1 ? 'none' : `circle(${r}px at 50% ${W < 760 ? 73 - o * 23 : 60 - o * 10}%)`;
  scene.firstElementChild.style.transform = `scale(${1.5 - .5 * ease(seg(p, 0, .6)) + .12 * seg(p, .6, 1)}) translate(${(mouse.x - .5) * -1.2}%,0)`;
  const b = $('.line .btn'), on = seg(p, .55, .68); b.style.opacity = on; b.style.visibility = on ? '' : 'hidden'; b.classList.toggle('on', on > .5);
  const c = $('#snow').getContext('2d'); c.clearRect(0, 0, W, stageH); if (calm || !o) return;
  c.fillStyle = '#fff';
  for (const f of flakes) {
    const y = ((f.y + now * .00003 * (1 + f.z) - p * .5 * f.z) % 1 + 1) % 1, x = ((f.x + Math.sin(now * .0004 + f.w) * .012 + (mouse.x - .5) * .05 * f.z) % 1 + 1) % 1;
    c.globalAlpha = o * clamp(1.1 - f.z * .45, .25, .9); c.beginPath(); c.arc(x * W, y * stageH, f.z * 2.6, 0, 7); c.fill();
  }
}
let last = 0;
function frame(now) {
  const k = calm ? 1 : 1 - Math.exp(-Math.min(64, now - last) / 95); last = now;
  mouse.x += (mouse.tx - mouse.x) * k * .6; mouse.y += (mouse.ty - mouse.y) * k * .6;
  for (const [n, el, fn] of [['hero', hero, drawHero], ['rail', rail, drawRail], ['iris', iris, drawIris]]) {
    const g = prog(el); if (!near(el)) { cur[n] = g; continue; }
    cur[n] += (g - cur[n]) * k; if (Math.abs(g - cur[n]) < .0002) cur[n] = g; fn(cur[n], now);
  }
  if (near(story)) { const w = $('#words').children, r = $('#words').getBoundingClientRect(), n = (H * .74 - r.top) / r.height * w.length; for (let i = 0; i < w.length; i++) w[i].classList.toggle('on', i < n); }
  if (near(giant)) { const r = giant.getBoundingClientRect(), v = clamp((H - r.top) / r.height * 1.15); [...giant.children].forEach((s, i) => s.style.setProperty('--p', calm ? 1 : ease(clamp(v * 1.5 - i * .14)))); }
  const s = $('[data-light]').getBoundingClientRect(); $('#top').classList.toggle('light', s.top < 40 && s.bottom > 40);
  requestAnimationFrame(frame);
}
addEventListener('resize', measure);
// шапка ховається, коли гортаєте вниз, і повертається, коли вгору
let lastY = scrollY;
addEventListener('scroll', () => { const d = scrollY - lastY; if (Math.abs(d) < 6) return; $('#top').classList.toggle('hide', d > 0 && scrollY > H * .5); lastY = scrollY; }, { passive: true });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse.tx = e.clientX / W; mouse.ty = e.clientY / H; }
  const f = e.target.closest?.('.fc .im,.pc .im,.gal'); if (!f) return;
  const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, s = f.style;
  if (f.matches('.gal')) { s.setProperty('--zx', x * 100 + '%'); s.setProperty('--zy', y * 100 + '%'); }
  else if (f.matches('.pc .im')) { s.setProperty('--hx', x * 100 + '%'); s.setProperty('--hy', y * 100 + '%'); }
  else if (!calm) { s.setProperty('--rx', (x - .5) * 14 + 'deg'); s.setProperty('--ry', (.5 - y) * 10 + 'deg'); s.setProperty('--gx', x * 100 + '%'); s.setProperty('--gy', y * 100 + '%'); }
});
addEventListener('pointerout', e => { const f = e.target.closest?.('.fc .im'); if (f && !f.contains(e.relatedTarget)) { f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg'); } });
// Tab по картках у горизонтальній стрічці прокручує сторінку до них
$('#feat').addEventListener('focusin', e => { const f = e.target.closest('.fc'); if (!f || !f.matches(':focus-visible')) return; rail.firstElementChild.scrollLeft = 0; scrollTo({ top: rail.offsetTop + clamp(f.offsetLeft + f.offsetWidth / 2 - W / 2, 0, railMax) }); });

const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target); const end = +e.target.dataset.count, t0 = performance.now(); if (calm) return;
  (function tick(n) { const k = clamp((n - t0) / 1300); e.target.textContent = Math.round(end * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(tick); })(t0);
}), { threshold: .6 });
$$('[data-count]').forEach(e => io.observe(e));

/* ---------- картка товару ---------- */
const pdp = $('#pdp'), SIZES = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
let sel = null, from = null;
function openProduct(id, img) {
  sel = { p: byId(id), v: 0, img: 0, size: null }; from = img;
  if (img) img.style.viewTransitionName = 'shot';
  const go = () => { if (img) img.style.viewTransitionName = ''; paintPdp(); pdp.showModal(); pdp.scrollTop = 0; $('.gal>img').style.viewTransitionName = 'shot'; };
  const vt = morph(go); const end = () => { const g = $('.gal>img'); if (g) g.style.viewTransitionName = ''; };
  vt ? vt.finished.then(end, end) : end();
}
function paintPdp() {
  const { p, v, img, size } = sel, price = p.v ? p.v[v].price : p.price;
  const btn = (on, attr, txt) => `<button aria-pressed="${on}" ${attr}>${txt}</button>`;
  pdp.setAttribute('aria-label', p.name[lang]);
  pdp.innerHTML = `<button class="x" data-close aria-label="${t('close')}"></button>
  <div class="gal"><img src="${src(p.imgs[img])}" alt="${esc(p.name[lang])}">${p.imgs.length > 1 ? `<div class="th">${p.imgs.map((n, i) => btn(i === img, `data-img="${i}" aria-label="${i + 1}"`, `<img src="${src(n)}" alt="">`)).join('')}</div>` : ''}</div>
  <div class="inf"><h2>${esc(p.name[lang])}</h2><div class="pr">${price ? price + ' zł' : t('ask')}</div><p>${esc(p.desc[lang])}</p><p>${esc(p.mat[lang])}${p.len ? ', ' + p.len : ''}</p>
  ${p.v ? `<fieldset><legend>${t('variant')}</legend><div class="opt">${p.v.map((x, i) => btn(i === v, `data-v="${i}"`, `${esc(x.l[lang])}, ${x.price} zł`)).join('')}</div></fieldset>` : ''}
  ${p.sizes ? `<fieldset><legend>${t('size')}</legend><div class="opt">${SIZES.map(s => btn(s === size, `data-s="${s}"`, s)).join('')}${btn(size === null, 'data-s=""', t('sizeQ'))}</div><small>${t('sizeN')}</small></fieldset>` : ''}
  ${price ? `<button class="btn solid" data-buy>${t('add')}</button>` : `<a class="btn solid" href="${DM}" target="_blank" rel="noopener">${t('askCta')}</a>`}</div>`;
}
pdp.addEventListener('click', e => {
  if (e.target === pdp || e.target.closest('[data-close]')) return pdp.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('buy' in d) { const r = $('.gal>img').getBoundingClientRect(), n = sel.p.imgs[sel.img]; add(sel.p.id, sel.v, sel.size); pdp.close(); return fly(n, r); }
  const key = 'v' in d ? 'v' : 'img' in d ? 'img' : 's';
  if (key === 'v') { sel.v = +d.v; sel.img = sel.p.v[sel.v].i ?? 0; } else if (key === 'img') sel.img = +d.img; else sel.size = d.s ? +d.s : null;
  const val = d[key], top = pdp.scrollTop; paintPdp(); pdp.scrollTop = top; $(`[data-${key}="${val}"]`, pdp)?.focus();
});

/* ---------- кошик ---------- */
const cartEl = $('#cart');
let cart = store.get('sisi-cart', []); cart = Array.isArray(cart) ? cart.filter(i => i && byId(i.id) && i.q > 0 && (!byId(i.id).v || byId(i.id).v[i.v])) : [];
let step = 'cart', msg = ''; const who = { name: '', phone: '', locker: '', note: '', gift: false };
const lineP = i => { const p = byId(i.id); return p.v ? p.v[i.v].price : p.price; };
const total = () => cart.reduce((s, i) => s + lineP(i) * i.q, 0);
const lineOpt = i => { const p = byId(i.id); return [p.v && p.v[i.v].l[lang], p.sizes && (i.s ? `${t('size')} ${i.s}` : t('sizeQ')), p.len].filter(Boolean).join(', '); };
function paintBag() { $('#bagN').textContent = cart.reduce((s, i) => s + i.q, 0); store.set('sisi-cart', cart); }
function add(id, v = 0, s = null) { const f = cart.find(i => i.id === id && i.v === v && i.s === s); f ? f.q++ : cart.push({ id, v, s, q: 1 }); paintBag(); }
let toastT;
function toast() {
  const el = $('#toast'); el.innerHTML = `${t('added')} <button data-cart>${t('open')}</button>`; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4200);
  const b = $('#bagBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function fly(n, r) {
  $('#top').classList.remove('hide');
  if (calm) return toast();
  const i = new Image(); i.src = src(n); i.className = 'fly'; const b = $('#bagN').getBoundingClientRect(), up = $('#top').getBoundingClientRect().top;
  Object.assign(i.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(i);
  const dx = b.left + b.width / 2 - r.left - r.width / 2, dy = b.top - up + b.height / 2 - r.top - r.height / 2;
  i.animate([{ transform: 'none' }, { transform: `translate(${dx * .35}px,${dy * .1 + 40}px) scale(.45) rotate(-8deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.03) rotate(12deg)`, opacity: .6 }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.finally(() => { i.remove(); toast(); });
}
function openCart() { step = 'cart'; paintCart(); $('#toast').classList.remove('on'); cartEl.showModal(); }
function paintCart() {
  const x = `<button class="x" data-close aria-label="${t('close')}"></button>`;
  if (step === 'cart') cartEl.innerHTML = x + `<div class="cw"><h2>${t('bag')}</h2>` + (cart.length ? cart.map((i, n) => { const p = byId(i.id), im = p.v ? p.imgs[p.v[i.v].i ?? 0] : p.imgs[0]; return `<div class="it"><img src="${src(im)}" alt=""><div><b>${esc(p.name[lang])}</b><small>${esc(lineOpt(i))}</small><span class="q"><button data-q="-1" data-n="${n}" aria-label="−1">−</button>${i.q}<button data-q="1" data-n="${n}" aria-label="+1">+</button></span></div><span>${lineP(i) * i.q} zł</span></div>`; }).join('') + `<div class="tot"><span>${t('sum')}</span><span>${total()} zł</span></div><p>${t('ship')}</p><button class="btn solid" data-step="form">${t('next')}</button></div>` : `<div class="empty"><h3 style="font-size:28px">${t('empty')}</h3><p>${t('emptyP')}</p><button class="btn" data-shop>${t('all')}</button></div></div>`);
  if (step === 'form') {
    const f = (k, type, ac, ph = '') => `<label for="f-${k}">${t(k)}<input id="f-${k}" name="${k}" type="${type}" autocomplete="${ac}" placeholder="${ph}" value="${esc(who[k])}" aria-describedby="e-${k}"><span class="err" id="e-${k}"></span></label>`;
    cartEl.innerHTML = x + `<form class="cw" novalidate><h2>${t('form')}</h2>${f('name', 'text', 'name')}${f('phone', 'tel', 'tel')}${f('locker', 'text', 'off', t('lockerEx'))}${f('note', 'text', 'off')}<label class="chk"><input type="checkbox" name="gift" ${who.gift ? 'checked' : ''}>${t('gift')}</label><div class="tot"><span>${t('sum')}</span><span>${total()} zł</span></div><button class="btn solid">${t('make')}</button><button type="button" class="lnk" data-step="cart">${t('back')}</button></form>`;
  }
  if (step === 'done') cartEl.innerHTML = x + `<div class="cw"><h2>${t('done')}</h2><p>${t('doneP')}</p><textarea id="msg" readonly aria-label="${t('done')}">${esc(msg)}</textarea><a class="btn solid" data-copy href="${DM}" target="_blank" rel="noopener">${t('copy')}</a><p id="cp" role="status"></p><button class="lnk" data-step="form">${t('back')}</button><button class="lnk" data-clear>${t('fresh')}</button></div>`;
}
cartEl.addEventListener('input', e => { const n = e.target.name; if (n) who[n] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; });
cartEl.addEventListener('submit', e => {
  e.preventDefault();
  const bad = { name: who.name.trim().length < 3, phone: !/^(?:\+?48)?\d{9}$/.test(who.phone.replace(/[\s()-]/g, '')), locker: !/^[a-z]{2,4}\d{1,4}[a-z]{0,3}$/i.test(who.locker.trim()) };
  let first; for (const k in bad) { const i = $('#f-' + k); i.setAttribute('aria-invalid', bad[k]); $('#e-' + k).textContent = bad[k] ? t('e' + k[0].toUpperCase() + k.slice(1)) : ''; if (bad[k]) first ??= i; }
  if (first) return first.focus();
  msg = [t('msg'), ...cart.map(i => { const o = lineOpt(i); return `• ${byId(i.id).name[lang]}${o ? ` (${o})` : ''}, ${i.q} ${t('qty')}: ${lineP(i) * i.q} zł`; }), `${t('sum')}: ${total()} zł`, '', `${t('name')}: ${who.name.trim()}`, `${t('phone')}: ${who.phone.trim()}`, `InPost: ${who.locker.trim().toUpperCase()}`, who.gift && t('gift'), who.note.trim() && `${t('note')}: ${who.note.trim()}`].filter(s => s !== false && s !== undefined).join('\n').trim();
  step = 'done'; paintCart(); cartEl.scrollTop = 0; $('[data-copy]').focus();
});
cartEl.addEventListener('click', e => {
  if (e.target === cartEl || e.target.closest('[data-close]')) return cartEl.close();
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.q) { const i = cart[d.n]; i.q += +d.q; if (i.q < 1) cart.splice(d.n, 1); paintBag(); paintCart(); ($(`[data-n="${d.n}"][data-q="${d.q}"]`) || $('[data-close]', cartEl)).focus(); }
  else if (d.step) { step = d.step; paintCart(); }
  else if ('shop' in d) { cartEl.close(); $('#sklep').scrollIntoView(); }
  else if ('clear' in d) { cart = []; paintBag(); step = 'cart'; paintCart(); }
  else if ('copy' in d) { const m = $('#msg'); m.select(); (navigator.clipboard?.writeText(msg) ?? Promise.reject()).then(() => $('#cp').textContent = t('copied'), () => $('#cp').textContent = t('sel')); }
});

document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), a = e.target.closest('[data-add]'), l = e.target.closest('[data-lang]');
  if (o) openProduct(o.dataset.open, o.querySelector('img'));
  if (a) { const p = byId(a.dataset.add); add(p.id); fly(p.imgs[0], a.parentNode.querySelector('.im').getBoundingClientRect()); }
  if (l) setLang(l.dataset.lang);
  if (e.target.closest('#bagBtn,[data-cart]')) openCart();
});
$('#gR').addEventListener('input', renderGift);

setLang(lang);
document.fonts?.ready.then(measure);
addEventListener('load', measure);
requestAnimationFrame(frame);
