import { useCallback, useState } from "react";
import type { ComponentPropsWithRef } from "react";
import { useDeferredResource } from "../../../features/resourceLoading/useDeferredResource";
import styles from "./Image.module.scss";

interface ImageProps extends ComponentPropsWithRef<"img"> {
  frameClassName?: string;
  fill?: boolean;
  priority?: boolean;
}

export function Image({
  frameClassName,
  fill = false,
  priority = false,
  loading = priority ? "eager" : "lazy",
  className,
  src,
  srcSet,
  ref,
  onLoad,
  onError,
  width,
  height,
  decoding = "async",
  ...imageProps
}: ImageProps) {
  const { canLoad, resourceReference } = useDeferredResource(priority || loading === "eager");
  const sourceKey = `${src ?? ""}|${srcSet ?? ""}`;
  const [settledImage, setSettledImage] = useState<{
    sourceKey: string;
    status: "loaded" | "error";
  } | null>(null);
  const status = settledImage?.sourceKey === sourceKey ? settledImage.status : "loading";

  const revealImage = useCallback(
    (image: HTMLImageElement) => {
      const requestedSource = image.currentSrc;
      const settleImage = (nextStatus: "loaded" | "error") => {
        if (image.isConnected && image.currentSrc === requestedSource) {
          setSettledImage({ sourceKey, status: nextStatus });
        }
      };

      // Start the fade only when the browser can paint the downloaded image.
      void image.decode().then(
        () => settleImage("loaded"),
        () => settleImage("error"),
      );
    },
    [sourceKey],
  );

  const handleImageReference = useCallback(
    (image: HTMLImageElement | null) => {
      if (typeof ref === "function") {
        ref(image);
      } else if (ref) {
        ref.current = image;
      }

      // Cached images can finish before React attaches the load listener.
      if (image?.complete && image.currentSrc) {
        if (image.naturalWidth > 0) {
          revealImage(image);
        } else {
          setSettledImage({ sourceKey, status: "error" });
        }
      }
    },
    [ref, sourceKey, revealImage],
  );

  return (
    <span
      ref={resourceReference}
      className={`${styles.frame}${fill ? ` ${styles.fill}` : ""}${frameClassName ? ` ${frameClassName}` : ""}`}
      data-image-state={status}
    >
      <img
        {...imageProps}
        ref={handleImageReference}
        className={`${styles.image}${className ? ` ${className}` : ""}`}
        data-image-state={status}
        src={canLoad ? src : undefined}
        srcSet={canLoad ? srcSet : undefined}
        loading={canLoad ? "eager" : loading}
        decoding={decoding}
        width={width}
        height={height}
        onLoad={(event) => {
          revealImage(event.currentTarget);
          onLoad?.(event);
        }}
        onError={(event) => {
          setSettledImage({ sourceKey, status: "error" });
          onError?.(event);
        }}
      />
      <span className={styles.loader} aria-hidden="true">
        <span className={styles.spinner} />
      </span>
      {status === "error" && <span className={styles.errorMessage}>Image unavailable</span>}
    </span>
  );
}
