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
  if (text.includes('5F8') || text.includes('5-8')) return { floor: 5, coords: toNorm(175, 100) };
  if (text.includes('多目的5B') || text.includes('多目的教室5B')) return { floor: 5, coords: toNorm(175, 178) };
  if (text.includes('5F7') || text.includes('5-7')) return { floor: 5, coords: toNorm(280, 105) };
  if (text.includes('5F6') || text.includes('5-6')) return { floor: 5, coords: toNorm(360, 105) };
  if (text.includes('5F5') || text.includes('5-5')) return { floor: 5, coords: toNorm(440, 105) };
  if (text.includes('5Fホール') || text.includes('5階ホール')) return { floor: 5, coords: toNorm(520, 100) };
  if (text.includes('5F4') || text.includes('5-4')) return { floor: 5, coords: toNorm(600, 105) };
  if (text.includes('5F3') || text.includes('5-3')) return { floor: 5, coords: toNorm(680, 105) };
  if (text.includes('5F2') || text.includes('5-2')) return { floor: 5, coords: toNorm(760, 105) };
  if (text.includes('5F1') || text.includes('5-1')) return { floor: 5, coords: toNorm(865, 100) };
  if (text.includes('多目的5A') || text.includes('多目的教室5A')) return { floor: 5, coords: toNorm(865, 178) };

  // --- 4F ---
  if (text.includes('4F8') || text.includes('4-8')) return { floor: 4, coords: toNorm(175, 100) };
  if (text.includes('多目的4B') || text.includes('多目的教室4B')) return { floor: 4, coords: toNorm(175, 178) };
  if (text.includes('4F7') || text.includes('4-7')) return { floor: 4, coords: toNorm(280, 105) };
  if (text.includes('4F6') || text.includes('4-6')) return { floor: 4, coords: toNorm(360, 105) };
  if (text.includes('4F5') || text.includes('4-5')) return { floor: 4, coords: toNorm(440, 105) };
  if (text.includes('4Fホール') || text.includes('4階ホール')) return { floor: 4, coords: toNorm(520, 100) };
  if (text.includes('4F4') || text.includes('4-4')) return { floor: 4, coords: toNorm(600, 105) };
  if (text.includes('4F3') || text.includes('4-3')) return { floor: 4, coords: toNorm(680, 105) };
  if (text.includes('4F2') || text.includes('4-2')) return { floor: 4, coords: toNorm(760, 105) };
  if (text.includes('4F1') || text.includes('4-1')) return { floor: 4, coords: toNorm(865, 100) };
  if (text.includes('第2視聴覚') || text.includes('第二視聴覚')) return { floor: 4, coords: toNorm(865, 178) };

  // --- 3F ---
  if (text.includes('3F8') || text.includes('3-8')) return { floor: 3, coords: toNorm(175, 100) };
  if (text.includes('多目的3B') || text.includes('多目的教室3B')) return { floor: 3, coords: toNorm(175, 178) };
  if (text.includes('3F7') || text.includes('3-7')) return { floor: 3, coords: toNorm(280, 105) };
  if (text.includes('3F6') || text.includes('3-6')) return { floor: 3, coords: toNorm(360, 105) };
  if (text.includes('3F5') || text.includes('3-5')) return { floor: 3, coords: toNorm(440, 105) };
  if (text.includes('3Fホール') || text.includes('3階ホール')) return { floor: 3, coords: toNorm(520, 100) };
  if (text.includes('3F4') || text.includes('3-4')) return { floor: 3, coords: toNorm(600, 105) };
  if (text.includes('3F3') || text.includes('3-3')) return { floor: 3, coords: toNorm(680, 105) };
  if (text.includes('3F2') || text.includes('3-2')) return { floor: 3, coords: toNorm(760, 105) };
  if (text.includes('3F1') || text.includes('3-1')) return { floor: 3, coords: toNorm(865, 100) };
  if (text.includes('定時制図書')) return { floor: 3, coords: toNorm(865, 178) };
  if (text.includes('調理')) return { floor: 3, coords: toNorm(248, 286) };
  if (text.includes('被服')) return { floor: 3, coords: toNorm(248, 424) };
  if (text.includes('視聴覚')) return { floor: 3, coords: toNorm(520, 362) };
  if (text.includes('音楽')) return { floor: 3, coords: toNorm(520, 502) };
  if (text.includes('社会')) return { floor: 3, coords: toNorm(792, 404) };

  // --- 2F ---
  if (text.includes('生徒会')) return { floor: 2, coords: toNorm(175, 100) };
  if (text.includes('放送')) return { floor: 2, coords: toNorm(175, 200) };
  if (text.includes('作法')) return { floor: 2, coords: toNorm(368, 105) };
  if (text.includes('2Fホール') || text.includes('2階ホール')) return { floor: 2, coords: toNorm(520, 108) };
  if (text.includes('会議室A')) return { floor: 2, coords: toNorm(646, 105) };
  if (text.includes('会議室B')) return { floor: 2, coords: toNorm(714, 105) };
  if (text.includes('会議室C')) return { floor: 2, coords: toNorm(778, 105) };
  if (text.includes('学習室')) return { floor: 2, coords: toNorm(865, 100) };
  if (text.includes('面談室')) return { floor: 2, coords: toNorm(865, 210) };
  if (text.includes('化学')) return { floor: 2, coords: toNorm(255, 278) };
  if (text.includes('生物')) return { floor: 2, coords: toNorm(255, 422) };
  if (text.includes('物理')) return { floor: 2, coords: toNorm(378, 272) };
  if (text.includes('地学')) return { floor: 2, coords: toNorm(378, 412) };
  if (text.includes('理科講義')) return { floor: 2, coords: toNorm(520, 342) };
  if (text.includes('英語')) return { floor: 2, coords: toNorm(520, 458) };
  if (text.includes('情報')) return { floor: 2, coords: toNorm(662, 352) };
  if (text.includes('多目的ホール')) return { floor: 2, coords: toNorm(755, 520) };
  if (text.includes('研修室')) return { floor: 2, coords: toNorm(875, 550) };

  // --- 1F ---
  if (text.includes('第2体育館') || text.includes('第二体育館')) return { floor: 1, coords: toNorm(96, 110) };
  if (text.includes('格技') || text.includes('柔剣道')) return { floor: 1, coords: toNorm(96, 224) };
  if (text.includes('第1体育館') || text.includes('第一体育館') || text.includes('体育館') || text.includes('ステージ')) {
    return { floor: 1, coords: toNorm(115, 375) };
  }
  if (text.includes('書道')) return { floor: 1, coords: toNorm(342, 105) };
  if (text.includes('売店')) return { floor: 1, coords: toNorm(440, 105) };
  if (text.includes('1Fホール') || text.includes('1階ホール')) return { floor: 1, coords: toNorm(530, 102) };
  if (text.includes('生徒玄関') || text.includes('玄関')) return { floor: 1, coords: toNorm(530, 200) };
  if (text.includes('工芸')) return { floor: 1, coords: toNorm(695, 105) };
  if (text.includes('美術')) return { floor: 1, coords: toNorm(865, 105) };
  if (text.includes('図書')) return { floor: 1, coords: toNorm(375, 330) };
  if (
    text.includes('ドーム') ||
    text.includes('ロータリー') ||
    text.includes('屋台') ||
    text.includes('前庭') ||
    text.includes('屋外')
  ) {
    return { floor: 1, coords: toNorm(530, 395) };
  }
  if (text.includes('食堂')) return { floor: 1, coords: toNorm(725, 534) };
  if (text.includes('資料展示')) return { floor: 1, coords: toNorm(892, 545) };

  return null;
};

