<p align="center">
  <img src="./public/og-image.png" alt="Agentic Playbook — Claude Code &amp; Antigravity (AGY)" width="840" />
</p>

<h1 align="center">Agentic Playbook</h1>

<p align="center">
  <strong>Claude / Claude Code &amp; Google Antigravity (AGY) 向け<br />0→1 / 1→N ワークフロー案内・コマンド早見表・公式根拠付き実践プロンプト集</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-42b883?style=flat-square&logo=vue.js&logoColor=white" alt="Vue 3.5" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Pinia-3.0-ffd859?style=flat-square&logo=pinia&logoColor=black" alt="Pinia 3" />
  <img src="https://img.shields.io/badge/Vite-7.0-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Cloudflare_Pages-Ready-f38020?style=flat-square&logo=cloudflarepages&logoColor=white" alt="Cloudflare Pages" />
</p>

---

## 解決したい課題

Claude Code と Google Antigravity（AGY）の両方を使って開発していると、次の壁に何度もぶつかります。

- **0→1（新規立ち上げ）** と **1→N（既存プロジェクト育成・改修）** では、最初にやるべき手順がまったく違う。
- 同じ目的でも **Claude Code**（`/init`, `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, Hooks）と **AGY**（`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `/plan /grill-me`, `/browser`, `/learn`）ではコマンドも `.md` ファイル配置も異なる。
- 変化が速く、「本当にこのやり方で合っているのか？古い情報ではないか？」を毎回公式ドキュメントへ確認しに行くのが大変。

**Agentic Playbook** は、AIエージェントでの開発を始めるとき・迷ったときに **最初に開く“嘘のない公式根拠付きハブ”** として設計された、完全ステートレスな静的 Web アプリケーションです。

---

## 3つの柱と主要機能

| 機能 | ルート | 内容 |
|---|---|---|
| **2ステップ選択ランチャー** | `/` | STEP 1（Claude / AGY 選択）→ STEP 2（目的選択）で、選んだエージェントの手順プレビューを見ながら最短遷移 |
| **柱① 0→1 / 1→N ワークフロー案内** | `/:platform/playbook` | 新規立ち上げ（`0→1`）と既存育成（`1→N`）の各5ステップを案内。コマンド即コピー＋ステップ直結「即実行プロンプト」1クリックコピー（必要時のみ別画面 Builder へ分離） |
| **柱② エージェント別早見表** | `/:platform/cheatsheet` | `コマンド一覧` / `.md ファイル配置図` / `状況別「どれを使う？」` / `廃止・アンチパターン` の4タブで3秒逆引き |
| **柱③ 実践プロンプト集＆ビルダー** | `/:platform/prompts` | Claude 13種 ＋ AGY 13種（計26種）を「即実行（Run）＋クイック閲覧」と「詳細カスタマイズ（Build）」に分離。タスク性質別 MD/XML 切替＆引き算ベース品質診断を搭載 |
| **横断比較ガイド** | `/compare` | Claude vs AGY 比較マトリクス（XML vs MD 一次検証含む）、同一タスク書き分け、Fowler 2×2 ハーネス原則＆2026年アンチパターン対照表、一次出典一覧（52 URL） |

---

## 収録プロンプト一覧（計26種）

すべてのテンプレートに **`Official Verified`**（公式ドキュメント・公式ブログ直拠）または **`Popular × Official Principles`**（敵対レビュー等の人気実践パターン×公式設計原則）の区分バッジと、架空案件を含まない「そのまま貼れる即実行版（Quick Run）」＋一次出典リンクを明記しています。

### Claude / Claude Code（13種）
- **仕様壁打ち・敵対レビュー**: 仕様インタビュー → `SPEC.md` / 設計書・PRD 敵対レビュー（Red-Team） / コード敵対レビュー（Fresh-Eyes）
- **Claude Code 実装・運用**: 検証ループ付き自律実装 / 再現テスト駆動バグ修正（TDD） / セッション引き継ぎダンプ（Context Handoff）
- **構成資産・棚卸し**: `CLAUDE.md` 作成・スリム化（200行未満） / `.claude/skills/<name>/SKILL.md` 設計 / **ハーネス棚卸し＆引き算監査**
- **長文分析・業務・構造化**: Long Context 根拠引用分析（資料最上部・質問最下部） / PRD・事業企画ドラフト / Few-shot 厳密抽出＆分類（3〜5例） / System + User Prompt 分離設計

