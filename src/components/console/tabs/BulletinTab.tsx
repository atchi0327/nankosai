import React from 'react';
import { BulletinPost } from '../../../types';
import { MessageSquare, CheckCircle2, Trash2 } from 'lucide-react';

interface BulletinTabProps {
  bulletinSuccess: any;
  handleSubmitBulletin: (e: React.FormEvent) => void;
  currentBulletinAuthorName: any;
  setBulletinTag: any;
  bulletinTag: any;
  bulletinContent: any;
  setBulletinContent: any;
  currentUser: any;
  bulletinPosts: any;
  canDeletePost: (post: BulletinPost) => boolean;
  onDeleteBulletinPost: any;
  confirmingDeletePostId: any;
  setConfirmingDeletePostId: any;
}

export const BulletinTab: React.FC<BulletinTabProps> = ({
  bulletinSuccess,
  handleSubmitBulletin,
  currentBulletinAuthorName,
  setBulletinTag,
  bulletinTag,
  bulletinContent,
  setBulletinContent,
  currentUser,
  bulletinPosts,
  canDeletePost,
  onDeleteBulletinPost,
  confirmingDeletePostId,
  setConfirmingDeletePostId
}) => (
  <div className="space-y-4">
              {bulletinSuccess && (
                <div className="p-3 bg-emerald-50 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{bulletinSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSubmitBulletin} className="p-4 bg-slate-50 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-theme" />
                    <span>掲示板に速報を投稿</span>
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    投稿者名: {currentBulletinAuthorName}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ハッシュタグ（速報タグ・任意）
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {[
                      '#整理券速報',
                      '#残りわずか',
                      '#大盛況',
                      '#タイムセール',
                      '#ライブ速報',
                      '#準備完了',
                      '#今すぐ入れる',
                      '#完売御礼'
                    ].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setBulletinTag(bulletinTag === st ? '' : st)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                          bulletinTag === st
                            ? 'bg-theme text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={bulletinTag}
                    onChange={(e) => setBulletinTag(e.target.value)}
                    placeholder="タグなし（必要な場合のみ選択または入力）"
                    className="w-full px-3 py-2 rounded-xl bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-theme"
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  value={bulletinContent}
                  onChange={(e) => setBulletinContent(e.target.value)}
                  placeholder="来場者へのお知らせを入力してください（例: たこ焼き完売御礼！ご来店ありがとうございました）"
                  className="w-full p-2.5 bg-white rounded-xl text-xs sm:text-sm font-semibold focus:outline-hidden focus:ring-2 focus:ring-theme"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!bulletinContent.trim()}
                    className="px-5 py-2 bg-theme hover:bg-theme-dark text-white text-xs font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    掲示板に投稿する
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-black text-slate-700">
                  {currentUser.role === 'admin' ? '全投稿の管理（削除）' : '自団体の投稿履歴・削除'}
                </h4>
                <div className="space-y-2">
                  {bulletinPosts
                    .filter((p) => canDeletePost(p))
                    .map((post) => (
                      <div
                        key={post.id}
                        className="p-3 bg-slate-50 rounded-xl flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-slate-900">{post.authorName}</span>
                            <span className="text-[10px] text-slate-400">{post.timestamp}</span>
                          </div>
                          <p className="text-slate-700 font-medium line-clamp-2">{post.content}</p>
                        </div>
                        {onDeleteBulletinPost && (
                          <div className="shrink-0">
                            {confirmingDeletePostId === post.id ? (
                              <div className="flex items-center gap-1 bg-red-50 rounded p-1">
                                <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteBulletinPost(post.id);
                                    setConfirmingDeletePostId(null);
                                  }}
                                  className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                >
                                  はい
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingDeletePostId(null)}
                                  className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmingDeletePostId(post.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                title="投稿を削除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
);
