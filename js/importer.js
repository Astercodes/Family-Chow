/* Reads an Instagram "Saved" data export (HTML) entirely in the browser. */
window.FC = window.FC || {};
(() => {
  const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'", '&#39;': "'", '&apos;': "'" };
  const unescapeHtml = s => s.replace(/&(?:amp|lt|gt|quot|apos|#0?39);|&#x([0-9a-f]+);|&#(\d+);/gi, (m, h, d) =>
    ENT[m.toLowerCase()] || String.fromCodePoint(h ? parseInt(h, 16) : parseInt(d, 10)));

  /* ---------- parse the two export files ---------- */
  FC.parsePosts = html => {
    const posts = new Map();
    for (const p of html.split(/(?=<td colspan="2" class="_a6_q">URL<div>)/).slice(1)) {
      const m = p.match(/href="(https:\/\/www\.instagram\.com\/[^"]+)"/);
      if (!m) continue;
      const cap = p.match(/>Caption<\/td><td class="_2piu _a6_r">([\s\S]*?)<\/td>/);
      const nm = p.match(/>Owner<\/h2>[\s\S]*?>Name<\/td><td class="_2piu _a6_r">([\s\S]*?)<\/td>/);
      const un = p.match(/>Owner<\/h2>[\s\S]*?>Username<\/td><td class="_2piu _a6_r">([\s\S]*?)<\/td>/);
      posts.set(m[1], { cap: cap ? cap[1] : '', name: nm ? nm[1] : '', user: un ? un[1] : '' });
    }
    return posts;
  };
  FC.parseCollections = html => {
    const out = new Map();
    const parts = html.split(/(?=<tr><td class="_a6_q">Name<\/td><td class="_2piu _a6_r">[^<]*<\/td><\/tr><tr><td class="_a6_q">Type<\/td>)/).slice(1);
    for (const b of parts) {
      const n = unescapeHtml(b.match(/^<tr><td class="_a6_q">Name<\/td><td class="_2piu _a6_r">([\s\S]*?)<\/td>/)[1]).trim();
      const urls = [...b.matchAll(/href="(https:\/\/www\.instagram\.com\/[^"]+)"/g)].map(x => x[1]);
      if (!out.has(n)) out.set(n, []);
      out.get(n).push(...urls);
    }
    return out;
  };

  /* Suggest where one of the visitor's collections belongs (they can change it). */
  FC.suggestCollection = name => {
    const n = name.toLowerCase();
    if (/drink|cocktail|smoothie|juice|beverage|mocktail|tea\b|coffee/.test(n)) return 'drinks';
    if (/pastr|pasteri|bak(e|ing)|cake|dessert|bread|cookie|sweet treat/.test(n)) return 'pastries';
    if (/kitchen|cooking (hack|tip)|food hack|hacks?\b.*(food|cook)|(food|cook).*hacks?/.test(n)) return 'hacks';
    if (/food|recipe|cook|meal|dinner|lunch|breakfast|snack|soup|stew|kids? (food|lunch|meal)|protein|nutrition|eat/.test(n)) return 'dishes';
    return '';
  };

  /* ---------- turn posts into recipes ---------- */
  const HASH = /(?<!\w)#\w+/g, MENTION = /(?<!\w)@[\w.]+/g, URLRE = /https?:\/\/\S+/g;
  const HEAD_ING = /^\W*(?:the\s+)?(?:ingredients?|what you(?:'|’)?ll need|you(?:'|’)?ll need|you will need|what you need|items needed|things you need)\b[^\n:]*[:\-–—]*\s*(.*)$/i;
  const HEAD_STEP = /^\W*(?:method|instructions?|directions?|steps?|procedure|how to (?:make|cook|prepare)|preparation|to make)\b[^\n:]*[:\-–—]*\s*(.*)$/i;
  const STOP = /^\W*(?:enjoy|notes?|tips?|follow|subscribe|share|save|like|comment|tag|dm\b|credit|music|call|order|whatsapp|link in bio|#)/i;
  const RULES = (window.FC_RULES.rules || []).map(([col, cat, rx]) => [col, cat, new RegExp(rx, 'g')]);
  const count = (re, s) => { re.lastIndex = 0; const m = s.match(re); return m ? m.length : 0; };

  const cleanLine = l => l.replace(HASH, '').replace(MENTION, '').replace(URLRE, '')
    .replace(/^[\s\-–—•*·▪️✔️✅👉➡️🔸🔹▶️►\u2022]+/u, '').replace(/^\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim().replace(/^[-–—•:\s]+|[-–—•:\s]+$/g, '');
  const splitInline = t => t.split(/[,;]\s*|\s+\+\s+|\n/).map(cleanLine).filter(Boolean);

  function extractSections(cap) {
    let ing = [], steps = [], mode = null;
    for (const raw of cap.split('\n')) {
      const l = raw.trim(); if (!l) continue;
      const mi = l.match(HEAD_ING), ms = l.match(HEAD_STEP);
      if (mi && l.length < 120) { mode = 'ing'; if (mi[1]) ing.push(...splitInline(mi[1])); continue; }
      if (ms && l.length < 120) { mode = 'step'; if (ms[1]) steps.push(cleanLine(ms[1])); continue; }
      if (STOP.test(l) || l.startsWith('#')) { mode = null; continue; }
      const c = cleanLine(l);
      if (mode === 'ing') { if (c && c.length <= 110) ing.push(c); else if (c) mode = null; }
      else if (mode === 'step' && c) steps.push(c);
    }
    return { ing: ing.filter(i => i.length > 1).slice(0, 40), steps: steps.slice(0, 30) };
  }

  function makeTitle(cap, cat, name) {
    let first = '';
    for (const l of cap.split('\n')) {
      const c = cleanLine(l);
      if (c.length >= 4 && !HEAD_ING.test(l) && !HEAD_STEP.test(l)) { first = c; break; }
    }
    first = first.replace(/^[^\w"\u201c\u2018(]+/u, '').replace(/\s+/g, ' ').replace(/\s+([,.!?:;])/g, '$1');
    if (first.length > 72) {
      const cut = first.split(/(?<=[.!?…])\s/)[0];
      first = cut.length >= 12 && cut.length <= 72 ? cut : first.slice(0, 70).replace(/\s+\S*$/, '') + '…';
    }
    first = first.replace(/^[\s\-–—:|]+|[\s\-–—:|]+$/g, '');
    if (first.length < 4) return name ? `${cat} by ${name}` : `Saved ${cat.toLowerCase()}`;
    return first[0].toUpperCase() + first.slice(1);
  }

  function classify(col, title, cap, tags) {
    const t = title.toLowerCase(), c = (cap + ' ' + tags).toLowerCase();
    let best = null, score = 0;
    for (const [rc, cat, re] of RULES) {
      if (rc !== col) continue;
      const s = 3 * count(re, t) + count(re, c);
      if (s > score) { best = cat; score = s; }
    }
    return best || FC_RULES.defaultCat[col];
  }
  function emojiFor(cat, text) {
    const t = text.toLowerCase();
    for (const [rx, e] of FC_RULES.keywordEmoji) if (new RegExp(rx).test(t)) return e;
    return FC_RULES.emoji[cat] || '🍽️';
  }
  const cleanName = n => { n = n.split(/\s*[|•·]\s*/)[0].trim(); return n.length > 40 ? n.slice(0, 38).replace(/\s+\S*$/, '') + '…' : n; };

  /* mapping: Map<collectionName, 'dishes'|'hacks'|'pastries'|'drinks'> - unmapped collections are ignored. */
  FC.buildItems = (posts, collections, mapping, existing = []) => {
    const seen = new Set(existing.map(i => i.src).filter(Boolean));
    const items = [];
    const order = [...mapping.keys()].sort((a, b) => (mapping.get(a) === 'dishes') - (mapping.get(b) === 'dishes')); // specific shelves win over the big food one
    const stamp = Date.now().toString(36);
    for (const cname of order) {
      const col = mapping.get(cname);
      for (const url of collections.get(cname) || []) {
        if (seen.has(url) || !posts.has(url)) continue;
        seen.add(url);
        const p = posts.get(url);
        const cap = unescapeHtml(p.cap.replace(/<br\s*\/?>/gi, '\n')).trim();
        const name = unescapeHtml(p.name).trim(), user = unescapeHtml(p.user).trim();
        const tags = (cap.match(HASH) || []).map(t => t.slice(1)).join(' ');
        const { ing, steps } = extractSections(cap);
        const cat = classify(col, makeTitle(cap, 'Recipe', name), cap, tags);
        const title = makeTitle(cap, cat, name || user);
        let body = cap.split('\n').map(cleanLine).join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 1400);
        const it = { id: `i${stamp}_${existing.length + items.length}`, title, col, cat, emoji: emojiFor(cat, title + ' ' + tags), src: url, by: cleanName(name || user), u: user };
        if (ing.length) it.ing = ing;
        if (steps.length) it.steps = steps;
        if (body && body.toLowerCase() !== title.toLowerCase() && !(ing.length && body.length < 20)) it.notes = body;
        items.push(it);
      }
    }
    return items;
  };
})();
