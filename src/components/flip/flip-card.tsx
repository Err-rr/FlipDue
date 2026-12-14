"use client";

import { useState } from "react";

export type CardLabels = Partial<Record<"tl" | "tr" | "bl" | "br", string | null>>;

type FlipCardProps = {
  value: string;
  /** Small label in the card's top-left corner, e.g. "PM". */
  corner?: string | null;
  /** Small labels in any corner (top-left, top-right, bottom-left, bottom-right). */
  labels?: CardLabels;
  className?: string;
};

/**
 * One split-flap card. When `value` changes, the top flap falls to reveal
 * the new value, then the bottom flap lands on top of the old one.
 */
export function FlipCard({ value, corner, labels, className = "" }: FlipCardProps) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(value);

  // Adjust state while rendering (React's recommended way to react to a
  // prop change) so the flap animation starts in the same frame.
  if (value !== current) {
    setPrevious(current);
    setCurrent(value);
  }

  const flipping = previous !== current;

  return (
    <div className={`flip-card ${className}`} role="img" aria-label={value}>
      <div className="flip-half flip-top" aria-hidden>
        <span>{current}</span>
      </div>
      <div className="flip-half flip-bottom" aria-hidden>
        <span>{previous}</span>
      </div>

      {flipping && (
        <>
          <div key={`s-${current}`} className="flip-shade" aria-hidden />
          <div key={`t-${current}`} className="flip-half flip-top flip-flap-top" aria-hidden>
            <span>{previous}</span>
          </div>
          <div
            key={`b-${current}`}
            className="flip-half flip-bottom flip-flap-bottom"
            onAnimationEnd={(e) => {
              // Only the flap's own landing settles the card, not its shading layer.
              if (e.target === e.currentTarget && !e.pseudoElement) setPrevious(current);
            }}
            aria-hidden
          >
            <span>{current}</span>
          </div>
        </>
      )}

      {Object.entries({ tl: corner, ...labels }).map(([at, text]) =>
        text ? (
          <span key={at} className={`flip-corner flip-corner-${at}`} aria-hidden>
            {text}
          </span>
        ) : null,
      )}
    </div>
  );
}
