import React, { useMemo } from 'react';

interface QrisQrCodeProps {
  seedText: string;
}

const SIZE = 25;

function isFinderZone(r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= SIZE - 7;
  const inBottomLeft = r >= SIZE - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isFinderDark(r: number, c: number): boolean {
  const checkBox = (lr: number, lc: number) => {
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };
  if (r < 7 && c < 7) return checkBox(r, c);
  if (r < 7 && c >= SIZE - 7) return checkBox(r, c - (SIZE - 7));
  if (r >= SIZE - 7 && c < 7) return checkBox(r - (SIZE - 7), c);
  return false;
}

export const QrisQrCode: React.FC<QrisQrCodeProps> = ({ seedText }) => {
  const modules = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const cells: { r: number; c: number }[] = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        // Leave quiet gap around finder patterns
        if (
          (r === 7 && c <= 7) ||
          (c === 7 && r <= 7) ||
          (r === 7 && c >= SIZE - 8) ||
          (c === SIZE - 8 && r <= 7) ||
          (r === SIZE - 8 && c <= 7) ||
          (c === 7 && r >= SIZE - 8)
        ) {
          continue;
        }

        // Center alignment box
        if (r >= 10 && r <= 14 && c >= 10 && c <= 14) {
          continue;
        }

        if (isFinderZone(r, c)) {
          if (isFinderDark(r, c)) cells.push({ r, c });
          continue;
        }

        // Timing strips
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) cells.push({ r, c });
          continue;
        }

        // Deterministic pseudo-random data module
        const val = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        if (val % 100 < 48) {
          cells.push({ r, c });
        }
      }
    }
    return cells;
  }, [seedText]);

  return (
    <div className="bg-white p-3 rounded-md border border-outline-variant shadow-sm inline-flex flex-col items-center gap-2">
      <div className="w-full flex items-center justify-between text-[10px] font-bold tracking-wider text-on-surface border-b border-outline-variant pb-1.5">
        <span className="text-primary-text">QRIS</span>
        <span className="text-on-surface-variant font-mono">NMID: ID10260088412</span>
      </div>
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full h-full" role="img" aria-label="Kode QRIS Indah Juice">
          <rect width={SIZE} height={SIZE} fill="#FFFFFF" />
          {modules.map((cell) => (
            <rect
              key={`${cell.r}-${cell.c}`}
              x={cell.c}
              y={cell.r}
              width={0.92}
              height={0.92}
              rx={0.12}
              fill="#1E293B"
            />
          ))}
        </svg>
        <div className="absolute w-7 h-7 rounded bg-primary text-on-primary font-headline text-[11px] font-bold flex items-center justify-center shadow-sm border-2 border-white">
          IJ
        </div>
      </div>
      <p className="font-mono text-[11px] text-on-surface-variant text-center">INDAH JUICE • KEBOMAS</p>
    </div>
  );
};
