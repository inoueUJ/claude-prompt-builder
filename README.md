# Agentic Playbook — Claude & Antigravity (AGY) 実践プレイブック＆プロンプト集

**Claude / Claude Code** と **Google Antigravity (AGY)** の両方を使う開発者が、プロジェクトの立ち上げ・育成時に「まず開くべき、公式一次情報で担保されたハブ」を目指して構築された完全ステートレス SPA（Vue 3 + TypeScript + Pinia + Vue Router + 通常CSS）です。

## 主な特徴（3本柱）

1. **専用ランディング（`/`）**
   - Claude / AGY の並列選択カードと、「0→1 新規立ち上げ」「1→N 既存プロジェクト育成」「チートシート」「実践プロンプト集」への最短導線。
2. **柱①：0 → 1 / 1 → N ワークフロー案内（`/:platform/playbook`）**
   - 新規立ち上げ（`0 → 1`）と既存プロジェクト育成（`1 → N`）で異なるコマンド・`.md` ファイル・手順をステップ形式で案内。
   - Claude Code（`/init`, `CLAUDE_CODE_NEW_INIT=1`, `CLAUDE.md`, `/context all`, `/doctor prompt-audit`, `/plan`, `/simplify`, `/code-review`）と AGY（`agy --new-project`, `AGENTS.md`, `.agents/rules/`, `/plan /grill-me`, `/browser`, `/learn`, `/migrate-workflows`）を完全分離。
3. **柱②：エージェント別チートシート（`/:platform/cheatsheet` ＋ 横断比較 `/compare`）**
   - ライフサイクル別スラッシュコマンド早見表、`.claude/*`・`.agents/*` ファイル配置仕様、状況別判断表、廃止・非推奨仕様と移行先アラート。
4. **柱③：実践プロンプト集＆カスタマイズビルダー（`/:platform/prompts` & `/:platform/prompts/:id`）**
   - Claude 12種 ＋ AGY 12種（計24種）：敵対レビュー（設計書・PR差分）、インタビュー駆動 `SPEC.md` / `/plan /grill-me`、王道4要素実装、`/browser` 視覚検証、`/swarm` 並列、`/boost` デバッグ、Long Context、Few-shot、System Prompt、`CLAUDE.md` / `AGENTS.md` / `SKILL.md` 生成を収録。
   - **透明な根拠ラベル**: `Official Verified`（公式直拠）と `Popular × Official Principles`（人気実践パターン×公式原則）を明示。
   - **Strategy レンダラー（10種）＋ ルールベース品質診断**: 過度な強調表現や `<thinking>` 逐語抽出の警告、AGY 4要素・末尾 Verification・Skill Negative triggers 検証をリアルタイム実施。
5. **公式ドキュメント根拠担保 ＆ Docs Watch 監視設計**
   - 全ステップ・早見表・テンプレートに `OfficialCitation`（公式URL・セクション見出し・担保内容・最終確認日）を型レベルで必須化。
   - `npm run docs:watch -- --dry-run` および `.github/workflows/docs-watch.yml` により、将来的な公式ドキュメント更新検知と影響箇所の自動逆引きに対応。

## 開発・検証コマンド

```bash
# 依存関係インストール
npm ci

# 開発サーバー起動
npm run dev

# 型チェック
npm run type-check

# Lint
npx eslint .

# 単体テスト・SSOT整合性テスト
npm run test:unit -- --run

# 本番ビルド（型チェック＋Viteビルド）
npm run build

# 公式ドキュメント参照URL一覧の確認（Docs Watch ドライラン）
npm run docs:watch -- --dry-run
```

## Cloudflare Pages デプロイ

`public/_redirects`（`/* /index.html 200`）を同梱しているため、SPA の動的ルート・旧14URLからのリダイレクトもそのまま動作します。

```bash
npm run build
wrangler pages deploy dist
```
