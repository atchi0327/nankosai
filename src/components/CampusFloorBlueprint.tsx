import React from 'react';

interface CampusFloorBlueprintProps {
floor: number;
isMini?: boolean;
}

// 場所名（locationName）から階数と校内マップ上の正確な中心座標（0〜100%）を自動判定
export const resolveAutoPinFromLocation = (
locationText: string
): { floor: number; coords: { x: number; y: number } } | null => {
const text = locationText.replace(/\s+/g, '');
if (!text) return null;

const toNorm = (svgX: number, svgY: number) => ({
x: Math.round(((svgX - 70) / 900) * 1000) / 10,
y: Math.round(((svgY - 50) / 560) * 1000) / 10
});

// --- 5F ---
if (text.includes('5F8') || text.includes('5-8')) return { floor: 5, coords: toNorm(190, 119) };
if (text.includes('多目的5B')) return { floor: 5, coords: toNorm(190, 197) };
if (text.includes('5F7') || text.includes('5-7')) return { floor: 5, coords: toNorm(275, 123) };
if (text.includes('5F6') || text.includes('5-6')) return { floor: 5, coords: toNorm(357, 123) };
if (text.includes('5Fホール') || text.includes('5階ホール')) return { floor: 5, coords: toNorm(520, 123) };
if (text.includes('5F3') || text.includes('5-3')) return { floor: 5, coords: toNorm(683, 123) };
if (text.includes('5F2') || text.includes('5-2')) return { floor: 5, coords: toNorm(764, 123) };
if (text.includes('5F1') || text.includes('5-1')) return { floor: 5, coords: toNorm(850, 119) };
if (text.includes('多目的5A')) return { floor: 5, coords: toNorm(850, 197) };

// --- 4F ---
if (text.includes('4F8') || text.includes('4-8')) return { floor: 4, coords: toNorm(190, 119) };
if (text.includes('多目的4B')) return { floor: 4, coords: toNorm(190, 197) };
if (text.includes('4F7') || text.includes('4-7')) return { floor: 4, coords: toNorm(275, 123) };
if (text.includes('4F6') || text.includes('4-6')) return { floor: 4, coords: toNorm(357, 123) };
if (text.includes('4F5') || text.includes('4-5')) return { floor: 4, coords: toNorm(438, 123) };
if (text.includes('4Fホール') || text.includes('4階ホール')) return { floor: 4, coords: toNorm(520, 123) };
if (text.includes('4F4') || text.includes('4-4')) return { floor: 4, coords: toNorm(601, 123) };
if (text.includes('4F3') || text.includes('4-3')) return { floor: 4, coords: toNorm(683, 123) };
if (text.includes('4F2') || text.includes('4-2')) return { floor: 4, coords: toNorm(764, 123) };
if (text.includes('4F1') || text.includes('4-1')) return { floor: 4, coords: toNorm(850, 119) };
if (text.includes('多目的4A')) return { floor: 4, coords: toNorm(850, 197) };

// --- 3F ---
if (text.includes('3F8') || text.includes('3-8')) return { floor: 3, coords: toNorm(190, 119) };
if (text.includes('多目的3B')) return { floor: 3, coords: toNorm(190, 197) };
if (text.includes('3F7') || text.includes('3-7')) return { floor: 3, coords: toNorm(275, 123) };
if (text.includes('3F6') || text.includes('3-6')) return { floor: 3, coords: toNorm(357, 123) };
if (text.includes('3F5') || text.includes('3-5')) return { floor: 3, coords: toNorm(438, 123) };
if (text.includes('3Fホール') || text.includes('3階ホール')) return { floor: 3, coords: toNorm(520, 123) };
if (text.includes('3F4') || text.includes('3-4')) return { floor: 3, coords: toNorm(601, 123) };
if (text.includes('3F3') || text.includes('3-3')) return { floor: 3, coords: toNorm(683, 123) };
if (text.includes('3F2') || text.includes('3-2')) return { floor: 3, coords: toNorm(764, 123) };
if (text.includes('3F1') || text.includes('3-1')) return { floor: 3, coords: toNorm(850, 119) };
if (text.includes('多目的3A')) return { floor: 3, coords: toNorm(850, 197) };
if (text.includes('調理')) return { floor: 3, coords: toNorm(250, 312) };
if (text.includes('被服')) return { floor: 3, coords: toNorm(250, 427) };
if (text.includes('第1視聴覚') || text.includes('第一視聴覚') || text.includes('視聴覚')) {
return { floor: 3, coords: toNorm(520, 348) };
}
if (text.includes('音楽')) return { floor: 3, coords: toNorm(520, 445) };
if (text.includes('第2視聴覚') || text.includes('第二視聴覚')) return { floor: 3, coords: toNorm(790, 312) };
if (text.includes('社会')) return { floor: 3, coords: toNorm(790, 427) };

// --- 2F ---
if (text.includes('生徒会') || text.includes('放送')) return { floor: 2, coords: toNorm(252, 123) };
if (text.includes('作法')) return { floor: 2, coords: toNorm(367, 123) };
if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: toNorm(520, 132) };
if (text.includes('会議室A') || text.includes('会議室B') || text.includes('会議室C')) {
return { floor: 2, coords: toNorm(672, 123) };
}
if (text.includes('学習室')) return { floor: 2, coords: toNorm(787, 123) };
if (text.includes('化学')) return { floor: 2, coords: toNorm(262, 280) };
if (text.includes('生物')) return { floor: 2, coords: toNorm(262, 415) };
if (text.includes('物理')) return { floor: 2, coords: toNorm(378, 290) };
if (text.includes('地学')) return { floor: 2, coords: toNorm(378, 415) };
if (text.includes('理科講義')) return { floor: 2, coords: toNorm(520, 345) };
if (text.includes('英語')) return { floor: 2, coords: toNorm(520, 445) };
if (text.includes('情報')) return { floor: 2, coords: toNorm(662, 345) };
if (text.includes('職員室') || text.includes('進路')) return { floor: 2, coords: toNorm(777, 345) };
if (text.includes('記念館')) return { floor: 2, coords: toNorm(862, 570) };

