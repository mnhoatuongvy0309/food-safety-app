import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Export 3-Step Inspection Form (Sổ Kiểm Nghiệm 3 Bước)
 * According to Ministry of Health Vietnam standards
 */
export const exportInspectionForm = (dailyData, schoolName, date, children) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 15;

  // ===== HEADER =====
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('SỔ KIỂM NGHIỆM THỰC PHẨM 3 BƯỚC', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`Trường: ${schoolName}`, 15, yPosition);
  yPosition += 5;
  doc.text(`Ngày: ${date}`, 15, yPosition);
  yPosition += 5;
  doc.text(`Số trẻ: ${children}`, 15, yPosition);
  yPosition += 10;

  // ===== STEP 1: STORAGE INPUT =====
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('BƯỚC 1: NHẬP KHO', 15, yPosition);
  yPosition += 6;

  const step1Data = dailyData.step1?.data || {};
  const step1Meals = Object.entries(step1Data);

  if (step1Meals.length > 0) {
    step1Meals.forEach(([meal, data]) => {
      doc.setFont(undefined, 'bold');
      doc.setFontSize(9);
      doc.text(`${meal}:`, 20, yPosition);
      yPosition += 4;

      if (data.dishes && data.dishes.length > 0) {
        const tableData = data.dishes.map(dish => [
          dish.name || '',
          dish.quantity || '',
          dish.unit || 'g',
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Tên Món', 'Khối lượng', 'Đơn vị']],
          body: tableData,
          margin: { left: 25, right: 15 },
          columnStyles: {
            0: { cellWidth: 70 },
            1: { cellWidth: 30 },
            2: { cellWidth: 25 },
          },
          headStyles: { fillColor: [255, 140, 0], textColor: 255, fontSize: 9 },
          bodyStyles: { fontSize: 8 },
        });
        yPosition = doc.lastAutoTable.finalY + 5;
      }
    });
  }

  yPosition += 5;

  // ===== STEP 2: PREPARATION =====
  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.text('BƯỚC 2: CHẾ BIẾN', 15, yPosition);
  yPosition += 6;

  const step2Data = dailyData.step2?.data || {};
  const mealTimes = {
    'Sáng': { start: '05:30', end: '06:00' },
    'Trưa': { start: '09:30', end: '10:00' },
    'Chiều': { start: '14:30', end: '15:00' },
  };

  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  Object.keys(mealTimes).forEach(meal => {
    doc.text(
      `${meal}: ${mealTimes[meal].start} - ${mealTimes[meal].end}`,
      20,
      yPosition
    );
    yPosition += 5;
  });

  if (step2Data && Object.keys(step2Data).length > 0) {
    yPosition += 2;
    doc.setFont(undefined, 'bold');
    doc.text('Ghi chú:', 20, yPosition);
    yPosition += 4;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    Object.entries(step2Data).forEach(([meal, prep]) => {
      if (prep.notes) {
        doc.text(`${meal}: ${prep.notes}`, 25, yPosition, { maxWidth: 160 });
        yPosition += 5;
      }
    });
  }

  yPosition += 5;

  // ===== STEP 3: BEFORE SERVING =====
  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.text('BƯỚC 3: TRƯỚC KHI ĂN', 15, yPosition);
  yPosition += 6;

  const step3Data = dailyData.step3?.data || {};
  const sensoryChecks = ['color', 'smell', 'taste'];
  const sensoryLabels = { color: 'Màu sắc', smell: 'Mùi', taste: 'Vị' };

  if (Object.keys(step3Data).length > 0) {
    const tableData = [];
    Object.entries(step3Data).forEach(([meal, check]) => {
      sensoryChecks.forEach(sens => {
        tableData.push([
          meal,
          sensoryLabels[sens],
          check.sensoryCheck?.[sens] || '✓ Đạt',
        ]);
      });
    });

    autoTable(doc, {
      startY: yPosition,
      head: [['Bữa', 'Tiêu chí', 'Kết quả']],
      body: tableData,
      margin: { left: 15, right: 15 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 40 },
        2: { cellWidth: 85 },
      },
      headStyles: { fillColor: [102, 51, 153], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8 },
    });
    yPosition = doc.lastAutoTable.finalY + 5;
  }

  // ===== SIGNATURE AREA =====
  yPosition += 5;
  doc.setFontSize(9);
  doc.text('Người kiểm tra: _________________', 15, yPosition);
  yPosition += 5;
  doc.text('Người chịu trách nhiệm: _________________', 15, yPosition);

  return doc;
};

