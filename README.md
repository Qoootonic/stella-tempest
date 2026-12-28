# ステラテンペスト (Stella Tempest)

全50面の縦スクロール弾幕シューティング。ブラウザで動きます（スマホ向け）。

## 遊び方
`index.html` をブラウザで開くだけです。ドラッグで移動、ショットは自動。下のボタンでボム・バリア・武器の切り替え。

## Windows版
タイトル画面の「Windows版（EXE）をダウンロード」か、`download/StellaTempest.exe` から入手できます。
起動すると、Windowsに入っている Edge（なければ Chrome）の専用ウィンドウでゲームが開きます。ネット接続は不要です。
署名をしていないので、初回に「WindowsによってPCが保護されました」と出たら「詳細情報」→「実行」を押してください。
記録はブラウザ版とは別で、`%LOCALAPPDATA%\\StellaTempest` に保存されます。

## 内容
- 50面・10星系、ボス50体、本体10種と翼10種、武器6種、ボム3種、ショップ
- ステージ選択では、クリアした面が黄色の枠、ノーボムクリアした面が赤く光る
- クリアするとパワーアップは次の面へ持ち越し。ゲームオーバーで最初から
- 光の玉を持つ機体（天帝・白夜・暁）は、敵を追う弾も撃つ

## フォルダ
- `src/` ゲーム本体。直したら `cd src && python3 build.py` で `index.html` を作り直す
- `tools/model/` 機体・敵・ボスの立体モデルと画像の描き出し（numpy, opencv）
  - `python3 gen.py && python3 pack_art.py`（機体）、`python3 foes.py`（敵とボス）
- `tools/exe/` Windows版の起動プログラム（Go）。ゲームを直したら `tools/exe/build.sh` で作り直す
- `tools/music/bgm.py` BGM20曲の作曲と書き出し（tinysoundfont, ffmpeg）

## 素材
BGMは SoundFont「TimGM6mb」（GPL-2.0、Tim Brechbill 作）の楽器音で書き出したものです。
