// A4 landscape, in millimeters.
const PAGE = { width: 297, height: 210 };
const MARGIN = 10;

export async function downloadPdf(image: HTMLCanvasElement, name: string): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const scale = Math.min((PAGE.width - MARGIN * 2) / image.width, (PAGE.height - MARGIN * 2) / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  // JPEG, because a PNG of this size makes the file several times larger.
  pdf.addImage(
    image.toDataURL("image/jpeg", 0.92),
    "JPEG",
    (PAGE.width - width) / 2,
    (PAGE.height - height) / 2,
    width,
    height,
  );
  pdf.save(name);
}
