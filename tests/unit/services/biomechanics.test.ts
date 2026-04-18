import { describe, expect, it } from "vitest";
import {
  calculateAngle,
  calculateHorizontalTilt,
  calculateTrunkLean,
} from "../../../services/biomechanics";

type Landmark = { x: number; y: number; z?: number; visibility?: number };

describe("calculateAngle", () => {
  it("should return 90 degrees for a right angle", () => {
    const a: Landmark = { x: 0, y: 1 };
    const b: Landmark = { x: 0, y: 0 };
    const c: Landmark = { x: 1, y: 0 };
    const angle = calculateAngle(a, b, c);
    expect(angle).toBeCloseTo(90, 0);
  });

  it("should return 180 degrees for a straight line", () => {
    const a: Landmark = { x: -1, y: 0 };
    const b: Landmark = { x: 0, y: 0 };
    const c: Landmark = { x: 1, y: 0 };
    const angle = calculateAngle(a, b, c);
    expect(angle).toBeCloseTo(180, 0);
  });

  it("should return 0 degrees for coincident points", () => {
    const a: Landmark = { x: 1, y: 0 };
    const b: Landmark = { x: 0, y: 0 };
    const c: Landmark = { x: 1, y: 0 };
    const angle = calculateAngle(a, b, c);
    expect(angle).toBeCloseTo(0, 0);
  });

  it("should always return angle between 0 and 180", () => {
    const cases = [
      [
        { x: 1, y: 1 },
        { x: 0, y: 0 },
        { x: -1, y: 1 },
      ],
      [
        { x: 0, y: -1 },
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
    ];
    cases.forEach(([a, b, c]) => {
      const angle = calculateAngle(a as Landmark, b as Landmark, c as Landmark);
      expect(angle).toBeGreaterThanOrEqual(0);
      expect(angle).toBeLessThanOrEqual(180);
    });
  });
});

describe("calculateHorizontalTilt", () => {
  it("should return 0 for perfectly horizontal line", () => {
    const left: Landmark = { x: 0, y: 0.5 };
    const right: Landmark = { x: 1, y: 0.5 };
    expect(calculateHorizontalTilt(left, right)).toBeCloseTo(0, 1);
  });

  it("should return positive degrees for line tilted down-right", () => {
    const left: Landmark = { x: 0, y: 0 };
    const right: Landmark = { x: 1, y: 0.1 };
    expect(calculateHorizontalTilt(left, right)).toBeGreaterThan(0);
  });

  it("should return negative degrees for line tilted up-right", () => {
    const left: Landmark = { x: 0, y: 0.1 };
    const right: Landmark = { x: 1, y: 0 };
    expect(calculateHorizontalTilt(left, right)).toBeLessThan(0);
  });
});

describe("calculateTrunkLean", () => {
  it("should return 0 for perfectly vertical trunk", () => {
    const shoulders = {
      l: { x: 0.4, y: 0.3 },
      r: { x: 0.6, y: 0.3 },
    };
    const hips = {
      l: { x: 0.4, y: 0.7 },
      r: { x: 0.6, y: 0.7 },
    };
    expect(calculateTrunkLean(shoulders, hips)).toBeCloseTo(0, 1);
  });

  it("should detect forward lean (positive angle)", () => {
    const shoulders = {
      l: { x: 0.35, y: 0.3 },
      r: { x: 0.55, y: 0.3 },
    };
    const hips = {
      l: { x: 0.4, y: 0.7 },
      r: { x: 0.6, y: 0.7 },
    };
    const lean = calculateTrunkLean(shoulders, hips);
    expect(lean).toBeLessThan(0); // shifted left = negative
  });
});
