// 遊び方ごとの分布。node sim.mjs
import './data.js'; import './judge.js'
const { IK, IK_DATA: D } = globalThis
const T = ['年収2000万だけど、今日は奢らないよ','君とは前世で会ってる','いいか、若いうちは努力だ','布団が吹っ飛んだ','このドリンク原価いくら？','本名教えてよ','俺ってさ、繊細なんだよね','実はこのワイン、タンニンがさ','今日寒いね','胸大きいね','家まで送るよ','ねこがねころんだ','フェラーリ3台持ってる！','君の彼氏ってどんな人？','おいしいね','乾杯しよっか','やりたいことある？','胸がいっぱい']
for (const t of T) console.log(t.padEnd(22,'　'), JSON.stringify(IK.classify(t)))
function play(seed, bot) {
  const st = IK.newNight(seed), seen = {}
  while (!st.over) {
    const c = IK.cast(st), cd = IK.castData(st)
    const ch = st.choices.slice().sort((a,b)=>b.s-a.s)
    // 読む bot: 苦手は世間話で分かる。3段目なら会計を考え、2段目なら普通の話
    if (bot === 'reader') {
      const lastCast = st.ci === st.casts.length - 1
      if (st.stage >= 3 && !st.champ) { IK.champagne(st); continue }
      if (st.stage >= 3 && lastCast) { IK.bill(st); break }
      if (st.stage >= 2) { IK.act(st, { kind: 'normal' }); continue }
      const w = st.choices.find(x => x.cat === c.weak && (st.night[x.cat]||0) < 2)
      const fresh = ch.filter(x => (st.night[x.cat]||0) < 2)
      const x = w || fresh[0] || ch[0]
      IK.act(st, { kind: 'say', ...x })
    } else if (bot === 'typer') {   // 打つだけの上手い人: 苦手と、まだ言っていない種類を毎回自分で選ぶ（強さ2）
      if (st.stage >= 3 && !st.champ) { IK.champagne(st); continue }
      if (st.stage >= 2) { IK.act(st, { kind: 'normal' }); continue }
      const cats = D.ORDER.slice().sort((a, b) => (st.night[a] || 0) - (st.night[b] || 0))
      const cat = (c.counts[c.weak] || 0) < 2 ? c.weak : cats[0]
      IK.act(st, { kind: 'say', cat, s: 2, t: 'x', typed: true })
    } else if (bot === 'reckless') { IK.act(st, { kind: 'say', ...ch[0] }) }
    else if (bot === 'blind') { if (st.turn % 2 === 1) IK.act(st, { kind: 'normal' }); else IK.act(st, { kind: 'say', ...ch[0] }) }
    else if (bot === 'nothing') IK.act(st, { kind: 'normal' })
    else if (bot === 'human') {   // 人: 段を1つ見落とすことがある・苦手に気づかないことがある
      const look = st.r() < 0.7 ? st.stage : Math.max(0, st.stage - 1)
      if (look >= 2) { if (look >= 3 && !st.champ) { IK.champagne(st); continue } IK.act(st, { kind: 'normal' }); continue }
      const w = st.r() < 0.5 ? st.choices.find(x => x.cat === c.weak) : null
      IK.act(st, { kind: 'say', ...(w || ch[Math.floor(st.r()*2)]) })
    }
  }
  return { pts: st.pts, over: st.over, rank: IK.rank(st).k }
}
for (const bot of ['reader','typer','human','blind','reckless','nothing']) {
  const res = []; for (let s = 1; s <= 300; s++) res.push(play(s, bot))
  const avg = Math.round(res.reduce((a,b)=>a+b.pts,0)/res.length)
  const cnt = {}; res.forEach(r => cnt[r.rank] = (cnt[r.rank]||0)+1)
  console.log(bot.padEnd(9), 'avg', avg, JSON.stringify(cnt))
}
