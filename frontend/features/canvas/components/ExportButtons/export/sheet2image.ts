// Laid out for this width whatever the screen, so that a phone exports the same sheet as a desktop.
const SHEET_WIDTH = 1100;
const WINDOW = { windowWidth: 1280, windowHeight: 900 };

export async function sheet2image(sheet: HTMLElement): Promise<HTMLCanvasElement> {
  // Loaded on demand, because most visits never export.
  const { default: html2canvas } = await import("html2canvas-pro");
  await document.fonts.ready;
  return html2canvas(sheet, {
    ...WINDOW,
    scale: 2,
    logging: false,
    onclone: (_, clone) => {
      clone.style.width = `${SHEET_WIDTH}px`;
      // Hidden rather than removed, so that the blocks keep their size.
      clone
        .querySelectorAll<HTMLElement>("[data-export-omit]")
        .forEach((element) => (element.style.visibility = "hidden"));
      clone.querySelectorAll<HTMLElement>("[data-active]").forEach((element) => (element.style.background = "none"));
    },
  });
}
