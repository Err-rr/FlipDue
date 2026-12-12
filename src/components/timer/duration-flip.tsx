import { FlipDisplay } from "@/components/flip/flip-display";
import { durationParts } from "@/lib/time";

type DurationFlipProps = {
  ms: number | null;
  /** Countdowns round up so they never show 00:00 while time is left. */
  round?: "up" | "down";
  className?: string;
};

/** A duration on flip cards: m:s under an hour, h:m:s from an hour up. */
export function DurationFlip({ ms, round = "down", className = "" }: DurationFlipProps) {
  if (ms === null) {
    return (
      <FlipDisplay
        groups={[{ value: "" }, { value: "" }]}
        cardWidth="var(--flip-w)"
        className={`portrait:flex-col ${className} [--flip-w:min(30vw,40vh)] portrait:[--flip-w:min(62vw,24vh)]`}
      />
    );
  }

  const parts = durationParts(ms, round);
  const long = parts.hours !== "00";
  const groups = long
    ? [{ value: parts.hours, corner: "HR" }, { value: parts.minutes }, { value: parts.seconds }]
    : [{ value: parts.minutes, corner: "MIN" }, { value: parts.seconds, corner: "SEC" }];

  return (
    <FlipDisplay
      groups={groups}
      cardWidth="var(--flip-w)"
      className={`portrait:flex-col ${className} ${
        long
          ? "[--flip-w:min(22vw,36vh)] portrait:[--flip-w:min(46vw,17vh)]"
          : "[--flip-w:min(30vw,40vh)] portrait:[--flip-w:min(62vw,24vh)]"
      }`}
    />
  );
}
