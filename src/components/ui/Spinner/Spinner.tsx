import styles from "./Spinner.module.scss";

interface SpinnerProps {
  size?: number;
  className?: string;
}

export function Spinner({ size = 32, className }: SpinnerProps) {
  const spinnerClassName = className ? `${styles.spinner} ${className}` : styles.spinner;

  return (
    <svg className={spinnerClassName} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle className={styles.track} cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1" />
      <path d="M8 1a7 7 0 1 1-7 7" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
