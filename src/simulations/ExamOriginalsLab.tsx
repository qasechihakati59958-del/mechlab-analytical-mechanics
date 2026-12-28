import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
  ToggleChip,
} from '../components/interactive/InteractiveCard';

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

/** 求解异号电荷双单摆静力平衡角方程：tan(α) * (1 - 2*(l/d)*sin(α))^2 = ε（弱库仑与有限偏角均精确） */
function solveChargedEqAlpha(eps: number, ldRatio = CHARGED_LD_RATIO): number {
  if (eps <= 0) return 0;
  // 临界失稳（saddle-node）角在 l/d=0.65 时约为 0.272 rad (15.6°)，eps_max ≈ 0.118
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

function setupCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(240, Math.round(rect.width));
  const height = Math.max(220, Math.round(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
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

  const simRef = useRef({
    t: 0,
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
    let rafId = 0;
    let lastTs = performance.now();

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
      };
    };

    const drawArrow = (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      width = 2.2
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;
      const ux = dx / len;
      const uy = dy / len;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const ah = 7;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - ux * ah - uy * ah * 0.48, y2 - uy * ah + ux * ah * 0.48);
      ctx.lineTo(x2 - ux * ah + uy * ah * 0.48, y2 - uy * ah - ux * ah * 0.48);
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const rawDt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;
      const s = simRef.current;
      const h = rawDt * p.speed;

      if (p.playing) {
        s.t += h;
        // 仅在旋转抛物面 Tab 处于激活状态时积分 RK4，避免后台空转漂移
        if (p.tab === 'paraboloid') {
          const g = 9.8;
          const wc = Math.sqrt(g);
          const omega = p.omegaRatio * wc;
          const sh = h / 4;
          const accel = (R: number, Rd: number) => {
            const safeR = Math.max(0.08, R);
            const phid = p.parabMode === 'surface' ? s.Lz / (safeR * safeR) : omega;
            return (-safeR * Rd * Rd + safeR * phid * phid - g * safeR) / (1 + safeR * safeR);
          };
          for (let i = 0; i < 4; i++) {
            const k1r = s.Rd;
            const k1v = accel(s.R, s.Rd);
            const k2r = s.Rd + 0.5 * sh * k1v;
            const k2v = accel(s.R + 0.5 * sh * k1r, k2r);
            const k3r = s.Rd + 0.5 * sh * k2v;
            const k3v = accel(s.R + 0.5 * sh * k2r, k3r);
            const k4r = s.Rd + sh * k3v;
            const k4v = accel(s.R + sh * k3r, k4r);
            s.R += (sh / 6) * (k1r + 2 * k2r + 2 * k3r + k4r);
            s.Rd += (sh / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
            if (s.R < 0.08) {
              s.R = 0.08;
              s.Rd = Math.abs(s.Rd) * 0.5;
            } else if (s.R > 1.85) {
              s.R = 1.85;
              s.Rd = -Math.abs(s.Rd) * 0.3;
            }
            const phid = p.parabMode === 'surface' ? s.Lz / (s.R * s.R) : omega;
            s.phi += phid * sh;
          }
        }
      }

      const leftCanvas = leftCanvasRef.current;
      const rightCanvas = rightCanvasRef.current;
      if (leftCanvas && rightCanvas) {
        const L = setupCanvas(leftCanvas);
        const R = setupCanvas(rightCanvas);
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

        lctx.fillStyle = '#FFFFFF';
        rctx.fillStyle = '#FFFFFF';
        lctx.fillRect(0, 0, lw, lh);
        rctx.fillRect(0, 0, rw, rh);

        if (p.tab === 'rigid') {
          const eulerTheta = (p.eulerThetaDeg * Math.PI) / 180;
          const wz = p.phiDot * Math.cos(eulerTheta) + p.psiDot;
          const wPerp = Math.abs(p.phiDot * Math.sin(eulerTheta));
          const axisRad = (p.axisAngleDeg * Math.PI) / 180;
          const IuCoeff = 18 + 5 * Math.sin(2 * axisRad);

          const cx = lw * 0.5;
          const cy = lh * 0.56;
          const maxExtent = Math.max(4.5, Math.hypot(wPerp, wz) + 0.8);
          const sc = Math.min((lw - 56) / (2.3 * maxExtent), (lh - 96) / (2.15 * maxExtent));

          lctx.fillStyle = '#0F172A';
          lctx.font = '600 12px system-ui, sans-serif';
          lctx.fillText('作业 1·第 2 题：本体系角速度矢量 ω(t)', 12, 20, lw - 24);
          lctx.fillStyle = '#64748B';
          lctx.font = '11px system-ui, sans-serif';
          lctx.fillText('φ̇=4, θ=60°, ψ̇=-2 时 ωz ≡ 0，矢量紧贴本体 xy 平面画圆', 12, 36, lw - 24);

          const axisLen = Math.max(3.8, wPerp + 0.6);
          const axisZLen = Math.max(3.2, Math.abs(wz) + 0.8);
          const pO = proj3D(0, 0, 0, cx, cy, sc);
          const pX = proj3D(axisLen, 0, 0, cx, cy, sc);
          const pY = proj3D(0, axisLen, 0, cx, cy, sc);
          const pZ = proj3D(0, 0, axisZLen, cx, cy, sc);
          drawArrow(lctx, pO.sx, pO.sy, pX.sx, pX.sy, '#94A3B8', 1.4);
          drawArrow(lctx, pO.sx, pO.sy, pY.sx, pY.sy, '#94A3B8', 1.4);
          drawArrow(lctx, pO.sx, pO.sy, pZ.sx, pZ.sy, '#94A3B8', 1.4);
          lctx.fillStyle = '#475569';
          lctx.font = '600 11px ui-monospace, monospace';
          lctx.fillText('ex', Math.min(lw - 22, pX.sx + 4), pX.sy + 3);
          lctx.fillText('ey', Math.max(8, pY.sx - 16), pY.sy + 3);
          lctx.fillText('ez', pZ.sx + 4, Math.max(48, pZ.sy - 2));

          lctx.strokeStyle = Math.abs(wz) < 0.05 ? '#0D9488' : '#D99B26';
          lctx.lineWidth = 1.6;
          lctx.setLineDash([4, 3]);
          lctx.beginPath();
          for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const pt = proj3D(wPerp * Math.cos(a), wPerp * Math.sin(a), wz, cx, cy, sc);
            if (i === 0) lctx.moveTo(pt.sx, pt.sy);
            else lctx.lineTo(pt.sx, pt.sy);
          }
          lctx.stroke();
          lctx.setLineDash([]);

          const psi = Math.PI / 2 + p.psiDot * s.t;
          const wx = p.phiDot * Math.sin(eulerTheta) * Math.sin(psi);
          const wy = p.phiDot * Math.sin(eulerTheta) * Math.cos(psi);
          const pW = proj3D(wx, wy, wz, cx, cy, sc);
          const pWxy = proj3D(wx, wy, 0, cx, cy, sc);
          if (Math.abs(wz) > 0.04) {
            lctx.strokeStyle = '#E11D48';
            lctx.lineWidth = 1.2;
            lctx.setLineDash([3, 3]);
            lctx.beginPath();
            lctx.moveTo(pW.sx, pW.sy);
            lctx.lineTo(pWxy.sx, pWxy.sy);
            lctx.stroke();
            lctx.setLineDash([]);
          }
          drawArrow(lctx, pO.sx, pO.sy, pW.sx, pW.sy, '#1E3A5F', 2.8);
          lctx.fillStyle = '#1E3A5F';
          lctx.font = '600 11.5px ui-monospace, monospace';
          lctx.fillText(`ω=(${wx.toFixed(2)}, ${wy.toFixed(2)}, ${wz.toFixed(2)})`, 12, lh - 12, lw - 24);

          // RIGHT: HW1-3
          const rcx = rw * 0.5;
          const rcy = rh * 0.6;
          const rsc = Math.min(rw, rh) * 0.21;
          const rYaw = 0.72 + s.t * 0.14;
          const drawR3 = (x: number, y: number, z: number) => proj3D(x, y, z, rcx, rcy, rsc, rYaw, 0.42);
          const rO = drawR3(0, 0, 0);

          rctx.fillStyle = '#0F172A';
          rctx.font = '600 12px system-ui, sans-serif';
          rctx.fillText('作业 1·第 3 题：三质点惯量张量与绕轴转动惯量 Iu', 12, 20, rw - 24);
          rctx.fillStyle = '#64748B';
          rctx.font = '11px system-ui, sans-serif';
          rctx.fillText('α=45° 即题目 (1,1,0) 轴：Iu 达峰值 23 ma²', 12, 36, rw - 24);

          drawArrow(rctx, rO.sx, rO.sy, drawR3(1.6, 0, 0).sx, drawR3(1.6, 0, 0).sy, '#CBD5E1', 1.3);
          drawArrow(rctx, rO.sx, rO.sy, drawR3(0, 1.6, 0).sx, drawR3(0, 1.6, 0).sy, '#CBD5E1', 1.3);
          drawArrow(rctx, rO.sx, rO.sy, drawR3(0, 0, 1.5).sx, drawR3(0, 0, 1.5).sy, '#CBD5E1', 1.3);

          const ux = Math.cos(axisRad);
          const uy = Math.sin(axisRad);
          const pU1 = drawR3(-1.5 * ux, -1.5 * uy, 0);
          const pU2 = drawR3(1.6 * ux, 1.6 * uy, 0);
          drawArrow(rctx, pU1.sx, pU1.sy, pU2.sx, pU2.sy, '#D99B26', 2.4);
          rctx.fillStyle = '#B45309';
          rctx.font = '600 11px ui-monospace, monospace';
          rctx.fillText(`eu(${p.axisAngleDeg}°)`, Math.max(8, Math.min(rw - 56, pU2.sx + 4)), Math.max(50, Math.min(rh - 26, pU2.sy)));

          const masses = [
            { x: 1, y: -1, z: 1, m: 4, label: '4m(a,-a,a)', col: '#4F6D9A' },
            { x: -1, y: 1, z: 1, m: 3, label: '3m(-a,a,a)', col: '#0D9488' },
            { x: 1, y: 1, z: 1, m: 2, label: '2m(a,a,a)', col: '#E11D48' },
          ];
          masses.forEach((pt) => {
            const dot = pt.x * ux + pt.y * uy;
            const foot = drawR3(dot * ux, dot * uy, 0);
            const pos = drawR3(pt.x, pt.y, pt.z);
            rctx.strokeStyle = pt.col;
            rctx.lineWidth = 1.2;
            rctx.setLineDash([3, 3]);
            rctx.beginPath();
            rctx.moveTo(foot.sx, foot.sy);
            rctx.lineTo(pos.sx, pos.sy);
            rctx.stroke();
            rctx.setLineDash([]);
            rctx.fillStyle = pt.col;
            rctx.beginPath();
            rctx.arc(pos.sx, pos.sy, 4.5 + pt.m * 1.1, 0, Math.PI * 2);
            rctx.fill();
            rctx.font = '600 10.5px ui-monospace, monospace';
            const lblX = Math.max(8, Math.min(rw - 74, pos.sx + 9));
            const lblY = Math.max(50, Math.min(rh - 26, pos.sy + 3));
            rctx.fillText(pt.label, lblX, lblY, 70);
          });

          rctx.fillStyle = '#0F172A';
          rctx.font = '600 11.5px ui-monospace, monospace';
          rctx.fillText(`Iu = (18 + 5·sin2α)ma² = ${IuCoeff.toFixed(2)} ma²`, 12, rh - 12, rw - 24);
        } else if (p.tab === 'rod') {
          const coneTheta = (p.coneThetaDeg * Math.PI) / 180;
          const coneOmega = Math.sqrt((3 * 9.8) / (2 * 1.2 * Math.cos(coneTheta)));
          const conePeriod = (2 * Math.PI) / coneOmega;
          const sin3Target = p.rodCase === 'uniform' ? Math.min(0.98, 2 * p.rodRatio) : Math.min(0.98, p.rodRatio);
          const rodEqThetaDeg = (Math.asin(Math.cbrt(sin3Target)) * 180) / Math.PI;

          lctx.fillStyle = '#0F172A';
          lctx.font = '600 12px system-ui, sans-serif';
          lctx.fillText('作业 2·1.8 / 1.13：均匀细直棒匀速圆锥转动', 12, 20, lw - 24);
          lctx.fillStyle = '#64748B';
          lctx.font = '11px system-ui, sans-serif';
          lctx.fillText('重力虚功 (−mgl/2·sinθ) 与离心惯性力虚功 (+ml²ω²/3·sinθcosθ) 抵消', 12, 36, lw - 24);

          const ox = lw * 0.5;
          const oy = lh * 0.24;
          const rodPx = Math.min(lw, lh) * 0.52;
          const phi = coneOmega * s.t;
          const tipX = ox + rodPx * Math.sin(coneTheta) * Math.cos(phi);
          const tipY = oy + rodPx * Math.cos(coneTheta) + rodPx * Math.sin(coneTheta) * Math.sin(phi) * 0.22;

          lctx.strokeStyle = '#CBD5E1';
          lctx.setLineDash([4, 4]);
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(ox, oy + rodPx * 1.05);
          lctx.stroke();
          lctx.setLineDash([]);

          const ellRx = rodPx * Math.sin(coneTheta);
          lctx.strokeStyle = '#93C5FD';
          lctx.lineWidth = 1.4;
          lctx.beginPath();
          lctx.ellipse(ox, oy + rodPx * Math.cos(coneTheta), ellRx, ellRx * 0.22, 0, 0, Math.PI * 2);
          lctx.stroke();

          lctx.strokeStyle = '#1E3A5F';
          lctx.lineWidth = 4.2;
          lctx.lineCap = 'round';
          lctx.beginPath();
          lctx.moveTo(ox, oy);
          lctx.lineTo(tipX, tipY);
          lctx.stroke();

          lctx.fillStyle = '#0F172A';
          lctx.beginPath();
          lctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
          lctx.fill();
          const comX = (ox + tipX) / 2;
          const comY = (oy + tipY) / 2;
          lctx.fillStyle = '#D99B26';
          lctx.beginPath();
          lctx.arc(comX, comY, 4.5, 0, Math.PI * 2);
          lctx.fill();
          drawArrow(lctx, comX, comY, comX, comY + 34, '#E11D48', 2.0);
          const radDir = tipX >= ox ? 1 : -1;
          const fX = ox + (tipX - ox) * 0.67;
          const fY = oy + (tipY - oy) * 0.67;
          drawArrow(lctx, fX, fY, fX + radDir * 36, fY, '#0D9488', 2.0);

          lctx.fillStyle = '#E11D48';
          lctx.font = '600 10.5px ui-monospace, monospace';
          lctx.fillText('mg', comX + 6, comY + 30);
          lctx.fillStyle = '#0D9488';
          lctx.fillText('−dm·r̈', Math.max(12, Math.min(lw - 65, fX + radDir * 14)), fY - 8);

          lctx.fillStyle = '#0F172A';
          lctx.font = '600 11.5px ui-monospace, monospace';
          lctx.fillText(`l=1.2m  θ=${p.coneThetaDeg}°  ω=${coneOmega.toFixed(2)} rad/s  T=${conePeriod.toFixed(2)} s`, 12, lh - 12, lw - 24);

          // RIGHT: HW2-1.9
          rctx.fillStyle = '#0F172A';
          rctx.font = '600 12px system-ui, sans-serif';
          rctx.fillText(
            `作业 2·1.9：钉墙光滑直棒（${p.rodCase === 'uniform' ? '均匀棒 sin³θ=2d/l' : '端挂 Q sin³θ=d/l'}）`,
            12,
            20,
            rw - 24
          );
          rctx.fillStyle = '#64748B';
          rctx.font = '11px system-ui, sans-serif';
          rctx.fillText(`y 向上为正 · 平衡角 θ*=${rodEqThetaDeg.toFixed(1)}° 处势能取极大峰`, 12, 36, rw - 24);

          const degMin = p.rodDegMin;
          const degMax = 84;
          const clampedDeg = Math.max(degMin, Math.min(degMax, p.rodViewThetaDeg));
          const thRad = (clampedDeg * Math.PI) / 180;

          const wallX = rw * 0.13;
          const lPx = Math.min(rw * 0.35, rh * 0.48);
          const dPx = p.rodRatio * lPx;
          // 依据最大 d/tan(θ) 动态留出下端空间，确保直棒始终完整落在画布内且紧贴光滑钉
          const dropPx = dPx / Math.tan(thRad);
          const nailY = Math.min(rh * 0.56, Math.max(rh * 0.4, rh - 28 - dropPx));
          const nailX = wallX + dPx;

          rctx.strokeStyle = '#334155';
          rctx.lineWidth = 2.6;
          rctx.beginPath();
          rctx.moveTo(wallX, 50);
          rctx.lineTo(wallX, rh - 20);
          rctx.stroke();

          const aY = nailY + dropPx;
          const bX = wallX + lPx * Math.sin(thRad);
          const bY = aY - lPx * Math.cos(thRad);

          rctx.strokeStyle = '#1E3A5F';
          rctx.lineWidth = 3.8;
          rctx.lineCap = 'round';
          rctx.beginPath();
          rctx.moveTo(wallX, aY);
          rctx.lineTo(bX, bY);
          rctx.stroke();

          rctx.fillStyle = '#D99B26';
          rctx.beginPath();
          rctx.arc(nailX, nailY, 4.8, 0, Math.PI * 2);
          rctx.fill();
          rctx.fillStyle = '#B45309';
          rctx.font = '10.5px ui-monospace, monospace';
          rctx.fillText('钉(d,0)', nailX + 6, nailY + 12);

          const wFrac = p.rodCase === 'uniform' ? 0.5 : 1.0;
          rctx.fillStyle = '#E11D48';
          rctx.beginPath();
          rctx.arc(wallX + wFrac * (bX - wallX), aY + wFrac * (bY - aY), p.rodCase === 'tip' ? 6 : 4.5, 0, Math.PI * 2);
          rctx.fill();

          const gx0 = rw * 0.56;
          const gx1 = rw - 14;
          const gy0 = 54;
          const gy1 = rh - 32;
          rctx.strokeStyle = '#E2E8F0';
          rctx.lineWidth = 1;
          rctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);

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
          const mapGX = (d: number) => gx0 + ((d - degMin) / Math.max(1, degMax - degMin)) * (gx1 - gx0);
          const mapGY = (yv: number) => gy1 - ((yv - yMin) / Math.max(0.05, yMax - yMin)) * (gy1 - gy0 - 16) - 8;

          rctx.strokeStyle = '#4F6D9A';
          rctx.lineWidth = 2;
          rctx.beginPath();
          samples.forEach((pt, idx) => {
            const px = mapGX(pt.d);
            const py = mapGY(pt.y);
            if (idx === 0) rctx.moveTo(px, py);
            else rctx.lineTo(px, py);
          });
          rctx.stroke();

          if (rodEqThetaDeg >= degMin && rodEqThetaDeg <= degMax) {
            const ex = mapGX(rodEqThetaDeg);
            const ey = mapGY(yFn(rodEqThetaDeg));
            rctx.fillStyle = '#0D9488';
            rctx.beginPath();
            rctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
            rctx.fill();
            rctx.font = '600 10px ui-monospace, monospace';
            rctx.fillText(`θ*=${rodEqThetaDeg.toFixed(1)}°`, Math.min(gx1 - 54, Math.max(gx0 + 4, ex - 18)), Math.max(gy0 + 22, ey - 8));
          }

          rctx.fillStyle = '#E11D48';
          rctx.beginPath();
          rctx.arc(mapGX(clampedDeg), mapGY(yFn(clampedDeg)), 4.5, 0, Math.PI * 2);
          rctx.fill();
          rctx.fillStyle = '#64748B';
          rctx.font = '10px ui-monospace, monospace';
          rctx.fillText('y(θ)/l 势能峰', gx0 + 5, gy0 + 13);
          rctx.fillText(`当前 θ=${clampedDeg}°`, gx0 + 5, rh - 12);
        } else {
          // TAB 3: HW3-1.25 Paraboloid & HW4-2.8 Charged Pendulums
          lctx.fillStyle = '#0F172A';
          lctx.font = '600 12px system-ui, sans-serif';
          lctx.fillText(
            `作业 3·1.25：${p.parabMode === 'surface' ? '光滑抛物面（2D Lz守恒·稳定）' : '强迫抛物线细丝（1D 随遇/失稳）'}`,
            12,
            20,
            lw - 24
          );
          lctx.fillStyle = '#64748B';
          lctx.font = '11px system-ui, sans-serif';
          lctx.fillText('R² = 2pz（p=1），平衡转速 ωc = √(g/p) 与半径 R₀ 无关', 12, 36, lw - 24);

          const cx = lw * 0.5;
          const baseY = lh * 0.86;
          const scR = Math.min(lw * 0.22, lh * 0.34);
          const scZ = scR * 0.92;

          lctx.strokeStyle = '#94A3B8';
          lctx.lineWidth = 2;
          lctx.beginPath();
          for (let i = -40; i <= 40; i++) {
            const rv = (i / 40) * 1.85;
            const px = cx + rv * scR;
            const py = baseY - (rv * rv * 0.5) * scZ;
            if (i === -40) lctx.moveTo(px, py);
            else lctx.lineTo(px, py);
          }
          lctx.stroke();

          lctx.strokeStyle = '#99F6E4';
          lctx.lineWidth = 1.6;
          lctx.beginPath();
          lctx.ellipse(cx, baseY - 0.5 * scZ, scR, scR * 0.18, 0, 0, Math.PI * 2);
          lctx.stroke();

          const bx = cx + s.R * Math.cos(s.phi) * scR;
          const by = baseY - (s.R * s.R * 0.5) * scZ + s.R * Math.sin(s.phi) * scR * 0.18;

          if (p.parabMode === 'wire') {
            lctx.strokeStyle = '#D99B26';
            lctx.lineWidth = 1.8;
            lctx.setLineDash([4, 3]);
            lctx.beginPath();
            for (let i = 0; i <= 30; i++) {
              const rv = (i / 30) * 1.8;
              const px = cx + rv * Math.cos(s.phi) * scR;
              const py = baseY - (rv * rv * 0.5) * scZ + rv * Math.sin(s.phi) * scR * 0.18;
              if (i === 0) lctx.moveTo(px, py);
              else lctx.lineTo(px, py);
            }
            lctx.stroke();
            lctx.setLineDash([]);
          }

          lctx.fillStyle = p.parabMode === 'surface' ? '#0D9488' : '#E11D48';
          lctx.beginPath();
          lctx.arc(bx, by, 6, 0, Math.PI * 2);
          lctx.fill();
          lctx.fillStyle = '#0F172A';
          lctx.font = '600 11px ui-monospace, monospace';
          lctx.fillText(`当前 R = ${s.R.toFixed(2)}  (初值 1.18, 参考 R₀=1.00)`, 12, lh - 12, lw - 24);

          // RIGHT: HW4-2.8 (l/d = 0.65，弱库仑近似与静平衡方程一致)
          const w2Ratio = Math.sqrt(Math.max(0.05, 1 - 4 * CHARGED_LD_RATIO * p.coulombEps));
          const alphaEq = solveChargedEqAlpha(p.coulombEps, CHARGED_LD_RATIO);
          rctx.fillStyle = '#0F172A';
          rctx.font = '600 12px system-ui, sans-serif';
          rctx.fillText('作业 4·2.8：异号电荷 (+q, −q) 双单摆小振动 (l/d=0.65)', 12, 20, rw - 24);
          rctx.fillStyle = '#64748B';
          rctx.font = '11px system-ui, sans-serif';
          rctx.fillText('同相 ω₁ ≈ ω₀；反相因异号相吸变软 ω₂ ≃ √(ω₀² − q²/(πε₀md³))', 12, 36, rw - 24);

          const topY = 58;
          const dPx = Math.min(rw * 0.48, (rh - 96) / CHARGED_LD_RATIO);
          const lPx = dPx * CHARGED_LD_RATIO;
          const p1x = rw * 0.5 - dPx * 0.5;
          const p2x = rw * 0.5 + dPx * 0.5;

          rctx.strokeStyle = '#334155';
          rctx.lineWidth = 2.5;
          rctx.beginPath();
          rctx.moveTo(p1x - 24, topY);
          rctx.lineTo(p2x + 24, topY);
          rctx.stroke();

          const w0 = 2.6;
          const w2 = w0 * w2Ratio;
          const amp = 0.18;
          let e1 = 0;
          let e2 = 0;
          if (p.pendMode === 'sym') {
            e1 = amp * Math.cos(w0 * s.t);
            e2 = -e1;
          } else if (p.pendMode === 'antisym') {
            e1 = amp * Math.cos(w2 * s.t);
            e2 = e1;
          } else {
            e1 = 0.5 * amp * (Math.cos(w0 * s.t) + Math.cos(w2 * s.t));
            e2 = 0.5 * amp * (-Math.cos(w0 * s.t) + Math.cos(w2 * s.t));
          }

          const b1x = p1x + lPx * Math.sin(alphaEq + e1);
          const b1y = topY + lPx * Math.cos(alphaEq + e1);
          const b2x = p2x - lPx * Math.sin(alphaEq + e2);
          const b2y = topY + lPx * Math.cos(alphaEq + e2);

          rctx.strokeStyle = '#F59E0B';
          rctx.lineWidth = 1.6;
          rctx.setLineDash([4, 3]);
          rctx.beginPath();
          rctx.moveTo(b1x, b1y);
          rctx.lineTo(b2x, b2y);
          rctx.stroke();
          rctx.setLineDash([]);

          rctx.strokeStyle = '#475569';
          rctx.lineWidth = 2;
          rctx.beginPath();
          rctx.moveTo(p1x, topY);
          rctx.lineTo(b1x, b1y);
          rctx.moveTo(p2x, topY);
          rctx.lineTo(b2x, b2y);
          rctx.stroke();

          rctx.fillStyle = '#E11D48';
          rctx.beginPath();
          rctx.arc(b1x, b1y, 10, 0, Math.PI * 2);
          rctx.fill();
          rctx.fillStyle = '#FFFFFF';
          rctx.font = '700 10px ui-monospace, monospace';
          rctx.fillText('+q', b1x - 6, b1y + 3.5);

          rctx.fillStyle = '#2563EB';
          rctx.beginPath();
          rctx.arc(b2x, b2y, 10, 0, Math.PI * 2);
          rctx.fill();
          rctx.fillStyle = '#FFFFFF';
          rctx.fillText('-q', b2x - 6, b2y + 3.5);

          rctx.fillStyle = '#0F172A';
          rctx.font = '600 11px ui-monospace, monospace';
          rctx.fillText(
            `l/d=0.65  ω₁/ω₀=1.000  ω₂/ω₀≃${w2Ratio.toFixed(3)}  α=${((alphaEq * 180) / Math.PI).toFixed(1)}°`,
            12,
            rh - 12,
            rw - 24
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
  const w2Ratio = Math.sqrt(Math.max(0.05, 1 - 4 * CHARGED_LD_RATIO * coulombEps));

  const formulaLatex =
    tab === 'rigid'
      ? `\\omega_z = \\dot{\\varphi}\\cos\\theta + \\dot{\\psi} = ${wz.toFixed(2)}, \\qquad I_u(${axisAngleDeg}^\\circ) = (18 + 5\\sin 2\\alpha)ma^2 = ${IuCoeff.toFixed(2)}\\,ma^2`
      : tab === 'rod'
        ? `T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}} = ${conePeriod.toFixed(2)}\\,\\text{s}\\;(l=1.2\\,\\text{m}), \\qquad \\theta^* = \\arcsin\\sqrt[3]{${rodCase === 'uniform' ? '2d/l' : 'd/l'}} = ${rodEqThetaDeg.toFixed(1)}^\\circ`
        : `\\omega_c = \\sqrt{\\frac{g}{p}}, \\qquad \\frac{\\omega_2}{\\omega_0} \\simeq \\sqrt{1 - \\frac{q^2 l}{\\pi\\varepsilon_0 m g d^3}} = ${w2Ratio.toFixed(3)}\\;(l/d = 0.65)`;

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
        <canvas
          ref={leftCanvasRef}
          className="h-[260px] w-full rounded-md border border-[#E2E8F0] bg-white sm:h-[290px]"
        />
        <canvas
          ref={rightCanvasRef}
          className="h-[260px] w-full rounded-md border border-[#E2E8F0] bg-white sm:h-[290px]"
        />
      </div>
    </InteractiveCard>
  );
};

export default ExamOriginalsLab;
