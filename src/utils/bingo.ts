import { BingoCard, BingoCell, BingoColumn, WinningPattern } from '../types';

export const COLUMN_RANGES: Record<BingoColumn, { min: number; max: number }> = {
  B: { min: 1, max: 15 },
  I: { min: 16, max: 30 },
  N: { min: 31, max: 45 },
  G: { min: 46, max: 60 },
  O: { min: 61, max: 75 },
};

export const COLUMNS: BingoColumn[] = ['B', 'I', 'N', 'G', 'O'];

export function getColumnForNumber(num: number): BingoColumn {
  if (num >= 1 && num <= 15) return 'B';
  if (num >= 16 && num <= 30) return 'I';
  if (num >= 31 && num <= 45) return 'N';
  if (num >= 46 && num <= 60) return 'G';
  if (num >= 61 && num <= 75) return 'O';
  return 'B';
}

function getRandomNumbers(min: number, max: number, count: number): number[] {
  const nums: number[] = [];
  const available = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * available.length);
    nums.push(available.splice(randomIndex, 1)[0]);
  }
  return nums;
}

export function generateBingoCard(id: string, title: string): BingoCard {
  const colNumbers: Record<BingoColumn, number[]> = {
    B: getRandomNumbers(1, 15, 5),
    I: getRandomNumbers(16, 30, 5),
    N: getRandomNumbers(31, 45, 5),
    G: getRandomNumbers(46, 60, 5),
    O: getRandomNumbers(61, 75, 5),
  };

  const grid: BingoCell[][] = [];

  for (let row = 0; row < 5; row++) {
    const gridRow: BingoCell[] = [];
    for (let col = 0; col < 5; col++) {
      const columnLetter = COLUMNS[col];
      const isFreeSpace = row === 2 && col === 2;
      const numVal = isFreeSpace ? 'FREE' : colNumbers[columnLetter][row];

      gridRow.push({
        id: `${id}-${row}-${col}`,
        number: numVal,
        column: columnLetter,
        row,
        col,
        daubed: isFreeSpace, // Free space is pre-daubed
      });
    }
    grid.push(gridRow);
  }

  return {
    id,
    title,
    grid,
  };
}

export function checkWinningPattern(
  card: BingoCard,
  pattern: WinningPattern,
  calledNumbersSet: Set<number>
): { hasWon: boolean; winningCells: { row: number; col: number }[] } {
  // A cell is considered marked if cell.daubed AND (cell.number === 'FREE' or calledNumbersSet.has(cell.number))
  const isMarked = (row: number, col: number): boolean => {
    const cell = card.grid[row][col];
    if (!cell.daubed) return false;
    if (cell.number === 'FREE') return true;
    return typeof cell.number === 'number' && calledNumbersSet.has(cell.number);
  };

  const winningCells: { row: number; col: number }[] = [];

  // 1. Horizontal lines
  for (let r = 0; r < 5; r++) {
    let complete = true;
    for (let c = 0; c < 5; c++) {
      if (!isMarked(r, c)) {
        complete = false;
        break;
      }
    }
    if (complete) {
      for (let c = 0; c < 5; c++) winningCells.push({ row: r, col: c });
      if (pattern === 'horizontal' || pattern === 'anyLine') {
        return { hasWon: true, winningCells };
      }
    }
  }

  // 2. Vertical lines
  for (let c = 0; c < 5; c++) {
    let complete = true;
    for (let r = 0; r < 5; r++) {
      if (!isMarked(r, c)) {
        complete = false;
        break;
      }
    }
    if (complete) {
      for (let r = 0; r < 5; r++) winningCells.push({ row: r, col: c });
      if (pattern === 'vertical' || pattern === 'anyLine') {
        return { hasWon: true, winningCells };
      }
    }
  }

  // 3. Main Diagonal (top-left to bottom-right)
  let diag1 = true;
  for (let i = 0; i < 5; i++) {
    if (!isMarked(i, i)) {
      diag1 = false;
      break;
    }
  }
  if (diag1) {
    for (let i = 0; i < 5; i++) winningCells.push({ row: i, col: i });
    if (pattern === 'diagonal' || pattern === 'anyLine') {
      return { hasWon: true, winningCells };
    }
  }

  // 4. Anti Diagonal (top-right to bottom-left)
  let diag2 = true;
  for (let i = 0; i < 5; i++) {
    if (!isMarked(i, 4 - i)) {
      diag2 = false;
      break;
    }
  }
  if (diag2) {
    for (let i = 0; i < 5; i++) winningCells.push({ row: i, col: 4 - i });
    if (pattern === 'diagonal' || pattern === 'anyLine') {
      return { hasWon: true, winningCells };
    }
  }

  // 5. Four Corners (0,0; 0,4; 4,0; 4,4)
  if (pattern === 'fourCorners') {
    if (isMarked(0, 0) && isMarked(0, 4) && isMarked(4, 0) && isMarked(4, 4)) {
      return {
        hasWon: true,
        winningCells: [
          { row: 0, col: 0 },
          { row: 0, col: 4 },
          { row: 4, col: 0 },
          { row: 4, col: 4 },
        ],
      };
    }
  }

  // 6. Postage Stamp (Top-right 2x2 box: (0,3), (0,4), (1,3), (1,4))
  if (pattern === 'postageStamp') {
    if (isMarked(0, 3) && isMarked(0, 4) && isMarked(1, 3) && isMarked(1, 4)) {
      return {
        hasWon: true,
        winningCells: [
          { row: 0, col: 3 },
          { row: 0, col: 4 },
          { row: 1, col: 3 },
          { row: 1, col: 4 },
        ],
      };
    }
  }

  // 7. Blackout (all 25 cells marked)
  if (pattern === 'blackout') {
    let allMarked = true;
    const cells: { row: number; col: number }[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (!isMarked(r, c)) {
          allMarked = false;
          break;
        }
        cells.push({ row: r, col: c });
      }
      if (!allMarked) break;
    }
    if (allMarked) {
      return { hasWon: true, winningCells: cells };
    }
  }

  return { hasWon: false, winningCells: [] };
}

export function speakCalledNumber(num: number, col: BingoColumn) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel(); // Stop current speech
    const word = col === 'B' ? 'B' : col === 'I' ? 'I' : col === 'N' ? 'N' : col === 'G' ? 'G' : 'O';
    const utterance = new SpeechSynthesisUtterance(`${word}, ${num}`);
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore audio errors
  }
}
