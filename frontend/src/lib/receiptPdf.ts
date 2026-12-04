import { jsPDF } from "jspdf";

export interface ReceiptLineItem {
  title: string;
  quantity: number;
  price: number;
}

export interface ReceiptData {
  orderNo: string;
  paymentId?: string;
  dateFormatted: string;
  paymentMethod: string;
  studentName: string;
  studentEmail?: string;
  items: ReceiptLineItem[];
  discountGiven?: number;
  totalPaid: number;
}

/**
 * Generates and downloads a professionally formatted A4 payment receipt PDF
 * for a verified Law Kaksha order.
 */
export function downloadOrderReceiptPdf(data: ReceiptData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // 1. Top Navy Brand Header Banner
  doc.setFillColor(16, 35, 71); // #102347
  doc.rect(0, 0, pageWidth, 40, "F");

  // Subtle gold accent stripe under header
  doc.setFillColor(212, 175, 55); // #D4AF37
  doc.rect(0, 40, pageWidth, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("THE LAW KAKSHA", margin, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(216, 237, 255);
  doc.text("CA Foundation Business Laws & CSEET Learning Academy", margin, 25.5);
  doc.text("www.lawkaksha.in  |  lawkaksha@gmail.com", margin, 31.5);

  // Right-aligned Official Receipt Pill
  doc.setFillColor(29, 108, 224);
  doc.roundedRect(pageWidth - margin - 52, 12, 52, 14, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PAYMENT RECEIPT", pageWidth - margin - 26, 20.5, { align: "center" });

  let y = 52;

  // 2. Order & Student Details Card
  doc.setFillColor(245, 250, 255); // #F5FAFF
  doc.setDrawColor(212, 231, 255); // #D4E7FF
  doc.roundedRect(margin, y, contentWidth, 44, 3, 3, "FD");

  const colLeftX = margin + 6;
  const colRightX = margin + contentWidth / 2 + 4;

  doc.setFontSize(8.5);
  doc.setTextColor(94, 115, 142);
  doc.setFont("helvetica", "bold");
  doc.text("ORDER REFERENCE", colLeftX, y + 9);
  doc.text("RECEIPT DATE", colRightX, y + 9);

  doc.setFontSize(10.5);
  doc.setTextColor(16, 35, 71);
  doc.text(data.orderNo, colLeftX, y + 15);
  doc.text(data.dateFormatted, colRightX, y + 15);

  doc.setFontSize(8.5);
  doc.setTextColor(94, 115, 142);
  doc.text("BILLED TO STUDENT", colLeftX, y + 25);
  doc.text("PAYMENT METHOD & STATUS", colRightX, y + 25);

  doc.setFontSize(10);
  doc.setTextColor(16, 35, 71);
  doc.text(data.studentName || "Enrolled Student", colLeftX, y + 31);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(74, 96, 125);
  if (data.studentEmail) {
    doc.text(data.studentEmail, colLeftX, y + 37);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(22, 163, 74); // Paid Green
  doc.text(`PAID  •  ${data.paymentMethod}`, colRightX, y + 31);
  if (data.paymentId) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(74, 96, 125);
    doc.text(`Txn ID: ${data.paymentId}`, colRightX, y + 37);
  }

  y += 54;

  // 3. Itemized Table Header
  doc.setFillColor(16, 35, 71);
  doc.roundedRect(margin, y, contentWidth, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("COURSE / STUDY MODULE", margin + 5, y + 6.5);
  doc.text("QTY", pageWidth - margin - 42, y + 6.5, { align: "center" });
  doc.text("AMOUNT", pageWidth - margin - 5, y + 6.5, { align: "right" });

  y += 12;

  // 4. Itemized Rows
  data.items.forEach((item, index) => {
    const rowHeight = 12;
    if (index % 2 === 0) {
      doc.setFillColor(248, 251, 255);
      doc.rect(margin, y, contentWidth, rowHeight, "F");
    }
    doc.setDrawColor(230, 240, 250);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    doc.setTextColor(16, 35, 71);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    const wrappedTitle = doc.splitTextToSize(item.title, contentWidth - 62);
    doc.text(wrappedTitle[0] || item.title, margin + 5, y + 7.5);

    doc.setFont("helvetica", "normal");
    doc.text(String(item.quantity || 1), pageWidth - margin - 42, y + 7.5, {
      align: "center",
    });

    doc.setFont("helvetica", "bold");
    doc.text(`INR ${Number(item.price || 0).toLocaleString("en-IN")}`, pageWidth - margin - 5, y + 7.5, {
      align: "right",
    });

    y += rowHeight;
  });

  y += 6;

  // 5. Summary Totals Box
  const summaryWidth = 78;
  const summaryX = pageWidth - margin - summaryWidth;
  doc.setFillColor(245, 250, 255);
  doc.setDrawColor(212, 231, 255);
  doc.roundedRect(summaryX, y, summaryWidth, data.discountGiven ? 28 : 20, 2.5, 2.5, "FD");

  let sy = y + 7;
  if (data.discountGiven && data.discountGiven > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(74, 96, 125);
    doc.text("Discount Applied:", summaryX + 4, sy);
    doc.text(`- INR ${data.discountGiven}`, pageWidth - margin - 4, sy, { align: "right" });
    sy += 8;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(16, 35, 71);
  doc.text("Total Paid:", summaryX + 4, sy + 2);
  doc.text(`INR ${Number(data.totalPaid).toLocaleString("en-IN")}`, pageWidth - margin - 4, sy + 2, {
    align: "right",
  });

  y += (data.discountGiven ? 36 : 28);

  // 6. DRM Activation & Access Note
  doc.setFillColor(236, 253, 245); // Soft green
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, y, contentWidth, 20, 3, 3, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(21, 128, 61);
  doc.text("INSTANT IN-BROWSER DRM ACCESS ACTIVATED", margin + 6, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(22, 101, 52);
  doc.text(
    "Your Digital Study Codex and Smart Revision Question Bank are unlocked in your Student Dashboard.",
    margin + 6,
    y + 14.5
  );

  // 7. Footer
  const footerY = 278;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 6, pageWidth - margin, footerY - 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "This is a computer-generated official receipt from The Law Kaksha. No physical signature is required.",
    pageWidth / 2,
    footerY,
    { align: "center" }
  );
  doc.text(
    "For academic or billing support, contact lawkaksha@gmail.com  •  Study Smart. Crack Better.",
    pageWidth / 2,
    footerY + 5,
    { align: "center" }
  );

  doc.save(`LawKaksha-Receipt-${data.orderNo}.pdf`);
}
