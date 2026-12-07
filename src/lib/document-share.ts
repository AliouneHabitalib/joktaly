import type { PdfDoc } from "./pdf";

export function documentFilename(type: "devis" | "facture", numero: string): string {
  const safe = numero.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 100);
  return `${type}-${safe || "document"}.pdf`;
}

/** Reads saved data only; generating/sharing never saves, numbers or activates anything. */
export async function prepareDocumentFile(doc: PdfDoc): Promise<File> {
  const { generatePdf } = await import("./pdf");
  return new File([generatePdf(doc).output("blob")], documentFilename(doc.type, doc.numero), {
    type: "application/pdf",
  });
}

export function canShareDocument(file: File): boolean {
  try {
    return typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

export function downloadDocumentFile(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}