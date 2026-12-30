import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
  ToggleChip,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  computeIsotropicBounds,
  drawAcademicAxes,
} from '../../components/interactive/Canvas2D';
import {
  ThreeViewport,
  addAcademicAxes3D,
  addStudioFloor,
  createBadgeSprite,
  createCurvedSpinArrow,
  createVectorArrow3D,
} from '../../components/interactive/ThreeViewport';
import { rk4Step, rk4Substep } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type TabKey = 'wedge' | 'hoop' | 'spherical' | 'doublePendulum';

const G = 9.8;

function calcDpEnergy(y: readonly number[]) {
  const [t1, w1, t2, w2] = y;
  const T = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * Math.cos(t1 - t2);
  const V = -2 * G * Math.cos(t1) - G * Math.cos(t2);
  return { T, V, E: T + V };
}

function evalSphVeff(th: number, pPhi: number, l: number): number {
  const s = Math.max(1e-5, Math.sin(Math.max(1e-5, Math.min(Math.PI - 1e-5, th))));
  return (pPhi * pPhi) / (2 * l * l * s * s) - G * l * Math.cos(th);
}

/** 精确二分求解球面摆等效势能极小点 θ* 与给定能量 E 的上下转折极角 [θ_min, θ_max] */
function computeSphericalTurningPoints(pPhi: number, energy: number, l: number) {
  // V_eff'(θ) = -pPhi² cosθ / (l² sin³θ) + g l sinθ 在 (0, π/2) 内严格递增
  let lo = 1e-5;
  let hi = Math.PI / 2;
  for (let i = 0; i < 36; i++) {
    const mid = 0.5 * (lo + hi);
    const s = Math.sin(mid);
    const dV = -(pPhi * pPhi * Math.cos(mid)) / (l * l * s * s * s) + G * l * s;
    if (dV < 0) lo = mid;
    else hi = mid;
  }
  const thStar = 0.5 * (lo + hi);
  const vMin = evalSphVeff(thStar, pPhi, l);
  if (energy <= vMin + 1e-6) {
    return { thMin: thStar, thMax: thStar, thStar, vMin };
  }

  // 左转折点 ∈ (1e-5, thStar]
  let lLo = 1e-5;
  let lHi = thStar;
  for (let i = 0; i < 36; i++) {
    const mid = 0.5 * (lLo + lHi);
    if (evalSphVeff(mid, pPhi, l) > energy) lLo = mid;
    else lHi = mid;
  }

  // 右转折点 ∈ [thStar, π - 1e-5)
  let rLo = thStar;
  let rHi = Math.PI - 1e-5;
  for (let i = 0; i < 36; i++) {
    const mid = 0.5 * (rLo + rHi);
    if (evalSphVeff(mid, pPhi, l) < energy) rLo = mid;
    else rHi = mid;
  }

  return { thMin: 0.5 * (lLo + lHi), thMax: 0.5 * (rLo + rHi), thStar, vMin };
}

