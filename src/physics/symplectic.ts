/**
 * 辛几何积分器（Symplectic Integrators）
 * 用于 §5.5 哈密顿正则方程的长期演化，严格保持相空间辛 2-形式 dq ∧ dp 守恒，
 * 避免传统显式积分器的长期能量漂移（Secular Energy Drift）。
 */

export type GradientFn1D = (x: number) => number;
export type GradientFnND = (x: readonly number[]) => number[];

export interface PhasePoint1D {
  q: number;
  p: number;
}

/**
 * 二阶 Störmer-Verlet（Velocity Verlet）辛积分（一维可分哈密顿量 H = T(p) + V(q)）
 * 正则方程：q̇ = ∂T/∂p = dTdp(p),  ṗ = -∂V/∂q = -dVdq(q)
 */
export function verletStep1D(
  dVdq: GradientFn1D,
  dTdp: GradientFn1D,
  q: number,
  p: number,
  dt: number
): PhasePoint1D {
  const pHalf = p - 0.5 * dt * dVdq(q);
  const qNext = q + dt * dTdp(pHalf);
  const pNext = pHalf - 0.5 * dt * dVdq(qNext);
  return { q: qNext, p: pNext };
}

// 四阶 Yoshida 辛积分系数
const CBRT_2 = Math.cbrt(2);
const W1 = 1 / (2 - CBRT_2);
const W0 = -CBRT_2 / (2 - CBRT_2);
const C1 = 0.5 * W1;
const C2 = 0.5 * (W0 + W1);
const C3 = C2;
const C4 = C1;
const D1 = W1;
const D2 = W0;
const D3 = W1;

/**
 * 四阶 Yoshida 辛积分器（1D 可分哈密顿系统）
 * 局部截断误差 O(dt^5)，全局能量误差长期有界 O(dt^4) 且无漂移。
 */
export function yoshida4Step1D(
  dVdq: GradientFn1D,
  dTdp: GradientFn1D,
  q: number,
  p: number,
  dt: number
): PhasePoint1D {
  let qq = q + C1 * dt * dTdp(p);
  let pp = p - D1 * dt * dVdq(qq);
  qq = qq + C2 * dt * dTdp(pp);
  pp = pp - D2 * dt * dVdq(qq);
  qq = qq + C3 * dt * dTdp(pp);
  pp = pp - D3 * dt * dVdq(qq);
  qq = qq + C4 * dt * dTdp(pp);
  return { q: qq, p: pp };
}

/**
 * 四阶 Yoshida 辛积分器（多自由度可分哈密顿系统 H(q,p) = T(p) + V(q)）
 */
export function yoshida4StepND(
  gradV: GradientFnND,
  gradT: GradientFnND,
  q: readonly number[],
  p: readonly number[],
  dt: number
): { q: number[]; p: number[] } {
  const n = q.length;
  const qq = Array.from(q);
  const pp = Array.from(p);

  const drift = (c: number) => {
    const vel = gradT(pp);
    for (let i = 0; i < n; i++) qq[i] += c * dt * vel[i];
  };
  const kick = (d: number) => {
    const force = gradV(qq);
    for (let i = 0; i < n; i++) pp[i] -= d * dt * force[i];
  };

  drift(C1);
  kick(D1);
  drift(C2);
  kick(D2);
  drift(C3);
  kick(D3);
  drift(C4);

  return { q: qq, p: pp };
}

/** 使用辛积分器生成完整相轨线 */
export function symplecticOrbit1D(
  dVdq: GradientFn1D,
  dTdp: GradientFn1D,
  q0: number,
  p0: number,
  dt: number,
  steps: number,
  method: 'verlet' | 'yoshida4' = 'yoshida4'
): PhasePoint1D[] {
  const pts: PhasePoint1D[] = new Array(steps + 1);
  let curr: PhasePoint1D = { q: q0, p: p0 };
  pts[0] = curr;
  const stepper = method === 'yoshida4' ? yoshida4Step1D : verletStep1D;
  for (let i = 1; i <= steps; i++) {
    curr = stepper(dVdq, dTdp, curr.q, curr.p, dt);
    pts[i] = curr;
  }
  return pts;
}
