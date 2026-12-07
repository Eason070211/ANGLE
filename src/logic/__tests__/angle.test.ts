import { describe, expect, it } from 'vitest';
import {
  getAngleGeometry,
  normalizeAngle,
  polarPoint,
  SVG_VIEWBOX,
} from '../angle';

const EDGE_ANGLES = [5, 45, 90, 135, 180, 225, 270, 315, 354];

describe('angle geometry', () => {
  it.each(EDGE_ANGLES)('draws the measured %i° angle', (angle) => {
    const geometry = getAngleGeometry(angle);
    const expectedEnd = polarPoint(geometry.cx, geometry.cy, geometry.arcRadius, angle);
    const expectedRayEnd = polarPoint(geometry.cx, geometry.cy, geometry.rayLength, angle);

    expect(geometry.arcEnd).toEqual(expectedEnd);
    expect(geometry.movableRayEnd).toEqual(expectedRayEnd);
    expect(geometry.arcPath).toContain(
      `A ${geometry.arcRadius} ${geometry.arcRadius} 0 ${angle > 180 ? 1 : 0} 0`,
    );
    expect(geometry.wedgePath.endsWith('Z')).toBe(true);
  });

  it('keeps the fixed arm pointing right', () => {
    const geometry = getAngleGeometry(354);
    expect(geometry.fixedRayEnd.x).toBeGreaterThan(geometry.cx);
    expect(geometry.fixedRayEnd.y).toBeCloseTo(geometry.cy, 5);
  });

  it('uses the large-arc flag for reflex angles only', () => {
    expect(getAngleGeometry(180).largeArcFlag).toBe(0);
    expect(getAngleGeometry(181).largeArcFlag).toBe(1);
    expect(getAngleGeometry(354).largeArcFlag).toBe(1);
    expect(getAngleGeometry(5).largeArcFlag).toBe(0);
  });

  it('sweeps counter-clockwise in mathematical coordinates', () => {
    const right = getAngleGeometry(90);
    expect(right.arcEnd.x).toBeCloseTo(right.cx, 5);
    expect(right.arcEnd.y).toBeLessThan(right.cy);

    const down = getAngleGeometry(270);
    expect(down.movableRayEnd.x).toBeCloseTo(down.cx, 5);
    expect(down.movableRayEnd.y).toBeGreaterThan(down.cy);

    expect(right.sweepFlag).toBe(0);
  });

  it('fits the whole illustration inside the viewBox', () => {
    const [, , width, height] = SVG_VIEWBOX.split(' ').map(Number);
    for (const angle of EDGE_ANGLES) {
      const geometry = getAngleGeometry(angle);
      for (const point of [geometry.fixedRayEnd, geometry.movableRayEnd]) {
        expect(point.x).toBeGreaterThan(0);
        expect(point.x).toBeLessThan(width);
        expect(point.y).toBeGreaterThan(0);
        expect(point.y).toBeLessThan(height);
      }
    }
  });

  it('normalizes negative and full turns', () => {
    expect(normalizeAngle(-90)).toBe(270);
    expect(normalizeAngle(360)).toBe(0);
    expect(normalizeAngle(365)).toBe(5);
  });
});