export const LagrangeDynamicsLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<TabKey>('hoop');
  const [highlighted, setHighlighted] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [showForces3D, setShowForces3D] = useState(true);

  // Tab 1: 可动光滑斜面
  const [massRatio, setMassRatio] = useState(2.0); // M / m
  const [wedgeAlphaDeg, setWedgeAlphaDeg] = useState(35);
  const [initVx, setInitVx] = useState(0.4);
  const [wPlaying, setWPlaying] = useState(true);
  const wedgeRef = useRef({
    t: 0,
    y: [0, 0.4, 0.12, 0], // [X, dX, s, ds]
    hist: [] as { t: number; pWedge: number; pBlock: number; pTotal: number }[],
  });
  const [, setWTick] = useState(0);

  // Tab 2: 3D 旋转圆环（有效势能分岔 & h ≠ E）
  const [hoopOmega, setHoopOmega] = useState(4.2);
  const [hoopTheta0, setHoopTheta0] = useState(0.42);
  const [hoopRightMode, setHoopRightMode] = useState<'veff' | 'energy'>('veff');
  const [hPlaying, setHPlaying] = useState(true);
  const hoopParamsRef = useRef({ omega: 4.2, playing: true, speed: 1, showForces: true });
  hoopParamsRef.current = { omega: hoopOmega, playing: hPlaying, speed: animSpeed, showForces: showForces3D };
  const hoopRef = useRef({
    t: 0,
    ringPhi: 0.58,
    y: [0.42, 0.2], // [theta, dtheta]
    hist: [] as { t: number; h: number; E: number }[],
    trail3D: [] as { x: number; y: number; z: number }[],
  });
  const [, setHTick] = useState(0);

  // Tab 3: 3D 球面摆
  const [sphPphi, setSphPphi] = useState(1.15);
  const [sphTh0, setSphTh0] = useState(1.05);
  const [sPlaying, setSPlaying] = useState(true);
  const sphParamsRef = useRef({ pPhi: 1.15, playing: true, speed: 1, showForces: true });
  sphParamsRef.current = { pPhi: sphPphi, playing: sPlaying, speed: animSpeed, showForces: showForces3D };
  const sphRef = useRef({
    t: 0,
    y: [1.05, 0, 0.45], // [theta, dtheta, phi]
    trail: [] as { x: number; y: number; z: number }[],
  });
  const [, setSTick] = useState(0);

  // Tab 4: 双摆系统与混沌
  const [dpTh1, setDpTh1] = useState(2.05);
  const [dpTh2, setDpTh2] = useState(2.15);
  const [twinMode, setTwinMode] = useState(true);
  const [dpRightMode, setDpRightMode] = useState<'config' | 'energy'>('config');
  const [dPlaying, setDPlaying] = useState(true);
  const dpRef = useRef({
    t: 0,
    y1: [2.05, 0, 2.15, 0],
    y2: [2.051, 0, 2.15, 0],
    trail1: [] as { x: number; y: number; th1: number; th2: number }[],
    trail2: [] as { x: number; y: number; th1: number; th2: number }[],
    energyHist: [] as { t: number; T: number; V: number; E: number }[],
  });
  const [, setDTick] = useState(0);

  const resetWedge = (vx0 = initVx) => {
    wedgeRef.current = { t: 0, y: [0, vx0, 0.12, 0], hist: [] };
    setWTick((n) => n + 1);
  };

  const resetHoop = (th0 = hoopTheta0) => {
    hoopRef.current = { t: 0, ringPhi: 0.58, y: [th0, 0.2], hist: [], trail3D: [] };
    setHTick((n) => n + 1);
  };

  const resetSph = (th0 = sphTh0) => {
    sphRef.current = { t: 0, y: [th0, 0, 0.45], trail: [] };
    setSTick((n) => n + 1);
  };

  const resetDp = (a1 = dpTh1, a2 = dpTh2) => {
    dpRef.current = {
      t: 0,
      y1: [a1, 0, a2, 0],
      y2: [a1 + 0.001, 0, a2, 0],
      trail1: [],
      trail2: [],
      energyHist: [],
    };
    setDTick((n) => n + 1);
  };

  // 例题与导学步骤参数联动
  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-3-1') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as TabKey);
    if (targetTab === 'wedge') {
      if (typeof params.massRatio === 'number') setMassRatio(params.massRatio);
      if (typeof params.wedgeAlphaDeg === 'number') setWedgeAlphaDeg(params.wedgeAlphaDeg);
      const nvx = typeof params.initVx === 'number' ? params.initVx : initVx;
      if (typeof params.initVx === 'number') setInitVx(nvx);
      resetWedge(nvx);
      setWPlaying(true);
    } else if (targetTab === 'hoop') {
      const nw = typeof params.omega === 'number' ? params.omega : 4.4;
      const nt = typeof params.theta0 === 'number' ? params.theta0 : 0.35;
      setHoopOmega(nw);
      setHoopTheta0(nt);
      if (params.rightMode === 'energy' || params.rightMode === 'veff') {
        setHoopRightMode(params.rightMode);
      }
      resetHoop(nt);
      setHPlaying(true);
    }
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // Tab 1: 可动斜面 RK4 循环
  useEffect(() => {
    if (tab !== 'wedge' || !wPlaying) return;
    let raf = 0;
    let last = performance.now();
    const m = 1.0;
    const M = massRatio * m;
    const alpha = (wedgeAlphaDeg * Math.PI) / 180;
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const ddS = ((M + m) * G * sinA) / (M + m * sinA * sinA);
    const ddX = -(m * cosA * ddS) / (M + m);

    const ode = (_t: number, y: readonly number[]) => [y[1], ddX, y[3], ddS];

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.03) * 0.48 * animSpeed;
      last = now;
      const st = wedgeRef.current;
      const res = rk4Substep(ode, st.t, st.y, dt, 4);
      st.t = res.t;
      st.y = res.y;
      const [, dX, sPos, dS] = st.y;
      const pWedge = M * dX;
      const pBlock = m * (dX + dS * cosA);
      st.hist.push({ t: st.t, pWedge, pBlock, pTotal: pWedge + pBlock });
      if (st.hist.length > 220) st.hist.shift();
      if (sPos > 2.15) {
        resetWedge(initVx);
        return;
      }
      setWTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, wPlaying, massRatio, wedgeAlphaDeg, initVx, animSpeed]);

  // Tab 4: 双摆 RK4 循环
  useEffect(() => {
    if (tab !== 'doublePendulum' || !dPlaying) return;
    let raf = 0;
    let last = performance.now();

    const dpOde = (_t: number, y: readonly number[]) => {
      const [t1, w1, t2, w2] = y;
      const d = t1 - t2;
      const sinD = Math.sin(d);
      const cosD = Math.cos(d);
      const den = 2 - cosD * cosD;
      const a1 =
        (-G * (2 * Math.sin(t1) - Math.sin(t2) * cosD) -
          sinD * (w2 * w2 + w1 * w1 * cosD)) /
        den;
      const a2 = (sinD * (2 * w1 * w1 + 2 * G * Math.cos(t1) + w2 * w2 * cosD)) / den;
      return [w1, a1, w2, a2];
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.03) * animSpeed;
      last = now;
      const s = dpRef.current;
      const r1 = rk4Substep(dpOde, s.t, s.y1, dt, 8);
      const r2 = rk4Substep(dpOde, s.t, s.y2, dt, 8);
      s.t = r1.t;
      s.y1 = r1.y;
      s.y2 = r2.y;

      const x1 = Math.sin(s.y1[0]) + Math.sin(s.y1[2]);
      const y1 = -Math.cos(s.y1[0]) - Math.cos(s.y1[2]);
      const x2 = Math.sin(s.y2[0]) + Math.sin(s.y2[2]);
      const y2 = -Math.cos(s.y2[0]) - Math.cos(s.y2[2]);
      s.trail1.push({ x: x1, y: y1, th1: s.y1[0], th2: s.y1[2] });
      s.trail2.push({ x: x2, y: y2, th1: s.y2[0], th2: s.y2[2] });
      if (s.trail1.length > 260) s.trail1.shift();
      if (s.trail2.length > 260) s.trail2.shift();

      const en = calcDpEnergy(s.y1);
      s.energyHist.push({ t: s.t, ...en });
      if (s.energyHist.length > 240) s.energyHist.shift();

      setDTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab, dPlaying, animSpeed]);

  // 计算球面摆能量与转折点区间
  const sphEnergy = useMemo(() => {
    const l = 1.4;
    const [th, dth] = sphRef.current.y;
    return 0.5 * l * l * dth * dth + evalSphVeff(th, sphPphi, l);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sphPphi, sphTh0, sphRef.current.t]);

  // 实时公式条
  const formulaLatex = useMemo(() => {
    if (tab === 'wedge') {
      const [, dX, , dS] = wedgeRef.current.y;
      const a = (wedgeAlphaDeg * Math.PI) / 180;
      const pX = (massRatio + 1) * dX + dS * Math.cos(a);
      return `\\frac{\\partial L}{\\partial X} = 0 \\implies p_X = (M+m)\\dot{X} + m\\dot{s}\\cos\\alpha = \\textcolor{#D99B26}{${fmt(pX, 3)}} \\equiv \\text{const}`;
    }
    if (tab === 'hoop') {
      const [th, dth] = hoopRef.current.y;
      const R = 1.0;
      const T2 = 0.5 * R * R * dth * dth;
      const T0 = 0.5 * R * R * hoopOmega * hoopOmega * Math.sin(th) ** 2;
      const V = -G * R * Math.cos(th);
      const hVal = T2 - T0 + V;
      const EVal = T2 + T0 + V;
      const wc = Math.sqrt(G / R);
      const isStatic = Math.abs(hoopOmega) < 1e-3;
      const eqSuffix =
        hoopOmega > wc
          ? `,\\; \\textcolor{#0D9488}{\\theta_{\\text{eq}} = ${fmt((Math.acos(G / (R * hoopOmega * hoopOmega)) * 180) / Math.PI, 1)}^\\circ}`
          : '';
      return `\\omega = \\textcolor{#4F6D9A}{${fmt(hoopOmega, 2)}} ${
        hoopOmega > wc ? '>' : '<'
      } \\omega_c=${fmt(wc, 2)}${eqSuffix}, \\quad \\textcolor{#D99B26}{h = ${fmt(hVal, 2)}\\,\\text{J}\\;(\\text{守恒})}, \\quad \\textcolor{${
        isStatic ? '#0D9488' : '#E11D48'
      }}{E = T+V = ${fmt(EVal, 2)}\\,\\text{J}\\;(${isStatic ? '\\text{定常: }E=h' : '\\text{波动}'})}`;
    }
    if (tab === 'spherical') {
      const [th] = sphRef.current.y;
      return `p_\\phi = ml^2\\sin^2\\theta\\,\\dot{\\phi} = \\textcolor{#D99B26}{${fmt(sphPphi, 2)}}, \\quad V_{\\text{eff}}(\\theta) = \\frac{p_\\phi^2}{2ml^2\\sin^2\\theta} - mgl\\cos\\theta, \\quad \\theta = \\textcolor{#4F6D9A}{${fmt((th * 180) / Math.PI, 1)}^\\circ}`;
    }
    const diff = Math.hypot(dpRef.current.y1[0] - dpRef.current.y2[0], dpRef.current.y1[2] - dpRef.current.y2[2]);
    const liveE = calcDpEnergy(dpRef.current.y1).E;
    return `E = T + V = \\textcolor{#D99B26}{${fmt(liveE, 2)}\\,\\text{J}}, \\quad ${
      twinMode
        ? `\\|\\Delta\\boldsymbol{\\theta}(t)\\| = \\textcolor{#E11D48}{${fmt(diff, 3)}\\,\\text{rad}} \\;(\\text{初值仅差 } 0.001)`
        : `(\\theta_1,\\theta_2) = (\\textcolor{#4F6D9A}{${fmt(dpRef.current.y1[0], 2)}},\\;\\textcolor{#0D9488}{${fmt(dpRef.current.y1[2], 2)}})`
    }`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, massRatio, wedgeAlphaDeg, initVx, hoopOmega, hoopTheta0, sphPphi, sphTh0, dpTh1, dpTh2, twinMode, wedgeRef.current.t, hoopRef.current.t, sphRef.current.t, dpRef.current.t]);

  const secondaryControls =
    tab === 'hoop' ? (
      <>
        <ToggleChip
          active={hoopRightMode === 'veff'}
          label="有效势能分岔"
          accent="amber"
          onClick={() => setHoopRightMode('veff')}
        />
        <ToggleChip
          active={hoopRightMode === 'energy'}
          label="广义能量 h vs 机械能 E"
          accent="red"
          onClick={() => setHoopRightMode('energy')}
        />
        <ToggleChip
          active={showForces3D}
          label="受力矢量 (mg, N)"
          accent="blue"
          onClick={() => setShowForces3D((v) => !v)}
        />
      </>
    ) : tab === 'spherical' ? (
      <ToggleChip
        active={showForces3D}
        label="受力矢量 (mg, T)"
        accent="blue"
        onClick={() => setShowForces3D((v) => !v)}
      />
    ) : tab === 'doublePendulum' ? (
      <>
        <ToggleChip
          active={twinMode}
          label="双生轨迹对比 (Δ=0.001)"
          accent="red"
          onClick={() => {
            setTwinMode((v) => !v);
            resetDp(dpTh1, dpTh2);
          }}
        />
        <ToggleChip
          active={dpRightMode === 'energy'}
          label={dpRightMode === 'config' ? '切至能量曲线' : '切至位形空间'}
          accent="amber"
          onClick={() => setDpRightMode((m) => (m === 'config' ? 'energy' : 'config'))}
        />
      </>
    ) : undefined;

  return (
    <InteractiveCard
      id="model-5-3-1"
      figureCode="交互 5.3.1"
      title="经典拉格朗日动力学实验室（循环积分、有效势能分岔、h ≠ E 与混沌）"
      highlighted={highlighted}
      tabs={[
        { id: 'wedge', label: '可动光滑斜面（循环积分）' },
        { id: 'hoop', label: '旋转竖直圆环（3D · h ≠ E）' },
        { id: 'spherical', label: '球面摆（3D · 等效势阱）' },
        { id: 'doublePendulum', label: '双摆系统（混沌发散）' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as TabKey)}
      controls={
        tab === 'wedge' ? (
          <>
            <SliderControl
              label="质量比 M/m"
              latexLabel="M/m"
              value={massRatio}
              min={0.5}
              max={5.0}
              step={0.1}
              digits={1}
              accentColor={PHYS_COLORS.blue}
              onChange={(v) => {
                setMassRatio(v);
                resetWedge(initVx);
              }}
            />
            <SliderControl
              label="斜面倾角 α"
              latexLabel="\alpha"
              value={wedgeAlphaDeg}
              min={20}
              max={55}
              step={1}
              digits={0}
              unit="°"
              onChange={(v) => {
                setWedgeAlphaDeg(v);
                resetWedge(initVx);
              }}
            />
            <SliderControl
              label="初始水平速"
              latexLabel="\dot{X}_0"
              value={initVx}
              min={-1.0}
              max={1.2}
              step={0.1}
              digits={1}
              unit="m/s"
              accentColor={PHYS_COLORS.amber}
              onChange={(v) => {
                setInitVx(v);
                resetWedge(v);
              }}
            />
            <PlayControls
              playing={wPlaying}
              onTogglePlay={() => setWPlaying((p) => !p)}
              onReset={() => resetWedge(initVx)}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        ) : tab === 'hoop' ? (
          <>
            <SliderControl
              label="转速 ω (ωc≈3.13)"
              latexLabel="\omega"
              value={hoopOmega}
              min={0.0}
              max={6.0}
              step={0.1}
              digits={1}
              unit="rad/s"
              accentColor={PHYS_COLORS.blue}
              onChange={(v) => {
                setHoopOmega(v);
                hoopRef.current.hist = [];
              }}
            />
            <SliderControl
              label="初始偏角 θ₀"
              latexLabel="\theta_0"
              value={hoopTheta0}
              min={0.1}
              max={2.4}
              step={0.05}
              digits={2}
              unit="rad"
              accentColor={PHYS_COLORS.amber}
              onChange={(v) => {
                setHoopTheta0(v);
                resetHoop(v);
              }}
            />
            <PlayControls
              playing={hPlaying}
              onTogglePlay={() => setHPlaying((p) => !p)}
              onReset={() => resetHoop(hoopTheta0)}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        ) : tab === 'spherical' ? (
          <>
            <SliderControl
              label="角动量 p_φ"
              latexLabel="p_\phi"
              value={sphPphi}
              min={0.35}
              max={2.4}
              step={0.05}
              digits={2}
              accentColor={PHYS_COLORS.amber}
              onChange={(v) => {
                setSphPphi(v);
                resetSph(sphTh0);
              }}
            />
            <SliderControl
              label="释放极角 θ₀"
              latexLabel="\theta_0"
              value={sphTh0}
              min={0.4}
              max={2.2}
              step={0.05}
              digits={2}
              unit="rad"
              accentColor={PHYS_COLORS.blue}
              onChange={(v) => {
                setSphTh0(v);
                resetSph(v);
              }}
            />
            <PlayControls
              playing={sPlaying}
              onTogglePlay={() => setSPlaying((p) => !p)}
              onReset={() => resetSph(sphTh0)}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        ) : (
          <>
            <SliderControl
              label="初始 θ₁"
              latexLabel="\theta_1"
              value={dpTh1}
              min={0.4}
              max={3.0}
              step={0.05}
              digits={2}
              accentColor={PHYS_COLORS.blue}
              onChange={(v) => {
                setDpTh1(v);
                resetDp(v, dpTh2);
              }}
            />
            <SliderControl
              label="初始 θ₂"
              latexLabel="\theta_2"
              value={dpTh2}
              min={0.4}
              max={3.0}
              step={0.05}
              digits={2}
              accentColor={PHYS_COLORS.teal}
              onChange={(v) => {
                setDpTh2(v);
                resetDp(dpTh1, v);
              }}
            />
            <PlayControls
              playing={dPlaying}
              onTogglePlay={() => setDPlaying((p) => !p)}
              onReset={() => resetDp(dpTh1, dpTh2)}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        )
      }
      secondaryControls={secondaryControls}
      formulaLatex={formulaLatex}
    >
      {/* TAB 1: 可动光滑斜面 */}
      {tab === 'wedge' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={290}
            title="光滑水平面：斜面后退 X(t) 与滑块下滑 s(t)"
            deps={[wedgeRef.current.t, massRatio, wedgeAlphaDeg, initVx]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: -2.0, xMax: 3.0, yMin: -0.25, yMax: 2.1 },
                { xLabel: 'x (m)', yLabel: 'y (m)' }
              );
              const [X, , sPos] = wedgeRef.current.y;
              const a = (wedgeAlphaDeg * Math.PI) / 180;
              const wedgeLen = 2.2;
              const wBase = wedgeLen * Math.cos(a);
              const wHigh = wedgeLen * Math.sin(a);
              const screenSlopeAng = Math.atan2(
                tf.toY(0) - tf.toY(wHigh),
                tf.toX(X + wBase) - tf.toX(X)
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 斜面实体
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.blueSoft;
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(tf.toX(X), tf.toY(0));
              ctx.lineTo(tf.toX(X), tf.toY(wHigh));
              ctx.lineTo(tf.toX(X + wBase), tf.toY(0));
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // 滑块位置（使用屏幕坐标系实际倾角，滑块严格贴合斜面）
              const bx = X + sPos * Math.cos(a);
              const by = wHigh - sPos * Math.sin(a);
              const px = tf.toX(bx);
              const py = tf.toY(by);
              ctx.translate(px, py);
              ctx.rotate(screenSlopeAng);
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.strokeStyle = PHYS_COLORS.ink;
              ctx.lineWidth = 1.6;
              ctx.fillRect(-10, -14, 20, 14);
              ctx.strokeRect(-10, -14, 20, 14);
              ctx.restore();

              // 质心水平坐标虚线
              const xCom = (massRatio * (X + wBase / 3) + bx) / (massRatio + 1);
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.teal;
              ctx.setLineDash([4, 3]);
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(tf.toX(xCom), tf.plotTop);
              ctx.lineTo(tf.toX(xCom), tf.toY(0));
              ctx.stroke();
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText('质心 x_cm', tf.toX(xCom) + 5, tf.plotTop + 18);
              ctx.restore();

              ctx.restore();
            }}
          />

          <Canvas2D
            height={290}
            title="广义动量守恒：p_X ≡ 常数（L 不显含循环坐标 X）"
            deps={[wedgeRef.current.t, massRatio, wedgeAlphaDeg, initVx]}
            draw={(ctx, w, h) => {
              const hist = wedgeRef.current.hist;
              const maxT = Math.max(1.2, hist[hist.length - 1]?.t ?? 1.2);
              const vals = hist.flatMap((d) => [d.pWedge, d.pBlock, d.pTotal]);
              const vMax = Math.max(3.5, ...vals.map((v) => Math.abs(v))) * 1.42;

              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: maxT, yMin: -vMax, yMax: vMax },
                { xLabel: 't (s)', yLabel: 'p (kg·m/s)' }
              );

              const drawSeries = (getter: (d: (typeof hist)[0]) => number, color: string, lw: number, dashed = false) => {
                if (hist.length < 2) return;
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = lw;
                if (dashed) ctx.setLineDash([4, 3]);
                ctx.beginPath();
                hist.forEach((d, i) => {
                  const px = tf.toX(d.t);
                  const py = tf.toY(getter(d));
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              };

              drawSeries((d) => d.pWedge, PHYS_COLORS.blue, 1.8, true);
              drawSeries((d) => d.pBlock, PHYS_COLORS.teal, 1.8, true);
              drawSeries((d) => d.pTotal, PHYS_COLORS.amber, 2.8, false);

              // 图例标注
              ctx.save();
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.fillText('— 总广义动量 p_X（严格守恒直线）', tf.plotLeft + 8, tf.plotTop + 16);
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.fillText('-- 斜面动量 M·dX/dt', tf.plotLeft + 8, tf.plotTop + 32);
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText('-- 滑块水平动量 m(dX/dt + ds/dt·cosα)', tf.plotLeft + 8, tf.plotTop + 48);
              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 2: 3D 匀速转动竖直圆环（有效势能分岔 & h ≠ E） */}
      {tab === 'hoop' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ThreeViewport
            height={295}
            title="3D 匀速旋转竖直圆环（ω 绕竖直轴）"
            cameraPosition={[3.95, 2.2, 4.25]}
            cameraTarget={[0, -0.18, 0]}
            legend={[
              { color: '#E11D48', label: '红箭 mg 重力' },
              { color: '#2563EB', label: '蓝箭 N 圆环支持力' },
              { color: '#D99B26', label: '黄弧 ω 旋转与轨迹' },
              { color: '#0D9488', label: '绿环 稳定平衡角 θ_eq' },
            ]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 1.9, ['x', 'z', 'y'], { invertZ: true });
              const floorY = -1.82;
              addStudioFloor(scene, floorY, 2.0);

              const R = 1.15;
              const spinGroup = new THREE.Group();
              scene.add(spinGroup);

              // 竖直金属转轴 + 底部驱动电机底座（延展至 floorY 确保 mg 箭尖绝不穿地）
              const spindleMat = new THREE.MeshStandardMaterial({
                color: 0x64748b,
                roughness: 0.36,
                metalness: 0.14,
              });
              const spindleTop = 1.44;
              const spindleH = spindleTop - floorY;
              const spindle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.022, 0.022, spindleH, 16),
                spindleMat
              );
              spindle.position.y = (spindleTop + floorY) * 0.5;
              spindle.castShadow = true;
              scene.add(spindle);

              const motorBase = new THREE.Mesh(
                new THREE.CylinderGeometry(0.14, 0.21, 0.14, 24),
                new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.15 })
              );
              motorBase.position.y = floorY + 0.07;
              motorBase.castShadow = true;
              motorBase.receiveShadow = true;
              scene.add(motorBase);

              // 顶部 ω 旋转方向弧形箭头与标签
              const spinArrow = createCurvedSpinArrow(0.32, 0xd99b26);
              spinArrow.position.y = 1.32;
              scene.add(spinArrow);
              const omegaLabel = createBadgeSprite('ω', '#B45309', '#F59E0B', 0.24);
              omegaLabel.position.set(0.48, 1.34, 0);
              scene.add(omegaLabel);

              // 明亮柔和立体的板岩蓝圆环（低金属度避免黑化，凸显圆柱立体高光）
              const hoopMesh = new THREE.Mesh(
                new THREE.TorusGeometry(R, 0.044, 24, 72),
                new THREE.MeshStandardMaterial({ color: 0x4b74ab, roughness: 0.32, metalness: 0.12 })
              );
              hoopMesh.castShadow = true;
              spinGroup.add(hoopMesh);

              // 极淡半透明圆环面片，让肉眼在任何角度都立刻辨认圆环所在 3D 平面
              const hoopPlaneDisc = new THREE.Mesh(
                new THREE.CircleGeometry(R - 0.04, 48),
                new THREE.MeshBasicMaterial({
                  color: 0x4f6d9a,
                  transparent: true,
                  opacity: 0.06,
                  side: THREE.DoubleSide,
                  depthWrite: false,
                })
              );
              spinGroup.add(hoopPlaneDisc);

              // 底部投影直径线（紧贴圆台随圆环旋转，强化立体方位感）
              const floorProjLine = new THREE.Line(
                new THREE.BufferGeometry().setFromPoints([
                  new THREE.Vector3(-R, floorY + 0.008, 0),
                  new THREE.Vector3(R, floorY + 0.008, 0),
                ]),
                new THREE.LineBasicMaterial({ color: 0x4f6d9a, transparent: true, opacity: 0.35 })
              );
              spinGroup.add(floorProjLine);

              // 琥珀金质感小珠（明亮高光层次）
              const bead = new THREE.Mesh(
                new THREE.SphereGeometry(0.12, 28, 28),
                new THREE.MeshStandardMaterial({ color: 0xe2a225, roughness: 0.24, metalness: 0.12 })
              );
              bead.castShadow = true;
              spinGroup.add(bead);

              // 小珠到圆心的半径虚线 + 极角 θ 扇形参考弧
              const radialLineGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, -R, 0),
              ]);
              const radialLine = new THREE.Line(
                radialLineGeo,
                new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.5 })
              );
              spinGroup.add(radialLine);

              const arcMaxSegs = 28;
              const thetaArcPts = new Float32Array((arcMaxSegs + 1) * 3);
              const thetaArcGeo = new THREE.BufferGeometry();
              thetaArcGeo.setAttribute('position', new THREE.BufferAttribute(thetaArcPts, 3));
              const thetaArc = new THREE.Line(
                thetaArcGeo,
                new THREE.LineBasicMaterial({ color: 0x0d9488 })
              );
              spinGroup.add(thetaArc);
              const thetaLabel = createBadgeSprite('θ', '#0F766E', '#14B8A6', 0.22);
              spinGroup.add(thetaLabel);

              // 小珠垂直投影线与台面影点
              const dropGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, floorY, 0),
              ]);
              const dropLine = new THREE.Line(
                dropGeo,
                new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.4 })
              );
              spinGroup.add(dropLine);

              // 实体 3D 受力箭头：重力 mg（珊瑚红）+ 精确 3D 圆环支持力 N（皇家蓝）
              const mgArrow = createVectorArrow3D(0xe11d48, { shaftRadius: 0.022, headRadius: 0.058, headLength: 0.15 });
              const nArrow = createVectorArrow3D(0x2563eb, { shaftRadius: 0.022, headRadius: 0.058, headLength: 0.15 });
              spinGroup.add(mgArrow.group, nArrow.group);

              const mgLabel = createBadgeSprite('mg', '#BE123C', '#FB7185', 0.24);
              const nLabel = createBadgeSprite('N', '#1D4ED8', '#60A5FA', 0.24);
              spinGroup.add(mgLabel, nLabel);

              // 分岔新稳定平衡位置水平光环（当 ω > ω_c 时显示）
              const eqCircleGeo = new THREE.TorusGeometry(1, 0.015, 12, 64);
              eqCircleGeo.rotateX(Math.PI / 2);
              const eqCircle = new THREE.Mesh(
                eqCircleGeo,
                new THREE.MeshStandardMaterial({
                  color: 0x0d9488,
                  roughness: 0.35,
                  transparent: true,
                  opacity: 0.72,
                })
              );
              scene.add(eqCircle);

              // 空间螺旋轨迹尾迹
              const maxTrail = 220;
              const trailPos = new Float32Array(maxTrail * 3);
              const trailGeo = new THREE.BufferGeometry();
              trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
              trailGeo.setDrawRange(0, 0);
              const trailLine = new THREE.Line(
                trailGeo,
                new THREE.LineBasicMaterial({ color: 0xd99b26, transparent: true, opacity: 0.65 })
              );
              scene.add(trailLine);

              const localOrigin = new THREE.Vector3();
              const downDir = new THREE.Vector3(0, -1, 0);
              const nVecLocal = new THREE.Vector3();

              let frameCnt = 0;
              return {
                onFrame: (rawDt) => {
                  const { omega, playing, speed, showForces } = hoopParamsRef.current;
                  const dt = rawDt * speed;
                  const s = hoopRef.current;
                  const physR = 1.0;

                  if (playing) {
                    const ode = (_t: number, y: readonly number[]) => {
                      const [th, dth] = y;
                      return [dth, (omega * omega * Math.cos(th) - G / physR) * Math.sin(th)];
                    };
                    const res = rk4Substep(ode, s.t, s.y, dt, 6);
                    s.t = res.t;
                    s.y = res.y;
                    s.ringPhi += omega * dt;

                    const [th, dth] = s.y;
                    const T2 = 0.5 * physR * physR * dth * dth;
                    const T0 = 0.5 * physR * physR * omega * omega * Math.sin(th) ** 2;
                    const V = -G * physR * Math.cos(th);
                    s.hist.push({ t: s.t, h: T2 - T0 + V, E: T2 + T0 + V });
                    if (s.hist.length > 260) s.hist.shift();
                  }

                  const [th, dth] = s.y;
                  spinGroup.rotation.y = s.ringPhi;
                  const bx = R * Math.sin(th);
                  const by = -R * Math.cos(th);
                  bead.position.set(bx, by, 0);
                  spinArrow.visible = omega > 0.05;
                  omegaLabel.visible = omega > 0.05;

                  // 更新半径参考线、垂线与 θ 夹角弧（将 th 包裹到 [-π, π]，绝不形成多圈星形折线）
                  const radArr = radialLineGeo.attributes.position.array as Float32Array;
                  radArr[3] = bx;
                  radArr[4] = by;
                  radialLineGeo.attributes.position.needsUpdate = true;

                  const dArr = dropGeo.attributes.position.array as Float32Array;
                  dArr[0] = bx;
                  dArr[1] = by;
                  dArr[3] = bx;
                  dArr[4] = floorY + 0.008;
                  dropGeo.attributes.position.needsUpdate = true;

                  let thWrapped = ((th + Math.PI) % (2 * Math.PI)) - Math.PI;
                  if (thWrapped < -Math.PI) thWrapped += 2 * Math.PI;

                  const arcR = 0.42;
                  const showArc = Math.abs(thWrapped) > 0.14;
                  thetaArc.visible = showArc;
                  thetaLabel.visible = showArc;
                  if (showArc) {
                    const tArr = thetaArcGeo.attributes.position.array as Float32Array;
                    for (let i = 0; i <= arcMaxSegs; i++) {
                      const a = (thWrapped * i) / arcMaxSegs;
                      tArr[i * 3] = arcR * Math.sin(a);
                      tArr[i * 3 + 1] = -arcR * Math.cos(a);
                      tArr[i * 3 + 2] = 0;
                    }
                    thetaArcGeo.attributes.position.needsUpdate = true;
                    thetaLabel.position.set(
                      (arcR + 0.17) * Math.sin(thWrapped * 0.5),
                      -(arcR + 0.17) * Math.cos(thWrapped * 0.5),
                      0
                    );
                  }

                  // 更新精确 3D 受力矢量：重力 mg 与圆环约束支持力 N（含垂直圆环平面的切向推力 N_φ）
                  localOrigin.set(bx, by, 0);
                  if (showForces) {
                    const mgLen = 0.56;
                    mgArrow.setVector(localOrigin, downDir, mgLen);
                    mgLabel.visible = true;
                    mgLabel.position.set(bx + 0.14, by - mgLen - 0.12, 0);

                    const sinTh = Math.sin(th);
                    const cosTh = Math.cos(th);
                    const nRadialOut = -(G * cosTh + physR * dth * dth + physR * omega * omega * sinTh * sinTh);
                    const nPhi = 2 * physR * omega * dth * cosTh;
                    // spinGroup 局部坐标中 +ê_φ 沿 -Z，故 N_local = (N_r sinθ, -N_r cosθ, -N_φ)
                    nVecLocal.set(nRadialOut * sinTh, -nRadialOut * cosTh, -nPhi);
                    const nMag = nVecLocal.length();
                    const nLen = nMag < 0.08 ? 0 : Math.min(1.02, (nMag / G) * 0.52);
                    nArrow.setVector(localOrigin, nVecLocal, nLen);
                    nLabel.visible = nMag > 0.25;
                    if (nLabel.visible) {
                      const nUnit = nVecLocal.clone().normalize();
                      nLabel.position.set(
                        bx + nUnit.x * (nLen + 0.18),
                        by + nUnit.y * (nLen + 0.18),
                        nUnit.z * (nLen + 0.18)
                      );
                    }
                  } else {
                    mgArrow.setVisible(false);
                    nArrow.setVisible(false);
                    mgLabel.visible = false;
                    nLabel.visible = false;
                  }

                  // 世界坐标轨迹（挂在 hoopRef.current.trail3D 上，重置或暂停均可立即同步清空）
                  const worldBead = new THREE.Vector3(bx, by, 0).applyAxisAngle(
                    new THREE.Vector3(0, 1, 0),
                    s.ringPhi
                  );
                  if (playing) {
                    s.trail3D.push({ x: worldBead.x, y: worldBead.y, z: worldBead.z });
                    if (s.trail3D.length > maxTrail) s.trail3D.shift();
                  }
                  const arr = trailGeo.attributes.position.array as Float32Array;
                  for (let i = 0; i < s.trail3D.length; i++) {
                    arr[i * 3] = s.trail3D[i].x;
                    arr[i * 3 + 1] = s.trail3D[i].y;
                    arr[i * 3 + 2] = s.trail3D[i].z;
                  }
                  trailGeo.setDrawRange(0, s.trail3D.length);
                  trailGeo.attributes.position.needsUpdate = true;

                  // 更新分岔稳定平衡圆环显示
                  if (omega * omega > G / physR) {
                    const cosEq = G / (physR * omega * omega);
                    const sinEq = Math.sqrt(Math.max(0, 1 - cosEq * cosEq));
                    eqCircle.visible = true;
                    eqCircle.scale.set(R * sinEq, 1, R * sinEq);
                    eqCircle.position.y = -R * cosEq;
                  } else {
                    eqCircle.visible = false;
                  }

                  frameCnt++;
                  if (playing && frameCnt % 2 === 0) setHTick((n) => (n + 1) % 10000);
                },
              };
            }}
          />

          {hoopRightMode === 'veff' ? (
            <Canvas2D
              height={290}
              title="有效势能 V_eff(θ) 与叉式分岔（临界值 ωc = √(g/R) ≈ 3.13）"
              deps={[hoopOmega, hoopTheta0, hoopRef.current.t]}
              draw={(ctx, w, h) => {
                const veff = (th: number) => -G * Math.cos(th) - 0.5 * hoopOmega * hoopOmega * Math.sin(th) ** 2;
                const vMinExact =
                  hoopOmega * hoopOmega > G
                    ? -0.5 * hoopOmega * hoopOmega - (G * G) / (2 * hoopOmega * hoopOmega)
                    : -G;
                const yMin = Math.min(-12, vMinExact - 2.5);
                const yMax = 12;

                const tf = drawAcademicAxes(
                  ctx,
                  w,
                  h,
                  { xMin: -Math.PI, xMax: Math.PI, yMin, yMax },
                  {
                    xLabel: 'θ',
                    yLabel: 'V_eff',
                    xTicks: [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI],
                    xTickFormat: (v) =>
                      Math.abs(v) < 0.05 ? '0' : `${Math.round((v / Math.PI) * 2) / 2}π`,
                  }
                );

                ctx.save();
                ctx.beginPath();
                ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
                ctx.clip();

                // V_eff 曲线
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.blue;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                for (let i = 0; i <= 180; i++) {
                  const th = -Math.PI + (2 * Math.PI * i) / 180;
                  const px = tf.toX(th);
                  const py = tf.toY(veff(th));
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.stroke();
                ctx.restore();

                // 守恒广义能量水平线 h
                const [curTh, curDth] = hoopRef.current.y;
                const hVal = 0.5 * curDth * curDth + veff(curTh);
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.amber;
                ctx.setLineDash([4, 3]);
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(tf.plotLeft, tf.toY(hVal));
                ctx.lineTo(tf.plotRight, tf.toY(hVal));
                ctx.stroke();
                ctx.restore();

                // 平衡点标记（θ=0 以及超临界分岔点）
                const isSuper = hoopOmega * hoopOmega > G;
                ctx.save();
                ctx.fillStyle = isSuper ? PHYS_COLORS.red : PHYS_COLORS.teal;
                ctx.beginPath();
                ctx.arc(tf.toX(0), tf.toY(veff(0)), 4.5, 0, Math.PI * 2);
                ctx.fill();

                if (isSuper) {
                  const thEq = Math.acos(G / (hoopOmega * hoopOmega));
                  ctx.fillStyle = PHYS_COLORS.teal;
                  for (const sgn of [-1, 1]) {
                    ctx.beginPath();
                    ctx.arc(tf.toX(sgn * thEq), tf.toY(veff(sgn * thEq)), 4.5, 0, Math.PI * 2);
                    ctx.fill();
                  }
                  ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.fillStyle = PHYS_COLORS.red;
                  ctx.fillText('θ=0 翻转为不稳定极大值', tf.toX(0), Math.max(tf.plotTop + 14, tf.toY(veff(0)) - 12));
                } else {
                  ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.fillStyle = PHYS_COLORS.teal;
                  ctx.fillText('θ=0 稳定极小值', tf.toX(0), Math.min(tf.plotBottom - 10, tf.toY(veff(0)) - 12));
                }

                // 当前小珠状态点
                let wrapTh = ((curTh + Math.PI) % (2 * Math.PI)) - Math.PI;
                if (wrapTh < -Math.PI) wrapTh += 2 * Math.PI;
                ctx.fillStyle = PHYS_COLORS.amber;
                ctx.beginPath();
                ctx.arc(tf.toX(wrapTh), tf.toY(veff(wrapTh)), 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                ctx.restore();

                ctx.restore();
              }}
            />
          ) : (
            <Canvas2D
              height={290}
              title="核心对比：广义能量 h 严格守恒 vs 机械能 E = T+V 剧烈波动"
              deps={[hoopOmega, hoopTheta0, hoopRef.current.t]}
              draw={(ctx, w, h) => {
                const hist = hoopRef.current.hist;
                const t0 = hist[0]?.t ?? 0;
                const t1 = Math.max(t0 + 2, hist[hist.length - 1]?.t ?? 2);
                const allV = hist.flatMap((d) => [d.h, d.E]);
                const rawMin = Math.min(-11, ...(allV.length ? allV : [-10]));
                const rawMax = Math.max(8, ...(allV.length ? allV : [6]));
                const span = Math.max(10, rawMax - rawMin);
                const vMin = rawMin - span * 0.08;
                const vMax = rawMax + span * 0.28;

                const tf = drawAcademicAxes(
                  ctx,
                  w,
                  h,
                  { xMin: t0, xMax: t1, yMin: vMin, yMax: vMax },
                  { xLabel: 't (s)', yLabel: 'Energy (J)' }
                );

                if (hist.length > 1) {
                  // 机械能 E（珊瑚红波动）
                  ctx.save();
                  ctx.strokeStyle = PHYS_COLORS.red;
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  hist.forEach((d, i) => {
                    const px = tf.toX(d.t);
                    const py = tf.toY(d.E);
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  });
                  ctx.stroke();

                  // 广义能量 h（琥珀金严格水平线）
                  ctx.strokeStyle = PHYS_COLORS.amber;
                  ctx.lineWidth = 2.6;
                  ctx.beginPath();
                  hist.forEach((d, i) => {
                    const px = tf.toX(d.t);
                    const py = tf.toY(d.h);
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  });
                  ctx.stroke();
                  ctx.restore();
                }

                ctx.save();
                const compact = w < 410;
                ctx.font = compact
                  ? `600 10.5px ${YOUYUAN_FONT_FAMILY}`
                  : `600 11px ${YOUYUAN_FONT_FAMILY}`;
                ctx.fillStyle = PHYS_COLORS.red;
                ctx.fillText(
                  compact ? '— 机械能 E=T+V（约束力做功→波动）' : '— 机械能 E = T + V（非定常约束反力做功 → 波动）',
                  tf.plotLeft + 8,
                  tf.plotTop + 16
                );
                ctx.fillStyle = PHYS_COLORS.amber;
                ctx.fillText(
                  compact ? '— 广义能量 h（∂L/∂t=0 → 守恒）' : '— 广义能量 h = T₂ - T₀ + V（∂L/∂t = 0 → 恒定）',
                  tf.plotLeft + 8,
                  tf.plotTop + 32
                );
                ctx.restore();
              }}
            />
          )}
        </div>
      )}

      {/* TAB 3: 3D 球面摆 */}
      {tab === 'spherical' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ThreeViewport
            height={295}
            title="3D 球面摆空间轨迹（被锁定在上下两纬圆之间）"
            cameraPosition={[3.55, 2.0, 3.75]}
            cameraTarget={[0, -0.4, 0]}
            legend={[
              { color: '#E11D48', label: '红箭 mg 重力' },
              { color: '#2563EB', label: '蓝箭 T 摆杆张力' },
              { color: '#0D9488', label: '青环 极角转折纬圆' },
              { color: '#4F6D9A', label: '蓝线 空间轨迹' },
            ]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 1.9, ['x', 'z', 'y'], { invertZ: true });
              const floorY = -2.05;
              addStudioFloor(scene, floorY, 2.05);
              const R = 1.4;

              // 半透明球面轮廓 + 顶部悬挂枢轴
              const sphereMesh = new THREE.Mesh(
                new THREE.SphereGeometry(R, 28, 20),
                new THREE.MeshBasicMaterial({
                  color: 0x4f6d9a,
                  wireframe: true,
                  transparent: true,
                  opacity: 0.11,
                })
              );
              scene.add(sphereMesh);

              const pivotHub = new THREE.Mesh(
                new THREE.SphereGeometry(0.072, 20, 20),
                new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.5 })
              );
              scene.add(pivotHub);

              // 实体拉丝钢摆杆（取代 1px 细线，立体感明显）
              const rodGeo = new THREE.CylinderGeometry(0.017, 0.017, R, 12);
              rodGeo.translate(0, R * 0.5, 0);
              const rodMesh = new THREE.Mesh(
                rodGeo,
                new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.36, metalness: 0.14 })
              );
              rodMesh.castShadow = true;
              scene.add(rodMesh);

              // 摆锤（琥珀金金属球）
              const bob = new THREE.Mesh(
                new THREE.SphereGeometry(0.115, 26, 26),
                new THREE.MeshStandardMaterial({ color: 0xe2a225, roughness: 0.24, metalness: 0.12 })
              );
              bob.castShadow = true;
              scene.add(bob);

              // 摆锤投影垂线
              const dropGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, -R, 0),
                new THREE.Vector3(0, floorY + 0.008, 0),
              ]);
              const dropLine = new THREE.Line(
                dropGeo,
                new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.42 })
              );
              scene.add(dropLine);

              // 上下极角转折纬圆（直观展示球面摆被锁在两圆环带之间）
              const makeBandRing = () => {
                const g = new THREE.TorusGeometry(1, 0.012, 10, 64);
                g.rotateX(Math.PI / 2);
                return new THREE.Mesh(
                  g,
                  new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.58 })
                );
              };
              const minRing = makeBandRing();
              const maxRing = makeBandRing();
              scene.add(minRing, maxRing);

              // 实体 3D 受力箭头：重力 mg（红）与摆杆张力 T（蓝）
              const mgArrow = createVectorArrow3D(0xe11d48, { shaftRadius: 0.02, headRadius: 0.055, headLength: 0.14 });
              const tArrow = createVectorArrow3D(0x2563eb, { shaftRadius: 0.02, headRadius: 0.055, headLength: 0.14 });
              const mgLabel = createBadgeSprite('mg', '#BE123C', '#FB7185', 0.24);
              const tLabel = createBadgeSprite('T', '#1D4ED8', '#60A5FA', 0.24);
              scene.add(mgArrow.group, tArrow.group, mgLabel, tLabel);

              // 3D 尾迹
              const maxPts = 360;
              const arr = new Float32Array(maxPts * 3);
              const tGeo = new THREE.BufferGeometry();
              tGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
              tGeo.setDrawRange(0, 0);
              const tLine = new THREE.Line(
                tGeo,
                new THREE.LineBasicMaterial({ color: 0x3b5984 })
              );
              scene.add(tLine);

              const upAxis = new THREE.Vector3(0, 1, 0);
              const downDir = new THREE.Vector3(0, -1, 0);
              const bobPos = new THREE.Vector3();
              const rodDir = new THREE.Vector3();

              let fCnt = 0;
              return {
                onFrame: (rawDt) => {
                  const { pPhi, playing, speed, showForces } = sphParamsRef.current;
                  const dt = rawDt * speed;
                  const s = sphRef.current;
                  if (playing && dt > 0) {
                    const ode = (_t: number, y: readonly number[]) => {
                      const [th, dth] = y;
                      const thSafe = Math.max(1e-4, Math.min(Math.PI - 1e-4, th));
                      const sinT = Math.max(1e-4, Math.sin(thSafe));
                      const ddth =
                        (pPhi * pPhi * Math.cos(thSafe)) / (R * R * R * R * sinT * sinT * sinT) -
                        (G / R) * Math.sin(thSafe);
                      const dphi = pPhi / (R * R * sinT * sinT);
                      return [dth, ddth, dphi];
                    };
                    // 极点自适应细步长 RK4，确保 1/sin³θ 离心势垒处能量严格守恒
                    let rem = dt;
                    let iter = 0;
                    while (rem > 1e-12 && iter < 400) {
                      const sinCur = Math.sin(Math.max(1e-4, Math.min(Math.PI - 1e-4, s.y[0])));
                      const stepLimit = sinCur < 0.28 ? 0.0006 : 0.0025;
                      const h = Math.min(rem, stepLimit);
                      const nextY = rk4Step(ode, s.t, s.y, h);
                      s.t += h;
                      s.y = [
                        Math.max(1e-4, Math.min(Math.PI - 1e-4, nextY[0])),
                        nextY[1],
                        nextY[2],
                      ];
                      rem -= h;
                      iter++;
                    }
                  }

                  const [th, dth, phi] = s.y;
                  const sinTh = Math.sin(th);
                  const cosTh = Math.cos(th);
                  // 右手物理坐标 (x, y, z) -> Three.js (x, z, -y)，保证 p_φ > 0 时俯视逆时针（L_z = +p_φ）
                  const x = R * sinTh * Math.cos(phi);
                  const y = -R * cosTh;
                  const z = -R * sinTh * Math.sin(phi);

                  bobPos.set(x, y, z);
                  bob.position.copy(bobPos);

                  rodDir.copy(bobPos).normalize();
                  if (rodDir.y < -0.9999) {
                    rodMesh.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
                  } else {
                    rodMesh.quaternion.setFromUnitVectors(upAxis, rodDir);
                  }

                  const dArr = dropGeo.attributes.position.array as Float32Array;
                  dArr[0] = x;
                  dArr[1] = y;
                  dArr[2] = z;
                  dArr[3] = x;
                  dArr[4] = floorY + 0.008;
                  dArr[5] = z;
                  dropGeo.attributes.position.needsUpdate = true;

                  // 精确二分更新总能 E 对应的转折极角纬圆
                  const safeSin = Math.max(1e-4, sinTh);
                  const curE = 0.5 * R * R * dth * dth + evalSphVeff(th, pPhi, R);
                  const { thMin, thMax } = computeSphericalTurningPoints(pPhi, curE, R);
                  minRing.scale.set(R * Math.sin(thMin), 1, R * Math.sin(thMin));
                  minRing.position.y = -R * Math.cos(thMin);
                  maxRing.scale.set(R * Math.sin(thMax), 1, R * Math.sin(thMax));
                  maxRing.position.y = -R * Math.cos(thMax);

                  // 更新受力矢量：重力 mg（红）+ 精确径向张力 T（蓝，沿摆杆指向原点；若 T<0 则沿外推）
                  if (showForces) {
                    const mgLen = 0.54;
                    mgArrow.setVector(bobPos, downDir, mgLen);
                    mgLabel.visible = true;
                    mgLabel.position.set(x + 0.14, y - mgLen - 0.12, z);

                    const tension =
                      G * cosTh + R * dth * dth + (pPhi * pPhi) / (R * R * R * safeSin * safeSin);
                    const tDir = rodDir.clone().multiplyScalar(tension >= 0 ? -1 : 1);
                    const tAbs = Math.abs(tension);
                    const tLen = tAbs < 0.08 ? 0 : Math.min(0.95, (tAbs / G) * 0.48);
                    tArrow.setVector(bobPos, tDir, tLen);
                    tLabel.visible = tAbs > 0.3;
                    if (tLabel.visible) {
                      tLabel.position.copy(bobPos).addScaledVector(tDir, tLen + 0.17);
                    }
                  } else {
                    mgArrow.setVisible(false);
                    tArrow.setVisible(false);
                    mgLabel.visible = false;
                    tLabel.visible = false;
                  }

                  if (playing) {
                    s.trail.push({ x, y, z });
                    if (s.trail.length > maxPts) s.trail.shift();
                  }
                  const posArr = tGeo.attributes.position.array as Float32Array;
                  for (let i = 0; i < s.trail.length; i++) {
                    posArr[i * 3] = s.trail[i].x;
                    posArr[i * 3 + 1] = s.trail[i].y;
                    posArr[i * 3 + 2] = s.trail[i].z;
                  }
                  tGeo.setDrawRange(0, s.trail.length);
                  tGeo.attributes.position.needsUpdate = true;

                  fCnt++;
                  if (playing && fCnt % 2 === 0) setSTick((n) => (n + 1) % 10000);
                },
              };
            }}
          />

          <Canvas2D
            height={290}
            title="等效势能阱 V_eff(θ) 与总能线 E 的转折点联动"
            deps={[sphPphi, sphTh0, sphRef.current.t]}
            draw={(ctx, w, h) => {
              const l = 1.4;
              const veff = (th: number) => evalSphVeff(th, sphPphi, l);
              const { thMin, thMax } = computeSphericalTurningPoints(sphPphi, sphEnergy, l);

              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: Math.PI, yMin: -16, yMax: 24 },
                {
                  xLabel: 'θ',
                  yLabel: 'V_eff',
                  xTicks: [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI],
                  xTickFormat: (v) =>
                    v < 0.05 ? '0' : `${Math.round((v / Math.PI) * 4) / 4}π`,
                }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              const eClamped = Math.max(-15, Math.min(23, sphEnergy));

              // 可及势阱阴影区间 [θ_min, θ_max]
              if (thMax - thMin > 0.02) {
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(tf.toX(thMin), tf.toY(eClamped));
                const nSeg = 48;
                for (let i = 0; i <= nSeg; i++) {
                  const tk = thMin + ((thMax - thMin) * i) / nSeg;
                  ctx.lineTo(tf.toX(tk), tf.toY(veff(tk)));
                }
                ctx.lineTo(tf.toX(thMax), tf.toY(eClamped));
                ctx.closePath();
                ctx.fillStyle = 'rgba(13, 148, 136, 0.12)';
                ctx.fill();
                ctx.restore();
              }

              // 绘制 V_eff(θ)
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              let started = false;
              for (let i = 2; i <= 178; i++) {
                const th = (Math.PI * i) / 180;
                const val = veff(th);
                if (val > 26) {
                  started = false;
                  continue;
                }
                const px = tf.toX(th);
                const py = tf.toY(val);
                if (!started) {
                  ctx.moveTo(px, py);
                  started = true;
                } else {
                  ctx.lineTo(px, py);
                }
              }
              ctx.stroke();

              // 总能水平线 E
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.setLineDash([4, 3]);
              ctx.lineWidth = 1.7;
              ctx.beginPath();
              ctx.moveTo(tf.plotLeft, tf.toY(eClamped));
              ctx.lineTo(tf.plotRight, tf.toY(eClamped));
              ctx.stroke();
              ctx.setLineDash([]);

              // 精确转折点 θ_min, θ_max 竖直虚线与交点标记
              ctx.strokeStyle = PHYS_COLORS.teal;
              ctx.setLineDash([3, 3]);
              ctx.lineWidth = 1.2;
              for (const tPt of [thMin, thMax]) {
                const tx = tf.toX(tPt);
                ctx.beginPath();
                ctx.moveTo(tx, tf.toY(eClamped));
                ctx.lineTo(tx, tf.plotBottom);
                ctx.stroke();
              }
              ctx.setLineDash([]);
              ctx.fillStyle = PHYS_COLORS.teal;
              for (const tPt of [thMin, thMax]) {
                ctx.beginPath();
                ctx.arc(tf.toX(tPt), tf.toY(eClamped), 4, 0, Math.PI * 2);
                ctx.fill();
              }

              // 标出实时位置点
              const curTh = Math.max(0.01, Math.min(Math.PI - 0.01, sphRef.current.y[0]));
              const curV = veff(curTh);
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(curTh), tf.toY(curV), 5.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();

              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.font = `700 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.textAlign = 'right';
              ctx.fillText(`E = ${fmt(sphEnergy, 2)} J`, tf.plotRight - 6, Math.max(tf.plotTop + 14, tf.toY(eClamped) - 7));
              ctx.restore();

              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 4: 双摆与混沌 */}
      {tab === 'doublePendulum' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={290}
            title={
              twinMode
                ? '双生双摆混沌对照（初值仅差 0.001 rad，迅速指数发散）'
                : '双摆物理运动（RK4 精确求解）'
            }
            deps={[dpRef.current.t, twinMode, dpTh1, dpTh2]}
            draw={(ctx, w, h) => {
              const isoBounds = computeIsotropicBounds(
                { xMin: -2.25, xMax: 2.25, yMin: -2.25, yMax: 2.0 },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'x', yLabel: 'y' });
              const ox = tf.toX(0);
              const oy = tf.toY(0);
              const s = dpRef.current;

              const drawTrail = (tr: typeof s.trail1, color: string) => {
                if (tr.length < 2) return;
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                tr.slice(-140).forEach((pt, i) => {
                  const px = tf.toX(pt.x);
                  const py = tf.toY(pt.y);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              };

              const drawPendulum = (y: readonly number[], rodColor: string, bobColor: string, alpha = 1) => {
                const [t1, , t2] = y;
                const p1x = tf.toX(Math.sin(t1));
                const p1y = tf.toY(-Math.cos(t1));
                const p2x = tf.toX(Math.sin(t1) + Math.sin(t2));
                const p2y = tf.toY(-Math.cos(t1) - Math.cos(t2));
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = rodColor;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(p1x, p1y);
                ctx.lineTo(p2x, p2y);
                ctx.stroke();
                ctx.fillStyle = bobColor;
                ctx.beginPath();
                ctx.arc(p1x, p1y, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(p2x, p2y, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              };

              if (twinMode) {
                drawTrail(s.trail2, 'rgba(225, 29, 72, 0.35)');
                drawPendulum(s.y2, PHYS_COLORS.red, PHYS_COLORS.red, 0.72);
              }
              drawTrail(s.trail1, 'rgba(79, 109, 154, 0.42)');
              drawPendulum(s.y1, PHYS_COLORS.ink, PHYS_COLORS.blue, 1);
            }}
          />

          {dpRightMode === 'config' ? (
            <Canvas2D
              height={290}
              title="位形空间轨迹 (θ₁, θ₂)（环面折叠投影）"
              deps={[dpRef.current.t, twinMode, dpTh1, dpTh2]}
              draw={(ctx, w, h) => {
                const tf = drawAcademicAxes(
                  ctx,
                  w,
                  h,
                  { xMin: -Math.PI, xMax: Math.PI, yMin: -Math.PI, yMax: Math.PI },
                  {
                    xLabel: 'θ₁',
                    yLabel: 'θ₂',
                    xTicks: [-Math.PI, 0, Math.PI],
                    yTicks: [-Math.PI, 0, Math.PI],
                    xTickFormat: (v) => (Math.abs(v) < 0.1 ? '0' : v > 0 ? 'π' : '-π'),
                    yTickFormat: (v) => (Math.abs(v) < 0.1 ? '0' : v > 0 ? 'π' : '-π'),
                  }
                );
                const wrap = (a: number) => {
                  let r = ((a + Math.PI) % (2 * Math.PI)) - Math.PI;
                  if (r < -Math.PI) r += 2 * Math.PI;
                  return r;
                };
                const drawCfg = (tr: typeof dpRef.current.trail1, color: string) => {
                  if (tr.length < 2) return;
                  ctx.save();
                  ctx.strokeStyle = color;
                  ctx.lineWidth = 1.6;
                  ctx.beginPath();
                  let px0 = wrap(tr[0].th1);
                  let py0 = wrap(tr[0].th2);
                  ctx.moveTo(tf.toX(px0), tf.toY(py0));
                  for (let i = 1; i < tr.length; i++) {
                    const cx = wrap(tr[i].th1);
                    const cy = wrap(tr[i].th2);
                    if (Math.abs(cx - px0) > Math.PI || Math.abs(cy - py0) > Math.PI) {
                      ctx.moveTo(tf.toX(cx), tf.toY(cy));
                    } else {
                      ctx.lineTo(tf.toX(cx), tf.toY(cy));
                    }
                    px0 = cx;
                    py0 = cy;
                  }
                  ctx.stroke();
                  ctx.restore();
                };

                if (twinMode) drawCfg(dpRef.current.trail2, PHYS_COLORS.red);
                drawCfg(dpRef.current.trail1, PHYS_COLORS.blue);
              }}
            />
          ) : (
            <Canvas2D
              height={290}
              title="双摆动能 T、势能 V 与总机械能 E = T + V 守恒验证"
              deps={[dpRef.current.t, dpTh1, dpTh2]}
              draw={(ctx, w, h) => {
                const hist = dpRef.current.energyHist;
                const t0 = hist[0]?.t ?? 0;
                const t1 = Math.max(t0 + 2, hist[hist.length - 1]?.t ?? 2);
                const allVals = hist.flatMap((d) => [d.T, d.V, d.E]);
                const rawMin = allVals.length ? Math.min(...allVals) : -28;
                const rawMax = allVals.length ? Math.max(...allVals) : 28;
                const yMin = Math.min(-32, rawMin * 1.15);
                const yMax = Math.max(35, rawMax * 1.18);
                const tf = drawAcademicAxes(
                  ctx,
                  w,
                  h,
                  { xMin: t0, xMax: t1, yMin, yMax },
                  { xLabel: 't (s)', yLabel: 'Energy (J)' }
                );
                ctx.save();
                ctx.beginPath();
                ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
                ctx.clip();
                const drawCurve = (get: (d: (typeof hist)[0]) => number, color: string, lw: number) => {
                  if (hist.length < 2) return;
                  ctx.save();
                  ctx.strokeStyle = color;
                  ctx.lineWidth = lw;
                  ctx.beginPath();
                  hist.forEach((d, i) => {
                    const px = tf.toX(d.t);
                    const py = tf.toY(get(d));
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  });
                  ctx.stroke();
                  ctx.restore();
                };
                drawCurve((d) => d.T, PHYS_COLORS.teal, 1.7);
                drawCurve((d) => d.V, PHYS_COLORS.blue, 1.7);
                drawCurve((d) => d.E, PHYS_COLORS.amber, 2.5);
                ctx.restore();

                ctx.save();
                const compact = w < 380;
                ctx.font = compact
                  ? `600 10.5px ${YOUYUAN_FONT_FAMILY}`
                  : `600 11px ${YOUYUAN_FONT_FAMILY}`;
                const l1 = compact ? '— E=T+V 守恒' : '— 总能 E=T+V（守恒）';
                const l2 = '— 动能 T';
                const l3 = '— 势能 V';
                let lx = tf.plotLeft + 8;
                ctx.fillStyle = PHYS_COLORS.amber;
                ctx.fillText(l1, lx, tf.plotTop + 14);
                lx += ctx.measureText(l1).width + 12;
                ctx.fillStyle = PHYS_COLORS.teal;
                ctx.fillText(l2, lx, tf.plotTop + 14);
                lx += ctx.measureText(l2).width + 12;
                ctx.fillStyle = PHYS_COLORS.blue;
                ctx.fillText(l3, lx, tf.plotTop + 14);
                ctx.restore();
              }}
            />
          )}
        </div>
      )}
    </InteractiveCard>
  );
};
