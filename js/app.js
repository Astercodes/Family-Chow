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
    return {
      id: r.id || 'x' + i, title: r.title || 'Untitled', col: COLS[r.col] ? r.col : 'dishes',
      cat: r.cat || 'More', cuisine: r.cuisine || '', time: r.time || '', serves: r.serves || 0,
      emoji: r.emoji || '', ing, steps, src: r.src || '', by: r.by || '', u: r.u || '', notes: r.notes || '', _i: i,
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
      <div class="card-art art-${artOf(r)}" data-cat="${esc(r.cat)}">
        <span class="card-emoji" aria-hidden="true">${emojiOf(r)}</span>
        <span class="card-col">${esc(r.cat)}</span>
      </div>
      <div class="card-body"><h3>${esc(r.title)}</h3><div class="card-meta">${meta.map(m => `<span>${m}</span>`).join('')}</div></div>
      <button class="card-link" data-open="${esc(r.id)}" aria-label="Open recipe: ${esc(r.title)}"></button>
      <button class="heart ${favs.has(r.id) ? 'on' : ''}" data-fav="${esc(r.id)}" aria-pressed="${favs.has(r.id)}" aria-label="Save ${esc(r.title)}">${favs.has(r.id) ? '♥' : '♡'}</button>
    </article>`;
  }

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
    $('#rHero').className = `sheet-hero art-${artOf(r)}`;
    $('#rEmoji').textContent = emojiOf(r);
    $('#rCrumb').textContent = `${COLS[r.col].label} · ${r.cat}`;
    $('#rTitle').textContent = r.title;
    $('#rMeta').innerHTML = [r.time && '⏱ ' + r.time, r.serves && '🍽 Serves ' + r.serves, r.cuisine && '🌍 ' + r.cuisine]
      .filter(Boolean).map(m => `<li>${esc(m)}</li>`).join('');
    const src = $('#rSrc');
    src.hidden = !r.src; if (r.src) src.href = r.src;
    $('#ingH').firstChild.textContent = r.col === 'hacks' ? 'What you need ' : 'Ingredients ';
    $('#ingCount').textContent = r.ing.length; $('#ingCount').hidden = !r.ing.length;
    $('#rCopy').hidden = !r.ing.length; $('#rTitle').classList.toggle('long', r.title.length > 42);
    $('#rIng').innerHTML = r.ing.map(i => `<li><label><input type="checkbox"><span>${esc(i)}</span></label></li>`).join('')
      || `<li class="empty-note">The creator didn’t list ingredients in the caption — they’re shown in the video. ${r.src ? 'Watch it, then add them below.' : ''}</li>`;
    $('#rSteps').innerHTML = r.steps.map(s => `<li>${esc(s)}</li>`).join('');
    $('#metH').hidden = !r.steps.length; $('#rSteps').hidden = !r.steps.length;
    const by = $('#rBy');
    by.hidden = !r.by && !r.u;
    by.innerHTML = r.u ? `Recipe by <a href="https://www.instagram.com/${encodeURIComponent(r.u)}/" target="_blank" rel="noopener">${esc(r.by || '@' + r.u)}</a> <span>@${esc(r.u)}</span>` : `Recipe by ${esc(r.by)}`;
    const notes = $('#rNotes');
    notes.hidden = !r.notes;
    $('#rNotesText').textContent = r.notes;
    const w = $('#rWatch'); w.hidden = !r.src; if (r.src) w.href = r.src;
    $('#editBox').hidden = true; $('#rEdit').hidden = false;
    syncFavBtn();
    sheet.scrollTop = 0;
    if (!sheet.open) sheet.showModal();
    if (!fromHash) history.replaceState(null, '', '#/r/' + encodeURIComponent(id));
  }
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
  sheet.addEventListener('close', () => { if (location.hash.startsWith('#/r/')) history.replaceState(null, '', location.pathname + location.search); });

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
  $('#heroSearch').addEventListener('submit', e => {
    e.preventDefault(); state.q = $('#q').value.trim().toLowerCase(); state.col = 'all'; state.cat = 'All'; refresh();
    $('#explore').scrollIntoView({ behavior: 'smooth' });
  });
  $('#rFav').addEventListener('click', () => toggleFav(state.current.id));
  $('#rCopy').addEventListener('click', async () => {
    const r = state.current; if (!r.ing.length) return toast('No ingredients to copy yet');
    const text = `${r.title}\n\n` + r.ing.map(i => '• ' + i).join('\n');
    try { await navigator.clipboard.writeText(text); toast('Ingredients copied ✓'); } catch { toast('Copy not available here'); }
  });

  /* add your own ingredients / method to any saved video */
  $('#rEdit').addEventListener('click', () => {
    const r = state.current;
    $('#eIng').value = r.ing.join('\n'); $('#eSteps').value = r.steps.join('\n');
    $('#editBox').hidden = false; $('#rEdit').hidden = true; $('#eIng').focus();
  });
  $('#eCancel').addEventListener('click', () => { $('#editBox').hidden = true; $('#rEdit').hidden = false; });
  $('#eSave').addEventListener('click', () => {
    const r = state.current, lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
    edits[r.id] = { ing: lines($('#eIng').value), steps: lines($('#eSteps').value) };
    store.set('fc_edits', edits);
    const id = r.id; rebuild(state.base); renderGrid();
    openRecipe(id, true); toast('Saved ✓');
  });

  /* add recipe + import/export */
  const addDlg = $('#addDlg');
  const openAdd = () => {
    $('#catList').innerHTML = [...new Set(state.all.map(r => r.cat))].map(c => `<option value="${esc(c)}">`).join('');
    addDlg.showModal();
  };
  $('#addBtn').addEventListener('click', openAdd);
  $('#addBtn2').addEventListener('click', openAdd);
  $('#addForm').addEventListener('submit', e => {
    const f = Object.fromEntries(new FormData(e.target));
    const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
    user.push({ id: 'u' + Date.now(), title: f.title.trim(), col: f.col, cat: f.cat.trim(), cuisine: f.cuisine.trim(), time: f.time.trim(), src: f.src.trim(), ing: lines(f.ing), steps: lines(f.steps) });
    if (!store.set('fc_user', user)) toast('Storage full — export your recipes soon');
    else toast('Recipe saved ✓');
    e.target.reset(); rebuild(state.base); renderRibbon(); refresh();
  });
  $('#exportBtn').addEventListener('click', () => {
    if (!user.length) return toast('Nothing to export yet — add a recipe first');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(user, null, 1)], { type: 'application/json' })), download: 'family-chow-recipes.json' });
    a.click(); URL.revokeObjectURL(a.href);
  });
  $('#importFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const arr = (Array.isArray(data) ? data : []).filter(r => r && r.title);
      const have = new Set([...state.base, ...user].map(r => r.id));
      let n = 0;
      arr.forEach((r, i) => { if (!r.id || have.has(r.id)) r.id = 'u' + Date.now() + '_' + i; user.push(r); n++; });
      if (!store.set('fc_user', user)) toast('Imported, but too big to keep after you close the tab');
      else toast(`Imported ${n.toLocaleString()} recipes ✓`);
      rebuild(state.base); renderRibbon(); refresh();
    } catch { toast('That file is not valid recipe JSON'); }
    e.target.value = '';
  });

  /* nav hide-on-scroll + reveal */
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; $('#nav').classList.toggle('hide', y > lastY && y > 400); lastY = y;
  }, { passive: true });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  $$('.tile, .cta, .explore-head').forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); });

  addEventListener('hashchange', () => {
    const m = location.hash.match(/^#\/r\/(.+)$/);
    if (m) openRecipe(decodeURIComponent(m[1]), true); else if (sheet.open) sheet.close();
  });

  /* ------------------------------------------------------------ boot */
  fetch('data/recipes.json').then(r => r.json()).then(base => {
    rebuild(base); renderQuick(); renderRibbon(); refresh(); countUp();
    const m = location.hash.match(/^#\/r\/(.+)$/);
    if (m) openRecipe(decodeURIComponent(m[1]), true);
  }).catch(() => { $('#status').textContent = 'Could not load recipes. Please refresh.'; });
})();
