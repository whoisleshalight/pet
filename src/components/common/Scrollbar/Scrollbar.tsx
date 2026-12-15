import styles from "./Scrollbar.module.scss";
import { useRef } from "react";
import type { RefObject } from "react";
import { useScrollbar } from "./hooks/useScrollbar";

type ScrollbarProps = {
  contentReference: RefObject<HTMLElement | null>;
  navigationKey: string;
};

export function Scrollbar({ contentReference, navigationKey }: ScrollbarProps) {
  const scrollbarReference = useRef<HTMLDivElement>(null);
  const { lineCount, isScrollable, ...handlers } = useScrollbar(scrollbarReference, contentReference, navigationKey);

  return (
    <div className={styles.scrollbar} ref={scrollbarReference} data-scrollbar tabIndex={0} hidden={!isScrollable} {...handlers}>
      {Array.from({ length: lineCount }, (_, index) => (
        <span className={styles.scrollbarLine} key={index} style={{ transitionDelay: `${100 + index * 10}ms` }} />
      ))}
    </div>
  );
}
