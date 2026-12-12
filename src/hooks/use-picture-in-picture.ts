"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Copy every stylesheet of the page into the Picture-in-Picture window. */
function copyStyles(from: Document, to: Document) {
  // The PiP document starts as about:blank; resolve /_next/... URLs against our origin.
  const base = to.createElement("base");
  base.href = from.baseURI;
  to.head.append(base);

  for (const sheet of Array.from(from.styleSheets)) {
    if (sheet.href) {
      const link = to.createElement("link");
      link.rel = "stylesheet";
      link.href = sheet.href;
      to.head.append(link);
      continue;
    }
    try {
      const style = to.createElement("style");
      style.textContent = Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n");
      to.head.append(style);
    } catch {
      // Cross-origin sheet without an href; skip it.
    }
  }
}

/**
 * Open a small always-on-top window (Document Picture-in-Picture) that we can
 * render React into with a portal. Only Chromium desktop browsers support it.
 */
export function usePictureInPicture() {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => "documentPictureInPicture" in window,
    () => false,
  );
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  const open = useCallback(async (size: { width: number; height: number }) => {
    const api = window.documentPictureInPicture;
    if (!api) return;
    if (api.window) {
      api.window.focus();
      return;
    }

    const win = await api.requestWindow({ ...size, disallowReturnToOpener: false });
    copyStyles(document, win.document);
    win.document.title = "FlipDue";
    win.document.documentElement.className = document.documentElement.className;
    win.addEventListener("pagehide", () => setPipWindow(null), { once: true });
    setPipWindow(win);
  }, []);

  const close = useCallback(() => pipWindow?.close(), [pipWindow]);

  return { supported, pipWindow, open, close };
}
