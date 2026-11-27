import {
  Booth,
  Building,
  FacilityMarker,
  TimelineEvent,
  BulletinPost,
  Announcement,
  StampSpot,
  LostItem,
  StampRallyStats,
  FestivalSettings
} from '../types';

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'building-1',
    name: '本館（1号館）',
    shortName: '本館',
    floors: [1, 2, 3],
    color: '#3B82F6',
    iconName: 'Building2',
    description: '1F〜3Fに多数のクラス展示・お化け屋敷・カフェ・カジノ・脱出ゲームが展開'
  },
  {
    id: 'building-2',
    name: '西館（2号館）',
    shortName: '西館',
    floors: [1, 2],
    color: '#8B5CF6',
    iconName: 'Sparkles',
    description: '文化部発表・縁日・理科実験・ゲームコーナー'
  },
  {
    id: 'gym',
    name: '第1体育館',
    shortName: '第1体育館',
    floors: [1],
    color: '#EF4444',
    iconName: 'Mic2',
    description: '開会式・吹奏楽部・軽音バンド・ダンス部・フィナーレ'
  },
  {
    id: 'hall',
    name: 'ホール',
    shortName: 'ホール',
    floors: [1],
    color: '#F59E0B',
    iconName: 'Theater',
    description: '漫才・ボイパ・アコースティック演奏・演劇'
  },
  {
    id: 'courtyard',
    name: '中庭（模擬店・屋台エリア）',
    shortName: '中庭',
    floors: [1],
    color: '#10B981',
    iconName: 'Utensils',
    description: '焼きそば・たこ焼き・クレープ・ドリンク屋台'
  }
];
export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'building-1',
    name: '校舎（1F〜5F）',
    shortName: '校舎',
    floors: [1, 2, 3, 4, 5],
    color: '#3B82F6',
    iconName: 'Building2',
    description: '1Fホール・生徒玄関〜5F教室まで、各クラス展示・飲食店・アトラクションを展開'
  },
  {
    id: 'gym',
    name: '第1・第2体育館',
    shortName: '体育館',
    floors: [1],
    color: '#EF4444',
    iconName: 'Mic2',
    description: '第1体育館（メインステージ・開会式・ライブ）、第2体育館（生徒会食品バザー・飲食会場）'
  },
  {
    id: 'courtyard',
    name: '前庭・屋外屋台',
    shortName: '前庭・屋台',
    floors: [1],
    color: '#10B981',
    iconName: 'Utensils',
    description: '正面生徒玄関前の屋外屋台・ストリートパフォーマンスエリア'
  }
];


