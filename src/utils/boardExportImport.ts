import { Board, Card, List, Member } from '../types';
import { saveAndShareFile } from './fileDownloader';
import { generateBoardPdfBase64 } from './boardPdfExporter';

export interface BoardExportData {
  version: '1.0';
  exportedAt: string;
  source: 'Offlo';
  board: Board;
  lists: List[];
  cards: Card[];
}

/**
 * Export a board with all its lists and cards to an actual downloadable JSON file.
 * Saves to device storage (Documents & Cache) on Android and triggers native file share.
 */
export async function exportBoardToJson(board: Board, cardsMap: Record<string, Card>): Promise<boolean> {
  const boardCards: Card[] = [];
  board.lists.forEach((list) => {
    list.cardIds.forEach((cardId) => {
      if (cardsMap[cardId]) {
        boardCards.push(cardsMap[cardId]);
      }
    });
  });

  const exportPayload: BoardExportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    source: 'Offlo',
    board,
    lists: board.lists,
    cards: boardCards,
  };

  const jsonString = JSON.stringify(exportPayload, null, 2);
  const safeTitle = board.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const fileName = `offlo-board-${safeTitle}-${new Date().toISOString().split('T')[0]}.json`;

  const result = await saveAndShareFile({
    fileName,
    data: jsonString,
    mimeType: 'application/json',
  });

  return result.success;
}

/**
 * Export board cards to an actual downloadable CSV spreadsheet.
 * Saves to device storage on Android and triggers native file share.
 */
