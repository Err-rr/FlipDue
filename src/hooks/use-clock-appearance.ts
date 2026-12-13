"use client";

import { useStoredState } from "@/hooks/use-stored-state";
import { fontById, themeById } from "@/lib/clock-appearance";

/** The clock's look on this device: theme, font, info on cards, and turn. */
export function useClockAppearance() {
  const [themeId, setThemeId] = useStoredState("clock.theme", "graphite");
  const [fontId, setFontId] = useStoredState("clock.font", "classic");
  const [info, setInfo] = useStoredState("clock.info", false);
  const [rotated, setRotated] = useStoredState("clock.rotated", false);
  return {
    theme: themeById(themeId),
    font: fontById(fontId),
    setThemeId,
    setFontId,
    info,
    setInfo,
    rotated,
    setRotated,
  };
}
