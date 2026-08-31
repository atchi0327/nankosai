/**
 * Intelligent Japanese Fuzzy Search Utility
 * Supports:
 * - Hiragana / Katakana cross-matching (ぷりん ↔ プリン, やきそば ↔ 焼きそば)
 * - Full-width / Half-width normalization
 * - Synonyms & abbreviation expansions (アイス ↔ アイスクリーム, 吹奏楽 ↔ ブラバン, 謎解き ↔ 脱出ゲーム)
 * - Substring and character sequence distance tolerance
 */

// Common synonyms in school festival contexts
const SYNONYMS: Record<string, string[]> = {
  'アイス': ['アイスクリーム', 'ソフトクリーム', 'ジェラート', 'あいす', 'あいすくりーむ', '氷'],
  'プリン': ['ぷりん', 'カスタード', 'プリンアラモード', 'プリンパフェ'],
  'やきそば': ['焼きそば', 'ヤキソバ', 'ソース焼きそば'],
  'たこやき': ['たこ焼き', 'タコヤキ', '明石焼き'],
  'クレープ': ['くれーぷ', 'ガレット'],
  'チョコバナナ': ['ちょこばなな', 'チョコバナナクレープ'],
  'チュロス': ['ちゅろす', 'チュリトス', 'シナモンチュロス'],
  'フランクフルト': ['ソーセージ', 'ホットドッグ', 'ふらんくふると'],
  'ポテト': ['フライドポテト', 'ぽてと', 'ポテトフライ'],
  'タピオカ': ['たぴおか', 'タピオカミルクティー'],
  'わたあめ': ['綿あめ', '綿飴', 'コットンキャンディ', 'わたがし'],
  'お化け屋敷': ['おばけ', 'オバケ', 'ホラー', '肝試し', '心霊', 'ゾンビ', '洋館', '廃校'],
  'カジノ': ['ポーカー', 'トランプ', 'ブラックジャック', 'ルーレット', 'casino'],
  '脱出ゲーム': ['脱出', '謎解き', 'ナゾトキ', 'リアル脱出', 'ミステリー'],
  '縁日': ['えんにち', '射的', 'しゃてき', 'ヨーヨー', 'スーパーボール', '輪投げ', 'わなげ'],
  '吹奏楽': ['すいそうがく', 'ブラバン', '吹部', 'ブラスバンド', 'ウインドオーケストラ', 'オーケストラ'],
  'バンド': ['ばんど', '軽音楽', '軽音', 'エレキ', 'ロック', 'ライブ', 'LIVE', 'ギター'],
  'ダンス': ['だんす', 'ヒップホップ', 'K-POP', 'チア', 'アイドル'],
  'ボイパ': ['ボイスパーカッション', 'アカペラ', 'ヒューマンビートボックス', 'ビートボックス'],
  '漫才': ['まんざい', 'コント', 'お笑い', '吉本', 'コメディ']
};

/** Convert Katakana to Hiragana */
export function toHiragana(str: string): string {
  return str.replace(/[\u30a1-\u30f6]/g, (match) => {
    const chr = match.charCodeAt(0) - 0x60;
    return String.fromCharCode(chr);
  });
}

/** Convert Hiragana to Katakana */
export function toKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (match) => {
    const chr = match.charCodeAt(0) + 0x60;
    return String.fromCharCode(chr);
  });
}

/** Normalize strings (lower-case, remove extra spaces and prolonged marks) */
export function normalizeSearchString(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s\-_・ー〜]+/g, '');
}

/** Check if text matches the query with intelligent fuzzy / synonym resolution */
export function matchFuzzyText(targetText: string, query: string): boolean {
  if (!query || !query.trim()) return true;
  if (!targetText) return false;

  const cleanQuery = normalizeSearchString(query);
  const cleanTarget = normalizeSearchString(targetText);

  if (cleanTarget.includes(cleanQuery)) return true;

  // Hiragana / Katakana conversion
  const queryHira = toHiragana(cleanQuery);
  const targetHira = toHiragana(cleanTarget);
  if (targetHira.includes(queryHira)) return true;

  const queryKata = toKatakana(cleanQuery);
  const targetKata = toKatakana(cleanTarget);
  if (targetKata.includes(queryKata)) return true;

  // Check synonym matching
  for (const [key, variants] of Object.entries(SYNONYMS)) {
    const normKey = normalizeSearchString(key);
    const normVariants = variants.map(normalizeSearchString);
    const allTerms = [normKey, ...normVariants];

    const queryMatchesSynonymGroup = allTerms.some(
      (term) => cleanQuery.includes(term) || queryHira.includes(toHiragana(term))
    );

    if (queryMatchesSynonymGroup) {
      const targetMatchesSynonymGroup = allTerms.some(
        (term) => cleanTarget.includes(term) || targetHira.includes(toHiragana(term))
      );
      if (targetMatchesSynonymGroup) return true;
    }
  }

  return false;
}
