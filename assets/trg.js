// The Real Guys theme. No libraries. Settings come from window.TRG in layout/theme.liquid
const TRG = window.TRG;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const press = (all, on) => all.forEach(b => b.setAttribute('aria-pressed', b === on));

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Hero film: hold on the still for people who prefer less motion
const film = $('.film video'); if (film && calm) { film.removeAttribute('autoplay'); film.pause(); }

// Headline: the last word rolls on while the hero is on screen. On phones the photo changes with it.
const words = $$('.slot b'), hero = $('.hero'); let at = 0, heroOn = true;
if (hero) new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }, { threshold: .3 }).observe(hero);
if (hero && !calm) setInterval(() => {
  if (!heroOn || document.hidden) return;
  const old = words[at]; at = (at + 1) % words.length;
  words.forEach(w => { if (w !== old) w.className = ''; });
  old.className = 'up'; words[at].className = 'on'; hero.classList.toggle('alt', at % 2 === 1);
}, 2600);

// Menu: takes the look of the section behind it. On phones it slips away going down and returns going up.
const side = $('.side'), looks = $$('[data-look]').filter(s => s !== side); let lastY = scrollY, queued = false;
const small = matchMedia('(max-width:1100px)');
const paint = () => {
  queued = false;
  const y = small.matches ? 38 : 190, now = looks.find(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  if (now) side.dataset.look = now.dataset.look;
  if (Math.abs(scrollY - lastY) > 6) { side.classList.toggle('away', small.matches && scrollY > 300 && scrollY > lastY && !side.classList.contains('open')); lastY = scrollY; }
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
side.addEventListener('focusin', () => side.classList.remove('away')); addEventListener('resize', paint); paint();

// Menu: one highlight glides between links
const glide = $('.glide'), items = $$('#menu nav a');
const glideTo = a => { items.forEach(x => x.classList.toggle('at', x === a && !small.matches)); glide.style.opacity = a ? 1 : 0; if (a) { glide.style.height = a.offsetHeight + 'px'; glide.style.transform = `translateY(${a.offsetTop}px)`; } };
items.forEach(a => { a.onmouseenter = a.onfocus = () => glideTo(a); a.onblur = () => glideTo(null); });
$('#menu nav').onmouseleave = () => glideTo(null);

// Shop filter
$$('.tabs button').forEach((b, i, all) => b.onclick = () => {
  press(all, b); const f = b.dataset.f, cards = $$('.shop:not(.also) .grid article');
  cards.forEach(a => a.hidden = f && !a.dataset.t.split(' ').includes(f));
  $('.grid').classList.toggle('few', !!f);
  const n = cards.filter(a => !a.hidden).length; if ($('.cnt')) $('.cnt').textContent = n + (n === 1 ? ' jersey' : ' jerseys');
});

// What the design means: plays through by itself while on screen. Hovering a point opens it; a finger on the row holds it.
const mean = $('.mean');
if (mean) {
  const phone = matchMedia('(max-width:720px)'), list = $('ol', mean), pts = $$('li', list), STEP = 2500;
  let k = 0, spent = 0, last = 0, shown = false, over = false, touched = 0;
  const go = i => {
    k = i; spent = 0;
    pts.forEach((p, j) => p.classList.toggle('now', j === i));
    $$('.view img', mean).forEach((m, j) => m.classList.toggle('on', j === i));
    if (phone.matches) list.scrollTo({ left: pts[i].offsetLeft - pts[0].offsetLeft, behavior: 'smooth' });
  };
  // After a swipe, carry on from the card the person stopped at
  const nearest = () => pts.reduce((b, p, j) => Math.abs(p.offsetLeft - pts[0].offsetLeft - list.scrollLeft) < Math.abs(pts[b].offsetLeft - pts[0].offsetLeft - list.scrollLeft) ? j : b, 0);
  // Hovering a point opens it and holds it there. Only a real mouse move counts, so the list closing up under a still mouse changes nothing.
  let mx = -1, my = -1;
  list.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || phone.matches || (e.clientX === mx && e.clientY === my)) return;
    mx = e.clientX; my = e.clientY; over = true;
    const i = pts.indexOf(e.target.closest('li')); if (i >= 0 && i !== k) go(i);
  });
  list.addEventListener('pointerleave', () => { over = false; });
  list.addEventListener('touchstart', () => { touched = Infinity; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(t => list.addEventListener(t, () => { touched = performance.now() + 1500; }, { passive: true }));
  phone.onchange = () => { list.scrollLeft = 0; go(0); };
  if (calm) mean.classList.add('all');
  else {
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; }, { threshold: .35 }).observe(mean);
    const tick = t => {
      const d = Math.min(t - last, 100); last = t;
      if (touched && t > touched) { touched = 0; const n = nearest(); if (n !== k) { k = n; pts.forEach((p, j) => p.classList.toggle('now', j === n)); } spent = 0; }
      if (shown && !over && !touched && !still) { spent += d; if (spent >= STEP) go((k + 1) % pts.length); }
      mean.style.setProperty('--t', Math.min(1, spent / STEP));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// Phone: + opens the sizes on a jersey
$$('.add').forEach(b => b.onclick = () => {
  const card = b.closest('article'), open = !card.classList.contains('open-sz');
  $$('.open-sz').forEach(a => { a.classList.remove('open-sz'); $('.add', a).setAttribute('aria-expanded', false); });
  card.classList.toggle('open-sz', open); b.setAttribute('aria-expanded', open);
});

// Phone: Shop bar, shown once the hero is gone and hidden while the jerseys or footer are on screen
const seen = new Set(), bar2 = $('.bar2');
const watch = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
  const on = !seen.size; bar2.classList.toggle('on', on); bar2.inert = !on;
});
if (bar2) [$('.hero'), $('.home .shop'), $('.add2'), $('footer')].forEach(s => s && watch.observe(s));

