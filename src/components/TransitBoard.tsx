import React, { useState, useEffect, useMemo } from 'react';
import { Train, Bus, TramFront, Clock, ExternalLink } from 'lucide-react';

type TransitType = 'tram' | 'subway' | 'bus';

// 通常の分文字列 ('05') または 行き先・系統・表示形式を指定するオブジェクト
type MinuteEntry =
  | string
  | {
      m: string;
      dest?: string;
      route?: string;
      omitBoundSuffix?: boolean; // true のとき「行」をつけない
    };

type HourlyScheduleMap = Record<number, MinuteEntry[]>;

interface DirectionSchedule {
  directionLabel: string;
  defaultDestination: string;
  defaultOmitBoundSuffix?: boolean; // 通常便に「行」をつけない場合は true
  badgeColor: string;
  weekday: HourlyScheduleMap;
  weekend: HourlyScheduleMap;
}

interface TransitStation {
  id: TransitType;
  name: string;
  walkMinutes: string;
  directions: DirectionSchedule[];
  officialUrl: string;
}

const TRANSIT_DATA: TransitStation[] = [
  {
    id: 'tram',
    name: '市電「静修学園前」',
    walkMinutes: '徒歩約3分',
    officialUrl: 'https://www.city.sapporo.jp/st/shiden/',
    directions: [
      {
        directionLabel: '内回り（すすきの・西4丁目方面）',
        defaultDestination: '循環（内回り）',
        defaultOmitBoundSuffix: true,
        badgeColor: 'text-amber-400',
        weekday: {
          6: ['12', '33', '52'],
          7: ['09', '18', '25', '31', '38', '44', '51', '57'],
          8: ['04', '11', '17', '23', { m: '29', dest: '中央図書館前' }, '36', '42', '49', { m: '55', dest: '中央図書館前' }],
          9: ['01', '09', '17', '24', '32', '40', '49', '59'],
          10: ['07', '15', '23', '32', '40', '49', '58'],
          11: ['06', '15', '23', '32', '40', '49', '58'],
          12: ['06', '15', '23', '32', '40', '49', '58'],
          13: ['06', '15', '23', '32', '40', '49', '58'],
          14: ['06', '15', '23', '32', '40', '49', '58'],
          15: ['06', '15', '23', '32', '39', '44', '50', '57'],
          16: ['02', '07', '15', '22', '27', '32', '38', '44', '50', '56'],
          17: ['02', '07', '13', '17', '21', '27', '32', '37', '42', '47', '52', '56'],
          18: ['01', '06', '11', '16', { m: '21', dest: '中央図書館前' }, '26', '31', '36', '41', '46', '51', '56'],
          19: ['01', '06', '11', '17', '22', '30', '37', '46', '56'],
          20: ['05', '13', '24', '31', '38', '47', { m: '56', dest: '中央図書館前' }],
          21: ['05', '14', '25', { m: '36', dest: '中央図書館前' }, '47'],
          22: ['05', { m: '25', dest: '中央図書館前' }, { m: '46', dest: '中央図書館前' }],
          23: [{ m: '04', dest: '中央図書館前' }]
        },
        weekend: {
          6: ['12', '33', '51'],
          7: ['09', '21', '30', '41', '50', '58'],
          8: ['07', '14', '21', '30', '40', '49', '57'],
          9: ['05', '13', '22', '31', '39', '48', '56'],
          10: ['05', '13', '22', '31', '39', '48', '56'],
          11: ['05', '13', '22', '31', '39', '48', '56'],
          12: ['05', '13', '22', '31', '39', '48', '56'],
          13: ['05', '13', '23', '32', '40', '48', '56'],
          14: ['05', '14', '23', '33', '41', '49', '56'],
          15: ['05', '14', '22', '27', '34', '42', '50', '57'],
          16: ['05', '13', '21', '27', '35', '42', '50', '57'],
          17: ['05', '12', '20', '27', '35', '42', '50', '57'],
          18: ['05', '12', '21', '27', '34', '42', '51', '57'],
          19: ['05', '13', '22', { m: '33', dest: '中央図書館前' }, '42', '51'],
          20: ['04', '14', '23', '32', { m: '41', dest: '中央図書館前' }, '51'],
          21: ['04', '15', '25', { m: '39', dest: '中央図書館前' }, '50'],
          22: ['06', { m: '27', dest: '中央図書館前' }, { m: '47', dest: '中央図書館前' }],
          23: [{ m: '04', dest: '中央図書館前' }]
        }
      },
      {
        directionLabel: '外回り（ロープウェイ入口・西15丁目方面）',
        defaultDestination: '循環（外回り）',
        defaultOmitBoundSuffix: true,
        badgeColor: 'text-emerald-400',
        weekday: {
          6: ['43'],
          7: ['01', '20', '28', '40', '48'],
          8: ['00', '06', '12', '19', '26', '32', '37', '43', { m: '48', dest: '中央図書館前' }, '53', '59'],
          9: [{ m: '04', dest: '中央図書館前' }, '10', { m: '13', dest: '西線16条' }, '18', '22', '26', '33', '37', '42', '50', { m: '54', dest: '中央図書館前' }, '59'],
          10: [{ m: '03', dest: '中央図書館前' }, '08', '16', '25', '33', '42', '50', '59'],
          11: ['08', '16', '25', '33', '42', '50', '59'],
          12: ['08', '16', '25', '33', '42', '50', '59'],
          13: ['08', '16', '25', '33', '42', '50', '59'],
          14: ['08', '16', '25', '33', '42', '50', '59'],
          15: ['08', '16', '25', '33', '42', '50', '59'],
          16: ['08', '16', '25', '33', '42', '50', '58'],
          17: ['09', '16', '24', '33', '40', '48', '55'],
          18: ['01', '08', '15', '23', '31', '39', '47', { m: '55', dest: '中央図書館前' }],
          19: [{ m: '01', dest: '中央図書館前' }, '06', '14', '22', '30', '39', '47', { m: '56', dest: '中央図書館前' }],
          20: ['05', '13', '22', '31', '40', { m: '48', dest: '中央図書館前' }, '55'],
          21: ['02', '12', '22', '30', '40', '48', { m: '59', dest: '中央図書館前' }],
          22: ['19', { m: '38', dest: '中央図書館前' }, { m: '56', dest: '西4丁目' }],
          23: [{ m: '17', dest: '西4丁目' }, { m: '36', dest: '中央図書館前' }]
        },
        weekend: {
          6: ['43'],
          7: ['01', '23', '40', '53'],
          8: ['01', '10', '20', '29', '38', '45', '53'],
          9: ['02', '10', '19', '27', '36', '44', '53'],
          10: ['02', '10', '19', '27', '36', '44', '53'],
          11: ['02', '10', '19', '27', '36', '44', '53'],
          12: ['02', '10', '19', '27', '36', '44', '53'],
          13: ['02', '10', '19', '27', '36', '44', '53'],
          14: ['02', '10', '19', '27', '36', '44', '53'],
          15: ['02', '10', '19', '27', '36', '44', '53'],
          16: ['02', '10', '19', '28', '36', '44', '53'],
          17: ['02', '11', '20', '29', '37', '45', '54'],
          18: ['02', '11', '20', '29', '38', '46', { m: '55', dest: '中央図書館前' }],
          19: ['02', '11', '21', '30', '38', { m: '46', dest: '中央図書館前' }],
          20: ['00', '11', '21', '32', '45', { m: '59', dest: '中央図書館前' }],
          21: ['11', '21', '33', { m: '43', dest: '中央図書館前' }, '59'],
          22: ['19', { m: '39', dest: '中央図書館前' }, { m: '56', dest: '西4丁目' }],
          23: [{ m: '17', dest: '西4丁目' }, { m: '36', dest: '中央図書館前' }]
        }
      }
    ]
  },
  {
    id: 'subway',
    name: '地下鉄南北線「幌平橋駅」',
    walkMinutes: '徒歩約7分',
    officialUrl: 'https://www.city.sapporo.jp/st/subway/',
    directions: [
      {
        directionLabel: '1番ホーム（平岸・澄川・真駒内方面）',
        defaultDestination: '真駒内',
        badgeColor: 'text-amber-400',
        weekday: {
          6: ['15', '25', '35', '45', '55'],
          7: ['04', '13', '21', '29', '37', '41', '45', '49', '53', '57'],
          8: ['01', '06', '10', '14', '18', '23', '27', '31', '35', '39', '43', '47', '52', '56'],
          9: [
            '00',
            { m: '04', dest: '自衛隊前' },
            '08',
            '12',
            { m: '16', dest: '自衛隊前' },
            '20',
            { m: '24', dest: '自衛隊前' },
            '28',
            '32',
            '36',
            { m: '40', dest: '自衛隊前' },
            '44',
            { m: '48', dest: '自衛隊前' },
            '53',
            '58'
          ],
          10: ['05', '12', '19', '26', '33', '40', '47', '54'],
          11: ['01', '08', '15', '22', '29', '36', '43', '50', '57'],
          12: ['04', '11', '18', '25', '32', '39', '46', '53'],
          13: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          14: ['03', '10', '17', '24', '31', '38', '45', '52', '59'],
          15: ['06', '13', '20', '27', '34', '41', '48', '54'],
          16: ['02', '09', '16', '23', '30', '38', '44', '50', '55'],
          17: ['00', '06', '11', '16', '21', '26', '31', '36', '42', '47', '52', '57'],
          18: ['02', '07', '13', '18', '23', '28', '33', '38', '43', '49', '54', '59'],
          19: ['04', '09', '14', '19', '24', '30', '35', '40', '46', '51', '57'],
          20: ['02', '09', '17', '25', '33', '41', '49', '57'],
          21: ['05', '13', '21', '29', '37', '45', '53'],
          22: ['01', '09', '17', '25', '34', '42', '50', '58'],
          23: ['06', '15', '23', '32', '42', '50', '58'],
          0: ['07', '15']
        },
        weekend: {
          6: ['15', '25', '35', '45', '55'],
          7: ['04', '13', '20', '28', '31', '35', '42', '48', '54'],
          8: ['00', '06', '12', '18', '24', '30', '36', '42', '47', '54'],
          9: ['00', '06', '12', '18', '25', '30', '36', '43', '50', '57'],
          10: ['04', '11', '18', '25', '32', '39', '46', '53'],
          11: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          12: ['03', '10', '17', '24', '31', '38', '45', '52', '59'],
          13: ['06', '13', '20', '27', '34', '41', '48', '55'],
          14: ['02', '09', '16', '23', '30', '37', '44', '51', '58'],
          15: ['05', '12', '19', '26', '33', '40', '47', '54'],
          16: ['01', '08', '15', '22', '29', '36', '43', '50', '57'],
          17: ['04', '11', '18', '25', '32', '39', '46', '53'],
          18: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          19: ['04', '12', '20', '27', '33', '40', '46', '52'],
          20: ['01', '09', '17', '25', '33', '41', '49', '57'],
          21: ['05', '13', '21', '29', '37', '45', '53'],
          22: ['01', '09', '17', '25', '34', '42', '50', '58'],
          23: ['06', '15', '23', '32', '42', '50', '58'],
          0: ['07', '15']
        }
      },
      {
        directionLabel: '2番ホーム（大通・さっぽろ・麻生方面）',
        defaultDestination: '麻生',
        badgeColor: 'text-emerald-400',
        weekday: {
          6: ['11', '21', '31', '41', '49', '56'],
          7: ['03', '09', '15', '20', '24', '28', '32', '36', '41', '45', '49', '53', '58'],
          8: ['02', '06', '10', '14', '18', '22', '26', '30', '34', '39', '43', '47', '51', '56'],
          9: ['00', '04', '08', '12', '16', '20', '25', '32', '38', '45', '53'],
          10: ['00', '08', '14', '21', '29', '36', '43', '50', '57'],
          11: ['04', '11', '18', '25', '32', '39', '46', '53'],
          12: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          13: ['03', '10', '17', '24', '31', '38', '45', '52', '59'],
          14: ['06', '13', '20', '27', '34', '41', '48', '55'],
          15: ['02', '09', '16', '23', '30', '37', '44', '51', '58'],
          16: ['05', '12', '18', '23', '27', '32', '37', '43', '48', '54', '59'],
          17: ['04', '09', '14', '20', '25', '30', '35', '40', '45', '50', '56'],
          18: ['01', '06', '11', '16', '21', '27', '32', '37', '42', '47', '52', '57'],
          19: ['02', '07', '13', '18', '25', '29', '33', '40', '48', '56'],
          20: ['04', '12', '20', '28', '37', '45', '53'],
          21: ['01', '09', '17', '25', '33', '41', '49', '57'],
          22: ['05', '13', '21', '29', '38', '46', '55'],
          23: ['03', '10', '18', '26', '35', '44', '53'],
          0: ['02', '11']
        },
        weekend: {
          6: ['11', '21', '31', '41', '49', '56'],
          7: ['03', '10', '16', '22', '28', '34', '40', '46', '51', '56'],
          8: ['02', '08', '14', '20', '26', '32', '38', '44', '50', '57'],
          9: ['03', '11', '18', '25', '32', '39', '46', '54'],
          10: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          11: ['03', '10', '17', '24', '31', '38', '45', '52', '59'],
          12: ['06', '13', '20', '27', '34', '41', '48', '55'],
          13: ['02', '09', '16', '23', '30', '37', '44', '51', '58'],
          14: ['05', '12', '19', '26', '33', '40', '47', '54'],
          15: ['01', '08', '15', '22', '29', '36', '43', '50', '57'],
          16: ['04', '11', '18', '25', '32', '39', '46', '53'],
          17: ['00', '07', '14', '21', '28', '35', '42', '49', '56'],
          18: ['03', '10', '17', '24', '31', '38', '45', '52', '59'],
          19: ['07', '15', '23', '27', '32', '40', '48', '57'],
          20: ['05', '13', '20', '29', '37', '45', '53'],
          21: ['01', '09', '17', '25', '33', '41', '49', '57'],
          22: ['05', '13', '21', '29', '38', '46', '55'],
          23: ['03', '10', '18', '26', '35', '44', '53'],
          0: ['02', '11']
        }
      }
    ]
  },
  {
    id: 'bus',
    name: 'ＪＲ北海道バス「南18条西6丁目」',
    walkMinutes: '徒歩約2分',
    officialUrl: 'https://www.jrhokkaidobus.com/',
    directions: [
      {
        directionLabel: '啓明ターミナル方面（循環啓55・65）',
        defaultDestination: '啓明ターミナル',
        badgeColor: 'text-sky-400',
        weekday: {
          7: [
            { m: '16', route: '循環啓65' },
            { m: '33', route: '循環啓55' },
            { m: '53', route: '循環啓55' }
          ],
          8: [
            { m: '10', route: '循環啓65' },
            { m: '33', route: '循環啓55' }
          ],
          9: [{ m: '25', route: '循環啓65' }],
          10: [{ m: '28', route: '循環啓55' }],
          11: [{ m: '20', route: '循環啓65' }],
          12: [{ m: '28', route: '循環啓55' }],
          13: [{ m: '20', route: '循環啓65' }],
          14: [{ m: '28', route: '循環啓55' }],
          15: [{ m: '20', route: '循環啓65' }],
          16: [{ m: '28', route: '循環啓55' }],
          17: [{ m: '20', route: '循環啓65' }],
          18: [{ m: '28', route: '循環啓55' }],
          19: [{ m: '20', route: '循環啓65' }]
        },
        weekend: {
          7: [{ m: '16', route: '循環啓65' }],
          9: [{ m: '20', route: '循環啓65' }],
          11: [{ m: '20', route: '循環啓65' }],
          13: [{ m: '20', route: '循環啓65' }],
          15: [{ m: '20', route: '循環啓65' }],
          17: [{ m: '20', route: '循環啓65' }],
          19: [{ m: '16', route: '循環啓65' }]
        }
      },
      {
        directionLabel: '中島公園方面（循環啓56・66）',
        defaultDestination: '中島公園方面',
        defaultOmitBoundSuffix: true,
        badgeColor: 'text-amber-400',
        weekday: {
          6: [{ m: '58', route: '循環啓56' }],
          7: [
            { m: '28', route: '循環啓56' },
            { m: '38', route: '循環啓56' },
            { m: '53', route: '循環啓56' }
          ],
          8: [{ m: '38', route: '循環啓66' }],
          9: [{ m: '38', route: '循環啓56' }],
          10: [{ m: '43', route: '循環啓66' }],
          11: [{ m: '38', route: '循環啓56' }],
          12: [{ m: '38', route: '循環啓66' }],
          14: [{ m: '38', route: '循環啓66' }],
          15: [{ m: '38', route: '循環啓56' }],
          16: [{ m: '38', route: '循環啓66' }],
          17: [{ m: '38', route: '循環啓56' }],
          18: [{ m: '38', route: '循環啓66' }]
        },
        weekend: {
          8: [{ m: '08', route: '循環啓56' }],
          10: [{ m: '08', route: '循環啓66' }],
          12: [{ m: '08', route: '循環啓66' }],
          14: [{ m: '08', route: '循環啓66' }],
          16: [{ m: '08', route: '循環啓56' }],
          18: [{ m: '08', route: '循環啓66' }]
        }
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

  // 深夜0時〜3時台は前日の深夜便扱いとして計算
  const rawHour = now.getHours();
  const effectiveHour = rawHour < 4 ? rawHour + 24 : rawHour;
  const currentEffectiveMinutes = effectiveHour * 60 + now.getMinutes();

  const isWeekend = now.getDay() === 0 || now.getDay() === 6;

  const currentStation = useMemo(
    () => TRANSIT_DATA.find((s) => s.id === selectedId) || TRANSIT_DATA[0],
    [selectedId]
  );

  // 指定方向の「先発」「次発」を2本計算
  const getUpcomingDepartures = (dir: DirectionSchedule) => {
    const scheduleMap = isWeekend ? dir.weekend : dir.weekday;
    const flattened: {
      timeStr: string;
      destination: string;
      omitBoundSuffix: boolean;
      route?: string;
      diffMin: number;
    }[] = [];

    Object.entries(scheduleMap).forEach(([hourKey, entries]) => {
      const h = Number(hourKey);
      const effectiveH = h < 4 ? h + 24 : h;

      entries.forEach((entry) => {
        const minStr = typeof entry === 'string' ? entry : entry.m;
        const hasCustomDest = typeof entry !== 'string' && Boolean(entry.dest);
        const destination = hasCustomDest
          ? (entry as { dest: string }).dest
          : dir.defaultDestination;

        // 個別行き先（例: 中央図書館前）が指定された場合は原則「行」をつける
        const omitBoundSuffix =
          typeof entry !== 'string' && entry.omitBoundSuffix !== undefined
            ? entry.omitBoundSuffix
            : hasCustomDest
            ? false
            : Boolean(dir.defaultOmitBoundSuffix);

        const route = typeof entry === 'string' ? undefined : entry.route;

        const m = Number(minStr);
        const totalMin = effectiveH * 60 + m;
        const diffMin = totalMin - currentEffectiveMinutes;

        if (diffMin >= 0) {
          flattened.push({
            timeStr: `${String(h).padStart(2, '0')}:${minStr.padStart(2, '0')}`,
            destination,
            omitBoundSuffix,
            route,
            diffMin
          });
        }
      });
    });

    return flattened.sort((a, b) => a.diffMin - b.diffMin).slice(0, 2);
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
                <span className="text-[10px] text-slate-500">標準時刻</span>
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
                        key={`${dep.timeStr}-${dep.route || ''}-${depIdx}`}
                        className="flex items-center justify-between bg-slate-950/90 px-3 py-2 rounded-lg border border-slate-800/80 gap-2"
                      >
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                            {depIdx === 0 ? '先発' : '次発'}
                          </span>
                          <span className="text-base sm:text-lg font-black text-amber-400 tracking-wider shrink-0">
                            {dep.timeStr}
                          </span>
                          {dep.route && (
                            <span className="text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800/70 shrink-0">
                              {dep.route}
                            </span>
                          )}
                          <span
                            className={`text-xs sm:text-sm font-bold truncate ${dir.badgeColor}`}
                          >
                            {dep.destination}
                            {dep.omitBoundSuffix ? '' : ' 行'}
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
