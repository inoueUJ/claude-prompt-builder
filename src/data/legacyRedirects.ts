/**
 * 旧14ルート（Claude専用XMLビルダー時代）から新ビルダーへの互換リダイレクト定義。
 * 既存ブックマーク・共有リンクが404にならないよう安全に遷移させます。
 */
export const LEGACY_ROUTE_REDIRECTS: Array<{ from: string; to: string }> = [
  { from: '/business', to: '/claude/prompts/prd-business-draft' },
  { from: '/writing', to: '/claude/prompts/prd-business-draft' },
  { from: '/tech', to: '/claude/prompts/claude-code-verified-build' },
  { from: '/education', to: '/claude/prompts/long-context-research' },
  { from: '/creative', to: '/claude/prompts/spec-interview' },
  { from: '/decision', to: '/claude/prompts/design-doc-adversarial-review' },
  { from: '/code-review', to: '/claude/prompts/code-adversarial-review' },
  { from: '/system-design', to: '/claude/prompts/design-doc-adversarial-review' },
  { from: '/learning', to: '/claude/prompts/long-context-research' },
  { from: '/dev-process', to: '/claude/prompts/claude-md-setup' },
  { from: '/troubleshooting', to: '/claude/prompts/tdd-bug-fix' },
  { from: '/ux-optimization', to: '/claude/prompts/claude-code-verified-build' },
  { from: '/ai-prompt', to: '/claude/prompts/system-prompt-design' },
  { from: '/tool-development', to: '/claude/prompts/claude-code-verified-build' },
  { from: '/about-this-app', to: '/compare' },
]
