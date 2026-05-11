import { useState, useEffect } from "react";

// Maintains a 9:16 canvas size that fits within the viewport while preserving aspect ratio.
export function useResizeAspect() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Determine max width/height that keeps 9:16 ratio
      const targetWidth = Math.min(vw, (vh * 9) / 16);
      const targetHeight = (targetWidth * 16) / 9;
      setSize({ width: Math.floor(targetWidth), height: Math.floor(targetHeight) });
    };

    // run once on mount async to avoid set-state-in-effect warning
    setTimeout(updateSize, 0);
    
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return size;
}
