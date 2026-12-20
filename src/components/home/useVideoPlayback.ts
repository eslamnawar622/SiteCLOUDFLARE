import { useCallback, useState } from "react";

export function useVideoPlayback() {
  const [playBlocked, setPlayBlocked] = useState(false);
  const play = useCallback((video: HTMLVideoElement) => {
    if (document.hidden) return;
    void video.play().catch(error => {
      // A viewport pause or source change can abort a pending play request.
      if (error.name !== "AbortError" && video.isConnected && video.paused) {
        setPlayBlocked(true);
      }
    });
  }, []);
  return { play, playBlocked, setPlayBlocked };
}
