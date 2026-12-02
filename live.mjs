import './mute-auto.mjs'  // テスト中は絶対に音を出さない（playwright を無音に差し替え）
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
// 公開URLの確認。node live.mjs（ログインしていないブラウザで見る）。SKIPGH=1 で GitHub ページの確認を省く
// 一晩だけイタ客
import { chromium, webkit } from 'playwright'
import { execSync } from 'node:child_process'
// 個人のアカウント名は公開リポジトリに書かない。実行時に gh から取る（2026-11-02 live.mjs に名前が文字で入ったまま5本公開していた）
const OWNER = (() => { try { return execSync('gh api user -q .login', { encoding: 'utf8' }).trim().toLowerCase() } catch { return '' } })()
const URL0 = process.env.URL || 'https://tom3games.com/play/itakyaku-night/'
const out = []
for (const [name, bt, opts] of [['chromium', chromium, {}], ['webkit', webkit, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const b = await bt.launch(bt === chromium ? MUTE_LAUNCH : {}), ctx = await b.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  p.on('requestfailed', r => { if (!/googletagmanager|google-analytics|admax|ninja/.test(r.url())) errs.push('fail ' + r.url()) })
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => window.__ikReady, null, { timeout: 45000 })
  if (opts.hasTouch) await p.tap('#bStart'); else await p.click('#bStart')
  await p.waitForFunction(() => window.ik && ik.st && !ik.busy, null, { timeout: 20000 })
  await p.evaluate(() => ik.fast(true))
  await p.fill('#typed', 'フェラーリ3台持ってる'); await p.click('#bSay')
  await p.waitForFunction(() => ik.st.turnAll === 1 && !ik.busy, null, { timeout: 15000 })
  const first = await p.evaluate(() => ({ pts: ik.st.pts, her: document.querySelector('#herB').textContent }))
  for (let i = 0; i < 14; i++) { if (await p.evaluate(() => ik.st.over)) break; await p.evaluate(() => ik.st.stage >= 2 ? document.querySelector('#bNormal').click() : ik.pick(0)); await p.waitForFunction(() => ik.st.over || !ik.busy, null, { timeout: 15000 }) }
  if (await p.isVisible('#kuro')) { await p.waitForSelector('#bKuro:not([hidden])'); await p.click('#bKuro') }
  await p.waitForSelector('#vEnd:not([hidden])', { timeout: 15000 }); await p.waitForTimeout(1500)
  const end = await p.evaluate(() => ({ over: ik.st.over, title: document.querySelector('#rTitle').textContent, memos: document.querySelectorAll('.memo').length, sup: !!document.getElementById('tmSupport'), mute: window.__muteOk && window.__muteOk() }))
  await p.screenshot({ path: `shots/live-${name}.png` })
  const og = await p.evaluate(async () => { const r = await fetch(document.querySelector('meta[property="og:image"]').content); return r.status + ' ' + r.headers.get('content-type') })
  out.push(`${name}: first=${JSON.stringify(first)} end=${JSON.stringify(end)} og=${og} errors=${errs.length ? errs.join(' | ') : 'none'}`)
  await b.close()
}
if (process.env.SKIPGH) { console.log(out.join('\n')); process.exit(0) }
// ログアウト状態でリポジトリ・更新履歴に個人のIDが出ていないか
const b = await chromium.launch(MUTE_LAUNCH), p = await b.newPage()
for (const u of ['https://github.com/tom3games/itakyaku-night', 'https://github.com/tom3games/itakyaku-night/commits/main']) {
  const res = await p.goto(u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500)
  out.push(`${u} status=${res.status()} owner=${OWNER && (await p.content()).toLowerCase().includes(OWNER) ? 'FOUND' : 'none'}`)
}
await b.close()
console.log(out.join('\n'))