export const INITIAL_BOOTHS: Booth[] = [
  {
    id: 'booth-1',
    name: '戦慄の廃校舎〜呪われた理科室〜',
    organization: '3年C組',
    category: 'お化け屋敷',
    buildingId: 'building-1',
    floor: 3,
    locationName: '本館 3F 304教室',
    mapCoordinates: { x: 74, y: 28 },
    description: '本格ギミックと生身のアクターが襲いかかる最恐お化け屋敷！所要時間約7分。',
    priceRange: '¥200',
    logoIcon: '👻',
    menuOrHighlights: ['本格プロップ', '3D立体音響', '絶叫度MAX'],
    menuItems: [
      {
        id: 'm1-1',
        name: '入場チケット（通常コース）',
        price: '¥200',
        isSoldOut: false,
        allergens: ['なし'],
        description: '理科室を舞台にした本格ホラー体験コース（所要7分）'
      },
      {
        id: 'm1-2',
        name: '絶叫記念ポラロイド写真',
        price: '¥100',
        isSoldOut: false,
        allergens: ['なし'],
        description: 'ゴール地点で撮影した特製ホラーフレーム付き記念写真'
      }
    ],
    congestion: 'very_crowded',
    waitTimeMinutes: 45,
    statusMessage: '現在45分待ち。14:00以降の整理券を配布中！',
    lastUpdated: '1分前',
    hasStamp: true,
    stampSecretCode: '1033',
    favoriteCount: 142,
    passcode: '1234',
    sns: {
      instagram: 'https://instagram.com',
      twitter: 'https://x.com'
    }
  },
  {
    id: 'booth-2',
    name: '極旨！秘伝タレの富士宮風焼きそば',
    organization: 'サッカー部有志',
    category: '屋台',
    buildingId: 'courtyard',
    floor: 1,
    locationName: '中庭 模擬店エリア A-1',
    mapCoordinates: { x: 30, y: 65 },
    description: '鉄板で豪快に焼き上げる香ばしい特製焼きそば。目玉焼きトッピング無料サービス中！',
    priceRange: '¥400',
    logoIcon: '🍳',
    menuOrHighlights: ['特製ソース焼きそば', 'チーズのせ (+¥50)', '大盛り無料'],
    menuItems: [
      {
        id: 'm2-1',
        name: '特製富士宮風ソース焼きそば',
        price: '¥400',
        isSoldOut: false,
        allergens: ['小麦', '豚肉', '大豆'],
        description: '特製肉かすと魚粉をたっぷり使用した本格鉄板焼きそば'
      },
      {
        id: 'm2-2',
        name: 'とろけるチーズトッピング',
        price: '¥50',
        isSoldOut: false,
        allergens: ['乳'],
        description: 'バーナーで炙る香ばしいミックスチーズ'
      },
      {
        id: 'm2-3',
        name: '冷たい烏龍茶・緑茶 (ペットボトル)',
        price: '¥150',
        isSoldOut: false,
        allergens: ['なし'],
        description: 'キンキンに冷えた500mlペットボトル'
      }
    ],
    congestion: 'crowded',
    waitTimeMinutes: 20,
    statusMessage: '鉄板フル稼働中！出来立てアツアツをご提供しています。',
    lastUpdated: 'ちょうど今',
    hasStamp: false,
    stampSecretCode: '2044',
    favoriteCount: 98,
    passcode: '1234',
    sns: {
      instagram: 'https://instagram.com'
    }
  },
  {
    id: 'booth-3',
    name: '純喫茶みなみ 〜レトロプリン＆クリームソーダ〜',
    organization: '2年B組',
    category: '飲食店',
    buildingId: 'building-1',
    floor: 2,
    locationName: '本館 2F 201教室',
    mapCoordinates: { x: 45, y: 35 },
    description: '昭和レトロな落ち着く空間。手作り固めクラシックプリンと選べるクリームソーダが大人気。',
    priceRange: '¥300〜¥500',
    logoIcon: '🍮',
    menuOrHighlights: ['手作り固めプリン', 'メロンクリームソーダ', '映えスポットあり'],
    menuItems: [
      {
        id: 'm3-1',
        name: '昭和レトロ クラシック固めプリン',
        price: '¥350',
        isSoldOut: false,
        allergens: ['卵', '乳'],
        description: '濃厚な卵とほろ苦いカラメルソースが絶品の自家製プリン'
      },
      {
        id: 'm3-2',
        name: 'エメラルド・メロンクリームソーダ',
        price: '¥400',
        isSoldOut: false,
        allergens: ['乳'],
        description: 'バニラアイスとチェリーが乗った王道喫茶ドリンク'
      },
      {
        id: 'm3-3',
        name: '夕焼けルビー・ストロベリーソーダ',
        price: '¥400',
        isSoldOut: true,
        allergens: ['乳'],
        description: '甘酸っぱい自家製いちごシロップ仕立て（本日分完売）'
      }
    ],
    congestion: 'moderate',
    waitTimeMinutes: 10,
    statusMessage: '席の空きあり。テイクアウトもOK！プリン残り30個！',
    lastUpdated: '3分前',
    hasStamp: true,
    stampSecretCode: '3055',
    favoriteCount: 215,
    passcode: '1234',
    sns: {
      instagram: 'https://instagram.com'
    }
  },
  {
    id: 'booth-4',
    name: '南高カジノロワイヤル 〜運命のルーレット＆ポーカー〜',
    organization: '有志団体 ACE',
    category: 'カジノ',
    buildingId: 'building-1',
    floor: 2,
    locationName: '本館 2F 205教室',
    mapCoordinates: { x: 58, y: 35 },
    description: '本物のディーラーになりきった生徒たちが迎える本格カジノゲーム。チップを増やして豪華景品を狙え！',
    priceRange: '入場無料（チップ付）',
    logoIcon: '♠️',
    menuOrHighlights: ['テキサスホールデム', 'ブラックジャック', '本格ルーレット'],
    menuItems: [
      {
        id: 'm4-1',
        name: 'スターターチップセット (100枚)',
        price: '無料',
        isSoldOut: false,
        allergens: ['なし'],
        description: '入場者全員に配布される初期プレイ用チップ'
      },
      {
        id: 'm4-2',
        name: 'プレミアムVIPリバイチップ (50枚)',
        price: '¥100',
        isSoldOut: false,
        allergens: ['なし'],
        description: 'チップ破産時の再挑戦用リバイパック'
      }
    ],
    congestion: 'vacant',
    waitTimeMinutes: 0,
    statusMessage: 'テーブル席すぐにご案内可能です！ビギナー講習も実施中。',
    lastUpdated: '5分前',
    hasStamp: false,
    stampSecretCode: '4066',
    favoriteCount: 76,
    passcode: '1234'
  },
  {
    id: 'booth-5',
    name: '密室研究所からの大脱出',
    organization: '理科部',
    category: '脱出ゲーム',
    buildingId: 'building-2',
    floor: 2,
    locationName: '西館 2F 化学実験室',
    mapCoordinates: { x: 25, y: 25 },
    description: '実験室に仕掛けられた謎を解き明かし、爆発するフラスコを止めろ！制限時間10分のリアル脱出ゲーム。',
    priceRange: '¥100',
    logoIcon: '🧪',
    menuOrHighlights: ['本格実験ギミック', '制限時間10分', '脱出率24%'],
    menuItems: [
      {
        id: 'm5-1',
        name: '謎解き参加チケット (1チーム最大4名)',
        price: '¥100 / 人',
        isSoldOut: false,
        allergens: ['なし'],
        description: '制限時間10分の本格実験室脱出アトラクション'
      }
    ],
    congestion: 'moderate',
    waitTimeMinutes: 15,
    statusMessage: '次の回（14:15〜）受付中！残り2枠。',
    lastUpdated: '2分前',
    hasStamp: true,
    stampSecretCode: '5077',
    favoriteCount: 110,
    passcode: '1234'
  },
  {
    id: 'booth-6',
    name: '射的＆スーパーボールすくい 南高縁日横丁',
    organization: '1年D組',
    category: '縁日',
    buildingId: 'building-2',
    floor: 1,
    locationName: '西館 1F 102教室',
    mapCoordinates: { x: 20, y: 50 },
    description: '昔懐かしいお祭り縁日！本格コルク銃の射的やお菓子すくいで盛り上がろう！',
    priceRange: '¥100〜¥200',
    logoIcon: '🎯',
    menuOrHighlights: ['特大景品射的', 'スーパーボールすくい', '駄菓子つかみ取り'],
    menuItems: [
      {
        id: 'm6-1',
        name: 'コルク射的 (5発)',
        price: '¥150',
        isSoldOut: false,
        allergens: ['なし'],
        description: '大型ぬいぐるみ・お菓子タワーを狙おう'
      },
      {
        id: 'm6-2',
        name: 'スーパーボールすくい (ポイ1枚)',
        price: '¥100',
        isSoldOut: false,
        allergens: ['なし'],
        description: 'すくったボールは最大3個まで持ち帰り可能'
      }
    ],
    congestion: 'vacant',
    waitTimeMinutes: 0,
    statusMessage: '待ち時間なし！射的の特賞（巨大ベア）まだ残ってます！',
    lastUpdated: '10分前',
    hasStamp: false,
    stampSecretCode: '6088',
    favoriteCount: 54,
    passcode: '1234'
  }
];

