export interface SeatPoint { x: number; y: number; angle: number }

/**
 * Seats for a semicircle of outer radius 100 centred on (0,0), ordered left to right.
 * Row counts are proportional to row radius.
 */
export function hemicycle(total: number): { seats: SeatPoint[]; radius: number } {
  const rows = total <= 12 ? 2 : total <= 45 ? 3 : total <= 90 ? 4 : 5;
  const inner = 48;
  const radii = Array.from({ length: rows }, (_, i) => inner + ((100 - inner) * i) / (rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.floor((total * r) / sum));
  for (let i = rows - 1, left = total - counts.reduce((a, b) => a + b, 0); left > 0; i = (i - 1 + rows) % rows, left--) counts[i]++;

  const seats = radii.flatMap((r, row) =>
    Array.from({ length: counts[row] }, (_, i) => {
      const angle = counts[row] === 1 ? Math.PI / 2 : Math.PI - (Math.PI * i) / (counts[row] - 1);
      return { x: r * Math.cos(angle), y: -r * Math.sin(angle), angle };
    }),
  );
  seats.sort((a, b) => b.angle - a.angle || a.y - b.y);

  const gap = (100 - inner) / (rows - 1);
  const arc = Math.min(...radii.map((r, i) => (counts[i] > 1 ? (Math.PI * r) / (counts[i] - 1) : gap)));
  return { seats, radius: Math.min(gap, arc) * 0.37 };
}
