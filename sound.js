// 音の割り当て（全部録音素材。出所は CREDITS.md）。game.js は Sfx(n) と ambOn を呼ぶ
(() => {
  const KEY = 'ik_mute'
  try { Snd.muted = localStorage.getItem(KEY) === '1' } catch (e) {}
  const setM = Snd.setMute
  Snd.setMute = function (m) { setM.call(this, m); try { localStorage.setItem(KEY, m ? '1' : '0') } catch (e) {} }
  Snd.def({
    card: ['snd/card1.mp3', 'snd/card2.mp3'], clink: ['snd/clink1.mp3', 'snd/clink2.mp3', 'snd/clink3.mp3'], cork: 'snd/cork.mp3', pour: 'snd/pour.mp3',
    step: ['snd/step1.mp3', 'snd/step2.mp3'], tap: 'snd/tap.mp3', win: 'snd/win.mp3', win2: 'snd/win2.mp3', lose: 'snd/lose.mp3',
    stamp: 'snd/stamp1.mp3', thwack: 'snd/thwack.mp3', applause: 'snd/applause.mp3', door: 'snd/door.mp3', bell: 'snd/bell.mp3', paper: 'snd/paper.mp3', giggle: 'snd/giggle-short.mp3', coins: 'snd/coins.mp3',
  })
  const CUE = {
    say: [['card', { vol: 0.45 }]], calm: [['giggle', { vol: 0.3 }]], tense: [['clink', { vol: 0.35, rate: 0.9 }]], normal: [['clink', { vol: 0.5 }]],
    up: [['thwack', { vol: 0.25, rate: 1.2 }]], weak: [['thwack', { vol: 0.45, rate: 0.9 }]],
    swap: [['step', { vol: 0.6 }], ['step', { vol: 0.6, delay: 0.18 }], ['bell', { vol: 0.35, delay: 0.3 }]],
    champ: [['cork', { vol: 1, room: 0.4 }], ['pour', { vol: 0.6, delay: 0.5 }], ['applause', { vol: 0.5, delay: 0.35, room: 0.3 }]],
    kuro: [0, 0.13, 0.26, 0.39, 0.52].map(d => ['step', { vol: 0.75, delay: d }]), ban: [['door', { vol: 0.9 }], ['thwack', { vol: 0.6, rate: 0.7, delay: 0.1 }]],
    close: [['bell', { vol: 0.6 }]], stamp: [['stamp', { vol: 1 }]], win: [['win', { vol: 0.8 }]], win2: [['win2', { vol: 0.8 }]], lose: [['lose', { vol: 0.8 }]], paper: [['paper', { vol: 0.7 }]], tap: [['tap', { vol: 0.5, jitter: 0 }]],
  }
  window.Sfx = function (n) { Snd.played[n] = (Snd.played[n] || 0) + 1; for (const [k, o] of CUE[n] || []) Snd.play(k, o) }
  // 環境音: 店のざわめき＋壁越しの低音
  window.ambOn = function () { if (Snd._amb) { Snd.init(); return } Snd._amb = 1; Snd.init(); Snd.loop('amb', 'snd/crowd.mp3', 0.1, 1); Snd.loop('bed', 'snd/club.mp3', 0.26, 1) }
})()
