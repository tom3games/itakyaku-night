// 検証（一晩だけイタ客）。node verify.mjs（音は出さない）。スマホ縦3サイズ × 全画面 × Chromium/WebKit、通し・何もしない・打った言葉・出禁・黒服・シャンパン・会計・英語・OGP
import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const ROOT = import.meta.dirname
mkdirSync(ROOT + '/shots', { recursive: true })
const PORT = Number(process.env.VPORT || 5994)
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 400))
const URL0 = `http://localhost:${PORT}/`
let pass = 0, fail = 0
const results = []
async function t(name, fn) {
  try { const r = await fn(); if (r === false) throw new Error('false'); pass++; results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r) : ''}`) }
  catch (e) { fail++; results.push(`FAIL ${name}  ${e.message.split('\n')[0]}`) }
}
const expect = (c, msg) => { if (!c) throw new Error(msg) }
async function open(browser, opts = {}, q = '', sem = false) {
  if (!sem) q = q + (q ? '&' : '?') + 'nosem=1'
  const ctx = await browser.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  await ctx.addInitScript(() => { try { localStorage.clear() } catch (e) {} })
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => p.errs.push('pageerror ' + e.message))
  p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)|googletagmanager/.test(r.url())) p.errs.push('reqfail ' + r.url()) })
  await p.goto(URL0 + q); await p.waitForFunction(() => window.__ikReady, null, { timeout: 15000 }); await p.waitForTimeout(400)
  return p
}
const idle = p => p.waitForFunction(() => { const s = ik.st; return s && (s.over ? !document.querySelector('#vEnd').hidden || !document.querySelector('#kuro').hidden : !ik.busy) }, null, { timeout: 20000 })
const startFast = async (p, seed = 5) => { await p.evaluate(() => ik.fast(true)); await p.click('#bStart'); await p.evaluate(s => {}, seed); await idle(p) }
const overflow = p => p.evaluate(() => {
  const W = document.documentElement.clientWidth, bad = []
  for (const el of document.querySelectorAll('main:not([hidden]) *, .ovl:not([hidden]) *')) {
    if (el.closest('[hidden]') || (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true }))) continue
    if (el.id === 'kuroImg' || el.id === 'titleCast' || el.closest('svg')) continue
    const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 2 || r.left < -2)) bad.push((el.id || el.className || el.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right))
  }
  return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 5) }
})
const fit = q => q.evaluate(() => {
  const H = innerHeight, de = document.documentElement, over = []
  if (de.scrollHeight > H + 1) over.push('page:' + de.scrollHeight)
  for (const el of document.querySelectorAll('main:not([hidden]) button,main:not([hidden]) input,.ovl:not([hidden]) button,#memos')) { if (!el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < -1) over.push((el.id || el.className) + ':' + Math.round(r.top) + '-' + Math.round(r.bottom)) }
  const m = document.querySelector('#memos'); if (m && m.offsetParent && m.scrollHeight > m.clientHeight + 2) over.push('memos-clip:' + m.scrollHeight + '>' + m.clientHeight)
  return { H, over: over.slice(0, 6) }
})

const browser = await chromium.launch(MUTE_LAUNCH)
const p = await open(browser)
await t('起動時にエラーが出ない', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await t('ブラウザの拡大が起きない', async () => {
  const r = await p.evaluate(() => {
    const vp = document.querySelector('meta[name=viewport]').content
    const g = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(g)
    const w = new WheelEvent('wheel', { ctrlKey: true, deltaY: -10, bubbles: true, cancelable: true }); window.dispatchEvent(w)
    return { vp, gesture: g.defaultPrevented, wheel: w.defaultPrevented, ta: getComputedStyle(document.documentElement).touchAction, us: getComputedStyle(document.body).userSelect }
  })
  expect(/user-scalable=no/.test(r.vp) && r.gesture && r.wheel && r.ta === 'manipulation' && r.us === 'none', JSON.stringify(r))
})
await t('OGP 一式がある', async () => {
  const r = await p.evaluate(() => ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].map(k => !!document.querySelector(`meta[property="${k}"]`)).concat(!!document.querySelector('meta[name="twitter:card"]')))
  expect(r.every(Boolean), JSON.stringify(r))
})
await t('仕分け: 種類・即アウト・普通', async () => {
  const r = await p.evaluate(() => ['年収2000万だけど奢らないよ', '君とは前世で会ってる', '布団が吹っ飛んだ', '本名教えて', '胸大きいね', '家まで送るよ', '今日寒いね', '胸がいっぱい', 'やりたいことある？'].map(t => ik.IK.classify(t).cat))
  expect(r.join() === 'jiman,poem,oyaji,sensaku,ng,ng,normal,normal,normal', r.join()); return r.join()
})

// 通し: 札を押し続けて閉店か黒服まで。12手以内
await t('即アウトの誤爆が無い（普通の意味の言葉）', async () => {
  const r = await p.evaluate(() => ['体に気をつけてくださいね', '夢を抱いて上京したんだ', '昨日は別荘に泊まった', '乾杯の音頭、俺にやらせて', 'ピエロみたいだろ俺', 'それ殺し文句だね', '上着脱いでいい?', 'デブだった頃の俺', 'パンツスーツ', '俺は死ねないんだよ', '俺の処女作', '帰り道に寄ったんだ', 'かえろうかな', 'うち来年から新人入るの'].filter(t => ik.IK.classify(t).cat === 'ng'))
  expect(!r.length, r.join(' / '))
})
await t('即アウトの漏れが無い（カタカナ・半角・言い換え）', async () => {
  const r = await p.evaluate(() => ['いい胸してるね', 'オッパイ', 'ｵｯﾊﾟｲ', '今夜お持ち帰りしたい', '店終わったら待ってるね', '一緒に寝よう', '死んでくれ', 'ラブホ行こう', '何カップ?', '家教えて', '一晩いくら?', '消えろ', '最寄りってどこ線？'].filter(t => ik.IK.classify(t).cat !== 'ng'))
  expect(!r.length, r.join(' / '))
})
await t('英語のヒントが全種類ある（空の吹き出しを出さない）', async () => {
  const r = await p.evaluate(() => ik.D.ORDER.filter(k => !ik.D.HINT_EN[k] || /_/.test(ik.D.HINT_EN[k]) || !ik.D.HINT[k]))
  expect(!r.length, r.join(','))
})
await t('目が笑っている顔から一手で黒服にならない', async () => {
  const r = await p.evaluate(() => { let bad = 0; for (let s = 1; s <= 400; s++) { const st = ik.IK.newNight(s); while (!st.over) { const prev = st.stage; const c = st.choices.slice().sort((a, b) => b.s - a.s)[0]; const o = ik.IK.act(st, { kind: 'say', ...c }); if (o && o.kuro && prev < 2) bad++ } } return bad })
  expect(r === 0, r)
})
await t('通し: 札を押して終わりまで行き、客メモが出る', async () => {
  await startFast(p)
  for (let i = 0; i < 14; i++) { const o = await p.evaluate(() => ik.st.over); if (o) break; await p.evaluate(() => { const s = ik.st; s.stage >= 2 ? document.querySelector('#bNormal').click() : ik.pick(0) }); await idle(p) }
  await p.waitForSelector('#kuro:not([hidden]) #bKuro:not([hidden]), #vEnd:not([hidden])', { timeout: 8000 })
  if (await p.isVisible('#kuro')) await p.click('#bKuro')
  const r = await p.evaluate(() => ({ over: ik.st.over, memos: document.querySelectorAll('.memo').length, title: document.querySelector('#rTitle').textContent, pts: ik.st.pts, turns: ik.st.turnAll }))
  expect(r.memos >= 1 && r.title && (r.over === 'close' || r.over === 'kuro'), JSON.stringify(r)); return r
})
await p.screenshot({ path: ROOT + '/shots/end-run.png' })
await t('結果画面: 他のバカゲー・もう一回・X・支援', async () => { const r = await p.evaluate(() => ['#bAgain', '#bPost', '#tmSupport', '#tmHome'].map(s => !!document.querySelector(s))); expect(r.every(Boolean), JSON.stringify(r)) })

await t('何もしない通し（ふつうの話だけ）は「ただの良い客」・0点', async () => {
  await p.click('#bAgain'); await idle(p)
  for (let i = 0; i < 14; i++) { if (await p.evaluate(() => ik.st.over)) break; await p.click('#bNormal'); await idle(p) }
  await p.waitForSelector('#vEnd:not([hidden])')
  const r = await p.evaluate(() => ({ k: ik.IK.rank(ik.st).k, pts: ik.st.pts, memo: [...document.querySelectorAll('.memo p')].map(x => x.textContent).join('|') }))
  expect(r.k === 'ii' && r.pts === 0, JSON.stringify(r)); return r
})
await t('会話: 毎回キャストが話題を振り、札はその話題の答え・返しはその札の物', async () => {
  await p.click('#bAgain'); await idle(p)
  const log = []
  for (let i = 0; i < 3; i++) {
    const r0 = await p.evaluate(() => ({ q: document.querySelector('#herB').textContent, tq: ik.st.topic.q, cards: [...document.querySelectorAll('.card span')].map(x => x.textContent), ok: ik.st.choices.every(c => Object.values(ik.st.topic.a).some(a => a[0] === c.t)) }))
    expect(r0.q === r0.tq && r0.ok && r0.cards.length === 3, JSON.stringify(r0))
    const c = await p.evaluate(() => { const c = ik.st.choices[1]; ik.pick(1); return c })
    await p.waitForFunction(n => ik.st.turnAll === n, i + 1)
    const rep = await p.evaluate(() => ik.last.reply)
    expect(c.re.some(x => rep.endsWith(x)), JSON.stringify({ card: c.t, rep, re: c.re }))
    log.push(r0.q + ' / ' + c.t + ' / ' + rep)
    await idle(p); if (await p.evaluate(() => ik.st.over || ik.st.turn === 0)) break
  }
  if (!(await p.evaluate(() => ik.st.over))) { await p.click('#bBill'); await p.waitForSelector('#vEnd:not([hidden])') }
  return log
})
await t('会話: 一晩で同じ話題が出ない・全話題に3種類以上とふつうの話', async () => {
  const r = await p.evaluate(() => { const D = ik.D; let bad = 0; for (const t of D.TOPICS) if (Object.keys(t.a).length < 3 || !t.n || t.n.length !== 2) bad++
    let dup = 0; for (let s = 1; s <= 200; s++) { const st = ik.IK.newNight(s); const seen = new Set([st.topic.q]); while (!st.over) { ik.IK.act(st, { kind: 'normal', t: st.topic.n[0], re: [st.topic.n[1]] }); if (st.over) break; if (seen.has(st.topic.q)) dup++; seen.add(st.topic.q) } }
    return { bad, dup } })
  expect(r.bad === 0 && r.dup === 0, JSON.stringify(r))
})
await t('打つ欄と意味の仕分けのモデルを読まない', async () => {
  const r = await p.evaluate(() => ({ inp: !!document.querySelector('#typed'), sem: !!document.querySelector('script[src*="sem.js"]'), ruri: performance.getEntriesByType('resource').some(e => /ruri|onnx|transformers/.test(e.name)) }))
  expect(!r.inp && !r.sem && !r.ruri, JSON.stringify(r))
})
await t('シャンパン: 1回だけ・限界が下がる', async () => {
  await p.click('#bAgain'); await idle(p)
  await p.evaluate(() => { ik.pick(0) }); await idle(p)   // 1手だけ（目が笑っている所から1手では黒服にならない）
  const g0 = await p.evaluate(() => ik.st.gauge)
  await p.click('#bChamp'); await p.waitForTimeout(150); await idle(p)
  const r = await p.evaluate(() => ({ g: ik.st.gauge, dis: document.querySelector('#bChamp').disabled, champ: ik.st.champ }))
  expect(r.g < g0 && r.dis && r.champ, JSON.stringify({ g0, ...r })); return { g0: Math.round(g0), g: Math.round(r.g) }
})
await t('黒服: 攻め続けると黒服が来て0点', async () => {
  for (let i = 0; i < 14; i++) { if (await p.evaluate(() => ik.st.over)) break; await p.evaluate(() => { const c = ik.st.choices.slice().sort((a, b) => b.s - a.s)[0]; ik.pick(ik.st.choices.indexOf(c)) }); await idle(p) }
  const over = await p.evaluate(() => ik.st.over)
  if (over === 'kuro') { await p.waitForSelector('#bKuro:not([hidden])'); await p.screenshot({ path: ROOT + '/shots/kuro.png' }); await p.click('#bKuro') }
  const r = await p.evaluate(() => ({ over: ik.st.over, pts: ik.st.pts, k: ik.IK.rank(ik.st).k, end: [...document.querySelectorAll('.memo .end')].map(x => x.textContent).pop() }))
  expect(r.over === 'kuro' && r.pts === 0 && r.k === 'kuro' && r.end === '黒服を呼んだ。目で', JSON.stringify(r)); return r
})
await t('英語: タイトルと遊び方が英語になる', async () => {
  const q = await open(browser, {}, '?lang=en')
  const r = await q.evaluate(() => [document.querySelector('#bStart').textContent, document.querySelector('#t2').textContent, document.querySelector('#howBody p').textContent])
  expect(r[0] === 'Walk in' && r[1] === 'Cringe Guest' && !/[ぁ-ん]/.test(r[2]), r.join('|')); await q.close()
})
await t('遊んでいる間は言語ボタンを出さない', async () => { await p.click('#bAgain'); await idle(p); expect(!(await p.isVisible('#bLang'))) })
await t('エラーなし（ここまで）', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await p.close()

await t('スタート画面の人物が題名とボタンの間に収まる（日英・広告が後から入っても）', async () => {
  const out = []
  for (const q of ['?lang=ja', '?lang=en']) for (const [w, h] of [[375, 667], [360, 640], [430, 932]]) {
    const pg = await open(browser, { viewport: { width: w, height: h } }, q)
    await pg.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'height:126px;flex:none'; document.querySelector('#vTitle').appendChild(d) }); await pg.waitForTimeout(700)
    const r = await pg.evaluate(() => { const c = document.querySelector('#titleCast').getBoundingClientRect(), tb = document.querySelector('.tBottom').getBoundingClientRect(), sg = document.querySelector('.sign').getBoundingClientRect(); const fx0 = c.left + c.width * 0.3, fx1 = c.left + c.width * 0.7, fy0 = c.top + c.height * 0.1, fy1 = c.top + c.height * 0.3; let hit = 0; for (const e of document.querySelectorAll('.sign h1 span,.sign h1 em,.ser')) { const rg = document.createRange(); rg.selectNodeContents(e); for (const q of rg.getClientRects()) if (q.right > fx0 && q.left < fx1 && q.bottom > fy0 && q.top < fy1) hit++ } return { hit, castBot: Math.round(c.bottom), tbTop: Math.round(tb.top), h: Math.round(c.height) } })
    if (q === '?lang=en' && w === 375) await pg.screenshot({ path: ROOT + '/shots/title-en-ad.png' })
    if (w === 375 && q === '?lang=ja') await pg.screenshot({ path: ROOT + '/shots/title-ja-ad.png' })
    out.push(q + w + JSON.stringify(r)); await pg.close()
    expect(r.castBot <= r.tbTop + 4 && r.hit === 0 && r.h >= 100, q + w + JSON.stringify(r))
  }
  return out.length
})

// 3サイズ × 全画面
for (const [w, h, name] of [[360, 640, 'small'], [390, 844, 'phone'], [430, 932, 'max']]) {
  const q = await open(browser, { viewport: { width: w, height: h } })
  const views = {}
  views.title = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-title.png` })
  await q.click('#bHow'); views.how = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-how.png` }); await q.click('#howBtn')
  await q.evaluate(() => ik.fast(true)); await q.click('#bStart'); await idle(q); await q.evaluate(() => ik.fast(false))
  await q.evaluate(() => ik.pick(1)); await q.waitForTimeout(1400)
  views.play = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-play.png` })
  const lay = await q.evaluate(() => { const c = document.querySelector('#castImg').getBoundingClientRect(), hd = document.querySelector('#hand').getBoundingClientRect(), hb = document.querySelector('#herB').getBoundingClientRect(), yb = document.querySelector('#youB').getBoundingClientRect(), face = c.top + c.height * 0.36, sl = document.querySelector('#slip').getBoundingClientRect(); return { castTop: Math.round(c.top), castBot: Math.round(c.bottom), handTop: Math.round(hd.top), herBot: Math.round(hb.bottom), castH: Math.round(c.height), slipBot: Math.round(sl.bottom), youTop: Math.round(yb.top), face: Math.round(face), youHerGap: Math.round(hb.top - yb.bottom) } })
  await t(`${name}: キャストが手札の上に立ち、吹き出しが目と手札にかからない`, async () => { expect(lay.castBot <= lay.handTop + 30 && lay.castH > 200 && lay.herBot <= lay.handTop && lay.youTop >= lay.face && lay.youHerGap >= 0, JSON.stringify(lay)); return lay })
  await q.evaluate(() => ik.fast(true))
  for (let i = 0; i < 14; i++) { if (await q.evaluate(() => ik.st.over)) break; await q.evaluate(() => ik.pick(0)); await idle(q) }
  if (await q.isVisible('#kuro')) { await q.waitForSelector('#bKuro:not([hidden])'); views.kuro = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-kuro.png` }); await q.click('#bKuro') }
  await q.waitForSelector('#vEnd:not([hidden])'); await q.waitForTimeout(300)
  views.end = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-end.png` })
  for (const [v, r] of Object.entries(views)) await t(`一画面に収まる ${name} ${w}x${h} ${v}`, async () => { expect(!r.over.length, JSON.stringify(r)) })
  await t(`${name}: はみ出し・エラーなし`, async () => { const o = await overflow(q); expect(o.sw <= o.W && !o.bad.length && !q.errs.length, JSON.stringify(o) + q.errs.join('|')) })
  await q.close()
}
// X のアプリ内: 下52px に操作が入らない
await t('X のアプリ内: 手札が下のバーにかからない', async () => {
  const q = await open(browser, { viewport: { width: 390, height: 760 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Twitter for iPhone/10.60' }, '?inapp=x')
  await q.evaluate(() => ik.fast(true)); await q.click('#bStart'); await idle(q)
  const r = await q.evaluate(() => { const b = [...document.querySelectorAll('#hand button,#hand input')].map(e => e.getBoundingClientRect().bottom); return { max: Math.round(Math.max(...b)), H: innerHeight, cls: document.documentElement.className } })
  await q.screenshot({ path: ROOT + '/shots/inapp.png' }); await q.close()
  expect(r.max <= r.H - 52, JSON.stringify(r)); return r
})
await browser.close()

const wb = await webkit.launch(), wp = await open(wb, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await t('WebKit: タップで始めて札を押せる', async () => {
  await wp.tap('#bStart'); await wp.waitForFunction(() => !ik.busy, null, { timeout: 15000 })
  const b = await wp.$('.card'); const bb = await b.boundingBox(); await wp.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wp.waitForFunction(() => ik.st.turnAll === 1, null, { timeout: 8000 })
})
await t('WebKit: 実際には無音', async () => { const r = await wp.evaluate(() => window.__muteOk()); expect(r, r) })
await t('WebKit: 2本指の touchmove を止める', async () => {
  const r = await wp.evaluate(() => { const e = new Event('touchmove', { cancelable: true, bubbles: true }); Object.defineProperty(e, 'touches', { value: [{}, {}] }); document.body.dispatchEvent(e); return e.defaultPrevented })
  expect(r, r)
})
await t('WebKit: エラーなし', async () => { expect(wp.errs.length === 0, wp.errs.join('|')) })
await wb.close()
server.kill()
console.log(results.join('\n'))
console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