export const INITIAL_TIMELINE: TimelineEvent[] = [
  {
    id: 'time-1',
    title: '南高吹奏楽部 第74回サマーコンサート',
    performer: '吹奏楽部（Wind Orchestra）',
    stageLocation: '第1体育館',
    stageId: 'gym1',
    day: 1,
    startTime: '10:00',
    endTime: '11:15',
    category: '吹奏楽',
    description: '迫力のブラスサウンド！コンクール課題曲から最新J-POPメドレーまで全10曲をお届け。',
    highlights: ['宝島（ソロ回しあり）', 'ディズニープリンセスメドレー', 'アフリカン・シンフォニー'],
    status: 'ended',
    delayMinutes: 0,
    statusMessage: '満員御礼！ご来場ありがとうございました。',
    performerLogoIcon: '🎺',
    passcode: '1234'
  },
  {
    id: 'time-2',
    title: '熱狂！有志軽音LIVE STAGE 2026',
    performer: '有志バンド「The Minami Blue」ほか3組',
    stageLocation: '第1体育館',
    stageId: 'gym1',
    day: 1,
    startTime: '13:00',
    endTime: '14:30',
    category: 'バンド',
    description: '体育館がライブハウスに変わる！洋楽・邦楽ロックの激アツカバー＆オリジナル曲演奏。',
    highlights: ['Vaundy / 怪獣の花唄', 'Official髭男dismメドレー', 'ELLEGARDENカバー'],
    status: 'in_progress',
    delayMinutes: 5,
    statusMessage: '【進行中】現在2組目のバンドが演奏中！熱気最高潮です！',
    performerLogoIcon: '🎸',
    passcode: '1234'
  },
  {
    id: 'time-3',
    title: 'Street & K-POP Dance Showcase',
    performer: 'ダンス部 (DANCE CREW)',
    stageLocation: '第1体育館',
    stageId: 'gym1',
    day: 1,
    startTime: '15:00',
    endTime: '16:00',
    category: 'ダンス',
    description: '全国大会出場の実力派！キレキレのヒップホップ・ガールズ・K-POP完コピステージ！',
    highlights: ['LE SSERAFIM メドレー', 'ジャンル別ソロバトル', '全員参加の大迫力エンディング'],
    status: 'preparing',
    delayMinutes: 0,
    statusMessage: '【準備中】14:45開場予定。前列優先席あり。',
    performerLogoIcon: '💃',
    passcode: '1234'
  },
  {
    id: 'time-4',
    title: '南高お笑いグランプリ「M-1南高」',
    performer: '有志漫才コンビ「六丁目交差点」「札南ボーイズ」',
    stageLocation: '視聴覚ホール',
    stageId: 'hall',
    day: 1,
    startTime: '11:30',
    endTime: '12:45',
    category: '漫才',
    description: '南高生ナンバーワンの漫才師を決めるガチンコトーナメント！観客投票で優勝が決まる！',
    highlights: ['南高あるあるネタ', '爆笑フリートーク', '観客即興お題漫才'],
    status: 'ended',
    delayMinutes: 0,
    statusMessage: '大盛況のうちに終了！優勝は「六丁目交差点」でした！',
    performerLogoIcon: '🎙️',
    passcode: '1234'
  },
  {
    id: 'time-5',
    title: 'Beatbox & Acappella Session',
    performer: '有志ボイパ同好会 & アカペラ有志',
    stageLocation: '視聴覚ホール',
    stageId: 'hall',
    day: 1,
    startTime: '13:30',
    endTime: '14:45',
    category: 'ボイパ',
    description: 'マイク1本で奏でる重低音とハーモニー。人間離れしたサウンドエフェクトの嵐！',
    highlights: ['ドラムンベース生演奏', 'ジブリジャズアカペラ', '即興ルーピングセッション'],
    status: 'in_progress',
    delayMinutes: 0,
    statusMessage: '【開演中】現在アカペラパート演奏中！ホール内立ち見可能です。',
    performerLogoIcon: '🎤',
    passcode: '1234'
  }
];

