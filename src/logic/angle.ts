export interface Point {
  x: number;
  y: number;
}

export interface AngleGeometryOptions {
  cx?: number;
  cy?: number;
  rayLength?: number;
  arcRadius?: number;
  softArcRadius?: number;
}

export interface AngleGeometry {
  cx: number;
  cy: number;
  rayLength: number;
  arcRadius: number;
  softArcRadius: number;
  fixedRayEnd: Point;
  movableRayEnd: Point;
  arcStart: Point;
  arcEnd: Point;
  softArcStart: Point;
  softArcEnd: Point;
  largeArcFlag: 0 | 1;
  sweepFlag: 0;
  arcPath: string;
  softArcPath: string;
  wedgePath: string;
}

export const DEFAULT_ANGLE_GEOMETRY: Required<AngleGeometryOptions> = {
  cx: 160,
  cy: 120,
  rayLength: 100,
  arcRadius: 58,
  softArcRadius: 98,
};

export const SVG_VIEWBOX = '0 0 320 240';

const round = (value: number): number => Math.round(value * 1000) / 1000;

/**
 * Convert a mathematical angle (measured counter-clockwise from the positive
 * x-axis) into SVG coordinates, where y grows downwards.
 */
export function polarPoint(cx: number, cy: number, radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: round(cx + radius * Math.cos(radians)),
    y: round(cy - radius * Math.sin(radians)),
  };
}

export function normalizeAngle(degrees: number): number {
  const normalized = degrees % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

/**
 * Build the geometry for one angle. The first arm always points right (0°).
 * The second arm is at `angle` degrees counter-clockwise. The arc always
 * sweeps from the fixed arm to the second arm the long way when the angle is
 * reflex, and the short way otherwise.
 */
export function getAngleGeometry(
  angle: number,
  options: AngleGeometryOptions = {},
): AngleGeometry {
  const { cx, cy, rayLength, arcRadius, softArcRadius } = {
    ...DEFAULT_ANGLE_GEOMETRY,
    ...options,
  };

  const target = normalizeAngle(angle);
  const largeArcFlag: 0 | 1 = target > 180 ? 1 : 0;
  const sweepFlag = 0 as const;

  const fixedRayEnd = polarPoint(cx, cy, rayLength, 0);
  const movableRayEnd = polarPoint(cx, cy, rayLength, target);
  const arcStart = polarPoint(cx, cy, arcRadius, 0);
  const arcEnd = polarPoint(cx, cy, arcRadius, target);
  const softArcStart = polarPoint(cx, cy, softArcRadius, 0);
  const softArcEnd = polarPoint(cx, cy, softArcRadius, target);

  const arcPath = `M ${arcStart.x} ${arcStart.y} A ${arcRadius} ${arcRadius} 0 ${largeArcFlag} ${sweepFlag} ${arcEnd.x} ${arcEnd.y}`;
  const softArcPath = `M ${softArcStart.x} ${softArcStart.y} A ${softArcRadius} ${softArcRadius} 0 ${largeArcFlag} ${sweepFlag} ${softArcEnd.x} ${softArcEnd.y}`;
  const wedgePath = `M ${cx} ${cy} L ${arcStart.x} ${arcStart.y} A ${arcRadius} ${arcRadius} 0 ${largeArcFlag} ${sweepFlag} ${arcEnd.x} ${arcEnd.y} Z`;

  return {
    cx,
    cy,
    rayLength,
    arcRadius,
    softArcRadius,
    fixedRayEnd,
    movableRayEnd,
    arcStart,
    arcEnd,
    softArcStart,
    softArcEnd,
    largeArcFlag,
    sweepFlag,
    arcPath,
    softArcPath,
    wedgePath,
  };
}
