import moment from 'moment';

// ── CSV helpers ──────────────────────────────────────────────────────────────

function escapeCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCSV(headers, rows) {
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map(row => row.map(escapeCell).join(',')),
  ];
  return lines.join('\n');
}

function downloadCSV(csv, filename) {
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── PDF helpers ──────────────────────────────────────────────────────────────

async function buildPDF({ title, subtitle, headers, rows, filename }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  let y = margin;

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, margin, y);
  y += 7;

  // Subtitle
  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(subtitle, margin, y);
    doc.setTextColor(0);
    y += 7;
  }

  // Table header
  const colCount = headers.length;
  const colWidth = (pageW - margin * 2) / colCount;

  doc.setFillColor(245, 158, 11);
  doc.rect(margin, y, pageW - margin * 2, 8, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255);
  headers.forEach((h, i) => {
    doc.text(String(h), margin + i * colWidth + 2, y + 5.5);
  });
  doc.setTextColor(0);
  y += 8;

  // Data rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  rows.forEach((row, rowIdx) => {
    if (y > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
    if (rowIdx % 2 === 0) {
      doc.setFillColor(254, 243, 199);
      doc.rect(margin, y, pageW - margin * 2, 7, 'F');
    }
    row.forEach((cell, i) => {
      doc.text(String(cell ?? ''), margin + i * colWidth + 2, y + 5);
    });
    y += 7;
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(
    `Generated: ${moment().format('YYYY-MM-DD HH:mm')} — Shwe Bali Yogurt POS`,
    margin,
    doc.internal.pageSize.getHeight() - 6
  );

  doc.save(filename);
}

// ── Public export functions ──────────────────────────────────────────────────

export async function exportSalesReport(orders, shopMap, dateLabel, format) {
  const headers = ['Order #', 'Time', 'Shop', 'Source', 'Payment', 'Items', 'Total (K)'];
  const rows = orders.map(o => [
    o.order_number || '',
    moment(o.created_date).format('HH:mm'),
    shopMap[o.shop_id] || '',
    o.order_source || '',
    o.payment_method || '',
    (o.items || []).map(i => `${i.name} x${i.quantity}`).join(' | '),
    o.total ?? 0,
  ]);

  const filename = `sales-report-${dateLabel}`;
  if (format === 'csv') {
    downloadCSV(buildCSV(headers, rows), `${filename}.csv`);
  } else {
    await buildPDF({
      title: 'Sales Report — Shwe Bali Yogurt',
      subtitle: `Date: ${dateLabel}  |  Total Orders: ${orders.length}  |  Total: ${orders.reduce((s, o) => s + (o.total ?? 0), 0).toLocaleString()} K`,
      headers,
      rows,
      filename: `${filename}.pdf`,
    });
  }
}

export async function exportDailyBranchReport(shopReports, dateLabel, format) {
  const headers = [
    'Shop', 'Walk-in (K)', 'Delivery (K)', 'Total Sales (K)',
    'Orders', 'Cash', 'KPay', 'Wave Pay', 'AYA Pay', 'Foodpanda', 'Grab',
  ];
  const rows = shopReports.map(r => [
    r.shopName,
    r.walkinSales,
    r.deliverySales,
    r.totalSales,
    r.totalOrders,
    r.breakdown.cash,
    r.breakdown.kpay,
    r.breakdown.wavepay,
    r.breakdown.ayapay,
    r.breakdown.foodpanda,
    r.breakdown.grab,
  ]);
  rows.push([
    'TOTAL',
    shopReports.reduce((s, r) => s + r.walkinSales, 0),
    shopReports.reduce((s, r) => s + r.deliverySales, 0),
    shopReports.reduce((s, r) => s + r.totalSales, 0),
    shopReports.reduce((s, r) => s + r.totalOrders, 0),
    shopReports.reduce((s, r) => s + r.breakdown.cash, 0),
    shopReports.reduce((s, r) => s + r.breakdown.kpay, 0),
    shopReports.reduce((s, r) => s + r.breakdown.wavepay, 0),
    shopReports.reduce((s, r) => s + r.breakdown.ayapay, 0),
    shopReports.reduce((s, r) => s + r.breakdown.foodpanda, 0),
    shopReports.reduce((s, r) => s + r.breakdown.grab, 0),
  ]);

  const filename = `daily-branch-report-${dateLabel}`;
  if (format === 'csv') {
    downloadCSV(buildCSV(headers, rows), `${filename}.csv`);
  } else {
    await buildPDF({
      title: 'Daily Branch Report — Shwe Bali Yogurt',
      subtitle: `Date: ${dateLabel}`,
      headers,
      rows,
      filename: `${filename}.pdf`,
    });
  }
}

export async function exportProductsReport(topProducts, dateLabel, format) {
  const headers = ['Product', 'Qty Sold', 'Revenue (K)'];
  const rows = topProducts.map(p => [p.name, p.quantity, p.revenue]);

  const filename = `products-report-${dateLabel}`;
  if (format === 'csv') {
    downloadCSV(buildCSV(headers, rows), `${filename}.csv`);
  } else {
    await buildPDF({
      title: 'Top Products Report — Shwe Bali Yogurt',
      subtitle: `Date: ${dateLabel}`,
      headers,
      rows,
      filename: `${filename}.pdf`,
    });
  }
}