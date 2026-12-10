import React, { useState, useEffect, useMemo } from 'react';
import { Train, Bus, TramFront, Clock, ExternalLink } from 'lucide-react';

type TransitType = 'tram' | 'subway' | 'bus';

// 通常の時刻文字列、または行き先を個別指定するオブジェクト
type DepartureEntry = string | { time: string; dest: string };

interface DirectionSchedule {
  directionLabel: string;     // 方面ラベル
  defaultDestination: string; // 標準の行き先
  badgeColor: string;         // 行き先LEDの色
  weekday: DepartureEntry[];  // 平日ダイヤ
  weekend: DepartureEntry[];  // 土日祝ダイヤ
}

interface TransitStation {
  id: TransitType;
  name: string;
  walkMinutes: string;
  directions: DirectionSchedule[];
  officialUrl: string;
}

// ▼ 時刻表データ（実際の時刻表に合わせて書き換えてください）
// 例: '09:10' と書くと defaultDestination を表示 / { time: '09:18', dest: '自衛隊前' } と書くと個別行き先を表示
const TRANSIT_DATA: TransitStation[] = [
  {
    id: 'tram',
    name: '市電「静修学園前」',
    walkMinutes: '徒歩約3分',
    officialUrl: 'https://www.stsp.or.jp/',
    directions: [
      {
        directionLabel: '内回り（すすきの・西4丁目方面）',
        defaultDestination: '循環',
        badgeColor: 'text-amber-400',
        weekday: [
          '09:05',
          '09:13',
          { time: '09:21', dest: '西4丁目' },
          '09:29',
          '10:05',
          { time: '10:15', dest: '西線16条' },
          '12:00',
          '13:30',
          '14:10',
          { time: '14:22', dest: '中央図書館前' },
          '15:05',
          '15:15',
          { time: '15:25', dest: '西4丁目' },
          '15:35',
          '16:00'
        ],
        weekend: [
          '09:08',
          '09:18',
          { time: '09:28', dest: '西4丁目' },
          '10:08',
          '10:18',
          '12:08',
          '13:38',
          '14:15',
          { time: '14:27', dest: '中央図書館前' },
          '15:08',
          '15:18',
          { time: '15:28', dest: '西線16条' },
          '15:38',
          '16:08'
        ]
      },
      {
        directionLabel: '外回り（中央図書館・西線16条方面）',
        defaultDestination: '循環',
        badgeColor: 'text-emerald-400',
        weekday: [
          '09:02',
          { time: '09:10', dest: '中央図書館前' },
          '09:18',
          '10:02',
          '12:05',
          '13:35',
          { time: '14:12', dest: '西線16条' },
          '15:02',
          '15:12',
          { time: '15:22', dest: '中央図書館前' },
          '15:32',
          '16:02'
        ],
        weekend: [
          '09:05',
          { time: '09:15', dest: '中央図書館前' },
          '09:25',
          '10:05',
          '12:05',
          '13:35',
          '14:15',
          '15:05',
          { time: '15:15', dest: '中央図書館前' },
          '15:25',
          '15:35',
          '16:05'
        ]
      }
    ]
  },
  {
    id: 'subway',
    name: '地下鉄南北線「幌平橋駅」',
    walkMinutes: '徒歩約7分',
    officialUrl: 'https://www.city.sapporo.jp/st/index.html',
    directions: [
      {
        directionLabel: '1番ホーム（平岸・澄川・真駒内方面）',
        defaultDestination: '真駒内',
        badgeColor: 'text-amber-400',
        weekday: [
          '09:02',
          '09:09',
          { time: '09:16', dest: '自衛隊前' },
          '10:02',
          '12:02',
          '13:32',
          '14:09',
          '15:02',
          { time: '15:09', dest: '自衛隊前' },
          '15:16',
          '15:23',
          '16:02'
        ],
        weekend: [
          '09:03',
          '09:11',
          '09:19',
          '10:03',
          '12:03',
          '13:33',
          '14:11',
          '15:03',
          { time: '15:11', dest: '自衛隊前' },
          '15:19',
          '15:27',
          '16:03'
        ]
      },
      {
        directionLabel: '2番ホーム（大通・さっぽろ・麻生方面）',
        defaultDestination: '麻生',
        badgeColor: 'text-emerald-400',
        weekday: [
          '09:04',
          '09:11',
          '09:18',
          '10:04',
          '12:04',
          '13:34',
          '14:11',
          '15:04',
          '15:11',
          '15:18',
          '15:25',
          '16:04'
        ],
        weekend: [
          '09:06',
          '09:14',
          '09:22',
          '10:06',
          '12:06',
          '13:36',
          '14:14',
          '15:06',
          '15:14',
          '15:22',
          '15:30',
          '16:06'
        ]
      }
    ]
  },
  {
    id: 'bus',
    name: 'バス停「南18条西6丁目」',
    walkMinutes: '徒歩約2分',
    officialUrl: 'https://www.jrhokkaidobus.com/',
    directions: [
      {
        directionLabel: '札幌駅前・大通方面',
        defaultDestination: '札幌駅前',
        badgeColor: 'text-amber-400',
        weekday: ['09:15', '09:45', '10:15', '12:15', '13:45', '14:15', '15:15', '15:45', '16:15'],
        weekend: ['09:20', '10:20', '12:20', '13:50', '14:20', '15:20', '15:50', '16:20']
      },
      {
        directionLabel: '藻岩山麓・真駒内方面',
        defaultDestination: '真駒内駅',
        badgeColor: 'text-emerald-400',
        weekday: ['09:30', '10:30', '12:30', '14:00', '15:00', '15:30', '16:30'],
        weekend: ['09:35', '10:35', '12:35', '14:05', '15:05', '15:35', '16:35']
      }
    ]
  }
];

