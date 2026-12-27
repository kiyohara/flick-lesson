# flick lesson♪

iPhone のフリック入力を練習するページ。 https://kiyohara.github.io/flick-lesson/

初級（かな）・中級（英字と数字）・上級（記号と混ざった文）のコースと、苦手な単語の集中練習がある。キーの並びは iPhone の標準のかなキーボードに合わせた。

記録（終えたコースと最高点、文字ごとの苦手、登録した単語、「続きから」の位置、BGM の設定）は、使っているブラウザの中だけに保存し、送信しない。

## ファイル

ビルドはなく、`public/` をそのまま配信する。

- `index.html`: 画面と動き。お題は `COURSES`
- `icons.js`: コース一覧の絵
- `words.js`: 集中練習のおすすめに使う単語
- `sound.js`、`music.js`: 効果音と、自作の曲
- `images/`: 共有カードとアイコン。`scripts/images.sh` で作り直す（Mac と Google Chrome が必要）

`main` に push すると、GitHub Actions が GitHub Pages に公開する。

## 手元の iPhone で試す

1. Mac と iPhone を同じ Wi-Fi につなぐ。
2. `iphone.command` をダブルクリックする（ターミナルなら `./iphone.command`）。
3. Mac に出た QR コードを iPhone のカメラで読み取り、Safari で開く。

終了は起動したターミナルで control + C。QR コードは `scripts/qr.swift` が Mac 上で生成する。公開版とは記録が別になる。

## BGM を差し替える

手持ちの音源を `bgm.mp3`（または `bgm.m4a`、`bgm.wav`）という名前で `public/` に置き、ページを再読み込みする。音量は自動でそろえ、最後まで流れたら先頭に戻る。ファイルを外すと自作の曲に戻る。音源は `.gitignore` で除いてあり、公開されない。