// Phone menu
const burger = $('.burger');
const menu = o => { burger.setAttribute('aria-expanded', o); $('span', burger).textContent = o ? 'Close' : 'Menu'; $('.side').classList.toggle('open', o); };
burger.onclick = () => menu(burger.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape' && $('.side').classList.contains('open')) { menu(false); burger.focus(); } });

// Country and currency: reload in the chosen one
$$('[data-country]').forEach(s => s.onchange = () => s.form.submit());

// Drifting rows: each moves by itself, loops, can be swiped or scrolled, and waits while someone is using it
const rows = $$('.mq').map(m => {
  const t = m.firstElementChild;
  const o = { m, t, dir: Number(m.dataset.dir), pos: null, on: false, over: false, wait: 0 };
  // The second copy that makes the loop is added only when the row is close, so its photos do not load up front
  const copy = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; copy.disconnect(); const c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('button,a', c).forEach(x => x.tabIndex = -1); m.append(c); $$('video', c).forEach(v => io.observe(v)); o.full = true; }, { rootMargin: '500px' });
  copy.observe(m);
  const touch = () => { o.wait = performance.now() + 2200; o.pos = null; };
  for (const e of ['pointerdown', 'touchmove', 'wheel', 'keydown']) m.addEventListener(e, touch, { passive: true });
  m.addEventListener('pointerenter', e => o.over = e.pointerType === 'mouse'); m.addEventListener('pointerleave', () => o.over = false);
  m.addEventListener('scroll', () => { if (o.pos !== null || !o.full) return; const w = t.offsetWidth; if (m.scrollLeft < 1) m.scrollLeft += w; else if (m.scrollLeft > w * 2 - m.clientWidth - 2) m.scrollLeft -= w; }, { passive: true });
  new IntersectionObserver(([e]) => o.on = e.isIntersecting, { rootMargin: '80px' }).observe(m);
  return o;
});
let still = calm, last = 0;
const holds = $$('.hold');
const showHold = () => holds.forEach(h => { h.setAttribute('aria-pressed', still); $('span', h).textContent = still ? 'Play' : 'Pause'; });
holds.forEach(h => h.onclick = () => { still = !still; showHold(); $$('.mq video').forEach(v => still ? v.pause() : v.dataset.on && v.play().catch(() => {})); }); showHold();
const drift = t => {
  const dt = Math.min(50, t - last); last = t;
  if (!still && !document.hidden) rows.forEach(o => {
    if (!o.on || !o.full || o.over || t < o.wait || o.m.matches(':focus-visible')) return;
    const w = o.t.offsetWidth; if (o.pos === null) o.pos = o.m.scrollLeft || (o.dir < 0 ? w : 0);
    o.pos += o.dir * dt * (small.matches ? .028 : .036); if (o.pos >= w) o.pos -= w; if (o.pos <= 0) o.pos += w;
    o.m.scrollLeft = o.pos;
  });
  requestAnimationFrame(drift);
};
if (rows.length) requestAnimationFrame(drift);