// --- 1F ---
if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: toNorm(96, 140) };
if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: toNorm(96, 250) };
if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
return { floor: 1, coords: toNorm(115, 415) };
}
if (text.includes('体育職員')) return { floor: 1, coords: toNorm(262, 123) };
if (text.includes('書道')) return { floor: 1, coords: toNorm(367, 123) };
if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: toNorm(530, 130) };
if (text.includes('工芸')) return { floor: 1, coords: toNorm(695, 123) };
if (text.includes('美術')) return { floor: 1, coords: toNorm(812, 123) };
if (text.includes('図書')) return { floor: 1, coords: toNorm(375, 370) };
if (
text.includes('ドーム') ||
text.includes('ロータリー') ||
text.includes('屋台') ||
text.includes('前庭') ||
text.includes('屋外') ||
text.includes('正面')
) {
return { floor: 1, coords: toNorm(530, 395) };
}
if (text.includes('校長') || text.includes('事務')) return { floor: 1, coords: toNorm(686, 370) };
if (text.includes('保健') || text.includes('会議室D')) return { floor: 1, coords: toNorm(802, 310) };
if (text.includes('食堂')) return { floor: 1, coords: toNorm(725, 565) };
if (text.includes('資料展示')) return { floor: 1, coords: toNorm(892, 575) };

return null;
};

// 公開マップ・管理コンソール共通の校内フロア図面SVG
export const CampusFloorBlueprint: React.FC = ({ floor }) => {
return (

  {/* ==================== 1F LAYOUT ==================== */}
  {floor === 1 && (
    
      {/* 廊下 */}
      
      
      
      
      

      {/* 体育館・格技場 */}
      
      第2体育館
      
      格技場
      
      第1体育館

      {/* 北側教室 */}
      
      体育職員室
      
      書道教室
      
      1F ホール
      
      工芸教室
      
      美術教室

      {/* 南側棟・ドーム下 */}
      
      ボイラー・電気・水槽
      
      図書室
      
      ドーム下
      
      校長室・事務室
      
      保健室・会議室D
      
      食堂
      
      資料展示室
    
  )}

  {/* ==================== 2F LAYOUT ==================== */}
  {floor === 2 && (
    
      
      
      
      
      生徒会・放送
      
      作法室
      
      2F ホール
      
      会議室A・B・C
      
      学習室

      
      化学・生物
      
      物理・地学
      
      理科講義室
      
      英語教室
      
      情報教室
      
      職員室・進路室
      
      記念館
    
  )}

  {/* ==================== 3F LAYOUT ==================== */}
  {floor === 3 && (
    
      
      
      

      
      3F8
      
      多目的3B

      {[
        { label: '3F7', isHall: false },
        { label: '3F6', isHall: false },
        { label: '3F5', isHall: false },
        { label: '3Fホール', isHall: true },
        { label: '3F4', isHall: false },
        { label: '3F3', isHall: false },
        { label: '3F2', isHall: false }
      ].map((item, idx) => {
        const x = 235 + idx * 81.4;
        return (
          
            
            
              {item.label}
            
          
        );
      })}

      
      3F1
      
      多目的3A

      
      調理室
      
      被服室

      
      第1視聴覚室
      
      音楽教室

      
      第2視聴覚室
      
      社会科・職員室
    
  )}

  {/* ==================== 4F & 5F LAYOUT ==================== */}
  {(floor === 4 || floor === 5) && (
    
      

      
      
        {floor === 4 ? '4F8' : '5F8'}
      
      
      
        {floor === 4 ? '多目的4B' : '多目的5B'}
      

      {(floor === 4
        ? [
            { label: '4F7', isHall: false },
            { label: '4F6', isHall: false },
            { label: '4F5', isHall: false },
            { label: '4Fホール', isHall: true },
            { label: '4F4', isHall: false },
            { label: '4F3', isHall: false },
            { label: '4F2', isHall: false }
          ]
        : [
            { label: '5F7', isHall: false },
            { label: '5F6', isHall: false },
            { label: '飲食会場', isHall: false },
            { label: '5Fホール', isHall: true },
            { label: '飲食会場', isHall: false },
            { label: '5F3', isHall: false },
            { label: '5F2', isHall: false }
          ]
      ).map((item, idx) => {
        const x = 235 + idx * 81.4;
        return (
          
            
            
              {item.label}
            
          
        );
      })}

      
      
        {floor === 4 ? '4F1' : '5F1'}
      
      
      
        {floor === 4 ? '多目的4A' : '多目的5A'}
      
    
  )}


);
};
