import type { ComponentPropsWithRef } from "react";
import styles from "./PageContainer.module.scss";

type PageContainerProps = ComponentPropsWithRef<"div">;

export function PageContainer({ children, className, ref, ...containerProps }: PageContainerProps) {
  const containerClassName = className ? `${styles.container} ${className}` : styles.container;

  return (
    <div {...containerProps} ref={ref} className={containerClassName}>
      {children}
    </div>
  );
}
