// 打った言葉を意味で仕分ける（Ruri v3 30M・端末の中だけで動く。外へは何も送らない）
// 読み込みはスタート画面の後に裏で始める。届くまでは辞書だけで判定（game.js がそうする）
// window.IK_SEM = { state: 'idle'|'loading'|'ready'|'fail', load(), classify(text) → Promise<{ cat, sc, gap }> }
const V = '?v=6'
const MV = '?m=1'   // モデル本体の版。ゲームの版（V）と分け、モデルを変えた時だけ上げる（上げると端末の古い分は消す）
const BASE = new URL('./ruri/m/', import.meta.url).href
const PARTS = ['part_aa', 'part_ab']
const S = window.IK_SEM = { state: 'idle', err: null, t0: 0, ms: 0, load, classify }
let fe = null, EX = null, busy = null

// モデル本体は配信先の1ファイルの上限（25MiB）を超えるので2つに分けて置き、つないで渡す。一度読んだら端末に残す
async function modelBytes() {
  const key = BASE + 'onnx/model_quantized.onnx' + MV
  let cache = null
  try { cache = await caches.open('ik-ruri'); for (const r of await cache.keys()) if (r.url !== key) await cache.delete(r) } catch (e) {}
  if (cache) { const hit = await cache.match(key); if (hit) return hit }
  const bufs = await Promise.all(PARTS.map(p => fetch(BASE + 'onnx/' + p + MV).then(r => { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer() })))
  const res = new Response(new Blob(bufs), { headers: { 'content-type': 'application/octet-stream' } })
  if (cache) try { await cache.put(key, res.clone()) } catch (e) {}
  return res
}

function load() {
  if (busy) return busy
  S.state = 'loading'; S.t0 = performance.now()
  busy = (async () => {
    const T = await import('./vendor/transformers.min.js' + V)
    const env = T.env
    env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = new URL('./ruri/', import.meta.url).href
    env.useBrowserCache = false
    env.backends.onnx.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href
    env.backends.onnx.wasm.numThreads = 1
    // モデルの URL が来たら、分けたファイルをつないだ物を返す。ほかは普通に取る
    env.useCustomCache = true
    env.customCache = {
      async match(req) { const u = typeof req === 'string' ? req : req.url; if (/model_quantized\.onnx/.test(u)) return modelBytes(); return undefined },
      async put() {},
    }
    const [ex, pipe] = await Promise.all([
      fetch(new URL('./ruri/ex.json' + V, import.meta.url)).then(r => r.json()),
      T.pipeline('feature-extraction', 'm', { dtype: 'q8', device: 'wasm' }),
    ])
    EX = { pre: ex.pre, k: ex.k, cats: {} }
    for (const c in ex.cats) EX.cats[c] = ex.cats[c].map(b => { const s = atob(b), a = new Float32Array(s.length); for (let i = 0; i < s.length; i++) { let v = s.charCodeAt(i); if (v > 127) v -= 256; a[i] = v * ex.scale } return a })
    fe = pipe
    await embed('こんばんは')   // 最初の1回は遅いので、遊ぶ前に済ませる
    S.state = 'ready'; S.ms = Math.round(performance.now() - S.t0)
  })().catch(e => { S.state = 'fail'; S.err = String(e && e.message || e); console.warn('sem', S.err) })
  return busy
}
async function embed(t) { const o = await fe([EX.pre + t], { pooling: 'mean', normalize: true }); return o.data }
async function classify(t) {
  if (S.state !== 'ready') return null
  const v = await embed(t), out = []
  for (const c in EX.cats) {
    const s = EX.cats[c].map(e => { let d = 0; for (let i = 0; i < e.length; i++) d += e[i] * v[i]; return d }).sort((a, b) => b - a).slice(0, EX.k)
    out.push([c, s.reduce((a, b) => a + b, 0) / s.length])
  }
  out.sort((a, b) => b[1] - a[1])
  return { cat: out[0][0], sc: +out[0][1].toFixed(3), gap: +(out[0][1] - out[1][1]).toFixed(3), second: out[1][0] }
}