export const INITIAL_BULLETIN: BulletinPost[] = [
  {
    id: 'post-1',
    authorName: '南高祭運営委員会',
    posterType: 'admin',
    role: 'admin',
    category: '運営委員会',
    tag: '公式案内',
    content: '🎉 第74回南高祭へようこそ！今年度のテーマは「南じゃもんじゃ」です。熱中症対策のため、こまめな水分補給をお願いいたします。',
    timestamp: '09:00',
    likes: 89,
    likedByMe: true,
    pinned: true
  },
  {
    id: 'post-2',
    authorName: '3年C組「呪われた理科室」',
    posterType: 'booth',
    role: 'booth_member',
    category: 'ブース',
    tag: '整理券速報',
    content: '👻 14:00〜15:00の整理券を配布開始しました！本館3F廊下にてお配りしています。絶叫間違いなしの体験をぜひ！',
    timestamp: '13:30',
    likes: 42,
    likedByMe: false,
    relatedBoothId: 'booth-1'
  },
  {
    id: 'post-3',
    authorName: '軽音有志「The Minami Blue」',
    posterType: 'stage',
    role: 'stage_member',
    category: 'ステージ発表',
    tag: 'ライブ速報',
    content: '🎸 体育館ステージ、熱気最高潮です！後半戦はオリジナル曲とヒットソングメドレー！ぜひ体育館へお越しください！',
    timestamp: '13:45',
    likes: 67,
    likedByMe: true,
    relatedStageEventId: 'time-2'
  },
  {
    id: 'post-4',
    authorName: '2年B組「純喫茶みなみ」',
    posterType: 'booth',
    role: 'booth_member',
    category: 'ブース',
    tag: '残りわずか',
    content: '🍮 名物の「自家製固めプリン」が残り30個となりました！喫茶スペースはすぐにご案内できますので涼みにお立ち寄りください！',
    timestamp: '13:52',
    likes: 31,
    likedByMe: false,
    relatedBoothId: 'booth-3'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: '体育館ステージ 開演時刻および入場のご案内',
    content: '第1体育館にて15:00よりダンス部Showcaseが開催されます。前列の混雑が予想されますのでお早めにご着席ください。',
    urgency: 'info',
    timestamp: '13:40',
    read: false
  },
  {
    id: 'ann-2',
    title: '熱中症予防と給水所のご案内',
    content: '本日は気温が上昇しております。本館1Fおよび中庭に冷水サーバーを設置していますので適度な水分補給をお願いいたします。',
    urgency: 'important',
    timestamp: '11:00',
    read: true
  }
];

