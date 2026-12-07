import { useId, useMemo } from 'react';
import { getAngleGeometry, SVG_VIEWBOX } from '../logic/angle';
import styles from './AngleDisplay.module.css';

interface AngleDisplayProps {
  target: number;
  label?: string;
  compact?: boolean;
}

/**
 * Draws the hidden angle with SVG. The fixed arm points right and the second
 * arm is rotated counter-clockwise by `target` degrees. For reflex angles the
 * large-arc flag is set, so the blue arc traces the measured angle — never its
 * supplementary angle.
 */
export function AngleDisplay({ target, label, compact = false }: AngleDisplayProps) {
  const titleId = useId();
  const geometry = useMemo(() => getAngleGeometry(target), [target]);

  const accessibleLabel =
    label ??
    'A mystery angle formed by a horizontal ray and a second ray. The angle is hidden until the round ends.';

  return (
    <div className={`${styles.frame} ${compact ? styles.compact : ''}`}>
      <svg
        className={styles.svg}
        viewBox={SVG_VIEWBOX}
        role="img"
        aria-labelledby={titleId}
        preserveAspectRatio="xMidYMid meet"
      >
        <title id={titleId}>{accessibleLabel}</title>

        <path className={styles.wedge} d={geometry.wedgePath} />
        <path className={styles.softArc} d={geometry.softArcPath} />
        <path className={styles.arc} d={geometry.arcPath} data-testid="angle-arc" />

        <line
          className={styles.ray}
          x1={geometry.cx}
          y1={geometry.cy}
          x2={geometry.fixedRayEnd.x}
          y2={geometry.fixedRayEnd.y}
        />
        <line
          className={styles.ray}
          x1={geometry.cx}
          y1={geometry.cy}
          x2={geometry.movableRayEnd.x}
          y2={geometry.movableRayEnd.y}
        />
        <circle className={styles.vertex} cx={geometry.cx} cy={geometry.cy} r={3.5} />
      </svg>
    </div>
  );
}
