const normalizeStageVenue = (
    stageId?: string,
    stageLocation?: string,
    currentSettings?: FestivalSettings
  ): { id: 'gym1' | 'hall'; label: string } => {
    const gymName = currentSettings?.gymCustomName || '第1体育館';
    const hallName = currentSettings?.hallCustomName || '1Fホール（ストリートパフォーマンス）';
    if (stageId === 'hall' || (stageLocation && stageLocation.includes('ホール'))) {
      return { id: 'hall', label: hallName };
    }
    return { id: 'gym1', label: gymName };
  };

  const handleStartEditStageDetail = (ev: TimelineEvent) => {
    setEditingStageId(ev.id);
    setEditStageTitle(ev.title);
    setEditStagePerformer(ev.performer);
    setEditStageDay(ev.day);
    setEditStageStartTime(ev.startTime);
    setEditStageEndTime(ev.endTime);
    const normalized = normalizeStageVenue(ev.stageId, ev.stageLocation, settings);
    setEditStageVenueId(normalized.id);
    setEditStageCategory(ev.category || '吹奏楽');
    setEditStageDesc(ev.description || '');
    setEditStageHighlights((ev.highlights || []).join(', '));
    setEditStageInstagram(ev.sns?.instagram || '');
    setEditStageTwitter(ev.sns?.twitter || '');
  };

  const handleSaveStageDetail = (eventId: string) => {
    if (!onUpdateStageEvent) return;
    const parsedHighlights = editStageHighlights
      .split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const venueInfo = normalizeStageVenue(editStageVenueId, undefined, settings);
    const ig = editStageInstagram.trim();
    const tw = editStageTwitter.trim();

    onUpdateStageEvent(eventId, {
      title: editStageTitle.trim(),
      performer: editStagePerformer.trim(),
      day: editStageDay,
      startTime: editStageStartTime.trim(),
      endTime: editStageEndTime.trim(),
      stageId: venueInfo.id,
      stageLocation: venueInfo.label,
      category: editStageCategory as any,
      description: editStageDesc.trim(),
      highlights: parsedHighlights,
      sns: ig || tw ? { instagram: ig || undefined, twitter: tw || undefined } : undefined
    });

    setEditingStageId(null);
    setStageSaveSuccess('公演詳細（日程・時間・会場・ジャンル・紹介文・SNS）を保存しました');
    setTimeout(() => setStageSaveSuccess(''), 2500);
    soundManager.playSuccess();
  };

  const handleCreateStageEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageTitle.trim() || !onAddNewStageEvent) return;

    const venueInfo = normalizeStageVenue(newStageId, newStageLocation, settings);

    const newEv: TimelineEvent = {
      id: `stage-${Date.now()}`,
      title: newStageTitle.trim(),
      performer: newStagePerformer.trim() || '出演団体',
      day: newStageDay,
      startTime: newStageStartTime,
      endTime: newStageEndTime,
      stageId: venueInfo.id,
      stageLocation: venueInfo.label,
      category: newStageCategory as any,
      description: newStageDesc.trim(),
      highlights: [],
      status: 'preparing',
      delayMinutes: 0
    };

    onAddNewStageEvent(newEv);
    setIsCreatingStageEvent(false);
    setNewStageTitle('');
    setNewStagePerformer('');
    setNewStageDesc('');
    setStageSaveSuccess(`🎉 新規公演「${newEv.title}」を登録しました！`);
    setTimeout(() => setStageSaveSuccess(''), 3000);
    soundManager.playSuccess();
  };

  const handleDeleteCurrentStageEvent = () => {
    if (!currentStageEvent || !onDeleteStageEvent) return;
    onDeleteStageEvent(currentStageEvent.id);
    const remaining = timeline.filter((t) => t.id !== currentStageEvent.id);
    if (remaining.length > 0) {
      setSelectedStageEventId(remaining[0].id);
    }
    setConfirmingDeleteStage(false);
    setStageSaveSuccess('公演を削除しました');
    setTimeout(() => setStageSaveSuccess(''), 2500);
  };

  // --- Handlers for Stamp Rally (Utilitarian & Manual Prize Adjustments) ---
  const handleAdjustPrizesRemaining = (delta: number) => {
    const nextVal = Math.max(0, (statPrizesRemaining || 0) + delta);
    setStatPrizesRemaining(nextVal);
    soundManager.playPop();
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizesRemaining: nextVal,
        totalPrizes: statTotalPrizes,
        prizeAlertThreshold: statPrizeAlertThreshold,
        lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
      });
    }
    setStampSaveSuccess(`景品残数を ${nextVal} 個に更新しました`);
    setTimeout(() => setStampSaveSuccess(''), 2000);
  };

  const handleUpdateDirectPrizesRemaining = (newCount: number) => {
    const nextVal = Math.max(0, newCount);
    setStatPrizesRemaining(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizesRemaining: nextVal,
        totalPrizes: statTotalPrizes,
        prizeAlertThreshold: statPrizeAlertThreshold,
        lastUpdated: `${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2, '0')} 更新`
      });
    }
  };

  const handleUpdatePrizeAlertThreshold = (threshold: number) => {
    const nextVal = Math.max(0, threshold);
    setStatPrizeAlertThreshold(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        prizeAlertThreshold: nextVal,
        prizesRemaining: statPrizesRemaining,
        totalPrizes: statTotalPrizes
      });
    }
  };

  const handleUpdateTotalPrizes = (total: number) => {
    const nextVal = Math.max(0, total);
    setStatTotalPrizes(nextVal);
    if (onUpdateStampStats) {
      onUpdateStampStats({
        totalPrizes: nextVal,
        prizesRemaining: statPrizesRemaining,
        prizeAlertThreshold: statPrizeAlertThreshold
      });
    }
  };

  const handleCreateStampSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpotTitle.trim() || !onAddNewStampSpot) return;

    const newSpot: StampSpot = {
      id: `spot-${Date.now()}`,
      title: newSpotTitle.trim(),
      location: newSpotLocation.trim() || '校内特設スポット',
      hint: newSpotHint.trim() || '看板の近くを探してみよう！',
      icon: '🎯',
      secretCode: newSpotCode.trim() || `${Math.floor(1000 + Math.random() * 9000)}`,
      collected: false,
      order: stampSpots.length + 1,
      rewardTag: newSpotReward.trim() || '景品引換'
    };

    onAddNewStampSpot(newSpot);
    setIsCreatingStampSpot(false);
    setNewSpotTitle('');
    setNewSpotLocation('');
    setNewSpotHint('');
    setNewSpotCode('');
    setStampSaveSuccess(`🎉 新規スタンプスポット「${newSpot.title}」を追加しました！`);
    setTimeout(() => setStampSaveSuccess(''), 3000);
  };

  const handleDeleteStampSpot = (spotId: string) => {
    if (!onDeleteStampSpot) return;
    onDeleteStampSpot(spotId);
    setConfirmingDeleteSpotId(null);
    setStampSaveSuccess('スタンプスポットを削除しました');
    setTimeout(() => setStampSaveSuccess(''), 2500);
  };

  // --- Handlers for Lost Item ---
  const handleRegisterLostItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lostTitle.trim()) return;

    onAddLostItem({
      title: lostTitle.trim(),
      category: lostCategory,
      description: lostDesc.trim() || '詳細なし',
      foundLocation: lostLocation.trim() || '校内',
      foundTime: lostTime.trim() || '本日',
      storageLocation: lostStorage.trim() || '本部総合案内所（本館1F）',
      status: 'stored',
      reportedBy: lostReporter.trim() || currentUser.displayName
    });

    setLostTitle('');
    setLostDesc('');
    setLostLocation('');
    setLostTime('');
    setLostSuccess('忘れ物を登録しました');
    setTimeout(() => setLostSuccess(''), 2500);
  };

 // --- Handlers for Bulletin Post ---
  const handleSubmitBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulletinContent.trim()) return;

    // 1. 投稿制限（BAN）チェック（管理コンソールからの貫通を防止）
    if (currentUser.role !== 'admin') {
      const rawBanned = settings?.moderation?.bannedAuthors;
      const keysToCheck = [
        currentUser.assignedBoothId,
        currentUser.assignedStageEventId,
        currentUser.displayName,
        currentUser.name,
        currentUser.assignedBoothName,
        currentBooth?.organization,
        currentBooth?.name
      ].filter(Boolean) as string[];

      const isBanned = keysToCheck.some((k) => checkIsBanned(rawBanned, k));
      if (isBanned) {
        alert('⚠️ 運営委員会により投稿が一時制限されています。');
        return;
      }

      // 2. 連投インターバル制限チェック
      const limitMins = settings?.moderation?.globalRateLimitMinutes || 0;
      if (limitMins > 0) {
        const limitMs = limitMins * 60 * 1000;
        const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
        const lastPostTime = Number(localStorage.getItem(lastPostKey) || '0');
        const now = Date.now();
        if (now - lastPostTime < limitMs) {
          const remainingMin = Math.ceil((limitMs - (now - lastPostTime)) / 60000);
          alert(`⚠️ 連投制限中: 前回の投稿から ${limitMins}分間 は再投稿できません（残り約 ${remainingMin}分）。`);
          return;
        }
      }
    }

    const authorName =
      currentUser.role === 'admin'
        ? '南高祭運営委員会'
        : currentUser.role === 'booth_staff'
        ? (currentBooth ? `${currentBooth.organization}「${currentBooth.name}」` : currentUser.displayName)
        : currentUser.role === 'stage_staff'
        ? currentUser.displayName
        : '関係者スタッフ';

    const role: 'admin' | 'booth_member' | 'stage_member' =
      currentUser.role === 'admin'
        ? 'admin'
        : currentUser.role === 'booth_staff'
        ? 'booth_member'
        : 'stage_member';

    const category =
      currentUser.role === 'admin'
        ? '運営委員会'
        : currentUser.role === 'booth_staff'
        ? 'ブース'
        : 'ステージ発表';

    onAddBulletinPost({
      authorName,
      posterType: currentUser.role === 'admin' ? 'admin' : currentUser.role === 'booth_staff' ? 'booth' : 'stage',
      role,
      category,
      tag: bulletinTag.startsWith('#') ? bulletinTag : `#${bulletinTag}`,
      content: bulletinContent.trim(),
      relatedBoothId:
        currentUser.role === 'booth_staff' ? (currentUser.assignedBoothId || selectedBoothId) : undefined,
      relatedStageEventId:
        currentUser.role === 'stage_staff' ? (currentUser.assignedStageEventId || selectedStageEventId) : undefined
    });

    try {
      const lastPostKey = `minami_last_post_${currentUser.username || currentUser.name}`;
      localStorage.setItem(lastPostKey, String(Date.now()));
    } catch {}

    setBulletinContent('');
    setBulletinSuccess('掲示板に投稿しました');
    setTimeout(() => setBulletinSuccess(''), 2500);
  };

  // Filter accessible posts for deletion in Bulletin tab
  const canDeletePost = (post: BulletinPost) => {
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'booth_staff') {
      if (currentUser.assignedBoothId && post.relatedBoothId === currentUser.assignedBoothId) return true;
      if (post.authorName === currentUser.displayName || post.authorName === currentUser.assignedBoothName) return true;
    }
    if (currentUser.role === 'stage_staff') {
      if (currentUser.assignedStageEventId && post.relatedStageEventId === currentUser.assignedStageEventId) return true;
      if (post.authorName === currentUser.displayName) return true;
    }
    return false;
  };

  // --- Handlers for Emergency Broadcast ---
  const handleSubmitEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    onAddAnnouncement({
      title: annTitle.trim(),
      content: annContent.trim(),
      urgency: annUrgency,
      category: annCategory
    });

    soundManager.playEmergencyAlert();
    setAnnTitle('');
    setAnnContent('');
    setAnnSuccess('全端末へアナウンスを発信しました');
    setTimeout(() => setAnnSuccess(''), 2500);
  };

  

  return (
    <div
      id="staff-console-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-3xl w-full max-w-6xl h-[90vh] sm:h-[88vh] flex flex-col shadow-2xl border-4 border-[#4ECDC4] overflow-hidden text-[#2F2F2F]">
        {/* Utilitarian Plain Header */}
        <div className="px-4 sm:px-6 py-3 bg-[#2F2F2F] text-white flex items-center justify-between shrink-0 border-b-2 border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-[#FFE66D]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-black flex items-center gap-2">
                <span>関係者管理コンソール</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-700 text-[#FFE66D]">
                  {currentUser.role === 'admin'
                    ? '南高祭運営委員会（全権限）'
                    : currentUser.role === 'stage_staff'
                    ? '公演・ステージ担当'
                    : 'ブース担当'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium">
                ログイン中: {currentUser.displayName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (STRICTLY ROLE-FILTERED) */}
        <div className="bg-slate-100 px-3 sm:px-5 pt-2.5 pb-1.5 md:pb-2 border-b border-slate-200 flex md:flex-wrap items-center gap-1.5 overflow-x-auto md:overflow-x-visible whitespace-nowrap shrink-0 text-xs font-black">
          {/* Booth Staff or Admin: Booth Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <button
              onClick={() => setActiveTab('booth')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'booth'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Sliders className="w-4 h-4 shrink-0 text-slate-600" />
              <span>ブース管理</span>
            </button>
          )}

          {/* Stage Staff or Admin: Stage Tab */}
          {(currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <button
              onClick={() => setActiveTab('schedule')}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                activeTab === 'schedule'
                  ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0 text-slate-600" />
              <span>公演進行</span>
            </button>
          )}

          {/* Bulletin Tab for everyone */}
          <button
            onClick={() => setActiveTab('bulletin')}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
              activeTab === 'bulletin'
                ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 text-slate-600" />
            <span>掲示板管理</span>
          </button>

          {/* Admin Only Tabs */}
          {currentUser.role === 'admin' && (
            <>
              <button
                onClick={() => setActiveTab('settings')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-white border-slate-300 text-teal-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0 text-teal-600" />
                <span>全体設定</span>
              </button>

              <button
                onClick={() => setActiveTab('moderation')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-white border-slate-300 text-purple-700 -mb-px shadow-xs font-black'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Ban className="w-4 h-4 shrink-0 text-purple-600" />
                <span>投稿制限</span>
              </button>

              <button
                onClick={() => setActiveTab('stamp')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'stamp'
                    ? 'bg-white border-slate-300 text-[#FF6B6B] -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Award className="w-4 h-4 shrink-0 text-[#FF6B6B]" />
                <span>スタンプ・景品</span>
              </button>

              <button
                onClick={() => setActiveTab('lost_item')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'lost_item'
                    ? 'bg-white border-slate-300 text-slate-900 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <PackageSearch className="w-4 h-4 shrink-0 text-slate-600" />
                <span>忘れ物管理</span>
              </button>

              <button
                onClick={() => setActiveTab('emergency')}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2.5 rounded-t-xl flex items-center gap-1.5 transition-colors border-t-2 border-x-2 cursor-pointer ${
                  activeTab === 'emergency'
                    ? 'bg-white border-slate-300 text-red-600 -mb-px shadow-xs'
                    : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Megaphone className="w-4 h-4 shrink-0 text-red-600" />
                <span>緊急アナウンス</span>
              </button>
            </>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto [scrollbar-gutter:stable] space-y-4 flex-1">
          {/* ================= TAB: BOOTH MANAGEMENT ================= */}
          {activeTab === 'booth' && (currentUser.role === 'admin' || currentUser.role === 'booth_staff') && (
            <div className="space-y-4">
              {boothSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{boothSaveSuccess}</span>
                </div>
              )}

              {/* Booth Selector (Admin can switch or create; Staff is locked to their booth) */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-[#FF6B6B]" />
                    <span>対象ブース</span>
                  </label>
                 {currentUser.role === 'admin' && !isDirectBoothEdit && (
                    <button
                      onClick={() => setIsCreatingBooth((p) => !p)}
                      className="px-2.5 py-1 bg-[#2F2F2F] text-white hover:bg-black rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規ブース追加</span>
                    </button>
                  )}
                </div>

                {currentUser.role === 'admin' && !isDirectBoothEdit ? (
                  <select
                    value={selectedBoothId}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-[#4ECDC4]"
                  >
                    {booths.map((b) => (
                      <option key={b.id} value={b.id}>
                        [{b.organization}] {b.name} ({b.locationName})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-black text-slate-900">
                    [{currentBooth?.organization}] {currentBooth?.name} ({currentBooth?.locationName})
                  </div>
                )}

                {/* Moderation restriction indicator for this booth */}
                {currentBooth && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-600 font-bold text-[11px]">掲示板投稿ステータス:</span>
                      {checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.organization) ||
                      checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.name) ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-red-100 text-red-800 flex items-center gap-1">
                          <Ban className="w-3 h-3" /> 制限中（投稿不可）
                        </span>
                      ) : (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> 正常（投稿可能）
                        </span>
                      )}
                    </div>

                    {currentUser.role === 'admin' && onToggleBanAuthor && (
                      <button
                        type="button"
                        onClick={() => onToggleBanAuthor(currentBooth.organization)}
                        className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
                      >
                        {checkIsBanned(settings?.moderation?.bannedAuthors, currentBooth.organization)
                          ? '制限を解除する'
                          : 'この団体に投稿制限をかける'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* New Booth Form Modal / Collapse for Admin */}
              {isCreatingBooth && currentUser.role === 'admin' && (
                <form onSubmit={handleCreateBooth} className="p-4 bg-amber-50/60 border-2 border-amber-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="font-black text-xs sm:text-sm text-amber-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規出展団体（ブース）登録</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      required
                      placeholder="ブース名"
                      value={newBoothName}
                      onChange={(e) => setNewBoothName(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="団体名（クラス・部活・有志名）"
                      value={newBoothOrg}
                      onChange={(e) => setNewBoothOrg(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <select
                      value={newBoothCategory}
                      onChange={(e) => setNewBoothCategory(e.target.value as BoothCategory)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="屋台">🍳 屋台</option>
                      <option value="クラブ">🎺 クラブ</option>
                      <option value="有志団体">✨ 有志団体</option>
                      <option value="飲食店">☕ 飲食店</option>
                      <option value="縁日">🎯 縁日</option>
                      <option value="お化け屋敷">👻 お化け屋敷</option>
                      <option value="アトラクション">🎪 アトラクション</option>
                      <option value="カジノ">♠️ カジノ</option>
                      <option value="脱出ゲーム">🧪 脱出ゲーム</option>
                    </select>
                    <input
                      placeholder="配置場所（本館 2F 201教室 等）"
                      value={newBoothLocation}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewBoothLocation(val);
                        const resolved = resolveAutoPinFromLocation(val);
                        if (resolved) {
                          setNewBoothFloor(resolved.floor);
                          setNewBoothPinCoords(resolved.coords);
                        }
                      }}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      placeholder="サービス内容・特徴タグ（カンマ「,」区切り 例: Meta Quest 3使用, ランキング表示）"
                      value={newBoothHighlights}
                      onChange={(e) => setNewBoothHighlights(e.target.value)}
                      className="sm:col-span-2 p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <label className="sm:col-span-2 flex items-center gap-2 p-2 bg-white border border-slate-300 rounded-xl font-bold text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newBoothHasStamp}
                        onChange={(e) => setNewBoothHasStamp(e.target.checked)}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      <span>スタンプラリー対象施設にする</span>
                    </label>

                    <div className="sm:col-span-2">
                      {renderPinPickerMap(
                        newBoothFloor,
                        setNewBoothFloor,
                        newBoothPinCoords,
                        setNewBoothPinCoords,
                        newBoothLocation
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCreatingBooth(false)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-lg cursor-pointer"
                    >
                      ブースを登録
                    </button>
                  </div>
                </form>
              )}

              
              {/* Admin Bulk Close All Booths */}
              {currentUser?.role === 'admin' && onCloseAllBooths && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black text-purple-900">全体公開終了・一括ステータス変更</p>
                    <p className="text-[11px] font-bold text-purple-700">
                      全団体のステータスを「完売 / 終了」に一括変更します
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('全団体のステータスを一括で「完売 / 終了」に変更しますか？')) {
                        soundManager.playPop();
                        onCloseAllBooths();
                        setCongestion('sold_out');
                        setWaitTime(0);
                        setStatusMessage('本日の一般公開は終了しました');
                        setBoothSaveSuccess('全団体を一括で「完売 / 終了」に更新しました');
                        setTimeout(() => setBoothSaveSuccess(''), 3000);
                      }
                    }}
                    className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    🟣 全団体を一括で終了にする
                  </button>
                </div>
              )}

              {/* Congestion Level Standard Selector (Strictly normal sized, no huge icons) */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700">混雑状況（リアルタイム反映）</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                  {[
                    { id: 'vacant', label: '🟢 空いている', color: 'border-[#4ECDC4] text-[#00796B] bg-[#E8F8F5]' },
                    { id: 'moderate', label: '🟡 やや混雑', color: 'border-[#FFE66D] text-[#8B4513] bg-[#FFFDE7]' },
                    { id: 'crowded', label: '🟠 混雑中', color: 'border-[#FFA07A] text-[#E65100] bg-[#FFF3E0]' },
                    { id: 'very_crowded', label: '🔴 大行列', color: 'border-[#FF6B6B] text-[#C62828] bg-[#FFF0F0]' },
                    { id: 'sold_out', label: '🟣 完売 / 終了', color: 'border-[#BA68C8] text-[#6A1B9A] bg-[#F3E5F5]' }
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => {
                        const targetId = currentBooth?.id || selectedBoothId;
                        const nextCongestion = level.id as CongestionLevel;
                        soundManager.playPop();
                        setCongestion(nextCongestion);
                        if (targetId) {
                          if (!selectedBoothId) setSelectedBoothId(targetId);
                          onUpdateBooth(targetId, { congestion: nextCongestion });
                          setBoothSaveSuccess(`混雑状況を「${level.label}」に即時反映しました`);
                          setTimeout(() => setBoothSaveSuccess(''), 2000);
                        }
                      }}
                      className={`p-2 rounded-xl border-2 transition-all text-center cursor-pointer ${level.color} ${
                        congestion === level.id ? 'ring-2 ring-slate-800 font-black shadow-xs' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wait Time & Status Message */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-black text-slate-700">待ち時間（分）</label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    step="5"
                    value={waitTime}
                    onChange={(e) => setWaitTime(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-black text-slate-700">来場者へのお知らせ・状況一言</label>
                  <input
                    type="text"
                    value={statusMessage}
                    onChange={(e) => setStatusMessage(e.target.value)}
                    placeholder="例: 只今焼き立てをご提供中！残りわずかです"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold mt-1"
                  />
                </div>

                {/* 企画ジャンル変更 */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    企画ジャンル（パンフレット表記）
                  </label>
                  <select
                    value={editBoothCategory}
                    onChange={(e) => setEditBoothCategory(e.target.value as BoothCategory)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800"
                  >
                    <option value="屋台">🍳 屋台</option>
                    <option value="クラブ">🎺 クラブ</option>
                    <option value="有志団体">✨ 有志団体</option>
                    <option value="飲食店">☕ 飲食店</option>
                    <option value="縁日">🎯 縁日</option>
                    <option value="お化け屋敷">👻 お化け屋敷</option>
                    <option value="アトラクション">🎪 アトラクション</option>
                    <option value="カジノ">♠️ カジノ</option>
                    <option value="脱出ゲーム">🧪 脱出ゲーム</option>
                  </select>
                </div>

                {/* Booth Description */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    企画紹介・説明文
                  </label>
                
                {/* Booth Description */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    企画紹介・説明文
                  </label>
                  <textarea
                    rows={2}
                    value={descriptionText}
                    onChange={(e) => setDescriptionText(e.target.value)}
                    placeholder="例: ご希望の文字を葉書に筆で書いて無料でお渡しします。ぜひ1F書道教室にお越しください！"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800"
                  />
                </div>

                {/* Service / Feature Tags (menuOrHighlights) */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="text-xs font-black text-slate-700">
                    サービス内容・特徴タグ（カンマ「,」区切りで複数入力）
                  </label>
                  <input
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    placeholder="例: Meta Quest 3使用, ランキング表示, 自作ゲーム体験"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-800"
                  />
                  <p className="text-[11px] text-slate-500 font-medium">
                    ※詳細画面に「✓ タグ名」のバッジとして表示されます（下の「変更を保存」で反映）
                  </p>
                </div>
              </div>

              {/* Map Pin Location Picker */}
              {renderPinPickerMap(
                pinFloor,
                setPinFloor,
                pinCoords,
                setPinCoords,
                currentBooth?.locationName
              )}

              {/* Custom Logo Image Upload */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#4ECDC4]" />
                  <span>ブースロゴ・写真画像の設定</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-16 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-2xl">{logoIcon || '🎪'}</span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>画像を選択</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePasteLogo}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>📋 画像を貼り付け</span>
                      </button>
                    </div>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoUrl(undefined);
                          if (currentBooth) onUpdateBooth(selectedBoothId, { logoUrl: undefined });
                        }}
                        className="text-[11px] text-red-600 font-bold hover:underline cursor-pointer block"
                      >
                        画像を削除
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* SNS Links Settings */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                <label className="text-xs font-black text-slate-700 block">
                  公式SNSリンク（設定すると一覧・詳細にアイコンが表示されます）
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-pink-700 block mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://www.instagram.com/..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      X (旧Twitter) URL
                    </label>
                    <input
                      type="url"
                      value={twitterUrl}
                      onChange={(e) => setTwitterUrl(e.target.value)}
                      placeholder="https://x.com/..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>
              
              {/* Stamp Rally Target Setting */}
              <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-2xl">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>スタンプラリー対象施設の設定</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextHasStamp = !hasStamp;
                      setHasStamp(nextHasStamp);
                      if (currentBooth) {
                        onUpdateBooth(currentBooth.id, {
                          hasStamp: nextHasStamp
                        });
                        setBoothSaveSuccess(
                          nextHasStamp
                            ? 'スタンプラリー対象施設に設定しました'
                            : 'スタンプラリー対象から解除しました'
                        );
                        setTimeout(() => setBoothSaveSuccess(''), 2000);
                      }
                      soundManager.playClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                      hasStamp
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {hasStamp ? (
                      <>
                        <ToggleRight className="w-4 h-4" />
                        <span>対象施設 ON</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4" />
                        <span>対象外 OFF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Menu Items & Sold Out Management */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-amber-600" />
                    <span>メニュー・商品一覧（完売設定）</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingMenu((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>メニュー追加</span>
                  </button>
                </div>

                {isAddingMenu && (
                  <form onSubmit={handleAddNewMenuItem} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">商品名</label>
                        <input
                          required
                          placeholder="例: 特製たこ焼き 6個入"
                          value={newMenuName}
                          onChange={(e) => setNewMenuName(e.target.value)}
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">価格（数字のみで自動¥付与・空欄は¥0）</label>
                        <input
                          placeholder="例: 400"
                          value={newMenuPrice}
                          onChange={(e) => setNewMenuPrice(e.target.value)}
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                      <input
                        placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                        value={newMenuDesc}
                        onChange={(e) => setNewMenuDesc(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600">アレルギー表示（カンマ「,」区切り）</label>
                      <input
                        placeholder="例: 卵, 乳, 小麦（未入力の場合は なし）"
                        value={newMenuAllergensText}
                        onChange={(e) => setNewMenuAllergensText(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-0.5"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingMenu(false)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg font-bold cursor-pointer"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#2F2F2F] text-white rounded-lg font-bold cursor-pointer"
                      >
                        追加
                      </button>
                    </div>
                  </form>
                )}

                {menuItems.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium py-2">登録されたメニューはありません。</p>
                ) : (
                  <div className="space-y-2">
                    {menuItems.map((item) => {
                      const isEditing = editingMenuId === item.id;
                      return (
                        <div
                          key={item.id}
                          className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className={`font-black ${item.isSoldOut ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {item.name}
                              </span>
                              <span className="ml-2 font-mono text-slate-500 font-bold">{item.price}</span>
                              {item.description && (
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">{item.description}</p>
                              )}
                              {item.allergens && item.allergens.length > 0 && (
                                <p className="text-[10px] text-amber-700 font-bold mt-0.5">
                                  アレルギー: {item.allergens.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingMenuId(null);
                                  } else {
                                    setEditingMenuId(item.id);
                                    setEditMenuName(item.name);
                                    setEditMenuPrice(item.price);
                                    setEditMenuDesc(item.description || '');
                                    setEditMenuAllergens((item.allergens || []).join(', '));
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg font-bold text-xs bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                {isEditing ? '閉じる' : '編集'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSoldOut(item.id)}
                                className={`px-2.5 py-1 rounded-lg font-black text-xs cursor-pointer transition-colors ${
                                  item.isSoldOut
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                }`}
                              >
                                {item.isSoldOut ? '完売中 (解除)' : '完売にする'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMenuItem(item.id)}
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="pt-2 border-t border-slate-200 space-y-2 bg-white p-2.5 rounded-lg">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">商品名</label>
                                  <input
                                    value={editMenuName}
                                    onChange={(e) => setEditMenuName(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600">価格</label>
                                  <input
                                    value={editMenuPrice}
                                    onChange={(e) => setEditMenuPrice(e.target.value)}
                                    className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">紹介文</label>
                                <input
                                  value={editMenuDesc}
                                  onChange={(e) => setEditMenuDesc(e.target.value)}
                                  placeholder="例: 焼きたて熱々！特製ソースたっぷり"
                                  className="w-full p-1.5 border border-slate-300 rounded-lg font-medium mt-0.5"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600">
                                  アレルギー表示（カンマ「,」区切り）
                                </label>
                                <input
                                  value={editMenuAllergens}
                                  onChange={(e) => setEditMenuAllergens(e.target.value)}
                                  placeholder="例: 卵, 乳, 小麦（ない場合は なし）"
                                  className="w-full p-1.5 border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMenuId(null)}
                                  className="px-2.5 py-1 bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                                >
                                  キャンセル
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const targetId = currentBooth?.id || selectedBoothId;
                                    const parsedAllergens = editMenuAllergens
                                      .split(/[,、]/)
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                    const updated = menuItems.map((m) =>
                                      m.id === item.id
                                        ? {
                                            ...m,
                                            name: editMenuName.trim() || m.name,
                                            price: formatPriceWithYen(editMenuPrice),
                                            description: editMenuDesc.trim() || undefined,
                                            allergens: parsedAllergens.length > 0 ? parsedAllergens : ['なし']
                                          }
                                        : m
                                    );
                                    setMenuItems(updated);
                                    if (targetId) {
                                      onUpdateBooth(targetId, { menuItems: updated });
                                    }
                                    setEditingMenuId(null);
                                    soundManager.playPop();
                                  }}
                                  className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-black cursor-pointer"
                                >
                                  メニューを保存
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {currentUser.role === 'admin' ? (
                  confirmingDeleteBooth ? (
                    <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl p-1.5 animate-in fade-in">
                      <span className="text-xs font-bold text-red-700">本当に削除しますか？</span>
                      <button
                        type="button"
                        onClick={handleDeleteCurrentBooth}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-lg cursor-pointer"
                      >
                        削除実行
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDeleteBooth(false)}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteBooth(true)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>ブースを削除</span>
                    </button>
                  )
                ) : <div />}

                <button
                  type="button"
                  onClick={handleSaveBooth}
                  className="px-6 py-2.5 bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xs sm:text-sm font-black rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  ブース情報を保存・反映
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: STAGE MANAGEMENT & OPERATIONS DASHBOARD ================= */}
          {activeTab === 'schedule' && (currentUser.role === 'admin' || currentUser.role === 'stage_staff') && (
            <div className="space-y-4">
              {stageSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stageSaveSuccess}</span>
                </div>
              )}

              {/* Stage Dashboard Header & Controls */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black">
                      <Radio className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">ステージ発表・進行管理コンソール</h3>
                      <p className="text-[11px] text-slate-300">
                        1団体目終了時に「終了」、2団体目開始時に「開始」を押すだけで遅延時間を自動算出します
                      </p>
                    </div>
                  </div>

                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setIsCreatingStageEvent((p) => !p)}
                      className="px-3 py-1.5 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-slate-900 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer self-start sm:self-auto transition-all shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新規公演を追加</span>
                    </button>
                  )}
                </div>

                {/* Day & Venue Filter Tabs */}
                {currentUser.role === 'admin' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
                    {/* Day Filter */}
                    <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setStageOpsDayFilter(1)}
                        className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                          stageOpsDayFilter === 1
                            ? 'bg-teal-500 text-slate-900 shadow-xs'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Day 1 (7/11 土)
                      </button>
                      <button
                        type="button"
                        onClick={() => setStageOpsDayFilter(2)}
                        className={`px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ${
                          stageOpsDayFilter === 2
                            ? 'bg-teal-500 text-slate-900 shadow-xs'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Day 2 (7/12 日)
                      </button>
                    </div>

                    {/* Venue Filter（第1体育館 と 1Fホール のみ） */}
                    <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
                      {[
                        { id: 'all', label: '全会場' },
                        { id: 'gym1', label: `🏟️ ${settings?.gymCustomName || '第1体育館'}` },
                        { id: 'hall', label: `🎤 ${settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}` }
                      ].map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setStageOpsVenueFilter(v.id as any)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${
                            stageOpsVenueFilter === v.id
                              ? 'bg-white text-slate-900 font-black shadow-xs'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>
               )}
              </div>

              {/* Venue Operation Mode Control Cards (Gym / Courtyard / Hall) - Admin Only */}
              {currentUser.role === 'admin' && (
                <div className="space-y-2.5">
                  {[
                    {
                      id: 'gym1' as const,
                      icon: '🏟️',
                      name: settings?.gymCustomName || '第1体育館',
                      mode: gymOperationMode,
                      setMode: setGymOperationMode,
                      settingKey: 'gymOperationMode' as const,
                      defaultNote: 'ステージ係員による手動操作、または定刻自動進行に切替可能'
                    },
                    {
                      id: 'hall' as const,
                      icon: '🎤',
                      name: settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）',
                      mode: hallOperationMode,
                      setMode: setHallOperationMode,
                      settingKey: 'hallOperationMode' as const,
                      defaultNote: '定刻スケジュール進行または手動操作・一時停止に切替可能'
                    }
                  ]
                    .filter((v) => stageOpsVenueFilter === 'all' || stageOpsVenueFilter === v.id)
                    .map((venue) => (
                      <div
                        key={venue.id}
                        className="p-3.5 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{venue.icon}</span>
                            <div>
                              <div className="text-xs font-black text-amber-950 flex items-center gap-2 flex-wrap">
                                <span>{venue.name} 進行ステータス</span>
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-md font-black ${
                                    venue.mode === 'auto_schedule'
                                      ? 'bg-teal-600 text-white'
                                      : venue.mode === 'manual'
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-red-600 text-white animate-pulse'
                                  }`}
                                >
                                  {venue.mode === 'auto_schedule'
                                    ? '⏱️ 定刻自動進行中'
                                    : venue.mode === 'manual'
                                    ? '🖐️ 手動操作モード'
                                    : '⚠️ 一時停止中'}
                                </span>
                              </div>
                              <p className="text-[11px] text-amber-900 font-medium mt-0.5">
                                {venue.mode === 'auto_schedule'
                                  ? venue.defaultNote
                                  : venue.mode === 'manual'
                                  ? '各公演の「開始」「終了」ボタンによる手動制御中'
                                  : '🚨 不測の事態・天候等によりプログラムが一時停止されています'}
                              </p>
                            </div>
                          </div>

                          {/* Mode Toggle Buttons */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('auto_schedule');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'auto_schedule' });
                                soundManager.playPop();
                                setStageSaveSuccess(`${venue.name}を「定刻自動進行モード」に設定しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'auto_schedule'
                                  ? 'bg-teal-700 text-white font-black shadow-xs'
                                  : 'bg-white/80 hover:bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              ⏱️ 定刻自動
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('manual');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'manual' });
                                soundManager.playPop();
                                setStageSaveSuccess(`${venue.name}を「手動操作モード」に設定しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'manual'
                                  ? 'bg-blue-700 text-white font-black shadow-xs'
                                  : 'bg-white/80 hover:bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              🖐️ 手動操作
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                venue.setMode('paused');
                                if (onUpdateSettings) onUpdateSettings({ [venue.settingKey]: 'paused' });
                                soundManager.playEmergencyAlert();
                                setStageSaveSuccess(`⚠️ ${venue.name}の進行を一時停止しました`);
                                setTimeout(() => setStageSaveSuccess(''), 2500);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                venue.mode === 'paused'
                                  ? 'bg-red-600 text-white font-black shadow-xs animate-pulse'
                                  : 'bg-red-100 hover:bg-red-200 text-red-800 border border-red-300'
                              }`}
                            >
                              ⏸️ 一時停止
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Admin New Stage Form */}
              {isCreatingStageEvent && currentUser.role === 'admin' && (
                <form onSubmit={handleCreateStageEvent} className="p-4 bg-teal-50/70 border-2 border-teal-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="font-black text-xs sm:text-sm text-teal-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>新規ステージ公演登録</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      required
                      placeholder="演目・公演名"
                      value={newStageTitle}
                      onChange={(e) => setNewStageTitle(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <input
                      required
                      placeholder="出演団体（クラス・部活名等）"
                      value={newStagePerformer}
                      onChange={(e) => setNewStagePerformer(e.target.value)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                    <select
                      value={newStageDay}
                      onChange={(e) => setNewStageDay(Number(e.target.value) as 1 | 2)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value={1}>Day 1 (7/11 土)</option>
                      <option value={2}>Day 2 (7/12 日)</option>
                    </select>
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={newStageStartTime}
                        onChange={(e) => setNewStageStartTime(e.target.value)}
                        className="w-1/2 p-2 bg-white border border-slate-300 rounded-xl font-bold font-mono"
                      />
                      <input
                        type="time"
                        value={newStageEndTime}
                        onChange={(e) => setNewStageEndTime(e.target.value)}
                        className="w-1/2 p-2 bg-white border border-slate-300 rounded-xl font-bold font-mono"
                      />
                    </div>
                    <select
                      value={newStageId === 'hall' ? 'hall' : 'gym1'}
                      onChange={(e) => {
                        const id = e.target.value as 'gym1' | 'hall';
                        setNewStageId(id);
                        setNewStageLocation(
                          id === 'gym1'
                            ? settings?.gymCustomName || '第1体育館'
                            : settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'
                        );
                      }}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="gym1">🏟️ {settings?.gymCustomName || '第1体育館'}</option>
                      <option value="hall">🎤 {settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCreatingStageEvent(false)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      キャンセル
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-black rounded-lg cursor-pointer"
                    >
                      公演を登録
                    </button>
                  </div>
                </form>
              )}

              {/* Performances List with One-Touch Operation Buttons */}
              <div className="space-y-3">
                {timeline
                  .filter((ev) => {
                    // ステージ係員アカウントは自分の担当公演のみ表示（他団体は非表示・操作不可）
                    if (currentUser.role === 'stage_staff') {
                      if (currentUser.assignedStageEventId) {
                        return ev.id === currentUser.assignedStageEventId;
                      }
                      return ev.performer === currentUser.displayName;
                    }
                    const matchDay = ev.day === stageOpsDayFilter;
                    const matchVenue =
                      stageOpsVenueFilter === 'all'
                        ? true
                        : stageOpsVenueFilter === 'gym1'
                        ? ev.stageId === 'gym1' || (ev.stageId as string) === 'gym'
                        : ev.stageId === stageOpsVenueFilter;
                    return matchDay && matchVenue;
                  })
                  .map((ev) => {
                    const isInProgress = ev.status === 'in_progress';
                    const isEnded = ev.status === 'ended';
                    const isPreparing = ev.status === 'preparing';

                    return (
                      <div
                        key={ev.id}
                        className={`p-3.5 sm:p-4 rounded-2xl border-2 transition-all space-y-3 ${
                          isInProgress
                            ? 'bg-red-50/90 border-red-400 shadow-md ring-2 ring-red-300'
                            : isEnded
                            ? 'bg-slate-50 border-slate-200 opacity-80'
                            : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                        }`}
                      >
                        {/* Top Info Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Time Badge */}
                            <span className="px-2.5 py-1 bg-slate-800 text-white font-mono font-black text-xs rounded-lg shadow-xs">
                              {ev.startTime} - {ev.endTime}
                            </span>
                            {/* Location Badge */}
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[11px] rounded-md">
                              {ev.stageLocation}
                            </span>
                            {/* Status Badge */}
                            {isInProgress && (
                              <span className="px-2.5 py-0.5 bg-red-600 text-white text-xs font-black rounded-full flex items-center gap-1.5 animate-pulse shadow-xs">
                                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                <span>進行中 (NOW)</span>
                              </span>
                            )}
                            {isEnded && (
                              <span className="px-2 py-0.5 bg-slate-300 text-slate-700 text-xs font-bold rounded-md">
                                ⚪ 終了
                              </span>
                            )}
                            {isPreparing && (
                              <span className="px-2 py-0.5 bg-teal-100 text-teal-800 text-xs font-bold rounded-md">
                                ⏳ 準備中
                              </span>
                            )}
                          </div>

                          {/* Delay Indicator Badge */}
                          <div className="flex items-center gap-1.5">
                            {(ev.delayMinutes || 0) > 0 ? (
                              <span className="px-2.5 py-0.5 bg-amber-500 text-white font-black text-xs rounded-lg shadow-xs animate-bounce">
                                ⚠️ +{ev.delayMinutes}分 遅延中
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-500 font-bold">定刻通り</span>
                            )}
                          </div>
                        </div>

                        {/* Middle Info: Performer and Title */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div>
                            <div className="text-base font-black text-slate-900 flex items-center gap-2 flex-wrap">
                              <span>{ev.performer}</span>
                              <span className="text-sm font-bold text-slate-700">「{ev.title}」</span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                                {ev.category}
                              </span>
                            </div>
                            {ev.description && (
                              <p className="text-xs text-slate-600 font-medium mt-1">
                                {ev.description}
                              </p>
                            )}
                            {ev.highlights && ev.highlights.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {ev.highlights.map((h, idx) => (
                                  <span
                                    key={idx}
                                    className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                                  >
                                    🎵 {h}
                                  </span>
                                ))}
                              </div>
                            )}
                            {ev.statusMessage && (
                              <p className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md inline-block mt-1.5">
                                📢 アナウンス: {ev.statusMessage}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {(currentUser.role === 'admin' ||
                              (currentUser.role === 'stage_staff' &&
                                (currentUser.assignedStageEventId === ev.id ||
                                  currentUser.displayName === ev.performer))) && (
                              <button
                                type="button"
                                onClick={() =>
                                  editingStageId === ev.id
                                    ? setEditingStageId(null)
                                    : handleStartEditStageDetail(ev)
                                }
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                  editingStageId === ev.id
                                    ? 'bg-slate-700 text-white'
                                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                                }`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{editingStageId === ev.id ? '編集を閉じる' : '公演詳細を編集'}</span>
                              </button>
                            )}

                            {currentUser.role === 'admin' && (
                              <div>
                                {confirmingDeleteStage && selectedStageEventId === ev.id ? (
                                  <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
                                    <span className="text-[10px] text-red-700 font-bold">削除？</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (onDeleteStageEvent) onDeleteStageEvent(ev.id);
                                        setConfirmingDeleteStage(false);
                                        setStageSaveSuccess(`「${ev.title}」を削除しました`);
                                        setTimeout(() => setStageSaveSuccess(''), 2500);
                                      }}
                                      className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                                    >
                                      はい
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmingDeleteStage(false)}
                                      className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedStageEventId(ev.id);
                                      setConfirmingDeleteStage(true);
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                    title="公演を削除"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Inline Stage Detail Edit Panel (Available for Admin & Assigned Stage Staff) */}
                        {editingStageId === ev.id && (
                          <div className="p-3.5 bg-indigo-50/70 border-2 border-indigo-300 rounded-xl space-y-2.5 text-xs animate-in fade-in">
                            <div className="font-black text-indigo-950 flex items-center gap-1.5">
                              <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                              <span>公演詳細情報の編集（タイムテーブルに即時反映）</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">演目・タイトル</label>
                                <input
                                  value={editStageTitle}
                                  onChange={(e) => setEditStageTitle(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>
                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">出演団体名</label>
                                <input
                                  value={editStagePerformer}
                                  onChange={(e) => setEditStagePerformer(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>

                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">日程・会場</label>
                                <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                                  <select
                                    value={editStageDay}
                                    onChange={(e) => setEditStageDay(Number(e.target.value) as 1 | 2)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-bold disabled:bg-slate-100"
                                  >
                                    <option value={1}>1日目</option>
                                    <option value={2}>2日目</option>
                                  </select>
                                  <select
                                    value={editStageVenueId === 'hall' ? 'hall' : 'gym1'}
                                    onChange={(e) => setEditStageVenueId(e.target.value as 'gym1' | 'hall')}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-bold disabled:bg-slate-100"
                                  >
                                    <option value="gym1">{settings?.gymCustomName || '第1体育館'}</option>
                                    <option value="hall">{settings?.hallCustomName || '1Fホール（ストリートパフォーマンス）'}</option>
                                  </select>
                                </div>
                              </div>

                              <div>
                                <label className="font-bold text-slate-700 text-[11px]">時間・ジャンル</label>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <input
                                    type="time"
                                    value={editStageStartTime}
                                    onChange={(e) => setEditStageStartTime(e.target.value)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold disabled:bg-slate-100"
                                  />
                                  <span>〜</span>
                                  <input
                                    type="time"
                                    value={editStageEndTime}
                                    onChange={(e) => setEditStageEndTime(e.target.value)}
                                    disabled={currentUser.role !== 'admin'}
                                    className="p-2 bg-white border border-slate-300 rounded-lg font-mono font-bold disabled:bg-slate-100"
                                  />
                                  <select
                                    value={editStageCategory}
                                    onChange={(e) => setEditStageCategory(e.target.value)}
                                    className="flex-1 p-2 bg-white border border-slate-300 rounded-lg font-bold"
                                  >
                                    <option value="吹奏楽">吹奏楽</option>
                                    <option value="バンド">バンド</option>
                                    <option value="ダンス">ダンス</option>
                                    <option value="ダンスと歌">ダンスと歌</option>
                                    <option value="ボイパ">ボイパ</option>
                                    <option value="漫才">漫才</option>
                                  </select>
                                </div>
                              </div>

                              <div className="sm:col-span-2">
                                <label className="font-bold text-slate-700 text-[11px]">公演紹介文（PRメッセージ）</label>
                                <textarea
                                  rows={2}
                                  value={editStageDesc}
                                  onChange={(e) => setEditStageDesc(e.target.value)}
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-medium mt-0.5"
                                />
                              </div>

                              <div className="sm:col-span-2">
                                <label className="font-bold text-slate-700 text-[11px]">
                                  演奏曲目・見どころタグ（カンマ「,」区切りで複数入力）
                                </label>
                                <input
                                  value={editStageHighlights}
                                  onChange={(e) => setEditStageHighlights(e.target.value)}
                                  placeholder="例: 宝島, 学園天国, アンコールあり"
                                  className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                />
                              </div>

                              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                <div>
                                  <label className="font-bold text-pink-700 text-[11px]">
                                    Instagram URL（設定するとタイムテーブルにアイコン表示）
                                  </label>
                                  <input
                                    type="url"
                                    value={editStageInstagram}
                                    onChange={(e) => setEditStageInstagram(e.target.value)}
                                    placeholder="https://www.instagram.com/..."
                                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                                <div>
                                  <label className="font-bold text-slate-700 text-[11px]">
                                    X (旧Twitter) URL（設定するとタイムテーブルにアイコン表示）
                                  </label>
                                  <input
                                    type="url"
                                    value={editStageTwitter}
                                    onChange={(e) => setEditStageTwitter(e.target.value)}
                                    placeholder="https://x.com/..."
                                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold mt-0.5"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setEditingStageId(null)}
                                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer"
                              >
                                キャンセル
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveStageDetail(ev.id)}
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer shadow-xs"
                              >
                                詳細情報を保存
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Core One-Touch Controllers: START / END / DELAY / STATUS (Admin Only) */}
                        {currentUser.role === 'admin' ? (
                          <div className="pt-2 border-t border-slate-100 space-y-2.5">
                            {/* Primary Action Row: START & END */}
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => handleQuickStartStage(ev)}
                                className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                  ev.status === 'in_progress'
                                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                                }`}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>
                                  {ev.status === 'in_progress'
                                    ? '公演中 (開始時刻を更新)'
                                    : '公演開始 (今すぐ開始)'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleQuickEndStage(ev)}
                                className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                  ev.status === 'ended'
                                    ? 'bg-slate-600 text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                                }`}
                              >
                                <Square className="w-3.5 h-3.5 fill-current" />
                                <span>{ev.status === 'ended' ? '終了済み' : '公演終了'}</span>
                              </button>
                            </div>

                            {/* Delay Controls & Quick Status Row */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              {/* Delay Adjuster */}
                              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
                                <span className="text-[11px] font-bold text-slate-600 px-1.5">遅延:</span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, -5)}
                                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-black text-slate-700 cursor-pointer"
                                >
                                  -5分
                                </button>
                                <span
                                  className={`px-2 py-0.5 text-xs font-black min-w-[44px] text-center ${
                                    (ev.delayMinutes || 0) > 0 ? 'text-amber-700' : 'text-slate-600'
                                  }`}
                                >
                                  {(ev.delayMinutes || 0) > 0 ? `+${ev.delayMinutes}分` : '0分'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, 5)}
                                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-black text-amber-800 cursor-pointer"
                                >
                                  +5分
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustDelay(ev, 10)}
                                  className="px-2 py-1 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg text-[11px] font-black text-amber-900 cursor-pointer"
                                >
                                  +10分
                                </button>
                              </div>

                              
                              {/* Status & Message Quick Toggle */}
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={ev.status || 'preparing'}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value as StageStatus;
                                    if (onUpdateStageEvent) {
                                      onUpdateStageEvent(ev.id, { status: nextStatus });
                                    }
                                    soundManager.playPop();
                                    setStageSaveSuccess(`「${ev.title}」のステータスを更新しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2000);
                                  }}
                                  className="p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer"
                                >
                                  <option value="preparing">⏳ 準備中</option>
                                  <option value="in_progress">🔴 進行中 (NOW)</option>
                                  <option value="ended">⚪ 終了</option>
                                </select>
                              </div>
                            </div>

                            {/* Direct Inline Announcement & Delay Message Editor */}
                            <div className="flex items-center gap-1.5 pt-1">
                              <input
                                type="text"
                                defaultValue={ev.statusMessage || ''}
                                key={`${ev.id}-${ev.statusMessage || ''}`}
                                onChange={(e) => {
                                  setSelectedStageEventId(ev.id);
                                  setStageStatusMessage(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = (e.target as HTMLInputElement).value.trim();
                                    if (onUpdateStageEvent) {
                                      onUpdateStageEvent(ev.id, { statusMessage: val || '' });
                                    }
                                    soundManager.playPop();
                                    setStageSaveSuccess(`「${ev.title}」の進行・遅延メッセージを更新しました`);
                                    setTimeout(() => setStageSaveSuccess(''), 2500);
                                  }
                                }}
                                placeholder="進行・遅延メッセージを入力（例: 機材転換のため5分押しています）"
                                className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  const inputEl = e.currentTarget.previousElementSibling as HTMLInputElement | null;
                                  const val = (inputEl ? inputEl.value : stageStatusMessage).trim();
                                  if (onUpdateStageEvent) {
                                    onUpdateStageEvent(ev.id, { statusMessage: val || '' });
                                  }
                                  soundManager.playPop();
                                  setStageSaveSuccess(`「${ev.title}」の進行・遅延メッセージを更新しました`);
                                  setTimeout(() => setStageSaveSuccess(''), 2500);
                                }}
                                className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-black cursor-pointer shrink-0"
                              >
                                反映
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                            <span>※進行状況（開始・終了・遅延）の操作は運営委員会が管理しています</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ================= TAB: BULLETIN POST & MANAGEMENT ================= */}
          {activeTab === 'bulletin' && (
            <div className="space-y-4">
              {bulletinSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{bulletinSuccess}</span>
                </div>
              )}

              {/* New Post Form */}
              <form onSubmit={handleSubmitBulletin} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-[#FF6B6B]" />
                    <span>掲示板に速報を投稿</span>
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    投稿者名: {currentUser.role === 'admin' ? '本部実行委員会' : currentUser.displayName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <select
                    value={bulletinTag}
                    onChange={(e) => setBulletinTag(e.target.value as any)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="recommendation">🌟 おすすめ・公式案内</option>
                    <option value="food">🍜 模擬店・グルメ速報</option>
                    <option value="stage_hype">🎤 ステージ熱気・開演案内</option>
                    <option value="lost_item">🔍 忘れ物・呼び出し</option>
                    <option value="general">💬 その他一般連絡</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={3}
                  value={bulletinContent}
                  onChange={(e) => setBulletinContent(e.target.value)}
                  placeholder="来場者へのお知らせを入力してください（例: たこ焼き完売御礼！ご来店ありがとうございました）"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6B6B]"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!bulletinContent.trim()}
                    className="px-5 py-2 bg-[#FF6B6B] hover:bg-[#ff5252] text-white text-xs font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    掲示板に投稿する
                  </button>
                </div>
              </form>

              {/* Manage Existing Posts (Admin can delete all, Staff can delete own) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-black text-slate-700">
                  {currentUser.role === 'admin' ? '全投稿の管理（削除）' : '自団体の投稿履歴・削除'}
                </h4>
                <div className="space-y-2">
                  {bulletinPosts
                    .filter((p) => canDeletePost(p))
                    .map((post) => (
                      <div
                        key={post.id}
                        className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs"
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
                              <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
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
          )}

          {/* ================= TAB: STAMP RALLY (PURE UTILITARIAN & MANUAL PRIZE COUNTER) ================= */}
          {activeTab === 'stamp' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {stampSaveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{stampSaveSuccess}</span>
                </div>
              )}

              {/* Realtime Live Sync Stamp Stats & Prize Management */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FF6B6B]" />
                    <span>スタンプラリー景品残数・自動集計状況</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Supabase 自動同期中
                  </span>
                </div>

                {/* Main Highlight: Manual Prize Counter with +/- Buttons */}
                <div className={`p-4 rounded-2xl border-2 transition-all ${
                  statPrizesRemaining === 0
                    ? 'bg-slate-100 border-slate-300'
                    : statPrizesRemaining <= statPrizeAlertThreshold
                    ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300'
                    : 'bg-white border-slate-300'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">🎁 スタッフ手動カウント：景品残数</span>
                        {statPrizesRemaining === 0 ? (
                          <span className="px-2 py-0.5 bg-slate-700 text-white rounded text-[10px] font-black">
                            配布終了（完売）
                          </span>
                        ) : statPrizesRemaining <= statPrizeAlertThreshold ? (
                          <span className="px-2 py-0.5 bg-amber-500 text-white rounded text-[10px] font-black animate-pulse">
                            ⚠️ 残りわずか！
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold">
                            在庫あり
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        景品を1つ渡すごとに「-1」を押して残数を更新してください。一般画面にリアルタイムで反映されます。
                      </p>
                    </div>

                    {/* Big Counter Display & Quick +/- Buttons */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg border border-slate-200 cursor-pointer shadow-xs active:scale-95"
                          title="5個減らす"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(-1)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-xs active:scale-95"
                          title="1個減らす（景品お渡し）"
                        >
                          -1
                        </button>

                        {/* Direct Number Input */}
                        <div className="px-2 text-center min-w-[70px]">
                          <input
                            type="number"
                            min="0"
                            value={statPrizesRemaining}
                            onChange={(e) => setStatPrizesRemaining(Math.max(0, parseInt(e.target.value, 10) || 0))}
                            onBlur={(e) => handleUpdateDirectPrizesRemaining(parseInt(e.target.value, 10) || 0)}
                            className="w-16 text-center text-xl font-black font-mono text-slate-900 bg-white border border-slate-300 rounded-lg p-1 focus:ring-2 focus:ring-teal-500"
                          />
                          <div className="text-[9px] font-bold text-slate-400 mt-0.5">/ {statTotalPrizes} 個</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(1)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-lg cursor-pointer shadow-xs active:scale-95"
                          title="1個増やす（在庫戻し）"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustPrizesRemaining(5)}
                          className="px-2.5 py-2 bg-white hover:bg-slate-200 text-slate-700 font-black rounded-lg border border-slate-200 cursor-pointer shadow-xs active:scale-95"
                          title="5個増やす"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub Settings: Total Prize & Alert Threshold & Auto Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      景品総準備数（設定）
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={statTotalPrizes}
                      onChange={(e) => setStatTotalPrizes(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      onBlur={(e) => handleUpdateTotalPrizes(parseInt(e.target.value, 10) || 500)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">全体で用意した景品の総数</span>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <label className="font-bold text-slate-700 text-[11px] block">
                      残りわずか警告の閾値
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={statPrizeAlertThreshold}
                      onChange={(e) => setStatPrizeAlertThreshold(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      onBlur={(e) => handleUpdatePrizeAlertThreshold(parseInt(e.target.value, 10) || 15)}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold font-mono"
                    />
                    <span className="text-[10px] text-slate-400">この個数以下で黄色強調表示</span>
                  </div>

                  <div className="p-3 bg-teal-50/50 border border-teal-200 rounded-xl space-y-1">
                    <span className="font-bold text-teal-900 text-[11px] block">
                      👥 現在の総参加者数
                    </span>
                    <div className="text-xl font-black text-teal-800 font-mono">
                      {statParticipants.toLocaleString()} <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-teal-700">スタンプを1個以上取得した人数</span>
                  </div>

                  <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-xl space-y-1">
                    <span className="font-bold text-purple-900 text-[11px] block">
                      🏆 完全制覇者数
                    </span>
                    <div className="text-xl font-black text-purple-800 font-mono">
                      {statCompletions.toLocaleString()} <span className="text-xs font-bold text-slate-600">人</span>
                    </div>
                    <span className="text-[10px] text-purple-700">全スポット達成した人数</span>
                  </div>
                </div>
              </div>

              {/* Stamp Spots Management (Clean list, no useless logo icons) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-slate-800">スタンプ設置場所一覧（{stampSpots.length}箇所）</h4>
                  <button
                    type="button"
                    onClick={() => setIsCreatingStampSpot((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>スポット追加</span>
                  </button>
                </div>

                {isCreatingStampSpot && (
                  <form onSubmit={handleCreateStampSpot} className="p-3 bg-white border border-slate-300 rounded-xl space-y-2 animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        required
                        placeholder="スポット名（本館1F 総合案内所 など）"
                        value={newSpotTitle}
                        onChange={(e) => setNewSpotTitle(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="設置場所（本館 1F など）"
                        value={newSpotLocation}
                        onChange={(e) => setNewSpotLocation(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="ヒント（入口看板のすぐ横！ など）"
                        value={newSpotHint}
                        onChange={(e) => setNewSpotHint(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        required
                        placeholder="シークレットコード"
                        value={newSpotCode}
                        onChange={(e) => setNewSpotCode(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingStampSpot(false)}
                        className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-[#FF6B6B] text-white font-bold rounded-lg cursor-pointer"
                      >
                        追加する
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {stampSpots.map((spot, index) => (
                    <div
                      key={spot.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        {/* Up / Down Reorder */}
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => onReorderStampSpots && onReorderStampSpots(index, index - 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed border border-slate-200"
                            title="上に移動"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === stampSpots.length - 1}
                            onClick={() => onReorderStampSpots && onReorderStampSpots(index, index + 1)}
                            className="p-1 rounded bg-white hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed border border-slate-200"
                            title="下に移動"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Stamp Icon Picker / Eraser */}
                        <button
                          type="button"
                          onClick={() => {
                            const newIcon = window.prompt(
                              `「${spot.title}」のスタンプロゴ・絵文字を入力してください（空にすると消去）:`,
                              spot.icon || '🏆'
                            );
                            if (newIcon !== null && onUpdateStampSpot) {
                              onUpdateStampSpot(spot.id, { icon: newIcon.trim() || undefined });
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-teal-400 flex items-center justify-center text-base cursor-pointer"
                          title="スタンプロゴ・絵文字を編集/消去"
                        >
                          {spot.icon ? spot.icon : <span className="text-[10px] text-slate-400 font-bold">なし</span>}
                        </button>

                        <div className="min-w-0">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>{index + 1}. {spot.title}</span>
                            <span className="text-[10px] text-slate-500 font-medium">({spot.location})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            認証コード: <span className="font-bold text-slate-800">{spot.secretCode}</span> | ヒント: {spot.hint}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {confirmingDeleteSpotId === spot.id ? (
                          <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
                            <span className="text-[10px] text-red-700 font-bold">削除？</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteStampSpot(spot.id)}
                              className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                            >
                              はい
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteSpotId(null)}
                              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmingDeleteSpotId(spot.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer hover:bg-red-50 rounded"
                            title="スポットを削除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: GLOBAL SETTINGS & MODULE VISIBILITY (ADMIN ONLY) ================= */}
          {activeTab === 'settings' && currentUser.role === 'admin' && (
            <div className="space-y-5 text-xs">
              {settingsSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{settingsSuccess}</span>
                </div>
              )}

              {/* 1. Module Visibility (Coming Soon toggles) */}
              <div className="p-4 bg-teal-50/70 border-2 border-teal-300 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-teal-950 text-xs sm:text-sm flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-teal-600" />
                    <span>各機能の公開 / 公開準備中 切り替え</span>
                  </div>
                  <span className="text-[10px] bg-teal-200/80 text-teal-900 px-2 py-0.5 rounded font-black">
                    即時反映
                  </span>
                </div>
                <p className="text-[11px] text-teal-800 font-medium">
                  準備中の機能は、一般来場者のメニューから「準備中画面」が表示されます（関係者ツールからいつでも公開に変更可能）。
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                  {[
                    { key: 'congestionList', label: 'ブース混雑状況', desc: '全ブースの一覧と混雑度' },
                    { key: 'map', label: '校内マップ', desc: 'フロア別配置図' },
                    { key: 'timelineSchedule', label: 'タイムスケジュール', desc: 'ステージ・公演の進行表' },
                    { key: 'bulletinBoard', label: '来場者・公式掲示板', desc: '写真・コメント投稿' },
                    { key: 'stampRally', label: '校内スタンプラリー', desc: 'QR/コード読取ラリー' },
                    { key: 'lostAndFound', label: '落とし物・忘れ物情報', desc: '拾得物の登録・検索' },
                  ].map((mod) => {
                    const isVisible = settings?.moduleVisibility?.[mod.key as keyof typeof settings.moduleVisibility] ?? true;
                    return (
                      <div
                        key={mod.key}
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                          isVisible
                            ? 'bg-white border-teal-300 shadow-xs'
                            : 'bg-slate-100 border-slate-300 opacity-80'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-black text-slate-800 flex items-center gap-1.5">
                            <span>{mod.label}</span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                              isVisible ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {isVisible ? '公開中' : '準備中 🚧'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium truncate">{mod.desc}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateSettings || !settings) return;
                            const updatedVisibility = {
                              ...settings.moduleVisibility,
                              [mod.key]: !isVisible
                            };
                            onUpdateSettings({ moduleVisibility: updatedVisibility });
                            soundManager.playToggle();
                          }}
                          className={`px-2.5 py-1.5 rounded-lg font-black text-[11px] shrink-0 cursor-pointer transition-all ${
                            isVisible
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-amber-500 text-white hover:bg-amber-600'
                          }`}
                        >
                          {isVisible ? '公開中' : '準備中に設定'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Global Portal Settings Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!onUpdateSettings) return;

                  const activeSlot = countdownsList.find((c) => c.id === activeCountdownId) || countdownsList[0];

                  onUpdateSettings({
                    siteTitle,
                    logoText: siteLogoText.trim() || '祭',
                    logoUrl: siteLogoUrl,
                    themeColor,
                    editionNumber: Number(editionNumber),
                    subTitle,
                    academicYear,
                    footerTitle,
                    footerSubtitle,
                    votingFormUrl,
                    votingButtonLabel,
                    openHoursDay1,
                    openHoursDay2,
                    publicHours: `${openHoursDay1} / ${openHoursDay2}`,
                    gymCustomName,
                    courtyardCustomName,
                    hallCustomName,
                    gymOperationMode,
                    courtyardOperationMode,
                    hallOperationMode,
                    activeCountdownId,
                    countdownLabel: activeSlot?.title || '南高祭 開催まで',
                    countdownTargetDate: activeSlot?.targetTime || '2026-07-11T09:00:00',
                    countdowns: countdownsList,
                    officialGuide: editableGuide
                  });
                  soundManager.playCelebration();
                  setSettingsSuccess('全ポータル設定（開催時間・カウントダウン・基本情報）を保存・更新しました！');
                  setTimeout(() => setSettingsSuccess(''), 3000);
                }}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
              >
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-teal-600" />
                  <span>サイト基本情報・ヘッダー・開催時間・テーマ編集</span>
                </div>

                {/* Site Logo Setting */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <label className="font-black text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-teal-600" />
                    <span>ポータルロゴ（文字アイコン または 画像アップロード）</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF6B6B] to-[#FF8E53] text-white font-black text-lg flex items-center justify-center shadow-xs shrink-0 overflow-hidden border border-slate-200">
                      {siteLogoUrl ? (
                        <img src={siteLogoUrl} alt="Site Logo" className="w-full h-full object-cover" />
                      ) : (
                        <span>{siteLogoText || '祭'}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        maxLength={2}
                        value={siteLogoText}
                        onChange={(e) => setSiteLogoText(e.target.value)}
                        placeholder="祭"
                        className="w-16 p-2 bg-slate-50 border border-slate-300 rounded-lg font-black text-center text-sm"
                        title="ロゴ文字（1〜2文字）"
                      />

                      <input
                        type="file"
                        ref={siteLogoInputRef}
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const dataUrl = ev.target?.result as string;
                            setSiteLogoUrl(dataUrl);
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => siteLogoInputRef.current?.click()}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>ロゴ画像を選択</span>
                      </button>

{siteLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setSiteLogoUrl(undefined)}
                          className="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold cursor-pointer"
                        >
                          画像を解除
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Theme Color Setting */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <label className="font-black text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>ポータル全体のテーマカラー</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'coral', label: 'コーラル＆ミント', dot: 'bg-[#FF6B6B]' },
                      { id: 'indigo', label: 'インディゴブルー', dot: 'bg-indigo-600' },
                      { id: 'emerald', label: 'エメラルドグリーン', dot: 'bg-emerald-600' },
                      { id: 'amber', label: 'サンセットアンバー', dot: 'bg-amber-500' },
                      { id: 'rose', label: 'ローズ＆パープル', dot: 'bg-pink-600' }
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setThemeColor(c.id as any)}
                        className={`p-2 rounded-xl border-2 text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                          themeColor === c.id
                            ? 'border-slate-900 bg-slate-100 text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.dot}`} />
                        <span className="truncate">{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-black text-slate-700">サイトタイトル</label>
                    <input
                      required
                      value={siteTitle}
                      onChange={(e) => setSiteTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">回数（数字）</label>
                    <input
                      type="number"
                      required
                      value={editionNumber}
                      onChange={(e) => setEditionNumber(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">サブタイトル / スローガン・テーマ</label>
                    <input
                      value={subTitle}
                      onChange={(e) => setSubTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">開催年度表記</label>
                    <input
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  {/* Separate Open Hours for Day 1 and Day 2 */}
                  <div>
                    <label className="font-black text-slate-700">1日目 開催時間（一般公開）</label>
                    <input
                      value={openHoursDay1}
                      onChange={(e) => setOpenHoursDay1(e.target.value)}
                      placeholder="例: 7/11(土) 9:00 - 16:00"
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">2日目 開催時間（一般公開）</label>
                    <input
                      value={openHoursDay2}
                      onChange={(e) => setOpenHoursDay2(e.target.value)}
                      placeholder="例: 7/12(日) 9:00 - 15:30"
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 bg-white border border-slate-200 rounded-xl">
                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🏟️ 体育館の名称</label>
                      <input
                        value={gymCustomName}
                        onChange={(e) => setGymCustomName(e.target.value)}
                        placeholder="第1体育館"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>

                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🎬 ホールの名称</label>
                      <input
                        value={hallCustomName}
                        onChange={(e) => setHallCustomName(e.target.value)}
                        placeholder="ホール"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>

                    <div>
                      <label className="font-black text-slate-700 text-[11px]">🍢 中庭の名称</label>
                      <input
                        value={courtyardCustomName}
                        onChange={(e) => setCourtyardCustomName(e.target.value)}
                        placeholder="中庭"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">第1体育館標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setGymOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">中庭標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setCourtyardOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">ホール標準運用モード</label>
                    <select
                      value={hallOperationMode}
                      onChange={(e) => setHallOperationMode(e.target.value as any)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    >
                      <option value="auto_schedule">⏱️ 定刻自動進行（基本無人のため）</option>
                      <option value="manual">🖐️ 手動操作モード（ステージ同様）</option>
                      <option value="paused">⚠️ 緊急一時停止</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-black text-slate-700">フッタータイトル（主催者表記）</label>
                    <input
                      value={footerTitle}
                      onChange={(e) => setFooterTitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">フッターサブタイトル</label>
                    <input
                      value={footerSubtitle}
                      onChange={(e) => setFooterSubtitle(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">投票フォームURL（Googleフォーム等）</label>
                    <input
                      value={votingFormUrl}
                      onChange={(e) => setVotingFormUrl(e.target.value)}
                      placeholder="https://forms.gle/..."
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1 font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-black text-slate-700">投票ボタンのラベル名</label>
                    <input
                      value={votingButtonLabel}
                      onChange={(e) => setVotingButtonLabel(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold mt-1"
                    />
                  </div>
                </div>

                {/* 3 Configurable Countdowns with Selection */}
                <div className="p-4 bg-white border-2 border-teal-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-teal-600" />
                      <span>カウントダウン設定（最大3件保持・ホーム表示を1件選択）</span>
                    </div>
                    <span className="text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded font-black">
                      終了後も勝手に切替わりません
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    ホーム画面に表示したいカウントダウンのラジオボタンを選択してください。3つの目標日時・タイトルを自由に保持できます。
                  </p>

                  <div className="space-y-2.5 pt-1">
                    {countdownsList.map((cd, index) => {
                      const isSelected = activeCountdownId === cd.id;
                      return (
                        <div
                          key={cd.id}
                          className={`p-3 rounded-xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-teal-50/80 border-teal-500 shadow-xs ring-1 ring-teal-400'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name="activeCountdownGroup"
                                checked={isSelected}
                                onChange={() => setActiveCountdownId(cd.id)}
                                className="w-4 h-4 text-teal-600 cursor-pointer"
                              />
                              <span className={`text-xs font-black ${isSelected ? 'text-teal-900' : 'text-slate-700'}`}>
                                スロット {index + 1} {isSelected && '(ホーム表示中)'}
                              </span>
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 max-w-xl">
                            <div>
                              <input
                                type="text"
                                placeholder="カウントダウン名（例: 南高祭 開催まで）"
                                value={cd.title}
                                onChange={(e) => {
                                  const updated = countdownsList.map((item) =>
                                    item.id === cd.id ? { ...item, title: e.target.value } : item
                                  );
                                  setCountdownsList(updated);
                                }}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                              />
                            </div>
                            <div>
                              <input
                                type="datetime-local"
                                value={cd.targetTime}
                                onChange={(e) => {
                                  const updated = countdownsList.map((item) =>
                                    item.id === cd.id ? { ...item, targetTime: e.target.value } : item
                                  );
                                  setCountdownsList(updated);
                                }}
                                className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    基本設定・開催時間・カウントダウンを保存
                  </button>
                </div>
              </form>

              {/* Official Rules & Guidelines Dynamic Editor */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-800">
                📋 観覧時の注意・飲食・ゴミ・避難ルールの内容編集（ホーム＆ブース一覧に即時反映）
              </h4>
            </div>

            {(['stageRules', 'foodRules', 'wasteRules'] as const).map((sectionKey) => {
              const sectionLabel =
                sectionKey === 'stageRules'
                  ? '🎭 ステージ発表を観覧する際の注意点'
                  : sectionKey === 'foodRules'
                  ? '🍔 模擬店・飲食ルール'
                  : '🌱 ゴミ分別・エコステーション';

              return (
                <div key={sectionKey} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700">{sectionLabel}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditableGuide((prev) => ({
                          ...prev,
                          [sectionKey]: [...prev[sectionKey], { title: '新しい項目', desc: '' }]
                        }))
                      }
                      className="px-2.5 py-1 bg-slate-800 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      + 項目を追加
                    </button>
                  </div>

                  {editableGuide[sectionKey].map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          value={item.title}
                          onChange={(e) => {
                            const next = [...editableGuide[sectionKey]];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                          }}
                          placeholder="見出し"
                          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = editableGuide[sectionKey].filter((_, i) => i !== idx);
                            setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                          }}
                          className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-bold cursor-pointer"
                        >
                          削除
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.desc}
                        onChange={(e) => {
                          const next = [...editableGuide[sectionKey]];
                          next[idx] = { ...next[idx], desc: e.target.value };
                          setEditableGuide((prev) => ({ ...prev, [sectionKey]: next }));
                        }}
                        placeholder="説明文"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Evacuation Guide Editor */}
            <div className="p-3 bg-white border border-red-200 rounded-xl space-y-2.5">
              <div className="text-xs font-black text-red-800">🚨 避難要領・指定避難場所</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  value={editableGuide.evacuationGuide.title}
                  onChange={(e) =>
                    setEditableGuide((prev) => ({
                      ...prev,
                      evacuationGuide: { ...prev.evacuationGuide, title: e.target.value }
                    }))
                  }
                  placeholder="タイトル"
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                />
                <input
                  value={editableGuide.evacuationGuide.assemblyPoint}
                  onChange={(e) =>
                    setEditableGuide((prev) => ({
                      ...prev,
                      evacuationGuide: { ...prev.evacuationGuide, assemblyPoint: e.target.value }
                    }))
                  }
                  placeholder="指定避難場所（例: 陸上グラウンド）"
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                />
              </div>
              <textarea
                rows={4}
                value={editableGuide.evacuationGuide.instructions.join('\n')}
                onChange={(e) =>
                  setEditableGuide((prev) => ({
                    ...prev,
                    evacuationGuide: {
                      ...prev.evacuationGuide,
                      instructions: e.target.value.split('\n')
                    }
                  }))
                }
                placeholder="1行につき1項目で入力してください"
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs leading-relaxed"
              />
            </div>
          </div>
              
              {/* 3. Greetings (校長・実行委員長などの挨拶文編集) */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-[#FF6B6B]" />
                    <span>ホーム画面 挨拶文（校長・実行委員長など）</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingGreeting((p) => !p)}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>挨拶文を追加</span>
                  </button>
                </div>

                {isAddingGreeting && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newGreetingTitle.trim() || !onUpdateSettings || !settings) return;
                      const newGreeting = {
                        id: `greeting-${Date.now()}`,
                        title: newGreetingTitle.trim(),
                        authorRole: newGreetingRole.trim() || '役職',
                        authorName: newGreetingName.trim() || '氏名',
                        message: newGreetingMessage.trim() || '皆様のご来場を心よりお待ちしております。'
                      };
                      onUpdateSettings({
                        greetings: [...(settings.greetings || []), newGreeting]
                      });
                      setIsAddingGreeting(false);
                      setNewGreetingTitle('');
                      setNewGreetingRole('');
                      setNewGreetingName('');
                      setNewGreetingMessage('');
                    }}
                    className="p-3 bg-white border border-slate-300 rounded-xl space-y-2 animate-in fade-in"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        required
                        placeholder="タイトル（例: 開催にあたって）"
                        value={newGreetingTitle}
                        onChange={(e) => setNewGreetingTitle(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="役職（例: 校長 / 実行委員長）"
                        value={newGreetingRole}
                        onChange={(e) => setNewGreetingRole(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                      <input
                        placeholder="氏名（例: 南高 太郎）"
                        value={newGreetingName}
                        onChange={(e) => setNewGreetingName(e.target.value)}
                        className="p-2 bg-slate-50 border rounded-lg font-bold"
                      />
                    </div>
                    <textarea
                      required
                      placeholder="メッセージ本文..."
                      value={newGreetingMessage}
                      onChange={(e) => setNewGreetingMessage(e.target.value)}
                      rows={3}
                      className="w-full p-2 bg-slate-50 border rounded-lg font-medium text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingGreeting(false)}
                        className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs"
                      >
                        キャンセル
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1 bg-[#FF6B6B] text-white font-bold rounded-lg text-xs cursor-pointer"
                      >
                        追加する
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {(settings?.greetings || []).map((g) => (
                    <div key={g.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="font-black text-slate-800 flex items-center gap-2">
                          <span>{g.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                            {g.authorRole} {g.authorName}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 font-medium line-clamp-2">{g.message}</p>
                      </div>

                      {onUpdateSettings && (
                        <div className="shrink-0">
                          {confirmingDeleteGreetingId === g.id ? (
                            <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded p-1">
                              <span className="text-[10px] text-red-700 font-bold">削除？</span>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateSettings({
                                    greetings: (settings.greetings || []).filter((item) => item.id !== g.id)
                                  });
                                  setConfirmingDeleteGreetingId(null);
                                }}
                                className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black cursor-pointer"
                              >
                                はい
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingDeleteGreetingId(null)}
                                className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteGreetingId(g.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="挨拶文を削除"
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
          )}

          {/* ================= TAB: MODERATION & POSTING RESTRICTIONS (ADMIN ONLY) ================= */}
          {activeTab === 'moderation' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {moderationSuccess && (
                <div className="p-3 bg-purple-50 border border-purple-300 rounded-xl font-black text-purple-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{moderationSuccess}</span>
                </div>
              )}

              <div className="p-4 bg-purple-50/70 border-2 border-purple-300 rounded-2xl space-y-3">
                <div className="font-black text-purple-950 text-xs sm:text-sm flex items-center gap-1.5">
                  <Ban className="w-4 h-4 text-purple-600" />
                  <span>投稿制限・モデレーション状況の確認・設定</span>
                </div>
                <p className="text-[11px] text-purple-800 font-medium">
                  制限されたユーザーやブースは、掲示板・コメントへの新規投稿がブロックされます。現在の制限ステータスを一覧で確認し、ワンクリックで制限・解除が可能です。
                </p>

                {/* Add new ban manually */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newBanAuthor.trim() || !onToggleBanAuthor) return;
                    onToggleBanAuthor(newBanAuthor.trim());
                    setNewBanAuthor('');
                    setModerationSuccess(`「${newBanAuthor.trim()}」の投稿制限状態を更新しました`);
                    setTimeout(() => setModerationSuccess(''), 2500);
                  }}
                  className="flex gap-2 pt-1"
                >
                  <input
                    placeholder="制限したい投稿者名・団体名を入力（例: 悪質投稿者）"
                    value={newBanAuthor}
                    onChange={(e) => setNewBanAuthor(e.target.value)}
                    className="flex-1 p-2 bg-white border border-purple-300 rounded-xl font-bold"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-black rounded-xl cursor-pointer"
                  >
                    制限リストに追加 / 解除
                  </button>
                </form>
              </div>

              {/* Banned list */}
              {(() => {
                const rawBanned = settings?.moderation?.bannedAuthors;
                const bannedList: string[] = !rawBanned
                  ? []
                  : Array.isArray(rawBanned)
                  ? rawBanned
                  : Object.keys(rawBanned);

                return (
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-800 flex items-center justify-between">
                      <span>現在制限中の投稿者一覧（{bannedList.length}件）</span>
                    </h4>

                    {bannedList.length === 0 ? (
                      <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-400 font-bold">
                        現在、投稿制限を受けているユーザー・団体はいません（健全に運営中）
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {bannedList.map((name) => (
                          <div
                            key={name}
                            className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-red-500" />
                              <span className="font-black text-red-950">{name}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-red-200 text-red-800 font-black">
                                投稿制限中 🚫
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (onToggleBanAuthor) {
                                  onToggleBanAuthor(name);
                                  setModerationSuccess(`「${name}」の制限を解除しました`);
                                  setTimeout(() => setModerationSuccess(''), 2500);
                                }
                              }}
                              className="px-3 py-1 bg-white hover:bg-slate-100 border border-red-300 text-red-700 font-black rounded-lg cursor-pointer text-[11px]"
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
          )}

          {/* ================= TAB: LOST ITEMS (ADMIN ONLY) ================= */}
          {activeTab === 'lost_item' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              {lostSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{lostSuccess}</span>
                </div>
              )}

              {/* Register form */}
              <form onSubmit={handleRegisterLostItem} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="font-black text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                  <PackageSearch className="w-4 h-4 text-[#FF6B6B]" />
                  <span>忘れ物・落とし物 新規登録</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="品名（例: 黒色折りたたみ傘）"
                    value={lostTitle}
                    onChange={(e) => setLostTitle(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <select
                    value={lostCategory}
                    onChange={(e) => setLostCategory(e.target.value as LostItemCategory)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="umbrella">☔ 傘・レイングッズ</option>
                    <option value="electronics">📱 電子機器・スマホ・充電器</option>
                    <option value="wallet_card">👛 財布・定期・カード</option>
                    <option value="stationery">✏️ 文房具・ノート・筆箱</option>
                    <option value="clothing">👕 衣類・タオル・帽子</option>
                    <option value="keys_accessory">🔑 鍵・アクセサリー・装飾品</option>
                    <option value="other">📦 その他</option>
                  </select>
                  <input
                    placeholder="拾得場所（例: 体育館前通路）"
                    value={lostLocation}
                    onChange={(e) => setLostLocation(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <input
                    placeholder="拾得時間（例: 13:20頃）"
                    value={lostTime}
                    onChange={(e) => setLostTime(e.target.value)}
                    className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <div className="sm:col-span-2">
                    <input
                      placeholder="保管場所（例: 本部総合案内所 本館1F）"
                      value={lostStorage}
                      onChange={(e) => setLostStorage(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#FF6B6B] hover:bg-[#ff5252] text-white font-black rounded-xl cursor-pointer"
                  >
                    落とし物を登録する
                  </button>
                </div>
              </form>

              {/* Status change list */}
              <div className="space-y-1.5">
                <h4 className="font-black text-slate-800">登録済み忘れ物一覧（返却対応）</h4>
                {lostItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-slate-800 flex items-center gap-2">
                        <span>{item.title}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${item.status === 'stored' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                          {item.status === 'stored' ? '保管中' : '返却済'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        場所: {item.foundLocation} | 保管: {item.storageLocation}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateLostItemStatus(item.id, item.status === 'stored' ? 'returned' : 'stored')}
                      className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg font-bold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {item.status === 'stored' ? '返却済みにする' : '保管中に戻す'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB: EMERGENCY ANNOUNCEMENT (ADMIN ONLY) ================= */}
          {activeTab === 'emergency' && currentUser.role === 'admin' && (
            <div className="space-y-4 text-xs">
              <form onSubmit={handleSubmitEmergency} className="space-y-3 p-4 bg-red-50/70 border-2 border-red-300 rounded-2xl">
                <div className="font-black text-red-900 text-xs sm:text-sm flex items-center gap-1.5">
                  <Megaphone className="w-4 h-4 text-red-600" />
                  <span>全端末への緊急アナウンス発信</span>
                </div>
                <p className="text-[11px] text-red-800 font-medium">
                  発信すると、すべての来場者画面の上部バナーおよび通知センターに即時通知されます。
                </p>

                {annSuccess && (
                  <div className="p-2.5 bg-white border border-emerald-300 rounded-xl font-black text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{annSuccess}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <input
                    required
                    placeholder="アナウンス件名（例: 【注意】中庭ステージ一時中断のお知らせ）"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="詳細内容（例: 雨天のため中庭ステージを体育館へ変更します）"
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={annUrgency}
                      onChange={(e) => setAnnUrgency(e.target.value as any)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="important">⚠️ 重要なお知らせ</option>
                      <option value="emergency">🚨 緊急避難・安全連絡</option>
                      <option value="normal">📢 通常アナウンス</option>
                    </select>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value as any)}
                      className="p-2 bg-white border border-slate-300 rounded-xl font-bold"
                    >
                      <option value="safety">安全・天候・避難</option>
                      <option value="schedule_change">ステージ日程変更</option>
                      <option value="lost_item">呼び出し・迷子</option>
                      <option value="general">全般連絡</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={!annTitle.trim()}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    アナウンスを発信
                  </button>
                </div>
              </form>

              {/* Announcements Management (Delete existing) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="font-black text-slate-800">
                  発信済みお知らせ・緊急通知の削除管理（{announcements.length}件）
                </h4>
                <div className="space-y-1.5">
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            ann.urgency === 'emergency' ? 'bg-red-600 text-white' : ann.urgency === 'important' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {ann.urgency === 'emergency' ? '緊急' : ann.urgency === 'important' ? '重要' : '通常'}
                          </span>
                          <span className="font-black text-slate-900">{ann.title}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{ann.timestamp}</span>
                        </div>
                        <p className="text-slate-600 text-[11px] font-medium line-clamp-2">{ann.content}</p>
                      </div>
                      {onDeleteAnnouncement && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`お知らせ「${ann.title}」を削除しますか？`)) {
                              onDeleteAnnouncement(ann.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0 cursor-pointer"
                          title="お知らせを削除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
