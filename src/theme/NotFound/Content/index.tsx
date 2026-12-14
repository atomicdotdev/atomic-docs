import React from "react";
import Link from "@docusaurus/Link";
import type { Props } from "@theme/NotFound/Content";
import clsx from "clsx";
import styles from "./styles.module.css";

export default function NotFoundContent({ className }: Props) {
  const gradientId = React.useId();

  return (
    <main className={clsx(styles.hero, className)}>
      <div className={styles.grid}>
        <div>
          <div className={styles.code} aria-hidden="true">
            <span>4</span>
            <svg viewBox="0 0 200 200" focusable="false">
              <defs>
                <radialGradient id={gradientId} cx="40%" cy="40%" r="65%">
                  <stop
                    offset="0%"
                    stopColor="var(--ifm-color-primary-lightest)"
                  />
                  <stop offset="50%" stopColor="var(--color-accent)" />
                  <stop offset="100%" stopColor="#8c2eff" />
                </radialGradient>
              </defs>
              <circle
                cx="100"
                cy="100"
                r="84"
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth="20"
              />
            </svg>
            <span>4</span>
          </div>
          <p className={styles.status}>404 · Page not found</p>
          <h1>That route isn’t in the graph.</h1>
          <p className={styles.description}>
            This docs page may have moved or no longer exists. Start at the docs
            home, or jump to one of the guides below.
          </p>
          <Link className="button button--primary" to="/">
            Back to docs home <span aria-hidden="true">→</span>
          </Link>
          <ul aria-label="Suggested documentation">
            <li>
              <Link to="/getting-started/installation">Installation</Link>
            </li>
            <li>
              <Link to="/getting-started/quick-start">Quick Start</Link>
            </li>
            <li>
              <Link to="/commands/overview">Command Reference</Link>
            </li>
          </ul>
        </div>
        <div className={styles.terminal} aria-hidden="true">
          <div className={styles.terminalBar}>
            <span className={styles.dots}>
              <i /><i /><i />
            </span>
            <span>atomic@docs · status 404</span>
          </div>
          <div className={styles.terminalBody}>
            <div>
              <span className={styles.prompt}>❯</span> looking up docs route…
            </div>
            <div><strong>404 Not Found</strong></div>
            <div className={styles.terminalComment}>
              # No matching page in this view.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
