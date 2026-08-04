# 大深沢橋・鳴子峡ガイド

Vite で構築し、Cloudflare Workers Static Assets にデプロイする静的サイトです。

## ローカル開発

```bash
npm install
npm run dev
```

Cloudflare Workers と同じ配信環境で確認する場合：

```bash
npm run dev:worker
```

## Cloudflare Workers へデプロイ

初回のみ Cloudflare にログインします。

```bash
npx wrangler login
```

デプロイ設定とビルド成果物を事前確認：

```bash
npm run deploy:check
```

本番デプロイ：

```bash
npm run deploy
```

`npm run deploy` は最初に Vite の成果物を `dist/` に生成し、そのディレクトリを `ofukasawa-naruko-guide` Worker の静的アセットとして公開します。
