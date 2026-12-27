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
  showFacilities?: boolean;
  selectedRoomId?: string | null;
  onSelectRoom?: (room: SelectedMapRoom) => void;
}

export const resolveAutoPinFromLocation = (
  locationText: string
): { floor: number; coords: { x: number; y: number } } | null => {
  const text = locationText.replace(/\s+/g, '');
  if (!text) return null;

  const toNorm = (svgX: number, svgY: number) => ({
    x: Math.round(((svgX - 70) / 900) * 1000) / 10,
    y: Math.round(((svgY - 50) / 560) * 1000) / 10
  });

  // 各部屋の <text> 座標に合わせ、ピンの先端を文字の少し上に統一
  const pinAbove = (textX: number, baselineY: number, fontSize: number) =>
    toNorm(textX, baselineY - fontSize - 5);

  // --- 5F ---
  if (text.includes('5F8') || text.includes('5-8')) return { floor: 5, coords: pinAbove(175, 122, 13) };
  if (text.includes('多目的5B') || text.includes('多目的教室5B')) return { floor: 5, coords: pinAbove(175, 198, 10.5) };
  if (text.includes('5F7') || text.includes('5-7')) return { floor: 5, coords: pinAbove(281.7, 122, 12) };
  if (text.includes('5F6') || text.includes('5-6')) return { floor: 5, coords: pinAbove(361.1, 122, 12) };
  if (text.includes('5F5') || text.includes('5-5')) return { floor: 5, coords: pinAbove(440.5, 122, 12) };
  if (text.includes('5Fホール') || text.includes('5階ホール')) return { floor: 5, coords: pinAbove(519.9, 122, 12) };
  if (text.includes('5F4') || text.includes('5-4')) return { floor: 5, coords: pinAbove(599.3, 122, 12) };
  if (text.includes('5F3') || text.includes('5-3')) return { floor: 5, coords: pinAbove(678.7, 122, 12) };
  if (text.includes('5F2') || text.includes('5-2')) return { floor: 5, coords: pinAbove(758.1, 122, 12) };
  if (text.includes('5F1') || text.includes('5-1')) return { floor: 5, coords: pinAbove(865, 122, 13) };
  if (text.includes('多目的5A') || text.includes('多目的教室5A')) return { floor: 5, coords: pinAbove(865, 198, 10.5) };

  // --- 4F ---
  if (text.includes('4F8') || text.includes('4-8')) return { floor: 4, coords: pinAbove(175, 122, 13) };
  if (text.includes('多目的4B') || text.includes('多目的教室4B')) return { floor: 4, coords: pinAbove(175, 198, 10.5) };
  if (text.includes('4F7') || text.includes('4-7')) return { floor: 4, coords: pinAbove(281.7, 122, 12) };
  if (text.includes('4F6') || text.includes('4-6')) return { floor: 4, coords: pinAbove(361.1, 122, 12) };
  if (text.includes('4F5') || text.includes('4-5')) return { floor: 4, coords: pinAbove(440.5, 122, 12) };
  if (text.includes('4Fホール') || text.includes('4階ホール')) return { floor: 4, coords: pinAbove(519.9, 122, 12) };
  if (text.includes('4F4') || text.includes('4-4')) return { floor: 4, coords: pinAbove(599.3, 122, 12) };
  if (text.includes('4F3') || text.includes('4-3')) return { floor: 4, coords: pinAbove(678.7, 122, 12) };
  if (text.includes('4F2') || text.includes('4-2')) return { floor: 4, coords: pinAbove(758.1, 122, 12) };
  if (text.includes('4F1') || text.includes('4-1')) return { floor: 4, coords: pinAbove(865, 122, 13) };
  if (text.includes('第2視聴覚') || text.includes('第二視聴覚')) return { floor: 4, coords: pinAbove(865, 198, 10.5) };

  // --- 3F ---
  if (text.includes('3F8') || text.includes('3-8')) return { floor: 3, coords: pinAbove(175, 122, 13) };
  if (text.includes('多目的3B') || text.includes('多目的教室3B')) return { floor: 3, coords: pinAbove(175, 198, 10.5) };
  if (text.includes('3F7') || text.includes('3-7')) return { floor: 3, coords: pinAbove(281.7, 122, 12) };
  if (text.includes('3F6') || text.includes('3-6')) return { floor: 3, coords: pinAbove(361.1, 122, 12) };
  if (text.includes('3F5') || text.includes('3-5')) return { floor: 3, coords: pinAbove(440.5, 122, 12) };
  if (text.includes('3Fホール') || text.includes('3階ホール')) return { floor: 3, coords: pinAbove(519.9, 122, 12) };
  if (text.includes('3F4') || text.includes('3-4')) return { floor: 3, coords: pinAbove(599.3, 122, 12) };
  if (text.includes('3F3') || text.includes('3-3')) return { floor: 3, coords: pinAbove(678.7, 122, 12) };
  if (text.includes('3F2') || text.includes('3-2')) return { floor: 3, coords: pinAbove(758.1, 122, 12) };
  if (text.includes('3F1') || text.includes('3-1')) return { floor: 3, coords: pinAbove(865, 122, 13) };
  if (text.includes('定時制図書')) return { floor: 3, coords: pinAbove(865, 192, 9.5) };
  if (text.includes('調理')) return { floor: 3, coords: pinAbove(248, 290, 12) };
  if (text.includes('被服')) return { floor: 3, coords: pinAbove(248, 428, 12) };
  if (text.includes('視聴覚')) return { floor: 3, coords: pinAbove(520, 367, 12) };
  if (text.includes('音楽')) return { floor: 3, coords: pinAbove(520, 507, 12) };
  if (text.includes('社会')) return { floor: 3, coords: pinAbove(792, 408, 11) };

  // --- 2F ---
  if (text.includes('生徒会')) return { floor: 2, coords: pinAbove(175, 122, 10) };
  if (text.includes('放送')) return { floor: 2, coords: pinAbove(175, 214, 9.5) };
  if (text.includes('作法')) return { floor: 2, coords: pinAbove(371, 122, 11.5) };
  if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: pinAbove(520, 128, 13) };
  if (text.includes('会議室A')) return { floor: 2, coords: pinAbove(642, 122, 9.5) };
  if (text.includes('会議室B')) return { floor: 2, coords: pinAbove(705, 122, 9.5) };
  if (text.includes('会議室C')) return { floor: 2, coords: pinAbove(767, 122, 9.5) };
  if (text.includes('学習室')) return { floor: 2, coords: pinAbove(865, 122, 11.5) };
  if (text.includes('面談室')) return { floor: 2, coords: pinAbove(865, 214, 10.5) };
  if (text.includes('化学')) return { floor: 2, coords: pinAbove(248, 277, 11) };
  if (text.includes('生物')) return { floor: 2, coords: pinAbove(248, 406, 11) };
  if (text.includes('物理')) return { floor: 2, coords: pinAbove(371, 273, 11) };
  if (text.includes('地学')) return { floor: 2, coords: pinAbove(371, 398, 11) };
  if (text.includes('理科講義')) return { floor: 2, coords: pinAbove(520, 397, 11) };
  if (text.includes('英語')) return { floor: 2, coords: pinAbove(520, 513, 11) };
  if (text.includes('教育情報')) return { floor: 2, coords: pinAbove(669, 268, 10.5) };
  if (text.includes('情報')) return { floor: 2, coords: pinAbove(669, 340, 11) };
  if (text.includes('多目的ホール')) return { floor: 2, coords: pinAbove(704, 532, 9.5) };
  if (text.includes('研修室')) return { floor: 2, coords: pinAbove(866, 556, 11.5) };

  // --- 1F ---
  if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: pinAbove(96, 140, 12) };
  if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: pinAbove(96, 252, 11) };
  if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
    return { floor: 1, coords: pinAbove(115, 420, 13) };
  }
  if (text.includes('書道')) return { floor: 1, coords: pinAbove(342, 122, 11.5) };
  if (text.includes('売店')) return { floor: 1, coords: pinAbove(440, 122, 10) };
  if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: pinAbove(530, 122, 13) };
  if (text.includes('生徒玄関') || text.includes('玄関')) return { floor: 1, coords: pinAbove(530, 206, 12.5) };
  if (text.includes('工芸')) return { floor: 1, coords: pinAbove(695, 122, 11.5) };
  if (text.includes('美術')) return { floor: 1, coords: pinAbove(860, 124, 11.5) };
  if (text.includes('図書')) return { floor: 1, coords: pinAbove(370, 367, 12) };
  if (
    text.includes('ドーム') ||
    text.includes('ロータリー') ||
    text.includes('屋台') ||
    text.includes('前庭') ||
    text.includes('屋外')
  ) {
    return { floor: 1, coords: pinAbove(530, 381, 13) };
  }
  if (text.includes('食堂')) return { floor: 1, coords: pinAbove(682, 566, 11.5) };
  if (text.includes('資料展示')) return { floor: 1, coords: pinAbove(873, 584, 11) };

  return null;
};

