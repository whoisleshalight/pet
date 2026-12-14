import { useCallback, useState, useSyncExternalStore } from "react";
import { RouterProvider } from "react-router/dom";
import { applicationRouter } from "./router/applicationRouter";
import { Preloader } from "./preloader/Preloader";
import { DeferredResourcesContext } from "../features/resourceLoading/DeferredResourcesContext";
import { InitialLoadingContext } from "../features/resourceLoading/InitialLoadingContext";

function subscribeToRouter(onChange: () => void) {
  return applicationRouter.subscribe(onChange);
}

function getInitialPageSnapshot() {
  return applicationRouter.state.initialized;
}

export function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isPreloaderVisible, setIsPreloaderVisible] = useState(true);
  const isPageReady = useSyncExternalStore(subscribeToRouter, getInitialPageSnapshot);
  const handlePageReveal = useCallback(() => {
    setIsLoading(false);
  }, []);
  const handleLoadingComplete = useCallback(() => {
    setIsPreloaderVisible(false);
  }, []);

  return (
    <InitialLoadingContext.Provider value={isLoading}>
      <DeferredResourcesContext.Provider value={!isLoading}>
        <div inert={isPreloaderVisible}>
          <RouterProvider router={applicationRouter} />
        </div>
        {isPreloaderVisible && <Preloader isPageReady={isPageReady} onReveal={handlePageReveal} onComplete={handleLoadingComplete} />}
      </DeferredResourcesContext.Provider>
    </InitialLoadingContext.Provider>
  );
}
