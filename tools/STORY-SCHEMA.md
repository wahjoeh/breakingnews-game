# Story file schema (Breaking News: The Investigation)

Each story lives in `js/stories/<id>.js` and calls `STORIES.push({...})`.
`js/stories/flood.js` is the reference example. Validate with:

```
node tools/check-stories.js
```

All stories happen in the fictional city **Kota Harapan** (newspaper: *The Harapan Herald*).
English level: Indonesian SMA students (CEFR A2–B1). Keep sentences short and clear.
Every English text that students read has an Indonesian translation (`tr`, `descTr`, `blurbTr`).

## Top level

| field | meaning |
|---|---|
| `id` | short unique id, same as file name |
| `desk` | 1 = Rookie Desk (easy), 2 = City Desk (medium), 3 = Investigations Desk (hard) |
| `order` | 1 or 2 inside the desk (2 unlocks after 1) |
| `title`, `icon`, `blurb`, `blurbTr` | story card |
| `start`, `deadline` | minutes after midnight (e.g. `7*60`). Field work must end by the deadline. ~6–7 h for desk 1, ~6 h desk 2, ~5.5 h desk 3 |
| `tip` | the first tip that reaches the newsroom: `{channel:'phone'|'email'|'social'|'radio', from, time:'06:40', t, tr, value, ok:[...]}`. `value` = the main news value; `ok` = other values that are also true (they will not be offered as wrong options). Values: `timeliness, proximity, impact, prominence, conflict, human, novelty` |
| `brief` | 3 editor lines `{t, tr}` |
| `vocab` | 8–10 words: `key: {w, pos, def, tr, ex}`. Mark them inside texts as `[[key]]` or `[[shown form|key]]` |
| `clues` | facts (see below) |
| `sources` | people to interview |
| `docs` | documents to read |
| `hq` | `{docs:[...]}` documents available at the newsroom (usually the social-media rumour) |
| `places` | map locations |
| `write` | the writing stage data |

## clues
`key: {w, t, fake?, why?}`
- `w` is one of `who, what, when, where, why, how`, or `null` (true but not a 5W+1H answer, e.g. a side detail).
- Exactly ONE true (non-fake) clue for each of the six W's.
- `fake: true` = a rumour/hoax. It has a `w` (the slot it pretends to answer) and a `why` explaining why it is wrong.
- `w: null` clues need a `why` (shown if a student pins it on the board).
- Desk 1: 1 fake, 1–2 null. Desk 2: 1–2 fakes. Desk 3: 2 fakes (one must be a viral hoax with a doc that looks convincing).
- Each true W clue should be obtainable from at least 2 givers (sources' questions or docs), so missing one place is not fatal.

## sources
`key: {name, role, type, look, greet:{t,tr}, qs:[...]}`
- `type`: `official | eyewitness | victim | expert | participant | anonymous`
- `look`: `{skin:0-4, hair:'short'|'long'|'bun'|'curly'|'bald'|'hijab'|'spiky'|'ponytail', hairC:'#hex', top:'#hex', outfit:'shirt'|'uniform'|'vest'|'lab'|'suit'|'batik'|'tshirt', hat?:'helmet'|'police'|'cap'|'peci'|'hardhat', glasses?, beard?, mustache?, old?, fem?}`
- `qs` (3–4 per source): `{q, opts, a, r, tr, clue?, waste?}`
  - `q` contains `___` for the missing question word (WH-word or auxiliary like Did/Was). 4 `opts`, `a` = index of the correct one.
  - `r` = the reply (English, may contain `[[vocab]]` marks), `tr` = Indonesian.
  - `clue` = clue key the reply gives. `waste: true` = an irrelevant question (costs time, gives nothing) — about one per story.
  - Questions without `clue` can still give quotes and info.

## docs
`key: {kind, from, title, time?, meta?, body, tr, check:{q, opts, a}, clue}`
- `kind`: `press | social | notice | report | chat | email | letter`
- `body`: lines separated by `\n`. For `chat`, write lines as `Name: message`.
- `check`: a reading question about the doc (4 opts, `a` = correct index). Answering it adds `clue`.

## places
`{id, name, icon, x, y, art, sky, desc, descTr, people:[], docs:[], photo:{cap, fit}}`
- `x, y` are % positions on the city map (keep 8–92). Landmarks: Newsroom (50,52) — keep 8+ away;
  Mount Sunyi National Park (10–28, 5–22); BMKG (20,30); Cikaret River runs from (92,0) through
  (76,16), (66,28), (58,44), (57,60), (54,78) to the sea; Sukamaju Village (76,18); Pasar Lama market (30,50);
  police HQ (55,38); hospital (40,66); SMAN 5 school (64,66); power substation (86,56); harbour (36,88);
  Harapan Bay (sea) along the bottom (y > 86).
- `art`: 3–4 emoji drawn as the scene. `sky`: `day | night | storm | indoor | dawn | sea`.
- Every source and every non-hq doc appears in exactly one place. 4–6 places.
- `photo.fit`: 2 = shows the main event (best front-page photo), 1 = related, 0 = weak.

## write
- `headlines`: 4 options, exactly one `ok:true`. Each has `why`. Wrong ones: too long/full sentence, based on the rumour, opinion/clickbait, or wrong tense.
- `lead`: `{model, chunks:[{t,w}] (4 chunks), orders:[[...]], decoy:{t,why}, keys:{who:[],what:[],when:[],where:[],why:[],how:[]}}`
  - `keys`: lowercase substrings used to detect each W in the student's own sentence. Be generous (stems, numbers, synonyms).
- `background`: 5 sentences in the CORRECT chronological order + 1 `{opinion:true, why}` sentence. Each true sentence has one verb choice `{correct|wrong|wrong}` (first is correct). Desk 1: simple past. Desk 2: include passive voice (`{was destroyed|destroyed|is destroying}`). Desk 3: mix passive and past perfect.
- `quotes`: 4–5 quotes `{src, t, ok, att?, why?}` (`src` = a source key or doc key). At least 2–3 `ok:true` with `att:{line, opts, a}`; `line` contains `{q}` (the quote) and `___` (the gap).
  - Desk 1: saying verbs (said / explained / told...). Desk 2: mix of saying verbs and "according to". Desk 3: reported speech — `line` like `Reported: ___` and `opts` are 4 reported-speech versions of `{q}`.
  - wrong quotes: from a rumour source, or irrelevant; give `why`.
- `copy`: 4 vocabulary items `{s, plain, opts, a}`: `s` has `___`; `plain` is the informal phrase the student replaces. Use vocab words.
