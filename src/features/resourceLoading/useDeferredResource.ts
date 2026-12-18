import { useCallback, useContext, useState } from "react";
import { DeferredResourcesContext } from "./DeferredResourcesContext";
import { isInViewport } from "./isInViewport";

export function useDeferredResource(priority = false) {
  const canLoadDeferredResources = useContext(DeferredResourcesContext);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const canLoad = priority || canLoadDeferredResources || hasEnteredViewport;

  const resourceReference = useCallback(
    (element: HTMLElement | null) => {
      if (!element || canLoad) {
        return;
      }

      // Viewport resources must be available to the preloader before the first paint.
      if (isInViewport(element)) {
        setHasEnteredViewport(true);
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      });
      observer.observe(element);

      return () => observer.disconnect();
    },
    [canLoad],
  );

  return { canLoad, resourceReference };
}