export const INITIAL_STAMP_SPOTS: StampSpot[] = [
  {
    id: 'spot-1',
    title: '本館 1F 総合案内所',
    location: '本館 1F 昇降口前',
    hint: '南高祭のパンフレット配布ブースのすぐ横！',
    icon: '🚩',
    secretCode: '1011',
    collected: false,
    order: 1,
    rewardTag: '南高祭記念ステッカー（先着300名）'
  },
  {
    id: 'spot-2',
    title: '本館 2F 純喫茶みなみ',
    boothId: 'booth-3',
    location: '本館 2F 201教室',
    hint: '甘い香りが漂うレトロカフェの入り口付近！',
    icon: '🍮',
    secretCode: '3055',
    collected: false,
    order: 2,
    rewardTag: '南高祭記念ステッカー（先着300名）'
  },
  {
    id: 'spot-3',
    title: '本館 3F 呪われた理科室',
    boothId: 'booth-1',
    location: '本館 3F 304教室前',
    hint: '不気味な黒幕が張られた教室の受付！',
    icon: '👻',
    secretCode: '1033',
    collected: false,
    order: 3,
    rewardTag: '限定南高祭オリジナル缶バッジ'
  },
  {
    id: 'spot-4',
    title: '西館 2F 化学実験室',
    boothId: 'booth-5',
    location: '西館 2F 理科部展示',
    hint: 'フラスコとビーカーが並ぶ脱出ゲーム受付！',
    icon: '🧪',
    secretCode: '5077',
    collected: false,
    order: 4,
    rewardTag: '限定南高祭オリジナル缶バッジ'
  },
  {
    id: 'spot-5',
    title: '第1体育館 メインアリーナ',
    location: '第1体育館 入口ロビー',
    hint: '熱気あふれるステージの案内看板横！',
    icon: '🏆',
    secretCode: '9099',
    collected: false,
    order: 5,
    rewardTag: '南高祭プレミアムタオル（全制覇者抽選）'
  }
];

