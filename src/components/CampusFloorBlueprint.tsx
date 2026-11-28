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
  if (text.includes('社会')) return { floor: 3, coords: toNorm(790, 376) };

  // --- 2F ---
  if (text.includes('生徒会')) return { floor: 2, coords: toNorm(226, 95) };
  if (text.includes('放送')) return { floor: 2, coords: toNorm(278, 95) };
  if (text.includes('作法')) return { floor: 2, coords: toNorm(367, 95) };
  if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: toNorm(520, 102) };
  if (text.includes('会議室A')) return { floor: 2, coords: toNorm(630, 95) };
  if (text.includes('会議室B')) return { floor: 2, coords: toNorm(672, 95) };
  if (text.includes('会議室C')) return { floor: 2, coords: toNorm(714, 95) };
  if (text.includes('学習室')) return { floor: 2, coords: toNorm(787, 95) };
  if (text.includes('化学')) return { floor: 2, coords: toNorm(262, 236) };
  if (text.includes('生物')) return { floor: 2, coords: toNorm(262, 370) };
  if (text.includes('物理')) return { floor: 2, coords: toNorm(378, 250) };
  if (text.includes('地学')) return { floor: 2, coords: toNorm(378, 370) };
  if (text.includes('理科講義')) return { floor: 2, coords: toNorm(520, 310) };
  if (text.includes('英語')) return { floor: 2, coords: toNorm(520, 412) };
  if (text.includes('情報')) return { floor: 2, coords: toNorm(662, 304) };

  // --- 1F ---
  if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: toNorm(96, 108) };
  if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: toNorm(96, 224) };
  if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
    return { floor: 1, coords: toNorm(115, 375) };
  }
  if (text.includes('書道')) return { floor: 1, coords: toNorm(367, 95) };
  if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: toNorm(530, 100) };
  if (text.includes('生徒玄関') || text.includes('玄関')) return { floor: 1, coords: toNorm(530, 212) };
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
    return { floor: 1, coords: toNorm(530, 385) };
  }
  if (text.includes('食堂')) return { floor: 1, coords: toNorm(725, 534) };
  if (text.includes('資料展示')) return { floor: 1, coords: toNorm(892, 545) };

  return null;
};

// 教室入口マーク（オレンジ色のドア記号）
const DoorMark: React.FC<{ x: number; y: number; orientation?: 'h' | 'v' }> = ({
  x,
  y,
  orientation = 'h'
}) =>
  orientation === 'h' ? (
    <rect x={x - 7} y={y - 3} width="14" height="6" rx="1.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1" />
  ) : (
    <rect x={x - 3} y={y - 7} width="6" height="14" rx="1.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1" />
  );

