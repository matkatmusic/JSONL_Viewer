// Picks which consecutive rows the mockup shows.
// Disabled: the page now shows every merged row (user request), so the window pick is commented out.

// import { RowKind, type RulerRow } from "./secret-repo-rows.ts";
//
// function isSnapshotOrCommitRow(row: RulerRow): boolean {
//   const hasSnapshot = row.pathsByKind.has(RowKind.snapshot);
//   const hasCommit = row.pathsByKind.has(RowKind.commit);
//   return hasSnapshot || hasCommit;
// }
//
// function computeRowScore(row: RulerRow): number {
//   const isScoringRow = isSnapshotOrCommitRow(row);
//   if (isScoringRow) {
//     return 1;
//   }
//   return 0;
// }
//
// function countScoringRows(rows: RulerRow[], windowRowCount: number): number {
//   let score = 0;
//   for (let index = 0; index < windowRowCount; index++) {
//     score += computeRowScore(rows[index]!);
//   }
//   return score;
// }
//
// type BestWindow = { start: number; score: number };
//
// function slideWindowOverRows(rows: RulerRow[], windowRowCount: number, best: BestWindow): void {
//   let windowScore = best.score;
//   for (let start = 1; start + windowRowCount <= rows.length; start++) {
//     windowScore -= computeRowScore(rows[start - 1]!);
//     windowScore += computeRowScore(rows[start + windowRowCount - 1]!);
//     const isBetter = windowScore > best.score;
//     if (isBetter) {
//       best.score = windowScore;
//       best.start = start;
//     }
//   }
// }
//
// // The first window with the most snapshot/commit rows wins.
// export function findBestWindowStart(rows: RulerRow[], windowRowCount: number): number {
//   const isShorterThanWindow = rows.length <= windowRowCount;
//   if (isShorterThanWindow) {
//     return 0;
//   }
//   const best: BestWindow = { start: 0, score: countScoringRows(rows, windowRowCount) };
//   slideWindowOverRows(rows, windowRowCount, best);
//   return best.start;
// }
