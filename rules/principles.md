> NOTE: このファイルは原則として人間が運用する。例外的に許可があった場合のみClaude Codeが修正しても良い。

# trirhythm 固有ルール

## [trirhythm] ブランチ戦略とデプロイ

- ブランチ戦略は keyandnotes-rules の GitHub Flow に従う
- デプロイ戦略は keyandnotes-rules の Store Release に従う
- 対応する OS は iOS と Android の両方とする
- 検証配布・ストア申請・公開は手作業で行う。CI は、`v` で始まるタグで Android のリリース構成のビルドを検証する。iOS のビルドは、CI で実行せず、ローカルだけで実行する

## [trirhythm] コスト方針

- クラウドを使わない。月の予算の上限は 0 円にする
- クラウドのリソースを足すときは、足す前にこの方針を見直す

## [trirhythm] バージョニング

- ユーザーに見えるバージョン番号は SemVer とし、`v` を付けたタグ (例: v1.0.0) を作る。直接のユーザーがいるアプリのため、keyandnotes-rules の cicd.md「直接のユーザーがいる場合」に従って上げる
- ビルド番号は、ストアに提出するビルドごとに 1 ずつ増やす

## [trirhythm] ブランチ保護 (GitHub Rulesets)

- main へのマージに必要なステータスチェック: Lint、Test

## [trirhythm] ポート番号

- ポート番号の範囲: 12000–12099

## [trirhythm] 画面の大きさ

- 画面は横向きで使う
- 最も多く使われると想定する画面の大きさ: iOS は iPhone 17e (844×390)、Android は Pixel 10a (923×411)
- 最小の画面の大きさ: iOS は iPhone SE 第3世代 (667×375)、Android は Pixel 2 (731×411)
- 最大の画面の大きさ: iOS は iPhone 17 Pro Max (956×440)、Android は Pixel 10 Pro XL (997×448)