// Silent clips play only while they are on screen, and never for people who prefer less motion
const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.dataset.on = 1; if (!still) v.play().catch(() => {}); } else { delete v.dataset.on; v.pause(); } }), { threshold: .25 });
$$('.reel video,.mq video,.gal video,.lp video').forEach(v => io.observe(v));

// Films with sound
const box = o => { o.showModal(); document.documentElement.classList.add('lock'); };
$$('dialog').forEach(d => { d.addEventListener('close', () => { document.documentElement.classList.remove('lock'); const v = $('video', d); if (v) { v.pause(); v.removeAttribute('src'); } }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) d.close(); }); });
document.addEventListener('click', e => { const b = e.target.closest('[data-film]'); if (!b) return; const d = $('.filmd'), v = $('video', d); v.src = b.dataset.film; box(d); v.play().catch(() => {}); });

// Basket: the store's own cart, so prices and automatic discounts are the real ones
const coin = new Intl.NumberFormat(TRG.locale + '-' + TRG.country, { style: 'currency', currency: TRG.currency, currencyDisplay: 'narrowSymbol' });
const cash = p => coin.format(p / 100), safe = t => { const i = document.createElement('i'); i.textContent = t ?? ''; return i.innerHTML; };
const bagd = $('.bagd');
const api = async (u, body) => { const x = await fetch(u, body && { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body) }); const j = await x.json(); if (!x.ok) throw new Error(j.description || j.message || 'The basket did not update. Try again.'); return j; };
const pc = n => Math.round(TRG.off[n] * 100) + '%';
const drawBag = c => {
  $$('.n').forEach(n => { n.textContent = c.item_count; n.hidden = !c.item_count; });
  const n = c.item_count, next = n < 2 ? `Add 1 more jersey for ${pc(2)} off and free delivery.` : n === 2 ? `Add 1 more for ${pc(3)} off.` : n === 3 ? `Add 1 more for ${pc(4)} off.` : `You have the full ${pc(4)} off and free delivery.`;
  const off = c.items.reduce((t, i) => t + i.original_line_price, 0) - c.total_price;
  $$('[data-basket]').forEach(b => b.innerHTML = !n ? '<div class="none"><p>Your basket is empty.</p><a class="btn" href="${TRG.shop}">Shop jerseys</a></div>' :
    `<p class="tier"><span>${[1, 2, 3, 4].map(i => `<i${n >= i ? ' class="on"' : ''}></i>`).join('')}</span>${next}</p><ul>${c.items.map(i => `<li><a href="${safe(i.url)}"><img src="${safe(i.image)}${/\?/.test(i.image) ? '&' : '?'}width=240" alt=""></a><div><a href="${safe(i.url)}"><b>${safe(i.product_title)}</b></a><p>${safe((i.variant_options || [])[0])}</p><div class="qt"><button data-key="${safe(i.key)}" data-q="${i.quantity - 1}" aria-label="One fewer">−</button><span>${i.quantity}</span><button data-key="${safe(i.key)}" data-q="${i.quantity + 1}" aria-label="One more">+</button></div></div><p class="lp2">${i.final_line_price < i.original_line_price ? `<s>${cash(i.original_line_price)}</s>` : ''}${cash(i.final_line_price)}</p></li>`).join('')}</ul>
    <div class="sumb">${off > 0 ? `<p><span>You save</span><span>${cash(off)}</span></p>` : ''}<p class="t"><span>Total</span><span>${cash(c.total_price)}</span></p><p class="s">Tax included. Delivery is worked out at checkout.</p><form action="${safe(TRG.cart)}" method="post"><button class="btn out" name="checkout">Check out</button></form><p class="msg" role="alert"></p><p class="s">100% of profits go to humanitarian aid in Palestine.</p></div>`);
};
const loadBag = () => api(TRG.root.replace(/\/$/, '') + '/cart.js').then(drawBag).catch(() => {});
loadBag();
const addBag = async (id, quantity, msg, extra = []) => { if (msg) msg.textContent = ''; try { await api(TRG.add + '.js', { items: [{ id: Number(id), quantity }, ...extra] }); await loadBag(); box(bagd); } catch (e) { if (msg) msg.textContent = e.message; } };
$$('.bag,.util a[href$="/cart"]').forEach(a => a.addEventListener('click', e => { if (location.pathname === TRG.cart || e.metaKey || e.ctrlKey) return; e.preventDefault(); menu(false); box(bagd); }));
document.addEventListener('click', async e => {
  const q = e.target.closest('[data-key]'), add = e.target.closest('[data-add]');
  if (q) { const p = q.closest('[data-basket]'); p.classList.add('busy'); try { drawBag(await api(TRG.change + '.js', { id: q.dataset.key, quantity: Number(q.dataset.q) })); } catch (x) { $('.msg', p).textContent = x.message; } p.classList.remove('busy'); }
  if (add && !e.metaKey && !e.ctrlKey) { e.preventDefault(); addBag(add.dataset.add, 1); }
});

