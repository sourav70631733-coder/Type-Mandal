/**
 * Pure TypeScript, zero-dependency, 100% offline PDF 1.4 generator.
 * Embeds a high-resolution JPEG image directly as a PDF /DCTDecode XObject
 * onto a crisp A4 Landscape page (841.89 x 595.28 pt).
 */

function dataUrlToJpegBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function asciiToBytes(str: string): Uint8Array {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    bytes[i] = str.charCodeAt(i) & 0xff;
  }
  return bytes;
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

export function createCertificatePdfBlob(
  canvas: HTMLCanvasElement,
  title = 'Type Mandal Official Certificate'
): Blob {
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const jpegBytes = dataUrlToJpegBytes(jpegDataUrl);

  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  // A4 Landscape in PDF points (72 pt/in)
  const pageWidth = 841.89;
  const pageHeight = 595.28;

  // Fit certificate proportionally inside A4 Landscape page with tiny clean margin
  const margin = 0;
  const drawW = pageWidth - margin * 2;
  const drawH = pageHeight - margin * 2;

  const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${margin.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  const contentBytes = asciiToBytes(contentStream);

  const safeTitle = title.replace(/[()\\]/g, '');

  const parts: Uint8Array[] = [];
  const offsets: number[] = [0]; // Object 0 is always free
  let currentOffset = 0;

  const pushBytes = (b: Uint8Array) => {
    parts.push(b);
    currentOffset += b.length;
  };
  const pushStr = (s: string) => pushBytes(asciiToBytes(s));

  // PDF Header + binary marker comment
  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // 1: Catalog
  offsets.push(currentOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(currentOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(currentOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (raw JPEG stream)
  offsets.push(currentOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Page Content Stream
  offsets.push(currentOffset);
  pushStr(
    `5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`
  );
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  // 6: Document Info
  offsets.push(currentOffset);
  pushStr(
    `6 0 obj\n<< /Title (${safeTitle}) /Author (Type Mandal - Sourav Mandal) /Creator (Type Mandal Offline Engine) /Producer (Type Mandal Offline PDF) >>\nendobj\n`
  );

  // Cross-reference table
  const xrefOffset = currentOffset;
  const objCount = offsets.length;
  pushStr(`xref\n0 ${objCount}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < objCount; i++) {
    const padded = offsets[i].toString().padStart(10, '0');
    pushStr(`${padded} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${objCount} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const pdfBytes = concatUint8Arrays(parts);
  return new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
}
