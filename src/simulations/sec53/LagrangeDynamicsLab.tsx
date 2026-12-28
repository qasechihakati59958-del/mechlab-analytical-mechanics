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
  drawAcademicAxes,
} from '../../components/interactive/Canvas2D';
import {
  ThreeViewport,
  addAcademicAxes3D,
} from '../../components/interactive/ThreeViewport';
import { rk4Substep } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type TabKey = 'wedge' | 'hoop' | 'spherical' | 'doublePendulum';

const G = 9.8;

export const LagrangeDynamicsLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<TabKey>('hoop');
  const [highlighted, setHighlighted] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1);

  // Tab 1: 可动光滑斜面
  const [massRatio, setMassRatio] = useState(2.0); // M / m
  const [wedgeAlphaDeg, setWedgeAlphaDeg] = useState(35);
  const [initVx, setInitVx] = useState(0.4);
  const [wPlaying, setWPlaying] = useState(true);
  const wedgeRef = useRef({
    t: 0,
    y: [0, 0.4, 0.15, 0], // [X, dX, s, ds]
    hist: [] as { t: number; pWedge: number; pBlock: number; pTotal: number }[],
  });
  const [, setWTick] = useState(0);

  // Tab 2: 3D 旋转圆环（有效势能分岔 & h ≠ E）
  const [hoopOmega, setHoopOmega] = useState(4.2);
  const [hoopTheta0, setHoopTheta0] = useState(0.42);
  const [hoopRightMode, setHoopRightMode] = useState<'veff' | 'energy'>('veff');
  const [hPlaying, setHPlaying] = useState(true);
  const hoopParamsRef = useRef({ omega: 4.2, playing: true, speed: 1 });
  hoopParamsRef.current = { omega: hoopOmega, playing: hPlaying, speed: animSpeed };
  const hoopRef = useRef({
    t: 0,
    ringPhi: 0,
    y: [0.42, 0.25], // [theta, dtheta]
    hist: [] as { t: number; h: number; E: number }[],
    trail3D: [] as { x: number; y: number; z: number }[],
  });
  const [, setHTick] = useState(0);

  // Tab 3: 3D 球面摆
  const [sphPphi, setSphPphi] = useState(1.15);
  const [sphTh0, setSphTh0] = useState(1.05);
  const [sPlaying, setSPlaying] = useState(true);
  const sphParamsRef = useRef({ pPhi: 1.15, playing: true, speed: 1 });
  sphParamsRef.current = { pPhi: sphPphi, playing: sPlaying, speed: animSpeed };
  const sphRef = useRef({
    t: 0,
    y: [1.05, 0, 0], // [theta, dtheta, phi]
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
    hoopRef.current = { t: 0, ringPhi: 0, y: [th0, 0.2], hist: [], trail3D: [] };
    setHTick((n) => n + 1);
  };

  const resetSph = (th0 = sphTh0) => {
    sphRef.current = { t: 0, y: [th0, 0, 0], trail: [] };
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

    const calcEnergy = (y: readonly number[]) => {
      const [t1, w1, t2, w2] = y;
      const T = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * Math.cos(t1 - t2);
      const V = -2 * G * Math.cos(t1) - G * Math.cos(t2);
      return { T, V, E: T + V };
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

      const en = calcEnergy(s.y1);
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
    const sinT = Math.max(0.08, Math.sin(th));
    const Veff = (sphPphi * sphPphi) / (2 * l * l * sinT * sinT) - G * l * Math.cos(th);
    return 0.5 * l * l * dth * dth + Veff;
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
      return `\\omega = \\textcolor{#4F6D9A}{${fmt(hoopOmega, 2)}} ${
        hoopOmega > wc ? '>' : '<'
      } \\omega_c=${fmt(wc, 2)}, \\quad \\textcolor{#D99B26}{h = ${fmt(hVal, 2)}\\,\\text{J}\\;(\\text{守恒})}, \\quad \\textcolor{${
        isStatic ? '#0D9488' : '#E11D48'
      }}{E = T+V = ${fmt(EVal, 2)}\\,\\text{J}\\;(${isStatic ? '\\text{定常: }E=h' : '\\text{波动}'})}`;
    }
    if (tab === 'spherical') {
      const [th] = sphRef.current.y;
      return `p_\\phi = ml^2\\sin^2\\theta\\,\\dot{\\phi} = \\textcolor{#D99B26}{${fmt(sphPphi, 2)}}, \\quad V_{\\text{eff}}(\\theta) = \\frac{p_\\phi^2}{2ml^2\\sin^2\\theta} - mgl\\cos\\theta, \\quad \\theta = \\textcolor{#4F6D9A}{${fmt((th * 180) / Math.PI, 1)}^\\circ}`;
    }
    const diff = Math.hypot(dpRef.current.y1[0] - dpRef.current.y2[0], dpRef.current.y1[2] - dpRef.current.y2[2]);
    const lastE = dpRef.current.energyHist[dpRef.current.energyHist.length - 1];
    return `E = T + V = \\textcolor{#D99B26}{${fmt(lastE?.E ?? 0, 2)}\\,\\text{J}}, \\quad ${
      twinMode
        ? `\\|\\Delta\\boldsymbol{\\theta}(t)\\| = \\textcolor{#E11D48}{${fmt(diff, 3)}\\,\\text{rad}} \\;(\\text{初值仅差 } 0.001)`
        : `(\\theta_1,\\theta_2) = (\\textcolor{#4F6D9A}{${fmt(dpRef.current.y1[0], 2)}},\\;\\textcolor{#0D9488}{${fmt(dpRef.current.y1[2], 2)}})`
    }`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, massRatio, wedgeAlphaDeg, hoopOmega, sphPphi, twinMode, wedgeRef.current.t, hoopRef.current.t, sphRef.current.t, dpRef.current.t]);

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
      formulaLatex={formulaLatex}
    >
      {/* TAB 1: 可动光滑斜面 */}
      {tab === 'wedge' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={290}
            title="光滑水平面：斜面后退 X(t) 与滑块下滑 s(t)"
            deps={[wedgeRef.current.t, massRatio, wedgeAlphaDeg]}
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

              // 滑块位置
              const bx = X + sPos * Math.cos(a);
              const by = wHigh - sPos * Math.sin(a);
              const px = tf.toX(bx);
              const py = tf.toY(by);
              ctx.translate(px, py);
              ctx.rotate(a);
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
              ctx.font = '500 11px "Inter", "Noto Sans SC", sans-serif';
              ctx.fillText('质心 x_cm', tf.toX(xCom) + 5, tf.plotTop + 18);
              ctx.restore();
            }}
          />

          <Canvas2D
            height={290}
            title="广义动量守恒：p_X ≡ 常数（L 不显含循环坐标 X）"
            deps={[wedgeRef.current.t, massRatio, wedgeAlphaDeg]}
            draw={(ctx, w, h) => {
              const hist = wedgeRef.current.hist;
              const maxT = Math.max(1.2, hist[hist.length - 1]?.t ?? 1.2);
              const vals = hist.flatMap((d) => [d.pWedge, d.pBlock, d.pTotal]);
              const vMax = Math.max(3.5, ...vals.map((v) => Math.abs(v))) * 1.18;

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
              ctx.font = '600 11px "Inter", "Noto Sans SC", sans-serif';
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.fillText('— 总广义动量 p_X（严格守恒直线）', tf.plotLeft + 8, tf.plotTop + 16);
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.fillText('-- 斜面动量 M Ẋ', tf.plotLeft + 8, tf.plotTop + 32);
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText('-- 滑块水平动量 m(Ẋ+ṡ cosα)', tf.plotLeft + 8, tf.plotTop + 48);
              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 2: 3D 匀速转动竖直圆环（有效势能分岔 & h ≠ E） */}
      {tab === 'hoop' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ThreeViewport
            height={290}
            title="3D 匀速旋转竖直圆环（ω 绕竖直轴转动）"
            cameraPosition={[3.2, 1.6, 3.6]}
            cameraTarget={[0, -0.05, 0]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 1.85, ['x', 'z', 'y']);

              const R = 1.15;
              const spinGroup = new THREE.Group();
              scene.add(spinGroup);

              // 竖直旋转轴
              const axisLine = new THREE.Line(
                new THREE.BufferGeometry().setFromPoints([
                  new THREE.Vector3(0, -1.6, 0),
                  new THREE.Vector3(0, 1.6, 0),
                ]),
                new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.08, gapSize: 0.06 })
              );
              axisLine.computeLineDistances();
              scene.add(axisLine);

              // 板岩蓝金属圆环
              const hoopMesh = new THREE.Mesh(
                new THREE.TorusGeometry(R, 0.032, 20, 64),
                new THREE.MeshStandardMaterial({ color: 0x4f6d9a, roughness: 0.35, metalness: 0.15 })
              );
              spinGroup.add(hoopMesh);

              // 琥珀金小珠
              const bead = new THREE.Mesh(
                new THREE.SphereGeometry(0.105, 24, 24),
                new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.25 })
              );
              spinGroup.add(bead);

              // 分岔新稳定平衡位置水平虚线圆（当 ω > ω_c 时显示）
              const eqCircleGeo = new THREE.TorusGeometry(1, 0.008, 8, 64);
              eqCircleGeo.rotateX(Math.PI / 2);
              const eqCircle = new THREE.Mesh(
                eqCircleGeo,
                new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.55 })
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

              let frameCnt = 0;
              return {
                onFrame: (rawDt) => {
                  const { omega, playing, speed } = hoopParamsRef.current;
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

                  const th = s.y[0];
                  spinGroup.rotation.y = s.ringPhi;
                  bead.position.set(R * Math.sin(th), -R * Math.cos(th), 0);

                  // 世界坐标轨迹（挂在 hoopRef.current.trail3D 上，重置或暂停均可立即同步清空）
                  const worldBead = new THREE.Vector3(R * Math.sin(th), -R * Math.cos(th), 0).applyAxisAngle(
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
                  if (frameCnt % 2 === 0) setHTick((n) => (n + 1) % 10000);
                },
              };
            }}
          />

          {hoopRightMode === 'veff' ? (
            <Canvas2D
              height={290}
              title="有效势能 V_eff(θ) 与叉式分岔（临界值 ωc = √(g/R) ≈ 3.13）"
              deps={[hoopOmega, hoopRef.current.t]}
              draw={(ctx, w, h) => {
                const veff = (th: number) => -G * Math.cos(th) - 0.5 * hoopOmega * hoopOmega * Math.sin(th) ** 2;
                const yMin = Math.min(-12, veff(Math.PI / 2) - 2);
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
                  ctx.font = '500 11px "Inter", "Noto Sans SC", sans-serif';
                  ctx.fillStyle = PHYS_COLORS.red;
                  ctx.fillText('θ=0 翻转为不稳定极大值', tf.toX(0) - 62, tf.toY(veff(0)) - 12);
                } else {
                  ctx.font = '500 11px "Inter", "Noto Sans SC", sans-serif';
                  ctx.fillStyle = PHYS_COLORS.teal;
                  ctx.fillText('θ=0 稳定极小值', tf.toX(0) - 38, tf.toY(veff(0)) + 16);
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
              }}
            />
          ) : (
            <Canvas2D
              height={290}
              title="核心对比：广义能量 h 严格守恒 vs 机械能 E = T+V 剧烈波动"
              deps={[hoopOmega, hoopRef.current.t]}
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
                  ctx.lineWidth = 2.2;
                  ctx.beginPath();
                  hist.forEach((d, i) => {
                    const px = tf.toX(d.t);
                    const py = tf.toY(d.E);
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  });
                  ctx.stroke();

                  // 广义能量 h（琥珀金严格水平直线）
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
                  ? '600 10.5px "Inter", "Noto Sans SC", sans-serif'
                  : '600 11px "Inter", "Noto Sans SC", sans-serif';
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
            height={290}
            title="3D 球面摆空间轨迹（被锁定在上下两纬圆之间）"
            cameraPosition={[3.3, 2.0, 3.6]}
            cameraTarget={[0, -0.2, 0]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 1.9, ['x', 'z', 'y']);
              const R = 1.4;

              // 半透明参考球面线框
              const sphereMesh = new THREE.Mesh(
                new THREE.SphereGeometry(R, 24, 18),
                new THREE.MeshBasicMaterial({
                  color: 0x4f6d9a,
                  wireframe: true,
                  transparent: true,
                  opacity: 0.14,
                })
              );
              scene.add(sphereMesh);

              // 摆杆
              const rodGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(0, -R, 0),
              ]);
              const rodLine = new THREE.Line(
                rodGeo,
                new THREE.LineBasicMaterial({ color: 0x0f172a })
              );
              scene.add(rodLine);

              // 摆锤
              const bob = new THREE.Mesh(
                new THREE.SphereGeometry(0.095, 20, 20),
                new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.25 })
              );
              scene.add(bob);

              // 3D 尾迹
              const maxPts = 360;
              const arr = new Float32Array(maxPts * 3);
              const tGeo = new THREE.BufferGeometry();
              tGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
              tGeo.setDrawRange(0, 0);
              const tLine = new THREE.Line(
                tGeo,
                new THREE.LineBasicMaterial({ color: 0x4f6d9a })
              );
              scene.add(tLine);

              let fCnt = 0;
              return {
                onFrame: (rawDt) => {
                  const { pPhi, playing, speed } = sphParamsRef.current;
                  const dt = rawDt * speed;
                  const s = sphRef.current;
                  if (playing) {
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
                    const curSin = Math.sin(Math.max(1e-4, Math.min(Math.PI - 1e-4, s.y[0])));
                    const steps = curSin < 0.18 ? 32 : 10;
                    const res = rk4Substep(ode, s.t, s.y, dt, steps);
                    s.t = res.t;
                    s.y = [
                      Math.max(1e-3, Math.min(Math.PI - 1e-3, res.y[0])),
                      res.y[1],
                      res.y[2],
                    ];
                  }

                  const [th, , phi] = s.y;
                  const x = R * Math.sin(th) * Math.cos(phi);
                  const y = -R * Math.cos(th);
                  const z = R * Math.sin(th) * Math.sin(phi);

                  bob.position.set(x, y, z);
                  const rodArr = rodGeo.attributes.position.array as Float32Array;
                  rodArr[3] = x;
                  rodArr[4] = y;
                  rodArr[5] = z;
                  rodGeo.attributes.position.needsUpdate = true;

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
                  if (fCnt % 2 === 0) setSTick((n) => (n + 1) % 10000);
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
              const veff = (th: number) => {
                const s = Math.max(1e-4, Math.sin(Math.max(1e-4, Math.min(Math.PI - 1e-4, th))));
                return (sphPphi * sphPphi) / (2 * l * l * s * s) - G * l * Math.cos(th);
              };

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

              // 绘制 V_eff(θ)
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              let started = false;
              for (let i = 4; i <= 176; i++) {
                const th = (Math.PI * i) / 180;
                const val = veff(th);
                if (val > 25) {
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

              // 总能水平线 E 及可及区域阴影
              const eClamped = Math.max(-15, Math.min(23, sphEnergy));
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.setLineDash([4, 3]);
              ctx.lineWidth = 1.7;
              ctx.beginPath();
              ctx.moveTo(tf.plotLeft, tf.toY(eClamped));
              ctx.lineTo(tf.plotRight, tf.toY(eClamped));
              ctx.stroke();
              ctx.setLineDash([]);

              // 标出实时位置点（安全限制绘制范围）
              const curTh = Math.max(0.02, Math.min(Math.PI - 0.02, sphRef.current.y[0]));
              const curV = Math.max(-15.5, Math.min(23.5, veff(curTh)));
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(curTh), tf.toY(curV), 5.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();

              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.font = '600 11px "Inter", sans-serif';
              ctx.fillText(`E = ${fmt(sphEnergy, 2)} J`, tf.plotRight - 72, tf.toY(eClamped) - 7);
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
            deps={[dpRef.current.t, twinMode]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: -2.35, xMax: 2.35, yMin: -2.25, yMax: 2.0 },
                { xLabel: 'x', yLabel: 'y' }
              );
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
              deps={[dpRef.current.t, twinMode]}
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
              deps={[dpRef.current.t]}
              draw={(ctx, w, h) => {
                const hist = dpRef.current.energyHist;
                const t0 = hist[0]?.t ?? 0;
                const t1 = Math.max(t0 + 2, hist[hist.length - 1]?.t ?? 2);
                const tf = drawAcademicAxes(
                  ctx,
                  w,
                  h,
                  { xMin: t0, xMax: t1, yMin: -32, yMax: 35 },
                  { xLabel: 't (s)', yLabel: 'Energy (J)' }
                );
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

                ctx.save();
                const compact = w < 380;
                ctx.font = compact
                  ? '600 10.5px "Inter", "Noto Sans SC", sans-serif'
                  : '600 11px "Inter", "Noto Sans SC", sans-serif';
                ctx.fillStyle = PHYS_COLORS.amber;
                ctx.fillText(compact ? '— E=T+V 守恒' : '— 总能 E=T+V（守恒）', tf.plotLeft + 8, tf.plotTop + 16);
                ctx.fillStyle = PHYS_COLORS.teal;
                ctx.fillText('— 动能 T', tf.plotLeft + (compact ? 102 : 148), tf.plotTop + 16);
                ctx.fillStyle = PHYS_COLORS.blue;
                ctx.fillText('— 势能 V', tf.plotLeft + (compact ? 162 : 210), tf.plotTop + 16);
                ctx.restore();
              }}
            />
          )}
        </div>
      )}
    </InteractiveCard>
  );
};