/**
 * Export Sample Storage Log (Sổ Lưu Mẫu)
 * 24-hour sample tracking
 */
export const exportSampleStorageLog = (dailyData, schoolName, date) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 15;

  // ===== HEADER =====
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('SỔ LƯU MẪU THỰC PHẨM 24 GIỜ', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 8;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`Trường: ${schoolName}`, 15, yPosition);
  yPosition += 5;
  doc.text(`Ngày lập: ${date}`, 15, yPosition);
  yPosition += 10;

  // ===== SAMPLE TABLE =====
  const step4Data = dailyData.step4?.data || {};
  const tableData = [];

  Object.entries(step4Data).forEach(([meal, sampleData]) => {
    const savedTime = new Date(sampleData.savedAt);
    const expiryTime = new Date(sampleData.expiryAt);

    tableData.push([
      meal,
      sampleData.location,
      savedTime.toLocaleTimeString('vi-VN'),
      expiryTime.toLocaleTimeString('vi-VN'),
      '☐ Chưa hủy',
    ]);
  });

  if (tableData.length > 0) {
    autoTable(doc, {
      startY: yPosition,
      head: [['Bữa ăn', 'Nơi lưu', 'Giờ lưu', 'Hết hạn', 'Trạng thái']],
      body: tableData,
      margin: { left: 10, right: 10 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 40 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 },
        4: { cellWidth: 40 },
      },
      headStyles: { fillColor: [255, 140, 0], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8 },
    });
    yPosition = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.text('Không có mẫu nào được lưu trong ngày.', 15, yPosition);
    yPosition += 10;
  }

  // ===== NOTES SECTION =====
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.text('Ghi chú:', 15, yPosition);
  yPosition += 3;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(8);
  doc.text('Mẫu phải được lưu trong tủ lạnh ở nhiệt độ 2-8°C', 20, yPosition);
  yPosition += 3;
  doc.text('Hủy mẫu sau 24 giờ hoặc khi phát hiện dấu hiệu hư hỏng', 20, yPosition);
  yPosition += 5;

  // ===== DISPOSAL SIGNATURE =====
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.text('Xác nhận hủy mẫu:', 15, yPosition);
  yPosition += 5;
  doc.setFont(undefined, 'normal');
  doc.text('Người thực hiện: _________________  Ngày: ___/___/_____', 15, yPosition);
  yPosition += 5;
  doc.text('Người giám sát: _________________  Ngày: ___/___/_____', 15, yPosition);

  return doc;
};

/**
 * Export Storage Input Form (Phiếu Nhập Kho)
 * Step 1 – whole-day ingredient list
 */
export const exportStorageInput = (dailyData, schoolName, date) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 15;

  // Header
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('PHIẾU NHẬP KHO NGUYÊN LIỆU', pageWidth / 2, y, { align: 'center' });
  y += 7;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(`Trường: ${schoolName}`, 15, y);
  doc.text(`Ngày: ${date}`, pageWidth / 2, y);
  y += 5;
  doc.text(`Số suất ăn: ${dailyData.childrenCount || '—'}`, 15, y);
  y += 8;

  // Ingredient table
  const ingredients = dailyData.step1?.ingredients || [];
  if (ingredients.length > 0) {
    const rows = ingredients.map((item, i) => [
      i + 1,
      item.name || '',
      item.quantity || '',
      item.unit || '',
      item.supplier || '',
      '',
    ]);

    autoTable(doc, {
      startY: y,
      head: [['STT', 'Tên nguyên liệu', 'Khối lượng', 'Đơn vị', 'Nhà cung cấp', 'Ghi chú']],
      body: rows,
      margin: { left: 10, right: 10 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 60 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 18, halign: 'center' },
        4: { cellWidth: 45 },
        5: { cellWidth: 25 },
      },
      headStyles: { fillColor: [255, 140, 0], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8 },
    });
    y = doc.lastAutoTable.finalY + 8;
  } else {
    doc.setFontSize(9);
    doc.text('(Chưa có nguyên liệu nào được nhập.)', 15, y);
    y += 10;
  }

  // Status
  const status = dailyData.step1?.status === 'completed' ? '✓ Đã xác nhận' : '☐ Chưa xác nhận';
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.text(`Trạng thái: ${status}`, 15, y);
  y += 10;

  // Signatures
  doc.setFont(undefined, 'normal');
  doc.text('Người nhập kho: _______________________', 15, y);
  doc.text('Người kiểm tra: _______________________', pageWidth / 2 + 5, y);

  return doc;
};

