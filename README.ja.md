# リーンキャンバス

[English](README.md) | 日本語

- サイト: https://lean-canvas.jp
- API ドキュメント: https://lean-canvas.jp/docs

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

![トップページ。「キャンバスでビジネスを設計・分析しよう」の見出しと、描きはじめるボタン](docs/images/top-page.png)

### キャンバスの編集

#### リーンキャンバス
![編集画面。左の下描きノートに書くと、右の9つの枠に反映される](docs/images/lean-canvas.png)

##### ビジネスキャンバス
![ビジネスキャンバスキャンバスの編集画面。左の下描きノートと、右のパートナーや価値提案などの枠](docs/images/business-canvas.png)

### キャンバスの一覧

![一覧画面。記入例からの作成と、最近のキャンバス](docs/images/lean-canvases.png)

### 変更履歴

![履歴画面。左に選んだ版のキャンバス、右に版の一覧](docs/images/lean-canvas-history.png)

## 機能

- サインアップ / ログイン / ログアウト
- リーンキャンバス＆ビジネスキャンバスキャンバスの作成
- 複数のキャンバスの管理
- キャンバスの変更履歴の管理
  - 過去の版を見返し、版ごとに変更した枠を確かめる
  - ひとつ前の版との違いを見る
  - 過去の版に戻す、または写して新しいキャンバスにする
- キャンバスの出力（PDF、PNG）
- キャンバスの共有（読み込み専用リンク）

## ユースケース

1. 自分のビジネスを考えるために、キャンバスを生成する
2. キャンバスを共有し、共有された人が見る

## 開発環境

Docker、Go、pnpm、[direnv](https://direnv.net) が必要です。`backend/.env` は `.envrc` 経由で direnv が読み込むので、先に[シェルのフックを設定](https://direnv.net/docs/hook.html)してください。

```sh
# 環境変数の設定（初回のみ）
cp backend/.env.example backend/.env
direnv allow

# データベース
make db/up migrate/up

# メール (http://localhost:8025)
make mail/up

# ログとトレースを見る Grafana（http://localhost:3001）
make otel/up

# API（別のターミナルで）
cd backend && make dev

# Web アプリ（http://localhost:3000、別のターミナルで）
cd frontend && pnpm install && pnpm dev
```

## インフラストラクチャ

![ブラウザから Cloudflare Workers、Cloud Run、Neon への構成図。ログとトレースは Grafana Cloud に送る](infra/docs/architecture.png)

## クレジット

[Lean Canvas](https://leanstack.com/leancanvas) は Ash Maurya 氏が Business Model Canvas をもとに作成したものです（[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)）。詳しくは [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。
