import React from 'react';

export interface SelectedMapRoom {
  id: string;
  label: string;
  floor: number;
  svgX: number;
  svgY: number;
}

interface CampusFloorBlueprintProps {
  floor: number;
  isMini?: boolean;
  selectedRoomId?: string | null;
  onSelectRoom?: (room: SelectedMapRoom) => void;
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
export const CampusFloorBlueprint: React.FC<CampusFloorBlueprintProps> = ({
  floor,
  selectedRoomId,
  onSelectRoom
}) => {
  const handleRoomClick = (
    e: React.MouseEvent,
    id: string,
    label: string,
    svgX: number,
    svgY: number
  ) => {
    if (!onSelectRoom) return;
    e.stopPropagation();
    onSelectRoom({ id, label, floor, svgX, svgY });
  };

  const getStroke = (id: string, defaultStroke: string) =>
    selectedRoomId === id ? '#0EA5E9' : defaultStroke;

  const getStrokeWidth = (id: string, defaultWidth = 2) =>
    selectedRoomId === id ? 3.5 : defaultWidth;

  return (
    <g>
      {/* ==================== 1F LAYOUT ==================== */}
      {floor === 1 && (
        <g>
          <rect x="155" y="158" width="710" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="155" y="128" width="24" height="185" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="303" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="728" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym2', '第2体育館 (1F)', 96, 141)}>
            <rect x="38" y="88" width="117" height="106" fill="#FFFFFF" stroke={getStroke('1f-gym2', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym2')} />
            <text x="96" y="145" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-budo', '格技場 (1F)', 96, 250)}>
            <rect x="38" y="218" width="117" height="64" fill="#FFFFFF" stroke={getStroke('1f-budo', '#1E293B')} strokeWidth={getStrokeWidth('1f-budo')} />
            <text x="96" y="255" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">格技場</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym1', '第1体育館 (1F)', 109, 416)}>
            <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke={getStroke('1f-gym1', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym1')} />
            <text x="115" y="420" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pe', '体育職員室 (1F)', 262, 123)}>
            <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke={getStroke('1f-pe', '#1E293B')} strokeWidth={getStrokeWidth('1f-pe')} />
            <text x="262" y="127" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo', '書道教室 (1F)', 367, 123)}>
            <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke={getStroke('1f-shodo', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo')} />
            <text x="367" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-hall', '1F ホール', 530, 130)}>
            <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke={getStroke('1f-hall', '#D97706')} strokeWidth={getStrokeWidth('1f-hall')} />
            <text x="530" y="132" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei', '工芸教室 (1F)', 695, 123)}>
            <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke={getStroke('1f-kogei', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei')} />
            <text x="695" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art', '美術教室 (1F)', 812, 123)}>
            <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke={getStroke('1f-art', '#1E293B')} strokeWidth={getStrokeWidth('1f-art')} />
            <text x="812" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-club', 'ボイラー・クラブ室 (1F)', 265, 365)}>
            <rect x="228" y="215" width="75" height="315" fill="#FFFFFF" stroke={getStroke('1f-club', '#1E293B')} strokeWidth={getStrokeWidth('1f-club')} />
            <text x="265" y="365" fill="#0F172A" fontSize="10" fontWeight="700" textAnchor="middle">ボイラー・クラブ室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib', '図書室 (1F)', 375, 372)}>
            <rect x="335" y="235" width="80" height="275" fill="#EFF6FF" stroke={getStroke('1f-lib', '#2563EB')} strokeWidth={getStrokeWidth('1f-lib')} />
            <text x="375" y="375" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-dome', 'ドーム下 (1F)', 530, 395)}>
            <ellipse cx="530" cy="395" rx="82" ry="112" fill="#ECFDF5" stroke={getStroke('1f-dome', '#059669')} strokeWidth={getStrokeWidth('1f-dome')} />
            <text x="530" y="395" fill="#065F46" fontSize="13" fontWeight="900" textAnchor="middle">ドーム下</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-office', '校長室・事務室 (1F)', 686, 372)}>
            <rect x="645" y="235" width="83" height="275" fill="#FFFFFF" stroke={getStroke('1f-office', '#1E293B')} strokeWidth={getStrokeWidth('1f-office')} />
            <text x="686" y="375" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">校長室・事務室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-nurse', '保健室・会議室D (1F)', 802, 310)}>
            <rect x="760" y="215" width="85" height="315" fill="#FFFFFF" stroke={getStroke('1f-nurse', '#1E293B')} strokeWidth={getStrokeWidth('1f-nurse')} />
            <text x="802" y="310" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">保健室・会議室D</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-cafeteria', '食堂 (1F)', 725, 565)}>
            <circle cx="725" cy="565" r="42" fill="#FFFBEB" stroke={getStroke('1f-cafeteria', '#D97706')} strokeWidth={getStrokeWidth('1f-cafeteria')} />
            <text x="725" y="570" fill="#92400E" fontSize="11" fontWeight="900" textAnchor="middle">食堂</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-archive', '資料展示室 (1F)', 892, 577)}>
            <rect x="835" y="545" width="115" height="65" fill="#FFFFFF" stroke={getStroke('1f-archive', '#1E293B')} strokeWidth={getStrokeWidth('1f-archive')} />
            <text x="892" y="582" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">資料展示室</text>
          </g>
        </g>
      )}

      {/* ==================== 2F LAYOUT ==================== */}
      {floor === 2 && (
        <g>
          <rect x="200" y="158" width="640" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="305" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="703" y="158" width="32" height="342" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-council', '生徒会・放送 (2F)', 252, 123)}>
            <rect x="200" y="88" width="105" height="70" fill="#FFFFFF" stroke={getStroke('2f-council', '#1E293B')} strokeWidth={getStrokeWidth('2f-council')} />
            <text x="252" y="127" fill="#0F172A" fontSize="10" fontWeight="900" textAnchor="middle">生徒会・放送</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-saho', '作法室 (2F)', 367, 123)}>
            <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke={getStroke('2f-saho', '#1E293B')} strokeWidth={getStrokeWidth('2f-saho')} />
            <text x="367" y="127" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">作法室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-hall', '2F ホール', 520, 130)}>
            <path d="M 430 158 A 90 66 0 0 1 610 158 Z" fill="#FFFBEB" stroke={getStroke('2f-hall', '#D97706')} strokeWidth={getStrokeWidth('2f-hall')} />
            <text x="520" y="132" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-meeting', '会議室A・B・C (2F)', 672, 123)}>
            <rect x="610" y="88" width="125" height="70" fill="#FFFFFF" stroke={getStroke('2f-meeting', '#1E293B')} strokeWidth={getStrokeWidth('2f-meeting')} />
            <text x="672" y="127" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">会議室A・B・C</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-study', '学習室 (2F)', 787, 123)}>
            <rect x="735" y="88" width="105" height="70" fill="#FFFFFF" stroke={getStroke('2f-study', '#1E293B')} strokeWidth={getStrokeWidth('2f-study')} />
            <text x="787" y="127" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">学習室</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-chembio', '化学・生物 (2F)', 262, 340)}>
            <rect x="220" y="218" width="85" height="265" fill="#EFF6FF" stroke={getStroke('2f-chembio', '#2563EB')} strokeWidth={getStrokeWidth('2f-chembio')} />
            <text x="262" y="340" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">化学・生物</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-physgeo', '物理・地学 (2F)', 378, 340)}>
            <rect x="337" y="235" width="82" height="240" fill="#EFF6FF" stroke={getStroke('2f-physgeo', '#2563EB')} strokeWidth={getStrokeWidth('2f-physgeo')} />
            <text x="378" y="340" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">物理・地学</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-scilec', '理科講義室 (2F)', 520, 345)}>
            <ellipse cx="520" cy="345" rx="76" ry="48" fill="#F0FDF4" stroke={getStroke('2f-scilec', '#16A34A')} strokeWidth={getStrokeWidth('2f-scilec')} />
            <text x="520" y="350" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">理科講義室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-eng', '英語教室 (2F)', 520, 445)}>
            <ellipse cx="520" cy="445" rx="76" ry="44" fill="#F0FDF4" stroke={getStroke('2f-eng', '#16A34A')} strokeWidth={getStrokeWidth('2f-eng')} />
            <text x="520" y="450" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">英語教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-info', '情報教室 (2F)', 662, 340)}>
            <rect x="621" y="235" width="82" height="240" fill="#FFFFFF" stroke={getStroke('2f-info', '#1E293B')} strokeWidth={getStrokeWidth('2f-info')} />
            <text x="662" y="340" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">情報教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-staff', '職員室・進路室 (2F)', 777, 340)}>
            <rect x="735" y="218" width="85" height="265" fill="#FFFFFF" stroke={getStroke('2f-staff', '#1E293B')} strokeWidth={getStrokeWidth('2f-staff')} />
            <text x="777" y="340" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">職員室・進路室</text>
          </g>
        </g>
      )}

      {/* ==================== 3F LAYOUT ==================== */}
      {floor === 3 && (
        <g>
          <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="295" y="158" width="32" height="302" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="713" y="158" width="32" height="302" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="295" y="426" width="450" height="34" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-8', '3F8', 190, 119)}>
            <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke={getStroke('3f-8', '#1E293B')} strokeWidth={getStrokeWidth('3f-8')} />
            <text x="190" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F8</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-multiB', '多目的3B', 190, 197)}>
            <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke={getStroke('3f-multiB', '#1E293B')} strokeWidth={getStrokeWidth('3f-multiB')} />
            <text x="190" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">多目的3B</text>
          </g>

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
            const roomId = `3f-top-${idx}`;
            return (
              <g
                key={item.label}
                className="cursor-pointer"
                onClick={(e) => handleRoomClick(e, roomId, item.label, x + 39.7, 123)}
              >
                <rect
                  x={x}
                  y="88"
                  width="79.4"
                  height="70"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={getStroke(roomId, item.isHall ? '#D97706' : '#1E293B')}
                  strokeWidth={getStrokeWidth(roomId)}
                />
                <text x={x + 39.7} y="128" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-1', '3F1', 850, 119)}>
            <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke={getStroke('3f-1', '#1E293B')} strokeWidth={getStrokeWidth('3f-1')} />
            <text x="850" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F1</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-multiA', '多目的3A', 850, 197)}>
            <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke={getStroke('3f-multiA', '#1E293B')} strokeWidth={getStrokeWidth('3f-multiA')} />
            <text x="850" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">多目的3A</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-cook', '調理室 (3F)', 250, 312)}>
            <rect x="205" y="255" width="90" height="115" fill="#FFFFFF" stroke={getStroke('3f-cook', '#1E293B')} strokeWidth={getStrokeWidth('3f-cook')} />
            <text x="250" y="317" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">調理室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-sewing', '被服室 (3F)', 250, 427)}>
            <rect x="205" y="370" width="90" height="115" fill="#FFFFFF" stroke={getStroke('3f-sewing', '#1E293B')} strokeWidth={getStrokeWidth('3f-sewing')} />
            <text x="250" y="432" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">被服室</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-av1', '第1視聴覚室 (3F)', 520, 364)}>
            <ellipse cx="520" cy="364" rx="76" ry="44" fill="#EFF6FF" stroke={getStroke('3f-av1', '#2563EB')} strokeWidth={getStrokeWidth('3f-av1')} />
            <text x="520" y="369" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-music', '音楽教室 (3F)', 520, 512)}>
            <ellipse cx="520" cy="512" rx="76" ry="44" fill="#FDF2F8" stroke={getStroke('3f-music', '#DB2777')} strokeWidth={getStrokeWidth('3f-music')} />
            <text x="520" y="517" fill="#831843" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>
          </g>

          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-av2', '第2視聴覚室 (3F)', 790, 312)}>
            <rect x="745" y="255" width="90" height="115" fill="#FFFFFF" stroke={getStroke('3f-av2', '#1E293B')} strokeWidth={getStrokeWidth('3f-av2')} />
            <text x="790" y="317" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">第2視聴覚室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-social', '社会科・職員室 (3F)', 790, 427)}>
            <rect x="745" y="370" width="90" height="115" fill="#FFFFFF" stroke={getStroke('3f-social', '#1E293B')} strokeWidth={getStrokeWidth('3f-social')} />
            <text x="790" y="432" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">社会科・職員室</text>
          </g>
        </g>
      )}

      {/* ==================== 4F & 5F LAYOUT ==================== */}
      {(floor === 4 || floor === 5) && (
        <g>
          <rect x="235" y="158" width="570" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-8`, floor === 4 ? '4F8' : '5F8', 190, 119)}
          >
            <rect x="145" y="80" width="90" height="78" fill="#FFFFFF" stroke={getStroke(`${floor}f-8`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-8`)} />
            <text x="190" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '4F8' : '5F8'}
            </text>
          </g>
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-multiB`, floor === 4 ? '多目的4B' : '多目的5B', 190, 197)}
          >
            <rect x="145" y="158" width="90" height="78" fill="#F8FAFC" stroke={getStroke(`${floor}f-multiB`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-multiB`)} />
            <text x="190" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '多目的4B' : '多目的5B'}
            </text>
          </g>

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
            const roomId = `${floor}f-top-${idx}`;
            return (
              <g
                key={idx}
                className="cursor-pointer"
                onClick={(e) => handleRoomClick(e, roomId, `${item.label} (${floor}F)`, x + 39.7, 123)}
              >
                <rect
                  x={x}
                  y="88"
                  width="79.4"
                  height="70"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={getStroke(roomId, item.isHall ? '#D97706' : '#1E293B')}
                  strokeWidth={getStrokeWidth(roomId)}
                />
                <text x={x + 39.7} y="128" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-1`, floor === 4 ? '4F1' : '5F1', 850, 119)}
          >
            <rect x="805" y="80" width="90" height="78" fill="#FFFFFF" stroke={getStroke(`${floor}f-1`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-1`)} />
            <text x="850" y="124" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '4F1' : '5F1'}
            </text>
          </g>
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-multiA`, floor === 4 ? '多目的4A' : '多目的5A', 850, 197)}
          >
            <rect x="805" y="158" width="90" height="78" fill="#F8FAFC" stroke={getStroke(`${floor}f-multiA`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-multiA`)} />
            <text x="850" y="202" fill="#334155" fontSize="11.5" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '多目的4A' : '多目的5A'}
            </text>
          </g>
        </g>
      )}
    </g>
  );
};
