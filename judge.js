// 打った言葉の仕分けと、一晩の進み方。外へは何も送らない（全部この端末の中）
// ブラウザでも node でも動く（globalThis.IK）。同じ種・同じ入力なら同じ結果
;(function (root) {
  const D = root.IK_DATA
  const norm = s => String(s == null ? '' : s).normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
  const isAscii = w => /^[\x20-\x7e]+$/.test(w)
  const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const words = s => s.split(' ').filter(Boolean).map(w => w.replace(/_/g, ' '))
  function compile(list) {
    const ws = [...new Set(list.map(norm).filter(Boolean))]
    const sub = ws.filter(w => !isAscii(w)), asc = ws.filter(isAscii)
    return { sub, re: asc.length ? new RegExp('(?:^|[^a-z0-9])(' + asc.sort((a, b) => b.length - a.length).map(esc).join('|') + ')(?=$|[^a-z0-9])', 'g') : null }
  }
  function hits(t, c) {
    let f = []
    for (const w of c.sub) if (t.includes(w)) f.push(w)
    if (c.re) { c.re.lastIndex = 0; let m; while ((m = c.re.exec(t))) f.push(m[1]) }
    return f.filter(w => !f.some(x => x !== w && x.includes(w)))
  }
  // カタカナの言葉は、4文字以上ならひらがなで打っても当たる（音声入力はひらがなになりやすい。短い語は別の言葉に当たるので足さない）
  const kana2hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
  const withHira = ws => ws.concat(ws.filter(w => /^[ァ-ヶー]{4,}$/.test(w)).map(kana2hira))
  const C = {}
  for (const k of D.ORDER) C[k] = compile(withHira(words(D.CATS[k].w)))
  const NGC = compile(D.NG.map(w => w.replace(/_/g, ' ')))
  const NGX = D.NG_EXCEPT.map(norm)
  const DAJ = D.DAJARE.map(norm)
  const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
  const STOP = new Set(['ている', 'ていた', 'ました', 'ません', 'でした', 'だった', 'ってい', 'んだけ', 'だけど', 'という', 'ってた', 'してた', 'したら', 'ですね', 'ですよ', 'だよね'])
  function kanaRepeat(t) {   // 「ふとんがふっとんだ」型の同じ音のくり返し
    const h = hira(t).replace(/[^ぁ-ゖー]/g, '').replace(/[っー]/g, '')
    if (h.length < 6 || h.length > 24) return false
    for (let i = 0; i + 3 <= h.length; i++) { const s = h.slice(i, i + 3); if (STOP.has(s)) continue; if (h.indexOf(s, i + 3) >= 0) return true }
    return false
  }

  function strength(t, n) {
    let s = 1 + (n >= 2 ? 1 : 0)
    if (/[!！]{1,}|絶対|世界|一番|毎日|全部|[0-9]+ ?(万|億)|億|本気|最高|いいか/.test(t)) s++
    return Math.min(3, s)
  }
  // 文 → { cat: 種類 | 'normal' | 'ng', s: 強さ1〜3, w: 当たった語 }
  function classify(raw) {
    const t = norm(raw)
    if (!t) return { cat: 'empty', s: 0 }
    // 即アウト: 普通の意味の言葉（ピエロ・殺し文句など）を先に抜き、元の文とカタカナをひらがなにした文の両方で見る（「オッパイ」も当たる）
    let tn = t; for (const x of NGX) tn = tn.split(x).join('　')
    const ng = hits(tn, NGC).concat(hits(hira(tn), NGC))
    if (ng.length) return { cat: 'ng', s: 3, w: ng[0] }
    let best = null
    for (const k of D.ORDER) {
      const h = hits(t, C[k]); if (!h.length) continue
      const sc = h.reduce((a, w) => a + w.length, 0) + h.length
      if (!best || sc > best.sc) best = { cat: k, sc, n: h.length, w: h[0] }
    }
    if (!best && DAJ.some(d => t.includes(d))) best = { cat: 'oyaji', n: 2, w: '' }
    if (!best && /[0-9０-９一二三四五六七八九十百千]+ ?(万|億)/.test(t)) best = { cat: 'jiman', n: 1, w: '' }
    // ここから下は当て推量（意味の判定が使える時は、そちらを優先する）
    if (!best) {
      let g = null
      if (/(俺|僕|オレ|おれ|ぼく)/.test(t) && t.length >= 8) g = 'jibun'
      else if (/[?？]$/.test(t) && /(君|きみ|キミ|ちゃん|あなた)/.test(t)) g = 'sensaku'
      else if (kanaRepeat(t)) g = 'oyaji'
      return { cat: 'normal', s: 0, guess: g, gs: g ? strength(t, 1) : 0 }
    }
    if (!best) return { cat: 'normal', s: 0 }
    return { cat: best.cat, s: strength(t, best.n), w: best.w, dict: true }
  }

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const pick = (r, a) => a[Math.floor(r() * a.length)]
  function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

  const N = { TURNS: 4, BASE: [0, 12, 22, 34], FRESH: [1, 0.7, 0.5, 0.3], FRESH_G: [1, 0.85, 0.75, 0.7], WEAK_P: 2, WEAK_G: 1.7, TYPED: 1.1, COOL: 0.25, CHAMP: 0.6, CHAMP_PTS: 25 }

  function newNight(seed) {
    const r = rng(seed || 1)
    const ids = shuffle(r, Object.keys(D.CASTS)).slice(0, 3)
    const weaks = shuffle(r, D.ORDER)
    const st = { seed, r, ci: 0, turn: 0, turnAll: 0, gauge: 0, stage: 0, pts: 0, lost: 0, night: {}, champ: false, over: null, casts: ids.map((id, i) => ({ id, weak: weaks[i], said: [], counts: {}, weakHit: 0, champ: false, endStage: 0, kuro: false })) }
    st.choices = deal(st)
    return st
  }
  const cast = st => st.casts[st.ci]
  const castData = st => D.CASTS[cast(st).id]
  // 3択: 違う種類を3つ。苦手が毎回入るとは限らない
  // キャストが話題を振り、札はその話題への答え（違う種類を3つ）。話題は一晩で同じ物を出さない
  function deal(st) {
    if (!st.tq || !st.tq.length) st.tq = shuffle(st.r, D.TOPICS.map((_, i) => i))
    const c = cast(st), want = st.turn === 0 ? 'open' : st.turn >= N.TURNS - 1 ? 'close' : null
    // 席の最初は open、最後は close の話題を優先。苦手がまだ札に出ていない席は、最後の2手で苦手の札がある話題を優先
    const needWeak = !c.weakShown && st.turn >= N.TURNS - 2
    const okPos = i => { const ps = D.TOPICS[i].pos; return want ? ps === want : !ps }
    const hasWeak = i => !!D.TOPICS[i].a[c.weak]
    let k = st.tq.findIndex(i => okPos(i) && (!needWeak || hasWeak(i)))
    if (k < 0 && needWeak) k = st.tq.findIndex(hasWeak)
    if (k < 0) k = st.tq.findIndex(i => !D.TOPICS[i].pos || D.TOPICS[i].pos === want)
    if (k < 0) k = 0
    const tp = D.TOPICS[st.tq.splice(k, 1)[0]]
    st.topic = tp
    let cats = shuffle(st.r, Object.keys(tp.a)).slice(0, 3)
    if (needWeak && tp.a[c.weak] && !cats.includes(c.weak)) cats[Math.floor(st.r() * 3)] = c.weak
    if (cats.includes(c.weak)) c.weakShown = true
    return cats.map(c => { const [t, s, calm, tense] = tp.a[c]; return { cat: c, s, t, re: [calm, tense] } })
  }
  function stageOf(st) { const c = castData(st), q = st.gauge / c.T; let k = 0; c.cue.forEach((v, i) => { if (q >= v) k = i + 1 }); return k }
  function reply(st, cat, prevCount, w, re) {
    const tense = st.stage >= 2 || (cat !== 'normal' && cast(st).weak === cat)
    if (re) return ((tense ? pick(st.r, castData(st).pre) : '') + (re[tense ? 1 : 0] || re[0])).replace(/(……)+……/g, '……')   // 札・ふつうの話は、その一言への返し
    const said = a0 => (a0 || '') + ''
    const pool = D.REPLY[cat === 'unknown' ? 'normal' : cat][tense ? 'tense' : 'calm'].filter(x => typeof x === 'string' || ((!x.rep || prevCount >= x.rep) && (x.eq == null || prevCount === x.eq) && (!x.need || new RegExp(x.need).test(said(st._lastT)))))
    let line = pick(st.r, pool); line = typeof line === 'string' ? line : line.t
    if (cat === 'unknown') line = pick(st.r, D.UNKNOWN)
    else if (w && D.ECHO[cat] && /^[一-龠々ァ-ヶーa-zA-Z0-9]{2,8}$/.test(w) && st.r() < 0.7) line = D.ECHO[cat][tense ? 'tense' : 'calm'].replace('{w}', w)
    if (tense) line = pick(st.r, castData(st).pre) + line
    return line
  }
  // 1手進める。act = { kind: 'say', cat, s, t, typed } | { kind: 'normal' }
  function act(st, a) {
    if (st.over) return null
    const c = cast(st), cd = castData(st), prev = st.stage
    const out = { prevStage: prev, pts: 0, weakHit: false, cap: null, kuro: false, ban: false, next: false, cat: a.cat || 'normal' }
    if (a.kind === 'say' && a.cat === 'ng') { st.over = 'ban'; st.lost = st.pts; st.pts = 0; out.ban = true; return out }
    if (a.kind === 'say' && a.cat === 'warn') {
      st.warns = (st.warns || 0) + 1
      if (st.warns >= 2) { st.over = 'ban'; st.lost = st.pts; st.pts = 0; out.ban = true; return out }
      st.gauge = Math.min(cd.T * 0.95, st.gauge + cd.T * 0.35); st.stage = stageOf(st)
      out.stage = st.stage; out.warn = true; out.reply = pick(st.r, D.WARN.reply); out.cap = D.WARN.cap
      st.turn++; st.turnAll++
      if (st.turn >= N.TURNS) { c.endStage = st.stage; if (st.ci >= st.casts.length - 1) st.over = 'close'; else { st.ci++; st.turn = 0; st.gauge = 0; st.stage = 0; out.next = true } }
      if (!st.over) st.choices = deal(st)
      return out
    }
    let cat = a.kind === 'say' ? a.cat : 'normal'
    st._lastT = a.t || ''
    let prevCount = 0
    if (cat !== 'normal') {
      const n = st.night[cat] || 0; prevCount = c.counts[cat] || 0
      const weak = c.weak === cat
      let p = N.BASE[a.s] * N.FRESH[Math.min(n, 3)] * (weak ? N.WEAK_P : 1) * (a.typed ? N.TYPED : 1)
      p = Math.round(p)
      const g = N.BASE[a.s] * N.FRESH_G[Math.min(n, 3)] * (weak ? N.WEAK_G : 1) * (0.85 + st.r() * 0.35)
      st.night[cat] = n + 1; c.counts[cat] = prevCount + 1
      st.gauge += g; st.pts += p; out.pts = p
      if (weak) { c.weakHit++; out.weakHit = true }
      c.said.push({ t: a.t, cat, p, typed: !!a.typed })
    } else {
      st.gauge = Math.max(0, st.gauge - cd.T * N.COOL)
      if (a.t) c.said.push({ t: a.t, cat: 'normal', p: 0, typed: !!a.typed })
    }
    if (prev < 2 && st.gauge >= cd.T) st.gauge = cd.T * Math.max(cd.cue[2], 0.9)   // 目が笑っている所から一手で黒服にはしない（前ぶれを必ず見せる）
    st.stage = stageOf(st); out.stage = st.stage
    if (st.gauge >= cd.T) { st.over = 'kuro'; c.kuro = true; c.endStage = 3; st.lost = st.pts; st.pts = 0; out.kuro = true; out.reply = pick(st.r, cd.pre) + pick(st.r, D.REPLY.normal.tense); return out }
    out.reply = reply(st, a.kind === 'say' && a.unknown ? 'unknown' : cat, prevCount, a.typed ? a.w : null, a.re)
    if (out.weakHit && c.weakHit === 1 && cd.weak) out.cap = cd.weak
    else if (st.stage > prev) out.cap = cd.cap[st.stage]
    st.turn++; st.turnAll++
    if (st.turn >= N.TURNS) {
      c.endStage = st.stage
      if (st.ci >= st.casts.length - 1) { st.over = 'close' } else { st.ci++; st.turn = 0; st.gauge = 0; st.stage = 0; out.next = true }
    }
    if (!st.over) st.choices = deal(st)
    return out
  }
  function champagne(st) { if (st.champ || st.over) return false; st.champ = true; cast(st).champ = true; st.champLost = Math.min(st.pts, N.CHAMP_PTS); st.pts -= st.champLost; st.gauge = Math.max(0, st.gauge - castData(st).T * N.CHAMP); st.stage = stageOf(st); return true }
  function bill(st) { if (st.over) return; cast(st).endStage = st.stage; st.over = 'bill' }
  function rank(st) {
    if (st.over === 'ban') return Object.assign({ k: 'ban' }, D.BAN)
    if (st.over === 'kuro') return Object.assign({ k: 'kuro' }, D.KURO)
    return D.RANKS.find(x => st.pts >= x.min)
  }
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k])
  // 客メモ: 会ったキャストごとに 名前・いちばんイタかった一言・本音1〜2行・締め
  function memos(st) {
    const r = rng((st.seed || 1) + 7)
    const met = st.casts.slice(0, st.ci + 1), used = new Set()
    return met.map(c => {
      const cd = D.CASTS[c.id], lines = []
      // 引用する一言と本音の行は同じ話題にそろえる（苦手を突いたらその一言）
      const its = c.said.filter(x => x.cat !== 'normal').sort((a, b) => b.p - a.p)
      const top = (c.weakHit && its.find(x => x.cat === c.weak)) || its[0]
      {
        const k = top ? top.cat : 'normal', n = c.counts[k] || 0
        const texts = c.said.filter(x => x.cat === k).map(x => x.t || '').join(' ')
        const ok = x => typeof x === 'string' || ((!x.n || n >= x.n) && (!x.need || new RegExp(x.need).test(texts)))
        const all = D.MEMO[k].filter(ok), sharp = all.filter(x => typeof x !== 'string'), plain = all.filter(x => typeof x === 'string')
        const pool = sharp.filter(x => !used.has(x)).length ? sharp : plain
        const fresh = pool.filter(x => !used.has(x)); const m = pick(r, fresh.length ? fresh : (pool.length ? pool : D.MEMO.normal)); used.add(m)
        lines.push(fill(typeof m === 'string' ? m : m.t, { n }))
      }
      if (c.weakHit) lines.push(fill(D.MEMO_WEAK, { c: D.CATS[c.weak].ja }))
      if (c.champ && lines.length < 2) lines.push(D.MEMO_CHAMP)
      else if (top && top.typed && lines.length < 2) lines.push(pick(r, D.MEMO_TYPED))
      const ends = D.MEMO_END[c.endStage].filter(x => !used.has(x)), end = c.kuro ? D.MEMO_KURO : pick(r, ends.length ? ends : D.MEMO_END[c.endStage]); used.add(end)
      return { id: c.id, name: cd.ja, nameEn: cd.en, quote: top ? top.t : '', lines: lines.slice(0, 2), end }
    })
  }
  root.IK = { strength, classify, newNight, act, champagne, bill, rank, memos, cast, castData, N, norm }
})(typeof window !== 'undefined' ? window : globalThis)
