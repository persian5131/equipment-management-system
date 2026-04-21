# 設備管理システム 開発引き継ぎドキュメント

## プロジェクト概要
社内の生産設備を一元管理するWebシステム。
10〜50人規模、社内サーバー（Linux）運用、スマホ・PC・タブレット対応。

## 技術スタック
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- Realtime: Socket.io
- Auth: JWT + bcrypt
- 状態管理: Zustand
- インフラ: 社内サーバー (Linux) + Nginx

## ユーザーレベル
- L1: 現場監督者（修理依頼の作成・閲覧）
- L2: 管理者（承認・対応者アサイン・設備管理）
- L3: 対応者（作業記録の入力・状態更新）

## 開発フェーズ進捗
- [x] Ph.1 DB設計・プロジェクト構成・GitHub初期設定
- [ ] Ph.2 認証・ユーザー管理API（次のステップ）
- [ ] Ph.3 設備カルテ（CRUD・一覧）
- [ ] Ph.4 修理依頼・承認ワークフロー
- [ ] Ph.5 リアルタイム通知（Socket.io）
- [ ] Ph.6 ソート・検索・フィルタ
- [ ] Ph.7 分析・類似故障表示

## セキュリティ方針
- パスワード: bcryptでハッシュ化
- 認証: JWT（有効期限8時間）
- アクセス制御: ルートレベルでレベル別middleware
- .envはGit管理外
- Claude Code / Coworkは個人PCのみ使用

## 次チャットへの指示文テンプレート
---
設備管理システムの開発を進めています。
HANDOVER.mdを参照してください。

現在のフェーズ: Ph.X - XXXX
GitHubリポジトリ: https://github.com/persian5131/equipment-management-system

【今回やること】
XXXX

【前回までの状況】
XXXX
---