export async function exportBoardToCsv(board: Board, cardsMap: Record<string, Card>): Promise<boolean> {
  const rows: string[][] = [
    ['List', 'Card Title', 'Description', 'Due Date', 'Due Completed', 'Checklists Total', 'Checklists Completed', 'Priority', 'Members Count', 'Labels Count']
  ];

  board.lists.forEach((list) => {
    list.cardIds.forEach((cardId) => {
      const card = cardsMap[cardId];
      if (!card) return;

      let totalChecklistItems = 0;
      let completedChecklistItems = 0;
      card.checklists.forEach((cl) => {
        cl.items.forEach((item) => {
          totalChecklistItems++;
          if (item.completed) completedChecklistItems++;
        });
      });

      const priority = card.customFields?.priority || 'Normal';
      const cleanDesc = (card.description || '').replace(/"/g, '""').replace(/\n/g, ' ');
      const cleanTitle = (card.title || '').replace(/"/g, '""');

      rows.push([
        `"${list.title}"`,
        `"${cleanTitle}"`,
        `"${cleanDesc}"`,
        `"${card.dueDate || ''}"`,
        `"${card.dueComplete ? 'Yes' : 'No'}"`,
        `"${totalChecklistItems}"`,
        `"${completedChecklistItems}"`,
        `"${priority}"`,
        `"${card.memberIds.length}"`,
        `"${card.labelIds.length}"`
      ]);
    });
  });

  const csvContent = '\uFEFF' + rows.map((r) => r.join(',')).join('\r\n');
  const safeTitle = board.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const fileName = `offlo-cards-${safeTitle}-${new Date().toISOString().split('T')[0]}.csv`;

  const result = await saveAndShareFile({
    fileName,
    data: csvContent,
    mimeType: 'text/csv;charset=utf-8;',
  });

  return result.success;
}

/**
 * Export board to an actual downloadable PDF report.
 * Builds vector PDF document, saves to Documents & Cache on Android, and launches native share.
 */
export async function exportBoardToPdf(
  board: Board,
  cardsMap: Record<string, Card>,
  members: Member[] = []
): Promise<boolean> {
  const { base64, fileName } = generateBoardPdfBase64(board, cardsMap, members);

  const result = await saveAndShareFile({
    fileName,
    data: base64,
    mimeType: 'application/pdf',
    isBase64: true,
  });

  return result.success;
}

/**
 * Export board summary to a clean Markdown file (.md).
 * Ideal for Notion, GitHub, Slack, and team documentation.
 */
export async function exportBoardToMarkdown(
  board: Board,
  cardsMap: Record<string, Card>,
  members: Member[] = []
): Promise<boolean> {
  const memberLookup: Record<string, string> = {};
  members.forEach((m) => {
    memberLookup[m.id] = m.name;
  });

  let md = `# Offlo Kanban: ${board.title}\n\n`;
  md += `*Exported on ${new Date().toLocaleString()}*\n\n`;
  md += `**Visibility**: ${board.visibility || 'workspace'} | **Total Lists**: ${board.lists.length}\n\n---\n\n`;

  board.lists.forEach((list) => {
    md += `## 📋 ${list.title}\n\n`;
    if (list.cardIds.length === 0) {
      md += `*No tasks in this list.*\n\n`;
      return;
    }

    list.cardIds.forEach((cId) => {
      const card = cardsMap[cId];
      if (!card) return;

      const checkMark = card.dueComplete ? '✅' : '⏳';
      const priority = card.customFields?.priority;
      const priorityBadge = priority ? `[Priority: ${priority.toUpperCase()}]` : '';
      md += `### ${checkMark} ${card.title} ${priorityBadge}\n`;

      if (card.description) {
        md += `> ${card.description.replace(/\n/g, '\n> ')}\n\n`;
      }

      if (card.dueDate) {
        md += `- **Due Date**: ${card.dueDate} ${card.dueComplete ? '(Completed)' : ''}\n`;
      }

      if (card.memberIds && card.memberIds.length > 0) {
        const names = card.memberIds.map((id) => memberLookup[id] || 'Member').join(', ');
        md += `- **Assignees**: ${names}\n`;
      }

      if (card.checklists && card.checklists.length > 0) {
        md += `- **Checklists**:\n`;
        card.checklists.forEach((cl) => {
          md += `  - **${cl.title}**:\n`;
          cl.items.forEach((item) => {
            md += `    - [${item.completed ? 'x' : ' '}] ${item.text}\n`;
          });
        });
      }

      md += `\n`;
    });
  });

  const safeTitle = board.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const fileName = `offlo-summary-${safeTitle}-${new Date().toISOString().split('T')[0]}.md`;

  const result = await saveAndShareFile({
    fileName,
    data: md,
    mimeType: 'text/markdown;charset=utf-8;',
  });

  return result.success;
}

/**
 * Parse an imported JSON string and return reconstituted board and card structures
 */
export function parseBoardJsonText(
  text: string,
  workspaceId: string
): { board: Board; cards: Card[] } {
  const data = JSON.parse(text);
  if (!data.board || !Array.isArray(data.lists)) {
    throw new Error('Invalid Offlo board JSON format');
  }

  const timestamp = Date.now();
  const newBoardId = `board-import-${timestamp}`;
  const listIdMap: Record<string, string> = {};

  const reconstitutedLists: List[] = (data.lists as List[]).map((l, lIdx) => {
    const newListId = `list-import-${timestamp}-${lIdx}`;
    listIdMap[l.id] = newListId;
    return {
      ...l,
      id: newListId,
      boardId: newBoardId,
      cardIds: [],
    };
  });

  const reconstitutedCards: Card[] = [];
  if (Array.isArray(data.cards)) {
    (data.cards as Card[]).forEach((origCard, cIdx) => {
      const newCardId = `card-import-${timestamp}-${cIdx}`;
      const targetListId = listIdMap[origCard.listId] || reconstitutedLists[0]?.id;

      const newCard: Card = {
        ...origCard,
        id: newCardId,
        listId: targetListId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const matchedList = reconstitutedLists.find((l) => l.id === targetListId);
      if (matchedList) {
        matchedList.cardIds.push(newCardId);
      }
      reconstitutedCards.push(newCard);
    });
  }

  const reconstitutedBoard: Board = {
    ...data.board,
    id: newBoardId,
    title: `${data.board.title} (Imported)`,
    workspaceId: workspaceId,
    starred: false,
    lists: reconstitutedLists,
  };

  return { board: reconstitutedBoard, cards: reconstitutedCards };
}

/**
 * Read and validate an uploaded JSON file into board and cards
 */
export async function importBoardFromJson(
  file: File,
  workspaceId: string
): Promise<{ board: Board; cards: Card[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const result = parseBoardJsonText(text, workspaceId);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
