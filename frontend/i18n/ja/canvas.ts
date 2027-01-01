import type { DateGroup, DateKind } from "@/features/canvas/models/canvasList";
import type { DatePeriod } from "@/features/canvas/models/datePeriod";
import type { SaveStatus } from "@/features/canvas/models/save";

function date2time(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function date2label(value: Date, kind: DateKind) {
  if (kind === "today") return date2time(value);
  return kind === "thisYear" ? date2monthDay(value) : `${value.getFullYear()}年${date2monthDay(value)}`;
}

function date2monthDay(value: Date) {
  return `${value.getMonth() + 1}月${value.getDate()}日`;
}

export const canvas = {
  untitled: "無題のキャンバス",
  share: "共有",
  loadFailed: "読み込めませんでした",
  toList: "一覧へ",
  kindPrompt: {
    heading: "どちらのキャンバスを書きますか？",
  },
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
    metaDescription: "描いたキャンバスをさがして、ひらいて、整理できます。",
    requestFailed: "通信できませんでした",
    titleTooLong: (max: number) => `名前は${max}文字以内にしてください`,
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
    kind: {
      lean: "リーン",
      business: "ビジネスキャンバス",
    },
    rowDate: date2label,
    cardDate: (value: Date, kind: DateKind) =>
      kind === "today" ? `今日 ${date2time(value)}` : date2label(value, kind),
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
    blank: {
      lean: "リーンキャンバス",
      business: "ビジネスキャンバス",
    },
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
    kind: {
      lean: "リーンキャンバス",
      business: "ビジネスキャンバス",
    },
    draftDate: (iso: string) => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return "";
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日の下描き`;
    },
  },
  editor: {
    saveFailed: "保存できませんでした",
    tooLong: (name: string, max: number) => `保存できません。「${name}」を${max}文字以内にしてください`,
    signInAgain: "保存するには、ログインし直してください",
    shareFailed: "共有の設定を変更できませんでした",
    saveBeforeSharing: "保存すると共有できます",
    leaveTitle: "保存せずに閉じますか？",
    leaveBody: "このまま閉じると、最後に保存したあとに書いた内容は消えます。",
    leaveYes: "はい、閉じる",
    leaveNo: "いいえ、描きつづける",
    metaTitle: "キャンバス",
    metaDescription: "9つの枠を書きこみながら、額縁に入ったキャンバスを眺められます。",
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
  history: {
    open: "履歴",
    none: "まだ履歴はありません",
    metaTitle: "履歴",
    metaDescription: "キャンバスの過去の版を見て、違いを確かめ、その版に戻せます。",
    back: "キャンバスへもどる",
    heading: "これまでの履歴",
    listLabel: "版の一覧",
    groupLabel: (value: Date, period: DatePeriod) => {
      if (period === "today") return "今日";
      if (period === "yesterday") return "昨日";
      if (period === "weekday") return `${"日月火水木金土"[value.getDay()]}曜日`;
      const month = `${value.getMonth() + 1}月`;
      return period === "month" ? month : `${value.getFullYear()}年${month}`;
    },
    dateTime: (value: Date, now: Date) => {
      const year = value.getFullYear() === now.getFullYear() ? "" : `${value.getFullYear()}年`;
      return `${year}${date2monthDay(value)} ${date2time(value)}`;
    },
    versionHeading: (date: string) => `${date} の版`,
    current: "今の版",
    currentNote: "今の版です",
    restoredFrom: (date: string) => `${date}の版から`,
    changedCount: (count: number) => `${count}つの枠を変更`,
    changed: (names: readonly string[]) => `${names.join("、")}を変更`,
    unchanged: "変更なし",
    titleName: "ビジネスの名前",
    frameName: "額縁",
    changesLabel: (name: string) => `${name}の変更点`,
    menuLabel: (name: string) => `${name}のメニュー`,
    copy: "写して新しく描く",
    copyTitle: (title: string) => `${title}の写し`,
    showDiff: "ひとつ前の版との違いを見る",
    legendAdded: "書きたした文",
    legendRemoved: "消した文",
    added: "追加",
    removed: "削除",
    pick: "版をえらぶ",
    look: "眺める",
    more: "もっと見る",
    loading: "読み込んでいます",
    loadFailed: "履歴を読み込めませんでした",
    retry: "もう一度",
    revert: "この版に戻す",
    confirmTitle: (date: string) => `${date} の版に戻しますか？`,
    confirmBody: "今のキャンバスも履歴に残ります。あとからまた戻せます。",
    confirmYes: "はい、この版に戻す",
    confirmNo: "いいえ、やめておく",
    reverted: (date: string) => `${date} の版に戻しました`,
    revertFailed: "戻せませんでした。今のキャンバスはそのままです。",
    copyFailed: "写せませんでした",
    exampleCopy: "記入例のため、写しは保存できません",
  },
  form: {
    formLabel: "書きこむ",
    heading: "下描きノート",
    lead: "書いたことが、そのまま絵になります。",
    titleLabel: "ビジネスの名前",
    tooLong: (count: number, max: number) => `${count} / ${max}文字。このままでは保存できません`,
  },
  layout: {
    previewLabel: "キャンバス",
    write: "書く",
    view: "眺める",
  },
  preview: {
    progress: (emptyCount: number) =>
      emptyCount === 0 ? "一枚、描きあがりました" : `あと${emptyCount}つで、一枚が描きあがります`,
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
