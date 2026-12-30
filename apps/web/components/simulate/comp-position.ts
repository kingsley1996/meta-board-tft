// Place a 4-row comp (row 0 = front line) on the 8-row board: Xanh keeps the
// diagram layout on rows 4-7; Đỏ is rotated 180° so its front faces the middle
// and the hex grid shape stays intact.
export function compTile(team: 0 | 1, unit: { col: number; row: number }) {
  return team === 0
    ? { col: unit.col, row: 4 + unit.row }
    : { col: 6 - unit.col, row: 3 - unit.row };
}