// 階段＋トイレの共通ブロック
const StairsAndRestroom: React.FC<{ x: number; y: number; label?: string }> = ({ x, y, label = '階段' }) => (
  <g>
    <rect x={x} y={y} width="32" height="30" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
    <line x1={x + 6} y1={y + 8} x2={x + 26} y2={y + 8} stroke="#475569" strokeWidth="1.2" />
    <line x1={x + 6} y1={y + 13} x2={x + 26} y2={y + 13} stroke="#475569" strokeWidth="1.2" />
    <line x1={x + 6} y1={y + 18} x2={x + 26} y2={y + 18} stroke="#475569" strokeWidth="1.2" />
    <text x={x + 16} y={y + 27} fill="#1E293B" fontSize="8.5" fontWeight="900" textAnchor="middle">{label}</text>

    <rect x={x} y={y + 30} width="32" height="24" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
    <text x={x + 16} y={y + 45} fill="#1E40AF" fontSize="9" fontWeight="900" textAnchor="middle">WC</text>
  </g>
);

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
          {/* 屋外エリア背景（ドーム下・体育館側） */}
          <rect x="425" y="265" width="210" height="260" rx="20" fill="#F0FDF4" stroke="#86EFAC" strokeDasharray="6 4" strokeWidth="1.5" />
          <text x="530" y="284" fill="#15803D" fontSize="10" fontWeight="800" textAnchor="middle">屋外エリア</text>

          {/* 校舎内廊下（上部横廊下・左右縦廊下・中央生徒玄関通路） */}
          <rect x="220" y="158" width="645" height="36" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="303" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="728" y="158" width="32" height="382" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* 西・東の階段とトイレ */}
          <StairsAndRestroom x={303} y={194} label="西階段" />
          <StairsAndRestroom x={728} y={194} label="東階段" />

          {/* 1Fホールと階段の下にある「生徒玄関」（ここが唯一の出入口） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-entrance', '生徒玄関 (1F出入口)', 530, 224)}>
            <rect x="445" y="194" width="170" height="58" rx="6" fill="#FFEDD5" stroke={getStroke('1f-entrance', '#EA580C')} strokeWidth={getStrokeWidth('1f-entrance', 2.5)} />
            <text x="530" y="222" fill="#9A3412" fontSize="13" fontWeight="900" textAnchor="middle">生徒玄関</text>
            <text x="530" y="239" fill="#C2410C" fontSize="9.5" fontWeight="800" textAnchor="middle">▲ 校舎出入口（ここからのみ入館可）</text>
            <DoorMark x={530} y={194} orientation="h" />
            <DoorMark x={530} y={252} orientation="h" />
          </g>

          {/* 体育館・格技場（屋外側） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym2', '第2体育館 (屋外移動)', 96, 141)}>
            <rect x="38" y="88" width="117" height="106" fill="#FFFFFF" stroke={getStroke('1f-gym2', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym2')} />
            <text x="96" y="145" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
            <DoorMark x={155} y={145} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-budo', '格技場 (屋外移動)', 96, 250)}>
            <rect x="38" y="218" width="117" height="64" fill="#FFFFFF" stroke={getStroke('1f-budo', '#1E293B')} strokeWidth={getStrokeWidth('1f-budo')} />
            <text x="96" y="255" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">格技場</text>
            <DoorMark x={155} y={250} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym1', '第1体育館 (屋外移動)', 109, 416)}>
            <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke={getStroke('1f-gym1', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym1')} />
            <text x="115" y="420" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>
            <DoorMark x={180} y={360} orientation="v" />
          </g>

          {/* 北側教室群 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pe', '体育職員室 (1F)', 262, 123)}>
            <rect x="220" y="88" width="85" height="70" fill="#FFFFFF" stroke={getStroke('1f-pe', '#1E293B')} strokeWidth={getStrokeWidth('1f-pe')} />
            <text x="262" y="127" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
            <DoorMark x={262} y={158} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo', '書道教室 (1F)', 367, 123)}>
            <rect x="305" y="88" width="125" height="70" fill="#FFFFFF" stroke={getStroke('1f-shodo', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo')} />
            <text x="367" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">書道教室</text>
            <DoorMark x={367} y={158} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-hall', '1F ホール', 530, 130)}>
            <path d="M 430 158 A 100 72 0 0 1 630 158 Z" fill="#FFFBEB" stroke={getStroke('1f-hall', '#D97706')} strokeWidth={getStrokeWidth('1f-hall')} />
            <text x="530" y="132" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
            <DoorMark x={485} y={158} />
            <DoorMark x={575} y={158} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei', '工芸教室 (1F)', 695, 123)}>
            <rect x="630" y="88" width="130" height="70" fill="#FFFFFF" stroke={getStroke('1f-kogei', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei')} />
            <text x="695" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">工芸教室</text>
            <DoorMark x={695} y={158} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art', '美術教室 (1F)', 812, 123)}>
            <rect x="760" y="88" width="105" height="70" fill="#FFFFFF" stroke={getStroke('1f-art', '#1E293B')} strokeWidth={getStrokeWidth('1f-art')} />
            <text x="812" y="127" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">美術教室</text>
            <DoorMark x={812} y={158} />
          </g>

          {/* 西側個別室：ボイラー室・クラブ室・電気室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-boiler', 'ボイラー室 (1F)', 265, 267)}>
            <rect x="228" y="215" width="75" height="105" fill="#FFFFFF" stroke={getStroke('1f-boiler', '#1E293B')} strokeWidth={getStrokeWidth('1f-boiler')} />
            <text x="265" y="271" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">ボイラー室</text>
            <DoorMark x={303} y={267} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-club', 'クラブ室 (1F)', 265, 372)}>
            <rect x="228" y="320" width="75" height="105" fill="#FFFFFF" stroke={getStroke('1f-club', '#1E293B')} strokeWidth={getStrokeWidth('1f-club')} />
            <text x="265" y="376" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">クラブ室</text>
            <DoorMark x={303} y={372} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-elec', '電気室 (1F)', 265, 477)}>
            <rect x="228" y="425" width="75" height="105" fill="#FFFFFF" stroke={getStroke('1f-elec', '#1E293B')} strokeWidth={getStrokeWidth('1f-elec')} />
            <text x="265" y="481" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">電気室</text>
            <DoorMark x={303} y={477} orientation="v" />
          </g>

          {/* 図書室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib', '図書室 (1F)', 375, 372)}>
            <rect x="335" y="255" width="80" height="255" fill="#EFF6FF" stroke={getStroke('1f-lib', '#2563EB')} strokeWidth={getStrokeWidth('1f-lib')} />
            <text x="375" y="385" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
            <DoorMark x={335} y={320} orientation="v" />
          </g>

          {/* ドーム下（屋外） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-dome', 'ドーム下 (屋外)', 530, 412)}>
            <ellipse cx="530" cy="412" rx="78" ry="96" fill="#DCFCE7" stroke={getStroke('1f-dome', '#059669')} strokeWidth={getStrokeWidth('1f-dome')} />
            <text x="530" y="408" fill="#065F46" fontSize="13" fontWeight="900" textAnchor="middle">ドーム下</text>
            <text x="530" y="425" fill="#047857" fontSize="10" fontWeight="800" textAnchor="middle">(屋外広場)</text>
          </g>

          {/* 校長室・事務室（個別分割） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-principal', '校長室 (1F)', 686, 318)}>
            <rect x="645" y="255" width="83" height="125" fill="#FFFFFF" stroke={getStroke('1f-principal', '#1E293B')} strokeWidth={getStrokeWidth('1f-principal')} />
            <text x="686" y="322" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">校長室</text>
            <DoorMark x={728} y={318} orientation="v" />
          </g>
          <g className="
