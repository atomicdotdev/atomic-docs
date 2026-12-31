import React, { useState } from "react";
import styles from "./styles.module.css";

export interface SequenceActor {
  id: string;
  label: string;
  role?: string;
}

export type SequenceStepKind = "request" | "response" | "async" | "verify";

export interface SequenceStep {
  from: string;
  to: string;
  label: string;
  detail?: string;
  kind?: SequenceStepKind;
  badge?: string;
  phase?: string;
}

export interface SequenceDiagramProps {
  title?: string;
  subtitle?: string;
  actors: SequenceActor[];
  steps: SequenceStep[];
}

function padStep(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function ArrowHead({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className={styles.arrowHead}
      viewBox="0 0 10 12"
      aria-hidden="true"
      focusable="false"
    >
      {direction === "right" ? (
        <polygon points="0,1 10,6 0,11" fill="currentColor" />
      ) : (
        <polygon points="10,1 0,6 10,11" fill="currentColor" />
      )}
    </svg>
  );
}

export function SequenceDiagram({
  title,
  subtitle,
  actors,
  steps,
}: SequenceDiagramProps) {
  // null = show every step at full contrast; number = spotlight one step
  const [focused, setFocused] = useState<number | null>(null);

  const actorIndex = new Map(actors.map((a, i) => [a.id, i]));
  const actorById = new Map(actors.map((a) => [a.id, a]));
  const count = Math.max(actors.length, 1);

  const activeStep = focused !== null ? steps[focused] : null;
  const hasKind = (k: SequenceStepKind) =>
    steps.some((s) => (s.kind ?? "request") === k);

  const stepPrev = () => {
    setFocused((cur) => {
      if (cur === null) return steps.length - 1;
      return cur > 0 ? cur - 1 : 0;
    });
  };

  const stepNext = () => {
    setFocused((cur) => {
      if (cur === null) return 0;
      return cur < steps.length - 1 ? cur + 1 : steps.length - 1;
    });
  };

  return (
    <figure
      className={styles.diagram}
      aria-label={title ? `Sequence diagram: ${title}` : "Sequence diagram"}
    >
      {(title || steps.length > 1) && (
        <div className={styles.header}>
          <div className={styles.heading}>
            {title && <figcaption className={styles.title}>{title}</figcaption>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {steps.length > 1 && (
            <div className={styles.toolbar} role="group" aria-label="Step controls">
              <button
                type="button"
                aria-pressed={focused === null}
                onClick={() => setFocused(null)}
              >
                All ({steps.length})
              </button>
              <button
                type="button"
                onClick={stepPrev}
                disabled={focused === 0}
                aria-label="Previous step"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={stepNext}
                disabled={focused === steps.length - 1}
                aria-label="Next step"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      <div className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.legendSolid}`} />
          Sync call
        </span>
        {hasKind("async") && (
          <span className={styles.legendItem}>
            <span className={`${styles.legendSwatch} ${styles.legendAsync}`} />
            Async / event
          </span>
        )}
        {hasKind("verify") && (
          <span className={styles.legendItem}>
            <span className={`${styles.legendSwatch} ${styles.legendVerify}`} />
            Local verify / pin
          </span>
        )}
        {hasKind("response") && (
          <span className={styles.legendItem}>
            <span className={`${styles.legendSwatch} ${styles.legendResponse}`} />
            Response
          </span>
        )}
      </div>

      {/* Desktop sequence lanes */}
      <div className={styles.canvas}>
        <div className={styles.actorRow}>
          <div aria-hidden="true" />
          <div
            className={styles.actorGrid}
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {actors.map((actor) => {
              const isActive =
                activeStep !== null &&
                (activeStep.from === actor.id || activeStep.to === actor.id);
              return (
                <div key={actor.id} className={styles.actorCell}>
                  <div
                    className={`${styles.actorCard} ${isActive ? styles.actorActive : ""}`}
                  >
                    {actor.role && <span className={styles.actorRole}>{actor.role}</span>}
                    <span className={styles.actorLabel}>{actor.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.lifelinesLayer} aria-hidden="true">
            {actors.map((actor, i) => {
              const isActive =
                activeStep !== null &&
                (activeStep.from === actor.id || activeStep.to === actor.id);
              return (
                <div
                  key={actor.id}
                  className={`${styles.lifeline} ${isActive ? styles.lifelineActive : ""}`}
                  style={{ left: `${((i + 0.5) / count) * 100}%` }}
                />
              );
            })}
          </div>

          <ol className={styles.stepsList}>
            {steps.map((step, idx) => {
              const fromIdx = actorIndex.get(step.from) ?? 0;
              const toIdx = actorIndex.get(step.to) ?? fromIdx;
              const isSelf = fromIdx === toIdx;
              const kind: SequenceStepKind = step.kind ?? "request";
              const isFocused = focused === idx;
              const isDimmed = focused !== null && !isFocused;
              const dashed = kind === "async" || kind === "response";

              // Compute label box aligned to the exact midpoint of the arrow
              // without ever overflowing 0%..100%.
              let boxLeftPct = 0;
              let boxWidthPct = 100;
              if (isSelf) {
                const startCol = Math.max(0, fromIdx - 0.5);
                const endCol = Math.min(count, fromIdx + 1.5);
                boxLeftPct = (startCol / count) * 100;
                boxWidthPct = ((endCol - startCol) / count) * 100;
              } else {
                const leftIdx = Math.min(fromIdx, toIdx);
                const rightIdx = Math.max(fromIdx, toIdx);
                boxLeftPct = (leftIdx / count) * 100;
                boxWidthPct = ((rightIdx - leftIdx + 1) / count) * 100;
              }

              const leftIdx = Math.min(fromIdx, toIdx);
              const rightIdx = Math.max(fromIdx, toIdx);
              const arrowLeftPct = ((leftIdx + 0.5) / count) * 100;
              const arrowWidthPct = ((rightIdx - leftIdx) / count) * 100;
              const direction: "left" | "right" =
                toIdx >= fromIdx ? "right" : "left";

              return (
                <React.Fragment key={`${idx}-${step.label}`}>
                  {step.phase && (
                    <li className={styles.phaseRow} aria-hidden="true">
                      <span className={styles.phaseLabel}>{step.phase}</span>
                    </li>
                  )}
                  <li
                    className={`${styles.stepRow} ${styles[`kind_${kind}`]} ${
                      isFocused ? styles.stepFocused : ""
                    } ${isDimmed ? styles.stepDimmed : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isFocused}
                    onClick={() => setFocused(isFocused ? null : idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setFocused(isFocused ? null : idx);
                      }
                    }}
                  >
                    <span className={styles.stepNum}>{padStep(idx)}</span>
                    <div className={styles.track}>
                      <div
                        className={styles.labelWrap}
                        style={{
                          marginLeft: `${boxLeftPct}%`,
                          width: `${boxWidthPct}%`,
                        }}
                      >
                        <div className={styles.card}>
                          <div className={styles.cardTop}>
                            {isSelf && (
                              <span className={styles.selfTag} aria-hidden="true">
                                ↻
                              </span>
                            )}
                            <span className={styles.labelText}>{step.label}</span>
                            {step.badge && (
                              <span className={styles.badge}>{step.badge}</span>
                            )}
                          </div>
                          {step.detail && (
                            <span className={styles.detailText}>{step.detail}</span>
                          )}
                        </div>
                      </div>

                      {!isSelf && (
                        <div className={styles.arrowRow} aria-hidden="true">
                          <div
                            className={styles.arrowSpan}
                            style={{
                              left: `${arrowLeftPct}%`,
                              width: `${arrowWidthPct}%`,
                            }}
                          >
                            {direction === "right" ? (
                              <>
                                <span className={styles.arrowOrigin} />
                                <span
                                  className={`${styles.arrowLine} ${
                                    dashed ? styles.arrowDashed : ""
                                  }`}
                                />
                                <ArrowHead direction="right" />
                              </>
                            ) : (
                              <>
                                <ArrowHead direction="left" />
                                <span
                                  className={`${styles.arrowLine} ${
                                    dashed ? styles.arrowDashed : ""
                                  }`}
                                />
                                <span className={styles.arrowOrigin} />
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                </React.Fragment>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Mobile vertical timeline */}
      <ol className={styles.mobileList}>
        {steps.map((step, idx) => {
          const kind: SequenceStepKind = step.kind ?? "request";
          const fromLabel = actorById.get(step.from)?.label ?? step.from;
          const toLabel = actorById.get(step.to)?.label ?? step.to;
          const isSelf = step.from === step.to;
          return (
            <React.Fragment key={`m-${idx}-${step.label}`}>
              {step.phase && (
                <li className={styles.mobilePhase} aria-hidden="true">
                  {step.phase}
                </li>
              )}
              <li className={`${styles.mobileItem} ${styles[`kind_${kind}`]}`}>
                <div className={styles.mobileMeta}>
                  <span>{padStep(idx)}</span>
                  <span className={styles.mobileRoute}>
                    {isSelf ? `↻ ${fromLabel}` : `${fromLabel} → ${toLabel}`}
                  </span>
                  {step.badge && <span className={styles.badge}>{step.badge}</span>}
                </div>
                <span className={styles.labelText}>{step.label}</span>
                {step.detail && (
                  <span className={styles.detailText}>{step.detail}</span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </figure>
  );
}

export default SequenceDiagram;
