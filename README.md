# claude-code-skills-ja

Free Japanese skills (SKILL.md) and safe CLAUDE.md / settings.json templates for using Claude Code on everyday office work.

Claude Code に事務作業を手伝ってもらうための、日本語のスキル（作業の手順書）集です。
どのスキルも、作業用のフォルダ（CLAUDE.md・`.claude/settings.json`・スキル・ルールのひな形）と、架空のデータの練習用フォルダがセットになっています。

## 入っているスキル

| スキル | 何ができるか |
|---|---|
| [rename-files](kits/rename-files/) | フォルダの中の PDF・Excel・Word・画像・テキストを読み、`日付_種類_相手_内容` の形にそろえた名前のコピーを作る。先に変更案の一覧を見せて止まる |
| [rename-pdfs](kits/rename-pdfs/) | 請求書・領収書の PDF を読み、`日付_取引先_金額.pdf` の形にそろえて月ごとのフォルダにコピーする |
| [parent-message](kits/parent-message/) | 塾・教室向け。欠席連絡の記録と名簿から、保護者への返信の下書き（メール・LINE・電話のメモ）を作る。送信はしない |
| [price-compare](kits/price-compare/) | ネットショップ向け。仕入先の価格改定表（Excel・CSV・PDF）と商品 CSV を照らし、新旧の価格と粗利率を並べた対照表を作る |
| [shift-requests](kits/shift-requests/) | 店舗向け。フォームの CSV や LINE のテキストからシフトの希望を集め、人×日の一覧にする。出し直し・空欄・未提出も知らせる |
| [job-post-check](kits/job-post-check/) | 採用向け。求人票の下書きを点検リストに照らし、書いていない労働条件・避ける書き方を一覧にして、言いかえ案を出す |
| [revisit-list](kits/revisit-list/) | サロン向け。来店の記録とメニューごとの目安から、再来店のご案内の時期を過ぎたお客様の一覧を作る |
| [estimate-check](kits/estimate-check/) | 工務店向け。見積の明細を単価表とルールに照らし、計算違い・率の違い・単価の違い・抜けを一覧にして、直した明細の案を作る |
| [flyer-check](kits/flyer-check/) | 不動産仲介向け。募集図面の文字を物件台帳と図面の決まりに照らし、台帳との違い・必ず載せる項目の抜けを一覧にする |
| [order-check](kits/order-check/) | 飲食店向け。発注表を食材の一覧・業者の締めと休み・在庫に照らし、単位・計算・桁の違いや休みの日の納品を一覧にする |
| [release-check](kits/release-check/) | AI で作ったアプリの公開前に、漏れる・壊される・二重になる・気づけない・戻せない所を一覧にする。わざと問題を17件入れた練習用アプリつき |
| [page-check](kits/page-check/) | 店や会社のページが「どこかで見たような見た目」になっている原因を数えて、直す所を3つ挙げる。練習用ページつき |
| [shop-page](kits/shop-page/) | 店や会社の紹介ページを作る。節の並びと長さを先に決めてから似た見た目になっていないか数えて直す。架空の6業種の資料つき |
| [explain-video](kits/explain-video/) | 題材を1文渡すと、声と字幕つきの短い3D解説動画（縦・20秒前後）を three.js で作り、mp4 に書き出す |

3Dの動画を作るスキルは、ほかに2つあり、別のリポジトリに置いています。

