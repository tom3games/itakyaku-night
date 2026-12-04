import '../mute-auto.mjs'   // ブラウザでは音を出さない。音は記録して ffmpeg で後から重ねる
// X 用のプレイ動画。縦 1080x1920（CLEAN=1 で字幕と締めを焼かない・横長に組む用）。node promo/film.mjs
// 筋: 1人目にイタい一言を2つ → 早送り → 3人目は苦手を突いて顔が曇っていくのを見せ、限界の手前で会計 → 客メモ（本音）
// 遊びは bot（苦手の札・強い札から。限界が近ければふつうの話・シャンパン）。ゲームのファイルは変えない
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve, open, Recorder, mix, encode, inspect, stills } from '../../_shared/promo-film.mjs'

const ROOT = new URL('..', import.meta.url).pathname
const SLUG = 'itakyaku-night', CLEAN = !!process.env.CLEAN, SEED = +(process.env.SEED || 11)
const TMP = process.env.FRAMES || join(tmpdir(), `${SLUG}-frames-${Date.now()}`)
const OUT_DIR = join(homedir(), 'Desktop/バカゲー動画'); mkdirSync(OUT_DIR, { recursive: true })

const srv = await serve(ROOT)
const { b, p, errs } = await open({ chromium, port: srv.port, path: '/?seed=' + SEED, ready: '__ikReady', gpu: false })
await p.evaluate(() => {
  const F = window.__film
  F.hookSnd(); F.on()
  const st = document.createElement('style')
  st.textContent = '.__tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(20,20,20,.55);pointer-events:none;z-index:99999;animation:__tp .38s ease-out forwards}@keyframes __tp{from{transform:scale(.5);opacity:1}to{transform:scale(1.25);opacity:0}}#tmSupport,#affBox{display:none!important}'
  document.head.appendChild(st)
  const $ = s => document.querySelector(s)
  const tapEl = el => { if (!el) return; const r = el.getBoundingClientRect(); const d = document.createElement('div'); d.className = '__tap'; d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(d); window.setTimeout(() => d.remove(), 420) }
  F.tapEl = tapEl
  F.sc = { key: '', wait: 0, think: 40 }
  F.bot = () => {
    const S = F.sc, s = ik.st
    if (!s || s.over || ik.busy || $('#vPlay').hidden || !document.querySelectorAll('.card').length) { S.key = ''; return }
    const k = 't' + s.turnAll + ':' + s.ci
    if (S.key !== k) { S.key = k; S.wait = S.think }
    if (S.wait-- > 0) return
    const c = s.casts[s.ci], last = s.ci === s.casts.length - 1
    if (s.stage >= 3 && last) { tapEl($('#bBill')); $('#bBill').click(); return }
    if (s.stage >= 3 && !s.champ) { tapEl($('#bChamp')); $('#bChamp').click(); return }
    if (s.stage >= 2) { tapEl($('#bNormal')); $('#bNormal').click(); return }
    const ch = s.choices.map((x, i) => ({ ...x, i }))
    const pick = ch.find(x => x.cat === c.weak) || ch.filter(x => !(c.counts[x.cat] > 0)).sort((a, b) => b.s - a.s)[0] || ch.sort((a, b) => b.s - a.s)[0]
    const el = document.querySelectorAll('.card')[pick.i]; tapEl(el); el.click()
  }
  F.cap = (txt, top) => { let c = $('#__cap'); if (!txt) { c && c.remove(); return } if (!c) { c = document.createElement('div'); c.id = '__cap'; document.body.appendChild(c) } c.innerHTML = txt; c.style.cssText = `position:fixed;left:16px;right:16px;top:${top};z-index:99998;text-align:center;font:900 24px 'Zen Kaku Gothic New',sans-serif;color:#fff4e8;background:rgba(18,8,10,.84);padding:10px 12px;border-radius:12px;pointer-events:none;line-height:1.35` }
})
const tick = (F, a) => {
  F.bot()
  const s = ik.st
  if (F.cid !== a.id) { F.cid = a.id; F.cn = 0 } F.cn++
  const vis = q => { const e = document.querySelector(q); return !!e && !e.hidden && e.getClientRects().length > 0 }
  return !!(0, eval)('(function(s,F,vis){const N=n=>F.cn>=n;return ' + a.cond + '})')(s, F, vis)
}
const rec = new Recorder(p, TMP)
const segs = []; let sid = 0
const seg = async (name, cond, o = {}) => { const id = ++sid; const t0 = rec.sec; await rec.run(tick, { max: 30 * (o.max || 60), ff: !!o.ff, arg: { cond, id } }); segs.push([name, o.ff ? 'ff' : 'rec', +t0.toFixed(2), +rec.sec.toFixed(2)]); console.log(name, rec.sec.toFixed(2), await p.evaluate(() => { const s = ik.st; return s ? `ci${s.ci} turn${s.turn} stage${s.stage} pts${s.pts} over${s.over}` : '-' })) }

if (!CLEAN) await p.evaluate(() => window.__film.cap('キャバクラで<br>いちばんイタい客になれ', '58%'))
await seg('題名', 'N(45)', { max: 3 })
await p.evaluate(() => { const b = document.querySelector('#bStart'); window.__film.tapEl(b); b.click(); window.__film.cap('') })
await seg('1人目', 's && s.turnAll>=2 && !ik.busy && N(20)', { max: 25 })
await seg('ff 3人目まで', 's.ci===2 && s.turn===0 && !ik.busy && document.querySelectorAll(".card").length', { ff: true, max: 200 })
await seg('3人目', 's.over && N(30)', { max: 40 })
await seg('客メモ', 'vis("#vEnd") && N(200)', { max: 12 })
if (!CLEAN) {
  await p.evaluate(() => { const c = document.createElement('div'); c.textContent = '一晩だけイタ客'; c.style.cssText = "position:fixed;left:0;right:0;top:40%;z-index:99998;text-align:center;font:900 44px 'Zen Kaku Gothic New',sans-serif;color:#fff4e8;-webkit-text-stroke:3px #1a0a0e;paint-order:stroke;pointer-events:none"; document.body.appendChild(c); const d = document.createElement('div'); d.textContent = 'tom3games.com'; d.style.cssText = "position:fixed;left:0;right:0;top:48%;z-index:99998;text-align:center;font:900 22px 'Zen Kaku Gothic New',sans-serif;color:#fff4e8;pointer-events:none"; document.body.appendChild(d); const v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(14,6,8,.86)'; document.body.appendChild(v) })
  await seg('題名の一枚', 'N(48)', { max: 3 })
}
console.log(JSON.stringify(segs)); writeFileSync(join(TMP, 'segs.json'), JSON.stringify(segs))
const log = await p.evaluate(() => ({ rec: window.__film.rec, gains: window.__film.gains, end: { over: ik.st.over, pts: ik.st.pts, title: (document.querySelector('#rTitle') || {}).textContent, memo: [...document.querySelectorAll('#memos *')].map(e => e.textContent).filter(Boolean).slice(0, 6) } }))
console.log(JSON.stringify(log.end), errs)
await b.close(); srv.close()
const dur = rec.sec
const wav = join(TMP, 'mix.wav'), out = CLEAN ? join(TMP, 'portrait.mp4') : join(OUT_DIR, `${SLUG}-x-1080x1920.mp4`)
mix({ rec: log.rec, gains: log.gains, dur, root: ROOT, out: wav })
encode({ frames: TMP, wav, out })
console.log(JSON.stringify({ out, info: inspect(out), stills: stills(out, [1, 5, 10, dur / 2, dur - 8, dur - 4, dur - 0.8], join(TMP, 'still')) }, null, 1))
