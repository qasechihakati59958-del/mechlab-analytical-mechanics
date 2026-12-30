/**
 * 分析力学公共数值工具：线性方程组求解、2×2/3×3 广义特征值分解（小振动简正频率与简正模式）
 */

/** 带部分主元的高斯消元法求解 A x = b */
export function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-12) {
      throw new Error('Singular matrix in linear solver');
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

export interface NormalMode2D {
  omega1: number;
  omega2: number;
  /** M-正交归一化的特征向量 v1, v2（满足 v_i^T M v_j = δ_ij） */
  v1: [number, number];
  v2: [number, number];
}

/**
 * 求解二自由度对称广义特征值问题 K a = ω² M a（M = diag(m1, m2)）
 */
export function solve2DNormalModes(
  k11: number,
  k12: number,
  k22: number,
  m1: number,
  m2: number
): NormalMode2D {
  const a11 = k11 / m1;
  const a22 = k22 / m2;
  const a12 = k12 / Math.sqrt(m1 * m2);

  const trace = a11 + a22;
  const diff = a11 - a22;
  const disc = Math.sqrt(diff * diff + 4 * a12 * a12);

  const rawLam1 = 0.5 * (trace - disc);
  const rawLam2 = 0.5 * (trace + disc);

  // 退化脱耦特例（两振子固有频率完全相同且无耦合 k12=0）：直接返回正交的对称/反对称归一模
  if (Math.abs(a12) <= 1e-10 && Math.abs(a11 - a22) <= 1e-10) {
    return {
      omega1: Math.sqrt(Math.max(0, rawLam1)),
      omega2: Math.sqrt(Math.max(0, rawLam2)),
      v1: [Math.SQRT1_2 / Math.sqrt(m1), Math.SQRT1_2 / Math.sqrt(m2)],
      v2: [Math.SQRT1_2 / Math.sqrt(m1), -Math.SQRT1_2 / Math.sqrt(m2)],
    };
  }

  const getVec = (lam: number, fallbackSign: number): [number, number] => {
    let u1: number;
    let u2: number;
    if (Math.abs(a12) > 1e-10) {
      u1 = a12;
      u2 = lam - a11;
    } else if (Math.abs(lam - a11) < Math.abs(lam - a22)) {
      u1 = 1;
      u2 = 0;
    } else {
      u1 = 0;
      u2 = fallbackSign;
    }
    const normU = Math.hypot(u1, u2) || 1;
    u1 /= normU;
    u2 /= normU;
    // 确保第一分量为正（习惯符号）
    if (u1 < -1e-9 || (Math.abs(u1) <= 1e-9 && u2 < 0)) {
      u1 = -u1;
      u2 = -u2;
    }
    return [u1 / Math.sqrt(m1), u2 / Math.sqrt(m2)];
  };

  return {
    omega1: Math.sqrt(Math.max(0, rawLam1)),
    omega2: Math.sqrt(Math.max(0, rawLam2)),
    v1: getVec(rawLam1, 1),
    v2: getVec(rawLam2, -1),
  };
}

/** 格式化数字为干净的定宽小数，彻底避免出现 "-0.00" */
export function fmt(val: number, digits = 2): string {
  const cleaned = Math.abs(val) < 0.5 * Math.pow(10, -digits) ? 0 : val;
  return cleaned.toFixed(digits);
}
