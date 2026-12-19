import { GeoGuessrQuestion } from '../types';

export const GEO_GUESSR_QUESTIONS: GeoGuessrQuestion[] = [
  {
    id: 'q01',
    imageUrl: '/geoguessr/q01.webp',
    answerFloor: 1,
    answerCoords: { x: 51.1, y: 59.8 }, // 1F ドーム下付近（例）
    answerLabel: '1F ドーム下（屋外広場）',
    hint: '屋外から見上げた場所です',
    explanation: '屋根の形と光が入る角度が目印です！',
    difficulty: 'easy'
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
