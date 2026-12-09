import type { ComponentPropsWithRef } from 'react'
import { Link } from 'react-router'
import styles from './PillLink.module.scss'

type PillLinkProps = ComponentPropsWithRef<typeof Link>

export function PillLink({ children, className, ...linkProps }: PillLinkProps) {
  const linkClassName = className
    ? `${styles.pillLink} ${className}`
    : styles.pillLink

  return (
    <Link viewTransition {...linkProps} className={linkClassName}>
      <span>{children}</span>
      <svg
        className={styles.arrow}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 12h15M12 5l7 7-7 7"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    </Link>
  )
}
