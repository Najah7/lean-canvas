export const common = {
  appName: "リーンキャンバス",
  login: "ログイン",
  signup: "新規登録",
  example: "記入例",
  write: {
    lean: "リーンキャンバスを書く",
    business: "ビジネスキャンバスを書く",
  },
  close: "閉じる",
  preparing: "準備中です",
  accountMenu: {
    account: "アカウント",
    noName: "私",
    logOut: "ログアウト",
    logOutFailed: "ログアウトできませんでした。時間をおいて、もう一度お試しください。",
  },
  footer: {
    leanCanvas: "Lean Canvas",
    author: "は Ash Maurya 氏が",
    businessModelCanvas: "Business Model Canvas",
    origin: "をもとに作成したものです。",
    changes: "項目名の日本語化とレイアウトの調整をして、",
    license: "CC BY-SA 3.0",
    usage: "のもとで利用しています。",
  },
  header: {
    navLabel: "メイン",
  },
  passwordField: {
    show: "表示する",
    hide: "隠す",
    showLabel: "パスワードを表示する",
    hideLabel: "パスワードを隠す",
  },
  confirm: {
    yes: "はい",
    no: "いいえ",
  },
  rateLimit: {
    title: "リクエストが多すぎます",
    body: "一定の期間に多くのリクエストが送られました。しばらく待ってから、もう一度お試しください。",
  },
} as const;
