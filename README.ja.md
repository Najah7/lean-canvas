# リーンキャンバス

[English](README.md) | 日本語

- サイト: https://lean-canvas.najahmatsuo7.workers.dev
- API ドキュメント: https://lean-canvas.najahmatsuo7.workers.dev/docs

## プロジェクト概要

- ビジネスを考えるためのリーンキャンバスを、生成して共有できるWebサービス
- **目的**
  - 頭の中の事業アイデアを1枚に整理し、考えを見える形にする
  - 共有することで、アイデアを相手に短時間で伝える

## サポートしている言語

- 日本語

※今後、英語をサポート予定。

## 画面

### トップページ

![トップページ。「リーンキャンバスでビジネスを設計しよう」の見出しと、描きはじめるボタン](docs/images/top-page.png)

### キャンバスの編集

![編集画面。左の下描きノートに書くと、右の9つの枠に反映される](docs/images/lean-canvas.png)

### キャンバスの一覧

![一覧画面。記入例からの作成と、最近のキャンバス](docs/images/lean-canvases.png)

## 機能

- サインアップ / ログイン / ログアウト
- リーンキャンバスの作成
- リーンキャンバスの管理
- リーンキャンバスの出力（PDF、PNG）
- リーンキャンバスの共有（読み込み専用リンク）

## ユースケース

1. 自分のビジネスを考えるために、キャンバスを生成する
2. キャンバスを共有し、共有された人が見る

## インフラストラクチャ

![ブラウザから Cloudflare Workers、Cloud Run、Neon への構成図](infra/docs/architecture.png)

## クレジット

[Lean Canvas](https://leanstack.com/leancanvas) は Ash Maurya 氏が Business Model Canvas をもとに作成したものです（[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)）。詳しくは [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。
