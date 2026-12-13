import { FlipCard, type CardLabels } from "./flip-card";

export type FlipGroup = {
  value: string;
  corner?: string | null;
  labels?: CardLabels;
};

type FlipDisplayProps = {
  groups: FlipGroup[];
  /** CSS width of each card, e.g. "min(40vw, 70vh)". */
  cardWidth: string;
  className?: string;
};

/** A row of flip cards, one per group (hours, minutes, seconds…). */
export function FlipDisplay({ groups, cardWidth, className = "" }: FlipDisplayProps) {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ gap: `calc(${cardWidth} * 0.07)` }}
    >
      {groups.map((group, i) => (
        <div key={i} style={{ width: cardWidth }}>
          <FlipCard value={group.value} corner={group.corner} labels={group.labels} />
        </div>
      ))}
    </div>
  );
}
