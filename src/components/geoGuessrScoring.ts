export interface GuessResult {
  score: number; // 0〜1000
  distance: number; // 正規化座標上の距離
  sameFloor: boolean;
}

export const calculateGeoGuessrScore = (
  guessFloor: number,
  guessCoords: { x: number; y: number },
  answerFloor: number,
  answerCoords: { x: number; y: number },
  usedHint = false
): GuessResult => {
  const sameFloor = guessFloor === answerFloor;
  const distance = Math.hypot(
    guessCoords.x - answerCoords.x,
    guessCoords.y - answerCoords.y
  );

  // 距離 3.5 以内は満点（図面のデフォルメ・タップ誤差を吸収）
  const effectiveDist = Math.max(0, distance - 3.5);
  let score = Math.round(1000 * Math.exp(-effectiveDist / 22));

  // 階が違う場合は階差に応じて大きく減点
  if (!sameFloor) {
    const floorDiff = Math.abs(guessFloor - answerFloor);
    const floorPenalty = Math.min(0.65, 0.4 + (floorDiff - 1) * 0.1);
    score = Math.round(score * (1 - floorPenalty));
  }

  if (usedHint) {
    score = Math.round(score * 0.85);
  }

  return {
    score: Math.max(0, Math.min(1000, score)),
    distance: Math.round(distance * 10) / 10,
    sameFloor
  };
};

export const getScoreComment = (score: number, sameFloor: boolean): string => {
  if (!sameFloor) {
    if (score >= 450) return '場所は近い！階だけ惜しい！';
    return '階がちがった！正解の場所を見てみよう';
  }
  if (score >= 950) return 'ドンピシャ！完璧！';
  if (score >= 800) return 'かなり近い！';
  if (score >= 550) return 'いい線いってる！';
  if (score >= 300) return '同じ階！もう少し！';
  return 'ここから巻き返そう！';
};

export const getTotalRankLabel = (totalScore: number, maxScore: number): string => {
  if (maxScore <= 0) return '探検中';
  const ratio = totalScore / maxScore;
  if (ratio >= 0.9) return '校舎マスター';
  if (ratio >= 0.75) return '南高ナビゲーター';
  if (ratio >= 0.55) return '校内ウォーカー';
  if (ratio >= 0.35) return '探索ルーキー';
  return 'これから探検！';
};
