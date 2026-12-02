// SNS 用画像 og.png（1200x630）。遊んでいる一番の場面（新人が黒服をちらっと見る）＋題。node og.mjs
import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = 5995
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 400))
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Zen+Antique&family=Zen+Kaku+Gothic+New:wght@700;900&family=Zen+Old+Mincho:wght@900&display=swap" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#0b0708;font-family:'Zen Kaku Gothic New',sans-serif;position:relative}
.bg{position:absolute;left:0;top:0;width:700px;height:630px;background:url(img/bg.webp) 40% 30%/cover}
.bg::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,7,8,0) 60%,#0b0708)}
.cast{position:absolute;left:150px;top:40px;height:690px}
.table{position:absolute;left:0;width:700px;top:560px;height:70px;background:linear-gradient(180deg,#3a2a26,#140c0d)}
.you{position:absolute;left:28px;top:40px;max-width:330px;padding:12px 18px;background:#1d1416;color:#f8d9c0;border:1px solid #8a5a3e;border-radius:18px 4px 18px 18px;font-weight:900;font-size:25px;line-height:1.4;box-shadow:0 6px 18px rgba(0,0,0,.6)}
.you i{display:block;font-style:normal;font-size:13px;color:#b8a68a;letter-spacing:.1em}
.her{position:absolute;left:250px;top:430px;padding:10px 20px;background:#fbf6ea;color:#1a1214;border-radius:4px 18px 18px 18px;font-weight:900;font-size:26px;box-shadow:0 6px 18px rgba(0,0,0,.6)}
.cap{position:absolute;left:0;width:700px;top:520px;padding:8px 24px;background:linear-gradient(90deg,rgba(8,5,6,.95),rgba(8,5,6,.3));font-family:'Zen Old Mincho',serif;font-weight:900;font-size:24px;color:#f8d9c0}
.t{position:absolute;right:46px;top:70px;width:470px;transform:rotate(-2deg)}
.t small{display:block;font-weight:700;font-size:20px;color:#e0b08a;letter-spacing:.12em;margin-bottom:10px}
.t h1{font-family:'Zen Antique',serif;font-weight:400;font-size:74px;line-height:1.05;color:#fff4d6;text-shadow:0 0 2px #fff,0 0 14px rgba(255,190,90,.95),0 0 38px rgba(255,120,60,.6)}
.t h1 em{display:block;font-style:normal;font-size:122px;color:#ff9fa8;text-shadow:0 0 2px #fff,0 0 14px rgba(255,90,110,.95),0 0 40px rgba(220,30,60,.6)}
.t p{margin-top:26px;font-family:'Zen Old Mincho',serif;font-weight:900;font-size:30px;line-height:1.5;color:#f8d9c0}
.t p b{color:#ff9fa8}
</style></head><body><div class="bg"></div><img class="cast" src="img/hina_3.webp"><div class="table"></div>
<div class="you"><i>あなた</i>君とは、前世で会ってる気がする</div><div class="her">あはは。……あはは</div><div class="cap">黒服のほうを、ちらっと見た</div>
<div class="t"><small>1日だけ職場体験 外伝</small><h1>一晩だけ<em>イタ客</em></h1><p>イタいほど点。<br>目が笑わなくなったら、<b>引き際。</b></p></div></body></html>`
const b = await chromium.launch(MUTE_LAUNCH), ctx = await b.newContext({ viewport: { width: 1200, height: 630 } }); await muteContext(ctx)
const p = await ctx.newPage()
await p.route('**/og-src.html', r => r.fulfill({ contentType: 'text/html', body: html }))
await p.goto(`http://localhost:${PORT}/og-src.html`); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: ROOT + '/og.png' }); await b.close(); server.kill(); console.log('og.png')
