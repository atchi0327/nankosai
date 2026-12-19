import { GeoGuessrQuestion } from '../types';

export const GEO_GUESSR_QUESTIONS: GeoGuessrQuestion[] = [
  {
    id: 'q01',
    imageUrl: '/geoguessr/q01.webp',
    answerFloor: 5,
    answerCoords: { x: 44.8, y: 32.3 },
    answerLabel: '5F7前の廊下の窓',
    hint: '窓の外にドーム周辺の通路がある',
    difficulty: 'normal'
  },
  {
    id: 'q02',
    imageUrl: '/geoguessr/q02.webp',
    answerFloor: 2,
    answerCoords: { x: 33.4, y: 39.8 }, // 2F 物理教室付近（例）
    answerLabel: '2F 物理教室付近',
    hint: '理科の特別教室が並ぶエリアです',
    explanation: '2F 西側の廊下に並んでいます。',
    difficulty: 'normal'
  }
];