export const INITIAL_STAMP_STATS: StampRallyStats = {
  totalParticipants: 0,
  totalCompletions: 0,
  prizesRemaining: 200,
  totalPrizes: 200,
  prizeAlertThreshold: 15,
  lastUpdated: '09:00 更新'
};

export const INITIAL_LOST_ITEMS: LostItem[] = [
  {
    id: 'lost-1',
    title: '青色の折畳み傘（チェック柄）',
    category: 'umbrella',
    description: '持ち手に「M.S」のイニシャルキーホルダーがついています。',
    foundLocation: '本館 2F 203教室前廊下',
    foundTime: '11:30',
    storageLocation: '南高祭運営委員会（本館1F）',
    status: 'stored',
    reportedBy: '本館巡回係',
    registeredAt: '11:45',
    photoEmoji: '☂️'
  },
  {
    id: 'lost-2',
    title: '黒色のワイヤレスイヤホン充電ケース',
    category: 'electronics',
    description: 'Anker製 Soundcore 黒色。中身のイヤホンも入っています。',
    foundLocation: '第1体育館 2階ギャラリー観客席',
    foundTime: '12:40',
    storageLocation: '南高祭運営委員会（本館1F）',
    status: 'stored',
    reportedBy: '体育館警備スタッフ',
    registeredAt: '13:00',
    photoEmoji: '🎧'
  },
  {
    id: 'lost-3',
    title: '革製パスケース（Kitaca入り）',
    category: 'wallet_card',
    description: '茶色の本革パスケース。学生証は入っていません。',
    foundLocation: '中庭 模擬店飲食テント席',
    foundTime: '10:15',
    storageLocation: '南高祭運営委員会（本館1F）',
    status: 'returned',
    reportedBy: '環境美化係',
    registeredAt: '10:30',
    photoEmoji: '💳'
  }
];

export const INITIAL_FACILITY_MARKERS: FacilityMarker[] = [
  {
    id: 'fac-1',
    name: '1F ホール（インフォメーションBOX・HR発表賞投票所）',
    type: 'info',
    buildingId: 'building-1',
    floor: 1,
    locationName: '1F ホール',
    mapCoordinates: { x: 52, y: 20 }
  },
  {
    id: 'fac-2',
    name: '保健室（救護室）',
    type: 'first_aid',
    buildingId: 'building-1',
    floor: 1,
    locationName: '1F 保健室（西側廊下）',
    mapCoordinates: { x: 73, y: 47 }
  },
  {
    id: 'fac-3',
    name: 'ゴミ処理室・エコステーション',
    type: 'trash',
    buildingId: 'building-1',
    floor: 1,
    locationName: '1F ゴミ処理室（東側廊下）',
    mapCoordinates: { x: 31, y: 43 }
  },
  {
    id: 'fac-4',
    name: '生徒便所・身障者用便所（1F）',
    type: 'restroom',
    buildingId: 'building-1',
    floor: 1,
    locationName: '1F 東西階段横',
    mapCoordinates: { x: 38, y: 27 }
  },
  {
    id: 'fac-5',
    name: '飲食会場（第2体育館）',
    type: 'info',
    buildingId: 'gym',
    floor: 1,
    locationName: '第2体育館（生徒会食品バザー・飲食会場）',
    mapCoordinates: { x: 18, y: 17 }
  },
  {
    id: 'fac-6',
    name: '生徒便所（2F）',
    type: 'restroom',
    buildingId: 'building-1',
    floor: 2,
    locationName: '2F 東西階段横',
    mapCoordinates: { x: 38, y: 27 }
  },
  {
    id: 'fac-7',
    name: '生徒便所（3F）',
    type: 'restroom',
    buildingId: 'building-1',
    floor: 3,
    locationName: '3F 東西階段横',
    mapCoordinates: { x: 38, y: 25 }
  },
  {
    id: 'fac-8',
    name: '生徒便所（4F）',
    type: 'restroom',
    buildingId: 'building-1',
    floor: 4,
    locationName: '4F 東西階段横',
    mapCoordinates: { x: 38, y: 25 }
  },
  {
    id: 'fac-9',
    name: '飲食会場・生徒便所（5F）',
    type: 'info',
    buildingId: 'building-1',
    floor: 5,
    locationName: '5F 飲食会場教室（5F4・5F6）',
    mapCoordinates: { x: 42, y: 44 }
  }
];

