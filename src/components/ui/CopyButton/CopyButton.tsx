import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./CopyButton.module.scss";

interface CopyButtonProps {
  value: string;
  displayValue?: string;
  label?: string;
  className?: string;
}

interface CopyFeedback {
  id: number;
  status: "copied" | "error";
}

export function CopyButton({ value, displayValue = value, label = `Copy ${value}`, className }: CopyButtonProps) {
  const [feedback, setFeedback] = useState<CopyFeedback | null>(null);
  const feedbackReference = useRef<HTMLSpanElement>(null);
  const pointerReference = useRef({ x: 0, y: 0 });
  const copyRequestReference = useRef(0);
  const buttonClassName = className ? `${styles.button} ${className}` : styles.button;

  useEffect(() => {
    return () => {
      // A clipboard request can finish after its page has unmounted.
      copyRequestReference.current += 1;
    };
  }, []);

  useLayoutEffect(() => {
    const feedbackElement = feedbackReference.current;

    if (!feedback || !feedbackElement) {
      return;
    }

    const { width, height } = feedbackElement.getBoundingClientRect();

    const positionFeedback = () => {
      const offset = 16;
      const viewportPadding = 8;
      const maximumX = window.innerWidth - width - viewportPadding;
      const maximumY = window.innerHeight - height - viewportPadding;
      const x = Math.max(viewportPadding, Math.min(pointerReference.current.x + offset, maximumX));
      const y = Math.max(viewportPadding, Math.min(pointerReference.current.y + offset, maximumY));

      feedbackElement.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        return;
      }

      pointerReference.current = { x: event.clientX, y: event.clientY };
      positionFeedback();
    }

    positionFeedback();
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", positionFeedback);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", positionFeedback);
    };
  }, [feedback]);

  async function handleCopy(event: MouseEvent<HTMLButtonElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerReference.current = event.detail === 0 ? { x: bounds.left, y: bounds.bottom } : { x: event.clientX, y: event.clientY };
    const requestId = ++copyRequestReference.current;
    let status: CopyFeedback["status"] = "copied";

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("The Clipboard API is unavailable.");
      }

      await navigator.clipboard.writeText(value);
    } catch (error) {
      console.warn("Unable to copy the requested text.", error);
      status = "error";
    }

    if (requestId === copyRequestReference.current) {
      setFeedback({ id: requestId, status });
    }
  }

  return (
    <>
      <button type="button" className={buttonClassName} aria-label={label} onClick={handleCopy}>
        {displayValue}
      </button>
      {feedback &&
        createPortal(
          <span
            key={feedback.id}
            ref={feedbackReference}
            className={styles.feedback}
            role="status"
            aria-atomic="true"
            onAnimationEnd={() => setFeedback(null)}
          >
            {feedback.status === "copied" ? "Copied" : "Unable to copy"}
          </span>,
          document.body,
        )}
    </>
  );
}