// Product page
const buy = $('.buy');
if (buy) {
  const sizes = $$('.szf input', buy), chosen = () => !sizes.length || sizes.some(x => x.checked), sums = $$('[data-sum]'), labels = $$('[data-lbl]'), msg = $('.buy>.msg'), OFF = TRG.off;
  // Phones offer a second jersey of any style; wider screens offer 1 to 4 of this one
  const phone = matchMedia('(max-width:720px)'), two = $('[data-two]'), offer = $('[data-offer]'), all = JSON.parse($('[data-jerseys]')?.textContent || '[]');
  const count = () => phone.matches ? 1 : Number(buy.quantity.value);
  const second = () => { if (!two || two.hidden || !phone.matches) return null; const j = all.find(x => x.h === $('[name=style2]:checked', two)?.value), id = $('[name=size2]:checked', two)?.value; return j && { j, v: j.v.find(x => String(x.id) === id) }; };
  const show = () => {
    if (!sums.length) return;
    const s2 = second(), n = s2 ? 2 : count(), one = Number((sizes.find(x => x.checked) || {}).dataset?.price || buy.dataset.price);
    const full = Math.round(s2 ? one + (s2.v || s2.j.v[0]).p : one * n), t = Math.round(full * (1 - OFF[n]));
    sums.forEach(x => x.innerHTML = (t < full ? `<s>${cash(full)}</s> ` : '') + cash(t)); labels.forEach(x => x.textContent = s2 ? 'Add 2 to basket' : 'Add to basket');
    const ship = $('[data-ship]', buy); if (ship) ship.textContent = s2 ? ship.dataset.two : ship.dataset.one;
    if (s2) $('[data-two-save]', two).textContent = 'Save ' + cash(full - t);
  };
  const drawTwo = () => { const s2 = second(); if (!s2) return; $('[data-two-name]', two).textContent = s2.j.n; $('[data-two-sizes]', two).innerHTML = s2.j.v.map(v => `<label${v.ok ? '' : ' class="out1"'}><input type="radio" name="size2" value="${v.id}"${v.ok ? '' : ' disabled'}><span>${safe(v.t)}</span></label>`).join(''); };
  if (two && offer) {
    const open = on => { two.hidden = !on; offer.hidden = on; two.classList.remove('need'); msg.textContent = ''; if (on) drawTwo(); show(); (on ? $('[name=style2]:checked', two) : $('button', offer)).focus({ preventScroll: true }); };
    $('button', offer).onclick = () => open(true); $('[data-less]', two).onclick = () => open(false);
  }
  const ready = () => {
    const s2 = second(), a = chosen(), miss = a && s2 && !s2.v;
    buy.classList.toggle('need', !a); if (two) two.classList.toggle('need', !!miss);
    msg.textContent = !a ? 'Choose a size first.' : miss ? 'Choose a size for the second jersey.' : '';
    if (!a) (sizes.find(x => !x.disabled) || buy).focus({ preventScroll: true }); else if (miss) $('[name=size2]:not(:disabled)', two)?.focus({ preventScroll: true });
    return a && !miss;
  };
  buy.addEventListener('change', e => {
    if (e.target.name === 'style2') drawTwo();
    if (e.target.name === 'size2') { two.classList.remove('need'); msg.textContent = ''; }
    show();
    if (e.target.name === 'size') { const id = buy.elements.id; id.value = e.target.value; id.dispatchEvent(new Event('change', { bubbles: true })); const f = $('.fast', buy); if (f) f.hidden = false; msg.textContent = ''; buy.classList.remove('need'); history.replaceState(null, '', '?variant=' + e.target.value); }
  }); show();
  buy.onsubmit = async e => { e.preventDefault(); if (!ready()) return; const b = $('.add2'), s2 = second(); b.disabled = true; await addBag(buy.elements.id.value, count(), msg, s2 ? [{ id: s2.v.id, quantity: 1 }] : []); b.disabled = false; };
  const guide = $('[data-guide]'); if (guide) guide.onclick = () => box($('.guided'));
  const topAdd = $('[data-top]'); if (topAdd) topAdd.onclick = () => { if (ready()) buy.requestSubmit($('.add2')); else ($('.need .szs', buy.parentNode) || buy).scrollIntoView({ block: 'center' }); };
  // Phone: photo counter, and the questions move down to the Help section
  const gal = $('.gal'), shots = $$('figure', gal), tally = $('.shotn');
  const at2 = () => { const end = gal.scrollLeft + gal.clientWidth >= gal.scrollWidth - 4; tally.textContent = `${end && gal.scrollLeft > 4 ? shots.length : Math.round(gal.scrollLeft / (shots[0]?.offsetWidth || 1)) + 1}/${shots.length}`; }; gal.addEventListener('scroll', at2, { passive: true }); at2();
  const accs = $('.accs'), home = accs?.parentNode, help = $('.helps');
  const place = () => { if (help && accs) { help.hidden = !phone.matches; (phone.matches ? $('[data-help]', help) : home).append(accs); const d = $('details', accs); if (d) d.open = !phone.matches; } show(); };
  place(); phone.addEventListener('change', place);
}
const more = $('.more'); if (more) more.onclick = () => { $$('.revs blockquote[hidden]').forEach(b => b.hidden = false); more.remove(); };
// After a question is sent, open that part of the page again
$$('details [role=status],details [role=alert]:not(:empty)').forEach(x => { const d = x.closest('details'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } });

// Reviews app: keep the list short until someone asks for all of it
const rvs = $('.rvbox'), rvMore = $('.appr .rvmore');
if (rvs) {
  const fit = new ResizeObserver(() => { const long = rvs.scrollHeight > 1100; rvs.classList.toggle('cut', long); rvMore.hidden = !long; });
  [...rvs.children].forEach(x => fit.observe(x));
  rvMore.onclick = () => { fit.disconnect(); rvs.classList.remove('cut'); rvMore.hidden = true; };
  // Tabbing into a hidden review opens the list
  rvs.addEventListener('focusin', e => { if (rvs.classList.contains('cut') && e.target.getBoundingClientRect().bottom > rvs.getBoundingClientRect().bottom - 120) rvMore.onclick(); });
}
