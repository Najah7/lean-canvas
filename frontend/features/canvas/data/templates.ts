import { emptyContent, type CanvasContent } from "@/features/canvas/models/canvas";

export type CanvasTemplate = { id: string; label: string; content: CanvasContent };

// TODO: temporary data, this data should be managed by the backend.
export const TEMPLATES: readonly CanvasTemplate[] = [
  {
    id: "app",
    label: "記入例：リーンキャンバス",
    content: {
      title: "となりの工具箱",
      kind: "lean",
      frame: "oak",
      blocks: {
        ...emptyContent().blocks,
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
    label: "記入例：ビジネスキャンバス",
    content: {
      title: "朝いちパン予約便",
      kind: "business",
      frame: "gold",
      blocks: {
        ...emptyContent().blocks,
        customerSegments: "・駅の近くで働く会社員\n・朝食を買って出勤する人",
        uniqueValueProposition: "前の晩に選んだ焼きたてを、駅前で待たずに受け取れる",
        channels: "・駅の改札前のちらし\n・店頭のレジで案内",
        customerRelationships: "・受け渡しのときの声かけ\n・定期予約の人へ新作のお知らせ",
        revenueStreams: "・パンの売上\n・週3回の定期予約",
        keyResources: "・パンを焼く職人と窯\n・予約を受けるしくみ\n・駅前の受け渡し場所",
        keyActivities: "・早朝の仕込みと焼き上げ\n・予約の管理と受け渡し",
        keyPartners: "・小麦粉などの仕入れ先\n・受け渡し場所を貸してくれる駅前の店",
        costStructure: "・材料費と早朝の人件費\n・受け渡し場所の使用料",
      },
    },
  },
];
