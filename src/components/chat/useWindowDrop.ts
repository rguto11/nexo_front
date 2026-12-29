"use client";

import { useEffect, useState } from "react";

/** True only when what is being dragged carries files (not a piece of selected text, not a link). */
function carriesFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

/**
 * Lets a file be dropped anywhere on the window. Returns `true` while a file is being dragged over
 * the page, so the screen can show the "Pode soltar" layer.
 *
 * - Only the first file is used; the others are ignored.
 * - `enabled: false` (a file is being read) hides the layer and ignores the file, but the browser is still
 *   told to do nothing with it: otherwise it would leave the page and open the spreadsheet.
 * - A drop already handled by the drop zone (it calls `preventDefault`) is not delivered twice.
 */
export function useWindowDrop(onFile: (file: File) => void, enabled = true): boolean {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    // `dragenter` and `dragleave` also fire for every element crossed, so the layer is shown while the count is above zero.
    let depth = 0;

    const onEnter = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth += 1;
      setDragging(true);
    };
    const onOver = (event: DragEvent) => {
      if (carriesFiles(event)) event.preventDefault(); // without this the browser refuses the drop
    };
    const onLeave = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth = 0;
      setDragging(false);
      if (event.defaultPrevented) return; // the drop zone took it
      event.preventDefault();
      const file = event.dataTransfer?.files[0];
      if (file && enabled) onFile(file);
    };

    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
      setDragging(false);
    };
  }, [onFile, enabled]);

  return enabled && dragging;
}
