/* My Vault portal: import, manage and back up the visitor's own recipes (all in-browser). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLS = { dishes: 'Dishes', hacks: 'Kitchen Hacks', pastries: 'Pastries', drinks: 'Drinks' };
  const PAGE = 50;
  const tick = () => new Promise(r => setTimeout(r, 30));
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2800); };

  let items = [], isSample = true, list = [], shown = PAGE, current = null;

  /* ---------- sign-in screen (no real auth: guests go straight in) ---------- */
  const enter = () => { $('#gate').classList.add('hidden'); $('#portal').classList.remove('hidden'); sessionStorage.setItem('fc_in', '1'); window.scrollTo(0, 0); };
  $('#guest').addEventListener('click', enter);
  if (sessionStorage.getItem('fc_in')) enter();

  /* ---------- tabs ---------- */
  function tab(name) {
    $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
    ['import', 'manage', 'backup'].forEach(t => $('#tab-' + t).classList.toggle('hidden', t !== name));
    if (name === 'manage') render();
  }
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));

  /* ---------- library ---------- */
  async function load() {
    ({ items, isSample } = await FC.loadLibrary());
    $('#sampleBanner').classList.toggle('hidden', !isSample);
    stats();
  }
  const save = async () => { await FC.saveLibrary(items); isSample = false; $('#sampleBanner').classList.add('hidden'); stats(); };

  function stats() {
    const has = items.filter(r => (r.ing || []).length).length;
    const cells = [[items.length, isSample ? 'Sample recipes' : 'In my vault'], [has, 'With ingredients'], [items.length - has, 'Need ingredients']];
    $('#stats').innerHTML = cells.map(([n, l]) => `<div class="a-stat"><b>${n.toLocaleString()}</b><span>${l}</span></div>`).join('');
    $('#cats').innerHTML = [...new Set(items.map(r => r.cat))].map(c => `<option value="${esc(c)}">`).join('');
  }

  /* ---------- import wizard ---------- */
  let posts = null, colls = null;
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', ev => readFiles([...ev.dataTransfer.files]));
  $('#files').addEventListener('change', ev => readFiles([...ev.target.files]));

  async function readFiles(files) {
    const st = $('#fileStatus');
    posts = colls = null;
    try {
      for (const f of files) {
        st.textContent = `Reading ${f.name}…`; await tick();
        const html = await f.text();
        if (/<h1[^>]*>Saved collections</.test(html.slice(0, 20000))) { st.textContent = `Reading collections from ${f.name}…`; await tick(); colls = FC.parseCollections(html); }
        else if (/<h1[^>]*>Saved posts</.test(html.slice(0, 20000))) { st.textContent = `Reading posts from ${f.name}…`; await tick(); posts = FC.parsePosts(html); }
        else st.textContent = `${f.name} isn’t a saved posts or saved collections file.`;
      }
      if (!posts || !colls) {
        st.textContent = `${posts ? '✓ saved posts' : '✗ saved_posts.html missing'} · ${colls ? '✓ saved collections' : '✗ saved_collections.html missing'} — please add the missing file.`;
        return;
      }
      st.textContent = `✓ Read ${posts.size.toLocaleString()} saved posts in ${colls.size.toLocaleString()} collections.`;
      showMapping();
    } catch (e) {
      console.error(e); st.textContent = 'Sorry, I could not read those files. Please choose the HTML format when you download from Instagram.';
    }
  }

  function showMapping() {
    $('#stepMap').classList.remove('hidden');
    const rows = [...colls.entries()].filter(([, u]) => u.length).sort((a, b) => b[1].length - a[1].length);
    $('#mapIntro').textContent = `Choose where each collection belongs. Anything set to “Don’t import” is ignored and never stored. I pre-selected the ones that look like food.`;
    $('#map').innerHTML = rows.map(([n, u], i) => {
      const sug = FC.suggestCollection(n);
      return `<tr data-name="${esc(n.toLowerCase())}"><td>${esc(n)}</td><td>${u.length.toLocaleString()}</td><td><select data-i="${i}">
        <option value="">Don’t import</option>${Object.entries(COLS).map(([k, l]) => `<option value="${k}" ${sug === k ? 'selected' : ''}>${l}</option>`).join('')}</select></td></tr>`;
    }).join('');
    $('#map').dataset.names = JSON.stringify(rows.map(r => r[0]));
    $('#stepMap').scrollIntoView({ behavior: 'smooth' });
  }
  $('#mapSearch').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('#map tr').forEach(tr => tr.classList.toggle('hidden', q && !tr.dataset.name.includes(q)));
  });
  $('#cancelImport').addEventListener('click', () => { posts = colls = null; $('#stepMap').classList.add('hidden'); $('#fileStatus').textContent = ''; $('#files').value = ''; });

  $('#doImport').addEventListener('click', async () => {
    const names = JSON.parse($('#map').dataset.names), mapping = new Map();
    $$('#map select').forEach(s => { if (s.value) mapping.set(names[+s.dataset.i], s.value); });
    const st = $('#importStatus');
    if (!mapping.size) { st.textContent = 'Pick at least one collection first.'; return; }
    st.textContent = 'Building your vault…'; await tick();
    const merge = $('#merge').checked && !isSample;
    const added = FC.buildItems(posts, colls, mapping, merge ? items : []);
    items = merge ? [...items, ...added] : added;
    await save();
    posts = colls = null;
    st.innerHTML = `✓ Imported <b>${added.length.toLocaleString()}</b> recipes. <a href="../#explore">Open my recipes ↗</a>`;
    toast(`Imported ${added.length.toLocaleString()} recipes ✓`);
  });

  /* ---------- manage recipes ---------- */
  function filter() {
    const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean), col = $('#fcol').value, st = $('#fstate').value;
    list = items.filter(r => {
      if (col && r.col !== col) return false;
      const has = (r.ing || []).length > 0;
      if (st === 'missing' && has) return false;
      if (st === 'done' && !has) return false;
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
  }
  function open(r, isNew) {
    if (isSample) { toast('Import your own saves first — the samples are read-only.'); return; }
    current = r;
    const f = $('#editor'); f.hidden = false;
    $('#eHead').textContent = isNew ? 'New recipe' : 'Edit recipe';
    f.title.value = r.title || ''; f.col.value = r.col || 'dishes'; f.cat.value = r.cat || '';
    f.src.value = r.src || ''; f.ing.value = (r.ing || []).join('\n'); f.steps.value = (r.steps || []).join('\n');
    $('#ePreview').hidden = !r.src; $('#ePhone').classList.add('hidden'); $('#ePhone').innerHTML = '';
    $('#cap').hidden = !r.notes; $('#capText').textContent = r.notes || '';
    f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    render();
  }
  $('#ePreview').addEventListener('click', () => {
    const src = current && current.src; if (!src) return;
    const ph = $('#ePhone'); ph.classList.remove('hidden');
    ph.innerHTML = `<iframe src="${esc(src.replace(/[?#].*$/, '').replace(/\/?$/, '/') + 'embed/')}" title="Video preview" allowfullscreen allow="autoplay; fullscreen; encrypted-media" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="origin" scrolling="no"></iframe>`;
  });
  const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  $('#rows').addEventListener('click', e => { const li = e.target.closest('li'); if (li) open(items.find(r => r.id === li.dataset.id), false); });
  $('#editor').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    Object.assign(current, { title: f.title.value.trim(), col: f.col.value, cat: f.cat.value.trim(), src: f.src.value.trim(), ing: lines(f.ing.value), steps: lines(f.steps.value) });
    await save(); toast('Saved ✓'); render();
  });
  $('#eDelete').addEventListener('click', async () => {
    if (!current || !confirm('Delete this recipe from your vault?')) return;
    items = items.filter(r => r !== current); current = null; $('#editor').hidden = true; await save(); render(); toast('Deleted');
  });
  $('#eClose').addEventListener('click', () => { $('#editor').hidden = true; current = null; render(); });
  $('#addNew').addEventListener('click', async () => {
    if (isSample) { items = []; isSample = false; }
    const r = { id: 'u' + Date.now().toString(36), title: '', col: 'dishes', cat: '', ing: [], steps: [], src: '' };
    items.push(r); current = r; open(r, true);
  });
  ['#q', '#fcol', '#fstate'].forEach(s => $(s).addEventListener('input', () => { shown = PAGE; render(); }));
  $('#more').addEventListener('click', () => { shown += PAGE; render(); });

  /* ---------- backup & privacy ---------- */
  $('#exportAll').addEventListener('click', () => {
    if (isSample) return toast('Nothing of yours to download yet');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(items)], { type: 'application/json' })), download: 'my-family-chow-vault.json' });
    a.click(); URL.revokeObjectURL(a.href);
  });
  $('#restoreFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const arr = JSON.parse(await file.text());
      if (!Array.isArray(arr) || !arr.every(r => r && r.title)) throw 0;
      items = arr; await save(); toast(`Restored ${arr.length.toLocaleString()} recipes ✓`);
    } catch { toast('That file is not a Family Chow backup'); }
    e.target.value = '';
  });
  $('#wipe').addEventListener('click', async () => {
    if (!confirm('This permanently deletes your vault from this browser. Download a backup first if you want to keep it. Continue?')) return;
    await FC.clearLibrary(); await load(); toast('Vault deleted');
  });

  load();
})();
