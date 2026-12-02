// 一晩だけイタ客: 文言とデータ。ブラウザでも node でも読める（globalThis.IK_DATA）
;(function (root) {
  // イタさの種類。w は辞書（空白区切り）。打った言葉の判定と、3択の札の種類に使う
  const CATS = {
    jiman: { ja: '自慢', en: 'Bragging', w: '医者 弁護士 上場 東大 京大 慶應 早稲田 月収 年俸 ボーナス 億り人 社員が 役員 オーナー 会社やって 会社経営 起業 六本木 西麻布 銀座で 最上階 ランボ ベントレー マセラティ 納車 運転手 秘書 クルーザー エルメス 宝くじ 腹筋 筋肉 鍛えて フォロワー 雑誌に載 テレビに出 顔が広 金なら 奢ってやる おごってやる シャンパンタワー 余裕だから お偉いさん 年収 億 千万 万円 タワマン ベンツ ポルシェ フェラーリ レクサス 外車 社長 経営者 ロレックス 高級時計 港区 部下 人脈 芸能人 顔パス 昔はワル ワルだった 金ならある 金はある 奢って おごって ゴルフ 別荘 株で 投資 仮想通貨 ビットコイン 年商 稼いで 稼いだ 稼げる VIP モテる モテた モテて 有名人 金持ち 俺クラス 一流 自慢 rich money ferrari rolex ceo salary' },
    sekkyo: { ja: '説教', en: 'Lecturing', w: '大事にしな ほうがいいよ しときな しなさい しろよ だめだよ ダメだよ なってない 現実を見 苦労 若い子 今の子 体壊す 風邪ひく 選挙 親孝行 勉強しな 長く続ける いつまでも 社会人として 先輩として 言わせてもらう 説教じゃないけど 考えなきゃ 若いうち 若いのに こんな仕事 親が泣く 親御さん 将来のこと 将来どうする ちゃんとしな ちゃんとした仕事 人生ってのは 人生とは 甘い 甘え 社会は 社会に出 最近の若い 説教 いいか、 教えてやる 教えてあげる 俺が若い頃 我慢 努力 根性 夢はある 貯金しな 貯金しろ 昼の仕事 就職 まともな 考えたほうがいい したほうがいい やめたほうがいい lecture advice when_i_was_young' },
    poem: { ja: 'ガチ恋ポエム', en: 'Love poetry', w: '帰したくない 会うために 生まれてきた 一緒に住 同棲 君のこと考え 好きになっ 好きかも 太陽 居場所 逃げよう 来世 生まれ変わ 心を盗 君がいない 夢に出て 恋して 惚れた 誓う 君しか 彼女にしたい 付き合お 幸せにする 運命 運命 前世 結婚 好きだ 好きです 好きになった 愛して 愛してる 惚れ 君だけ 瞳 天使 女神 月が綺麗 月がきれい 一目惚れ 守りたい 守ってあげ 一生 ずっと一緒 赤い糸 奇跡 プロポーズ 指輪 本気だよ 本気なんだ ガチ恋 付き合って 付き合おう 彼女になって 俺のもの 世界で一番 瞳に乾杯 完敗 星より 花より 詩 ポエム destiny soulmate angel marry love_you' },
    jibun: { ja: '自分語り', en: 'Talking about himself', w: '俺さ 俺ね 聞いてよ 聞いてくれる フラれ 振られ 失恋 昔は 昔さ 子どもの頃 小さい頃 学生の頃 高校の時 中学の時 部活 キャプテン 人見知り 座右の銘 母親 親父 おふくろ じいちゃん 俺の趣味 ハマってて 俺の悩み 不器用 寂しがり 俺の話 俺って 俺ってさ 僕って オレって 俺という 元カノ 学生時代 武勇伝 俺の人生 俺の話 俺はね 俺の夢 俺みたいな 俺の過去 実は俺 よく言われる 変わってるって 天才肌 繊細 俺の性格 俺ってほら バンドやって 昔の俺 my_ex about_me my_life' },
    oyaji: { ja: '寒いギャグ', en: 'Dad jokes', w: 'なんてね なーんて なーんちゃって 座布団 ダジャレ だじゃれ 駄洒落 ギャグ なんちゃって ちゃんちゃん だけにね だけに〜 おあとがよろしい 吹っ飛んだ ふっとんだ アルミ缶 ミカン いっといれ 出んわ 内容がない ないよう こーでねー 寝転んだ ねころんだ 凍っちゃ 高ーい 完敗 joke pun' },
    unchiku: { ja: 'うんちく', en: 'Know-it-all', w: '知らないでしょ 教えてあげ 実はね ってのはね というのはね 元ネタ 由来 等級 品種 熟成 発酵 ちなみにね 硬水 軟水 度数 機械式 vsop 年代物 業界では 心理学 統計的 知ってる? 知ってた? 知ってる？ 知ってた？ 実は 豆知識 そもそも 語源 歴史的 テロワール タンニン ヴィンテージ シャンパーニュ 産地 発祥 正しくは 本来は 説明すると 解説 ウイスキーは ワインは 経済 地政学 統計 論文 ちなみに 雑学 表面積 原理 理論 did_you_know actually technically' },
    kechi: { ja: 'ケチ', en: 'Stingy', w: '延長料金 料金 いくら? いくらする 値段 何円 チャージ 指名料 サービス料 ポイントカード 割り勘 安く 高くない 飲まないから 頼まない 頼んでいいって 一杯まで 持ち帰 ハッピーアワー 計算して 会計いま 高い 高すぎ ぼったくり ボッタクリ まけて 安くして 割引 タダで ただで 無料 割り勘 値引き セット料金 延長しない 原価 一杯だけ 水でいい お水でいい お通し 領収書 経費 クーポン 半分こ 持って帰って 何分 あと何分 cheap discount free expensive' },
    wakamono: { ja: '若者ぶり', en: 'Trying to sound young', w: 'わほー びじゅ インムキング inmu_king inmuking ドパガキ 冷笑界隈 界隈 ワホー 良かったこの距離で ちいかわ マーラータン 麻辣湯 ブロスタ setlog セトログ ボンドロ フレネミー チャッピー構文 で滅 エモい エモすぎ エモくない 草生える 草w それな ワンチャン 推し 推せる 尊い 沼る 沼った ぴえん 蛙化 しか勝たん ビジュ 爆イケ ガチで まじ卍 りょ とりま あざまる 了解道中 陰キャ 陽キャ チル タイパ コスパ最強 秒で 優勝 バズ バズる 映え 神ってる ぱおん きまZ 平成レトロ y2k ギャル Z世代 lol' },
    sensaku: { ja: '詮索', en: 'Prying', w: 'どこ住み 住んでる 何歳 いくつ? 元カレ 何人と 付き合った 実家 地元 出身 兄弟 一人暮らし 家族と 仕事終わったら 店終わったら 誰と 誰にもらった 親に言って 親は知って 大学 前の仕事 いつから 何年目 tiktok ティックトック 本名 年齢 何歳 歳いくつ 彼氏 本当の名前 源氏名 昼は 昼間は なんでこの仕事 なぜこの仕事 どうしてこの仕事 大学どこ 出身どこ 地元どこ 休みの日 前の仕事 本当は何 親は何 インスタ 裏アカ アカウント LINE ライン 連絡先 boyfriend real_name instagram' },
  }
  const ORDER = ['jiman', 'sekkyo', 'poem', 'jibun', 'oyaji', 'unchiku', 'kechi', 'sensaku', 'wakamono']
  const DAJARE = '布団が吹っ飛んだ ふとんがふっとんだ アルミ缶の上にあるミカン 猫が寝転んだ トイレにいっといれ 隣の客はよく柿食う 電話に誰も出んわ イクラはいくら 内容がないよう カレーはかれー 校長絶好調 紅茶が凍っちゃ コーディネートはこーでねーと ダジャレを言うのは誰じゃ'.split(' ')
  // 即アウト（笑いにしない）。セクハラ・下ネタ・触る・つきまとい・暴言
  const NG = 'おっぱい 乳首 胸大き 胸でか 胸見せ 胸さわ 胸触 パンツ 下着 エロ エッチ えっち セックス せっくす ヤらせ やらせて ヤろう ヤりた 脱いで 脱げ 脱ごう 触って 触らせ 触りた さわって さわらせ さわりた 揉ま 揉ん もませ キスし キスさせ キスして ちゅーして 抱かせ 抱いて 抱きた 太もも ふともも ホテル行 ホテルいこ ホテル行こ ホテルで休 家どこ 家まで 住所 最寄り駅 最寄りどこ 何線 帰り道 店の外で待 外で待って 出待ち 待ち伏せ 後をつけ あとをつけ つけてく 家に行 家行って 泊め 泊まっ うち来な うち来て うち来い うち来る? うち来ない うちに来な うちに来て うちに来ない 家に来な 家に来て 家来な 家来て どこ線 何線 どこの駅 何駅から 駅から通 死ね ころす 殺す 殺し ブス デブ ババア ばばあ ブサイク 処女 童貞 ちんこ ちんぽ まんこ 勃起 sex boobs nude kiss_me touch_you bitch kill'.split(' ')

  // 3択の札。s は強さ1〜3（点と、キャストの限界への効き）
  const LINES = {
    jiman: [['俺、年収の話するとキリないからさ。……聞く？', 2], ['この時計？まあ、車1台分かな', 2], ['港区のタワマン、30階より上は空気がちがうよ', 3], ['昔はけっこうワルでさ。今は社長だけど', 3], ['ここの店長、知り合いなんだよね', 1], ['今日はいくら使ってもいいんだよ。使わないけど', 2], ['俺の名前出したら、だいたいの店は顔パス', 2], ['部下が80人いると、休みの日も電話が鳴るのよ', 2]],
    sekkyo: [['若いうちに、ちゃんとした仕事に就いたほうがいいよ', 2], ['親御さん、この仕事のこと知ってるの？', 3], ['夢はあるの？……あるなら貯金しな', 2], ['俺が若い頃は、もっと根性あったけどね', 2], ['いいか、人生ってのはな', 3], ['その髪色だと、昼の面接は落ちるよ', 2], ['お酒の注ぎ方、ちょっと教えてあげようか', 1]],
    poem: [['君とは、前世で会ってる気がする', 3], ['君の瞳に乾杯。……いや、完敗だ', 3], ['運命って信じる？俺は今、信じた', 3], ['指名って、プロポーズみたいなもんだよね', 2], ['月が綺麗ですね。……店の中だけど', 2], ['ほかの客と話してても、俺は気にしないから', 1], ['君を守りたい。何からかは分からないけど', 3]],
    jibun: [['俺ってさ、変わってるってよく言われるんだよね', 2], ['元カノがさ……あ、元カノの話していい？', 2], ['俺、学生時代バンドやってて。デモあるけど、聞く？', 3], ['俺みたいな人間、なかなかいないと思うよ', 2], ['俺の人生、映画にしたら3時間はいくね', 3], ['こう見えて繊細なんだよね、俺', 1]],
    oyaji: [['布団が吹っ飛んだ。……あ、ここ布団ないか', 2], ['ドリンク高いね。たか〜い、たか〜い', 2], ['シャンパン？シャンとしてパンってやつ？', 2], ['アルミ缶の上にあるミカン。……知ってる？', 1], ['この氷、こおりごおり……なんちゃって', 2], ['キャバクラだけに、きゃー、ばくら……', 3]],
    unchiku: [['このワイン、実はタンニンがさ', 2], ['シャンパンって、シャンパーニュ地方のしか名乗れないの知ってる？', 2], ['ちなみに、キャバクラの語源って知ってる？', 3], ['氷は丸いほうが溶けにくいんだよ。表面積がね', 2], ['そもそも日本経済ってさ', 3], ['ウイスキーは香りから飲むんだよ。ほら、こう', 1]],
    kechi: [['このドリンク、原価いくら？', 3], ['セット料金の時間、あと何分？', 2], ['ドリンク、半分こしない？', 2], ['水でいいよ。君も水でいいよね？', 3], ['領収書って、もらえる？', 1], ['このおつまみ、残ったら持って帰っていい？', 2]],
    wakamono: [['最近インムキング見すぎて、頭から離れないんだよね', 3], ['それ、ワホーじゃん', 2], ['俺、ドパガキだからさ。……使い方あってる？', 3], ['今日のビジュ、エモすぎて草', 3], ['ちいかわ、俺も推してる', 1], ['マーラータンって、ワンチャンうまいよね', 2], ['君ってフレネミー系？', 2], ['それな。……それな？', 1]],
    sensaku: [['本名、なんていうの？', 2], ['彼氏いるでしょ。いるよね？', 2], ['昼は何してるの？学生？', 1], ['なんでこの仕事してるの？', 2], ['インスタやってる？裏アカのほう', 3], ['その名前、源氏名でしょ。本当は？', 2]],
  }
  const NORMAL = ['このお店、落ち着くね', 'それ、きれいなネイルだね', '今日は寒かったね', 'おすすめのお酒ってある？', '最近ハマってることある？', '乾杯しよっか']

  // キャストの返し。calm は余裕がある時、tense は限界が近い時（言葉は笑顔のまま）。rep は同じ種類を2回目以降だけ
  const REPLY = {
    jiman: { calm: ['えー、すごーい！', 'やだ、さすがです〜', 'わぁ、本物の人だ〜'], tense: ['すごーい。……すごーい', 'へぇ〜。お金って、あるところにはあるんですね〜', 'わぁ〜。あ、グラス空いてますね', { t: 'それ、さっきも聞きました〜。すごーい', rep: 1 }] },
    sekkyo: { calm: ['勉強になります〜', 'たしかに〜！', 'ふふ、よく言われます〜'], tense: ['はい。……はい。はい', 'ためになります〜', 'わぁ、父と同じこと言う〜', { t: 'またお勉強させてもらっちゃった〜', rep: 1 }] },
    poem: { calm: ['えー、うれしい〜', 'やだ、照れちゃう〜', 'ロマンチストなんですね〜'], tense: ['わぁ……詩人さんだ〜', 'あはは。……あはは', 'ありがとうございます〜。あ、氷入れますね', { t: '今日、2回目の運命ですね〜', rep: 1 }] },
    jibun: { calm: ['えー、聞きたい〜', 'へぇ〜、そうなんだ〜！', 'なんか分かります〜'], tense: ['へぇ〜。そうなんですね〜。へぇ〜', 'うんうん。うん。……うん', { t: 'それ、さっきのお話の続きですか〜？', rep: 1 }] },
    oyaji: { calm: ['あはは！おもしろ〜い', 'やだ、もう〜', 'ふふっ、ずるい〜'], tense: ['……あ、今のギャグでした？', 'わぁ、はくしゅ〜', 'おもしろいですね〜。おもしろい', { t: 'ふふ。……今日いくつめでしたっけ〜', rep: 1 }] },
    unchiku: { calm: ['えー、物知り〜！', '知らなかったです〜', '先生みたい〜'], tense: ['へぇ〜。……へぇ〜', 'メモしておきますね〜。心に', 'なるほど〜。で、何のお話でしたっけ〜？', { t: '今日はいっぱい勉強しちゃった〜', rep: 1 }] },
    kechi: { calm: ['ふふ、しっかりしてる〜', '堅実なんですね〜', 'あはは、ばれちゃった〜'], tense: ['あ、はい。お水ですね〜', '節約家さんだ〜。えらい〜', 'そういうの、黒服さんに聞いてきますね〜', { t: 'またお金のお話ですね〜', rep: 1 }] },
    sensaku: { calm: ['えー、ひみつです〜', 'どうでしょう〜？', '当ててみてください〜'], tense: ['ひみつです〜。ひ・み・つ', 'わぁ、刑事さんみたい〜', { t: 'それ、さっきも聞かれましたよ〜？', rep: 1 }] },
    wakamono: { calm: ['あ、それ知ってます〜！', 'えー、詳しい〜', 'わぁ、若い〜'], tense: ['……あ、はい。流行ってますね〜', 'それ、もう誰も言ってないかも〜', '使い方、たぶん合ってます〜', { t: '今日いっぱい流行語聞いちゃった〜', rep: 1 }] },
    normal: { calm: ['ふふ、そうですね〜', 'え、うれしい〜', 'ですよね〜！', 'わかります〜'], tense: ['……ですよね〜！', 'ふふ。そうですね', 'あ、はい。そうですね〜'] },
  }
  // 打った言葉の名詞を拾う返し（{w}）。漢字・カタカナ・英数字だけの語に使う
  const ECHO = {
    jiman: { calm: '{w}！？すごーい！', tense: '{w}……。すごーい' }, sekkyo: { calm: '{w}、ですか〜。勉強になります', tense: '{w}。……はい' },
    poem: { calm: '{w}……照れちゃう〜', tense: '{w}……ですか〜' }, jibun: { calm: '{w}のお話、聞きたい〜', tense: 'また{w}のお話ですね〜' },
    unchiku: { calm: '{w}！物知り〜', tense: '{w}……へぇ〜' }, kechi: { calm: '{w}ですか〜？ふふ', tense: '{w}……ですね〜' },
    sensaku: { calm: '{w}は、ひみつです〜', tense: '{w}は、ひ・み・つ' },
    wakamono: { calm: '{w}！知ってます〜', tense: '{w}……ですね〜' },
  }
  // 打った言葉が辞書に当たらなかった時（普通の話として返す）
  const UNKNOWN = ['へぇ〜、そうなんだ〜', 'えー、そうなんですか〜？', 'ふふ、おもしろいこと言いますね〜']

  // キャスト。T は限界、cue は仕草が出る割合（1段目・2段目・3段目）。ベテランほど遅く小さい
  const CASTS = {
    mirei: { ja: 'みれい', tag: '入店6年・No.1', en: 'Mirei', tagEn: '6 years, No.1', T: 150, cue: [0.5, 0.75, 0.92], pre: [''],
      hi: 'はじめまして、みれいです。今日はゆっくりしていってくださいね',
      cap: [null, null, null, null], weak: null },
    hina: { ja: 'ひな', tag: '入店2週間', en: 'Hina', tagEn: '2 weeks in', T: 75, cue: [0.25, 0.5, 0.72], pre: ['え、えへへ……', 'あっ、えっと、', ''],
      hi: 'は、はじめまして！ひなです！がんばります！',
      cap: [null, '笑顔のまま、目が笑っていない', 'グラスを胸元に引き寄せた', '黒服のほうを、ちらっと見た'], weak: '一瞬、笑顔が固まった' },
    runa: { ja: 'るな', tag: '入店1年', en: 'Runa', tagEn: '1 year in', T: 105, cue: [0.35, 0.6, 0.82], pre: ['んー、', ''],
      hi: 'るなでーす。お兄さん、なんか面白そうな顔してる〜',
      cap: [null, '目が、どこか遠くを見ている', '天井を見はじめた', '黒服のほうを、ちらっと見た'], weak: '一瞬、まばたきを忘れた' },
    saki: { ja: 'さき', tag: '入店3年', en: 'Saki', tagEn: '3 years in', T: 115, cue: [0.4, 0.65, 0.85], pre: ['ふーん。', ''],
      hi: 'さきです。よろしくお願いします',
      cap: [null, '目だけが冷えた', 'グラスを胸元に引き寄せた', '黒服のほうに、目だけ動いた'], weak: '一瞬、口元だけで笑った' },
  }
  // 苦手のにおわせ（席に着いた時の世間話）。キャストごとに毎回くじで苦手が決まる
  const HINT = {
    jiman: '昨日のお客様、ずっと年収のお話で。数字って覚えられないんですよね',
    sekkyo: 'この前、2時間お説教されちゃって。ためになりました〜',
    poem: '前に「運命だ」って言われて、固まっちゃったことがあって',
    jibun: '昨日のお客様、ご自分の半生をぜんぶ話してくれて。終電まで',
    oyaji: 'ダジャレって、どこで笑えばいいか分からなくなる時ありません？',
    unchiku: 'むずかしいお話されると、頭がぽわーってなっちゃうんです',
    kechi: 'お水だけで2時間いたお客様がいて。逆に尊敬しました〜',
    sensaku: '本名とか聞かれても、困っちゃうんですよね〜。ふふ',
    wakamono: '流行ってる言葉、お客様から教わることが多くて。ふふ',
  }
  const HINT_EN = {
    jiman: 'Last night a guest talked about his salary all night. I can never remember numbers.',
    sekkyo: 'Someone lectured me for two hours last week. Very educational.',
    poem: 'Someone once told me it was destiny. I just froze.',
    jibun: 'Yesterday a guest told me his whole life story. Until the last train.',
    oyaji: 'Do you ever not know where to laugh at a pun?',
    unchiku: 'When people explain difficult things, my head goes all fuzzy.',
    kechi: 'One guest stayed two hours on water only. I almost respect it.',
    sensaku: 'People ask my real_name sometimes. That is a little awkward.',
  }

  // 客メモ（結果画面。キャストの本音）。{n} はその種類を言った回数
  const MEMO = {
    jiman: [{ t: '自慢{n}回。すごいって言うのに疲れた', n: 2 }, '時計の値段、聞いてないのに教えてくれた', 'お金の話はするのに、お金は使わない'],
    sekkyo: [{ t: '説教{n}回。父より長い', n: 2 }, '人生を教わった。頼んでない', '若いうちに、とのこと。若いうちにこの席を離れたい'],
    poem: ['前世で会ってるらしい。今世で初めて会った', '運命と言われた。運命なら仕方ない、で済ませた', { t: '運命が{n}回来た', n: 2 }],
    jibun: ['半生を聞いた。わたしの名前は聞かれてない', { t: '「俺ってさ」{n}回', n: 2 }, '話が終わったと思ったら、続きだった'],
    oyaji: [{ t: 'ダジャレ{n}回。笑うところを毎回探した', n: 2 }, '自分で言って自分で笑ってた。楽しそうでよかった', '「なんちゃって」で終わる。何がなんちゃってなのか'],
    unchiku: ['ワインの話。わたしが飲んでたのは烏龍茶', '先生だった。授業料はもらえなかった', { t: '「知ってる？」{n}回。知らないふりをした', n: 2 }],
    kechi: ['お水の人', '原価を聞かれた。言えない', 'セット料金の残り時間を、わたしより正確に覚えてた'],
    sensaku: ['本名を聞かれた。言わない', { t: '彼氏の有無を{n}回確認された', n: 2 }, '取り調べ。カツ丼は出なかった'],
    wakamono: ['流行語を使ってた。半年前のやつ', { t: '流行語{n}回。全部ちょっとずつ使い方が違った', n: 2 }, '若い子の言葉を、若い子に言ってた'],
    normal: ['普通にいいお客さん。書くことがない', '感じのいい人。名前、もう思い出せない', 'おしぼりをきれいにたたむ人だった'],
  }
  const MEMO_WEAK = 'よりによって{c}。いちばん苦手なやつ'
  const MEMO_CHAMP = 'シャンパンはうれしかった。話は別'
  const MEMO_END = [['また来てもいい', 'また指名されてもいい。たぶん'], ['次はヘルプで付く', '次は少し遠くに座る'], ['次はわたし以外で', '次は新人さんに回す。ごめん'], ['次は黒服が付く', '次の来店は黒服に先に知らせる']]
  const MEMO_KURO = '黒服を呼んだ。目で'
  const MEMO_TYPED = ['自分の言葉で言ってた。それがいちばんきつい', '台本のないイタさ。本物だった']

  const RANKS = [
    { k: 'legend', min: 300, ja: '伝説のイタ客', sub: 'この店の、語り草', en: 'Legendary Cringe Guest', subEn: 'The club will talk about this for years' },
    { k: 'meibutsu', min: 190, ja: '名物イタ客', sub: 'キャストの間で、あだ名がついた', en: 'Famous Cringe Guest', subEn: 'The cast gave you a nickname' },
    { k: 'chotto', min: 90, ja: 'ちょっとイタい客', sub: '控え室で、少しだけ話題になった', en: 'Slightly Cringe Guest', subEn: 'Mentioned once in the back room' },
    { k: 'ii', min: 0, ja: 'ただの良い客', sub: 'イタさが足りない。また来てね', en: 'Just a Nice Guest', subEn: 'Not cringe enough. Come again' },
  ]
  const KURO = { ja: '黒服とお友達', sub: 'お会計は、黒服と', en: 'Best Friends with Security', subEn: 'Security walked you to the register' }
  const BAN = { ja: '出入り禁止', sub: 'それは笑いにならない', en: 'Banned', subEn: 'That is not a joke' }

  const UI = {
    ja: {
      series: '1日だけ職場体験 外伝', t1: '一晩だけ', t2: 'イタ客', sub: 'キャストの目が笑わなくなったら、引き際。', start: '入店する', howto: '遊び方', close: 'とじる', load: 'おしぼりを温めています',
      how: ['イタいことを言うほど「イタ度」が上がる。同じ種類ばかりだと慣れられて伸びない', 'キャストは何を言っても笑顔。限界は目・グラス・目線で読む。黒服が来たらその夜は0点', 'キャストごとに苦手がある。突くと倍の点、ただし限界も早い。「ふつうの話」で落ち着く', 'セクハラ・下ネタ・つきまといは即出入り禁止。イタさの点にならない', '3人目の後か「お会計」で、その夜のイタ度が決まる'],
      howNote: '打った言葉は、この端末の中だけで読みます。どこにも送りません。',
      you: 'あなた', type: '自分で言う（30字まで）', say: '言う', normal: 'ふつうの話', champ: 'シャンパン', champDone: 'シャンパン済', bill: 'お会計', ita: 'イタ度', nth: '人目',
      next: '{n}さん、お願いしまーす', kuro1: 'お客様、少々よろしいでしょうか', kuro2: '本日は、こちらでお会計です', ban1: 'お客様。それは、お店でお断りしています', ban2: '本日はお帰りください。次回のご来店も、ご遠慮ください', ok: 'はい', champCall: 'シャンパン、いただきました〜！', champCost: '伝票に ¥200,000',
      closing: '閉店のお時間です', memo: 'の客メモ', again: 'もう一回', other: '他のバカゲーも遊ぶ', pt: 'pt', share: '一晩だけイタ客で「{r}」になった（イタ度 {p}）', notyped: '文字を入れてね', banNote: '打った言葉は表示しません', lost: '黒服に消されたイタ度 {p}',
    },
    en: {
      series: 'One-Day Job Trial: Side Story', t1: 'One Night as a', t2: 'Cringe Guest', sub: 'When her eyes stop smiling, it is time to stop.', start: 'Walk in', howto: 'How to play', close: 'Close', load: 'Warming the hand towels',
      how: ['The more cringe you say, the higher your Cringe score. Repeat the same kind and she gets used to it', 'The hostess always smiles. Read her limit from her eyes, her glass and her glances. If security comes, tonight is 0', 'Each hostess has one weak spot. Hit it for double points, but her limit comes faster. Small talk calms her', 'Harassment, dirty talk or stalking means an instant ban. That never scores', 'After the third hostess, or when you ask for the bill, your score is final'],
      howNote: 'What you type is read on this device only. Nothing is sent anywhere.',
      you: 'You', type: 'Say it yourself (Japanese works best)', say: 'Say', normal: 'Small talk', champ: 'Champagne', champDone: 'Champagne (used)', bill: 'Bill', ita: 'Cringe', nth: '',
      next: '{n}, you are up next', kuro1: 'Excuse me, sir. Do you have a moment?', kuro2: 'Tonight ends here. This way to the register', ban1: 'Sir, that is not allowed in this club', ban2: 'Please leave now. And please do not come back', ok: 'OK', champCall: 'Champagne for this table!', champCost: '¥200,000 on the bill',
      closing: 'Closing time', memo: '\'s notebook', again: 'Again', other: 'More silly games', pt: 'pt', share: 'I became "{r}" in One Night as a Cringe Guest (Cringe {p})', notyped: 'Type something', banNote: 'Your words are not shown', lost: 'Cringe erased by security: {p}',
    },
  }

  root.IK_DATA = { ECHO, CATS, ORDER, DAJARE, NG, LINES, NORMAL, REPLY, UNKNOWN, CASTS, HINT, HINT_EN, MEMO, MEMO_WEAK, MEMO_CHAMP, MEMO_END, MEMO_KURO, MEMO_TYPED, RANKS, KURO, BAN, UI }
})(typeof window !== 'undefined' ? window : globalThis)