export const INITIAL_FACILITIES = INITIAL_FACILITY_MARKERS;

// Complete Official Festival Guide Data (for accordion and information modal)
export const FESTIVAL_OFFICIAL_GUIDE = {
  schoolName: '北海道札幌南高等学校',
  postalCode: '〒064-8611',
  address: '札幌市中央区南18条西6丁目1番1号',
  tel: '011-521-2311（事務室）',
  committee: '第74回南高祭運営委員会',
  theme: '南じゃもんじゃ',
  wasteRules: [
    { title: '燃えるゴミ・紙容器', desc: '食べ残しは専用バケツに捨ててから、紙皿・紙コップは重ねて潰し、各階エコステーション・1Fゴミ処理室付近へ分別してください。' },
    { title: 'プラスチック容器・串・フィルム', desc: '汚れを軽く拭き取ってからプラスチック専用回収箱へ投入してください。' },
    { title: 'ペットボトル・缶', desc: '飲み残しを流してから、キャップ・ラベルを外して専用リサイクルボックスへ入れてください。' }
  ],
  foodRules: [
    { title: '飲食は指定の飲食会場でお願いします', desc: '飲食会場は「第2体育館」「5F 飲食会場教室（5F4・5F6）」および各クラス飲食指定教室です。廊下・階段や第1体育館内での飲食はご遠慮ください。' },
    { title: '生徒玄関・コルク部分の土足厳禁', desc: '生徒玄関の下駄箱のあるコルク部分には靴を履いたまま上がらないでください。上履き・スリッパをご使用ください。' },
    { title: 'アレルギー表示の確認', desc: '各模擬店・飲食ブースのメニューは、本アプリのブース詳細画面および一覧のアレルギー除外フィルターでご確認いただけます。' }
  ],
  stageRules: [
    { title: '連続観覧・待機列のルール', desc: '2団体以上の発表を連続で観覧する際は、一度退場し、列に並び直してから再入場する必要があります。また、2団体以上前の時間から体育館前に並ぶ行為はご遠慮ください。' },
    { title: '退場時の速やかな移動', desc: '観覧終了後は会場アナウンスに従って速やかに退場し、観客席や退場口に留まることのないようにしてください。' },
    { title: 'ござ・椅子での観覧マナー', desc: 'ござに靴を履いたまま上がらないでください（靴は脱いで手に持ちながら観覧）。ござ・椅子でご覧になる場合は、観覧中は立たないでください。' },
    { title: '会場内での危険行為禁止', desc: '第1体育館内で走る、観覧中にステージ下に駆け寄る、ステージによじ登る、物を投げるなどの危険な行為や、他の観客・運営生徒に危害を加える行為は絶対にやめてください。' }
  ],
  evacuationGuide: {
    title: '南高祭避難要領（火災・災害発生時）',
    assemblyPoint: '陸上グラウンド（クラス単位で男女各1列・2列整列）',
    instructions: [
      '火災報知機の警報音が聞こえた場合は営業を停止して避難準備を始めます（火気消火・電気器具停止・窓を閉める・一度室内を明るくしてから消灯・出入り口確保）。',
      '原則として放送の指示に従って避難を行い、陸上グラウンドに移動してください。',
      '2階〜5階は最も近くの階段（南東階段・北東階段・南西階段・北西階段）を使用し、1階まで降りて避難口より避難してください。',
      '避難の際は走ったり押したりせず落ち着いて行動し、防火扉が閉鎖されている場合はくぐり戸を通って避難してください。救護が必要な場合は申し出てください。'
    ]
  }
};