### Google Antigravity / AGY（13種）
- **設計計画・敵対レビュー**: 設計壁打ち〜実装計画（`/plan /grill-me`） / Implementation Plan 敵対レビュー（Critic） / PR差分敵対レビュー（`/diff`）
- **王道4要素実装・自律完遂**: 王道4要素 機能実装（Goal / Scope / Constraints / Verification） / 長期目標の自律完遂（`/goal`） / 排他ファイル境界の並列開発（`/swarm`）
- **調査・深層デバッグ・検証**: 既存コード読み取り調査（`research` / `@`） / 難問デバッグ（`/boost`） / UI修正＋実ブラウザ視覚検証（`/browser`）
- **資産化・棚卸し**: `AGENTS.md`（公式上限 24 KB）・`.agents/rules/*.md`（4種 `trigger`）作成 / `.agents/skills/<name>/SKILL.md`（Negative triggers 付） / **Rules・Skills 引き算監査** / セッション学びの資産化（`/learn`）

---

## 信頼性担保（Official Provenance）とドキュメント自動監視

- **型レベルでの出典必須化**: 全 Playbook ステップ・早見表・テンプレートに [`OfficialCitation`](src/types/citation.ts)（公式URL・該当セクション見出し・担保内容・最終確認日）を持たせ、[`registryIntegrity.test.ts`](src/data/__tests__/registryIntegrity.test.ts) で自動検証しています。
- **完全ステートレス設計**: `localStorage` は一切使用せず、フィルタ・ステップ位置は URL クエリ同期、ビルダー下書きと記法選択はテンプレート単位のメモリ分離で安全に管理しています。
- **Docs Watch 自動監視基盤**: [`scripts/docs-watch.mjs`](scripts/docs-watch.mjs) と [`.github/workflows/docs-watch.yml`](.github/workflows/docs-watch.yml) により、週次で参照中の一次 URL（52件）のリンク切れ・本文/見出し変化を検知し、影響を受ける `src/data/` ファイルを自動特定して GitHub Issue を起票できます。

---

## 開発・検証コマンド

```bash
# 依存関係インストール
npm ci

# 開発サーバー起動
npm run dev

# 型チェック（vue-tsc）
npm run type-check

# ESLint チェック
npx eslint .

# ユニットテスト・SSOT整合性テスト
npm run test:unit -- --run

# 本番ビルド（型チェック＋Viteビルド）
npm run build

# 公式ドキュメント監視スクリプト（ドライラン：監視対象URL一覧を表示）
npm run docs:watch -- --dry-run
```

## Cloudflare Pages デプロイ

[`public/_redirects`](public/_redirects)（`/* /index.html 200`）および旧14URL（`/business`, `/tech`, `/about-this-app` 等）からの互換リダイレクトを同梱しています。

```bash
npm run build
wrangler pages deploy dist
```

## ディレクトリ構成

```text
public/
  favicon.svg / favicon.ico / icon-192.png / icon-512.png / apple-touch-icon.png
  og-image.png / site.webmanifest / _redirects
scripts/
  docs-watch.mjs                  # 公式ドキュメントURL監視＆影響箇所逆引きスクリプト
src/
  types/                          # SSOT 型定義（citation, playbook, cheatsheet, prompt, evaluation）
  data/
    playbooks/                    # Claude / AGY の 0→1・1→N ワークフロー定義
    cheatsheets/                  # コマンド・ファイル・判断表・非推奨一覧・横断比較
    prompts/{claude,agy}/         # 計26種のシチュエーション別プロンプト定義（即実行版＋ビルダー）
    registry.ts                   # 単一レジストリ（SSOT）＆出典収集API
  renderers/                      # Strategy パターン出力レンダラー（10種）
  evaluators/                     # プラットフォーム別ルールベース品質評価エンジン
  stores/                         # 完全ステートレス Pinia ストア（workspaceStore, builderStore）
  styles/                         # デザイントークン（tokens.css, reset.css, components.css）
  components/                     # layout / common / builder 共通コンポーネント
  views/                          # Landing / Playbook / Cheatsheet / Catalog / Builder / Compare / NotFound
  router/index.ts                 # 動的ルート＋動的SEO/OGPメタ更新＋旧URL互換リダイレクト
```
