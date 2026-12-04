import '../mute-auto.mjs'
// X 用の横長（1920x1080）。縦を字幕なしで撮ってから、左に題名・右に場面の字幕。node promo/landscape.mjs
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir, tmpdir } from 'node:os'
import { landscape } from '../../_shared/promo-landscape.mjs'
const ROOT = new URL('..', import.meta.url).pathname
const TMP = process.env.FRAMES || join(tmpdir(), 'itakyaku-land-' + Date.now())
execFileSync(process.execPath, ['promo/film.mjs'], { cwd: ROOT, env: { ...process.env, CLEAN: '1', FRAMES: TMP }, stdio: 'inherit' })
const segs = JSON.parse(readFileSync(join(TMP, 'segs.json'), 'utf8')), at = n => segs.find(s => s[0] === n)
const third = at('3人目'), mid = +(third[2] + (third[3] - third[2]) / 2).toFixed(2)
const caps = [
  [0, at('1人目')[2], '今夜のあなたは', 'キャバクラのイタい客'],
  [at('1人目')[2], at('3人目')[2], '自慢・説教・ポエムで', 'イタ度を稼げ'],
  [at('3人目')[2], mid, 'キャストは笑顔のまま', '限界は目で読め'],
  [mid, at('客メモ')[2], '黒服を呼ばれたら', 'その夜は0点'],
  [at('客メモ')[2], at('客メモ')[3], '最後はキャストの客メモで', '本音がバレる'],
]
const theme = { font: "'Zen Kaku Gothic New'", fontUrl: 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700;900&display=swap', accent: '#ff6fa3', ink: '#1a0a0e', paper: '#fff4e8' }
const r = await landscape({ chromium, src: join(TMP, 'portrait.mp4'), out: join(homedir(), 'Desktop/バカゲー動画/itakyaku-night-x-1920x1080.mp4'), series: '1日だけ職場体験 外伝', title: ['一晩だけ', 'イタ客'], caps, url: 'tom3games.com/play/itakyaku-night/', theme })
console.log(JSON.stringify(r))
