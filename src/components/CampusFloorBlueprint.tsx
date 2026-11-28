import React from 'react';

interface CampusFloorBlueprintProps {
floor: number;
isMini?: boolean;
}

// 場所名（locationName）から階数と校内マップ上の座標（0〜100%）を自動判定
// ※図面の教室名テキストに一切被らないよう、教室枠の上半分へオフセット配置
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
  if (text.includes('5F8') || text.includes('5-8')) return { floor: 5, coords: toNorm(190, 90) };
  if (text.includes('多目的5B')) return { floor: 5, coords: toNorm(190, 168) };
  if (text.includes('5F7') || text.includes('5-7')) return { floor: 5, coords: toNorm(275, 95) };
  if (text.includes('5F6') || text.includes('5-6')) return { floor: 5, coords: toNorm(357, 95) };
  if (text.includes('5Fホール') || text.includes('5階ホール')) return { floor: 5, coords: toNorm(520, 95) };
  if (text.includes('5F3') || text.includes('5-3')) return { floor: 5, coords: toNorm(683, 95) };
  if (text.includes('5F2') || text.includes('5-2')) return { floor: 5, coords: toNorm(764, 95) };
  if (text.includes('5F1') || text.includes('5-1')) return { floor: 5, coords: toNorm(850, 90) };
  if (text.includes('多目的5A')) return { floor: 5, coords: toNorm(850, 168) };

  // --- 4F ---
  if (text.includes('4F8') || text.includes('4-8')) return { floor: 4, coords: toNorm(190, 90) };
  if (text.includes('多目的4B')) return { floor: 4, coords: toNorm(190, 168) };
  if (text.includes('4F7') || text.includes('4-7')) return { floor: 4, coords: toNorm(275, 95) };
  if (text.includes('4F6') || text.includes('4-6')) return { floor: 4, coords: toNorm(357, 95) };
  if (text.includes('4F5') || text.includes('4-5')) return { floor: 4, coords: toNorm(438, 95) };
  if (text.includes('4Fホール') || text.includes('4階ホール')) return { floor: 4, coords: toNorm(520, 95) };
  if (text.includes('4F4') || text.includes('4-4')) return { floor: 4, coords: toNorm(601, 95) };
  if (text.includes('4F3') || text.includes('4-3')) return { floor: 4, coords: toNorm(683, 95) };
  if (text.includes('4F2') || text.includes('4-2')) return { floor: 4, coords: toNorm(764, 95) };
  if (text.includes('4F1') || text.includes('4-1')) return { floor: 4, coords: toNorm(850, 90) };
  if (text.includes('多目的4A')) return { floor: 4, coords: toNorm(850, 168) };

  // --- 3F ---
  if (text.includes('3F8') || text.includes('3-8')) return { floor: 3, coords: toNorm(190, 90) };
  if (text.includes('多目的3B')) return { floor: 3, coords: toNorm(190, 168) };
  if (text.includes('3F7') || text.includes('3-7')) return { floor: 3, coords: toNorm(275, 95) };
  if (text.includes('3F6') || text.includes('3-6')) return { floor: 3, coords: toNorm(357, 95) };
  if (text.includes('3F5') || text.includes('3-5')) return { floor: 3, coords: toNorm(438, 95) };
  if (text.includes('3Fホール') || text.includes('3階ホール')) return { floor: 3, coords: toNorm(520, 95) };
  if (text.includes('3F4') || text.includes('3-4')) return { floor: 3, coords: toNorm(601, 95) };
  if (text.includes('3F3') || text.includes('3-3')) return { floor: 3, coords: toNorm(683, 95) };
  if (text.includes('3F2') || text.includes('3-2')) return { floor: 3, coords: toNorm(764, 95) };
  if (text.includes('3F1') || text.includes('3-1')) return { floor: 3, coords: toNorm(850, 90) };
  if (text.includes('多目的3A')) return { floor: 3, coords: toNorm(850, 168) };
  if (text.includes('調理')) return { floor: 3, coords: toNorm(250, 276) };
  if (text.includes('被服')) return { floor: 3, coords: toNorm(250, 390) };
  if (text.includes('第2視聴覚') || text.includes('第二視聴覚')) return { floor: 3, coords: toNorm(790, 276) };
  if (text.includes('視聴覚')) return { floor: 3, coords: toNorm(520, 344) };
  if (text.includes('音楽')) return { floor: 3, coords: toNorm(520, 488) };
  if (text.includes('社会')) return { floor: 3, coords: toNorm(790, 390) };

  // --- 2F ---
  if (text.includes('生徒会') || text.includes('放送')) return { floor: 2, coords: toNorm(252, 95) };
  if (text.includes('作法')) return { floor: 2, coords: toNorm(367, 95) };
  if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: toNorm(520, 102) };
  if (text.includes('会議室A') || text.includes('会議室B') || text.includes('会議室C')) {
    return { floor: 2, coords: toNorm(672, 95) };
  }
  if (text.includes('学習室')) return { floor: 2, coords: toNorm(787, 95) };
  if (text.includes('化学')) return { floor: 2, coords: toNorm(262, 248) };
  if (text.includes('生物')) return { floor: 2, coords: toNorm(262, 378) };
  if (text.includes('物理')) return { floor: 2, coords: toNorm(378, 258) };
  if (text.includes('地学')) return { floor: 2, coords: toNorm(378, 378) };
  if (text.includes('理科講義')) return { floor: 2, coords: toNorm(520, 310) };
  if (text.includes('英語')) return { floor: 2, coords: toNorm(520, 412) };
  if (text.includes('情報')) return { floor: 2, coords: toNorm(662, 304) };
  if (text.includes('記念館')) return { floor: 2, coords: toNorm(862, 535) };

  // --- 1F ---
  if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: toNorm(96, 108) };
  if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: toNorm(96, 224) };
  if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
    return { floor: 1, coords: toNorm(115, 375) };
  }
  if (text.includes('書道')) return { floor: 1, coords: toNorm(367, 95) };
  if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: toNorm(530, 100) };
  if (text.includes('工芸')) return { floor: 1, coords: toNorm(695, 95) };
  if (text.includes('美術')) return { floor: 1, coords: toNorm(812, 95) };
  if (text.includes('図書')) return { floor: 1, coords: toNorm(375, 330) };
  if (
    text.includes('ドーム') ||
    text.includes('ロータリー') ||
    text.includes('屋台') ||
    text.includes('前庭') ||
    text.includes('屋外')
  ) {
    return { floor: 1, coords: toNorm(530, 352) };
  }
  if (text.includes('食堂')) return { floor: 1, coords: toNorm(725, 534) };
  if (text.includes('資料展示')) return { floor: 1, coords: toNorm(892, 545) };

  return null;
};

