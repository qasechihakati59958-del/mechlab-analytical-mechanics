/**
 * 通用四阶龙格-库塔（RK4）常微分方程数值求解器
 * 适用于分析力学中的非线性拉格朗日动力学（双摆、旋转圆环、球面摆、非定常约束等）
 */

export type DerivativeFn = (t: number, y: readonly number[]) => number[];

/** 单步标准四阶龙格-库塔积分 */
export function rk4Step(
  f: DerivativeFn,
  t: number,
  y: readonly number[],
  dt: number
): number[] {
  const n = y.length;
  const k1 = f(t, y);

  const y2 = new Array<number>(n);
  for (let i = 0; i < n; i++) y2[i] = y[i] + 0.5 * dt * k1[i];
  const k2 = f(t + 0.5 * dt, y2);

  const y3 = new Array<number>(n);
  for (let i = 0; i < n; i++) y3[i] = y[i] + 0.5 * dt * k2[i];
  const k3 = f(t + 0.5 * dt, y3);

  const y4 = new Array<number>(n);
  for (let i = 0; i < n; i++) y4[i] = y[i] + dt * k3[i];
  const k4 = f(t + dt, y4);

  const yNext = new Array<number>(n);
  const dt6 = dt / 6;
  for (let i = 0; i < n; i++) {
    yNext[i] = y[i] + dt6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return yNext;
}

/** 子步细分 RK4 推进，用于刚性或混沌系统保持高精度 */
export function rk4Substep(
  f: DerivativeFn,
  t: number,
  y: readonly number[],
  dtTotal: number,
  substeps = 8
): { t: number; y: number[] } {
  const h = dtTotal / substeps;
  let currT = t;
  let currY = Array.from(y);
  for (let s = 0; s < substeps; s++) {
    currY = rk4Step(f, currT, currY, h);
    currT += h;
  }
  return { t: currT, y: currY };
}

export interface TrajectoryPoint {
  t: number;
  y: number[];
}

/** 固定步长完整轨迹积分 */
export function rk4Integrate(
  f: DerivativeFn,
  t0: number,
  y0: readonly number[],
  dt: number,
  steps: number
): TrajectoryPoint[] {
  const out: TrajectoryPoint[] = new Array(steps + 1);
  let t = t0;
  let y = Array.from(y0);
  out[0] = { t, y };
  for (let i = 1; i <= steps; i++) {
    y = rk4Step(f, t, y, dt);
    t += dt;
    out[i] = { t, y };
  }
  return out;
}

export interface EventStepResult {
  t: number;
  y: number[];
  triggered: boolean;
  eventTime?: number;
  eventState?: number[];
}

/**
 * 带过零事件检测（二分定位）的 RK4 单步推进
 * 用于精确捕获单面约束脱离瞬间（如支持力 N(θ) 由正变负的瞬间）
 */
export function rk4StepWithEvent(
  f: DerivativeFn,
  t: number,
  y: readonly number[],
  dt: number,
  eventFn: (t: number, y: readonly number[]) => number
): EventStepResult {
  const v0 = eventFn(t, y);
  if (v0 <= 0) {
    const y0 = Array.from(y);
    return {
      t,
      y: y0,
      triggered: true,
      eventTime: t,
      eventState: y0,
    };
  }
  const yNext = rk4Step(f, t, y, dt);
  const v1 = eventFn(t + dt, yNext);

  if (v0 > 0 && v1 <= 0) {
    let lo = 0;
    let hi = dt;
    let yEvent = yNext;
    for (let iter = 0; iter < 24; iter++) {
      const mid = 0.5 * (lo + hi);
      const yMid = rk4Step(f, t, y, mid);
      const vMid = eventFn(t + mid, yMid);
      if (vMid > 0) {
        lo = mid;
      } else {
        hi = mid;
        yEvent = yMid;
      }
    }
    return {
      t: t + hi,
      y: yEvent,
      triggered: true,
      eventTime: t + hi,
      eventState: yEvent,
    };
  }

  return { t: t + dt, y: yNext, triggered: false };
}

/**
 * 复化辛普森求积公式（4阶精度），用于计算 §5.7 哈密顿作用量泛函 S[ε] = ∫ L dt
 */
export function simpsonIntegrate(
  fn: (t: number) => number,
  a: number,
  b: number,
  intervals = 200
): number {
  const raw = Math.max(2, Math.floor(intervals));
  const n = raw % 2 === 0 ? raw : raw + 1;
  const h = (b - a) / n;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * fn(x);
  }
  return (sum * h) / 3;
}
