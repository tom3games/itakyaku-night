# 素材の出所

人物の写真風の絵は、架空の人物として画像生成したもの（実在の人物ではありません）。店の背景・黒服は「一晩だけキャバ嬢」と共通。

## 音（すべて CC0）
- snd/applause.mp3（12秒に切り出し）: Applause in a large hall or church / eXpl0it3r / CC0
- snd/bell.mp3: Bell dings/chimes / PWL / CC0
- snd/card1.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/card2.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/clink1.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/clink2.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/clink3.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/club.mp3（58秒に切り出し）: Funky Hip Hop Lofi Jam（Lowpass）/ omfgdude / CC0
- snd/coins.mp3: 50 RPG sound effects / Kenney / CC0
- snd/cork.mp3: 3 Pop Sounds / wubitog / CC0
- snd/crowd.mp3: Crowd Shouting/Speaking Ambience / StarNinjas / CC0
- snd/door.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/giggle-short.mp3（頭の1.8秒に切り出し・最後を消す）: Group giggling / Nocturnal_Vanguard / CC0
- snd/lose.mp3: 85 Short music jingles / Kenney / CC0
- snd/paper.mp3: 100 CC0 SFX / rubberduck / CC0
- snd/pour.mp3: 100 CC0 SFX 2 / rubberduck / CC0
- snd/stamp1.mp3: Thwack Sounds / AntumDeluge / CC0
- snd/step1.mp3: 100 CC0 SFX #2 / rubberduck / CC0
- snd/step2.mp3: 100 CC0 SFX #2 / rubberduck / CC0
- snd/tap.mp3: Interface Sounds / Kenney / CC0
- snd/thwack.mp3: Thwack Sounds / AntumDeluge / CC0
- snd/win.mp3: 85 Short music jingles / Kenney / CC0
- snd/win2.mp3: 85 Short music jingles / Kenney / CC0

## 打った言葉の仕分け（端末の中だけで動く）
- ruri/m/: Ruri v3 30M（cl-nagoya/ruri-v3-30m）の ONNX 版（sirasagi62/ruri-v3-30m-ONNX・model_quantized）/ Apache-2.0。配信の1ファイル上限のため2つに分けて置き、読み込み時につなぐ
- vendor/: Transformers.js 3.8.1（@huggingface/transformers）と ONNX Runtime Web の wasm / Apache-2.0 と MIT
- ruri/ex.json: examples.js のお手本の文を上のモデルで先にベクトルにした物（_art_raw の prep.mjs で作る）
