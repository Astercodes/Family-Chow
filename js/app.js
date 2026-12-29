/* Family Chow — front-end. No build step, no dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const COLS = {
    dishes:   { label: 'Dishes',        word: 'dinner',  art: 0, emoji: '🍽️' },
    hacks:    { label: 'Kitchen Hacks', word: 'hacks',   art: 1, emoji: '💡' },
    pastries: { label: 'Pastries',      word: 'pastries', art: 2, emoji: '🥐' },
    drinks:   { label: 'Drinks',        word: 'drinks',  art: 3, emoji: '🥤' },
  };
  const PAGE = 24;
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };

  const state = { all: [], col: 'all', cat: 'All', q: '', sort: 'az', favOnly: false, shown: PAGE, current: null };
  let user = store.get('fc_user', []);
  const favs = new Set(store.get('fc_favs', []));
  const edits = store.get('fc_edits', {});

  /* ------------------------------------------------------------ data */
  const minutes = t => {
    const m = String(t || '').match(/([\d.]+)\s*(min|hr|h)/i);
    return m ? parseFloat(m[1]) * (/^m/i.test(m[2]) ? 1 : 60) : 99999;
  };
  const normalize = (r, i) => {
    const e = edits[r.id] || {};
    const ing = e.ing || r.ing || [], steps = e.steps || r.steps || [];
    r = { ...r, title: e.title || r.title, cat: e.cat || r.cat, col: e.col || r.col };
    return {
      id: r.id || 'x' + i, title: r.title || 'Untitled', col: COLS[r.col] ? r.col : 'dishes',
      cat: r.cat || 'More', cuisine: r.cuisine || '', time: r.time || '', serves: r.serves || 0,
      emoji: r.emoji || '', img: r.img || '', ing, steps, src: r.src || '', by: r.by || '', u: r.u || '', notes: r.notes || '', _i: i,
      _s: (r.title + ' ' + r.cat + ' ' + (r.cuisine || '') + ' ' + (r.by || '') + ' ' + ing.join(' ') + ' ' + (r.notes || '')).toLowerCase(),
    };
  };
  const rebuild = base => {
    state.all = [...base, ...user].map(normalize);
    state.base = base;
  };

  /* ------------------------------------------------------------ filtering */
  const matches = r => {
    if (state.col !== 'all' && r.col !== state.col) return false;
    if (state.cat !== 'All' && r.cat !== state.cat) return false;
    if (state.favOnly && !favs.has(r.id)) return false;
    return state.q.split(/\s+/).filter(Boolean).every(w => r._s.includes(w));
  };
  const sorted = list => {
    const out = [...list];
    if (state.sort === 'az') out.sort((a, b) => a.title.localeCompare(b.title));
    else if (state.sort === 'quick') out.sort((a, b) => minutes(a.time) - minutes(b.time) || a.title.localeCompare(b.title));
    else out.sort((a, b) => b._i - a._i);
    return out;
  };

  /* ------------------------------------------------------------ render */
  const artOf = r => { let h = COLS[r.col].art; for (const c of r.cat) h += c.charCodeAt(0); return h % 4; };
  const emojiOf = r => r.emoji || COLS[r.col].emoji;

  function renderTabs() {
    const counts = { all: state.all.length };
    state.all.forEach(r => counts[r.col] = (counts[r.col] || 0) + 1);
    const tabs = [['all', 'All'], ...Object.entries(COLS).map(([k, v]) => [k, v.label])];
    $('#tabs').innerHTML = tabs.map(([k, l]) =>
      `<button role="tab" data-col="${k}" aria-selected="${state.col === k}">${l}<small>${(counts[k] || 0).toLocaleString()}</small></button>`).join('');
    $$('[data-count]').forEach(el => el.dataset.target = counts[el.dataset.count] || 0);
  }

  function renderChips() {
    const pool = state.all.filter(r => state.col === 'all' || r.col === state.col);
    const counts = {};
    pool.forEach(r => counts[r.cat] = (counts[r.cat] || 0) + 1);
    const cats = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (state.cat !== 'All' && !counts[state.cat]) state.cat = 'All';
    $('#chips').innerHTML = [['All', pool.length], ...cats].map(([c, n]) =>
      `<button data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}<small>${n}</small></button>`).join('');
  }

  function cardHTML(r, i) {
    const meta = [r.time && '⏱ ' + esc(r.time), r.ing.length ? '🧺 ' + r.ing.length + ' ingredients' : (r.src ? '▶ Video recipe' : ''), r.by && 'by ' + esc(r.by)].filter(Boolean);
    return `<article class="card" style="animation-delay:${Math.min(i % PAGE, 12) * 35}ms">
      <div class="card-art art-${artOf(r)}" data-cat="${esc(r.cat)}"${r.src && !r.img ? ` data-embed="${esc(r.src.replace(/[?#].*$/, '').replace(/\/?$/, '/') + 'embed/')}"` : ''}>
        ${r.img ? `<img class="card-img" src="${esc(r.img)}" alt="" loading="lazy">` : ''}
        ${r.src ? '<span class="play" aria-hidden="true">▶</span>' : ''}
        <span class="card-col">${esc(r.cat)}</span>
      </div>
      <div class="card-body"><h3>${esc(r.title)}</h3><div class="card-meta">${meta.map(m => `<span>${m}</span>`).join('')}</div></div>
      <button class="card-link" data-open="${esc(r.id)}" aria-label="Open recipe: ${esc(r.title)}"></button>
      <button class="heart ${favs.has(r.id) ? 'on' : ''}" data-fav="${esc(r.id)}" aria-pressed="${favs.has(r.id)}" aria-label="Save ${esc(r.title)}">${favs.has(r.id) ? '♥' : '♡'}</button>
    </article>`;
  }

  /* Real previews: load each video's cover frame into its card as it scrolls into view (a few at a time). */
  const thumbQueue = []; let thumbLoading = 0;
  const thumbIO = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { thumbIO.unobserve(en.target); thumbQueue.push(en.target); pumpThumbs(); }
  }), { rootMargin: '300px' });
  function pumpThumbs() {
    while (thumbLoading < 4 && thumbQueue.length) mountThumb(thumbQueue.shift());
  }
  function mountThumb(el) {
    if (!el.isConnected) return;
    thumbLoading++;
    let done = false;
    const finish = () => { if (done) return; done = true; thumbLoading--; pumpThumbs(); };
    const s = Math.max(.5, el.clientWidth / 326);
    const f = document.createElement('iframe');
    f.className = 'thumb';
    f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.setAttribute('scrolling', 'no');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.setAttribute('referrerpolicy', 'origin');
    f.style.cssText = `width:326px;height:${Math.ceil(el.clientHeight / s + 80)}px;top:${-58 * s}px;transform:scale(${s})`;
    f.addEventListener('load', () => { f.classList.add('on'); el.classList.add('has-thumb'); finish(); });
    f.src = el.dataset.embed;
    el.appendChild(f);
    setTimeout(finish, 7000);
  }
  const watchThumbs = () => $$('.card-art[data-embed]:not([data-w])').forEach(el => { el.dataset.w = 1; thumbIO.observe(el); });

  function renderGrid(append = false) {
    const list = sorted(state.all.filter(matches));
    const slice = list.slice(0, state.shown);
    const grid = $('#grid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty"><span>🫙</span>Nothing in the pantry for that.<br><small style="font-size:1rem;font-weight:500">Try another word or clear the filters.</small></div>`;
    } else if (append) {
      const from = grid.children.length;
      grid.insertAdjacentHTML('beforeend', slice.slice(from).map((r, i) => cardHTML(r, i)).join(''));
    } else {
      grid.innerHTML = slice.map(cardHTML).join('');
    }
    watchThumbs();
    const label = state.col === 'all' ? 'recipes' : COLS[state.col].label.toLowerCase();
    $('#status').textContent = `${list.length.toLocaleString()} ${label}${state.q ? ` matching “${state.q}”` : ''}${state.cat !== 'All' ? ` · ${state.cat}` : ''}${state.favOnly ? ' · favourites' : ''}`;
    const more = $('#moreBtn');
    more.hidden = slice.length >= list.length;
    more.textContent = `Show more (${(list.length - slice.length).toLocaleString()} left)`;
    $('#exploreWord').textContent = state.col === 'all' ? 'anything' : COLS[state.col].word;
  }

  function refresh() {
    state.shown = PAGE;
    renderTabs(); renderChips(); renderGrid();
    $('#favCount').textContent = favs.size;
  }

  function renderRibbon() {
    const n = {}; state.all.forEach(r => n[r.cat] = (n[r.cat] || 0) + 1);
    const cats = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 24);
    const html = cats.map(c => `<span>${esc(c)}</span>`).join('');
    $('#ribbon').innerHTML = html + html;
  }

  function renderQuick() {
    const q = [['🍚 Rice', 'dishes', 'Rice'], ['🍗 Chicken', 'dishes', 'Chicken'], ['🍝 Pasta', 'dishes', 'Pasta & Noodles'],
      ['🎂 Cakes', 'pastries', 'Cakes'], ['🍹 Cocktails', 'drinks', 'Cocktails'], ['🧄 Hacks', 'hacks', 'All']];
    $('#quick').innerHTML = q.map(([l, c, k]) => `<li><button data-qcol="${c}" data-qcat="${k}">${l}</button></li>`).join('');
  }

  function countUp() {
    $$('[data-count]').forEach(el => {
      const target = +el.dataset.target || 0, t0 = performance.now(), dur = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * e).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------ recipe sheet */
  const sheet = $('#recipe');
  function openRecipe(id, fromHash) {
    const r = state.all.find(x => x.id === id);
    if (!r) return;
    state.current = r;
    setWriter(false);
    $('#rHero').className = `sheet-hero art-${artOf(r)}`;
    const phone = $('#rPhone');
    $('#rVideoPane').hidden = !r.src; $('#rLayout').classList.toggle('no-video', !r.src);
    phone.innerHTML = r.src
      ? `<iframe src="${esc(r.src.replace(/[?#].*$/, '').replace(/\/?$/, '/') + 'embed/')}" title="Video preview: ${esc(r.title)}" loading="lazy" allowfullscreen allow="autoplay; fullscreen; encrypted-media; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="origin" scrolling="no"></iframe>`
      : '';
    $('#rCrumb').textContent = `${COLS[r.col].label} · ${r.cat}`;
    $('#rTitle').textContent = r.title;
    $('#rMeta').innerHTML = [r.time && '⏱ ' + r.time, r.serves && '🍽 Serves ' + r.serves, r.cuisine && '🌍 ' + r.cuisine]
      .filter(Boolean).map(m => `<li>${esc(m)}</li>`).join('');
    $('#ingH').firstChild.textContent = r.col === 'hacks' ? 'What you need ' : 'Ingredients ';
    $('#ingCount').textContent = r.ing.length; $('#ingCount').hidden = !r.ing.length;
    $('#rCopy').hidden = !r.ing.length; $('#rTitle').classList.toggle('long', r.title.length > 42);
    $('#rIng').innerHTML = r.ing.map(i => `<li><label><input type="checkbox"><span>${esc(i)}</span></label></li>`).join('')
      || `<li class="empty-note">This one has no ingredient list yet. ${r.src ? 'Play the video beside this and tap “Write the recipe” to add them as you watch.' : 'Tap “Write the recipe” to add them.'}</li>`;
    $('#rEdit').dataset.label = r.ing.length || r.steps.length ? '✏ Edit recipe' : '✏ Write the recipe'; $('#rEdit').textContent = $('#rEdit').dataset.label;
    $('#rSteps').innerHTML = r.steps.map(s => `<li>${esc(s)}</li>`).join('');
    $('#metH').hidden = !r.steps.length; $('#rSteps').hidden = !r.steps.length;
    const by = $('#rBy');
    by.hidden = !r.by && !r.u;
    by.innerHTML = r.u ? `Recipe by <b>${esc(r.by || '@' + r.u)}</b> <span>@${esc(r.u)}</span>` : `Recipe by ${esc(r.by)}`;
    const notes = $('#rNotes');
    notes.hidden = !r.notes;
    $('#rNotesText').textContent = r.notes;
    syncFavBtn();
    sheet.scrollTop = 0;
    if (!sheet.open) sheet.showModal();
    if (!fromHash) history.replaceState(null, '', '#/r/' + encodeURIComponent(id));
  }
  /* ---- write the recipe while the video plays alongside ---- */
  const writer = { open: false };
  function stepRow(text = '') {
    const li = document.createElement('li');
    li.innerHTML = '<textarea rows="2" placeholder="Describe this step…"></textarea><button type="button" class="w-del" aria-label="Remove step">✕</button>';
    li.querySelector('textarea').value = text;
    return li;
  }
  function setWriter(on) {
    writer.open = on;
    $('#rWriter').hidden = !on; $('#rBody').hidden = on;
    $('#rEdit').textContent = on ? '← Back to recipe' : ($('#rEdit').dataset.label || '✏ Write the recipe');
    if (on) {
      const r = state.current;
      $('#wIng').value = r.ing.join('\n');
      const ol = $('#wSteps'); ol.innerHTML = '';
      (r.steps.length ? r.steps : ['']).forEach(s => ol.appendChild(stepRow(s)));
      $('#wTime').value = r.time || ''; $('#wServes').value = r.serves || '';
      $('#wIng').focus({ preventScroll: true });
    }
  }
  async function saveWriter(e) {
    e.preventDefault();
    const r = state.current, item = state.base.find(x => x.id === r.id); if (!item) return;
    item.ing = $('#wIng').value.split('\n').map(s => s.trim()).filter(Boolean);
    item.steps = $$('#wSteps textarea').map(t => t.value.trim()).filter(Boolean);
    item.time = $('#wTime').value.trim(); item.serves = +$('#wServes').value || 0;
    try { await FC.saveLibrary(state.base); } catch { return toast('Could not save in this browser'); }
    const id = r.id; rebuild(state.base); refresh(); openRecipe(id, true); toast('Recipe saved ✓');
  }
  $('#rEdit').addEventListener('click', () => setWriter(!writer.open));
  $('#wCancel').addEventListener('click', () => setWriter(false));
  $('#wAdd').addEventListener('click', () => { const li = stepRow(); $('#wSteps').appendChild(li); li.querySelector('textarea').focus(); });
  $('#wSteps').addEventListener('click', e => {
    const b = e.target.closest('.w-del'); if (!b) return;
    const ol = $('#wSteps'); b.parentElement.remove(); if (!ol.children.length) ol.appendChild(stepRow());
  });
  $('#wSteps').addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#wAdd').click(); }
  });
  $('#rWriter').addEventListener('submit', saveWriter);

  const syncFavBtn = () => {
    const r = state.current; if (!r) return;
    $('#rFav').textContent = favs.has(r.id) ? '♥ Saved' : '♡ Save';
  };
  function toggleFav(id) {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set('fc_favs', [...favs]);
    $('#favCount').textContent = favs.size;
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => {
      const on = favs.has(id);
      b.classList.toggle('on', on); b.textContent = on ? '♥' : '♡'; b.setAttribute('aria-pressed', on);
    });
    syncFavBtn();
    if (state.favOnly && !favs.has(id)) renderGrid();
  }

  /* ------------------------------------------------------------ toast */
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a, [data-close]'); if (!t) return;
    if (t.dataset.open) return openRecipe(t.dataset.open);
    if (t.dataset.fav) return toggleFav(t.dataset.fav);
    if (t.matches('[data-close]')) return t.closest('dialog').close();
    if (t.dataset.col) { state.col = t.dataset.col; state.cat = 'All'; return refresh(); }
    if (t.dataset.cat) { state.cat = t.dataset.cat; return refresh(); }
    if (t.dataset.jump) {
      state.col = t.dataset.jump; state.cat = 'All'; state.favOnly = false;
      $('#favToggle').setAttribute('aria-pressed', false); refresh();
      if (t.tagName === 'BUTTON') $('#explore').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (t.dataset.qcol) {
      state.col = t.dataset.qcol; state.cat = t.dataset.qcat; state.q = ''; $('#q').value = ''; refresh();
      return $('#explore').scrollIntoView({ behavior: 'smooth' });
    }
  });
  // click on the backdrop closes dialogs
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  sheet.addEventListener('close', () => { $('#rPhone').innerHTML = ''; if (location.hash.startsWith('#/r/')) history.replaceState(null, '', location.pathname + location.search); });

  $('#moreBtn').addEventListener('click', () => { state.shown += PAGE; renderGrid(true); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; state.shown = PAGE; renderGrid(); });
  $('#favToggle').addEventListener('click', e => {
    state.favOnly = !state.favOnly; e.currentTarget.setAttribute('aria-pressed', state.favOnly);
    state.shown = PAGE; renderGrid(); if (state.favOnly) $('#explore').scrollIntoView({ behavior: 'smooth' });
  });
  let qt;
  $('#q').addEventListener('input', e => {
    clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); state.shown = PAGE; renderChips(); renderGrid(); }, 150);
  });
  $('#heroSearch')?.addEventListener('submit', e => {
    e.preventDefault(); state.q = $('#q').value.trim().toLowerCase(); state.col = 'all'; state.cat = 'All'; refresh();
    $('#explore').scrollIntoView({ behavior: 'smooth' });
  });
  $('#rFav').addEventListener('click', () => toggleFav(state.current.id));
  $('#rCopy').addEventListener('click', async () => {
    const r = state.current; if (!r.ing.length) return toast('No ingredients to copy yet');
    const text = `${r.title}\n\n` + r.ing.map(i => '• ' + i).join('\n');
    try { await navigator.clipboard.writeText(text); toast('Ingredients copied ✓'); } catch { toast('Copy not available here'); }
  });

  /* nav hide-on-scroll + reveal */
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; $('#nav').classList.toggle('hide', y > lastY && y > 400); lastY = y;
  }, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  $$('.tile, .cta, .explore-head, .rv').forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); });

  addEventListener('hashchange', () => {
    const m = location.hash.match(/^#\/r\/(.+)$/);
    if (m) openRecipe(decodeURIComponent(m[1]), true); else if (sheet.open) sheet.close();
  });

  /* ------------------------------------------------------------ boot */
  FC.loadLibrary().then(({ items, isSample }) => {
    rebuild(items); refresh();
    const empty = !items.length;
    $('#emptyVault').classList.toggle('hidden', !empty); $('#explore').classList.toggle('hidden', empty);
    const m = location.hash.match(/^#\/r\/(.+)$/);
    if (m) openRecipe(decodeURIComponent(m[1]), true);
  }).catch(() => { $('#status').textContent = 'Could not load recipes. Please refresh.'; });
})();
