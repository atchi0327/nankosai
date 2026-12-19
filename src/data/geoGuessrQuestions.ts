import { GeoGuessrQuestion } from '../types';

export const GEO_GUESSR_QUESTIONS: GeoGuessrQuestion[] = [
  {
    id: 'q01',
    imageUrl: '/geoguessr/q01.webp',
    answerFloor: 5,
    answerCoords: { x: 27.3, y: 23.1 },
    answerLabel: '5F7前の廊下の窓',
    hint: '窓の外にドーム周辺の通路がある',
    difficulty: 'normal'
  },
  {
    id: 'q02',
    imageUrl: '/geoguessr/q02.webp',
    answerFloor: 3,
    answerCoords: { x: 28.2, y: 43.2 },
    answerLabel: '3F調理教室前廊下の窓',
    hint: '窓の外にテラス',
    difficulty: 'normal'
  },
];