// 教室入口マーク（最前面に白フチ＋オレンジドアを描画）
const DoorMark: React.FC<{ x: number; y: number; orientation?: 'h' | 'v' }> = ({
  x,
  y,
  orientation = 'h'
}) =>
  orientation === 'h' ? (
    <g className="pointer-events-none">
      <rect x={x - 9} y={y - 5} width="18" height="10" rx="3" fill="#FFFFFF" />
      <rect x={x - 7.5} y={y - 3.5} width="15" height="7" rx="2" fill="#F97316" />
    </g>
  ) : (
    <g className="pointer-events-none">
      <rect x={x - 5} y={y - 9} width="10" height="18" rx="3" fill="#FFFFFF" />
      <rect x={x - 3.5} y={y - 7.5} width="7" height="15" rx="2" fill="#F97316" />
    </g>
  );

// 階段・女子トイレ・男子トイレアイコン
const FacilityIcons: React.FC<{
  stairX: number;
  stairY: number;
  wcX: number;
  wcY: number;
  label?: string;
}> = ({ stairX, stairY, wcX, wcY, label }) => (
  <g>
    <g transform={`translate(${stairX}, ${stairY})`}>
      <rect x="-15" y="-12" width="30" height="24" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1.6" />
      <line x1="-6" y1="-8" x2="-6" y2="8" stroke="#334155" strokeWidth="1.5" />
      <line x1="0" y1="-8" x2="0" y2="8" stroke="#334155" strokeWidth="1.5" />
      <line x1="6" y1="-8" x2="6" y2="8" stroke="#334155" strokeWidth="1.5" />
      {label && (
        <text x="0" y="21" fill="#334155" fontSize="8" fontWeight="900" textAnchor="middle">
          {label}
        </text>
      )}
    </g>

    <g transform={`translate(${wcX}, ${wcY})`}>
      <rect x="-23" y="-12" width="21" height="24" rx="4" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.6" />
      <text x="-12.5" y="4" fill="#9D174D" fontSize="10" fontWeight="900" textAnchor="middle">女</text>
      <rect x="2" y="-12" width="21" height="24" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.6" />
      <text x="12.5" y="4" fill="#1E40AF" fontSize="10" fontWeight="900" textAnchor="middle">男</text>
    </g>
  </g>
);

