export type Lang = "ja";

type Text = (...args: never[]) => unknown;

type Key<Node> = {
  [Name in keyof Node & string]: Node[Name] extends string | Text ? Name : Name | `${Name}.${Key<Node[Name]>}`;
}[keyof Node & string];

type Value<Node, Path> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Node
    ? Value<Node[Head], Rest>
    : never
  : Path extends keyof Node
    ? Node[Path]
    : never;

export function createI18n<Messages extends Record<Lang, object>>(messages: Messages) {
  return <Path extends Key<Messages[Lang]>>(key: Path, lang: Lang) =>
    key.split(".").reduce<unknown>((node, name) => (node as Record<string, unknown>)[name], messages[lang]) as Value<
      Messages[Lang],
      Path
    >;
}
