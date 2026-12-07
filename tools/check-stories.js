// Validates story files.  Usage: node tools/check-stories.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'js', 'stories');
const ctx = { STORIES: [] };
vm.createContext(ctx);
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { console.log('✗ ' + f + ': ' + e.message); process.exitCode = 1; }
}

const WS = ['who', 'what', 'when', 'where', 'why', 'how'];
const VALUES = ['timeliness', 'proximity', 'impact', 'prominence', 'conflict', 'human', 'novelty'];
const TYPES = ['official', 'eyewitness', 'victim', 'expert', 'participant', 'anonymous'];
const KINDS = ['press', 'social', 'notice', 'report', 'chat', 'email', 'letter'];
const HAIR = ['short', 'long', 'bun', 'curly', 'bald', 'hijab', 'spiky', 'ponytail'];
const OUTFIT = ['shirt', 'uniform', 'vest', 'lab', 'suit', 'batik', 'tshirt'];
const HATS = [undefined, null, 'helmet', 'police', 'cap', 'peci', 'hardhat'];
const SKY = ['day', 'night', 'storm', 'indoor', 'dawn', 'sea'];

const ids = new Set();
for (const s of ctx.STORIES) {
  const errs = [], warns = [];
  const E = (m) => errs.push(m), W = (m) => warns.push(m);
  if (ids.has(s.id)) E('duplicate id'); ids.add(s.id);
  for (const k of ['id', 'desk', 'order', 'title', 'icon', 'blurb', 'blurbTr', 'start', 'deadline', 'tip', 'brief', 'vocab', 'clues', 'sources', 'docs', 'hq', 'places', 'write'])
    if (s[k] == null) E('missing ' + k);
  if (errs.length) { report(s, errs, warns); continue; }
  if (![1, 2, 3].includes(s.desk)) E('desk must be 1-3');
  if (s.deadline - s.start < 240) W('deadline is very tight');
  if (!VALUES.includes(s.tip.value)) E('tip.value invalid');
  (s.tip.ok || []).forEach((v) => VALUES.includes(v) || E('tip.ok invalid ' + v));
  if (!s.tip.t || !s.tip.tr) E('tip needs t and tr');

  const vocab = s.vocab;
  const marks = (txt, where) => {
    String(txt || '').replace(/\[\[([^\]]+)\]\]/g, (m, inner) => {
      const key = inner.includes('|') ? inner.split('|')[1] : inner;
      if (!vocab[key]) E(`unknown vocab key "${key}" in ${where}`);
      return m;
    });
  };
  for (const [k, v] of Object.entries(vocab)) for (const f of ['w', 'pos', 'def', 'tr', 'ex']) if (!v[f]) E(`vocab ${k} missing ${f}`);

  // clues
  for (const w of WS) {
    const n = Object.values(s.clues).filter((c) => c.w === w && !c.fake).length;
    if (n !== 1) E(`need exactly 1 true clue for ${w}, found ${n}`);
  }
  for (const [k, c] of Object.entries(s.clues)) {
    if (c.w !== null && !WS.includes(c.w)) E(`clue ${k} has bad w`);
    if ((c.fake || c.w === null) && !c.why) E(`clue ${k} needs why`);
    if (!c.t) E(`clue ${k} missing t`);
  }
  const givers = {};
  const give = (clue, who) => { if (!clue) return; if (!s.clues[clue]) E(`${who} gives unknown clue ${clue}`); (givers[clue] = givers[clue] || []).push(who); };

  // sources
  for (const [k, p] of Object.entries(s.sources)) {
    if (!TYPES.includes(p.type)) E(`source ${k} bad type`);
    const L = p.look || {};
    if (!(L.skin >= 0 && L.skin <= 4)) E(`source ${k} look.skin`);
    if (!HAIR.includes(L.hair)) E(`source ${k} look.hair`);
    if (!OUTFIT.includes(L.outfit)) E(`source ${k} look.outfit`);
    if (!HATS.includes(L.hat)) E(`source ${k} look.hat`);
    if (!/^#[0-9a-f]{3,6}$/i.test(L.top || '') || !/^#[0-9a-f]{3,6}$/i.test(L.hairC || '')) E(`source ${k} look colours`);
    if (!p.greet || !p.greet.t || !p.greet.tr) E(`source ${k} greet`);
    if (!p.qs || p.qs.length < 2) E(`source ${k} needs questions`);
    (p.qs || []).forEach((q, i) => {
      const w = `source ${k} q${i}`;
      if (!q.q.includes('___')) E(w + ' q needs ___');
      if (!q.opts || q.opts.length !== 4) E(w + ' needs 4 opts');
      if (!(q.a >= 0 && q.a < 4)) E(w + ' bad a');
      if (new Set(q.opts).size !== 4) E(w + ' duplicate opts');
      if (!q.r || !q.tr) E(w + ' needs r and tr');
      marks(q.r, w);
      give(q.clue, 'src:' + k);
    });
  }
  // docs
  for (const [k, d] of Object.entries(s.docs)) {
    if (!KINDS.includes(d.kind)) E(`doc ${k} bad kind`);
    for (const f of ['from', 'title', 'body', 'tr', 'check', 'clue']) if (!d[f]) E(`doc ${k} missing ${f}`);
    if (d.check) { if (!d.check.opts || d.check.opts.length !== 4 || !(d.check.a >= 0 && d.check.a < 4)) E(`doc ${k} check opts/a`); }
    marks(d.body, 'doc ' + k);
    give(d.clue, 'doc:' + k);
  }
  for (const [k, c] of Object.entries(s.clues)) if (!givers[k]) E(`clue ${k} cannot be found anywhere`);
  for (const w of WS) {
    const k = Object.keys(s.clues).find((x) => s.clues[x].w === w && !s.clues[x].fake);
    if (k && (givers[k] || []).length < 2) W(`true clue ${k} has only one giver`);
  }

  // places
  const placedSrc = {}, placedDoc = {};
  (s.hq.docs || []).forEach((d) => { if (!s.docs[d]) E('hq doc unknown ' + d); placedDoc[d] = (placedDoc[d] || 0) + 1; });
  if (s.places.length < 4 || s.places.length > 6) W('4-6 places recommended');
  for (const pl of s.places) {
    for (const f of ['id', 'name', 'icon', 'x', 'y', 'art', 'sky', 'desc', 'descTr', 'people', 'docs', 'photo']) if (pl[f] == null) E(`place ${pl.id} missing ${f}`);
    if (!SKY.includes(pl.sky)) E(`place ${pl.id} bad sky`);
    if (pl.x < 6 || pl.x > 94 || pl.y < 6 || pl.y > 94) E(`place ${pl.id} position out of range`);
    if (Math.hypot(pl.x - 50, pl.y - 52) < 8) E(`place ${pl.id} too close to newsroom`);
    (pl.people || []).forEach((p) => { if (!s.sources[p]) E(`place ${pl.id} unknown person ${p}`); placedSrc[p] = (placedSrc[p] || 0) + 1; });
    (pl.docs || []).forEach((d) => { if (!s.docs[d]) E(`place ${pl.id} unknown doc ${d}`); placedDoc[d] = (placedDoc[d] || 0) + 1; });
    if (pl.photo && !(pl.photo.cap && pl.photo.fit >= 0 && pl.photo.fit <= 2)) E(`place ${pl.id} photo`);
  }
  for (const k of Object.keys(s.sources)) if (placedSrc[k] !== 1) E(`source ${k} placed ${placedSrc[k] || 0} times`);
  for (const k of Object.keys(s.docs)) if (placedDoc[k] !== 1) E(`doc ${k} placed ${placedDoc[k] || 0} times`);
  if (!s.places.some((p) => p.photo && p.photo.fit === 2)) E('no photo with fit 2');
  for (let i = 0; i < s.places.length; i++) for (let j = i + 1; j < s.places.length; j++) {
    const a = s.places[i], b = s.places[j];
    if (Math.hypot(a.x - b.x, a.y - b.y) < 9) W(`places ${a.id} and ${b.id} overlap on the map`);
  }
  const hasOfficial = Object.values(s.sources).some((p) => p.type === 'official');
  if (!hasOfficial) E('needs at least one official source');

  // write
  const wr = s.write;
  if (!wr.headlines || wr.headlines.length !== 4 || wr.headlines.filter((h) => h.ok).length !== 1) E('headlines: 4 with exactly 1 ok');
  (wr.headlines || []).forEach((h, i) => h.why || E('headline ' + i + ' needs why'));
  const L = wr.lead || {};
  if (!L.model || !L.chunks || L.chunks.length < 3 || !L.orders || !L.decoy || !L.keys) E('lead incomplete');
  else {
    L.orders.forEach((o) => { if (o.length !== L.chunks.length || new Set(o).size !== o.length) E('lead order invalid'); });
    for (const w of WS) if (!Array.isArray(L.keys[w]) || !L.keys[w].length) E('lead.keys.' + w + ' missing');
    const model = L.model.toLowerCase();
    const hits = WS.filter((w) => L.keys[w].some((k) => model.includes(k)));
    if (hits.length < 5) W('lead.model only matches ' + hits.join(','));
  }
  const bg = wr.background || [];
  if (bg.filter((b) => b.opinion).length < 1) E('background needs 1 opinion sentence');
  bg.forEach((b, i) => {
    if (b.opinion) { if (!b.why) E('opinion needs why'); return; }
    const m = b.t.match(/\{([^}]+)\}/g) || [];
    if (m.length !== 1) E(`background ${i} needs exactly one {a|b|c}`);
    else if (m[0].split('|').length < 3) E(`background ${i} needs 3 verb options`);
  });
  const qs = wr.quotes || [];
  if (qs.filter((q) => q.ok).length < 2) E('need at least 2 ok quotes');
  qs.forEach((q, i) => {
    if (!s.sources[q.src] && !s.docs[q.src]) E(`quote ${i} unknown src ${q.src}`);
    if (q.ok) {
      if (!q.att || !q.att.line || !q.att.opts || q.att.opts.length !== 4 || !(q.att.a >= 0 && q.att.a < 4)) E(`quote ${i} att`);
      else if (!q.att.line.includes('___')) E(`quote ${i} att.line needs ___`);
    } else if (!q.why) E(`quote ${i} needs why`);
  });
  (wr.copy || []).forEach((c, i) => { if (!c.s.includes('___') || !c.plain || c.opts.length !== 4 || !(c.a >= 0 && c.a < 4)) E('copy ' + i); });
  if ((wr.copy || []).length !== 4) E('copy needs 4 items');
  report(s, errs, warns);
}
console.log(`\n${ctx.STORIES.length} stories checked.`);

function report(s, errs, warns) {
  console.log(`${errs.length ? '✗' : '✓'} ${s.id} (desk ${s.desk}.${s.order}) — ${errs.length} errors, ${warns.length} warnings`);
  errs.forEach((e) => console.log('    ERROR ' + e));
  warns.forEach((w) => console.log('    warn  ' + w));
  if (errs.length) process.exitCode = 1;
}
