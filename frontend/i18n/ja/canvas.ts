import type { DateGroup, DateKind } from "@/features/canvas/models/canvasList";
import type { SaveStatus } from "@/features/canvas/models/save";

function time(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function date(value: Date, kind: DateKind) {
  if (kind === "today") return time(value);
  const monthDay = `${value.getMonth() + 1}月${value.getDate()}日`;
  return kind === "thisYear" ? monthDay : `${value.getFullYear()}年${monthDay}`;
}

export const canvas = {
  untitled: "無題のキャンバス",
  share: "共有する",
  loadFailed: "読み込めませんでした",
  toList: "一覧へ",
  list: {
    heading: "最近のキャンバス",
    groups: {
      today: "今日",
      yesterday: "昨日",
      week: "過去7日間",
      month: "過去30日間",
      older: "それ以前",
    } satisfies Record<DateGroup, string>,
    metaTitle: "キャンバス一覧",
    metaDescription: "描いたリーンキャンバスをさがして、ひらいて、整理できます。",
    requestFailed: "通信できませんでした",
    none: "最初の一枚を描いてみましょう。",
    noMatch: "あてはまるキャンバスは、まだありません。",
    search: "キャンバスをさがす",
    sortLabel: "並び順",
    sorts: {
      opened: "ひらいた順",
      name: "名前順",
    },
    more: "もっと見る",
    loading: "読み込んでいます",
    deleted: (name: string) => `「${name}」を削除しました`,
    undo: "元に戻す",
  },
  listItem: {
    rowDate: date,
    cardDate: (value: Date, kind: DateKind) => (kind === "today" ? `今日 ${time(value)}` : date(value, kind)),
  },
  itemMenu: {
    label: (name: string) => `${name}のメニュー`,
    open: "ひらく",
    rename: "名前を変える",
    delete: "削除する",
  },
  renameInput: {
    label: "キャンバスの名前",
  },
  viewToggle: {
    showRows: "一覧の行で見る",
    showPictures: "絵で見る",
  },
  picker: {
    heading: "新しいキャンバスを描く",
    blank: "まっさらな一枚",
  },
  exampleList: {
    metaTitle: "キャンバス一覧の記入例",
    metaDescription: "架空のキャンバスで、一覧の使い方を試せます。",
  },
  example: {
    heading: "リーンキャンバス（内容は架空の記入例）",
    backHome: "ホームへ戻る",
    metaDescription: "架空の事業「となりの工具箱」を例にした、リーンキャンバスの記入例です。",
  },
  caption: {
    kind: "リーンキャンバス",
    draftDate: (iso: string) => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return "";
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日の下描き`;
    },
  },
  editor: {
    saveFailed: "保存できませんでした",
    signInAgain: "保存するには、ログインし直してください",
    shareFailed: "共有の設定を変更できませんでした",
    saveBeforeSharing: "保存すると共有できます",
    leaveTitle: "保存せずに閉じますか？",
    leaveBody: "このまま閉じると、最後に保存したあとに書いた内容は消えます。",
    leaveYes: "はい、閉じる",
    leaveNo: "いいえ、描きつづける",
    metaTitle: "キャンバス",
    metaDescription: "9つの枠を書きこみながら、額縁に入ったリーンキャンバスを眺められます。",
  },
  notFound: {
    heading: "キャンバスが見つかりませんでした",
    lead: "削除されたか、ほかのアカウントのキャンバスかもしれません。",
    toList: "キャンバスの一覧へ",
  },
  signInPrompt: {
    heading: "保存するにはログインが必要です",
    lead: "書いた内容はこのタブに残っています。ログインすると、そのまま保存されます。",
  },
  viewer: {
    create: "キャンバスをつくる",
    readOnly: "閲覧専用",
    loading: "読み込み中…",
    retry: "もう一度読み込む",
    missingHeading: "このリンクは使えません",
    missingLead: "共有が停止されたか、リンクが間違っている可能性があります。",
    home: "トップへ",
  },
  export: {
    png: "PNG",
    pdf: "PDF",
    exporting: "書き出し中…",
    exportFailed: "書き出せませんでした",
  },
  form: {
    formLabel: "書きこむ",
    heading: "下描きノート",
    lead: "書いたことが、そのまま絵になります。",
    titleLabel: "ビジネスの名前",
  },
  layout: {
    previewLabel: "キャンバス",
    write: "書く",
    view: "眺める",
  },
  preview: {
    progress: (emptyCount: number) =>
      emptyCount === 0
        ? "一枚、描きあがりました"
        : `あと${emptyCount}つで、一枚が描きあがります`,
    chooseFrame: "額縁をえらぶ",
  },
  toolbar: {
    save: "保存",
    saveStatus: {
      idle: "",
      unsaved: "未保存",
      saving: "保存中…",
      saved: "保存済み",
    } satisfies Record<SaveStatus, string>,
  },
  sharePopover: {
    heading: "リンクで共有",
    notShared: "リンクを発行すると、知っている人は誰でも、ログインせずに閲覧できます。",
    shared: "このリンクを知っている人は誰でも閲覧できます。書きかけの内容も、保存されると見えます。",
    urlLabel: "共有リンク",
    issue: "リンクを発行する",
    issuing: "発行中…",
    copy: "コピー",
    copied: "コピーしました",
    copyFailed: "コピーできませんでした。リンクを選んでコピーしてください",
    stop: "共有を停止する",
  },
} as const;
