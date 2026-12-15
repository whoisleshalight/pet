import { useCallback, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { RouterProvider } from "react-router/dom";
import { applicationRouter } from "./router/applicationRouter";
import { Preloader } from "./preloader/Preloader";
import { DeferredResourcesContext } from "../features/resourceLoading/DeferredResourcesContext";
import { InitialLoadingContext } from "../features/resourceLoading/InitialLoadingContext";
import styles from "./App.module.scss";

function subscribeToRouter(onChange: () => void) {
  return applicationRouter.subscribe(onChange);
}

function getInitialPageSnapshot() {
  return applicationRouter.state.initialized;
}

export function App() {
  const [isLoading, setIsLoading] = useState(true);
  const isPageReady = useSyncExternalStore(subscribeToRouter, getInitialPageSnapshot);
  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  useLayoutEffect(() => {
    const documentElement = document.documentElement;
    documentElement.dataset.pageReady = String(!isLoading);

    return () => {
      delete documentElement.dataset.pageReady;
    };
  }, [isLoading]);

  return (
    <InitialLoadingContext.Provider value={isLoading}>
      <DeferredResourcesContext.Provider value={!isLoading}>
        <div className={styles.content} inert={isLoading}>
          <RouterProvider router={applicationRouter} />
        </div>
        {isLoading && <Preloader isPageReady={isPageReady} onComplete={handleLoadingComplete} />}
      </DeferredResourcesContext.Provider>
    </InitialLoadingContext.Provider>
  );
}
