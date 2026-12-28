export type Lang = "ja";

export function createI18n<Messages extends Record<Lang, object>>(messages: Messages) {
  return <Language extends Lang, Keyword extends keyof Messages[Language]>(
    lang: Language,
    keyword: Keyword,
  ): Messages[Language][Keyword] => messages[lang][keyword];
}
