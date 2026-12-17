import { useGSAP } from "../../../lib/animation";
import { scrollToPosition } from "../../../lib/scroll";

interface RouteScrollResetProps {
  navigationKey: string;
}

function resetScrollPosition(): void {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  scrollToPosition(0, false);
}

export function RouteScrollReset({ navigationKey }: RouteScrollResetProps) {
  useGSAP(
    () => {
      resetScrollPosition();

      // Synchronize again after pending layout refreshes, before the next paint.
      const synchronizationFrame = requestAnimationFrame(resetScrollPosition);

      return () => cancelAnimationFrame(synchronizationFrame);
    },
    {
      dependencies: [navigationKey],
      revertOnUpdate: true,
    },
  );

  return null;
}
