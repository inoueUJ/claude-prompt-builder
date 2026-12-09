export interface OfficialCitation {
  /** 公式ドキュメントのページタイトル */
  title: string
  /** 一次情報となる公式URL */
  url: string
  /** 該当セクション見出し（ユーザーへの根拠明示＆将来の監視用） */
  section: string
  /** この出典が担保している具体的内容（1行要約） */
  claim: string
  /** 最終確認日（YYYY-MM-DD） */
  verifiedAt: string
}

export type ProvenanceKind = 'official' | 'popular-with-official-principles'
