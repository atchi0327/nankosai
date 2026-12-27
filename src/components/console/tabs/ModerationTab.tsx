import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { decorEmoji } from '../../../utils/themeColors';

interface ModerationTabProps {
  moderationSuccess: any;
  settings: any;
  booths: any;
  timeline: any[];
  showEmoji: boolean;
  onToggleBanAuthor: any;
  setModerationSuccess: any;
}

export const ModerationTab: React.FC<ModerationTabProps> = ({
  moderationSuccess,
  settings,
  booths,
  timeline,
  showEmoji,
  onToggleBanAuthor,
  setModerationSuccess
}) => (
  <div className="space-y-4 text-xs">
              {moderationSuccess && (
                <div className="p-3 bg-purple-50 rounded-xl font-black text-purple-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{moderationSuccess}</span>
                </div>
              )}

              {(() => {
                const rawBanned = settings?.moderation?.bannedAuthors;
                const now = Date.now();
                const entries: { key: string; bannedUntil: number | null }[] = !rawBanned
                  ? []
                  : Array.isArray(rawBanned)
                  ? rawBanned.map((name) => ({ key: name, bannedUntil: null }))
                  : Object.entries(rawBanned)
                      .map(([k, rec]) => ({
                        key: k,
                        bannedUntil:
                          (rec as { bannedUntil?: number | null } | undefined)?.bannedUntil ?? null
                      }))
                      .filter(({ bannedUntil }) => bannedUntil === null || bannedUntil > now);

                const resolveLabel = (k: string) => {
                  const b = booths.find(
                    (item) => item.id === k || item.organization === k || item.name === k
                  );
                  if (b) return `${b.name}（${b.organization}）`;
                  const s = timeline.find((item) => item.id === k || item.performer === k);
                  if (s) return `${s.performer}「${s.title}」`;
                  return k;
                };

                return (
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-800 flex items-center justify-between">
                      <span>現在制限中の投稿者一覧（{entries.length}件）</span>
                    </h4>

                    {entries.length === 0 ? (
                      <div className="p-6 bg-slate-50 rounded-xl text-center text-slate-400 font-bold">
                        現在、投稿制限を受けているユーザー・団体はいません（健全に運営中）
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {entries.map(({ key, bannedUntil }) => (
                          <div
                            key={key}
                            className="p-3 bg-red-50 rounded-xl flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                              <span className="font-black text-red-950 truncate">
                                {resolveLabel(key)}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-red-200 text-red-800 font-black whitespace-nowrap">
                                {bannedUntil === null
                                  ? '無期限の制限中'
                                  : `一時制限中（残り約${Math.ceil((bannedUntil - now) / 60000)}分）`}
                                {decorEmoji(' 🚫', showEmoji)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (onToggleBanAuthor) {
                                  const label = resolveLabel(key);
                                  onToggleBanAuthor(key);
                                  setModerationSuccess(`「${label}」の制限を解除しました`);
                                  setTimeout(() => setModerationSuccess(''), 2500);
                                }
                              }}
                              className="px-3 py-1 bg-white hover:bg-slate-100 text-red-700 font-black rounded-lg whitespace-nowrap shrink-0 cursor-pointer text-[11px]"
                            >
                              制限を解除する
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
);