// 教室入口マーク（白フチ＋オレンジドアで壁枠線の上にくっきり浮かび上がらせる）
const DoorMark: React.FC<{ x: number; y: number; orientation?: 'h' | 'v' }> = ({
  x,
  y,
  orientation = 'h'
}) =>
  orientation === 'h' ? (
    <g>
      <rect x={x - 9} y={y - 5} width="18" height="10" rx="3" fill="#FFFFFF" />
      <rect x={x - 7.5} y={y - 3.5} width="15" height="7" rx="2" fill="#F97316" />
    </g>
  ) : (
    <g>
      <rect x={x - 5} y={y - 9} width="10" height="18" rx="3" fill="#FFFFFF" />
      <rect x={x - 3.5} y={y - 7.5} width="7" height="15" rx="2" fill="#F97316" />
    </g>
  );

// 凡例と統一デザインの階段・女子トイレ・男子トイレアイコン
const FacilityIcons: React.FC<{
  stairX: number;
  stairY: number;
  wcX: number;
  wcY: number;
  label?: string;
}> = ({ stairX, stairY, wcX, wcY, label }) => (
  <g>
    {/* 階段アイコン（凡例と同じ縦3本線＋枠） */}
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

    {/* 女子・男子トイレペア（凡例と同じピンク枠「女」・青枠「男」） */}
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
          {/* 屋外エリア（ドーム下広場） */}
          <rect x="425" y="272" width="210" height="260" rx="22" fill="#F0FDF4" stroke="#86EFAC" strokeDasharray="6 4" strokeWidth="1.5" />
          <text x="530" y="290" fill="#15803D" fontSize="9.5" fontWeight="800" textAnchor="middle">屋外広場</text>

          {/* 体育館連絡廊下（2枚目画像通り：北廊下から西へ延び、第2体育館・柔剣道場・第1体育館を繋ぐ） */}
          <rect x="155" y="152" width="665" height="28" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="155" y="140" width="25" height="166" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* 校舎内左右縦廊下・中央生徒玄関連絡路 */}
          <rect x="303" y="152" width="30" height="398" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="728" y="152" width="30" height="398" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="495" y="152" width="70" height="34" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* 階段・男女トイレマーク（showFacilities連動） */}
          {showFacilities && (
            <>
              <FacilityIcons stairX={278} stairY={198} wcX={362} wcY={198} label="西階段" />
              <FacilityIcons stairX={782} stairY={198} wcX={696} wcY={198} label="東階段" />
            </>
          )}

          {/* 1Fホールと階段下の「生徒玄関」（半円弧構造再現・唯一の校舎出入口） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-entrance', '生徒玄関 (1F出入口)', 530, 218)}>
            <path
              d="M 435 184 H 625 V 206 A 95 48 0 0 1 435 206 Z"
              fill="#FFEDD5"
              stroke={getStroke('1f-entrance', '#EA580C')}
              strokeWidth={getStrokeWidth('1f-entrance', 2.4)}
            />
            {/* 原図の円弧上の柱ドット */}
            <circle cx="462" cy="226" r="3" fill="#9A3412" />
            <circle cx="494" cy="240" r="3" fill="#9A3412" />
            <circle cx="530" cy="245" r="3" fill="#9A3412" />
            <circle cx="566" cy="240" r="3" fill="#9A3412" />
            <circle cx="598" cy="226" r="3" fill="#9A3412" />
            <text x="530" y="206" fill="#9A3412" fontSize="12.5" fontWeight="900" textAnchor="middle">生徒玄関</text>
            <text x="530" y="221" fill="#C2410C" fontSize="8.5" fontWeight="800" textAnchor="middle">▲ ドーム下からの入館口</text>
            <DoorMark x={530} y={184} />
            <DoorMark x={530} y={252} />
          </g>

          {/* 第2体育館・柔剣道場・第1体育館（連絡廊下で校舎と接続） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym2', '第2体育館 (1F)', 96, 136)}>
            <rect x="38" y="82" width="117" height="108" fill="#FFFFFF" stroke={getStroke('1f-gym2', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym2')} />
            <text x="96" y="140" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">第2体育館</text>
            <DoorMark x={155} y={155} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-budo', '柔剣道場 (1F)', 96, 248)}>
            <rect x="38" y="216" width="117" height="64" fill="#FFFFFF" stroke={getStroke('1f-budo', '#1E293B')} strokeWidth={getStrokeWidth('1f-budo')} />
            <text x="96" y="252" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">柔剣道場</text>
            <DoorMark x={155} y={248} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-gym1', '第1体育館 (1F)', 109, 416)}>
            <rect x="38" y="306" width="142" height="220" fill="#FFFFFF" stroke={getStroke('1f-gym1', '#1E293B')} strokeWidth={getStrokeWidth('1f-gym1')} />
            <text x="115" y="420" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">第1体育館</text>
            <DoorMark x={167} y={306} />
          </g>

          {/* 北側教室群 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pe', '体育職員室 (1F)', 255, 118)}>
            <rect x="215" y="84" width="80" height="68" fill="#FFFFFF" stroke={getStroke('1f-pe', '#1E293B')} strokeWidth={getStrokeWidth('1f-pe')} />
            <text x="255" y="122" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">体育職員室</text>
            <DoorMark x={255} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo', '書道教室 (1F)', 342, 118)}>
            <rect x="295" y="84" width="95" height="68" fill="#FFFFFF" stroke={getStroke('1f-shodo', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo')} />
            <text x="342" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">書道教室</text>
            <DoorMark x={342} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shodo-prep', '書道準備室 (1F)', 406, 118)}>
            <rect x="390" y="84" width="32" height="68" fill="#F8FAFC" stroke={getStroke('1f-shodo-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-shodo-prep')} />
            <text x="406" y="114" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">書道</text>
            <text x="406" y="126" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">準備</text>
            <DoorMark x={406} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-shop', '売店 (1F)', 440, 118)}>
            <rect x="422" y="84" width="36" height="68" fill="#FEF3C7" stroke={getStroke('1f-shop', '#D97706')} strokeWidth={getStrokeWidth('1f-shop')} />
            <text x="440" y="122" fill="#92400E" fontSize="10" fontWeight="900" textAnchor="middle">売店</text>
            <DoorMark x={440} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-hall', '1F ホール', 530, 122)}>
            <path d="M 458 152 A 72 68 0 0 1 602 152 Z" fill="#FFFBEB" stroke={getStroke('1f-hall', '#D97706')} strokeWidth={getStrokeWidth('1f-hall')} />
            <circle cx="502" cy="136" r="3.5" fill="#0F172A" />
            <circle cx="558" cy="136" r="3.5" fill="#0F172A" />
            <text x="530" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">1F ホール</text>
            <DoorMark x={500} y={152} />
            <DoorMark x={560} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei-prep', '工芸準備室 (1F)', 622, 118)}>
            <rect x="602" y="84" width="40" height="68" fill="#F8FAFC" stroke={getStroke('1f-kogei-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei-prep')} />
            <text x="622" y="114" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">工芸</text>
            <text x="622" y="126" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">準備</text>
            <DoorMark x={622} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-kogei', '工芸教室 (1F)', 695, 118)}>
            <rect x="642" y="84" width="106" height="68" fill="#FFFFFF" stroke={getStroke('1f-kogei', '#1E293B')} strokeWidth={getStrokeWidth('1f-kogei')} />
            <text x="695" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">工芸教室</text>
            <DoorMark x={695} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art', '美術教室 (1F)', 855, 120)}>
            <rect x="815" y="84" width="80" height="72" fill="#FFFFFF" stroke={getStroke('1f-art', '#1E293B')} strokeWidth={getStrokeWidth('1f-art')} />
            <text x="855" y="124" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">美術教室</text>
            <DoorMark x={815} y={142} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-art-prep', '美術準備室 (1F)', 855, 184)}>
            <rect x="815" y="156" width="80" height="56" fill="#F8FAFC" stroke={getStroke('1f-art-prep', '#1E293B')} strokeWidth={getStrokeWidth('1f-art-prep')} />
            <text x="855" y="188" fill="#334155" fontSize="10" fontWeight="800" textAnchor="middle">美術準備室</text>
            <DoorMark x={815} y={172} orientation="v" />
          </g>

          {/* 西外側縦棟：教材室B・定時制スタッフ室・全日制クラブ室・ボイラー室・水槽室・電気室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-matB', '教材室B (1F)', 204, 198)}>
            <rect x="186" y="180" width="36" height="40" fill="#F8FAFC" stroke={getStroke('1f-matB', '#1E293B')} strokeWidth={getStrokeWidth('1f-matB')} />
            <text x="204" y="198" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">教材</text>
            <text x="204" y="209" fill="#334155" fontSize="8" fontWeight="800" textAnchor="middle">室B</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-teiji-staff', '定時制スタッフ室 (1F)', 240, 198)}>
            <rect x="222" y="180" width="38" height="40" fill="#FFFFFF" stroke={getStroke('1f-teiji-staff', '#1E293B')} strokeWidth={getStrokeWidth('1f-teiji-staff')} />
            <text x="241" y="198" fill="#0F172A" fontSize="7.5" fontWeight="800" textAnchor="middle">定時制</text>
            <text x="241" y="209" fill="#0F172A" fontSize="7.5" fontWeight="800" textAnchor="middle">スタッフ</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-club', '全日制クラブ室 (1F)', 265, 255)}>
            <rect x="228" y="220" width="75" height="72" fill="#FFFFFF" stroke={getStroke('1f-club', '#1E293B')} strokeWidth={getStrokeWidth('1f-club')} />
            <text x="265" y="260" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">全日制クラブ室</text>
            <DoorMark x={303} y={255} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-boiler', 'ボイラー室 (1F)', 265, 332)}>
            <rect x="228" y="292" width="75" height="80" fill="#FFFFFF" stroke={getStroke('1f-boiler', '#1E293B')} strokeWidth={getStrokeWidth('1f-boiler')} />
            <text x="265" y="336" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">ボイラー室</text>
            <DoorMark x={303} y={332} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-tank', '水槽室 (1F)', 265, 410)}>
            <rect x="228" y="372" width="75" height="76" fill="#FFFFFF" stroke={getStroke('1f-tank', '#1E293B')} strokeWidth={getStrokeWidth('1f-tank')} />
            <text x="265" y="414" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">水槽室</text>
            <DoorMark x={303} y={410} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-elec', '電気室 (1F)', 265, 486)}>
            <rect x="228" y="448" width="75" height="76" fill="#FFFFFF" stroke={getStroke('1f-elec', '#1E293B')} strokeWidth={getStrokeWidth('1f-elec')} />
            <text x="265" y="490" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">電気室</text>
            <DoorMark x={303} y={486} orientation="v" />
          </g>

          {/* 西内側縦棟：書庫・司書室・図書室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib-stack', '書庫・司書室 (1F)', 375, 242)}>
            <rect x="333" y="220" width="84" height="45" fill="#F8FAFC" stroke={getStroke('1f-lib-stack', '#1E293B')} strokeWidth={getStrokeWidth('1f-lib-stack')} />
            <text x="375" y="246" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">書庫・司書室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-lib', '図書室 (1F)', 375, 392)}>
            <rect x="333" y="265" width="84" height="255" fill="#EFF6FF" stroke={getStroke('1f-lib', '#2563EB')} strokeWidth={getStrokeWidth('1f-lib')} />
            <text x="375" y="396" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">図書室</text>
            <DoorMark x={333} y={320} orientation="v" />
          </g>

          {/* ドーム下（屋外広場） */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-dome', 'ドーム下 (屋外)', 530, 412)}>
            <ellipse cx="530" cy="412" rx="76" ry="98" fill="#DCFCE7" stroke={getStroke('1f-dome', '#059669')} strokeWidth={getStrokeWidth('1f-dome')} />
            <text x="530" y="408" fill="#065F46" fontSize="13" fontWeight="900" textAnchor="middle">ドーム下</text>
            <text x="530" y="425" fill="#047857" fontSize="9.5" fontWeight="800" textAnchor="middle">(屋外広場)</text>
          </g>

          {/* 東内側縦棟：校長室・給湯室/書庫・事務室・職員玄関/休憩室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-principal', '校長室 (1F)', 686, 272)}>
            <rect x="645" y="225" width="83" height="95" fill="#FFFFFF" stroke={getStroke('1f-principal', '#1E293B')} strokeWidth={getStrokeWidth('1f-principal')} />
            <text x="686" y="276" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">校長室</text>
            <DoorMark x={728} y={272} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-pantry', '給湯室・書庫 (1F)', 686, 342)}>
            <rect x="645" y="320" width="83" height="45" fill="#F8FAFC" stroke={getStroke('1f-pantry', '#1E293B')} strokeWidth={getStrokeWidth('1f-pantry')} />
            <text x="686" y="346" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">給湯室・書庫</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-admin', '事務室 (1F)', 686, 415)}>
            <rect x="645" y="365" width="83" height="100" fill="#FFFFFF" stroke={getStroke('1f-admin', '#1E293B')} strokeWidth={getStrokeWidth('1f-admin')} />
            <text x="686" y="419" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">事務室</text>
            <DoorMark x={728} y={415} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-staff-ent', '職員玄関・休憩室 (1F)', 686, 495)}>
            <rect x="645" y="465" width="83" height="60" fill="#F8FAFC" stroke={getStroke('1f-staff-ent', '#1E293B')} strokeWidth={getStrokeWidth('1f-staff-ent')} />
            <text x="686" y="498" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">職員玄関・休憩室</text>
            <DoorMark x={728} y={495} orientation="v" />
          </g>

          {/* 東外側縦棟：相談室・保健室・カウンセラー室・会議室D・書庫・物品庫A */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-consult', '相談室 (1F)', 800, 248)}>
            <rect x="758" y="220" width="84" height="56" fill="#FFFFFF" stroke={getStroke('1f-consult', '#1E293B')} strokeWidth={getStrokeWidth('1f-consult')} />
            <text x="800" y="252" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">相談室</text>
            <DoorMark x={758} y={248} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-nurse', '保健室 (1F)', 800, 312)}>
            <rect x="758" y="276" width="84" height="72" fill="#FFFFFF" stroke={getStroke('1f-nurse', '#1E293B')} strokeWidth={getStrokeWidth('1f-nurse')} />
            <text x="800" y="316" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">保健室</text>
            <DoorMark x={758} y={312} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-counselor', 'カウンセラー室 (1F)', 800, 372)}>
            <rect x="758" y="348" width="84" height="48" fill="#FFFFFF" stroke={getStroke('1f-counselor', '#1E293B')} strokeWidth={getStrokeWidth('1f-counselor')} />
            <text x="800" y="376" fill="#0F172A" fontSize="9.5" fontWeight="800" textAnchor="middle">カウンセラー室</text>
            <DoorMark x={758} y={372} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-confD', '会議室D (1F)', 800, 424)}>
            <rect x="758" y="396" width="84" height="56" fill="#FFFFFF" stroke={getStroke('1f-confD', '#1E293B')} strokeWidth={getStrokeWidth('1f-confD')} />
            <text x="800" y="428" fill="#0F172A" fontSize="10.5" fontWeight="900" textAnchor="middle">会議室D</text>
            <DoorMark x={758} y={424} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-storeA', '書庫・物品庫A (1F)', 800, 488)}>
            <rect x="758" y="452" width="84" height="72" fill="#F8FAFC" stroke={getStroke('1f-storeA', '#1E293B')} strokeWidth={getStrokeWidth('1f-storeA')} />
            <text x="800" y="492" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">書庫・物品庫A</text>
            <DoorMark x={758} y={488} orientation="v" />
          </g>

          {/* 食堂・資料展示室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-cafeteria', '食堂・厨房 (1F)', 725, 568)}>
            <circle cx="725" cy="568" r="40" fill="#FFFBEB" stroke={getStroke('1f-cafeteria', '#D97706')} strokeWidth={getStrokeWidth('1f-cafeteria')} />
            <text x="725" y="572" fill="#92400E" fontSize="11" fontWeight="900" textAnchor="middle">食堂</text>
            <DoorMark x={725} y={528} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '1f-archive', '資料展示室 (1F)', 892, 577)}>
            <rect x="835" y="545" width="115" height="65" fill="#FFFFFF" stroke={getStroke('1f-archive', '#1E293B')} strokeWidth={getStrokeWidth('1f-archive')} />
            <text x="892" y="582" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">資料展示室</text>
            <DoorMark x={835} y={577} orientation="v" />
          </g>
          {/* 廊下（2層描画で交差点の仕切り線を消去） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="155" y="152" width="665" height="28" fill="#FEF9C3" />
            <rect x="155" y="140" width="25" height="166" fill="#FEF9C3" />
            <rect x="303" y="152" width="30" height="398" fill="#FEF9C3" />
            <rect x="728" y="152" width="30" height="398" fill="#FEF9C3" />
            <rect x="495" y="152" width="70" height="34" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="155" y="152" width="665" height="28" />
            <rect x="155" y="140" width="25" height="166" />
            <rect x="303" y="152" width="30" height="398" />
            <rect x="728" y="152" width="30" height="398" />
            <rect x="495" y="152" width="70" height="34" />
          </g>
        </g>
      )}

      {/* ==================== 2F LAYOUT ==================== */}
      {floor === 2 && (
        <g>
          <rect x="230" y="152" width="580" height="28" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="305" y="152" width="30" height="335" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="705" y="152" width="30" height="350" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="305" y="388" width="430" height="26" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {showFacilities && (
            <>
              <FacilityIcons stairX={278} stairY={198} wcX={362} wcY={198} label="西階段" />
              <FacilityIcons stairX={762} stairY={198} wcX={678} wcY={198} label="東階段" />
            </>
          )}

          {/* 西端突出棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-council', '全日制生徒会室 (2F)', 185, 118)}>
            <rect x="140" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('2f-council', '#1E293B')} strokeWidth={getStrokeWidth('2f-council')} />
            <text x="185" y="122" fill="#0F172A" fontSize="10" fontWeight="900" textAnchor="middle">全日制生徒会室</text>
            <DoorMark x={230} y={145} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-matD', '教材室D (2F)', 185, 174)}>
            <rect x="140" y="156" width="90" height="36" fill="#F8FAFC" stroke={getStroke('2f-matD', '#1E293B')} strokeWidth={getStrokeWidth('2f-matD')} />
            <text x="185" y="178" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">教材室D</text>
            <DoorMark x={230} y={170} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-broadcast', '放送室・調整室 (2F)', 185, 214)}>
            <rect x="140" y="192" width="90" height="44" fill="#FFFFFF" stroke={getStroke('2f-broadcast', '#1E293B')} strokeWidth={getStrokeWidth('2f-broadcast')} />
            <text x="185" y="218" fill="#0F172A" fontSize="9.5" fontWeight="900" textAnchor="middle">放送室・調整室</text>
            <DoorMark x={230} y={205} orientation="v" />
          </g>

          {/* 北側教室群 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-prep', '国語・数学準備室 (2F)', 268, 118)}>
            <rect x="230" y="84" width="76" height="68" fill="#F8FAFC" stroke={getStroke('2f-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-prep')} />
            <text x="268" y="114" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">国語・数学</text>
            <text x="268" y="128" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">準備室</text>
            <DoorMark x={268} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-saho', '作法室 (2F)', 368, 118)}>
            <rect x="306" y="84" width="124" height="68" fill="#FFFFFF" stroke={getStroke('2f-saho', '#1E293B')} strokeWidth={getStrokeWidth('2f-saho')} />
            <text x="368" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">作法室</text>
            <DoorMark x={368} y={152} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-hall', '2F ホール', 520, 122)}>
            <path d="M 430 152 A 90 68 0 0 1 610 152 Z" fill="#FFFBEB" stroke={getStroke('2f-hall', '#D97706')} strokeWidth={getStrokeWidth('2f-hall')} />
            <text x="520" y="128" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">2F ホール</text>
            <DoorMark x={485} y={152} />
            <DoorMark x={555} y={152} />
          </g>
          {[
            { id: '2f-confA', label: '会議室A', x: 610, w: 72 },
            { id: '2f-confB', label: '会議室B', x: 682, w: 64 },
            { id: '2f-confC', label: '会議室C', x: 746, w: 64 }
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
              <DoorMark x={room.x + room.w / 2} y={152} />
            </g>
          ))}

          {/* 東端突出棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-study', '学習室 (2F)', 855, 118)}>
            <rect x="810" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('2f-study', '#1E293B')} strokeWidth={getStrokeWidth('2f-study')} />
            <text x="855" y="122" fill="#0F172A" fontSize="11.5" fontWeight="900" textAnchor="middle">学習室</text>
            <DoorMark x={810} y={145} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-teiji-council', '定時制生徒会室 (2F)', 855, 178)}>
            <rect x="810" y="156" width="90" height="44" fill="#FFFFFF" stroke={getStroke('2f-teiji-council', '#1E293B')} strokeWidth={getStrokeWidth('2f-teiji-council')} />
            <text x="855" y="182" fill="#0F172A" fontSize="9.5" fontWeight="800" textAnchor="middle">定時制生徒会室</text>
            <DoorMark x={810} y={172} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-interview', '面談室 (2F)', 855, 222)}>
            <rect x="810" y="200" width="90" height="44" fill="#FFFFFF" stroke={getStroke('2f-interview', '#1E293B')} strokeWidth={getStrokeWidth('2f-interview')} />
            <text x="855" y="226" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">面談室</text>
            <DoorMark x={810} y={215} orientation="v" />
          </g>

          {/* 化学・生物 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-chem', '化学教室 (2F)', 255, 278)}>
            <rect x="205" y="238" width="100" height="80" fill="#EFF6FF" stroke={getStroke('2f-chem', '#2563EB')} strokeWidth={getStrokeWidth('2f-chem')} />
            <text x="255" y="282" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">化学教室</text>
            <DoorMark x={305} y={278} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-chembio-prep', '生物化学準備室 (2F)', 255, 348)}>
            <rect x="205" y="318" width="100" height="60" fill="#F8FAFC" stroke={getStroke('2f-chembio-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-chembio-prep')} />
            <text x="255" y="352" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">生物化学準備室</text>
            <DoorMark x={305} y={348} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-bio', '生物教室 (2F)', 255, 422)}>
            <rect x="205" y="378" width="100" height="88" fill="#EFF6FF" stroke={getStroke('2f-bio', '#2563EB')} strokeWidth={getStrokeWidth('2f-bio')} />
            <text x="255" y="426" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">生物教室</text>
            <DoorMark x={305} y={422} orientation="v" />
          </g>

          {/* 物理・地学 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-phys', '物理教室 (2F)', 378, 272)}>
            <rect x="335" y="228" width="86" height="88" fill="#EFF6FF" stroke={getStroke('2f-phys', '#2563EB')} strokeWidth={getStrokeWidth('2f-phys')} />
            <text x="378" y="276" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">物理教室</text>
            <DoorMark x={335} y={272} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-physgeo-prep', '地学物理準備室 (2F)', 378, 340)}>
            <rect x="335" y="316" width="86" height="48" fill="#F8FAFC" stroke={getStroke('2f-physgeo-prep', '#1E293B')} strokeWidth={getStrokeWidth('2f-physgeo-prep')} />
            <text x="378" y="344" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">地学物理準備室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-geo', '地学教室 (2F)', 378, 412)}>
            <rect x="335" y="364" width="86" height="96" fill="#EFF6FF" stroke={getStroke('2f-geo', '#2563EB')} strokeWidth={getStrokeWidth('2f-geo')} />
            <text x="378" y="416" fill="#1E3A8A" fontSize="11" fontWeight="900" textAnchor="middle">地学教室</text>
            <DoorMark x={335} y={412} orientation="v" />
          </g>

          {/* 理科講義室・英語教室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-scilec', '理科講義室 (2F)', 520, 342)}>
            <ellipse cx="520" cy="342" rx="76" ry="44" fill="#F0FDF4" stroke={getStroke('2f-scilec', '#16A34A')} strokeWidth={getStrokeWidth('2f-scilec')} />
            <text x="520" y="347" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">理科講義室</text>
            <DoorMark x={520} y={386} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-eng', '英語教室 (2F)', 520, 458)}>
            <ellipse cx="520" cy="458" rx="76" ry="44" fill="#F0FDF4" stroke={getStroke('2f-eng', '#16A34A')} strokeWidth={getStrokeWidth('2f-eng')} />
            <text x="520" y="463" fill="#14532D" fontSize="11" fontWeight="900" textAnchor="middle">英語教室</text>
            <DoorMark x={520} y={414} />
          </g>

          {/* 教育情報室・情報教室・ロッカー室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-eduinfo', '教育情報室 (2F)', 662, 268)}>
            <rect x="620" y="232" width="85" height="72" fill="#FFFFFF" stroke={getStroke('2f-eduinfo', '#1E293B')} strokeWidth={getStrokeWidth('2f-eduinfo')} />
            <text x="662" y="272" fill="#0F172A" fontSize="10.5" fontWeight="800" textAnchor="middle">教育情報室</text>
            <DoorMark x={705} y={268} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-info', '情報教室 (2F)', 662, 352)}>
            <rect x="620" y="304" width="85" height="96" fill="#FFFFFF" stroke={getStroke('2f-info', '#1E293B')} strokeWidth={getStrokeWidth('2f-info')} />
            <text x="662" y="356" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">情報教室</text>
            <DoorMark x={705} y={352} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-locker', '休憩室・ロッカー室 (2F)', 662, 430)}>
            <rect x="620" y="400" width="85" height="60" fill="#F8FAFC" stroke={getStroke('2f-locker', '#1E293B')} strokeWidth={getStrokeWidth('2f-locker')} />
            <text x="662" y="434" fill="#334155" fontSize="9" fontWeight="800" textAnchor="middle">休憩・ロッカー室</text>
            <DoorMark x={705} y={430} orientation="v" />
          </g>

          {/* 進路室・印刷室・全日制職員室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-career', '進路室 (2F)', 785, 268)}>
            <rect x="735" y="232" width="100" height="72" fill="#FFFFFF" stroke={getStroke('2f-career', '#1E293B')} strokeWidth={getStrokeWidth('2f-career')} />
            <text x="785" y="272" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">進路室</text>
            <DoorMark x={735} y={268} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-print', '印刷室・給湯室 (2F)', 785, 326)}>
            <rect x="735" y="304" width="100" height="44" fill="#F8FAFC" stroke={getStroke('2f-print', '#1E293B')} strokeWidth={getStrokeWidth('2f-print')} />
            <text x="785" y="330" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">印刷室・給湯室</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-staff', '全日制職員室 (2F)', 785, 412)}>
            <rect x="735" y="348" width="100" height="128" fill="#FFFFFF" stroke={getStroke('2f-staff', '#1E293B')} strokeWidth={getStrokeWidth('2f-staff')} />
            <text x="785" y="416" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">全日制職員室</text>
            <DoorMark x={735} y={412} orientation="v" />
          </g>

          {/* 多目的ホール・研修室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-multihall', '多目的ホール (2F)', 755, 520)}>
            <circle cx="755" cy="520" r="38" fill="#FFFBEB" stroke={getStroke('2f-multihall', '#D97706')} strokeWidth={getStrokeWidth('2f-multihall')} />
            <text x="755" y="524" fill="#92400E" fontSize="10.5" fontWeight="900" textAnchor="middle">多目的ホール</text>
            <DoorMark x={735} y={488} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '2f-training', '研修室 (2F)', 875, 550)}>
            <rect x="830" y="520" width="90" height="60" fill="#FFFFFF" stroke={getStroke('2f-training', '#1E293B')} strokeWidth={getStrokeWidth('2f-training')} />
            <text x="875" y="554" fill="#0F172A" fontSize="11" fontWeight="800" textAnchor="middle">研修室</text>
            <DoorMark x={830} y={550} orientation="v" />
          </g>
          {/* 廊下（2層描画で交差点の仕切り線を消去） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="230" y="152" width="580" height="28" fill="#FEF9C3" />
            <rect x="305" y="152" width="30" height="335" fill="#FEF9C3" />
            <rect x="705" y="152" width="30" height="350" fill="#FEF9C3" />
            <rect x="305" y="388" width="430" height="26" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="230" y="152" width="580" height="28" />
            <rect x="305" y="152" width="30" height="335" />
            <rect x="705" y="152" width="30" height="350" />
            <rect x="305" y="388" width="430" height="26" />
          </g>
        </g>
      )}

      {/* ==================== 3F LAYOUT ==================== */}
      {floor === 3 && (
        <g>
          {/* 両端縦連絡廊下（5・6枚目画像通り：3F8/多目的3B と 3F1/図書室 を北廊下へ接続） */}
          <rect x="220" y="88" width="22" height="110" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="798" y="88" width="22" height="110" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* 北横廊下・左右縦廊下・中央横廊下 */}
          <rect x="220" y="152" width="600" height="28" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="295" y="152" width="32" height="295" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="713" y="152" width="32" height="295" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="295" y="416" width="450" height="30" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {showFacilities && (
            <>
              <FacilityIcons stairX={268} stairY={198} wcX={355} wcY={198} label="西階段" />
              <FacilityIcons stairX={772} stairY={198} wcX={685} wcY={198} label="東階段" />
            </>
          )}

          {/* 左端：3F8・多目的教室3B */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-8', '3F8', 175, 118)}>
            <rect x="130" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('3f-8', '#1E293B')} strokeWidth={getStrokeWidth('3f-8')} />
            <text x="175" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F8</text>
            <DoorMark x={220} y={135} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-multiB', '多目的教室3B (3F)', 175, 194)}>
            <rect x="130" y="156" width="90" height="76" fill="#F8FAFC" stroke={getStroke('3f-multiB', '#1E293B')} strokeWidth={getStrokeWidth('3f-multiB')} />
            <text x="175" y="198" fill="#334155" fontSize="10.5" fontWeight="900" textAnchor="middle">多目的教室3B</text>
            <DoorMark x={220} y={175} orientation="v" />
          </g>

          {/* 北側教室：3F7〜3F2＋3Fホール */}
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
                <DoorMark x={x + 39.7} y={152} />
              </g>
            );
          })}

          {/* 右端：3F1・(定時制)図書室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-1', '3F1', 865, 118)}>
            <rect x="820" y="80" width="90" height="76" fill="#FFFFFF" stroke={getStroke('3f-1', '#1E293B')} strokeWidth={getStrokeWidth('3f-1')} />
            <text x="865" y="122" fill="#0F172A" fontSize="13" fontWeight="900" textAnchor="middle">3F1</text>
            <DoorMark x={820} y={135} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-teiji-lib', '(定時制)図書室 (3F)', 865, 194)}>
            <rect x="820" y="156" width="90" height="76" fill="#EFF6FF" stroke={getStroke('3f-teiji-lib', '#2563EB')} strokeWidth={getStrokeWidth('3f-teiji-lib')} />
            <text x="865" y="192" fill="#1E3A8A" fontSize="9.5" fontWeight="900" textAnchor="middle">(定時制)</text>
            <text x="865" y="206" fill="#1E3A8A" fontSize="10.5" fontWeight="900" textAnchor="middle">図書室</text>
            <DoorMark x={820} y={175} orientation="v" />
          </g>

          {/* 西縦棟：調理教室・被服調理準備室・被服教室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-cook', '調理教室 (3F)', 248, 286)}>
            <rect x="200" y="236" width="95" height="100" fill="#FFFFFF" stroke={getStroke('3f-cook', '#1E293B')} strokeWidth={getStrokeWidth('3f-cook')} />
            <text x="248" y="290" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">調理教室</text>
            <DoorMark x={295} y={286} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-cook-prep', '被服調理準備室 (3F)', 248, 356)}>
            <rect x="200" y="336" width="95" height="40" fill="#F8FAFC" stroke={getStroke('3f-cook-prep', '#1E293B')} strokeWidth={getStrokeWidth('3f-cook-prep')} />
            <text x="248" y="360" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">被服調理準備室</text>
            <DoorMark x={295} y={356} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-sewing', '被服教室 (3F)', 248, 424)}>
            <rect x="200" y="376" width="95" height="96" fill="#FFFFFF" stroke={getStroke('3f-sewing', '#1E293B')} strokeWidth={getStrokeWidth('3f-sewing')} />
            <text x="248" y="428" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">被服教室</text>
            <DoorMark x={295} y={424} orientation="v" />
          </g>

          {/* 第1視聴覚室・音楽教室 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-av1', '第1視聴覚室 (3F)', 520, 362)}>
            <ellipse cx="520" cy="362" rx="76" ry="42" fill="#EFF6FF" stroke={getStroke('3f-av1', '#2563EB')} strokeWidth={getStrokeWidth('3f-av1')} />
            <text x="520" y="367" fill="#1E3A8A" fontSize="12" fontWeight="900" textAnchor="middle">第1視聴覚室</text>
            <DoorMark x={520} y={404} />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-music', '音楽教室 (3F)', 520, 502)}>
            <ellipse cx="520" cy="502" rx="76" ry="42" fill="#FDF2F8" stroke={getStroke('3f-music', '#DB2777')} strokeWidth={getStrokeWidth('3f-music')} />
            <text x="520" y="507" fill="#831843" fontSize="12" fontWeight="900" textAnchor="middle">音楽教室</text>
            <DoorMark x={520} y={460} />
          </g>

          {/* 東縦棟 */}
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-consult', '個人相談室 (3F)', 792, 256)}>
            <rect x="745" y="236" width="95" height="40" fill="#FFFFFF" stroke={getStroke('3f-consult', '#1E293B')} strokeWidth={getStrokeWidth('3f-consult')} />
            <text x="792" y="260" fill="#0F172A" fontSize="10" fontWeight="800" textAnchor="middle">個人相談室</text>
            <DoorMark x={745} y={256} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-teiji-staff', '定時制職員室 (3F)', 792, 304)}>
            <rect x="745" y="276" width="95" height="56" fill="#FFFFFF" stroke={getStroke('3f-teiji-staff', '#1E293B')} strokeWidth={getStrokeWidth('3f-teiji-staff')} />
            <text x="792" y="308" fill="#0F172A" fontSize="10.5" fontWeight="900" textAnchor="middle">定時制職員室</text>
            <DoorMark x={745} y={304} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-utility', 'ロッカー・給湯・印刷室 (3F)', 792, 350)}>
            <rect x="745" y="332" width="95" height="36" fill="#F8FAFC" stroke={getStroke('3f-utility', '#1E293B')} strokeWidth={getStrokeWidth('3f-utility')} />
            <text x="792" y="354" fill="#334155" fontSize="8.5" fontWeight="800" textAnchor="middle">ロッカー・給湯・印刷</text>
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-social', '社会科教室 (3F)', 792, 404)}>
            <rect x="745" y="368" width="95" height="72" fill="#FFFFFF" stroke={getStroke('3f-social', '#1E293B')} strokeWidth={getStrokeWidth('3f-social')} />
            <text x="792" y="408" fill="#0F172A" fontSize="11" fontWeight="900" textAnchor="middle">社会科教室</text>
            <DoorMark x={745} y={404} orientation="v" />
          </g>
          <g className="cursor-pointer" onClick={(e) => handleRoomClick(e, '3f-social-prep', '社会科準備室 (3F)', 792, 460)}>
            <rect x="745" y="440" width="95" height="40" fill="#F8FAFC" stroke={getStroke('3f-social-prep', '#1E293B')} strokeWidth={getStrokeWidth('3f-social-prep')} />
            <text x="792" y="464" fill="#334155" fontSize="9.5" fontWeight="800" textAnchor="middle">社会科準備室</text>
            <DoorMark x={745} y={460} orientation="v" />
          </g>
          {/* 廊下（2層描画で交差点の仕切り線を消去） */}
          <g stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round">
            <rect x="220" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="798" y="88" width="22" height="110" fill="#FEF9C3" />
            <rect x="220" y="152" width="600" height="28" fill="#FEF9C3" />
            <rect x="295" y="152" width="32" height="295" fill="#FEF9C3" />
            <rect x="713" y="152" width="32" height="295" fill="#FEF9C3" />
            <rect x="295" y="416" width="450" height="30" fill="#FEF9C3" />
          </g>
          <g fill="#FEF9C3" stroke="none">
            <rect x="220" y="88" width="22" height="110" />
            <rect x="798" y="88" width="22" height="110" />
            <rect x="220" y="152" width="600" height="28" />
            <rect x="295" y="152" width="32" height="295" />
            <rect x="713" y="152" width="32" height="295" />
            <rect x="295" y="416" width="450" height="30" />
          </g>
        </g>
      )}

      {/* ==================== 4F & 5F LAYOUT ==================== */}
      {(floor === 4 || floor === 5) && (
        <g>
          {/* 両端縦連絡廊下 */}
          <rect x="220" y="88" width="22" height="110" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="798" y="88" width="22" height="110" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* 北側横廊下 */}
          <rect x="220" y="152" width="600" height="32" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.5" />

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
            <DoorMark x={220} y={135} orientation="v" />
          </g>
          <g
            className="cursor-pointer"
            onClick={(e) => handleRoomClick(e, `${floor}f-multiB`, floor === 4 ? '多目的教室4B' : '多目的教室5B', 175, 194)}
          >
            <rect x="130" y="156" width="90" height="76" fill="#F8FAFC" stroke={getStroke(`${floor}f-multiB`, '#1E293B')} strokeWidth={getStrokeWidth(`${floor}f-multiB`)} />
            <text x="175" y="198" fill="#334155" fontSize="10.5" fontWeight="900" textAnchor="middle">
              {floor === 4 ? '多目的教室4B' : '多目的教室5B'}
            </text>
            <DoorMark x={220} y={175} orientation="v" />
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
                <DoorMark x={x + 39.7} y={152} />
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
            <DoorMark x={820} y={135} orientation="v" />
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
            <DoorMark x={820} y={175} orientation="v" />
          </g>
          {/* 廊下（2層描画で交差点の仕切り線を消去） */}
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
        </g>
      )}
    </g>
  );
};
