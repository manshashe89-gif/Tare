import { BingoCard, WinningPattern } from '../types';

export interface CardSmartStats {
  cardId: string;
  totalDaubedCount: number;
  completionPercentage: number;
  minMissingToBingo: number; // minimum missing numbers to complete winning pattern
  bestPatternName: string;
  isHot: boolean; // 1 or 2 missing
  statusText: string;
}

export function analyzeCardSmartStats(
  card: BingoCard,
  winningPattern: WinningPattern
): CardSmartStats {
  const grid = card.grid;

  // Evaluate lines depending on winningPattern
  let minMissing = 5;
  let bestPatternName = 'Line';

  // Check rows
  for (let r = 0; r < 5; r++) {
    let missing = 0;
    for (let c = 0; c < 5; c++) {
      if (!grid[r][c].daubed) missing++;
    }
    if (missing < minMissing) {
      minMissing = missing;
      bestPatternName = `Row ${r + 1}`;
    }
  }

  // Check columns
  for (let c = 0; c < 5; c++) {
    let missing = 0;
    for (let r = 0; r < 5; r++) {
      if (!grid[r][c].daubed) missing++;
    }
    if (missing < minMissing) {
      minMissing = missing;
      bestPatternName = `Col ${['B', 'I', 'N', 'G', 'O'][c]}`;
    }
  }

  // Check diagonals
  let diag1Missing = 0;
  let diag2Missing = 0;
  for (let i = 0; i < 5; i++) {
    if (!grid[i][i].daubed) diag1Missing++;
    if (!grid[i][4 - i].daubed) diag2Missing++;
  }

  if (diag1Missing < minMissing) {
    minMissing = diag1Missing;
    bestPatternName = 'Diagonal ↘';
  }
  if (diag2Missing < minMissing) {
    minMissing = diag2Missing;
    bestPatternName = 'Diagonal ↙';
  }

  // Total daubed
  let daubedTotal = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (grid[r][c].daubed) daubedTotal++;
    }
  }

  const completionPercentage = Math.min(100, Math.round((daubedTotal / 25) * 100));

  let statusText = `${minMissing} away`;
  if (minMissing === 0) statusText = 'BINGO READY!';
  else if (minMissing === 1) statusText = '🔥 1 NUMBER AWAY!';
  else if (minMissing === 2) statusText = '⚡ 2 AWAY (HOT)';

  return {
    cardId: card.id,
    totalDaubedCount: daubedTotal,
    completionPercentage,
    minMissingToBingo: minMissing,
    bestPatternName,
    isHot: minMissing <= 2,
    statusText,
  };
}

// Local smart commentary generator
export function getLocalSmartCommentary(
  lastCalledNumber: string | number,
  calledCount: number,
  bestMissing: number
): string {
  if (bestMissing === 0) {
    return `🔥 BINGO READY! ቁጥር ${lastCalledNumber} ተጠርቷል! አሁን BINGO ንካ!`;
  }
  if (bestMissing === 1) {
    return `⚡ 1 ቁጥር ብቻ ቀረህ! ቁጥር ${lastCalledNumber} ተጠርቷል። እድልህ በጣም ከፍተኛ ነው!`;
  }
  if (bestMissing === 2) {
    return `🎯 2 ቁጥሮች ብቻ ይቀራሉ! ቁጥር ${lastCalledNumber} ተጠርቷል። ቀጥል!`;
  }
  if (calledCount < 5) {
    return `🎲 ጨዋታው ተጀምሯል! ቁጥር ${lastCalledNumber} ተጠርቷል።`;
  }
  return `✨ ቁጥር ${lastCalledNumber} ተጠርቷል! በድቅስ ይከታተሉ!`;
}
