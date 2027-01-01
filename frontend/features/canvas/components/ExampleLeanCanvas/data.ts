import { emptyContent, type CanvasContent } from "@/features/canvas/models/canvas";

export const exampleCanvas: CanvasContent = {
  kind: "lean",
  title: "となりの工具箱",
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
    unfairAdvantage: "",
    existingAlternatives: "ホームセンターのレンタル",
    earlyAdopters: "引っ越したばかりの人",
    highLevelConcept: "工具の図書館",
  },
  frame: "walnut",
};