export const TransitBoard: React.FC = () => {
  const [selectedId, setSelectedId] = useState<TransitType>('tram');
  const [now, setNow] = useState<Date>(() => new Date());

  // 1秒ごとに現在時刻を更新
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const currentStation = useMemo(
    () => TRANSIT_DATA.find((s) => s.id === selectedId) || TRANSIT_DATA[0],
    [selectedId]
  );

  // 指定方向の「先発」「次発」を2本計算
  const getUpcomingDepartures = (dir: DirectionSchedule) => {
    const list = isWeekend ? dir.weekend : dir.weekday;
    return list
      .map((entry) => {
        const timeStr = typeof entry === 'string' ? entry : entry.time;
        const destination = typeof entry === 'string' ? dir.defaultDestination : entry.dest;
        const [h, m] = timeStr.split(':').map(Number);
        const totalMin = h * 60 + m;
        return {
          timeStr,
          destination,
          diffMin: totalMin - currentMinutes
        };
      })
      .filter((item) => item.diffMin >= 0)
      .slice(0, 2);
  };

  const formatClock = (date: Date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md border border-slate-700 space-y-4">
      {/* ヘッダー：駅名とデジタル時計 */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-700/80 pb-3">
        <div>
          <div className="text-[11px] font-bold text-slate-400 tracking-wider">
            REALTIME DEPARTURE BOARD / 発車案内
          </div>
          <div className="text-sm sm:text-base font-black text-white flex items-center gap-2 mt-0.5">
            <span>{currentStation.name}</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
              {currentStation.walkMinutes}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-xl border border-slate-700">
          <span
            className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
              isWeekend ? 'bg-rose-500/20 text-rose-300' : 'bg-sky-500/20 text-sky-300'
            }`}
          >
            {isWeekend ? '土日祝ダイヤ' : '平日ダイヤ'}
          </span>
          <div className="font-mono text-sm sm:text-base font-black text-emerald-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatClock(now)}</span>
          </div>
        </div>
      </div>

      {/* 交通機関切り替えタブ */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-800/90 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setSelectedId('tram')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'tram'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <TramFront className="w-4 h-4 shrink-0" />
          <span>市電</span>
        </button>
        <button
          type="button"
          onClick={() => setSelectedId('subway')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'subway'
              ? 'bg-emerald-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <Train className="w-4 h-4 shrink-0" />
          <span>地下鉄</span>
        </button>
        <button
          type="button"
          onClick={() => setSelectedId('bus')}
          className={`py-2 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedId === 'bus'
              ? 'bg-sky-500 text-slate-950 shadow-xs'
              : 'text-slate-300 hover:bg-slate-700/60'
          }`}
        >
          <Bus className="w-4 h-4 shrink-0" />
          <span>バス</span>
        </button>
      </div>

      {/* 電光掲示板本体（方面・ホーム別） */}
      <div className="space-y-3">
        {currentStation.directions.map((dir, idx) => {
          const departures = getUpcomingDepartures(dir);

          return (
            <div
              key={idx}
              className="bg-black rounded-xl p-3.5 border border-slate-800 space-y-2.5"
            >
              <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
                <span>{dir.directionLabel}</span>
                <span className="text-[10px] text-slate-500">定刻目安</span>
              </div>

              {departures.length === 0 ? (
                <div className="py-2 text-center font-mono text-xs sm:text-sm font-bold text-amber-400/80">
                  本日の運行は終了しました
                </div>
              ) : (
                <div className="space-y-2 font-mono">
                  {departures.map((dep, depIdx) => {
                    const isSoon = dep.diffMin <= 3;
                    return (
                      <div
                        key={`${dep.timeStr}-${depIdx}`}
                        className="flex items-center justify-between bg-slate-950/90 px-3 py-2 rounded-lg border border-slate-800/80 gap-2"
                      >
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                            {depIdx === 0 ? '先発' : '次発'}
                          </span>
                          <span className="text-base sm:text-lg font-black text-amber-400 tracking-wider shrink-0">
                            {dep.timeStr}
                          </span>
                          <span
                            className={`text-xs sm:text-sm font-bold truncate ${dir.badgeColor}`}
                          >
                            {dep.destination} 行
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          {dep.diffMin === 0 ? (
                            <span className="text-xs sm:text-sm font-black text-red-400 animate-pulse">
                              まもなく発車
                            </span>
                          ) : (
                            <span
                              className={`text-xs sm:text-sm font-black ${
                                isSoon ? 'text-amber-300 animate-pulse' : 'text-emerald-400'
                              }`}
                            >
                              あと {dep.diffMin} 分
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* フッター注釈＆公式リンク */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-400 pt-1">
        <span>※標準時刻表に基づく目安です（天候・交通状況により前後します）</span>
        <a
          href={currentStation.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sky-400 hover:underline font-bold"
        >
          <span>公式運行情報</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
