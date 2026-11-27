import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Board, Card, Member } from '../types';

/**
 * Generates a clean, professional vector PDF report for a Kanban Board.
 * Returns the base64-encoded PDF string ready for native saving & downloading.
 */
export function generateBoardPdfBase64(
  board: Board,
  cardsMap: Record<string, Card>,
  members: Member[] = []
): { base64: string; fileName: string } {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const memberLookup: Record<string, string> = {};
  members.forEach((m) => {
    memberLookup[m.id] = m.name;
  });

  // Calculate statistics
  let totalCardsCount = 0;
  let completedCount = 0;
  let urgentCount = 0;

  board.lists.forEach((list) => {
    list.cardIds.forEach((cId) => {
      const card = cardsMap[cId];
      if (card) {
        totalCardsCount++;
        if (card.dueComplete || /(done|finish|complet)/i.test(list.title)) {
          completedCount++;
        }
        const priority = card.customFields?.priority;
        if (priority === 'Urgent' || priority === 'High') {
          urgentCount++;
        }
      }
    });
  });

  const completionPct = totalCardsCount > 0 ? Math.round((completedCount / totalCardsCount) * 100) : 0;
  const formattedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // 1. Header Banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, 595.28, 70, 'F');

  // Title & Brand
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('OFFLO', 36, 38);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225); // Slate-300
  doc.text('Kanban Board Executive Report', 110, 38);

  doc.setFontSize(8);
  doc.text(`Generated: ${formattedDate}`, 420, 38);

  // 2. Board Title Section
  let currentY = 95;
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(board.title, 36, currentY);

  currentY += 16;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.text(`Visibility: ${board.visibility || 'workspace'}   •   Total Lists: ${board.lists.length}`, 36, currentY);

  // 3. KPI Metrics Summary Cards
  currentY += 15;
  const metrics = [
    { label: 'TOTAL TASKS', val: `${totalCardsCount}`, color: [59, 130, 246] },      // Blue
    { label: 'COMPLETED', val: `${completedCount} (${completionPct}%)`, color: [16, 185, 129] }, // Green
    { label: 'URGENT / HIGH', val: `${urgentCount}`, color: [239, 68, 68] },         // Red
    { label: 'ACTIVE LISTS', val: `${board.lists.length}`, color: [139, 92, 246] },   // Purple
  ];

  const cardWidth = 120;
  const cardGap = 12;
  metrics.forEach((m, idx) => {
    const xPos = 36 + idx * (cardWidth + cardGap);
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.roundedRect(xPos, currentY, cardWidth, 42, 4, 4, 'FD');

    // Colored accent left border
    doc.setFillColor(m.color[0], m.color[1], m.color[2]);
    doc.roundedRect(xPos, currentY, 4, 42, 2, 2, 'F');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, xPos + 10, currentY + 16);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(m.val, xPos + 10, currentY + 32);
  });

  currentY += 56;

  // 4. Render Each List with Cards Table
  board.lists.forEach((list) => {
    const listCards: Card[] = [];
    list.cardIds.forEach((cId) => {
      const card = cardsMap[cId];
      if (card) listCards.push(card);
    });

    // Check page overflow before starting a new list
    if (currentY > 740) {
      doc.addPage();
      currentY = 40;
    }

    // List Heading
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`${list.title} (${listCards.length} ${listCards.length === 1 ? 'task' : 'tasks'})`, 36, currentY);
    currentY += 8;

    // Table Rows
    const tableData = listCards.map((c, i) => {
      // Due Date
      let dueDateText = 'No due date';
      if (c.dueDate) {
        dueDateText = new Date(c.dueDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        if (c.dueComplete) dueDateText += ' (Done)';
      }

      // Checklist progress
      let checklistText = '—';
      if (c.checklists && c.checklists.length > 0) {
        let totalItems = 0;
        let checkedItems = 0;
        c.checklists.forEach((cl) => {
          totalItems += cl.items.length;
          checkedItems += cl.items.filter((it) => it.completed).length;
        });
        if (totalItems > 0) {
          checklistText = `${checkedItems}/${totalItems}`;
        }
      }

      // Assignees
      const assigneesText =
        c.memberIds && c.memberIds.length > 0
          ? c.memberIds.map((id) => memberLookup[id] || 'Member').join(', ')
          : 'Unassigned';

      // Priority
      const priorityText = c.customFields?.priority ? c.customFields.priority.toUpperCase() : 'NORMAL';

      return [
        `${i + 1}`,
        c.title,
        priorityText,
        dueDateText,
        checklistText,
        assigneesText,
      ];
    });

    autoTable(doc, {
      startY: currentY,
      margin: { left: 36, right: 36 },
      head: [['#', 'Task Title', 'Priority', 'Due Date', 'Checklist', 'Assigned To']],
      body: tableData.length > 0 ? tableData : [['—', 'No tasks in this list', '—', '—', '—', '—']],
      theme: 'grid',
      headStyles: {
        fillColor: [71, 85, 105], // Slate-600
        textColor: 255,
        fontSize: 8,
        fontStyle: 'bold',
        cellPadding: 4,
      },
      styles: {
        fontSize: 8,
        cellPadding: 4,
        overflow: 'linebreak',
        textColor: [51, 65, 85],
      },
      columnStyles: {
        0: { cellWidth: 20, halign: 'center' },
        1: { cellWidth: 180 },
        2: { cellWidth: 60, halign: 'center' },
        3: { cellWidth: 80 },
        4: { cellWidth: 55, halign: 'center' },
        5: { cellWidth: 125 },
      },
      didDrawPage: () => {
        // Footer on all pages
        const pageCount = (doc as any).internal.getNumberOfPages();
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184); // Slate-400
        doc.text(
          `Offlo Kanban • ${board.title} • Page ${pageCount}`,
          36,
          825
        );
      },
    });

    currentY = (doc as any).lastAutoTable.finalY + 20;
  });

  const safeTitle = board.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const fileName = `offlo-board-${safeTitle}-${new Date().toISOString().split('T')[0]}.pdf`;

  // Get base64 data string (strip the "data:application/pdf;filename=...;base64," URI scheme)
  const dataUri = doc.output('datauristring');
  const base64 = dataUri.split(',')[1];

  return { base64, fileName };
}
