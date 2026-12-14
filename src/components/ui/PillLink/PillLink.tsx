import type { ComponentPropsWithRef } from "react";
import { Link } from "react-router";
import styles from "./PillLink.module.scss";

type PillLinkProps = ComponentPropsWithRef<typeof Link>;

export function PillLink({ children, className, ...linkProps }: PillLinkProps) {
  const linkClassName = className ? `${styles.pillLink} ${className}` : styles.pillLink;

  return (
    <Link viewTransition {...linkProps} className={linkClassName}>
      <span>{children}</span>
      <svg className={styles.arrow} viewBox="0 0 24 24" focusable="false">
        <path d="M4 12h15M12 5l7 7-7 7" />
      </svg>
    </Link>
  );
}
