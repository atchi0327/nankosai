import React from 'react';
import { CongestionLevel } from '../types';
import { Sparkles, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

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
        sublabel: 'すぐにご案内できます',
        bgColor: 'bg-emerald-50 text-emerald-800',
        dotColor: 'bg-emerald-500',
        pinColor: '#10B981',
        icon: CheckCircle2,
        lightBg: 'bg-emerald-500/15'
      };
    case 'moderate':
      return {
        label: 'やや混雑',
        sublabel: '少しお待ちいただきます',
        bgColor: 'bg-amber-50 text-amber-800',
        dotColor: 'bg-amber-400',
        pinColor: '#F59E0B',
        icon: Users,
        lightBg: 'bg-amber-400/20'
      };
    case 'crowded':
      return {
        label: '混雑中',
        sublabel: '現在混み合っています',
        bgColor: 'bg-orange-50 text-orange-800',
        dotColor: 'bg-orange-500',
        pinColor: '#EF4444',
        icon: Users,
        lightBg: 'bg-orange-500/20'
      };
    case 'very_crowded':
      return {
        label: '大行列',
        sublabel: 'かなりお待ちいただきます',
        bgColor: 'bg-rose-50 text-rose-800',
        dotColor: 'bg-rose-600',
        pinColor: '#DC2626',
        icon: AlertCircle,
        lightBg: 'bg-rose-600/20'
      };
    case 'sold_out':
      return {
        label: '完売 / 終了',
        sublabel: '本日の提供・公開終了',
        bgColor: 'bg-slate-100 text-slate-600',
        dotColor: 'bg-slate-400',
        pinColor: '#64748B',
        icon: Sparkles,
        lightBg: 'bg-slate-400/20'
      };
  }
};

export const CongestionBadge: React.FC<CongestionBadgeProps> = ({
  level,
  size = 'md'
}) => {
  const config = getCongestionConfig(level);
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-2.5 py-1 text-xs font-bold gap-1.5',
    md: 'px-3 py-1 text-xs sm:text-sm font-bold gap-2',
    lg: 'px-4 py-1.5 text-sm sm:text-base font-extrabold gap-2.5'
  };

  return (
    <div
      id={`congestion-badge-${level}`}
      className={`inline-flex items-center rounded-full ${config.bgColor} ${sizeClasses[size]} transition-all`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.dotColor} opacity-75`}
        ></span>
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${config.dotColor}`}
        ></span>
      </span>
      <Icon
        className={
          size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-4.5 h-4.5' : 'w-4 h-4'
        }
      />
      <span>{config.label}</span>
    </div>
  );
};