export const CampusFloorBlueprint: React.FC<CampusFloorBlueprintProps> = ({
  floor,
  showFacilities = true,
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

  const getStrokeWidth = (id: string, defaultWidth = 1.8) =>
    selectedRoomId === id ? 3.5 : defaultWidth;

  return (
    <g>
      {/* ==================== 1F LAYOUT ==================== */}
      {floor === 1 && (
        <g>
          {/* 屋外エリア */}
          <rect x="425" y="266" width="210" height="232" rx="22" fill="#F0FDF4" stroke="#86EFAC" strokeDasharray="6 4" strokeWidth="1.5" />
          <text x="530" y="284" fill="#15803D" fontSize="9.5" fontWeight="800" textAnchor="middle">屋外広場</text>

          {/* 廊下（2層描画：全階共通軸 x=295 / x=713） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="155" y="152" width="665" height="32" fill="#FEF9C3" />
            <rect x="155" y="140" width="25" height="166" fill="#FEF9C3" />
            <rect x="295" y="152" width="32" height="398" fill="#FEF9C3" />
            <rect x="713" y="152" width="32" height="404" fill="#FEF9C3" />
            {/* 南東側 L字通路（厨房下〜資料展示室左） */}
            <rect x="745" y="532" width="70" height="16" fill="#FEF9C3" />
            <rect x="795" y="532" width="20" height="92" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="155" y="152" width="665" height="32" />
            <rect x="155" y="140" width="25" height="166" />
            <rect x="295" y="152" width="32" height="398" />
            <rect x="713" y="152" width="32" height="404" />
            <rect x="745" y="532" width="70" height="16" />
            <rect x="795" y="532" width="20" height="92" />
          </g>

          {showFacilities && (
            <>
              {/* 北側階段・トイレ（1F〜5F 全階共通座標） */}
              <FacilityIcons stairX={268} stairY={204} wcX={365} wcY={204} label="西階段" />
              <FacilityIcons stairX={772} stairY={204} wcX={675} wcY={204} label="東階段" />
              {/* 南側階段2つ（1F〜3F 共通座標） */}
              {[352, 688].map((sx) => (
                <g key={sx} transform={`translate(${sx === 352 ? 248 : 785}, ${sx === 352 ? 540 : 475})`} pointerEvents="none">
                  <rect x="-18" y="-13" width="36" height="26" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                  <line x1="-11" y1="-6" x2="11" y2="-6" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="-2" x2="11" y2="-2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="2" x2="11" y2="2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="6" x2="11" y2="6" stroke="#0369A1" strokeWidth="1.2" />
                  <text x="0" y="21" fill="#0369A1" fontSize="7.5" fontWeight="900" textAnchor="middle">南階段</text>
                </g>
              ))}
            </>
          )}

          {/* 生徒玄関（ドアマーク2つ削除済み） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-entrance', '生徒玄関 (1F出入口)', 530, 218)}>
            <path
              d="M 435 184 H 625 V 206 A 95 48 0 0 1 435 206 Z"
              fill="#FFEDD5"
              stroke={getStroke('1f-entrance', '#EA580C')}
              strokeWidth={getStrokeWidth('1f-entrance', 2.4)}
            />
            <circle cx="462" cy="226" r="3" fill="#9A3412" />
            <circle cx="494" cy="240" r="3" fill="#9A3412" />
            <circle cx="530" cy="245" r="3" fill="#9A3412" />
            <circle cx="566" cy="240" r="3" fill="#9A3412" />
            <circle cx="598" cy="226" r="3" fill="#9A3412" />
            <text x="530" y="206" fill="#9A3412" fontSize="12.5" fontWeight="900" textAnchor="middle">生徒玄関</text>
          </g>

          {/* 体育館群 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym2', '第2体育館 (1F)', 96, 136)}>
            <rect x="38" y="82" width="117" height="108" fill="#FFFFFF" stroke={getStroke('1f-gym2', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym2')} />
            <text x="96" y="140" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-budo', '柔剣道場 (1F)', 96, 248)}>
            <rect x="38" y="216" width="117" height="64" fill="#FFFFFF" stroke={getStroke('1f-budo', '#1E293B')} strokeWidth={getStrokeWidth('1f-budo')} />
            <text x="96" y="252" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">柔剣道場</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym1', '第1体育館 (1F)', 109, 416)}>
            <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke={getStroke('1f-gym1', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym1')} />
            <text x="115" y="420" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>
          </g>

          {/* 北側教室群 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pe', '体育職員室 (1F)', 255, 118)}>
            <rect x="215" y="84" width="80" height="68" fill="#FFFFFF" stroke={getStroke('1f-pe', '#1E293B')} strokeWidth={getStrokeWidth('1f-pe')} />
            <text x="255" y="122" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo', '書道教室 (1F)', 342, 118)}>
            <rect x="295" y="84" width="95" height="68" fill="#FFFFFF" stroke={getStroke('1f-shodo', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo')} />
            <text x="342" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">書道教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo-prep', '書道準備室 (1F)', 406, 118)}>
            <rect x="390" y="84" width="32" height="68" fill="#F8FAFC" stroke={getStroke('1f-shodo-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo-prep')} />
            <text x="406" y="114" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">書道</text>
            <text x="406" y="126" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">準備</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shop', '売店 (1F)', 440, 118)}>
            <rect x="422" y="84" width="36" height="68" fill="#FEF3C7" stroke={getStroke('1f-shop', '#D97706')} strokeWidth={getStrokeWidth('1f-shop')} />
            <text x="440" y="122" fill="#92400E" fontSize="10" fontWeight="900" textAnchor="middle">売店</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-hall', '1F ホール', 530, 122)}>
            <path d="M 458 152 A 72 68 0 0 1 602 152 Z" fill="#FFFBEB" stroke={getStroke('1f-hall', '#D97706')} strokeWidth={getStrokeWidth('1f-hall')} />
            <circle cx="502" cy="136" r="3.5" fill="#0F172A" />
            <circle cx="558" cy="136" r="3.5" fill="#0F172A" />
            <text x="530" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei-prep', '工芸準備室 (1F)', 622, 118)}>
            <rect x="602" y="84" width="40" height="68" fill="#F8FAFC" stroke={getStroke('1f-kogei-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei-prep')} />
            <text x="622" y="114" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">工芸</text>
            <text x="622" y="126" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">準備</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei', '工芸教室 (1F)', 695, 118)}>
            <rect x="642" y="84" width="106" height="68" fill="#FFFFFF" stroke={getStroke('1f-kogei', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei')} />
            <text x="695" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">工芸教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art', '美術教室 (1F)', 860, 120)}>
            <rect x="820" y="84" width="80" height="72" fill="#FFFFFF" stroke={getStroke('1f-art', '#1E293B')} strokeWidth={getStrokeWidth('1f-art')} />
            <text x="860" y="124" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">美術教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art-prep', '美術準備室 (1F)', 860, 184)}>
            <rect x="820" y="156" width="80" height="56" fill="#F8FAFC" stroke={getStroke('1f-art-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-art-prep')} />
            <text x="860" y="188" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">美術準備室</text>
          </g>

          {/* 西外側縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-matB', '教材室B (1F)', 204, 208)}>
            <rect x="186" y="188" width="36" height="40" fill="#F8FAFC" stroke={getStroke('1f-matB', '#1E293B')} strokeWidth={getStrokeWidth('1f-matB')} />
            <text x="204" y="206" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">教材</text>
            <text x="204" y="217" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">室B</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-teiji-staff', '定時制クラブ室 (1F)', 240, 208)}>
            <rect x="222" y="188" width="36" height="40" fill="#FFFFFF" stroke={getStroke('1f-teiji-staff', '#1E293B')} strokeWidth={getStrokeWidth('1f-teiji-staff')} />
            <text x="240" y="206" fill="#0F172A" fontSize="7.5" fontWeight="800" textAnchor="middle">定時制</text>
            <text x="240" y="217" fill="#0F172A" fontSize="7.5" fontWeight="800" textAnchor="middle">クラブ</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-club', '全日制クラブ室 (1F)', 257, 262)}>
            <rect x="220" y="228" width="75" height="68" fill="#FFFFFF" stroke={getStroke('1f-club', '#1E293B')} strokeWidth={getStrokeWidth('1f-club')} />
            <text x="257" y="266" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">全日制クラブ室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-boiler', 'ボイラー室 (1F)', 257, 334)}>
            <rect x="220" y="296" width="75" height="76" fill="#FFFFFF" stroke={getStroke('1f-boiler', '#1E293B')} strokeWidth={getStrokeWidth('1f-boiler')} />
            <text x="257" y="338" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">ボイラー室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-tank', '水槽室 (1F)', 257, 410)}>
            <rect x="220" y="372" width="75" height="76" fill="#FFFFFF" stroke={getStroke('1f-tank', '#1E293B')} strokeWidth={getStrokeWidth('1f-tank')} />
            <text x="257" y="414" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">水槽室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-elec', '電気室 (1F)', 257, 486)}>
            <rect x="220" y="448" width="75" height="76" fill="#FFFFFF" stroke={getStroke('1f-elec', '#1E293B')} strokeWidth={getStrokeWidth('1f-elec')} />
            <text x="257" y="490" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">電気室</text>
          </g>

          {/* 西内側縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib-stack', '書庫・司書室 (1F)', 370, 250)}>
            <rect x="327" y="228" width="85" height="44" fill="#F8FAFC" stroke={getStroke('1f-lib-stack', '#1E293B')} strokeWidth={getStrokeWidth('1f-lib-stack')} />
            <text x="370" y="254" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">書庫・司書室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib', '図書室 (1F)', 370, 363)}>
            <rect x="327" y="272" width="85" height="182" fill="#EFF6FF" stroke={getStroke('1f-lib', '#2563EB')} strokeWidth={getStrokeWidth('1f-lib')} />
            <text x="370" y="367" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
          </g>

          {/* ドーム下 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-dome', 'ドーム下 (屋外)', 530, 385)}>
            <ellipse cx="530" cy="385" rx="76" ry="90" fill="#DCFCE7" stroke={getStroke('1f-dome', '#059669')} strokeWidth={getStrokeWidth('1f-dome')} />
            <text x="530" y="381" fill="#065F46" fontSize="13" fontWeight="900" textAnchor="middle">ドーム下</text>
            <text x="530" y="398" fill="#047857" fontSize="9.5" fontWeight="800" textAnchor="middle">(屋外広場)</text>
          </g>

          {/* 東内側縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-principal', '校長室 (1F)', 671, 266)}>
            <rect x="630" y="228" width="83" height="76" fill="#FFFFFF" stroke={getStroke('1f-principal', '#1E293B')} strokeWidth={getStrokeWidth('1f-principal')} />
            <text x="671" y="270" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">校長室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pantry', '給湯室・書庫 (1F)', 671, 323)}>
            <rect x="630" y="304" width="83" height="38" fill="#F8FAFC" stroke={getStroke('1f-pantry', '#1E293B')} strokeWidth={getStrokeWidth('1f-pantry')} />
            <text x="671" y="327" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">給湯室・書庫</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-admin', '事務室 (1F)', 671, 377)}>
            <rect x="630" y="342" width="83" height="70" fill="#FFFFFF" stroke={getStroke('1f-admin', '#1E293B')} strokeWidth={getStrokeWidth('1f-admin')} />
            <text x="671" y="381" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">事務室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-staff-ent', '職員玄関・休憩室 (1F)', 671, 435)}>
            <rect x="630" y="412" width="83" height="46" fill="#F8FAFC" stroke={getStroke('1f-staff-ent', '#1E293B')} strokeWidth={getStrokeWidth('1f-staff-ent')} />
            <text x="671" y="439" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">職員玄関・休憩室</text>
          </g>

          {/* 東外側縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-consult', '相談室 (1F)', 787, 251)}>
            <rect x="745" y="228" width="85" height="46" fill="#FFFFFF" stroke={getStroke('1f-consult', '#1E293B')} strokeWidth={getStrokeWidth('1f-consult')} />
            <text x="787" y="255" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">相談室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-nurse', '保健室 (1F)', 787, 303)}>
            <rect x="745" y="274" width="85" height="58" fill="#FFFFFF" stroke={getStroke('1f-nurse', '#1E293B')} strokeWidth={getStrokeWidth('1f-nurse')} />
            <text x="787" y="307" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">保健室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-counselor', 'カウンセラー室 (1F)', 787, 353)}>
            <rect x="745" y="332" width="85" height="42" fill="#FFFFFF" stroke={getStroke('1f-counselor', '#1E293B')} strokeWidth={getStrokeWidth('1f-counselor')} />
            <text x="787" y="357" fill="#0F172A" fontSize="9.5" fontWeight="800" textAnchor="middle">カウンセラー室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-confD', '会議室D (1F)', 787, 397)}>
            <rect x="745" y="374" width="85" height="46" fill="#FFFFFF" stroke={getStroke('1f-confD', '#1E293B')} strokeWidth={getStrokeWidth('1f-confD')} />
            <text x="787" y="401" fill="#0F172A" fontSize="10.5" fontWeight="900" textAnchor="middle">会議室D</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-storeA', '書庫・物品庫A (1F)', 787, 442)}>
            <rect x="745" y="420" width="85" height="44" fill="#F8FAFC" stroke={getStroke('1f-storeA', '#1E293B')} strokeWidth={getStrokeWidth('1f-storeA')} />
            <text x="787" y="446" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">書庫・物品庫A</text>
          </g>

          {/* 南東エリア：食堂（2F多目的ホールと同一軸 cx=685, cy=560） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-cafeteria', '食堂 (1F)', 680, 565)}>
            <circle cx="685" cy="560" r="46" fill="#FFFBEB" stroke={getStroke('1f-cafeteria', '#D97706')} strokeWidth={getStrokeWidth('1f-cafeteria')} />
            <rect x="714" y="514" width="30" height="14" fill="#FFFBEB" stroke="none" />
            <text x="682" y="566" fill="#92400E" fontSize="11.5" fontWeight="900" textAnchor="middle">食堂</text>
          </g>

          {/* 南東エリア：食品庫・厨房・休憩室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-food-storage', '食品庫 (1F)', 769, 475)}>
            <rect x="745" y="464" width="48" height="22" fill="#F8FAFC" stroke={getStroke('1f-food-storage', '#1E293B')} strokeWidth={getStrokeWidth('1f-food-storage')} />
            <text x="769" y="478" fill="#334155" fontSize="7.5" fontWeight="800" textAnchor="middle">食品庫</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kitchen', '厨房 (1F)', 777, 509)}>
            <rect x="745" y="486" width="64" height="46" fill="#FFFFFF" stroke={getStroke('1f-kitchen', '#1E293B')} strokeWidth={getStrokeWidth('1f-kitchen')} />
            <text x="777" y="513" fill="#0F172A" fontSize="10.5" fontWeight="900" textAnchor="middle">厨房</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kitchen-rest', '休憩室 (1F)', 820, 512)}>
            <rect x="809" y="492" width="22" height="40" fill="#F8FAFC" stroke={getStroke('1f-kitchen-rest', '#1E293B')} strokeWidth={getStrokeWidth('1f-kitchen-rest')} />
            <text x="820" y="507" fill="#334155" fontSize="7" fontWeight="800" textAnchor="middle">休</text>
            <text x="820" y="516" fill="#334155" fontSize="7" fontWeight="800" textAnchor="middle">憩</text>
            <text x="820" y="525" fill="#334155" fontSize="7" fontWeight="800" textAnchor="middle">室</text>
          </g>
          <g pointerEvents="none" stroke="#475569" strokeWidth="1" fill="#E2E8F0">
            <rect x="831" y="496" width="10" height="12" />
            <line x1="831" y1="500" x2="841" y2="500" />
            <line x1="831" y1="504" x2="841" y2="504" />
          </g>

          {/* 南東エリア：資料保管室・展示準備室・風除室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-doc-storage', '資料保管室 (1F)', 773, 560)}>
            <rect x="752" y="548" width="43" height="24" fill="#F8FAFC" stroke={getStroke('1f-doc-storage', '#1E293B')} strokeWidth={getStrokeWidth('1f-doc-storage')} />
            <text x="773" y="563" fill="#334155" fontSize="7.2" fontWeight="800" textAnchor="middle">資料保管室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-exhibit-prep', '展示準備室 (1F)', 773, 585)}>
            <rect x="752" y="572" width="43" height="26" fill="#F8FAFC" stroke={getStroke('1f-exhibit-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-exhibit-prep')} />
            <text x="773" y="588" fill="#334155" fontSize="7.2" fontWeight="800" textAnchor="middle">展示準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-windbreak', '風除室 (1F)', 780, 610)}>
            <rect x="765" y="598" width="30" height="24" fill="#FFFFFF" stroke={getStroke('1f-windbreak', '#1E293B')} strokeWidth={getStrokeWidth('1f-windbreak')} />
            <text x="780" y="613" fill="#0F172A" fontSize="7" fontWeight="800" textAnchor="middle">風除室</text>
          </g>

          {/* 南東エリア：資料展示室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-archive', '資料展示室 (1F)', 873, 580)}>
            <rect x="815" y="548" width="116" height="64" fill="#FFFFFF" stroke={getStroke('1f-archive', '#1E293B')} strokeWidth={getStrokeWidth('1f-archive')} />
            <text x="873" y="584" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">資料展示室</text>
          </g>

          {/* 南東エリア：エントランスホール・湾曲階段・便所 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-south-entrance', 'エントランスホール (1F)', 836, 636)}>
            <path
              d="M 775 612 H 895 A 60 38 0 0 1 775 612 Z"
              fill="#FEF9C3"
              stroke={getStroke('1f-south-entrance', '#1E293B')}
              strokeWidth={getStrokeWidth('1f-south-entrance')}
            />
            <text x="822" y="630" fill="#334155" fontSize="7" fontWeight="800" textAnchor="middle">エントランスホール</text>
          </g>
          <g pointerEvents="none">
            <path d="M 815 642 A 52 28 0 0 0 873 624" fill="none" stroke="#475569" strokeWidth="1.2" />
            <path d="M 815 649 A 58 34 0 0 0 881 628" fill="none" stroke="#475569" strokeWidth="1.2" />
            <line x1="819" y1="642" x2="819" y2="649" stroke="#475569" strokeWidth="1" />
            <line x1="827" y1="641" x2="828" y2="648" stroke="#475569" strokeWidth="1" />
            <line x1="835" y1="639" x2="837" y2="646" stroke="#475569" strokeWidth="1" />
            <line x1="843" y1="637" x2="846" y2="643" stroke="#475569" strokeWidth="1" />
            <line x1="851" y1="634" x2="855" y2="640" stroke="#475569" strokeWidth="1" />
            <line x1="859" y1="630" x2="864" y2="636" stroke="#475569" strokeWidth="1" />
            <line x1="866" y1="626" x2="872" y2="631" stroke="#475569" strokeWidth="1" />
            <line x1="869" y1="612" x2="877" y2="632" stroke="#1E293B" strokeWidth="1.3" />
            <text x="882" y="623" fill="#334155" fontSize="6.5" fontWeight="800" textAnchor="middle">便所</text>
          </g>

          {/* ★ 1F 全教室の入口マーク（最前面に一括描画） */}
          <DoorMark x={155} y={155} orientation="v" />
          <DoorMark x={155} y={248} orientation="v" />
          <DoorMark x={167} y={306} />
          <DoorMark x={255} y={152} />
          <DoorMark x={342} y={152} />
          <DoorMark x={406} y={152} />
          <DoorMark x={440} y={152} />
          <DoorMark x={500} y={152} />
          <DoorMark x={560} y={152} />
          <DoorMark x={622} y={152} />
          <DoorMark x={695} y={152} />
          <DoorMark x={820} y={142} orientation="v" />
          <DoorMark x={820} y={172} orientation="v" />
          <DoorMark x={295} y={262} orientation="v" />
          <DoorMark x={295} y={334} orientation="v" />
          <DoorMark x={295} y={410} orientation="v" />
          <DoorMark x={295} y={486} orientation="v" />
          <DoorMark x={327} y={320} orientation="v" />
          <DoorMark x={713} y={266} orientation="v" />
          <DoorMark x={713} y={377} orientation="v" />
          <DoorMark x={713} y={435} orientation="v" />
          <DoorMark x={745} y={251} orientation="v" />
          <DoorMark x={745} y={303} orientation="v" />
          <DoorMark x={745} y={353} orientation="v" />
          <DoorMark x={745} y={397} orientation="v" />
          <DoorMark x={745} y={442} orientation="v" />
          <DoorMark x={795} y={560} orientation="v" />
          <DoorMark x={795} y={585} orientation="v" />
          <DoorMark x={795} y={610} orientation="v" />
          <DoorMark x={815} y={580} orientation="v" />
        </g>
      )}

      {/* ==================== 2F LAYOUT ==================== */}
      {floor === 2 && (
        <g>
          {/* 廊下（2層描画：左右縦廊下＋全階共通軸 x=295 / x=713＋多目的ホール接続） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="220" y="88" width="22" height="140" fill="#FEF9C3" />
            <rect x="798" y="88" width="22" height="140" fill="#FEF9C3" />
            <rect x="220" y="152" width="600" height="32" fill="#FEF9C3" />
            <rect x="295" y="152" width="32" height="308" fill="#FEF9C3" />
            <rect x="713" y="152" width="32" height="354" fill="#FEF9C3" />
            <rect x="295" y="436" width="450" height="24" fill="#FEF9C3" />
            {/* 南東側 L字廊下（多目的ホール右出口〜研修準備室上〜研修室・便所前） */}
            <rect x="713" y="486" width="102" height="20" fill="#FEF9C3" />
            <rect x="713" y="506" width="22" height="42" fill="#FEF9C3" />
            <rect x="795" y="486" width="20" height="112" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="220" y="88" width="22" height="140" />
            <rect x="798" y="88" width="22" height="140" />
            <rect x="220" y="152" width="600" height="32" />
            <rect x="295" y="152" width="32" height="308" />
            <rect x="713" y="152" width="32" height="354" />
            <rect x="295" y="436" width="450" height="24" />
            <rect x="713" y="486" width="102" height="20" />
            <rect x="713" y="506" width="22" height="42" />
            <rect x="795" y="486" width="20" height="112" />
          </g>

          {showFacilities && (
            <>
              {/* 北側階段・トイレ（1F〜5F 全階共通座標） */}
              <FacilityIcons stairX={268} stairY={204} wcX={365} wcY={204} label="西階段" />
              <FacilityIcons stairX={772} stairY={204} wcX={675} wcY={204} label="東階段" />
              {/* 南側階段2つ（1F〜3F 共通座標） */}
              {[352, 688].map((sx) => (
                <g key={sx} transform={`translate(${sx === 352 ? 248 : 785}, ${sx === 352 ? 466 : 492})`} pointerEvents="none">
                  <rect x="-18" y="-13" width="36" height="26" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                  <line x1="-11" y1="-6" x2="11" y2="-6" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="-2" x2="11" y2="-2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="2" x2="11" y2="2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="6" x2="11" y2="6" stroke="#0369A1" strokeWidth="1.2" />
                  <text x="0" y="21" fill="#0369A1" fontSize="7.5" fontWeight="900" textAnchor="middle">南階段</text>
                </g>
              ))}
            </>
          )}

          {/* 西端突出棟（3F/4F/5Fと同じ x=130..220、下端 y=228 で化学教室と10px離す） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-council', '全日制生徒会室 (2F)', 175, 118)}>
            <rect x="130" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('2f-council', '#1E293B')} strokeWidth={getStrokeWidth('2f-council')} />
            <text x="175" y="122" fill="#0F172A" fontSize="10" fontWeight="900" textAnchor="middle">全日制生徒会室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-matD', '教材室D (2F)', 175, 174)}>
            <rect x="130" y="156" width="90" height="36" fill="#F8FAFC" stroke={getStroke('2f-matD', '#1E293B')} strokeWidth={getStrokeWidth('2f-matD')} />
            <text x="175" y="178" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">教材室D</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-broadcast', '放送室・調整室 (2F)', 175, 210)}>
            <rect x="130" y="192" width="90" height="36" fill="#FFFFFF" stroke={getStroke('2f-broadcast', '#1E293B')} strokeWidth={getStrokeWidth('2f-broadcast')} />
            <text x="175" y="214" fill="#0F172A" fontSize="9.5" fontWeight="900" textAnchor="middle">放送室・調整室</text>
          </g>

          {/* 北側教室群（3Fと同じ x=242..798 に収める） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-prep', '国語・数学準備室 (2F)', 277, 118)}>
            <rect x="242" y="84" width="70" height="68" fill="#F8FAFC" stroke={getStroke('2f-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-prep')} />
            <text x="277" y="114" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">国語・数学</text>
            <text x="277" y="128" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-saho', '作法室 (2F)', 371, 118)}>
            <rect x="312" y="84" width="118" height="68" fill="#FFFFFF" stroke={getStroke('2f-saho', '#1E293B')} strokeWidth={getStrokeWidth('2f-saho')} />
            <text x="371" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">作法室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-hall', '2F ホール', 520, 122)}>
            <path d="M 430 152 A 90 68 0 0 1 610 152 Z" fill="#FFFBEB" stroke={getStroke('2f-hall', '#D97706')} strokeWidth={getStrokeWidth('2f-hall')} />
            <text x="520" y="128" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>
          </g>
          {[
            { id: '2f-confA', label: '会議室A', x: 610, w: 64 },
            { id: '2f-confB', label: '会議室B', x: 674, w: 62 },
            { id: '2f-confC', label: '会議室C', x: 736, w: 62 }
          ].map((room) => (
            <g
              key={room.id}
              className="cursor-pointer"
              onClick={(e) => handleRoomClick(e, room.id, `${room.label} (2F)`, room.x + room.w / 2, 118)}
            >
              <rect
                x={room.x}
                y="84"
                width={room.w}
                height="68"
                fill="#FFFFFF"
                stroke={getStroke(room.id, '#1E293B')}
                strokeWidth={getStrokeWidth(room.id)}
              />
              <text x={room.x + room.w / 2} y="122" fill="#0F172A" fontSize="9.5" fontWeight="900" textAnchor="middle">
                {room.label}
              </text>
            </g>
          ))}

          {/* 東端突出棟（3F/4F/5Fと同じ x=820..910、下端 y=228 で進路室と8px離す） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-study', '学習室 (2F)', 865, 118)}>
            <rect x="820" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('2f-study', '#1E293B')} strokeWidth={getStrokeWidth('2f-study')} />
            <text x="865" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">学習室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-teiji-council', '定時制生徒会室 (2F)', 865, 174)}>
            <rect x="820" y="156" width="90" height="36" fill="#FFFFFF" stroke={getStroke('2f-teiji-council', '#1E293B')} strokeWidth={getStrokeWidth('2f-teiji-council')} />
            <text x="865" y="178" fill="#0F172A" fontSize="9.5" fontWeight="800" textAnchor="middle">定時制生徒会室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-interview', '面談室 (2F)', 865, 210)}>
            <rect x="820" y="192" width="90" height="36" fill="#FFFFFF" stroke={getStroke('2f-interview', '#1E293B')} strokeWidth={getStrokeWidth('2f-interview')} />
            <text x="865" y="214" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">面談室</text>
          </g>

          {/* 化学・生物 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-chem', '化学教室 (2F)', 248, 273)}>
            <rect x="200" y="238" width="95" height="70" fill="#EFF6FF" stroke={getStroke('2f-chem', '#2563EB')} strokeWidth={getStrokeWidth('2f-chem')} />
            <text x="248" y="277" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">化学教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-chembio-prep', '生物化学準備室 (2F)', 248, 334)}>
            <rect x="200" y="308" width="95" height="52" fill="#F8FAFC" stroke={getStroke('2f-chembio-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-chembio-prep')} />
            <text x="248" y="338" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">生物化学準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-bio', '生物教室 (2F)', 248, 402)}>
            <rect x="200" y="360" width="95" height="84" fill="#EFF6FF" stroke={getStroke('2f-bio', '#2563EB')} strokeWidth={getStrokeWidth('2f-bio')} />
            <text x="248" y="406" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">生物教室</text>
          </g>

          {/* 物理・地学 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-phys', '物理教室 (2F)', 371, 269)}>
            <rect x="327" y="232" width="88" height="74" fill="#EFF6FF" stroke={getStroke('2f-phys', '#2563EB')} strokeWidth={getStrokeWidth('2f-phys')} />
            <text x="371" y="273" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">物理教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-physgeo-prep', '地学物理準備室 (2F)', 371, 329)}>
            <rect x="327" y="306" width="88" height="46" fill="#F8FAFC" stroke={getStroke('2f-physgeo-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-physgeo-prep')} />
            <text x="371" y="333" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">地学物理準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-geo', '地学教室 (2F)', 371, 394)}>
            <rect x="327" y="352" width="88" height="84" fill="#EFF6FF" stroke={getStroke('2f-geo', '#2563EB')} strokeWidth={getStrokeWidth('2f-geo')} />
            <text x="371" y="398" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">地学教室</text>
          </g>

          {/* 南廊下の段差 */}
          <path d="M 342 437 v 22 M 347 437 v 22 M 352 437 v 22 M 357 437 v 22 M 362 437 v 22" stroke="#64748B" strokeWidth="1.5" fill="none" />
          <path d="M 678 437 v 22 M 683 437 v 22 M 688 437 v 22 M 693 437 v 22 M 698 437 v 22" stroke="#64748B" strokeWidth="1.5" fill="none" />
          {/* 理科講義室・英語教室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-scilec', '理科講義室 (2F)', 520, 392)}>
            <polygon points="490,350 550,350 584,378 596,402 564,434 476,434 444,402 456,378" fill="#F0FDF4" stroke={getStroke('2f-scilec', '#16A34A')} strokeWidth={getStrokeWidth('2f-scilec')} />
            <circle cx="490" cy="350" r="4" fill="#0F172A" />
            <circle cx="550" cy="350" r="4" fill="#0F172A" />
            <circle cx="584" cy="378" r="4" fill="#0F172A" />
            <circle cx="596" cy="402" r="4" fill="#0F172A" />
            <circle cx="564" cy="434" r="4" fill="#0F172A" />
            <circle cx="476" cy="434" r="4" fill="#0F172A" />
            <circle cx="444" cy="402" r="4" fill="#0F172A" />
            <circle cx="456" cy="378" r="4" fill="#0F172A" />
            <text x="520" y="397" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">理科講義室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-eng', '英語教室 (2F)', 520, 508)}>
            <polygon points="490,466 550,466 584,494 596,518 564,550 476,550 444,518 456,494" fill="#F0FDF4" stroke={getStroke('2f-eng', '#16A34A')} strokeWidth={getStrokeWidth('2f-eng')} />
            <circle cx="490" cy="466" r="4" fill="#0F172A" />
            <circle cx="550" cy="466" r="4" fill="#0F172A" />
            <circle cx="584" cy="494" r="4" fill="#0F172A" />
            <circle cx="596" cy="518" r="4" fill="#0F172A" />
            <circle cx="564" cy="550" r="4" fill="#0F172A" />
            <circle cx="476" cy="550" r="4" fill="#0F172A" />
            <circle cx="444" cy="518" r="4" fill="#0F172A" />
            <circle cx="456" cy="494" r="4" fill="#0F172A" />
            <text x="520" y="513" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">英語教室</text>
          </g>

          {/* 教育情報室・情報教室・ロッカー室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-eduinfo', '教育情報室 (2F)', 669, 264)}>
            <rect x="625" y="232" width="88" height="64" fill="#FFFFFF" stroke={getStroke('2f-eduinfo', '#1E293B')} strokeWidth={getStrokeWidth('2f-eduinfo')} />
            <text x="669" y="268" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">教育情報室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-info', '情報教室 (2F)', 669, 336)}>
            <rect x="625" y="296" width="88" height="80" fill="#FFFFFF" stroke={getStroke('2f-info', '#1E293B')} strokeWidth={getStrokeWidth('2f-info')} />
            <text x="669" y="340" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">情報教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-locker', '休憩室・ロッカー室 (2F)', 669, 406)}>
            <rect x="625" y="376" width="88" height="60" fill="#F8FAFC" stroke={getStroke('2f-locker', '#1E293B')} strokeWidth={getStrokeWidth('2f-locker')} />
            <text x="669" y="410" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">休憩・ロッカー室</text>
          </g>

          {/* 進路室・印刷室・全日制職員室（進路室は3F個人相談室と同じ y=236 開始） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-career', '進路室 (2F)', 792, 266)}>
            <rect x="745" y="236" width="95" height="60" fill="#FFFFFF" stroke={getStroke('2f-career', '#1E293B')} strokeWidth={getStrokeWidth('2f-career')} />
            <text x="792" y="270" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">進路室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-print', '印刷室・給湯室 (2F)', 792, 317)}>
            <rect x="745" y="296" width="95" height="42" fill="#F8FAFC" stroke={getStroke('2f-print', '#1E293B')} strokeWidth={getStrokeWidth('2f-print')} />
            <text x="792" y="321" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">印刷室・給湯室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-staff', '全日制職員室 (2F)', 792, 403)}>
            <rect x="745" y="338" width="95" height="130" fill="#FFFFFF" stroke={getStroke('2f-staff', '#1E293B')} strokeWidth={getStrokeWidth('2f-staff')} />
            <text x="792" y="407" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">全日制職員室</text>
          </g>

          {/* 南東エリア：多目的ホール（実線のみ・左上廊下と直結） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-multihall', '多目的ホール (2F)', 704, 532)}>
            {/* 東側廊下の先：右上は円弧、左下は内側に曲がる壁。破線は外側の円形部分 */}
            <circle cx="694" cy="540" r="44" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 5" />
            <path d="M 668 505 C 690 480 735 482 735 515 L 735 558 Q 733 572 726 580 Q 696 572 683 552 L 677 550 Q 668 532 668 505 Z" fill="#FFFBEB" stroke={getStroke('2f-multihall', '#D97706')} strokeWidth={getStrokeWidth('2f-multihall')} />
            <text x="707" y="524" fill="#92400E" fontSize="10" fontWeight="900" textAnchor="middle">多目的</text>
            <text x="707" y="538" fill="#92400E" fontSize="10" fontWeight="900" textAnchor="middle">ホール</text>
          </g>

          {/* 南東エリア：研修準備室・男子便所・女子便所（比率 42 : 25 : 25） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-training-prep', '研修準備室 (2F)', 772, 527)}>
            <rect x="735" y="506" width="60" height="42" fill="#F8FAFC" stroke={getStroke('2f-training-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-training-prep')} />
            <text x="765" y="531" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">研修準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-wc-m', '男子便所 (2F)', 772, 560.5)}>
            <rect x="735" y="548" width="60" height="25" fill="#EFF6FF" stroke={getStroke('2f-wc-m', '#1E293B')} strokeWidth={getStrokeWidth('2f-wc-m')} />
            <text x="765" y="564" fill="#1E3A8A" fontSize="8" fontWeight="800" textAnchor="middle">男子便所</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-wc-f', '女子便所 (2F)', 772, 585.5)}>
            <rect x="735" y="573" width="60" height="25" fill="#FDF2F8" stroke={getStroke('2f-wc-f', '#1E293B')} strokeWidth={getStrokeWidth('2f-wc-f')} />
            <text x="765" y="589" fill="#831843" fontSize="8" fontWeight="800" textAnchor="middle">女子便所</text>
          </g>

          {/* 南東エリア：研修室・物品庫 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-training', '研修室 (2F)', 866, 552)}>
            <rect x="815" y="506" width="102" height="92" fill="#FFFFFF" stroke={getStroke('2f-training', '#1E293B')} strokeWidth={getStrokeWidth('2f-training')} />
            <text x="866" y="556" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">研修室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-storage', '物品庫 (2F)', 931, 552)}>
            <rect x="917" y="506" width="28" height="92" fill="#F8FAFC" stroke={getStroke('2f-storage', '#1E293B')} strokeWidth={getStrokeWidth('2f-storage')} />
            <text x="931" y="546" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">物品</text>
            <text x="931" y="559" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">庫</text>
          </g>

          {/* 南東エリア：談話コーナー・吹抜・湾曲階段 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-lounge', '談話コーナー (2F)', 786, 622)}>
            <path
              d="M 795 598 H 750 A 74 58 0 0 0 898 598 H 815"
              fill="#FEF9C3"
              stroke={getStroke('2f-lounge', '#1E293B')}
              strokeWidth={getStrokeWidth('2f-lounge')}
            />
            <text x="786" y="616" fill="#334155" fontSize="7.5" fontWeight="800" textAnchor="middle">談話</text>
            <text x="786" y="627" fill="#334155" fontSize="7.5" fontWeight="800" textAnchor="middle">コーナー</text>
          </g>
          <g pointerEvents="none">
            <path
              d="M 815 642.5 L 815 655.6 A 74 58 0 0 0 896.9 608 L 883.5 608 A 61 45 0 0 1 815 642.5 Z"
              fill="#E2E8F0"
              stroke="#475569"
              strokeWidth="1.4"
            />
            <path
              d="M 815 608 L 883.5 608 A 61 45 0 0 1 815 642.5 Z"
              fill="#F8FAFC"
              stroke="#475569"
              strokeWidth="1.4"
            />
            <line x1="815" y1="608" x2="815" y2="655.6" stroke="#1E293B" strokeWidth="1.4" />
            <line x1="826.1" y1="643.0" x2="826.6" y2="656.0" stroke="#475569" strokeWidth="1" />
            <line x1="836.7" y1="642.0" x2="839.4" y2="654.7" stroke="#475569" strokeWidth="1" />
            <line x1="846.9" y1="639.7" x2="851.7" y2="651.8" stroke="#475569" strokeWidth="1" />
            <line x1="856.3" y1="636.2" x2="863.2" y2="647.2" stroke="#475569" strokeWidth="1" />
            <line x1="864.8" y1="631.4" x2="873.5" y2="641.1" stroke="#475569" strokeWidth="1" />
            <line x1="872.1" y1="625.7" x2="882.3" y2="633.7" stroke="#475569" strokeWidth="1" />
            <line x1="877.9" y1="619.1" x2="889.3" y2="625.2" stroke="#475569" strokeWidth="1" />
            <line x1="881.7" y1="612.7" x2="894.0" y2="616.9" stroke="#475569" strokeWidth="1" />
            <text x="841" y="625" fill="#475569" fontSize="8.5" fontWeight="800" textAnchor="middle">吹抜</text>
          </g>
          
          {/* ★ 2F 全教室の入口マーク（最前面に一括描画） */}
          <DoorMark x={220} y={135} orientation="v" />
          <DoorMark x={220} y={174} orientation="v" />
          <DoorMark x={220} y={210} orientation="v" />
          <DoorMark x={277} y={152} />
          <DoorMark x={371} y={152} />
          <DoorMark x={485} y={152} />
          <DoorMark x={555} y={152} />
          <DoorMark x={642} y={152} />
          <DoorMark x={705} y={152} />
          <DoorMark x={767} y={152} />
          <DoorMark x={820} y={135} orientation="v" />
          <DoorMark x={820} y={174} orientation="v" />
          <DoorMark x={820} y={210} orientation="v" />
          <DoorMark x={295} y={273} orientation="v" />
          <DoorMark x={295} y={334} orientation="v" />
          <DoorMark x={295} y={402} orientation="v" />
          <DoorMark x={327} y={269} orientation="v" />
          <DoorMark x={327} y={394} orientation="v" />
          <DoorMark x={520} y={434} />
          <DoorMark x={520} y={466} />
          <DoorMark x={713} y={264} orientation="v" />
          <DoorMark x={713} y={336} orientation="v" />
          <DoorMark x={713} y={406} orientation="v" />
          <DoorMark x={745} y={266} orientation="v" />
          <DoorMark x={745} y={403} orientation="v" />
          <DoorMark x={723} y={540} orientation="v" />
          <DoorMark x={795} y={536} orientation="v" />
          <DoorMark x={795} y={560} orientation="v" />
          <DoorMark x={795} y={584} orientation="v" />
          <DoorMark x={815} y={552} orientation="v" />
        </g>
      )}

      {/* ==================== 3F LAYOUT ==================== */}
      {floor === 3 && (
        <g>
          {/* 廊下（2層描画：全階共通軸 x=295 / x=713） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="220" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="798" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="220" y="152" width="600" height="32" fill="#FEF9C3" />
            <rect x="295" y="152" width="32" height="295" fill="#FEF9C3" />
            <rect x="713" y="152" width="32" height="295" fill="#FEF9C3" />
            <rect x="295" y="416" width="450" height="30" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="220" y="88" width="22" height="110" />
            <rect x="798" y="88" width="22" height="110" />
            <rect x="220" y="152" width="600" height="32" />
            <rect x="295" y="152" width="32" height="295" />
            <rect x="713" y="152" width="32" height="295" />
            <rect x="295" y="416" width="450" height="30" />
          </g>

          {showFacilities && (
            <>
              {/* 北側階段・トイレ（1F〜5F 全階共通座標） */}
              <FacilityIcons stairX={268} stairY={204} wcX={365} wcY={204} label="西階段" />
              <FacilityIcons stairX={772} stairY={204} wcX={675} wcY={204} label="東階段" />
              {/* 南側階段2つ（1F〜3F 共通座標） */}
              {[352, 688].map((sx) => (
                <g key={sx} transform={`translate(${sx === 352 ? 248 : 785}, ${sx === 352 ? 490 : 496})`} pointerEvents="none">
                  <rect x="-18" y="-13" width="36" height="26" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                  <line x1="-11" y1="-6" x2="11" y2="-6" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="-2" x2="11" y2="-2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="2" x2="11" y2="2" stroke="#0369A1" strokeWidth="1.2" />
                  <line x1="-11" y1="6" x2="11" y2="6" stroke="#0369A1" strokeWidth="1.2" />
                  <text x="0" y="21" fill="#0369A1" fontSize="7.5" fontWeight="900" textAnchor="middle">南階段</text>
                </g>
              ))}
            </>
          )}

          {/* 左端 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-8', '3F8', 175, 118)}>
            <rect x="130" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('3f-8', '#1E293B')} strokeWidth={getStrokeWidth('3f-8')} />
            <text x="175" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F8</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-multiB', '多目的教室3B (3F)', 175, 194)}>
            <rect x="130" y="156" width="90" height="76" fill="#F8FAFC" stroke={getStroke('3f-multiB', '#1E293B')} strokeWidth={getStrokeWidth('3f-multiB')} />
            <text x="175" y="198" fill="#334155" fontSize="10.5" fontWeight="900" textAnchor="middle">多目的教室3B</text>
          </g>

          {/* 北側教室 */}
          {[
            { label: '3F7', isHall: false },
            { label: '3F6', isHall: false },
            { label: '3F5', isHall: false },
            { label: '3Fホール', isHall: true },
            { label: '3F4', isHall: false },
            { label: '3F3', isHall: false },
            { label: '3F2', isHall: false }
          ].map((item, idx) => {
            const x = 242 + idx * 79.4;
            const roomId = `3f-top-${idx}`;
            return (
              <g
                key={item.label}
                className="cursor-pointer"
                onClick={(e) => handleRoomClick(e, roomId, item.label, x + 39.7, 118)}
              >
                <rect
                  x={x}
                  y="84"
                  width="77.4"
                  height="68"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={getStroke(roomId, item.isHall ? '#D97706' : '#1E293B')}
                  strokeWidth={getStrokeWidth(roomId)}
                />
                <text x={x + 39.7} y="122" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          {/* 右端 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-1', '3F1', 865, 118)}>
            <rect x="820" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('3f-1', '#1E293B')} strokeWidth={getStrokeWidth('3f-1')} />
            <text x="865" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F1</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-teiji-lib', '(定時制)図書室 (3F)', 865, 194)}>
            <rect x="820" y="156" width="90" height="76" fill="#EFF6FF" stroke={getStroke('3f-teiji-lib', '#2563EB')} strokeWidth={getStrokeWidth('3f-teiji-lib')} />
            <text x="865" y="192" fill="#1E3A8A" fontSize="9.5" fontWeight="900" textAnchor="middle">(定時制)</text>
            <text x="865" y="206" fill="#1E3A8A" fontSize="10.5" fontWeight="900" textAnchor="middle">図書室</text>
          </g>

          {/* 西縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-cook', '調理教室 (3F)', 248, 286)}>
            <rect x="200" y="236" width="95" height="100" fill="#FFFFFF" stroke={getStroke('3f-cook', '#1E293B')} strokeWidth={getStrokeWidth('3f-cook')} />
            <text x="248" y="290" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">調理教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-cook-prep', '被服調理準備室 (3F)', 248, 356)}>
            <rect x="200" y="336" width="95" height="40" fill="#F8FAFC" stroke={getStroke('3f-cook-prep', '#1E293B')} strokeWidth={getStrokeWidth('3f-cook-prep')} />
            <text x="248" y="360" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">被服調理準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-sewing', '被服教室 (3F)', 248, 424)}>
            <rect x="200" y="376" width="95" height="96" fill="#FFFFFF" stroke={getStroke('3f-sewing', '#1E293B')} strokeWidth={getStrokeWidth('3f-sewing')} />
            <text x="248" y="428" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">被服教室</text>
          </g>

          {/* 第1視聴覚室・音楽教室 */}
          {/* 南廊下の段差 */}
          <path d="M 342 406 v 30 M 347 406 v 30 M 352 406 v 30 M 357 406 v 30 M 362 406 v 30" stroke="#64748B" strokeWidth="1.5" fill="none" />
          <path d="M 678 406 v 30 M 683 406 v 30 M 688 406 v 30 M 693 406 v 30 M 698 406 v 30" stroke="#64748B" strokeWidth="1.5" fill="none" />
          {/* 中庭側のテラス */}
          <rect x="335" y="224" width="50" height="168" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="360" y="312" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">テラス</text>
          <rect x="655" y="224" width="50" height="168" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="680" y="312" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">テラス</text>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-av1', '第1視聴覚室 (3F)', 520, 362)}>
            <polygon points="490,320 550,320 584,348 596,372 564,404 476,404 444,372 456,348" fill="#EFF6FF" stroke={getStroke('3f-av1', '#2563EB')} strokeWidth={getStrokeWidth('3f-av1')} />
            <circle cx="490" cy="320" r="4" fill="#0F172A" />
            <circle cx="550" cy="320" r="4" fill="#0F172A" />
            <circle cx="584" cy="348" r="4" fill="#0F172A" />
            <circle cx="596" cy="372" r="4" fill="#0F172A" />
            <circle cx="564" cy="404" r="4" fill="#0F172A" />
            <circle cx="476" cy="404" r="4" fill="#0F172A" />
            <circle cx="444" cy="372" r="4" fill="#0F172A" />
            <circle cx="456" cy="348" r="4" fill="#0F172A" />
            <text x="520" y="367" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-music', '音楽教室 (3F)', 520, 502)}>
            <polygon points="490,460 550,460 584,488 596,512 564,544 476,544 444,512 456,488" fill="#FDF2F8" stroke={getStroke('3f-music', '#DB2777')} strokeWidth={getStrokeWidth('3f-music')} />
            <circle cx="490" cy="460" r="4" fill="#0F172A" />
            <circle cx="550" cy="460" r="4" fill="#0F172A" />
            <circle cx="584" cy="488" r="4" fill="#0F172A" />
            <circle cx="596" cy="512" r="4" fill="#0F172A" />
            <circle cx="564" cy="544" r="4" fill="#0F172A" />
            <circle cx="476" cy="544" r="4" fill="#0F172A" />
            <circle cx="444" cy="512" r="4" fill="#0F172A" />
            <circle cx="456" cy="488" r="4" fill="#0F172A" />
            <text x="520" y="507" fill="#831843" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>
          </g>

          {/* 東縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-consult', '個人相談室 (3F)', 792, 256)}>
            <rect x="745" y="236" width="95" height="40" fill="#FFFFFF" stroke={getStroke('3f-consult', '#1E293B')} strokeWidth={getStrokeWidth('3f-consult')} />
            <text x="792" y="260" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">個人相談室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-teiji-staff', '定時制職員室 (3F)', 792, 304)}>
            <rect x="745" y="276" width="95" height="56" fill="#FFFFFF" stroke={getStroke('3f-teiji-staff', '#1E293B')} strokeWidth={getStrokeWidth('3f-teiji-staff')} />
            <text x="792" y="308" fill="#0F172A" fontSize="10.5" fontWeight="900" textAnchor="middle">定時制職員室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-utility', 'ロッカー・給湯・印刷室 (3F)', 792, 350)}>
            <rect x="745" y="332" width="95" height="36" fill="#F8FAFC" stroke={getStroke('3f-utility', '#1E293B')} strokeWidth={getStrokeWidth('3f-utility')} />
            <text x="792" y="354" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">ロッカー・給湯・印刷</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-social', '社会科教室 (3F)', 792, 404)}>
            <rect x="745" y="368" width="95" height="72" fill="#FFFFFF" stroke={getStroke('3f-social', '#1E293B')} strokeWidth={getStrokeWidth('3f-social')} />
            <text x="792" y="408" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">社会科教室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-social-prep', '社会科準備室 (3F)', 792, 460)}>
            <rect x="745" y="440" width="95" height="40" fill="#F8FAFC" stroke={getStroke('3f-social-prep', '#1E293B')} strokeWidth={getStrokeWidth('3f-social-prep')} />
            <text x="792" y="464" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">社会科準備室</text>
          </g>

          {/* ★ 3F 全教室の入口マーク（最前面に一括描画） */}
          <DoorMark x={220} y={135} orientation="v" />
          <DoorMark x={220} y={175} orientation="v" />
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <DoorMark key={idx} x={242 + idx * 79.4 + 39.7} y={152} />
          ))}
          <DoorMark x={820} y={135} orientation="v" />
          <DoorMark x={820} y={175} orientation="v" />
          <DoorMark x={295} y={286} orientation="v" />
          <DoorMark x={295} y={356} orientation="v" />
          <DoorMark x={295} y={424} orientation="v" />
          <DoorMark x={520} y={404} />
          <DoorMark x={520} y={460} />
          <DoorMark x={745} y={256} orientation="v" />
          <DoorMark x={745} y={304} orientation="v" />
          <DoorMark x={745} y={404} orientation="v" />
          <DoorMark x={745} y={460} orientation="v" />
        </g>
      )}

      {/* ==================== 4F & 5F LAYOUT ==================== */}
      {(floor === 4 || floor === 5) && (
        <g>
          {/* 廊下（2層描画） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="220" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="798" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="220" y="152" width="600" height="32" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="220" y="88" width="22" height="110" />
            <rect x="798" y="88" width="22" height="110" />
            <rect x="220" y="152" width="600" height="32" />
          </g>

          {showFacilities && (
            <>
              <FacilityIcons stairX={268} stairY={204} wcX={365} wcY={204} label="西階段" />
              <FacilityIcons stairX={772} stairY={204} wcX={675} wcY={204} label="東階段" />
            </>
          )}

          {/* 左端 */}
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-8`, floor === 4 ? '4F8' : '5F8', 175, 118)}
          >
            <rect x="130" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke(`${floor}f-8`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-8`)} />
            <text x="175" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '4F8' : '5F8'}
            </text>
          </g>
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-multiB`, floor === 4 ? '多目的教室4B' : '多目的教室5B', 175, 194)}
          >
            <rect x="130" y="156" width="90" height="76" fill="#F8FAFC" stroke={getStroke(`${floor}f-multiB`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-multiB`)} />
            <text x="175" y="198" fill="#334155" fontSize="10.5" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '多目的教室4B' : '多目的教室5B'}
            </text>
          </g>

          {/* 北側教室群 */}
          {[
            { label: `${floor}F7`, isHall: false },
            { label: `${floor}F6`, isHall: false },
            { label: `${floor}F5`, isHall: false },
            { label: `${floor}Fホール`, isHall: true },
            { label: `${floor}F4`, isHall: false },
            { label: `${floor}F3`, isHall: false },
            { label: `${floor}F2`, isHall: false }
          ].map((item, idx) => {
            const x = 242 + idx * 79.4;
            const roomId = `${floor}f-top-${idx}`;
            return (
              <g
                key={item.label}
                className="cursor-pointer"
                onClick={(e) => handleRoomClick(e, roomId, item.label, x + 39.7, 118)}
              >
                <rect
                  x={x}
                  y="84"
                  width="77.4"
                  height="68"
                  fill={item.isHall ? '#FFFBEB' : '#FFFFFF'}
                  stroke={getStroke(roomId, item.isHall ? '#D97706' : '#1E293B')}
                  strokeWidth={getStrokeWidth(roomId)}
                />
                <text x={x + 39.7} y="122" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}

          {/* 右端 */}
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-1`, floor === 4 ? '4F1' : '5F1', 865, 118)}
          >
            <rect x="820" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke(`${floor}f-1`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-1`)} />
            <text x="865" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '4F1' : '5F1'}
            </text>
          </g>
          <g
            className="cursor-pointer"
            onClick={(e) =>
              handleRoomClick(
                e,
                `${floor}f-bottomR`,
                floor === 4 ? '第2視聴覚室 (4F)' : '多目的教室5A (5F)',
                865,
                194
              )
            }
          >
            <rect
              x="820"
              y="156"
              width="90"
              height="76"
              fill={floor === 4 ? '#EFF6FF' : '#F8FAFC'}
              stroke={getStroke(`${floor}f-bottomR`, floor === 4 ? '#2563EB' : '#1E293B')}
              strokeWidth={getStrokeWidth(`${floor}f-bottomR`)}
            />
            <text
              x="865"
              y="198"
              fill={floor === 4 ? '#1E3A8A' : '#334155'}
              fontSize="10.5"
              fontWeight="900"
              textAnchor="middle"
            >
              {floor === 4 ? '第2視聴覚室' : '多目的教室5A'}
            </text>
          </g>

          {/* ★ 4F/5F 全教室の入口マーク（最前面に一括描画） */}
          <DoorMark x={220} y={135} orientation="v" />
          <DoorMark x={220} y={175} orientation="v" />
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <DoorMark key={idx} x={242 + idx * 79.4 + 39.7} y={152} />
          ))}
          <DoorMark x={820} y={135} orientation="v" />
          <DoorMark x={820} y={175} orientation="v" />
        </g>
      )}
    </g>
  );
};