// 公開マップ・管理コンソール共通の校内フロア図面SVG
export const CampusFloorBlueprint: React.FC<CampusFloorBlueprintProps> = ({ floor }) => {
  return (
    <g>
      {/* ==================== 1F LAYOUT ==================== */}
      {floor === 1 && (
        <g>
          <rect x="155" y="158" width="710" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="155" y="128" width="24" height="185" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="303" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="728" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <rect x="38" y="88" width="117" height="106" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="96" y="145" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
          <rect x="38" y="218" width="117" height="64" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="96" y="255" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">格技場</text>
          <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="115" y="420" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>

          <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="262" y="127" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
          <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="367" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>
          <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <text x="530" y="132" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
          <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="695" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>
          <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="812" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>

          <rect x="228" y="215" width="75" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="265" y="365" fill="#0F172A" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・クラブ室</text>
          <rect x="335" y="235" width="80" height="275" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="375" y="375" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
          <ellipse cx="530" cy="395" rx="82" ry="112" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
          <text x="530" y="395" fill="#065F46" fontSize="13" fontWeight="900" textAnchor="middle">ドーム下</text>
          <rect x="645" y="235" width="83" height="275" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="686" y="375" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">校長室・事務室</text>
          <rect x="760" y="215" width="85" height="315" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="802" y="310" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">保健室・会議室D</text>
          <circle cx="725" cy="565" r="42" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <text x="725" y="570" fill="#92400E" fontSize="11" fontWeight="900" textAnchor="middle">食堂</text>
          <rect x="835" y="545" width="115" height="65" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="892" y="582" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">資料展示室</text>
        </g>
      )}

      {/* ==================== 2F LAYOUT ==================== */}
      {floor === 2 && (
        <g>
          <rect x="200" y="158" width="640" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="305" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="703" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="200" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="252" y="127" fill="#0F172A" fontSize="10" fontWeight="900" textAnchor="middle">生徒会・放送</text>
          <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="367" y="127" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">作法室</text>
          <path d="M 430 158 A 90 66 0 0 1 610 158 Z" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <text x="520" y="132" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>
          <rect x="610" y="88" width="125" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="672" y="127" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">会議室A・B・C</text>
          <rect x="735" y="88" width="105" height="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="787" y="127" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">学習室</text>

          <rect x="220" y="218" width="85" height="265" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="262" y="340" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">化学・生物</text>
          <rect x="337" y="235" width="82" height="240" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="378" y="340" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">物理・地学</text>
          <ellipse cx="520" cy="345" rx="76" ry="48" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
          <text x="520" y="350" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">理科講義室</text>
          <ellipse cx="520" cy="445" rx="76" ry="44" fill="#F0FDF4" stroke="#16A34A" strokeWidth="2" />
          <text x="520" y="450" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">英語教室</text>
          <rect x="621" y="235" width="82" height="240" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="662" y="340" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">情報教室</text>
          <rect x="735" y="218" width="85" height="265" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="777" y="340" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">職員室・進路室</text>
        </g>
      )}

      {/* ==================== 3F LAYOUT ==================== */}
      {floor === 3 && (
        <g>
          {/* 上部横廊下・左右縦廊下 */}
          <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="295" y="158" width="32" height="302" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="713" y="158" width="32" height="302" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* 縦廊下2本の下端から中央へ向かう横廊下（第1視聴覚室と音楽教室の間） */}
          <rect x="295" y="426" width="450" height="34" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="190" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F8</text>
          <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <text x="190" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">多目的3B</text>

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
              <g key={item.label}>
                <rect
                  x={x}
                  y="88"
                  width="79.4"
                  height="70"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={item.isHall ? '#D97706' : '#1E293B'}
                  strokeWidth="2"
                />
                <text x={x + 39.7} y="128" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F1</text>
          <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">多目的3A</text>

          <rect x="205" y="255" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="250" y="317" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">調理室</text>
          <rect x="205" y="370" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="250" y="432" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">被服室</text>

          {/* 中央廊下の上側：第1視聴覚室 */}
          <ellipse cx="520" cy="364" rx="76" ry="44" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="520" y="369" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>

          {/* 中央廊下の下側：音楽教室 */}
          <ellipse cx="520" cy="512" rx="76" ry="44" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
          <text x="520" y="517" fill="#831843" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>

          <rect x="745" y="255" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="790" y="317" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">第2視聴覚室</text>
          <rect x="745" y="370" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="790" y="432" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科・職員室</text>
        </g>
      )}
          })}

          <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F1</text>
          <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">多目的3A</text>

          <rect x="205" y="255" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="250" y="317" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">調理室</text>
          <rect x="205" y="370" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="250" y="432" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">被服室</text>

          <ellipse cx="520" cy="348" rx="76" ry="46" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <text x="520" y="353" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>
          <ellipse cx="520" cy="445" rx="76" ry="44" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
          <text x="520" y="450" fill="#831843" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>

          <rect x="745" y="255" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="790" y="317" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">第2視聴覚室</text>
          <rect x="745" y="370" width="90" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="790" y="432" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科・職員室</text>
        </g>
      )}

      {/* ==================== 4F & 5F LAYOUT ==================== */}
      {(floor === 4 || floor === 5) && (
        <g>
          <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="190" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
            {floor === 4 ? '4F8' : '5F8'}
          </text>
          <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <text x="190" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">
            {floor === 4 ? '多目的4B' : '多目的5B'}
          </text>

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
              <g key={idx}>
                <rect
                  x={x}
                  y="88"
                  width="79.4"
                  height="70"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={item.isHall ? '#D97706' : '#1E293B'}
                  strokeWidth="2"
                />
                <text x={x + 39.7} y="128" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
            {floor === 4 ? '4F1' : '5F1'}
          </text>
          <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <text x="850" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">
            {floor === 4 ? '多目的4A' : '多目的5A'}
          </text>
        </g>
      )}
    </g>
  );
};
