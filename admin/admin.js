/* Family Chow admin. Edits are stored in this browser (localStorage) and can be
   exported as a merged recipes.json to publish. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const COLS = { dishes: 'Dishes', hacks: 'Kitchen Hacks', pastries: 'Pastries', drinks: 'Drinks' };
  const PAGE = 50;
  let base = [], user = store.get('fc_user', []), edits = store.get('fc_edits', {});
  let list = [], shown = PAGE, current = null;

  const merged = () => [...base, ...user].map(r => ({ ...r, ...(edits[r.id] || {}) }));
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); };

  function stats() {
    const all = merged(), has = all.filter(r => (r.ing || []).length).length;
    const cells = [[all.length, 'Total saved'], [has, 'With ingredients'], [all.length - has, 'Need ingredients'],
      [Object.keys(edits).length, 'Edited by you'], [user.length, 'Added by you']];
    $('#stats').innerHTML = cells.map(([n, l]) => `<div class="a-stat"><b>${n.toLocaleString()}</b><span>${l}</span></div>`).join('');
    $('#cats').innerHTML = [...new Set(all.map(r => r.cat))].map(c => `<option value="${esc(c)}">`).join('');
  }

  function filter() {
    const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean), col = $('#fcol').value, st = $('#fstate').value;
    list = merged().filter(r => {
      if (col && r.col !== col) return false;
      const has = (r.ing || []).length > 0;
      if (st === 'missing' && has) return false;
      if (st === 'done' && !has) return false;
      if (st === 'edited' && !edits[r.id]) return false;
      const s = (r.title + ' ' + r.cat + ' ' + (r.by || '') + ' ' + (r.notes || '')).toLowerCase();
      return q.every(w => s.includes(w));
    });
  }

  function render() {
    filter();
    $('#count').textContent = `${list.length.toLocaleString()} recipes`;
    $('#rows').innerHTML = list.slice(0, shown).map(r => `<li data-id="${esc(r.id)}" class="${current && current.id === r.id ? 'on' : ''}">
      <span class="em">${r.emoji || '🍽️'}</span>
      <span class="t"><b>${esc(r.title)}</b><small>${esc(COLS[r.col] || r.col)} · ${esc(r.cat)}${r.by ? ' · ' + esc(r.by) : ''}</small></span>
      <span class="tag ${(r.ing || []).length ? 'ok' : 'miss'}">${(r.ing || []).length ? r.ing.length + ' ing.' : 'needs ingredients'}</span></li>`).join('');
    $('#more').hidden = shown >= list.length;
    stats();
  }

  function open(r, isNew) {
    current = r;
    const f = $('#editor'); f.hidden = false;
    $('#eHead').textContent = isNew ? 'New recipe' : 'Edit recipe';
    f.title.value = r.title || ''; f.col.value = r.col || 'dishes'; f.cat.value = r.cat || '';
    f.src.value = r.src || ''; f.ing.value = (r.ing || []).join('\n'); f.steps.value = (r.steps || []).join('\n');
    $('#eWatch').hidden = !r.src; if (r.src) $('#eWatch').href = r.src;
    $('#cap').hidden = !r.notes; $('#capText').textContent = r.notes || '';
    $('#eReset').hidden = isNew || !edits[r.id];
    f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    render();
  }

  const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);

  $('#rows').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    open(list.find(r => r.id === li.dataset.id), false);
  });
  $('#editor').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, data = { title: f.title.value.trim(), col: f.col.value, cat: f.cat.value.trim(), src: f.src.value.trim(), ing: lines(f.ing.value), steps: lines(f.steps.value) };
    const u = user.find(x => x.id === current.id);
    if (u) { Object.assign(u, data); store.set('fc_user', user); }
    else { edits[current.id] = data; store.set('fc_edits', edits); }
    if (current._new) { delete current._new; }
    toast('Saved ✓'); current = { ...current, ...data }; render();
  });
  $('#eReset').addEventListener('click', () => {
    delete edits[current.id]; store.set('fc_edits', edits);
    open(merged().find(r => r.id === current.id), false); toast('Edits removed');
  });
  $('#eClose').addEventListener('click', () => { $('#editor').hidden = true; current = null; render(); });
  $('#addNew').addEventListener('click', () => {
    const r = { id: 'u' + Date.now(), title: '', col: 'dishes', cat: '', ing: [], steps: [], src: '' };
    user.push(r); store.set('fc_user', user); open(r, true);
  });
  ['#q', '#fcol', '#fstate'].forEach(s => $(s).addEventListener('input', () => { shown = PAGE; render(); }));
  $('#more').addEventListener('click', () => { shown += PAGE; render(); });

  $('#exportAll').addEventListener('click', () => {
    const out = merged().filter(r => r.title).map(({ _new, ...r }) => r);
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' })), download: 'recipes.json' });
    a.click(); URL.revokeObjectURL(a.href);
    toast(`Downloaded ${out.length.toLocaleString()} recipes — replace data/recipes.json and push`);
  });
  $('#importFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const arr = JSON.parse(await file.text());
      if (!Array.isArray(arr)) throw 0;
      const have = new Set([...base, ...user].map(r => r.id)); let n = 0;
      arr.filter(r => r && r.title).forEach((r, i) => { if (!r.id || have.has(r.id)) r.id = 'u' + Date.now() + '_' + i; user.push(r); n++; });
      store.set('fc_user', user); toast(`Imported ${n} recipes ✓`); render();
    } catch { toast('That file is not valid recipe JSON'); }
    e.target.value = '';
  });

  fetch('../data/recipes.json').then(r => r.json()).then(d => { base = d; render(); })
    .catch(() => { $('#count').textContent = 'Could not load recipes.'; });
})();
