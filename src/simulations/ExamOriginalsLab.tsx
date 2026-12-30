import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
  ToggleChip,
} from '../components/interactive/InteractiveCard';
import { YOUYUAN_FONT_FAMILY } from '../components/interactive/Canvas2D';

export type ExamLabTab = 'rigid' | 'rod' | 'paraboloid';

interface ExamOriginalsLabProps {
  initialTab?: ExamLabTab;
  activeTabOverride?: { nonce: number; tab: ExamLabTab } | null;
}

const TABS: { id: ExamLabTab; label: string }[] = [
  { id: 'rigid', label: '作业 1 · 欧拉角与惯量张量' },
  { id: 'rod', label: '作业 2 · 圆锥细棒与钉墙直棒' },
  { id: 'paraboloid', label: '作业 3/4 · 旋转抛物面与带电双摆' },
];

const CHARGED_LD_RATIO = 0.65;

const fmtCoord = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);

/** 求解异号电荷双单摆静力平衡角方程：tan(α) * (1 - 2*(l/d)*sin(α))^2 = ε（弱库仑与有限偏角均精确） */
function solveChargedEqAlpha(eps: number, ldRatio = CHARGED_LD_RATIO): number {
  if (eps <= 0) return 0;
  let lo = 0;
  let hi = 0.265;
  for (let i = 0; i < 24; i++) {
    const mid = 0.5 * (lo + hi);
    const f = Math.tan(mid) * Math.pow(Math.max(0.05, 1 - 2 * ldRatio * Math.sin(mid)), 2);
    if (f < eps) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/** 计算异号电荷双单摆在平衡角 α 处的精确有限偏角简正频率比 ω₁/ω₀, ω₂/ω₀ */
function solveChargedModeRatios(eps: number, ldRatio = CHARGED_LD_RATIO) {
  const alphaEq = solveChargedEqAlpha(eps, ldRatio);
  const cosA = Math.cos(alphaEq);
  const sinA = Math.sin(alphaEq);
  const r0 = Math.max(0.15, 1 - 2 * ldRatio * sinA);
  const r0Cube = r0 * r0 * r0;
  const w1Sq = Math.max(0.05, cosA + (eps * sinA) / r0Cube);
  const w2Sq = Math.max(0.05, 1 / cosA - (4 * eps * ldRatio * cosA * cosA) / r0Cube);
  return {
    alphaEq,
    w1Ratio: Math.sqrt(w1Sq),
    w2Ratio: Math.sqrt(w2Sq),
  };
}

/** 高 DPI（最高 3x Retina）精准像素对齐，使用缓存尺寸避免每帧强制回流 */
function setupCanvas(canvas: HTMLCanvasElement, cached?: { width: number; height: number }) {
  const width = Math.max(220, cached?.width || canvas.clientWidth || 300);
  const height = Math.max(200, cached?.height || canvas.clientHeight || 230);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const targetW = Math.max(1, Math.round(width * dpr));
  const targetH = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(targetW / width, 0, 0, targetH / height, 0, 0);
  return { ctx, width, height };
}

/** 带白底描边光晕的锐利文字标注，避免与坐标轴/虚线重叠糊成一团 */
function drawHaloText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  font = `600 11px ${YOUYUAN_FONT_FAMILY}`,
  align: CanvasTextAlign = 'left'
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = 'rgba(250, 251, 253, 0.94)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** 绘制统一衬线斜体下标的单位基矢标签（避免缺 Unicode 下标字形） */
function drawSubAxisLabel(
  ctx: CanvasRenderingContext2D,
  base: string,
  sub: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'center'
) {
  ctx.save();
  const baseFont = `italic 700 12.5px Georgia, "Times New Roman", serif`;
  const subFont = `italic 700 9px Georgia, "Times New Roman", serif`;
  ctx.font = baseFont;
  const bw = ctx.measureText(base).width;
  ctx.font = subFont;
  const sw = ctx.measureText(sub).width;
  const totalW = bw + sw;
  const startX = align === 'center' ? x - totalW * 0.5 : align === 'right' ? x - totalW : x;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = 'rgba(250, 251, 253, 0.95)';

  ctx.font = baseFont;
  ctx.strokeText(base, startX, y);
  ctx.fillStyle = color;
  ctx.fillText(base, startX, y);

  ctx.font = subFont;
  ctx.strokeText(sub, startX + bw - 0.5, y + 4);
  ctx.fillText(sub, startX + bw - 0.5, y + 4);
  ctx.restore();
}

/** 绘制带 3D 高光渐变的小球 */
function drawShadedSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  baseHex: string,
  highlightHex = '#FFFFFF'
) {
  ctx.save();
  const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.1, x, y, r);
  grad.addColorStop(0, highlightHex);
  grad.addColorStop(0.32, baseHex);
  grad.addColorStop(1, '#0F172A');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export const ExamOriginalsLab: React.FC<ExamOriginalsLabProps> = ({
  initialTab = 'rigid',
  activeTabOverride,
}) => {
  const [tab, setTab] = useState<ExamLabTab>(initialTab);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  // Tab 1: Rigid body (HW1-2 & HW1-3)
  const [phiDot, setPhiDot] = useState(4.0);
  const [eulerThetaDeg, setEulerThetaDeg] = useState(60);
  const [psiDot, setPsiDot] = useState(-2.0);
  const [axisAngleDeg, setAxisAngleDeg] = useState(45);

  // Tab 2: Rod (HW2-1.8/1.13 & HW2-1.9)
  const [coneThetaDeg, setConeThetaDeg] = useState(45);
  const [rodRatio, setRodRatio] = useState(0.28); // d / l
  const [rodCase, setRodCase] = useState<'uniform' | 'tip'>('uniform');
  const [rodViewThetaDeg, setRodViewThetaDeg] = useState(55);

  // Tab 3: Paraboloid (HW3-1.25) & Charged Pendulums (HW4-2.8)
  const [parabMode, setParabMode] = useState<'surface' | 'wire'>('surface');
  const [omegaRatio, setOmegaRatio] = useState(1.0); // omega / sqrt(g/p)
  const [coulombEps, setCoulombEps] = useState(0.06); // kappa / (m g d^2)
  const [pendMode, setPendMode] = useState<'antisym' | 'sym' | 'mix'>('antisym');

  // 保证直棒在几何上始终能搭到光滑钉子（l sinθ > d）
  const rodDegMin = Math.max(
    25,
    Math.ceil((Math.asin(Math.min(0.95, rodRatio)) * 180) / Math.PI) + 2
  );

  useEffect(() => {
    if (rodViewThetaDeg < rodDegMin) {
      setRodViewThetaDeg(rodDegMin);
    }
  }, [rodDegMin, rodViewThetaDeg]);

  useEffect(() => {
    if (activeTabOverride) {
      setTab(activeTabOverride.tab);
    }
  }, [activeTabOverride]);

  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftReadoutRef = useRef<HTMLSpanElement | null>(null);
  const rightReadoutRef = useRef<HTMLSpanElement | null>(null);
  const leftSizeRef = useRef({ width: 0, height: 0 });
  const rightSizeRef = useRef({ width: 0, height: 0 });
  const lastReadoutRef = useRef({ left: '', right: '' });

  const simRef = useRef({
    t: 0,
    resetSeq: 0,
    psi: Math.PI / 2,
    rYaw: 0.66,
    conePhi: 0,
    pendPhi1: 0,
    pendPhi2: 0,
    R: 1.18,
    Rd: 0,
    phi: 0,
    Lz: Math.sqrt(9.8),
  });

  const paramsRef = useRef({
    tab,
    playing,
    speed,
    phiDot,
    eulerThetaDeg,
    psiDot,
    axisAngleDeg,
    coneThetaDeg,
    rodRatio,
    rodCase,
    rodViewThetaDeg,
    rodDegMin,
    parabMode,
    omegaRatio,
    coulombEps,
    pendMode,
  });
  paramsRef.current = {
    tab,
    playing,
    speed,
    phiDot,
    eulerThetaDeg,
    psiDot,
    axisAngleDeg,
    coneThetaDeg,
    rodRatio,
    rodCase,
    rodViewThetaDeg,
    rodDegMin,
    parabMode,
    omegaRatio,
    coulombEps,
    pendMode,
  };

  const resetSim = () => {
    const wc = Math.sqrt(9.8);
    const omega0 = paramsRef.current.omegaRatio * wc;
    simRef.current = {
      t: 0,
      resetSeq: simRef.current.resetSeq + 1,
      psi: Math.PI / 2,
      rYaw: 0.66,
      conePhi: 0,
      pendPhi1: 0,
      pendPhi2: 0,
      R: 1.18,
      Rd: 0,
      phi: 0,
      Lz: omega0,
    };
  };

  useEffect(() => {
    if (tab === 'paraboloid') {
      resetSim();
    }
  }, [tab, parabMode, omegaRatio]);

  useEffect(() => {
    const leftEl = leftCanvasRef.current;
    const rightEl = rightCanvasRef.current;
    if (!leftEl || !rightEl) return;
    leftSizeRef.current = { width: leftEl.clientWidth, height: leftEl.clientHeight };
    rightSizeRef.current = { width: rightEl.clientWidth, height: rightEl.clientHeight };
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (entry.target === leftEl && w > 0 && h > 0) leftSizeRef.current = { width: w, height: h };
        if (entry.target === rightEl && w > 0 && h > 0) rightSizeRef.current = { width: w, height: h };
      }
    });
    observer.observe(leftEl);
    observer.observe(rightEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastDrawKey = '';

    const setReadout = (side: 'left' | 'right', text: string) => {
      if (lastReadoutRef.current[side] === text) return;
      lastReadoutRef.current[side] = text;
      const el = side === 'left' ? leftReadoutRef.current : rightReadoutRef.current;
      if (el) el.textContent = text;
    };

    // 右手系等轴测投影：+x1 向右，+y1 指向屏幕内侧（更高 sy），+z 竖直向上（e_x × e_y = +e_z）
    const proj3D = (
      x: number,
      y: number,
      z: number,
      cx: number,
      cy: number,
      sc: number,
      yaw = 0.62,
      pitch = 0.44
    ) => {
      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const x1 = x * cyw - y * syw;
      const y1 = x * syw + y * cyw;
      return {
        sx: cx + x1 * sc,
        sy: cy - (z * Math.cos(pitch) + y1 * Math.sin(pitch)) * sc,
        depth: y1,
      };
    };

    const drawArrow = (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      width = 2.2,
      halo = false
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1.5) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x2, y2, Math.max(1.8, width * 0.9), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
      const ux = dx / len;
      const uy = dy / len;
      const ah = Math.min(Math.max(7, width * 3.0), len * 0.52);
      const shaftEndX = x2 - ux * ah * 0.65;
      const shaftEndY = y2 - uy * ah * 0.65;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (halo) {
        ctx.strokeStyle = 'rgba(250, 251, 253, 0.88)';
        ctx.lineWidth = width + 2.8;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(shaftEndX, shaftEndY);
        ctx.stroke();
      }
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(shaftEndX, shaftEndY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - ux * ah - uy * ah * 0.45, y2 - uy * ah + ux * ah * 0.45);
      ctx.lineTo(x2 - ux * ah + uy * ah * 0.45, y2 - uy * ah - ux * ah * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const rawDt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;
      const s = simRef.current;
      const h = rawDt * p.speed;

      if (p.playing) {
        s.t += h;
        if (p.tab === 'rigid') {
          s.psi += p.psiDot * h;
          s.rYaw += 0.12 * h;
        } else if (p.tab === 'rod') {
          const coneTheta = (p.coneThetaDeg * Math.PI) / 180;
          const coneOmega = Math.sqrt((3 * 9.8) / (2 * 1.2 * Math.cos(coneTheta)));
          s.conePhi += coneOmega * h;
        } else if (p.tab === 'paraboloid') {
          const g = 9.8;
          const wc = Math.sqrt(g);
          const omega = p.omegaRatio * wc;
          const sh = h / 4;
          const phidOf = (R: number) => {
            const safeR = Math.max(0.08, R);
            return p.parabMode === 'surface' ? s.Lz / (safeR * safeR) : omega;
          };
          const accel = (R: number, Rd: number) => {
            const safeR = Math.max(0.08, R);
            const phid = phidOf(safeR);
            return (-safeR * Rd * Rd + safeR * phid * phid - g * safeR) / (1 + safeR * safeR);
          };
          for (let i = 0; i < 4; i++) {
            const k1r = s.Rd;
            const k1v = accel(s.R, s.Rd);
            const k1p = phidOf(s.R);

            const r2 = s.R + 0.5 * sh * k1r;
            const k2r = s.Rd + 0.5 * sh * k1v;
            const k2v = accel(r2, k2r);
            const k2p = phidOf(r2);

            const r3 = s.R + 0.5 * sh * k2r;
            const k3r = s.Rd + 0.5 * sh * k2v;
            const k3v = accel(r3, k3r);
            const k3p = phidOf(r3);

            const r4 = s.R + sh * k3r;
            const k4r = s.Rd + sh * k3v;
            const k4v = accel(r4, k4r);
            const k4p = phidOf(r4);

            s.R += (sh / 6) * (k1r + 2 * k2r + 2 * k3r + k4r);
            s.Rd += (sh / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
            s.phi += (sh / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
            if (s.R < 0.08) {
              s.R = 0.08;
              s.Rd = Math.abs(s.Rd) * 0.5;
            } else if (s.R > 1.85) {
              s.R = 1.85;
              s.Rd = -Math.abs(s.Rd) * 0.3;
            }
          }

          // 带电双单摆增量相位积分（拖动库仑比滑块不产生跳变）
          const { w1Ratio, w2Ratio } = solveChargedModeRatios(p.coulombEps, CHARGED_LD_RATIO);
          const w0 = 2.6;
          s.pendPhi1 += w0 * w1Ratio * h;
          s.pendPhi2 += w0 * w2Ratio * h;
        }
      }

      const drawKey = `${p.tab}|${p.phiDot}|${p.eulerThetaDeg}|${p.psiDot}|${p.axisAngleDeg}|${p.coneThetaDeg}|${p.rodRatio}|${p.rodCase}|${p.rodViewThetaDeg}|${p.parabMode}|${p.omegaRatio}|${p.coulombEps}|${p.pendMode}|${leftSizeRef.current.width}x${leftSizeRef.current.height}|${rightSizeRef.current.width}x${rightSizeRef.current.height}|${s.resetSeq}`;
      if (!p.playing && drawKey === lastDrawKey) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDrawKey = drawKey;

      const leftCanvas = leftCanvasRef.current;
      const rightCanvas = rightCanvasRef.current;
      if (leftCanvas && rightCanvas) {
        const L = setupCanvas(leftCanvas, leftSizeRef.current);
        const R = setupCanvas(rightCanvas, rightSizeRef.current);
        if (!L || !R) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        const lctx = L.ctx;
        const rctx = R.ctx;
        const lw = L.width;
        const lh = L.height;
        const rw = R.width;
        const rh = R.height;

        // 统一学术浅灰背景（与 Canvas2D 完全一致）
        lctx.fillStyle = '#FAFBFD';
        rctx.fillStyle = '#FAFBFD';
        lctx.fillRect(0, 0, lw, lh);
        rctx.fillRect(0, 0, rw, rh);

        if (p.tab === 'rigid') {
          const eulerTheta = (p.eulerThetaDeg * Math.PI) / 180;
          const wz = p.phiDot * Math.cos(eulerTheta) + p.psiDot;
          const wPerp = Math.abs(p.phiDot * Math.sin(eulerTheta));
          const axisRad = (p.axisAngleDeg * Math.PI) / 180;
          const IuCoeff = 18 + 5 * Math.sin(2 * axisRad);

          // ---- LEFT: HW1-2 本体系角速度矢量 ω(t) ----
          const lYaw = 0.62;
          const lPitch = 0.58;
          const cx = lw * 0.5;
          const cy = lh * 0.54;
          const maxExtent = Math.max(4.4, Math.hypot(wPerp, wz) + 0.65);
          const sc = Math.min((lw - 56) / (2.15 * maxExtent), (lh - 46) / (2.0 * maxExtent));
          const drawL3 = (x: number, y: number, z: number) => proj3D(x, y, z, cx, cy, sc, lYaw, lPitch);

          const axisLen = Math.max(3.8, wPerp + 0.6);
          const axisZLen = Math.max(3.2, Math.abs(wz) + 0.8);
          const negZLen = Math.max(axisZLen * 0.45, wz < 0 ? Math.abs(wz) + 0.5 : 0);

          // 本体 xy 参考平面圆盘
          lctx.save();
          lctx.fillStyle = 'rgba(79, 109, 154, 0.055)';
          lctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          lctx.lineWidth = 1;
          lctx.beginPath();
          for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const pt = drawL3(axisLen * 0.92 * Math.cos(a), axisLen * 0.92 * Math.sin(a), 0);
            if (i === 0) lctx.moveTo(pt.sx, pt.sy);
            else lctx.lineTo(pt.sx, pt.sy);
          }
          lctx.closePath();
          lctx.fill();
          lctx.stroke();
          lctx.restore();

          // 坐标轴
          const pO = drawL3(0, 0, 0);
          const pX = drawL3(axisLen, 0, 0);
          const pY = drawL3(0, axisLen, 0);
          const pZ = drawL3(0, 0, axisZLen);
          const pZNeg = drawL3(0, 0, -negZLen);
          lctx.save();
          lctx.strokeStyle = '#CBD5E1';
          lctx.setLineDash([3, 3]);
          lctx.lineWidth = 1;
          lctx.beginPath();
          lctx.moveTo(pO.sx, pO.sy);
          lctx.lineTo(pZNeg.sx, pZNeg.sy);
          lctx.stroke();
          lctx.restore();

          drawArrow(lctx, pO.sx, pO.sy, pX.sx, pX.sy, '#94A3B8', 1.5);
          drawArrow(lctx, pO.sx, pO.sy, pY.sx, pY.sy, '#94A3B8', 1.5);
          drawSubAxisLabel(lctx, 'e', 'x', Math.min(lw - 14, pX.sx + 10), pX.sy + 2, '#475569', 'center');
          drawSubAxisLabel(lctx, 'e', 'y', Math.max(14, pY.sx - 10), pY.sy + 2, '#475569', 'center');

          // ω 轨迹圆（若 ωz≠0 则连出本体圆锥母线轮廓）
          if (Math.abs(wz) > 0.08 && wPerp > 0.1) {
            lctx.save();
            lctx.strokeStyle = 'rgba(217, 155, 38, 0.25)';
            lctx.lineWidth = 1;
            for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
              const rim = drawL3(wPerp * Math.cos(ang), wPerp * Math.sin(ang), wz);
              lctx.beginPath();
              lctx.moveTo(pO.sx, pO.sy);
              lctx.lineTo(rim.sx, rim.sy);
              lctx.stroke();
            }
            lctx.restore();
          }

          lctx.save();
          lctx.strokeStyle = Math.abs(wz) < 0.05 ? '#0D9488' : '#D99B26';
          lctx.lineWidth = 1.9;
          lctx.setLineDash([5, 3.5]);
          lctx.beginPath();
          for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const pt = drawL3(wPerp * Math.cos(a), wPerp * Math.sin(a), wz);
            if (i === 0) lctx.moveTo(pt.sx, pt.sy);
            else lctx.lineTo(pt.sx, pt.sy);
          }
          lctx.stroke();
          lctx.restore();

          const wx = p.phiDot * Math.sin(eulerTheta) * Math.sin(s.psi);
          const wy = p.phiDot * Math.sin(eulerTheta) * Math.cos(s.psi);
          const pW = drawL3(wx, wy, wz);
          const pWxy = drawL3(wx, wy, 0);
          const pCenter = drawL3(0, 0, wz);

          // xy 平面投影阴影线
          lctx.save();
          lctx.strokeStyle = 'rgba(30, 58, 95, 0.22)';
          lctx.lineWidth = 1.4;
          lctx.beginPath();
          lctx.moveTo(pO.sx, pO.sy);
          lctx.lineTo(pWxy.sx, pWxy.sy);
          lctx.stroke();
          if (Math.abs(wz) > 0.04) {
            lctx.strokeStyle = '#E11D48';
            lctx.lineWidth = 1.3;
            lctx.setLineDash([3, 3]);
            lctx.beginPath();
            lctx.moveTo(pW.sx, pW.sy);
            lctx.lineTo(pWxy.sx, pWxy.sy);
            lctx.stroke();
          }
          lctx.restore();

          const drawZAxis = () => {
            drawArrow(lctx, pO.sx, pO.sy, pZ.sx, pZ.sy, '#64748B', 1.6);
            drawSubAxisLabel(lctx, 'e', 'z', pZ.sx + 10, Math.max(14, pZ.sy - 2), '#334155', 'left');
          };
          const drawOmegaArrow = () => {
            drawArrow(lctx, pO.sx, pO.sy, pW.sx, pW.sy, '#1D4ED8', 2.8, true);
          };

          if (pW.depth > 0) {
            drawOmegaArrow();
            drawZAxis();
          } else {
            drawZAxis();
            drawOmegaArrow();
          }

          const rdx = pW.sx - pCenter.sx;
          const rdy = pW.sy - pCenter.sy;
          const rLen = Math.hypot(rdx, rdy);
          const lx = rLen > 2 ? pW.sx + (rdx / rLen) * 20 : pW.sx + 20;
          const ly = rLen > 2 ? pW.sy + (rdy / rLen) * 16 : pW.sy;
          drawHaloText(
            lctx,
            'ω(t)',
            Math.max(24, Math.min(lw - 24, lx)),
            Math.max(16, Math.min(lh - 16, ly)),
            '#1D4ED8',
            `italic 700 12px Georgia, "Times New Roman", serif`,
            'center'
          );

          setReadout(
            'left',
            `ω = (${fmtCoord(wx)}, ${fmtCoord(wy)}, ${fmtCoord(wz)}) rad/s${Math.abs(wz) < 0.05 ? ' · 贴合 xy 平面' : ''}`
          );

          // ---- RIGHT: HW1-3 三质点惯量张量与绕轴转动惯量 Iu ----
          const rcx = rw * 0.5;
          const rcy = rh * 0.62;
          const rsc = Math.min(rw, rh) * 0.24;
          const drawR3 = (x: number, y: number, z: number) => proj3D(x, y, z, rcx, rcy, rsc, s.rYaw, 0.43);
          const rO = drawR3(0, 0, 0);

          // xy 参考网格底座
          rctx.save();
          rctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
          rctx.lineWidth = 0.9;
          for (let g = -1; g <= 1; g++) {
            const a1 = drawR3(-1.3, g, 0);
            const a2 = drawR3(1.3, g, 0);
            rctx.beginPath();
            rctx.moveTo(a1.sx, a1.sy);
            rctx.lineTo(a2.sx, a2.sy);
            rctx.stroke();

            const b1 = drawR3(g, -1.3, 0);
            const b2 = drawR3(g, 1.3, 0);
            rctx.beginPath();
            rctx.moveTo(b1.sx, b1.sy);
            rctx.lineTo(b2.sx, b2.sy);
            rctx.stroke();
          }
          rctx.restore();

          // 坐标三轴与径向外推标签
          const rX = drawR3(1.68, 0, 0);
          const rY = drawR3(0, 1.68, 0);
          const rZ = drawR3(0, 0, 1.55);
          drawArrow(rctx, rO.sx, rO.sy, rX.sx, rX.sy, '#94A3B8', 1.3);
          drawArrow(rctx, rO.sx, rO.sy, rY.sx, rY.sy, '#94A3B8', 1.3);
          drawArrow(rctx, rO.sx, rO.sy, rZ.sx, rZ.sy, '#94A3B8', 1.3);
          const placeAxisOut = (pt: { sx: number; sy: number }, text: string) => {
            const adx = pt.sx - rO.sx;
            const ady = pt.sy - rO.sy;
            const alen = Math.hypot(adx, ady) || 1;
            drawHaloText(
              rctx,
              text,
              Math.max(12, Math.min(rw - 12, pt.sx + (adx / alen) * 11)),
              Math.max(12, Math.min(rh - 12, pt.sy + (ady / alen) * 11)),
              '#64748B',
              `italic 600 11.5px Georgia, "Times New Roman", serif`,
              'center'
            );
          };
          placeAxisOut(rX, 'x');
          placeAxisOut(rY, 'y');
          placeAxisOut(rZ, 'z');

          // 旋转轴 e_u(α)
          const ux = Math.cos(axisRad);
          const uy = Math.sin(axisRad);
          const pU1 = drawR3(-1.55 * ux, -1.55 * uy, 0);
          const pU2 = drawR3(1.72 * ux, 1.72 * uy, 0);
          drawArrow(rctx, pU1.sx, pU1.sy, pU2.sx, pU2.sy, '#D99B26', 2.6);

          // 三质点按深度排序绘制
          const massesRaw = [
            { x: 1, y: -1, z: 1, m: 4, label: '4m(a,-a,a)', col: '#4F6D9A', hi: '#BFDBFE' },
            { x: -1, y: 1, z: 1, m: 3, label: '3m(-a,a,a)', col: '#0D9488', hi: '#99F6E4' },
            { x: 1, y: 1, z: 1, m: 2, label: '2m(a,a,a)', col: '#E11D48', hi: '#FECDD3' },
          ].map((pt) => {
            const dot = pt.x * ux + pt.y * uy;
            return {
              ...pt,
              pos: drawR3(pt.x, pt.y, pt.z),
              shadow: drawR3(pt.x, pt.y, 0),
              foot: drawR3(dot * ux, dot * uy, 0),
            };
          });
          massesRaw.sort((a, b) => b.pos.depth - a.pos.depth);

          massesRaw.forEach((pt) => {
            rctx.save();
            rctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
            rctx.lineWidth = 1;
            rctx.setLineDash([2, 2.5]);
            rctx.beginPath();
            rctx.moveTo(pt.pos.sx, pt.pos.sy);
            rctx.lineTo(pt.shadow.sx, pt.shadow.sy);
            rctx.stroke();
            rctx.setLineDash([]);
            rctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
            rctx.beginPath();
            rctx.ellipse(pt.shadow.sx, pt.shadow.sy, 5, 2.3, 0, 0, Math.PI * 2);
            rctx.fill();

            rctx.strokeStyle = pt.col;
            rctx.lineWidth = 1.45;
            rctx.setLineDash([3.5, 3]);
            rctx.beginPath();
            rctx.moveTo(pt.foot.sx, pt.foot.sy);
            rctx.lineTo(pt.pos.sx, pt.pos.sy);
            rctx.stroke();
            rctx.setLineDash([]);
            rctx.fillStyle = '#D99B26';
            rctx.beginPath();
            rctx.arc(pt.foot.sx, pt.foot.sy, 2.6, 0, Math.PI * 2);
            rctx.fill();
            rctx.restore();

            drawShadedSphere(rctx, pt.pos.sx, pt.pos.sy, 5.2 + pt.m * 1.15, pt.col, pt.hi);
          });

          const labelFont = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
          rctx.save();
          rctx.font = labelFont;
          type LabelBox = { text: string; x: number; y: number; tw: number; col: string };
          const clampCenter = (x: number, tw: number) =>
            Math.max(tw * 0.5 + 8, Math.min(rw - tw * 0.5 - 8, x));

          const sortedByMass = [...massesRaw].sort((a, b) => a.m - b.m);
          const labelBoxes: LabelBox[] = sortedByMass.map((pt) => {
            const tw = rctx.measureText(pt.label).width;
            const sphereR = 5.2 + pt.m * 1.15;
            return {
              text: pt.label,
              x: clampCenter(pt.pos.sx, tw),
              y: Math.max(14, Math.min(rh - 14, pt.pos.sy - sphereR - 11)),
              tw,
              col: pt.col,
            };
          });
          const uText = `转轴 e_u(${p.axisAngleDeg}°)`;
          const uTw = rctx.measureText(uText).width;
          const uDx = pU2.sx - rO.sx;
          const uDy = pU2.sy - rO.sy;
          const uLen = Math.hypot(uDx, uDy) || 1;
          labelBoxes.push({
            text: uText,
            x: clampCenter(pU2.sx + (uDx / uLen) * 18, uTw),
            y: Math.max(14, Math.min(rh - 14, pU2.sy + (uDy / uLen) * 14)),
            tw: uTw,
            col: '#B45309',
          });
          rctx.restore();

          for (let iter = 0; iter < 4; iter++) {
            for (let i = 0; i < labelBoxes.length; i++) {
              for (let j = i + 1; j < labelBoxes.length; j++) {
                const a = labelBoxes[i];
                const b = labelBoxes[j];
                const overlapX = Math.abs(a.x - b.x) < (a.tw + b.tw) * 0.5 + 6;
                const dy = b.y - a.y;
                if (overlapX && Math.abs(dy) < 15) {
                  const push = (15 - Math.abs(dy)) * 0.45;
                  const dir = dy === 0 ? 1 : Math.sign(dy);
                  a.y = Math.max(14, Math.min(rh - 14, a.y - dir * push));
                  b.y = Math.max(14, Math.min(rh - 14, b.y + dir * push));
                }
              }
            }
          }
          labelBoxes.forEach((lb) => {
            drawHaloText(rctx, lb.text, lb.x, lb.y, lb.col, labelFont, 'center');
          });

          setReadout(
            'right',
            `I_u(${p.axisAngleDeg}°) = (18 + 5·sin2α) ma² = ${IuCoeff.toFixed(2)} ma²`
          );
        } else if (p.tab === 'rod') {
          const coneTheta = (p.coneThetaDeg * Math.PI) / 180;
          const coneOmega = Math.sqrt((3 * 9.8) / (2 * 1.2 * Math.cos(coneTheta)));
          const conePeriod = (2 * Math.PI) / coneOmega;
          const sin3Target = p.rodCase === 'uniform' ? Math.min(0.98, 2 * p.rodRatio) : Math.min(0.98, p.rodRatio);
          const rodEqThetaDeg = (Math.asin(Math.cbrt(sin3Target)) * 180) / Math.PI;

          // ---- LEFT: HW2-1.8/1.13 均匀细直棒圆锥摆 ----
          const ox = lw * 0.5;
          const oy = lh * 0.14;
          const rodPx = Math.min((lw * 0.42) / Math.max(0.45, Math.sin(coneTheta)), lh * 0.66);
          const phi = s.conePhi;
          const ellRx = rodPx * Math.sin(coneTheta);
          const ellRy = ellRx * 0.24;
          const baseY = oy + rodPx * Math.cos(coneTheta);
          const tipX = ox + ellRx * Math.cos(phi);
          const tipY = baseY + ellRy * Math.sin(phi);

          // 半透明圆锥扫掠体阴影
          lctx.save();
          const coneGrad = lctx.createLinearGradient(ox - ellRx, oy, ox + ellRx, baseY);
          coneGrad.addColorStop(0, 'rgba(79, 109, 154, 0.04)');
          coneGrad.addColorStop(0.5, 'rgba(79, 109, 154, 0.09)');
          coneGrad.addColorStop(1, 'rgba(79, 109, 154, 0.04)');
          lctx.fillStyle = coneGrad;
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(ox - ellRx, baseY);
          lctx.ellipse(ox, baseY, ellRx, ellRy, 0, Math.PI, 0, true);
          lctx.closePath();
          lctx.fill();

          // 竖直轴线
          lctx.strokeStyle = '#CBD5E1';
          lctx.lineWidth = 1.2;
          lctx.setLineDash([4, 3]);
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(ox, Math.min(lh - 14, oy + rodPx * 1.04));
          lctx.stroke();
          lctx.setLineDash([]);

          // 底部椭圆轨道
          lctx.strokeStyle = '#60A5FA';
          lctx.lineWidth = 1.6;
          lctx.beginPath();
          lctx.ellipse(ox, baseY, ellRx, ellRy, 0, 0, Math.PI * 2);
          lctx.stroke();

          // 顶部的 ω 旋转小弧 + 方向箭头
          const wEndAng = Math.PI * 1.45;
          const wRx = 16;
          const wRy = 5.5;
          lctx.strokeStyle = '#D99B26';
          lctx.lineWidth = 1.6;
          lctx.beginPath();
          lctx.ellipse(ox, oy + 14, wRx, wRy, 0, 0.2, wEndAng);
          lctx.stroke();
          const waX = ox + wRx * Math.cos(wEndAng);
          const waY = oy + 14 + wRy * Math.sin(wEndAng);
          const wtX = -wRx * Math.sin(wEndAng);
          const wtY = wRy * Math.cos(wEndAng);
          const wtL = Math.hypot(wtX, wtY) || 1;
          lctx.fillStyle = '#D99B26';
          lctx.beginPath();
          lctx.moveTo(waX + (wtX / wtL) * 4.5, waY + (wtY / wtL) * 4.5);
          lctx.lineTo(waX - (wtX / wtL) * 2.5 - (wtY / wtL) * 3.2, waY - (wtY / wtL) * 2.5 + (wtX / wtL) * 3.2);
          lctx.lineTo(waX - (wtX / wtL) * 2.5 + (wtY / wtL) * 3.2, waY - (wtY / wtL) * 2.5 - (wtX / wtL) * 3.2);
          lctx.closePath();
          lctx.fill();
          lctx.restore();
          drawHaloText(lctx, 'ω', ox + 22, oy + 14, '#B45309', `italic 700 11.5px Georgia, "Times New Roman", serif`, 'left');

          // 细直棒本体
          lctx.save();
          lctx.strokeStyle = '#0F172A';
          lctx.lineWidth = 5.4;
          lctx.lineCap = 'round';
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(tipX, tipY);
          lctx.stroke();
          lctx.strokeStyle = '#4F6D9A';
          lctx.lineWidth = 2.6;
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(tipX, tipY);
          lctx.stroke();
          lctx.restore();

          drawShadedSphere(lctx, ox, oy, 5, '#334155', '#CBD5E1');
          const comX = (ox + tipX) / 2;
          const comY = (oy + tipY) / 2;
          drawShadedSphere(lctx, comX, comY, 4.8, '#D99B26', '#FEF3C7');
          drawArrow(lctx, comX, comY, comX, comY + 36, '#E11D48', 2.2);
          const cfDx = 38 * Math.cos(phi);
          const cfDy = 38 * 0.24 * Math.sin(phi);
          const fX = ox + (tipX - ox) * 0.67;
          const fY = oy + (tipY - oy) * 0.67;
          drawArrow(lctx, fX, fY, fX + cfDx, fY + cfDy, '#0D9488', 2.2, true);

          drawHaloText(lctx, 'mg', comX + 10, comY + 30, '#E11D48', `italic 700 11px Georgia, "Times New Roman", serif`, 'left');
          const cfLabel = '离心惯性力 −dm·r̈';
          const cfFont = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
          lctx.save();
          lctx.font = cfFont;
          const cfTw = lctx.measureText(cfLabel).width;
          lctx.restore();
          const cfOutX = fX + cfDx + Math.cos(phi) * 14;
          const cfOutY = Math.max(18, Math.min(lh - 16, fY + cfDy * 0.5 - 14));
          drawHaloText(
            lctx,
            cfLabel,
            Math.max(cfTw * 0.5 + 8, Math.min(lw - cfTw * 0.5 - 8, cfOutX)),
            cfOutY,
            '#0F766E',
            cfFont,
            'center'
          );

          setReadout(
            'left',
            `l = 1.2 m · θ = ${p.coneThetaDeg}° · ω = ${coneOmega.toFixed(2)} rad/s · T = ${conePeriod.toFixed(2)} s`
          );

          // ---- RIGHT: HW2-1.9 钉墙光滑直棒 ----
          const degMin = p.rodDegMin;
          const degMax = 84;
          const clampedDeg = Math.max(degMin, Math.min(degMax, p.rodViewThetaDeg));
          const thRad = (clampedDeg * Math.PI) / 180;

          const wallX = rw * 0.12;
          const lPx = Math.min(rw * 0.36, rh * 0.56);
          const dPx = p.rodRatio * lPx;
          const dropPx = dPx / Math.tan(thRad);
          const nailY = Math.min(rh * 0.58, Math.max(rh * 0.38, rh - 22 - dropPx));
          const nailX = wallX + dPx;

          // 光滑竖直墙面 + 剖面斜线
          rctx.save();
          rctx.strokeStyle = '#334155';
          rctx.lineWidth = 2.6;
          rctx.beginPath();
          rctx.moveTo(wallX, 14);
          rctx.lineTo(wallX, rh - 14);
          rctx.stroke();
          rctx.strokeStyle = '#CBD5E1';
          rctx.lineWidth = 1;
          for (let hy = 18; hy < rh - 18; hy += 12) {
            rctx.beginPath();
            rctx.moveTo(wallX - 7, hy + 5);
            rctx.lineTo(wallX, hy);
            rctx.stroke();
          }
          rctx.restore();

          const aY = nailY + dropPx;
          const bX = wallX + lPx * Math.sin(thRad);
          const bY = aY - lPx * Math.cos(thRad);

          // 直棒本体
          rctx.save();
          rctx.strokeStyle = '#0F172A';
          rctx.lineWidth = 5;
          rctx.lineCap = 'round';
          rctx.beginPath();
          rctx.moveTo(wallX, aY);
          rctx.lineTo(bX, bY);
          rctx.stroke();
          rctx.strokeStyle = '#4F6D9A';
          rctx.lineWidth = 2.4;
          rctx.beginPath();
          rctx.moveTo(wallX, aY);
          rctx.lineTo(bX, bY);
          rctx.stroke();
          rctx.restore();

          // 钉子与重心 + 重力箭头
          drawShadedSphere(rctx, nailX, nailY, 5, '#D99B26', '#FEF3C7');
          drawHaloText(
            rctx,
            '钉(d,0)',
            Math.max(wallX + 26, nailX - 8),
            nailY - 18,
            '#B45309',
            `600 10.5px ${YOUYUAN_FONT_FAMILY}`,
            'center'
          );

          const wFrac = p.rodCase === 'uniform' ? 0.5 : 1.0;
          const wxPos = wallX + wFrac * (bX - wallX);
          const wyPos = aY + wFrac * (bY - aY);
          drawArrow(rctx, wxPos, wyPos, wxPos, wyPos + 30, '#E11D48', 2.0);
          drawShadedSphere(rctx, wxPos, wyPos, p.rodCase === 'tip' ? 6 : 4.8, '#E11D48', '#FECDD3');
          drawHaloText(rctx, p.rodCase === 'tip' ? 'Q' : 'mg', wxPos + 8, wyPos + 24, '#E11D48', `italic 700 10.5px Georgia, "Times New Roman", serif`, 'left');

          // 右侧势能曲线子图
          const gx0 = rw * 0.54;
          const gx1 = rw - 14;
          const gy0 = 22;
          const gy1 = rh - 24;
          rctx.save();
          rctx.fillStyle = '#FFFFFF';
          rctx.strokeStyle = '#E2E8F0';
          rctx.lineWidth = 1;
          rctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
          rctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
          rctx.restore();

          const sEff = p.rodCase === 'uniform' ? 0.5 : 1.0;
          const yFn = (deg: number) => {
            const rad = (deg * Math.PI) / 180;
            return -p.rodRatio / Math.tan(rad) + sEff * Math.cos(rad);
          };
          const samples: { d: number; y: number }[] = [];
          let yMin = Infinity;
          let yMax = -Infinity;
          for (let d = degMin; d <= degMax; d += 1) {
            const yv = yFn(d);
            samples.push({ d, y: yv });
            if (yv < yMin) yMin = yv;
            if (yv > yMax) yMax = yv;
          }
          const mapGX = (d: number) => gx0 + 6 + ((d - degMin) / Math.max(1, degMax - degMin)) * (gx1 - gx0 - 12);
          const mapGY = (yv: number) => gy1 - 10 - ((yv - yMin) / Math.max(0.05, yMax - yMin)) * (gy1 - gy0 - 50);

          rctx.save();
          rctx.strokeStyle = '#4F6D9A';
          rctx.lineWidth = 2.2;
          rctx.beginPath();
          samples.forEach((pt, idx) => {
            const px = mapGX(pt.d);
            const py = mapGY(pt.y);
            if (idx === 0) rctx.moveTo(px, py);
            else rctx.lineTo(px, py);
          });
          rctx.stroke();
          rctx.restore();

          if (rodEqThetaDeg >= degMin && rodEqThetaDeg <= degMax) {
            const ex = mapGX(rodEqThetaDeg);
            const ey = mapGY(yFn(rodEqThetaDeg));
            rctx.save();
            rctx.strokeStyle = 'rgba(13, 148, 136, 0.45)';
            rctx.setLineDash([3, 3]);
            rctx.beginPath();
            rctx.moveTo(ex, gy1);
            rctx.lineTo(ex, ey);
            rctx.stroke();
            rctx.restore();
            drawShadedSphere(rctx, ex, ey, 4.8, '#0D9488', '#CCFBF1');
            const peakLabelY = ex < gx0 + 78 ? ey + 14 : ey - 13;
            drawHaloText(rctx, `θ*=${rodEqThetaDeg.toFixed(1)}°`, Math.min(gx1 - 30, Math.max(gx0 + 30, ex)), peakLabelY, '#0F766E', `600 10px ${YOUYUAN_FONT_FAMILY}`, 'center');
          }

          drawShadedSphere(rctx, mapGX(clampedDeg), mapGY(yFn(clampedDeg)), 4.8, '#E11D48', '#FFE4E6');
          drawHaloText(rctx, 'y(θ)/l 势能峰', gx0 + 8, gy0 + 11, '#64748B', `600 10px ${YOUYUAN_FONT_FAMILY}`, 'left');

          setReadout(
            'right',
            `当前 θ = ${clampedDeg}° · 平衡峰 θ* = ${rodEqThetaDeg.toFixed(1)}°（y 向上，不稳定平衡）`
          );
        } else {
          // ---- TAB 3: HW3-1.25 旋转抛物面 & HW4-2.8 带电双摆 ----
          const cx = lw * 0.5;
          const baseY = lh * 0.88;
          const scR = Math.min(lw * 0.23, lh * 0.4);
          const scZ = scR * 0.94;
          const rEq = p.parabMode === 'surface' ? Math.sqrt(Math.max(0.1, p.omegaRatio)) : 1.0;

          // 抛物面碗底竖直轴 + 多条纬圈
          lctx.save();
          lctx.strokeStyle = '#CBD5E1';
          lctx.setLineDash([4, 3]);
          lctx.lineWidth = 1.1;
          lctx.beginPath();
          lctx.moveTo(cx, baseY + 4);
          lctx.lineTo(cx, baseY - 1.85 * 1.85 * 0.5 * scZ - 12);
          lctx.stroke();
          lctx.setLineDash([]);

          for (const rv of [0.6, 1.4, 1.8]) {
            lctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            lctx.lineWidth = 1;
            lctx.beginPath();
            lctx.ellipse(cx, baseY - rv * rv * 0.5 * scZ, rv * scR, rv * scR * 0.18, 0, 0, Math.PI * 2);
            lctx.stroke();
          }

          // 抛物面轮廓母线
          lctx.strokeStyle = '#475569';
          lctx.lineWidth = 2.2;
          lctx.beginPath();
          for (let i = -40; i <= 40; i++) {
            const rv = (i / 40) * 1.82;
            const px = cx + rv * scR;
            const py = baseY - rv * rv * 0.5 * scZ;
            if (i === -40) lctx.moveTo(px, py);
            else lctx.lineTo(px, py);
          }
          lctx.stroke();

          // 平衡圆（surface 模式严格绘于 R_eq = √(ω/ω_c)；wire 模式绘于参考圆 R₀ = 1）
          lctx.strokeStyle = '#0D9488';
          lctx.lineWidth = 1.7;
          lctx.beginPath();
          lctx.ellipse(cx, baseY - rEq * rEq * 0.5 * scZ, rEq * scR, rEq * scR * 0.18, 0, 0, Math.PI * 2);
          lctx.stroke();
          lctx.restore();
          const refLabel = p.parabMode === 'surface' ? `平衡圆 R*=${rEq.toFixed(2)}` : '参考圆 R₀=1';
          const refFont = `600 10px ${YOUYUAN_FONT_FAMILY}`;
          lctx.save();
          lctx.font = refFont;
          const refTw = lctx.measureText(refLabel).width;
          lctx.restore();
          drawHaloText(
            lctx,
            refLabel,
            Math.max(8, Math.min(lw - refTw - 8, cx + rEq * scR + 6)),
            baseY - rEq * rEq * 0.5 * scZ,
            '#0F766E',
            refFont,
            'left'
          );

          // 右手系投影：φ 增大时从俯视看沿逆时针绕 +z 旋转（-sin φ 对应向屏内/上方偏）
          const bx = cx + s.R * Math.cos(s.phi) * scR;
          const by = baseY - s.R * s.R * 0.5 * scZ - s.R * Math.sin(s.phi) * scR * 0.18;

          if (p.parabMode === 'wire') {
            lctx.save();
            lctx.strokeStyle = '#D99B26';
            lctx.lineWidth = 2;
            lctx.setLineDash([4, 3]);
            lctx.beginPath();
            for (let i = 0; i <= 30; i++) {
              const rv = (i / 30) * 1.8;
              const px = cx + rv * Math.cos(s.phi) * scR;
              const py = baseY - rv * rv * 0.5 * scZ - rv * Math.sin(s.phi) * scR * 0.18;
              if (i === 0) lctx.moveTo(px, py);
              else lctx.lineTo(px, py);
            }
            lctx.stroke();
            lctx.restore();
          }

          drawShadedSphere(
            lctx,
            bx,
            by,
            6.8,
            p.parabMode === 'surface' ? '#0D9488' : '#E11D48',
            p.parabMode === 'surface' ? '#CCFBF1' : '#FFE4E6'
          );

          setReadout(
            'left',
            `当前 R = ${s.R.toFixed(2)}（初值 1.18，${
              p.parabMode === 'surface' ? `平衡圆 R* = ${rEq.toFixed(2)} · 2D 稳定振荡` : '1D 强迫细丝'
            }）`
          );

          // ---- RIGHT: HW4-2.8 异号电荷双单摆（精确有限偏角平衡与双简正频） ----
          const { alphaEq, w1Ratio, w2Ratio } = solveChargedModeRatios(p.coulombEps, CHARGED_LD_RATIO);
          const topY = 26;
          const dPx = Math.min(rw * 0.5, (rh - 54) / CHARGED_LD_RATIO);
          const lPx = dPx * CHARGED_LD_RATIO;
          const p1x = rw * 0.5 - dPx * 0.5;
          const p2x = rw * 0.5 + dPx * 0.5;

          rctx.save();
          rctx.strokeStyle = '#334155';
          rctx.lineWidth = 2.6;
          rctx.beginPath();
          rctx.moveTo(p1x - 28, topY);
          rctx.lineTo(p2x + 28, topY);
          rctx.stroke();

          // 竖直参考虚线
          rctx.strokeStyle = '#CBD5E1';
          rctx.setLineDash([3, 3]);
          rctx.lineWidth = 1.1;
          rctx.beginPath();
          rctx.moveTo(p1x, topY);
          rctx.lineTo(p1x, topY + lPx * 0.92);
          rctx.moveTo(p2x, topY);
          rctx.lineTo(p2x, topY + lPx * 0.92);
          rctx.stroke();
          rctx.setLineDash([]);
          rctx.restore();

          const amp = 0.18;
          let e1 = 0;
          let e2 = 0;
          if (p.pendMode === 'sym') {
            e1 = amp * Math.cos(s.pendPhi1);
            e2 = -e1;
          } else if (p.pendMode === 'antisym') {
            e1 = amp * Math.cos(s.pendPhi2);
            e2 = e1;
          } else {
            e1 = 0.5 * amp * (Math.cos(s.pendPhi1) + Math.cos(s.pendPhi2));
            e2 = 0.5 * amp * (-Math.cos(s.pendPhi1) + Math.cos(s.pendPhi2));
          }

          const b1x = p1x + lPx * Math.sin(alphaEq + e1);
          const b1y = topY + lPx * Math.cos(alphaEq + e1);
          const b2x = p2x - lPx * Math.sin(alphaEq + e2);
          const b2y = topY + lPx * Math.cos(alphaEq + e2);

          // 库仑吸引虚线 + 自适应双向内拉箭头
          rctx.save();
          rctx.strokeStyle = '#D99B26';
          rctx.lineWidth = 1.6;
          rctx.setLineDash([4, 3]);
          rctx.beginPath();
          rctx.moveTo(b1x, b1y);
          rctx.lineTo(b2x, b2y);
          rctx.stroke();
          rctx.setLineDash([]);
          rctx.restore();

          if (p.coulombEps > 0.005) {
            const dxC = b2x - b1x;
            const dyC = b2y - b1y;
            const distC = Math.max(1, Math.hypot(dxC, dyC));
            const uxC = dxC / distC;
            const uyC = dyC / distC;
            const gap = Math.max(0, distC - 28);
            const arrowLen = Math.min(19, gap * 0.35);
            if (arrowLen >= 5) {
              drawArrow(rctx, b1x + uxC * 13, b1y + uyC * 13, b1x + uxC * (13 + arrowLen), b1y + uyC * (13 + arrowLen), '#D99B26', 1.8);
              drawArrow(rctx, b2x - uxC * 13, b2y - uyC * 13, b2x - uxC * (13 + arrowLen), b2y - uyC * (13 + arrowLen), '#D99B26', 1.8);
            }
            drawHaloText(rctx, '库仑吸引', (b1x + b2x) * 0.5, (b1y + b2y) * 0.5 - 14, '#B45309', `600 10px ${YOUYUAN_FONT_FAMILY}`, 'center');
          }

          rctx.save();
          rctx.strokeStyle = '#334155';
          rctx.lineWidth = 2.2;
          rctx.beginPath();
          rctx.moveTo(p1x, topY);
          rctx.lineTo(b1x, b1y);
          rctx.moveTo(p2x, topY);
          rctx.lineTo(b2x, b2y);
          rctx.stroke();
          rctx.restore();

          drawShadedSphere(rctx, b1x, b1y, 11.5, '#E11D48', '#FECDD3');
          drawShadedSphere(rctx, b2x, b2y, 11.5, '#2563EB', '#BFDBFE');

          rctx.save();
          rctx.fillStyle = '#FFFFFF';
          rctx.font = `700 10px ${YOUYUAN_FONT_FAMILY}`;
          rctx.textAlign = 'center';
          rctx.textBaseline = 'middle';
          rctx.fillText('+q', b1x, b1y + 0.5);
          rctx.fillText('−q', b2x, b2y + 0.5);
          rctx.restore();

          setReadout(
            'right',
            `l/d = 0.65 · ω₁/ω₀ = ${w1Ratio.toFixed(3)} · ω₂/ω₀ = ${w2Ratio.toFixed(3)} · 平衡角 α = ${((alphaEq * 180) / Math.PI).toFixed(1)}°`
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Live KaTeX formula bar
  const eulerTheta = (eulerThetaDeg * Math.PI) / 180;
  const wz = phiDot * Math.cos(eulerTheta) + psiDot;
  const IuCoeff = 18 + 5 * Math.sin((2 * axisAngleDeg * Math.PI) / 180);
  const coneTheta = (coneThetaDeg * Math.PI) / 180;
  const conePeriod = (2 * Math.PI) / Math.sqrt((3 * 9.8) / (2 * 1.2 * Math.cos(coneTheta)));
  const sin3Target = rodCase === 'uniform' ? Math.min(0.98, 2 * rodRatio) : Math.min(0.98, rodRatio);
  const rodEqThetaDeg = (Math.asin(Math.cbrt(sin3Target)) * 180) / Math.PI;
  const { w1Ratio, w2Ratio } = solveChargedModeRatios(coulombEps, CHARGED_LD_RATIO);

  const formulaLatex =
    tab === 'rigid'
      ? `\\omega_z = \\dot{\\varphi}\\cos\\theta + \\dot{\\psi} = ${wz.toFixed(2)}, \\qquad I_u(${axisAngleDeg}^\\circ) = (18 + 5\\sin 2\\alpha)ma^2 = ${IuCoeff.toFixed(2)}\\,ma^2`
      : tab === 'rod'
        ? `T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}} = ${conePeriod.toFixed(2)}\\,\\text{s}\\;(l=1.2\\,\\text{m}), \\qquad \\theta^* = \\arcsin\\sqrt[3]{${rodCase === 'uniform' ? '2d/l' : 'd/l'}} = ${rodEqThetaDeg.toFixed(1)}^\\circ`
        : `\\omega_c = \\sqrt{\\frac{g}{p}}, \\qquad \\frac{\\omega_1}{\\omega_0} = ${w1Ratio.toFixed(3)}, \\quad \\frac{\\omega_2}{\\omega_0} = ${w2Ratio.toFixed(3)}\\;(l/d = 0.65)`;

  const panelMeta =
    tab === 'rigid'
      ? {
          leftTitle: '作业 1 · 第 2 题：本体系角速度矢量 ω(t)',
          leftSub: 'φ̇=4, θ=60°, ψ̇=-2 时 ωz ≡ 0，矢量紧贴本体 xy 平面画圆',
          rightTitle: '作业 1 · 第 3 题：三质点惯量张量与绕轴转动惯量 Iu',
          rightSub: '虚线为各质点到转轴 eu 的垂距；α=45° 即 (1,1,0) 轴，Iu 达峰值 23 ma²',
        }
      : tab === 'rod'
        ? {
            leftTitle: '作业 2 · 1.8 / 1.13：均匀细直棒匀速圆锥转动',
            leftSub: '重力虚功 (−mgl/2·sinθ) 与离心惯性力虚功 (+ml²ω²/3·sinθcosθ) 精确抵消',
            rightTitle: `作业 2 · 1.9：钉墙光滑直棒（${rodCase === 'uniform' ? '均匀棒 sin³θ=2d/l' : '端挂 Q sin³θ=d/l'}）`,
            rightSub: `y 向上为正 · 平衡角 θ* = ${rodEqThetaDeg.toFixed(1)}° 处势能取极大峰`,
          }
        : {
            leftTitle: `作业 3 · 1.25：${parabMode === 'surface' ? '光滑旋转抛物面（2D Lz守恒·稳定）' : '强迫抛物线细丝（1D 随遇/失稳）'}`,
            leftSub: 'R² = 2pz（p=1），平衡转速 ωc = √(g/p) 与初始半径 R₀ 无关',
            rightTitle: '作业 4 · 2.8：异号电荷 (+q, −q) 双单摆小振动',
            rightSub: '同相模 ω₁ ≈ ω₀（有限偏角略升）；反相模因异号相吸恢复力变软 ω₂ < ω₀',
          };

  const controls = (
    <>
      <PlayControls
        playing={playing}
        onTogglePlay={() => setPlaying((v) => !v)}
        onReset={resetSim}
        speed={speed}
        onSpeedChange={setSpeed}
      />
      {tab === 'rigid' && (
        <>
          <SliderControl label="φ̇" latexLabel={'\\dot{\\varphi}'} value={phiDot} min={1} max={6} step={0.5} digits={1} onChange={setPhiDot} />
          <SliderControl label="θ" latexLabel={'\\theta'} value={eulerThetaDeg} min={15} max={85} step={5} unit="°" digits={0} onChange={setEulerThetaDeg} />
          <SliderControl label="ψ̇" latexLabel={'\\dot{\\psi}'} value={psiDot} min={-4} max={2} step={0.5} digits={1} onChange={setPsiDot} />
          <SliderControl label="转轴 α" latexLabel={'\\alpha'} value={axisAngleDeg} min={0} max={180} step={5} unit="°" digits={0} onChange={setAxisAngleDeg} />
        </>
      )}
      {tab === 'rod' && (
        <>
          <SliderControl label="圆锥角" latexLabel={'\\theta_{1.8}'} value={coneThetaDeg} min={15} max={75} step={1} unit="°" digits={0} onChange={setConeThetaDeg} />
          <SliderControl label="d/l" latexLabel={'d/l'} value={rodRatio} min={0.15} max={0.44} step={0.01} digits={2} onChange={setRodRatio} />
          <SliderControl label="直棒角" latexLabel={'\\theta_{1.9}'} value={Math.max(rodDegMin, rodViewThetaDeg)} min={rodDegMin} max={82} step={1} unit="°" digits={0} onChange={setRodViewThetaDeg} />
        </>
      )}
      {tab === 'paraboloid' && (
        <>
          <SliderControl label="ω/ωc" latexLabel={'\\omega/\\omega_c'} value={omegaRatio} min={0.7} max={1.3} step={0.05} digits={2} onChange={setOmegaRatio} />
          <SliderControl label="库仑比" latexLabel={'\\kappa/mgd^2'} value={coulombEps} min={0} max={0.11} step={0.005} digits={3} onChange={setCoulombEps} />
        </>
      )}
    </>
  );

  const secondaryControls =
    tab === 'rod' ? (
      <>
        <ToggleChip active={rodCase === 'uniform'} label="(1) 均匀直棒 sin³θ=2d/l" onClick={() => setRodCase('uniform')} accent="blue" />
        <ToggleChip active={rodCase === 'tip'} label="(2) 上端挂重物 sin³θ=d/l" onClick={() => setRodCase('tip')} accent="amber" />
      </>
    ) : tab === 'paraboloid' ? (
      <>
        <ToggleChip active={parabMode === 'surface'} label="1.25 光滑抛物面 (2D 稳定)" onClick={() => setParabMode('surface')} accent="teal" />
        <ToggleChip active={parabMode === 'wire'} label="1.25 强迫抛物线细丝 (1D)" onClick={() => setParabMode('wire')} accent="red" />
        <ToggleChip active={pendMode === 'antisym'} label="2.8 反相模 (ω₂)" onClick={() => setPendMode('antisym')} accent="amber" />
        <ToggleChip active={pendMode === 'sym'} label="2.8 同相模 (ω₁)" onClick={() => setPendMode('sym')} accent="blue" />
        <ToggleChip active={pendMode === 'mix'} label="2.8 拍频叠加" onClick={() => setPendMode('mix')} accent="teal" />
      </>
    ) : undefined;

  return (
    <InteractiveCard
      id="model-exam-originals"
      figureCode="期末原题实验室"
      title="作业 1–4 核心原题数值可视化（欧拉角 · 惯量张量 · 圆锥棒 · 钉墙棒 · 旋转抛物面 · 带电双摆）"
      tabs={TABS}
      activeTab={tab}
      onTabChange={(id) => setTab(id as ExamLabTab)}
      controls={controls}
      secondaryControls={secondaryControls}
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左侧高分画布卡片（原生 DOM 标题 + 3x Retina Canvas + 原生实时读数条） */}
        <div className="flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/80 bg-[#FAFBFD]">
          <div className="border-b border-[#E2E8F0]/60 bg-[#F8FAFC]/90 px-3 py-2">
            <div className="text-[12px] font-semibold text-[#0F172A]">{panelMeta.leftTitle}</div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{panelMeta.leftSub}</div>
          </div>
          <div className="relative h-[230px] w-full sm:h-[255px]">
            <canvas ref={leftCanvasRef} className="block h-full w-full" />
          </div>
          <div className="no-scrollbar overflow-x-auto whitespace-nowrap border-t border-[#E2E8F0]/60 bg-white px-3 py-1.5 font-mono text-[11px] font-medium tabular-nums text-[#1E3A5F]">
            <span ref={leftReadoutRef}>实时数值加载中...</span>
          </div>
        </div>

        {/* 右侧高分画布卡片 */}
        <div className="flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/80 bg-[#FAFBFD]">
          <div className="border-b border-[#E2E8F0]/60 bg-[#F8FAFC]/90 px-3 py-2">
            <div className="text-[12px] font-semibold text-[#0F172A]">{panelMeta.rightTitle}</div>
            <div className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{panelMeta.rightSub}</div>
          </div>
          <div className="relative h-[230px] w-full sm:h-[255px]">
            <canvas ref={rightCanvasRef} className="block h-full w-full" />
          </div>
          <div className="no-scrollbar overflow-x-auto whitespace-nowrap border-t border-[#E2E8F0]/60 bg-white px-3 py-1.5 font-mono text-[11px] font-medium tabular-nums text-[#1E3A5F]">
            <span ref={rightReadoutRef}>实时数值加载中...</span>
          </div>
        </div>
      </div>
    </InteractiveCard>
  );
};

export default ExamOriginalsLab;
