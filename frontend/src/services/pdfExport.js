import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const BRAND = "HostelMS";
const BRAND_COLOR = [99, 102, 241]; // indigo-500

const addHeader = (doc, title) => {
  doc.setFillColor(...BRAND_COLOR);
  doc.rect(0, 0, doc.internal.pageSize.width, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(BRAND, 14, 18);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(title, 14, 30);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}`, doc.internal.pageSize.width - 14, 30, { align: "right" });
  doc.setTextColor(0, 0, 0);
};

const addFooter = (doc) => {
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Page ${i} of ${pageCount}  |  ${BRAND}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: "center" }
    );
  }
};

// ── Dashboard Report ────────────────────────────────
export const exportDashboardPDF = (stats, charts) => {
  const doc = new jsPDF();
  addHeader(doc, "Dashboard Report");

  let y = 48;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Overview", 14, y);
  y += 8;

  const overview = [
    ["Total Rooms", stats.rooms?.total || 0],
    ["Occupied", stats.rooms?.occupied || 0],
    ["Available", stats.rooms?.available || 0],
    ["Total Students", stats.students?.total || 0],
    ["Amount Collected", `₹${(stats.payments?.totalPaid || 0).toLocaleString()}`],
    ["Amount Pending", `₹${(stats.payments?.totalPending || 0).toLocaleString()}`],
    ["Total Complaints", stats.complaints?.total || 0],
    ["Unresolved Complaints", stats.complaints?.pending || 0],
  ];

  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: overview,
    theme: "grid",
    headStyles: { fillColor: BRAND_COLOR },
    styles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
  });

  y = doc.lastAutoTable.finalY + 12;

  if (charts?.paymentTrends?.length) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Payment Trends (Last 6 Months)", 14, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      head: [["Month", "Paid (₹)", "Pending (₹)"]],
      body: charts.paymentTrends.map((t) => [t.month, Number(t.paid).toLocaleString(), Number(t.pending).toLocaleString()]),
      theme: "grid",
      headStyles: { fillColor: BRAND_COLOR },
      styles: { fontSize: 10 },
      margin: { left: 14, right: 14 },
    });
  }

  addFooter(doc);
  doc.save("Dashboard_Report.pdf");
};

// ── Payments Report ─────────────────────────────────
export const exportPaymentsPDF = (payments) => {
  const doc = new jsPDF();
  addHeader(doc, "Payment Report");

  const totalPaid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0);
  const totalPending = payments.filter((p) => p.status === "pending").reduce((s, p) => s + Number(p.amount), 0);

  let y = 48;
  doc.setFontSize(11);
  doc.text(`Total Paid: ₹${totalPaid.toLocaleString()}   |   Total Pending: ₹${totalPending.toLocaleString()}   |   Records: ${payments.length}`, 14, y);
  y += 8;

  autoTable(doc, {
    startY: y,
    head: [["#", "Student", "Room", "Amount (₹)", "Status", "Date"]],
    body: payments.map((p, i) => [
      i + 1,
      p.student_name || p.name || "—",
      p.room_number || "—",
      Number(p.amount).toLocaleString(),
      p.status.charAt(0).toUpperCase() + p.status.slice(1),
      new Date(p.payment_date).toLocaleDateString(),
    ]),
    theme: "grid",
    headStyles: { fillColor: BRAND_COLOR },
    styles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  addFooter(doc);
  doc.save("Payment_Report.pdf");
};

// ── Attendance Report ───────────────────────────────
export const exportAttendancePDF = (students, attendance, date) => {
  const doc = new jsPDF();
  addHeader(doc, `Attendance Report — ${date}`);

  const present = Object.values(attendance).filter((v) => v === "present").length;
  const absent = Object.values(attendance).filter((v) => v === "absent").length;

  let y = 48;
  doc.setFontSize(11);
  doc.text(`Date: ${date}   |   Present: ${present}   |   Absent: ${absent}   |   Total: ${students.length}`, 14, y);
  y += 8;

  autoTable(doc, {
    startY: y,
    head: [["#", "Student Name", "Room", "Status"]],
    body: students.map((s, i) => [
      i + 1,
      s.name || "—",
      s.room_number || "—",
      (attendance[s.id] || "present").charAt(0).toUpperCase() + (attendance[s.id] || "present").slice(1),
    ]),
    theme: "grid",
    headStyles: { fillColor: BRAND_COLOR },
    styles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.column.index === 3 && data.section === "body") {
        data.cell.styles.textColor = data.cell.raw === "Present" ? [16, 185, 129] : [239, 68, 68];
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  addFooter(doc);
  doc.save(`Attendance_${date}.pdf`);
};