/**
 * Export Processing Inspection Record (Biên Bản Kiểm Tra Chế Biến)
 * Step 2 – per-meal cooking details
 */
export const exportProcessingRecord = (dailyData, schoolName, date) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 15;

  // Header
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('BIÊN BẢN KIỂM TRA CHẾ BIẾN', pageWidth / 2, y, { align: 'center' });
  y += 7;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(`Trường: ${schoolName}`, 15, y);
  doc.text(`Ngày: ${date}`, pageWidth / 2, y);
  y += 5;
  doc.text(`Số suất ăn: ${dailyData.childrenCount || '—'}`, 15, y);
  y += 8;

  // Per-meal table
  const meals = dailyData.step2?.meals || {};
  const MEAL_ORDER = ['Sáng', 'Trưa', 'Chiều'];

  const rows = MEAL_ORDER.map(meal => {
    const m = meals[meal];
    if (!m) return [meal, '—', '—', '—', '—', '—', '—', '—'];
    return [
      meal,
      m.dishName || '—',
      m.timePrep ? `${m.timePrep}` : '—',
      m.timeDone ? `${m.timeDone}` : '—',
      m.cook || '—',
      m.equipment || '—',
      m.kitchen || '—',
      m.sensory || '—',
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Bữa', 'Món', 'Sơ chế', 'CB xong', 'Người CB', 'Thiết bị', 'Khu bếp', 'Cảm quan']],
    body: rows,
    margin: { left: 10, right: 10 },
    columnStyles: {
      0: { cellWidth: 14 },
      1: { cellWidth: 38 },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 16, halign: 'center' },
      4: { cellWidth: 24 },
      5: { cellWidth: 26 },
      6: { cellWidth: 26 },
      7: { cellWidth: 18, halign: 'center' },
    },
    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
  });
  y = doc.lastAutoTable.finalY + 8;

  // Notes per meal
  const hasNotes = MEAL_ORDER.some(m => meals[m]?.note);
  if (hasNotes) {
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    doc.text('Ghi chú xử lý:', 15, y);
    y += 5;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8);
    MEAL_ORDER.forEach(meal => {
      const note = meals[meal]?.note;
      if (note) {
        doc.text(`${meal}: ${note}`, 20, y, { maxWidth: 170 });
        y += 5;
      }
    });
    y += 3;
  }

  // Signatures
  doc.setFontSize(9);
  doc.text('Người chế biến: _______________________', 15, y);
  doc.text('Người kiểm tra: _______________________', pageWidth / 2 + 5, y);

  return doc;
};

/**
 * Download PDF to user's device
 */
export const downloadPdf = (doc, filename) => {
  doc.save(`${filename}-${new Date().toISOString().split('T')[0]}.pdf`);
};

/**
 * Export all forms (inspection + sample storage)
 */
export const exportAllForms = (dailyData, schoolName, date, children) => {
  const doc1 = exportInspectionForm(dailyData, schoolName, date, children);
  const doc2 = exportSampleStorageLog(dailyData, schoolName, date);

  // Merge documents (simple approach: save both)
  downloadPdf(doc1, 'So-kiem-nghiem-3-buoc');
  setTimeout(() => {
    downloadPdf(doc2, 'So-luu-mau-24h');
  }, 500);
};