- [cutaway-video](https://github.com/nishida-s-08/cutaway-video/blob/main/README.ja.md)：「ファスナーは、なぜ引くだけで閉まるの？」のような質問から、物を切り開いて中を見せる縦の解説動画を作る
- [needle-felt](https://github.com/nishida-s-08/needle-felt/blob/main/README.ja.md)：羊毛フェルトの人形をコマ撮りしたような3Dの場面を作り、くり返しの動画か、Webページに置ける3Dにする

ほかに `templates/` に、事務向けの CLAUDE.md のひな形と、`.claude/settings.json` の許可設定の例（事務向け `settings.office.json`・開発向け `settings.dev.json`）を入れています。

## 入れ方

### コマンドで入れる（release-check・page-check・shop-page・explain-video の4つ）

この4つは決まったフォルダの形がなくても動くので、プラグインとして入れられます。Claude Code の中で、使いたいほうの1行を打ちます。

ページとアプリの点検・ページ作り（release-check・page-check・shop-page）：

```
/plugin install web-check-ja --marketplace nishida-s-08/claude-code-skills-ja
```

3D解説動画（explain-video）：

```
/plugin install explain-video-ja --marketplace nishida-s-08/claude-code-skills-ja
```

Claude Code が 2.1.275 より前の場合は、2行に分けます（動画は2行目を `explain-video-ja@skills-ja` に）。

```
/plugin marketplace add nishida-s-08/claude-code-skills-ja
/plugin install web-check-ja@skills-ja
```

入れたあとは、自分のアプリやページのフォルダで「公開前チェックをして」「ページの見た目を点検して」のように頼みます。`/web-check-ja:release-check` のように名前で呼ぶこともできます。
プラグインで入るのはスキルだけです。下の「安全の決まり」にある許可設定（`.claude/settings.json`）は入らないので、必要なら `templates/` から写してください。

### フォルダごと使う（全部のスキル）

事務作業のスキルは、書類を置くフォルダとセットで使います。スキルごとのフォルダをそのまま使うのが簡単です。

1. このリポジトリをダウンロードする（緑の「Code」ボタン →「Download ZIP」、または `git clone`）
2. 使いたいスキルの `kits/<スキル名>/` の中にある「〜_無料版」フォルダを、パソコンの好きな場所にコピーする
3. ターミナルでそのフォルダに移動して `claude` を起動する。「このフォルダを信頼しますか」と聞かれたら「はい」
4. 各フォルダの README.md にある言い方で頼む（例「整理するファイルの名前をそろえて」）

自分のフォルダに足したいときは、`.claude/skills/<スキル名>/` を自分のフォルダの `.claude/skills/` にコピーします。
スキルは `ルール/` のファイルやフォルダの構成（`0_受信箱/` など）を前提にしているので、あわせてコピーするか、スキルの中のフォルダ名を書きかえてください。

試せるデータがないときは、各フォルダの `練習用データ/`（または `練習用ファイル/`・`練習用PDF/`）を使えます。中身はすべて架空のものです。

## 安全の決まり

どのフォルダも、CLAUDE.md と `.claude/settings.json` の両方で次のことを決めています。

- **消さない**：元のファイルは消さない・書きかえない・移動しない。作ったものは別のファイルとして出力のフォルダに置く。同じ名前があれば `_2` を付ける
- **送らない**：メール・SNS・チャットは送らない。作るのは下書きだけ
- **ネットにつながない**：サイトを見に行かない。`curl` や `WebFetch` などは許可設定で止めている
- 大きな変更の前に、変更案の一覧を見せて止まる。分からない日付・金額・名前は推測せず「要確認」にする
- プログラム（python・シェルスクリプト）を作って動かさない（動画を作る explain-video だけは別で、`npm install` で部品を取り、three.js のコードを書いて動かします）。法律・税金・契約の判断はしない

CLAUDE.md に書いたルールは「お願い」です。確実に止めたい操作は、`.claude/settings.json` の deny にも書いておくのがおすすめです。

## 動作確認した環境

- Mac・Claude Code 2.1.319（2026-12-21 に確認）
- Windows では確かめていません（`cp`・`iconv`・`unzip` が無い環境では、そのままでは動かないことがあります）

## 関連リンク

- 業種ごとのスキル一式と手順書（有料）：https://nippe-y0814.com/kit/?from=github
- 無料ツール（CLAUDE.md と許可設定のジェネレーター、X の文字数カウンター）：https://nippe-y0814.com/kit/tools/?from=github
- AI で作ったアプリの公開前チェックと修正（有料）：https://nippe-y0814.com/news/ai-app-check/
- AI で作った店・会社のページの作り直し（有料）：https://nippe-y0814.com/news/page-redo/
- Claude Code で3D動画を作る方法：https://nippe-y0814.com/news/claude-code-3d-video/?from=github
- 作った人の記録：X [@ai_keiei_log](https://x.com/ai_keiei_log)

## ライセンス

MIT License（[LICENSE](LICENSE)）。個別のサポートはしていません。

Claude Code は Anthropic の製品です。このリポジトリは Anthropic とは関係がありません。