// Initial Global Settings & Customization
export const INITIAL_FESTIVAL_SETTINGS: FestivalSettings = {
  siteTitle: '第74回 南高祭 公式ポータル',
  editionNumber: '74',
  subTitle: '南じゃもんじゃ',
  academicYear: '2026',
  footerTitle: '北海道札幌南高等学校 第74回南高祭運営委員会',
  footerSubtitle: 'All rights reserved. Powered by 祭Navi',
  logoUrl: '',
  voteFormUrl: 'https://forms.google.com',
  voteFormLabel: '🏆 みなみ大賞に投票する！',
  openHoursDay1: '9:30 〜 15:30（一般公開）',
  openHoursDay2: '9:00 〜 15:00（一般公開）',
  activeCountdownId: 'cd-1',
  hallOperationMode: 'auto',
  hallCustomName: 'ホール',
  countdowns: [
    {
      id: 'cd-1',
      title: '1日目 一般公開開始まで',
      targetTime: '2026-09-05T09:30:00',
      description: 'いよいよ開幕！各ブース・ステージが一斉オープンします。'
    },
    {
      id: 'cd-2',
      title: '2日目 一般公開開始まで',
      targetTime: '2026-09-06T09:00:00',
      description: '2日目スタート！フィナーレまで全力でお楽しみください！'
    },
    {
      id: 'cd-3',
      title: '2日目 フィナーレ＆閉幕まで',
      targetTime: '2026-09-06T15:00:00',
      description: '第74回南高祭のグランドフィナーレです。'
    }
  ],
  greetings: [
    {
      id: 'g-1',
      roleTitle: '北海道札幌南高等学校 学校長',
      authorName: '学校長 挨拶',
      message: '本日は第74回南高祭にご来校いただき、誠にありがとうございます。生徒たちが自主自律の精神のもと、知恵と情熱を結集して創り上げた多彩な展示や圧巻のステージを心ゆくまでお楽しみください。',
      avatarIcon: '🏫'
    },
    {
      id: 'g-2',
      roleTitle: '第74回南高祭運営委員会 会長',
      authorName: '運営委員会 会長',
      message: '今年のテーマ「南じゃもんじゃ」には、予測不能で多様な個性が花開く祭りにしたいという熱い想いが込められています。クラスや部活動、有志の仲間たちが全力で準備した最高の2日間をお届けします！',
      avatarIcon: '🔥'
    },
    {
      id: 'g-3',
      roleTitle: '広報接待部',
      authorName: '広報接待部 一同',
      message: '校内案内所や本アプリのリアルタイム混雑情報・デジタルマップを通じて、快適にお過ごしいただけるよう全力でサポートいたします。困ったことがあればお気軽にスタッフへお声がけください！',
      avatarIcon: '📢'
    },
    {
      id: 'g-4',
      roleTitle: '環境美化部・警備部',
      authorName: '環境美化・警備部 一同',
      message: 'エコステーションでのゴミ分別にご協力をお願い申し上げます。安全で清潔な南高祭の運営に皆様の温かいご理解とご協力をお願いいたします。',
      avatarIcon: '🌱'
    }
  ],
  moduleVisibility: {
    boothList: true,
    timetable: true,
    map: true,
    bulletin: true,
    stampRally: true,
    lostAndFound: true
  },
  maintenanceMode: false,
  prizeAlertThreshold: 15,
  moderation: {
    bannedAuthors: {},
    globalRateLimitMinutes: 0
  },
  officialGuide: FESTIVAL_OFFICIAL_GUIDE
};
