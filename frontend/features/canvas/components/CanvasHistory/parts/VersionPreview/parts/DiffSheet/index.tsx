import { SheetLayout } from "@/features/canvas/layout/SheetLayout";
import { title2displayTitle, type CanvasContent } from "@/features/canvas/models/canvas";
import { compareLines } from "@/features/canvas/models/lineDiff";
import { i18n } from "@/i18n";
import { DiffLines } from "./parts";

type Props = {
  content: CanvasContent;
  /** What the lines are compared with. Without it, everything written counts as added. */
  base?: CanvasContent;
  titleAdded: boolean;
};

export function DiffSheet({ content, base, titleAdded }: Props) {
  const title = title2displayTitle(content.title, i18n("canvas.untitled", "ja"));

  return (
    <SheetLayout
      kind={content.kind}
      frame={content.frame}
      title={titleAdded ? <DiffLines lines={[{ kind: "added", text: title }]} /> : title}
      text={(key) => {
        // A block whose lines were all removed is blank but still has something to show.
        const lines = compareLines(base?.blocks[key] ?? "", content.blocks[key]);
        return lines.length > 0 ? <DiffLines lines={lines} /> : null;
      }}
    />
  );
}
