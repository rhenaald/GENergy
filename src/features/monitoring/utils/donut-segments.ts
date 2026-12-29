import type { StatusBreakdownItem } from "../types/monitoring.types";

export interface DonutSegment {
  key: StatusBreakdownItem["key"];
  color: string;
  segLen: number;
  gapLen: number;
  dashOffset: number;
}

/**
 * Pure computation of SVG circle dash offsets so render stays free of mutation
 * (satisfies React 19 ESLint `react-hooks/immutability`).
 */
export function computeDonutSegments(
  items: StatusBreakdownItem[],
  total: number,
  radius: number
): DonutSegment[] {
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, total);

  return items.reduce<{ segments: DonutSegment[]; offset: number }>(
    (acc, item) => {
      const segLen = (item.count / safeTotal) * circumference;
      const nextOffset = acc.offset + segLen;
      if (item.count === 0) {
        return { segments: acc.segments, offset: nextOffset };
      }
      return {
        offset: nextOffset,
        segments: [
          ...acc.segments,
          {
            key: item.key,
            color: item.color,
            segLen,
            gapLen: circumference - segLen,
            dashOffset: -acc.offset,
          },
        ],
      };
    },
    { segments: [], offset: 0 }
  ).segments;
}
