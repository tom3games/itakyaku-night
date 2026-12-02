// 一晩だけイタ客: 画面と進行。判定と点は judge.js（IK）
window.__jsUp = true
;(function () {
  const D = window.IK_DATA, IK = window.IK
  const $ = s => document.querySelector(s)
  const V = '?v=6'
  const Q = new URLSearchParams(location.search)
  let L = Q.get('lang') === 'en' ? 'en' : Q.get('lang') === 'ja' ? 'ja' : (() => { try { return localStorage.getItem('ik_lang') } catch (e) { return null } })() || (/^ja/i.test(navigator.language || 'ja') ? 'ja' : 'en')
  const U = () => D.UI[L]
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k])
  const wait = ms => new Promise(r => setTimeout(r, ms * (window.__ikFast ? 0.05 : 1)))

  // ---- 画像 ----
  const IDS = Object.keys(D.CASTS)
  const FIRST = ['mirei']
  const LATER = ['s_kuro', ...IDS.flatMap(id => [id, id + '_1', id + '_2', id + '_3'])].filter(n => !FIRST.includes(n))
  const IMG = {}
  const loadImg = n => new Promise(res => { if (IMG[n]) return res(); const im = new Image(); im.onload = () => { IMG[n] = im; res() }; im.onerror = () => { console.error('img ' + n); res() }; im.src = 'img/' + n + '.webp' + V })
  const src = n => 'img/' + n + '.webp' + V

  // ---- 文言 ----
  function applyLang() {
    const u = U(); document.documentElement.lang = L
    $('#tSeries').textContent = u.series; $('#t1').textContent = u.t1; $('#t2').textContent = u.t2; $('#tSub').textContent = u.sub
    $('#bStart').textContent = u.start; $('#bHow').setAttribute('aria-label', u.howto); $('#howBtn').textContent = u.close; $('#loadT').textContent = u.load
    $('#typed').placeholder = u.type; $('#bSay').textContent = u.say; $('#bNormal').textContent = u.normal; $('#bBill').textContent = u.bill; $('#hItaL').textContent = u.ita
    $('#bAgain').textContent = u.again; $('#bKuro').textContent = u.ok
    $('#bLang').textContent = L === 'ja' ? 'EN' : 'JA'
    $('#howBody').innerHTML = ''
    const h = document.createElement('h2'); h.textContent = u.howto; $('#howBody').appendChild(h)
    for (const t of u.how) { const p = document.createElement('p'); p.textContent = t; $('#howBody').appendChild(p) }
    const n = document.createElement('small'); n.textContent = u.howNote; $('#howBody').appendChild(n)
    if (st) { hud(); champBtn() }
    typeof placeTitle === 'function' && placeTitle()
  }
  $('#bLang').onclick = () => { L = L === 'ja' ? 'en' : 'ja'; try { localStorage.setItem('ik_lang', L) } catch (e) {} applyLang(); if (!$('#vEnd').hidden) showEnd(true) }
  function muteIco() { $('#bMute').style.opacity = Snd.muted ? 0.45 : 1; $('#bMute').setAttribute('aria-pressed', Snd.muted ? 'true' : 'false') }
  $('#bMute').onclick = () => { Snd.setMute(!Snd.muted); muteIco(); if (!Snd.muted) ambOn() }

  // ---- 手札の高さ → キャストの位置 ----
  let hbLast = 0
  function measure() { requestAnimationFrame(() => { const h = $('#vPlay').hidden ? 120 : $('#hand').offsetHeight; if (h !== hbLast) { hbLast = h; document.documentElement.style.setProperty('--hb', h + 'px') } }) }
  if (window.ResizeObserver) new ResizeObserver(measure).observe($('#hand'))
  window.addEventListener('resize', measure); window.visualViewport && visualViewport.addEventListener('resize', measure)

  // ---- 状態 ----
  let st = null, busy = false, lastOut = null
  const castId = () => IK.cast(st).id
  function setCast(stage) { const n = castId() + (stage ? '_' + stage : ''); $('#castImg').src = src(n) }
  function hud() {
    const m = 21 * 60 + st.turnAll * 15, hh = Math.floor(m / 60) % 24, mm = m % 60
    $('#hClock').textContent = hh + ':' + String(mm).padStart(2, '0')
    $('#hCast').textContent = (L === 'ja' ? (st.ci + 1) + U().nth : (st.ci + 1) + '/3') + '  ' + Math.min(4, st.turn + 1) + '/4'
    $('#hIta').textContent = st.pts
    const cd = IK.castData(st); $('#pName').textContent = L === 'ja' ? cd.ja : cd.en; $('#pTag').textContent = L === 'ja' ? cd.tag : cd.tagEn
  }
  function champBtn() { const b = $('#bChamp'); b.disabled = st.champ; b.textContent = st.champ ? U().champDone : U().champ }
  function deal() {
    const box = $('#cards'); box.innerHTML = ''
    st.choices.forEach((c, i) => {
      const b = document.createElement('button'); b.className = 'card'; b.dataset.i = i
      const tg = document.createElement('small'); tg.textContent = L === 'ja' ? D.CATS[c.cat].ja : D.CATS[c.cat].en
      const tx = document.createElement('span'); tx.textContent = c.t
      b.append(tg, tx); b.onclick = () => go({ kind: 'say', cat: c.cat, s: c.s, t: c.t }); box.appendChild(b)
    })
    champBtn(); measure()
  }
  const lock = on => { busy = on; $('#hand').classList.toggle('wait', on) }
  function bubble(el, t, ms) { el.hidden = false; el.style.opacity = 1; if (el.id === 'youB') $('#youT').textContent = t; else el.textContent = t; if (ms) setTimeout(() => { el.style.opacity = 0 }, ms) }
  function cap(t) { const c = $('#cap'); if (!t) { c.hidden = true; return } c.textContent = t; c.hidden = false }

  // ---- 1手 ----
  async function go(a) {
    if (busy || !st || st.over) return
    lock(true); Sfx('say'); cap(null)
    $('#youL').textContent = U().you
    bubble($('#youB'), a.cat === 'ng' ? '……' : a.t)
    await wait(750)
    const out = IK.act(st, a); lastOut = out
    if (out.ban) return banSeq()
    if (out.kuro) { setCast(3); bubble($('#herB'), out.reply); await wait(900); return kuroSeq() }
    // 付け回しの直前は、離れるキャストの最後の顔のまま
    if (out.next) { const pc = st.casts[st.ci - 1]; $('#castImg').src = src(pc.id + (pc.endStage ? '_' + pc.endStage : '')) } else setCast(out.stage)
    bubble($('#herB'), out.reply)
    if (out.pts) { const p = $('#plus'); p.textContent = '+' + out.pts; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go') }
    cap(out.cap)
    Sfx(out.weakHit ? 'weak' : out.cat === 'normal' ? 'normal' : out.stage >= 2 ? 'tense' : 'calm'); if (out.stage > out.prevStage && !out.weakHit) Sfx('up')
    if (out.next) $('#hIta').textContent = st.pts; else hud()
    await wait(1250)
    $('#youB').style.opacity = 0
    if (st.over === 'close') return closeSeq()
    if (out.next) return swapSeq()
    deal(); lock(false)
  }
  let typing = false
  async function typed() {
    const inp = $('#typed'), t = inp.value.trim()
    if (!t) { inp.placeholder = U().notyped; inp.focus(); setTimeout(() => { inp.placeholder = U().type }, 1800); return }
    if (busy || typing) return
    inp.value = ''; inp.blur()
    const c = IK.classify(t)
    if (c.cat === 'ng') return go({ kind: 'say', cat: 'ng', t })
    if (c.dict) return go({ kind: 'say', cat: c.cat, s: c.s, t, typed: true, w: c.w })
    const core = t.replace(/[\s、。,.!！?？…・ー〜~wｗ笑草えあっ]/g, '')
    if (core.length < 3 || /^(.)\1+$/.test(core)) return go({ kind: 'say', cat: 'normal', t, typed: true, unknown: true })   // 「ああああ」「。」「www」「えーと」は普通の話
    // 辞書に無い言い回しは意味で仕分ける（届いていなければ当て推量）。2秒で打ち切る
    let r = null
    const S = window.IK_SEM
    if (S && S.state === 'ready') { typing = true; lock(true); r = await Promise.race([S.classify(t).catch(() => null), new Promise(res => setTimeout(() => res(null), 2000))]); typing = false; lock(false) }
    lastSem = r
    if (r) {
      // 即アウトは2番目との差がはっきりした時だけ（注意）。即アウトが上位に来ても差が小さい時は点を付けない
      if (r.cat === 'ng' && r.gap >= 0.01) return go({ kind: 'say', cat: 'warn', t })
      if (r.cat === 'ng' || (r.second === 'ng' && r.gap < 0.01)) return go({ kind: 'say', cat: 'normal', t, typed: true, unknown: true })
      if (r.cat !== 'normal') return go({ kind: 'say', cat: r.cat, s: IK.strength(t, 1), t, typed: true })
    }
    if (!r && c.guess) return go({ kind: 'say', cat: c.guess, s: c.gs, t, typed: true })
    go({ kind: 'say', cat: 'normal', t, typed: true, unknown: true })
  }
  let lastSem = null
  $('#bSay').onclick = typed
  $('#typed').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); typed() } })
  $('#bNormal').onclick = () => go({ kind: 'normal', t: D.NORMAL[Math.floor(Math.random() * D.NORMAL.length)] })
  $('#bChamp').onclick = async () => {
    if (busy || st.champ || st.over) return
    lock(true); IK.champagne(st); Sfx('champ')
    if (st.champLost) { const p = $('#plus'); p.textContent = '-' + st.champLost; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go') }
    $('#champT').textContent = U().champCall; $('#champC').textContent = U().champCost; $('#champ').hidden = false
    await wait(1700); $('#champ').hidden = true; setCast(st.stage); cap(null); champBtn(); hud(); lock(false)
  }
  $('#bBill').onclick = () => { if (busy || st.over) return; IK.bill(st); Sfx('close'); showEnd() }

  // ---- 付け回し・閉店・黒服 ----
  async function banner(t, ms) { $('#bannerT').textContent = t; $('#banner').hidden = false; await wait(ms); $('#banner').hidden = true }
  async function swapSeq() {
    $('#castImg').classList.add('out'); $('#herB').style.opacity = 0; cap(null); Sfx('swap')
    const cd = IK.castData(st)
    await banner(fill(U().next, { n: L === 'ja' ? cd.ja : cd.en }), 1300)
    await greet()
  }
  async function greet() {
    const c = IK.cast(st), cd = IK.castData(st)
    setCast(0); hud(); await wait(60); $('#castImg').classList.remove('out')
    bubble($('#herB'), cd.hi); await wait(1500)
    bubble($('#herB'), L === 'ja' ? D.HINT[c.weak] : D.HINT_EN[c.weak])
    deal(); lock(false)
  }
  async function closeSeq() { Sfx('close'); await banner(U().closing, 1300); showEnd() }
  async function kuroSeq() {
    Sfx('kuro'); $('#kuroImg').src = src('s_kuro'); $('#kuroImg').classList.add('far'); $('#kuroNm').textContent = L === 'ja' ? '黒服' : 'Security'
    $('#kuroT').textContent = U().kuro1; $('#kuro').hidden = false; $('#bKuro').hidden = true
    await wait(80); $('#kuroImg').classList.remove('far'); await wait(1100)
    $('#kuroT').textContent = U().kuro2; $('#bKuro').hidden = false
    $('#bKuro').onclick = () => { $('#kuro').hidden = true; showEnd() }
  }
  async function banSeq() {
    Sfx('ban'); $('#kuroImg').src = src('s_kuro'); $('#kuroImg').classList.add('far'); $('#kuroNm').textContent = L === 'ja' ? '黒服' : 'Security'
    $('#kuroT').textContent = U().ban1; $('#kuro').hidden = false; $('#bKuro').hidden = true
    await wait(80); $('#kuroImg').classList.remove('far'); await wait(1300)
    $('#kuroT').textContent = U().ban2; $('#bKuro').hidden = false
    $('#bKuro').onclick = () => { $('#kuro').hidden = true; showEnd() }
  }

  // ---- 結果 ----
  function showEnd(again) {
    const r = IK.rank(st), u = U()
    $('#vPlay').hidden = true; $('#vEnd').hidden = false; $('#bLang').hidden = false; $('#stage').style.filter = 'brightness(.35) blur(2px)'
    $('#rLabel').textContent = L === 'ja' ? '今夜のあなた' : 'Tonight you were'
    $('#rTitle').textContent = L === 'ja' ? r.ja : r.en
    $('#rPts').textContent = u.ita + ' ' + st.pts
    $('#rSub').textContent = st.over === 'kuro' && st.lost ? fill(u.lost, { p: st.lost }) : (L === 'ja' ? r.sub : r.subEn)
    const box = $('#memos'); box.innerHTML = ''
    if (st.over === 'ban') {
      const d = document.createElement('div'); d.className = 'ban'
      d.textContent = L === 'ja' ? 'この方の入店はお断りします。セクハラ・下ネタ・つきまといは、イタさではありません。' : 'This guest is no longer welcome. Harassment and stalking are not cringe, they are just wrong.'
      box.appendChild(d)
    } else {
      for (const m of IK.memos(st)) {
        const d = document.createElement('div'); d.className = 'memo'
        const h = document.createElement('h3'); h.textContent = (L === 'ja' ? m.name : m.nameEn) + U().memo
        d.appendChild(h)
        if (m.quote) { const q = document.createElement('q'); q.textContent = m.quote; d.appendChild(q) }
        for (const t of m.lines) { const p = document.createElement('p'); p.textContent = t; d.appendChild(p) }
        const e = document.createElement('span'); e.className = 'end'; e.textContent = m.end; d.appendChild(e)
        box.appendChild(d)
      }
    }
    fitMemos()
    if (!again) {
      Sfx('paper'); setTimeout(() => Sfx(r.k === 'legend' ? 'win2' : r.k === 'kuro' || r.k === 'ban' ? 'lose' : 'win'), 300)
      window.TM && TM.end(st.pts, st.over === 'close' || st.over === 'bill')
    }
  }
  function fitMemos() {
    const box = $('#memos'); let s = 15
    box.style.setProperty('--ms', s + 'px')
    requestAnimationFrame(() => { while (box.scrollHeight > box.clientHeight + 1 && s > 10.5) { s -= 0.5; box.style.setProperty('--ms', s + 'px') } })
  }
  window.addEventListener('resize', () => { if (!$('#vEnd').hidden) fitMemos() })
  $('#bPost').onclick = () => {
    const r = IK.rank(st), t = fill(U().share, { r: L === 'ja' ? r.ja : r.en, p: st.pts })
    window.TM && TM.share('x')
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent('https://tom3games.com/play/itakyaku-night/'), '_blank', 'noopener')
  }

  // ---- 始める ----
  function start() {
    ambOn(); Sfx('tap')
    st = IK.newNight(Number(Q.get('seed')) || (Date.now() % 1e9))
    $('#vTitle').hidden = true; $('#vEnd').hidden = true; $('#vPlay').hidden = false; $('#bLang').hidden = true; $('#stage').style.filter = ''
    $('#youB').hidden = true; $('#herB').hidden = true; cap(null); $('#cards').innerHTML = ''
    lock(true); measure(); hud(); champBtn()
    window.TM && TM.start()
    greet()
  }
  $('#bStart').onclick = start
  $('#bAgain').onclick = start
  $('#bHow').onclick = () => { $('#how').hidden = false }
  $('#howBtn').onclick = () => { $('#how').hidden = true }

  // スタート画面の人物は、題名の下からボタンの上までの空きに収める（広告が入ってボタンが上がっても顔にかからない）
  function textBottom(b) { for (const e of document.querySelectorAll('.sign h1 span,.sign h1 em')) { const rg = document.createRange(); rg.selectNodeContents(e); for (const q of rg.getClientRects()) b = Math.max(b, q.bottom) } return b }
  function placeTitle() {
    requestAnimationFrame(() => {
      if ($('#vTitle').hidden) return
      const tb = $('.tBottom').getBoundingClientRect(), sg = $('.sign').getBoundingClientRect(), im = $('#titleCast')
      const top = textBottom(sg.bottom) + 2, h = Math.max(100, Math.min(620, tb.top - top)), b = Math.round(innerHeight - tb.top + 2)
      if (im.dataset.k !== h + ',' + b) { im.dataset.k = h + ',' + b; im.style.height = h + 'px'; im.style.bottom = b + 'px' }
    })
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(placeTitle); ro.observe($('#vTitle')); ro.observe($('.tBottom')); ro.observe($('.sign')) }
  window.addEventListener('resize', placeTitle)
  new MutationObserver(placeTitle).observe($('#vTitle'), { childList: true, subtree: true })   // 横丁の広告が後から入ってボタンが上がる
  setInterval(placeTitle, 500)

  // ---- 検査用の窓口 ----
  window.ik = {
    get st() { return st }, get busy() { return busy }, get last() { return lastOut }, IK, D,
    fast(on) { window.__ikFast = !!on },
    get sem() { return window.IK_SEM && { state: IK_SEM.state, ms: IK_SEM.ms, err: IK_SEM.err } }, get lastSem() { return lastSem },
    pick(i) { const b = document.querySelectorAll('.card')[i]; if (b) b.click() },
  }

  // 意味の仕分け（Ruri）は打つ欄に触った時に読み始める（?sem=1 で最初から・?nosem=1 で読まない。検査用）
  function semLoad() { if (Q.get('nosem') === '1') return; const go = () => window.IK_SEM ? IK_SEM.load() : setTimeout(go, 300); go() }
  $('#typed').addEventListener('focus', semLoad)

  // ---- 読み込み ----
  applyLang(); muteIco()
  let done = 0; const all = FIRST.length + 1
  const bar = () => { $('#loadBar i').style.width = Math.round(done / all * 100) + '%' }
  const bgP = new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { done++; bar(); r() }; im.src = 'img/bg.webp' + V })
  const hide = () => { const l = $('#loading'); if (!l || l.dataset.off) return; l.dataset.off = 1; l.style.opacity = 0; setTimeout(() => { l.style.display = 'none' }, 360) }
  setTimeout(hide, 12000)
  Promise.all([bgP, ...FIRST.map(n => loadImg(n).then(() => { done++; bar() }))]).then(() => {
    $('#titleCast').src = src('mirei')
    hide(); window.__ikReady = true
    Promise.all(LATER.map(loadImg)).then(() => { window.__ikAll = true; if (Q.get('sem') === '1') semLoad() })   // 意味の仕分けは打つ欄に触った時だけ読む（約44MB。打たない人には落とさない）
  })
})()
