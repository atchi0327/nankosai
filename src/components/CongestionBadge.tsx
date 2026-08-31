import React from 'react';
import { CongestionLevel } from '../types';
import { Sparkles, Users, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

interface CongestionBadgeProps {
  level: CongestionLevel;
  waitTimeMinutes?: number;
  size?: 'sm' | 'md' | 'lg';
  showWaitTime?: boolean;
}

export const getCongestionConfig = (level: CongestionLevel) => {
  switch (level) {
    case 'vacant':
      return {
        label: '空いている',
        sublabel: 'すぐ入れる / 0〜5分待ち',
        bgColor: 'bg-[#E8F8F5] text-[#00796B] border-2 border-[#4ECDC4]',
        dotColor: 'bg-[#4ECDC4]',
        pinColor: '#4ECDC4',
        icon: CheckCircle2,
        lightBg: 'bg-[#4ECDC4]/15'
      };
    case 'moderate':
      return {
        label: 'やや混雑',
        sublabel: '待ち時間 10〜15分',
        bgColor: 'bg-[#FFFDE7] text-[#8B4513] border-2 border-[#FFE66D]',
        dotColor: 'bg-[#FBC02D]',
        pinColor: '#F59E0B',
        icon: Users,
        lightBg: 'bg-[#FFE66D]/20'
      };
    case 'crowded':
      return {
        label: '混雑中',
        sublabel: '待ち時間 20〜30分',
        bgColor: 'bg-[#FFF3E0] text-[#E65100] border-2 border-[#FFA07A]',
        dotColor: 'bg-[#FF7043]',
        pinColor: '#FF7043',
        icon: Users,
        lightBg: 'bg-[#FFA07A]/20'
      };
    case 'very_crowded':
      return {
        label: '大行列',
        sublabel: '待ち時間 45分以上',
        bgColor: 'bg-[#FFF0F0] text-[#C62828] border-2 border-[#FF6B6B]',
        dotColor: 'bg-[#FF6B6B]',
        pinColor: '#FF6B6B',
        icon: AlertCircle,
        lightBg: 'bg-[#FF6B6B]/20'
      };
    case 'sold_out':
      return {
        label: '整理券 / 完売',
        sublabel: '整理券配布または完売',
        bgColor: 'bg-[#F3E5F5] text-[#6A1B9A] border-2 border-[#BA68C8]',
        dotColor: 'bg-[#AB47BC]',
        pinColor: '#AB47BC',
        icon: Sparkles,
        lightBg: 'bg-[#BA68C8]/20'
      };
  }
};

export const CongestionBadge: React.FC<CongestionBadgeProps> = ({
  level,
  waitTimeMinutes,
  size = 'md',
  showWaitTime = true
}) => {
  const config = getCongestionConfig(level);
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2.5 py-0.5 text-xs font-bold gap-1.5',
    md: 'px-3 py-1 text-xs sm:text-sm font-bold gap-2',
    lg: 'px-4 py-1.5 text-sm sm:text-base font-extrabold gap-2.5'
  };

  return (
    <div
      id={`congestion-badge-${level}`}
      className={`inline-flex items-center rounded-full ${config.bgColor} ${sizeClasses[size]} shadow-xs transition-all`}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.dotColor} opacity-75`}></span>
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${config.dotColor}`}></span>
      </span>
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-4.5 h-4.5' : 'w-4 h-4'} />
      <span>{config.label}</span>
      {showWaitTime && typeof waitTimeMinutes === 'number' && level !== 'sold_out' && (
        <span className="inline-flex items-center gap-1 font-mono font-black bg-white/90 px-2 py-0.5 rounded-full text-xs shadow-xs">
          <Clock className="w-2.5 h-2.5 opacity-60" />
          {waitTimeMinutes === 0 ? '待ちなし' : `${waitTimeMinutes}分`}
        </span>
      )}
    </div>
  );
};
