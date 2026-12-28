import type { CanvasContent } from "@/features/canvas/models/canvas";

export type CanvasTemplate = { id: string; label: string; content: CanvasContent };

// TODO: temporary data, this data should be managed by the backend.
export const TEMPLATES: readonly CanvasTemplate[] = [
  {
    id: "app",
    label: "記入例：アプリ",
    content: {
      title: "となりの工具箱",
      frame: "oak",
      blocks: {
        problem: "・年に数回しか使わない工具を買うのはもったいない\n・買っても置き場所がない",
        customerSegments: "・集合住宅に住む30〜40代\n・家具の組み立てや修理を自分でしたい人",
        uniqueValueProposition: "歩いて行ける距離で、必要な日だけ工具を借りられる",
        solution: "・近所の工具を地図で探す\n・受け渡しは商店街のお店で",
        channels: "・商店街の掲示板\n・引っ越し時の案内",
        revenueStreams: "・貸し出し1回ごとの手数料\n・受け渡し店の月額掲載料",
        costStructure: "・アプリの開発と運用\n・工具の補償にかかる費用\n・受け渡し店への謝礼",
        keyMetrics: "・月に借りられた回数\n・2回目も借りた人の割合",
        unfairAdvantage: "・商店街とのつながり\n・地域ごとの貸し借りの記録",
        existingAlternatives: "ホームセンターのレンタル",
        earlyAdopters: "引っ越したばかりの人",
        highLevelConcept: "工具の図書館",
      },
    },
  },
  {
    id: "shop",
    label: "記入例：お店",
    content: {
      title: "朝いちパン予約便",
      frame: "gold",
      blocks: {
        problem: "・出勤前は店が開いていない\n・人気のパンは昼には売り切れる",
        customerSegments: "・駅の近くで働く会社員\n・朝食を買って出勤する人",
        uniqueValueProposition: "前の晩に選んだ焼きたてを、駅前で待たずに受け取れる",
        solution: "・前日の夜までにスマホで予約\n・朝6時半から駅前で受け渡し",
        channels: "・駅の改札前のちらし\n・店頭のレジで案内",
        revenueStreams: "・パンの売上\n・週3回の定期予約",
        costStructure: "・材料費と早朝の人件費\n・受け渡し場所の使用料",
        keyMetrics: "・1日の予約数\n・翌週も予約した人の割合",
        unfairAdvantage: "・長年の常連客\n・駅前の受け渡し場所",
        existingAlternatives: "コンビニのパン",
        earlyAdopters: "毎朝同じ電車に乗る人",
        highLevelConcept: "パンの朝刊",
      },
    },
  },
  {
    id: "community",
    label: "記入例：地域の活動",
    content: {
      title: "空き教室の時間貸し",
      frame: "walnut",
      blocks: {
        problem: "・習い事や集まりに使える場所が少ない\n・放課後の教室が空いたまま",
        customerSegments: "・小さな教室をひらきたい人\n・地域のサークル",
        uniqueValueProposition: "学校の空き教室を、1時間から手ごろに使える",
        solution: "・空き時間をカレンダーで公開\n・鍵の受け渡しは地域の当番が担当",
        channels: "・町内会の回覧板\n・図書館の掲示板",
        revenueStreams: "・1時間ごとの利用料\n・自治体の補助金",
        costStructure: "・清掃と光熱費\n・保険料\n・当番への謝礼",
        keyMetrics: "・月に使われた時間\n・続けて使う団体の数",
        unfairAdvantage: "・学校と町内会の協力",
        existingAlternatives: "公民館の貸し部屋",
        earlyAdopters: "生徒が数人の個人教室",
        highLevelConcept: "教室のシェアオフィス",
      },
    },
  },
];
