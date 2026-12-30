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
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import {
  ThreeViewport,
  addAcademicAxes3D,
  createBadgeSprite,
  createVectorArrow3D,
} from '../../components/interactive/ThreeViewport';
import { rk4Step, rk4StepWithEvent, rk4Substep } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type TabKey = 'rheonomic' | 'unilateral' | 'nonholonomic' | 'generalized';

const G = 9.8;

function makeT2Init(newV0: number, newR: number) {
  const th0 = 0.04;
  const dth0 = Math.sqrt((newV0 / newR) ** 2 + (2 * G / newR) * (1 - Math.cos(th0)));
  const vAtTh0 = newR * dth0;
  return {
    t: 0,
    theta: th0,
    dtheta: dth0,
    detached: false,
    detachTheta: null as number | null,
    x: newR * Math.sin(th0),
    y: newR * Math.cos(th0),
    vx: vAtTh0 * Math.cos(th0),
    vy: -vAtTh0 * Math.sin(th0),
    trail: [{ x: newR * Math.sin(th0), y: newR * Math.cos(th0), free: false }],
    nHistory: [{ thetaDeg: (th0 * 180) / Math.PI, nRatio: Math.cos(th0) - (newR * dth0 * dth0) / G }],
  };
}

function normDeg360(rad: number): number {
  const deg = ((rad * 180) / Math.PI) % 360;
  return deg < 0 ? deg + 360 : deg;
}

export const ConstraintsLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<TabKey>('rheonomic');
  const [highlighted, setHighlighted] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1);

  // Tab 1: 定常 vs 非定常（运动抛物线导轨）
  const [ampA, setAmpA] = useState(0.75);
  const [driveW, setDriveW] = useState(2.2);
  const [t1Playing, setT1Playing] = useState(true);
  const t1Ref = useRef({ t: 0, phase: 0, u: 0.95, du: 0, trail: [] as { x: number; y: number }[] });
  const [, setT1Tick] = useState(0);

  // Tab 2: 双面 vs 单面（球面滑落）
  const [v0, setV0] = useState(0.0);
  const [radiusR, setRadiusR] = useState(1.8);
  const [unilateralMode, setUnilateralMode] = useState(true);
  const [t2Playing, setT2Playing] = useState(true);
  const t2Ref = useRef(makeT2Init(0.0, 1.8));
  const [, setT2Tick] = useState(0);

  // Tab 3: 3D 纯滚动圆盘（不完整约束）
  const [spinRate, setSpinRate] = useState(1.5);
  const [steerRate, setSteerRate] = useState(0.48);
  const [t3Playing, setT3Playing] = useState(true);
  const diskParamsRef = useRef({ spinRate: 1.5, steerRate: 0.48, playing: true, speed: 1 });
  diskParamsRef.current = { spinRate, steerRate, playing: t3Playing, speed: animSpeed };
  const diskStateRef = useRef({
    x: 0,
    y: 0,
    theta: 0,
    phi: 0,
    trail: [{ x: 0, y: 0 }] as { x: number; y: number }[],
  });
  const [, setT3Tick] = useState(0);

  // Tab 4: 广义坐标与自由度（双摆降维）
  const [th1Init, setTh1Init] = useState(1.1);
  const [th2Init, setTh2Init] = useState(1.65);
  const [t4Playing, setT4Playing] = useState(true);
  const t4Ref = useRef({
    t: 0,
    y: [1.1, 0, 1.65, 0],
    hist: [] as { t: number; th1: number; th2: number; x1: number; y1: number; x2: number; y2: number }[],
  });
  const [, setT4Tick] = useState(0);

  const resetT1 = () => {
    t1Ref.current = { t: 0, phase: 0, u: 0.95, du: 0, trail: [] };
    setT1Tick((n) => n + 1);
  };

  const resetT2 = (newV0 = v0, newR = radiusR) => {
    t2Ref.current = makeT2Init(newV0, newR);
    setT2Tick((n) => n + 1);
  };

  const resetT3 = () => {
    diskStateRef.current = { x: 0, y: 0, theta: 0, phi: 0, trail: [{ x: 0, y: 0 }] };
    setT3Tick((n) => n + 1);
  };

  const resetT4 = (a1 = th1Init, a2 = th2Init) => {
    t4Ref.current = { t: 0, y: [a1, 0, a2, 0], hist: [] };
    setT4Tick((n) => n + 1);
  };

  // 响应例题与导学步骤一键载入参数
  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-1') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as TabKey);
    if (targetTab === 'rheonomic') {
      if (typeof params.ampA === 'number') setAmpA(params.ampA);
      if (typeof params.driveW === 'number') setDriveW(params.driveW);
      resetT1();
      setT1Playing(true);
    } else if (targetTab === 'unilateral') {
      const nv0 = typeof params.v0 === 'number' ? params.v0 : 0;
      const nR = typeof params.R === 'number' ? params.R : 1.8;
      setV0(nv0);
      setRadiusR(nR);
      if (typeof params.unilateralMode === 'boolean') setUnilateralMode(params.unilateralMode);
      else setUnilateralMode(true);
      resetT2(nv0, nR);
      setT2Playing(true);
    } else if (targetTab === 'nonholonomic') {
      if (typeof params.spinRate === 'number') setSpinRate(params.spinRate);
      if (typeof params.steerRate === 'number') setSteerRate(params.steerRate);
      resetT3();
      setT3Playing(true);
    }
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // Tab 1 RK4 动画循环（连续相位积分，拖动频率 ω 绝不瞬移跳变）
  useEffect(() => {
    if (tab !== 'rheonomic' || !t1Playing) return;
    const k = 0.9;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * animSpeed;
      last = now;
      const s = t1Ref.current;
      const phaseStart = s.phase;
      const tStart = s.t;
      const f = (t: number, y: readonly number[]) => {
        const [u, du] = y;
        const ph = phaseStart + driveW * (t - tStart);
        const ddX0 = -ampA * driveW * driveW * Math.sin(ph);
        const denom = 1 + k * k * u * u;
        const ddu = (-k * k * u * du * du - G * k * u - ddX0) / denom;
        return [du, ddu];
      };
      const res = rk4Substep(f, tStart, [s.u, s.du], dt, 6);
      s.t = res.t;
      s.phase = phaseStart + driveW * dt;
      s.u = res.y[0];
      s.du = res.y[1];
      const X0 = ampA * Math.sin(s.phase);
      const xLab = X0 + s.u;
      const yLab = 0.5 * k * s.u * s.u;
      s.trail.push({ x: xLab, y: yLab });
      if (s.trail.length > 260) s.trail.shift();
      setT1Tick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab, t1Playing, ampA, driveW, animSpeed]);

  // Tab 2 RK4 + 事件检测循环（球面滑落脱离）
  useEffect(() => {
    if (tab !== 'unilateral' || !t2Playing) return;
    let raf = 0;
    let last = performance.now();

    const sphereOde = (_t: number, y: readonly number[]) => {
      const [th, dth] = y;
      return [dth, (G / radiusR) * Math.sin(th)];
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.03) * animSpeed;
      last = now;
      const s = t2Ref.current;

      if (!s.detached) {
        const sub = 6;
        const h = dt / sub;
        for (let i = 0; i < sub; i++) {
          if (unilateralMode) {
            const ev = rk4StepWithEvent(
              sphereOde,
              s.t,
              [s.theta, s.dtheta],
              h,
              (_tt, yy) => G * Math.cos(yy[0]) - radiusR * yy[1] * yy[1]
            );
            s.t = ev.t;
            s.theta = ev.y[0];
            s.dtheta = ev.y[1];
            if (ev.triggered) {
              s.detached = true;
              s.detachTheta = s.theta;
              const v = radiusR * s.dtheta;
              s.x = radiusR * Math.sin(s.theta);
              s.y = radiusR * Math.cos(s.theta);
              s.vx = v * Math.cos(s.theta);
              s.vy = -v * Math.sin(s.theta);
              break;
            }
          } else {
            const next = rk4Step(sphereOde, s.t, [s.theta, s.dtheta], h);
            s.t += h;
            s.theta = next[0];
            s.dtheta = next[1];
          }
        }
        if (!s.detached) {
          s.x = radiusR * Math.sin(s.theta);
          s.y = radiusR * Math.cos(s.theta);
          const nRatio = Math.cos(s.theta) - (radiusR * s.dtheta * s.dtheta) / G;
          s.nHistory.push({ thetaDeg: (s.theta * 180) / Math.PI, nRatio });
          if (s.nHistory.length > 320) s.nHistory.shift();
        }
        s.trail.push({ x: s.x, y: s.y, free: s.detached });
        if (!unilateralMode && s.theta >= Math.PI * 0.5) {
          resetT2(v0, radiusR);
        }
      } else {
        // 脱离后自由抛体运动
        s.t += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt - 0.5 * G * dt * dt;
        s.vy -= G * dt;
        s.trail.push({ x: s.x, y: s.y, free: true });
        if (s.y < -0.15) {
          resetT2(v0, radiusR);
        }
      }
      setT2Tick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, t2Playing, v0, radiusR, unilateralMode, animSpeed]);

  // Tab 4 双摆 RK4 动画循环
  useEffect(() => {
    if (tab !== 'generalized' || !t4Playing) return;
    let raf = 0;
    let last = performance.now();
    const l1 = 1.0;
    const l2 = 1.0;

    const dpOde = (_t: number, y: readonly number[]) => {
      const [th1, w1, th2, w2] = y;
      const d = th1 - th2;
      const sinD = Math.sin(d);
      const cosD = Math.cos(d);
      const den = 2 - cosD * cosD;
      const a1 =
        (-G * (2 * Math.sin(th1) - Math.sin(th2) * cosD) -
          sinD * (w2 * w2 * l2 + w1 * w1 * l1 * cosD)) /
        (l1 * den);
      const a2 =
        (sinD * (2 * w1 * w1 * l1 + 2 * G * Math.cos(th1) + w2 * w2 * l2 * cosD)) /
        (l2 * den);
      return [w1, a1, w2, a2];
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.03) * animSpeed;
      last = now;
      const s = t4Ref.current;
      const res = rk4Substep(dpOde, s.t, s.y, dt, 6);
      s.t = res.t;
      s.y = res.y;
      const [th1, , th2] = s.y;
      const x1 = l1 * Math.sin(th1);
      const y1 = -l1 * Math.cos(th1);
      const x2 = x1 + l2 * Math.sin(th2);
      const y2 = y1 - l2 * Math.cos(th2);
      s.hist.push({ t: s.t, th1, th2, x1, y1, x2, y2 });
      if (s.hist.length > 260) s.hist.shift();
      setT4Tick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab, t4Playing, animSpeed]);

  // 计算当前理论临界脱离角
  const criticalAngleDeg = useMemo(() => {
    const cosTc = Math.min(1, 2 / 3 + (v0 * v0) / (3 * G * radiusR));
    return (Math.acos(cosTc) * 180) / Math.PI;
  }, [v0, radiusR]);

  // 实时公式条
  const formulaLatex = useMemo(() => {
    if (tab === 'rheonomic') {
      const s = t1Ref.current;
      const X0 = ampA * Math.sin(s.phase);
      const isStatic = ampA < 0.02;
      const xShift = Math.abs(X0) < 0.005 ? 'x' : X0 > 0 ? `x - ${fmt(X0, 2)}` : `x + ${fmt(-X0, 2)}`;
      return isStatic
        ? `\\textcolor{#4F6D9A}{f(x,y) = y - 0.45x^2 = 0} \\;\\;(\\text{定常约束},\\; A=0), \\quad \\textcolor{#D99B26}{\\text{轨迹严格贴合导轨}}`
        : `\\textcolor{#D99B26}{f(x,y,t) = y - 0.45\\big(${xShift}\\big)^2 = 0}, \\quad A = ${fmt(ampA, 2)},\\; \\omega = ${fmt(driveW, 1)}\\;\\;(\\textcolor{#E11D48}{\\text{显含时间 } t})`;
    }
    if (tab === 'unilateral') {
      const s = t2Ref.current;
      const thDeg = (s.theta * 180) / Math.PI;
      const nRatio = s.detached ? 0 : Math.cos(s.theta) - (radiusR * s.dtheta * s.dtheta) / G;
      return `r \\ge R, \\quad \\theta = \\textcolor{#4F6D9A}{${fmt(thDeg, 1)}^\\circ}, \\quad \\frac{N}{mg} = \\textcolor{${
        nRatio <= 0.02 ? '#E11D48' : '#0D9488'
      }}{${fmt(nRatio, 2)}}, \\quad \\theta_c = \\arccos\\!\\left(\\frac{2}{3}+\\frac{v_0^2}{3gR}\\right) = \\textcolor{#D99B26}{${fmt(criticalAngleDeg, 1)}^\\circ}`;
    }
    if (tab === 'nonholonomic') {
      const d = diskStateRef.current;
      const R = 0.55;
      const vx = R * spinRate * Math.cos(d.theta);
      const vy = R * spinRate * Math.sin(d.theta);
      return `\\textcolor{#4F6D9A}{\\dot{x} = R\\dot{\\phi}\\cos\\theta = ${fmt(vx, 2)}}, \\quad \\textcolor{#0D9488}{\\dot{y} = R\\dot{\\phi}\\sin\\theta = ${fmt(vy, 2)}}, \\quad (x,y,\\theta,\\phi)=\\textcolor{#D99B26}{(${fmt(d.x, 2)},\\,${fmt(d.y, 2)},\\,${fmt(normDeg360(d.theta), 0)}^\\circ,\\,${fmt(normDeg360(d.phi), 0)}^\\circ)}`;
    }
    const [th1, , th2] = t4Ref.current.y;
    return `s = 2N - k = 4 - 2 = \\textcolor{#0D9488}{2}, \\quad \\text{广义坐标 } (\\theta_1,\\theta_2) = \\big(\\textcolor{#4F6D9A}{${fmt(th1, 2)}},\\; \\textcolor{#D99B26}{${fmt(th2, 2)}}\\big)\\,\\text{rad}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, ampA, driveW, v0, radiusR, criticalAngleDeg, spinRate, steerRate, th1Init, th2Init, t1Ref.current.t, t2Ref.current.t, diskStateRef.current.phi, diskStateRef.current.theta, t4Ref.current.t]);

  const controls = useMemo(() => {
    if (tab === 'rheonomic') {
      return (
        <>
          <SliderControl
            label="导轨振幅 A"
            latexLabel="A"
            value={ampA}
            min={0}
            max={1.2}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.amber}
            onChange={setAmpA}
          />
          <SliderControl
            label="频率 ω"
            latexLabel="\omega"
            value={driveW}
            min={0.5}
            max={4.0}
            step={0.1}
            digits={1}
            unit="rad/s"
            accentColor={PHYS_COLORS.blue}
            onChange={setDriveW}
          />
          <PlayControls
            playing={t1Playing}
            onTogglePlay={() => setT1Playing((p) => !p)}
            onReset={resetT1}
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      );
    }
    if (tab === 'unilateral') {
      return (
        <>
          <SliderControl
            label="初速 v₀"
            latexLabel="v_0"
            value={v0}
            min={0}
            max={2.4}
            step={0.1}
            digits={1}
            unit="m/s"
            accentColor={PHYS_COLORS.blue}
            onChange={(val) => {
              setV0(val);
              resetT2(val, radiusR);
            }}
          />
          <SliderControl
            label="球半径 R"
            latexLabel="R"
            value={radiusR}
            min={1.0}
            max={2.4}
            step={0.1}
            digits={1}
            unit="m"
            onChange={(val) => {
              setRadiusR(val);
              resetT2(v0, val);
            }}
          />
          <ToggleChip
            active={unilateralMode}
            label={unilateralMode ? '单面约束 (可脱离)' : '双面约束 (穿环限制)'}
            accent={unilateralMode ? 'red' : 'blue'}
            onClick={() => {
              setUnilateralMode((u) => !u);
              resetT2(v0, radiusR);
            }}
          />
          <PlayControls
            playing={t2Playing}
            onTogglePlay={() => setT2Playing((p) => !p)}
            onReset={() => resetT2(v0, radiusR)}
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      );
    }
    if (tab === 'nonholonomic') {
      return (
        <>
          <SliderControl
            label="滚转角速"
            latexLabel="\dot{\phi}"
            value={spinRate}
            min={-2.5}
            max={2.5}
            step={0.1}
            digits={1}
            unit="rad/s"
            accentColor={PHYS_COLORS.blue}
            onChange={setSpinRate}
          />
          <SliderControl
            label="转向角速"
            latexLabel="\dot{\theta}"
            value={steerRate}
            min={-1.5}
            max={1.5}
            step={0.05}
            digits={2}
            unit="rad/s"
            accentColor={PHYS_COLORS.amber}
            onChange={setSteerRate}
          />
          <PlayControls
            playing={t3Playing}
            onTogglePlay={() => setT3Playing((p) => !p)}
            onReset={resetT3}
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      );
    }
    return (
      <>
        <SliderControl
          label="初始 θ₁"
          latexLabel="\theta_1(0)"
          value={th1Init}
          min={-2.5}
          max={2.5}
          step={0.05}
          digits={2}
          unit="rad"
          accentColor={PHYS_COLORS.blue}
          onChange={(val) => {
            setTh1Init(val);
            resetT4(val, th2Init);
          }}
        />
        <SliderControl
          label="初始 θ₂"
          latexLabel="\theta_2(0)"
          value={th2Init}
          min={-2.5}
          max={2.5}
          step={0.05}
          digits={2}
          unit="rad"
          accentColor={PHYS_COLORS.amber}
          onChange={(val) => {
            setTh2Init(val);
            resetT4(th1Init, val);
          }}
        />
        <PlayControls
          playing={t4Playing}
          onTogglePlay={() => setT4Playing((p) => !p)}
          onReset={() => resetT4(th1Init, th2Init)}
          speed={animSpeed}
          onSpeedChange={setAnimSpeed}
        />
      </>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, ampA, driveW, t1Playing, v0, radiusR, unilateralMode, t2Playing, spinRate, steerRate, t3Playing, th1Init, th2Init, t4Playing, animSpeed]);

  return (
    <InteractiveCard
      id="model-5-1"
      figureCode="交互 5.1"
      title="四类约束几何与广义坐标降维对比"
      highlighted={highlighted}
      tabs={[
        { id: 'rheonomic', label: '定常 vs 非定常约束' },
        { id: 'unilateral', label: '双面 vs 单面约束' },
        { id: 'nonholonomic', label: '完整 vs 不完整约束 (3D)' },
        { id: 'generalized', label: '广义坐标与自由度' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as TabKey)}
      controls={controls}
      formulaLatex={formulaLatex}
    >
      {/* TAB 1: 定常 vs 非定常 */}
      {tab === 'rheonomic' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="物理空间：运动抛物线导轨与小珠轨迹"
            deps={[t1Ref.current.t, ampA, driveW]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: -2.8, xMax: 2.8, yMin: -0.3, yMax: 2.8 },
                { xLabel: 'x', yLabel: 'y' }
              );
              const k = 0.9;
              const s = t1Ref.current;
              const X0 = ampA * Math.sin(s.phase);

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 轨迹尾迹（实验系真实路径）
              if (s.trail.length > 1) {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.blue;
                ctx.lineWidth = 2;
                ctx.beginPath();
                s.trail.forEach((pt, i) => {
                  const px = tf.toX(pt.x);
                  const py = tf.toY(pt.y);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              }

              // 当前瞬时约束抛物线
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              for (let u = -2.7; u <= 2.7; u += 0.05) {
                const px = tf.toX(X0 + u);
                const py = tf.toY(0.5 * k * u * u);
                if (u === -2.7) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();

              // 导轨水平滑动底座
              ctx.save();
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(tf.toX(-2.5), tf.toY(-0.12));
              ctx.lineTo(tf.toX(2.5), tf.toY(-0.12));
              ctx.stroke();
              ctx.fillStyle = '#475569';
              ctx.fillRect(tf.toX(X0) - 14, tf.toY(-0.12) - 5, 28, 10);
              ctx.restore();

              // 当前小珠
              const bx = tf.toX(X0 + s.u);
              const by = tf.toY(0.5 * k * s.u * s.u);
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.beginPath();
              ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.8;
              ctx.stroke();
              ctx.restore();

              ctx.restore();
            }}
          />

          <Canvas2D
            height={285}
            title="几何对比：瞬时约束族与真实轨迹分离"
            deps={[t1Ref.current.t, ampA, driveW]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: -2.8, xMax: 2.8, yMin: -0.3, yMax: 2.8 },
                { xLabel: 'x', yLabel: 'y' }
              );
              const k = 0.9;
              const s = t1Ref.current;

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 绘制若干历史瞬时约束曲线残影
              const offsets = [-0.6, -0.3, 0];
              offsets.forEach((dtOff, idx) => {
                const Xsnap = ampA * Math.sin(Math.max(0, s.phase + driveW * dtOff));
                ctx.save();
                ctx.strokeStyle = idx === 2 ? PHYS_COLORS.amber : '#CBD5E1';
                ctx.lineWidth = idx === 2 ? 2 : 1.2;
                if (idx < 2) ctx.setLineDash([4, 3]);
                ctx.beginPath();
                for (let u = -2.7; u <= 2.7; u += 0.06) {
                  const px = tf.toX(Xsnap + u);
                  const py = tf.toY(0.5 * k * u * u);
                  if (u === -2.7) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.stroke();
                ctx.restore();
              });

              // 真实轨迹（板岩蓝）
              if (s.trail.length > 1) {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.blue;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                s.trail.forEach((pt, i) => {
                  const px = tf.toX(pt.x);
                  const py = tf.toY(pt.y);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              }

              ctx.restore();

              // 说明徽标
              ctx.save();
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillStyle = ampA < 0.02 ? PHYS_COLORS.teal : PHYS_COLORS.red;
              ctx.fillText(
                ampA < 0.02
                  ? '定常约束：轨迹完全重合于静止导轨'
                  : '非定常约束：真实轨迹横穿瞬时约束族',
                tf.plotLeft + 8,
                tf.plotTop + 18
              );
              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 2: 双面 vs 单面 */}
      {tab === 'unilateral' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="光滑球面滑落与临界角脱离动画"
            deps={[t2Ref.current.t, radiusR, v0, unilateralMode]}
            draw={(ctx, w, h) => {
              const lim = Math.max(2.6, radiusR * 1.6);
              const isoBounds = computeIsotropicBounds(
                { xMin: -0.45, xMax: lim * 1.28, yMin: -0.25, yMax: lim * 1.12 },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'x', yLabel: 'y' });
              const s = t2Ref.current;

              // 半球体填充 + 轮廓（等比例画布下严格为正圆弧）
              const cx = tf.toX(0);
              const cy = tf.toY(0);
              const rx = Math.abs(tf.toX(radiusR) - cx);
              const ry = Math.abs(cy - tf.toY(radiusR));

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              ctx.save();
              ctx.beginPath();
              ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, 0);
              ctx.lineTo(cx, cy);
              ctx.closePath();
              ctx.fillStyle = PHYS_COLORS.blueSoft;
              ctx.fill();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, 0);
              ctx.stroke();

              // 临界角虚线标注 θ_c
              const tcRad = (criticalAngleDeg * Math.PI) / 180;
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(tf.toX(radiusR * Math.sin(tcRad)), tf.toY(radiusR * Math.cos(tcRad)));
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText(
                `θc=${fmt(criticalAngleDeg, 1)}°`,
                tf.toX(radiusR * 0.55 * Math.sin(tcRad)) + 4,
                tf.toY(radiusR * 0.55 * Math.cos(tcRad))
              );
              ctx.restore();

              // 质点轨迹（贴面蓝线，脱离后珊瑚红虚线）
              if (s.trail.length > 1) {
                for (let i = 1; i < s.trail.length; i++) {
                  const p0 = s.trail[i - 1];
                  const p1 = s.trail[i];
                  ctx.save();
                  ctx.strokeStyle = p1.free ? PHYS_COLORS.red : PHYS_COLORS.ink;
                  ctx.lineWidth = p1.free ? 2 : 1.8;
                  if (p1.free) ctx.setLineDash([4, 3]);
                  ctx.beginPath();
                  ctx.moveTo(tf.toX(p0.x), tf.toY(p0.y));
                  ctx.lineTo(tf.toX(p1.x), tf.toY(p1.y));
                  ctx.stroke();
                  ctx.restore();
                }
              }

              // 脱离临界点红圈标记
              if (s.detachTheta !== null) {
                ctx.save();
                ctx.fillStyle = PHYS_COLORS.red;
                ctx.beginPath();
                ctx.arc(
                  tf.toX(radiusR * Math.sin(s.detachTheta)),
                  tf.toY(radiusR * Math.cos(s.detachTheta)),
                  4.5,
                  0,
                  Math.PI * 2
                );
                ctx.fill();
                ctx.restore();
              }

              // 当前质点及支持力矢量 N（等比例画布下严格沿径向法线）
              const px = tf.toX(s.x);
              const py = tf.toY(s.y);
              if (!s.detached) {
                const nRatio = Math.cos(s.theta) - (radiusR * s.dtheta * s.dtheta) / G;
                const rawNx = Math.sin(s.theta);
                const rawNy = -Math.cos(s.theta);
                const vecLen = Math.max(-72, Math.min(72, nRatio * 48));
                drawVectorArrow(
                  ctx,
                  px,
                  py,
                  px + rawNx * vecLen,
                  py + rawNy * vecLen,
                  nRatio >= 0 ? PHYS_COLORS.red : PHYS_COLORS.teal,
                  {
                    label: nRatio >= 0 ? 'N' : 'N<0 (向内拉)',
                    lineWidth: 2.2,
                  }
                );
              } else {
                ctx.save();
                ctx.fillStyle = PHYS_COLORS.red;
                ctx.font = `600 11.5px ${YOUYUAN_FONT_FAMILY}`;
                const detachLabel = '已脱离：自由抛体 (N = 0)';
                const dtw = ctx.measureText(detachLabel).width;
                const dlx = Math.max(tf.plotLeft + 6, Math.min(tf.plotRight - dtw - 6, px + 8));
                const dly = Math.max(tf.plotTop + 16, Math.min(tf.plotBottom - 10, py - 10));
                ctx.fillText(detachLabel, dlx, dly);
                ctx.restore();
              }

              ctx.save();
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.beginPath();
              ctx.arc(px, py, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.restore();

              ctx.restore();
            }}
          />

          <Canvas2D
            height={285}
            title="支持力监测：N(θ)/mg 随极角变化"
            deps={[t2Ref.current.t, radiusR, v0, unilateralMode]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: 90, yMin: -2.6, yMax: 1.2 },
                {
                  xLabel: 'θ (°)',
                  yLabel: 'N/mg',
                  xTicks: [0, 30, 48.2, 60, 90],
                  yTicks: [-2, -1, 0, 1],
                }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 单面约束禁止区 (N < 0)
              if (unilateralMode) {
                ctx.save();
                ctx.fillStyle = PHYS_COLORS.redSoft;
                ctx.fillRect(
                  tf.plotLeft,
                  tf.toY(0),
                  tf.plotRight - tf.plotLeft,
                  tf.plotBottom - tf.toY(0)
                );
                ctx.fillStyle = PHYS_COLORS.red;
                ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                ctx.fillText('单面约束失效区 (N < 0 不可实现)', tf.plotLeft + 8, tf.plotBottom - 10);
                ctx.restore();
              }

              // 理论解析曲线 N(θ)/mg = 3cosθ - 2 - v0²/(gR)
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let deg = 0; deg <= 90; deg += 1) {
                const rad = (deg * Math.PI) / 180;
                const val = 3 * Math.cos(rad) - 2 - (v0 * v0) / (G * radiusR);
                const px = tf.toX(deg);
                const py = tf.toY(val);
                if (deg === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();

              // 临界零点标示
              const cx = tf.toX(criticalAngleDeg);
              const cy = tf.toY(0);
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(cx, tf.plotTop);
              ctx.lineTo(cx, tf.plotBottom);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = PHYS_COLORS.red;
              ctx.beginPath();
              ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText(`θc=${fmt(criticalAngleDeg, 1)}°`, cx + 6, cy - 10);
              ctx.restore();

              // 当前状态点
              const s = t2Ref.current;
              const curDeg = Math.min(90, (s.theta * 180) / Math.PI);
              const curN = s.detached ? 0 : Math.cos(s.theta) - (radiusR * s.dtheta * s.dtheta) / G;
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(curDeg), tf.toY(curN), 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.restore();

              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 3: 3D 纯滚动圆盘（不完整约束） */}
      {tab === 'nonholonomic' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ThreeViewport
            height={295}
            title="3D 竖直薄圆盘无滑动纯滚动"
            cameraPosition={[3.9, 2.95, 4.1]}
            cameraTarget={[0, 0.35, 0]}
            legend={[
              { color: '#D99B26', label: '金箭 允许前进速度 v' },
              { color: '#E11D48', label: '红箭 禁止侧滑方向（不完整约束）' },
              { color: '#4F6D9A', label: '蓝线 桌面可达轨迹' },
            ]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 2.3, ['x', 'z', 'y'], { invertZ: true });

              // 接收真实柔和阴影的浅色桌面 + 细网格
              const tablePlane = new THREE.Mesh(
                new THREE.PlaneGeometry(6.2, 6.2),
                new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0 })
              );
              tablePlane.rotation.x = -Math.PI / 2;
              tablePlane.position.y = -0.004;
              tablePlane.receiveShadow = true;
              scene.add(tablePlane);

              const grid = new THREE.GridHelper(6, 12, 0xcbd5e1, 0xe2e8f0);
              scene.add(grid);

              const R = 0.55;
              const diskGroup = new THREE.Group();
              const wheelPivot = new THREE.Group();
              wheelPivot.position.y = R;
              diskGroup.add(wheelPivot);

              // 半透明金属质感圆盘本体（开启投射阴影，立体感清晰）
              const cylGeo = new THREE.CylinderGeometry(R, R, 0.07, 44);
              cylGeo.rotateX(Math.PI / 2);
              const diskMat = new THREE.MeshStandardMaterial({
                color: 0x4f6d9a,
                transparent: true,
                opacity: 0.68,
                roughness: 0.32,
                metalness: 0.25,
              });
              const diskMesh = new THREE.Mesh(cylGeo, diskMat);
              diskMesh.castShadow = true;
              wheelPivot.add(diskMesh);

              // 金色轮缘环
              const torusGeo = new THREE.TorusGeometry(R, 0.032, 18, 52);
              const torusMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.28, metalness: 0.38 });
              const rim = new THREE.Mesh(torusGeo, torusMat);
              rim.castShadow = true;
              wheelPivot.add(rim);

              // 实体辐条（直观展示自转角 φ）
              const spokeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 });
              for (let k = 0; k < 2; k++) {
                const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, R * 1.92, 10), spokeMat);
                spoke.rotation.z = (k * Math.PI) / 2;
                wheelPivot.add(spoke);
              }

              // 接触点标记（珊瑚红）
              const contactDot = new THREE.Mesh(
                new THREE.SphereGeometry(0.06, 18, 18),
                new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 })
              );
              contactDot.position.set(0, 0.035, 0);
              diskGroup.add(contactDot);

              // 3D 允许前进速度箭头 v（随 φ̇ 实时更新方向与长度）与禁止侧滑箭头（沿局部 -Z 与右图 2D 一致）
              const fwdArrow = createVectorArrow3D(0xd99b26, { shaftRadius: 0.018, headRadius: 0.05, headLength: 0.14 });
              const fwdOrigin = new THREE.Vector3(0, 0.06, 0);
              const fwdDir = new THREE.Vector3(1, 0, 0);
              fwdArrow.setVector(fwdOrigin, fwdDir, 0.92);
              const slipArrow = createVectorArrow3D(0xe11d48, { shaftRadius: 0.016, headRadius: 0.046, headLength: 0.13 });
              slipArrow.setVector(new THREE.Vector3(0, 0.06, 0), new THREE.Vector3(0, 0, -1), 0.72);
              const vBadge = createBadgeSprite('v', '#B45309', '#F59E0B', 0.24);
              vBadge.position.set(1.06, 0.22, 0);
              const noSlipBadge = createBadgeSprite('禁止侧滑', '#BE123C', '#FB7185', 0.24);
              noSlipBadge.position.set(0, 0.24, -0.96);
              diskGroup.add(fwdArrow.group, slipArrow.group, vBadge, noSlipBadge);

              scene.add(diskGroup);

              // 桌面轨迹线
              const maxTrail = 320;
              const trailPositions = new Float32Array(maxTrail * 3);
              const trailGeo = new THREE.BufferGeometry();
              trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
              trailGeo.setDrawRange(0, 0);
              const trailLine = new THREE.Line(
                trailGeo,
                new THREE.LineBasicMaterial({ color: 0x4f6d9a, linewidth: 2 })
              );
              scene.add(trailLine);

              let frameCounter = 0;
              return {
                onFrame: (rawDt) => {
                  const p = diskParamsRef.current;
                  const dt = rawDt * p.speed;
                  const s = diskStateRef.current;
                  if (p.playing) {
                    const thMid = s.theta + 0.5 * p.steerRate * dt;
                    s.theta += p.steerRate * dt;
                    s.phi += p.spinRate * dt;
                    const v = R * p.spinRate;
                    s.x += v * Math.cos(thMid) * dt;
                    s.y += v * Math.sin(thMid) * dt;
                    if (Math.hypot(s.x, s.y) > 2.65) {
                      s.x = 0;
                      s.y = 0;
                      s.trail = [{ x: 0, y: 0 }];
                    } else {
                      s.trail.push({ x: s.x, y: s.y });
                      if (s.trail.length > maxTrail) s.trail.shift();
                    }
                  }

                  diskGroup.position.set(s.x, 0, -s.y);
                  diskGroup.rotation.y = s.theta;
                  wheelPivot.rotation.z = -s.phi;

                  // 随自转速度 φ̇ 实时更新 3D 速度箭头 v（倒转时反向、为零时隐藏）
                  const vAbs = Math.abs(p.spinRate);
                  if (vAbs < 1e-3) {
                    fwdArrow.setVisible(false);
                    vBadge.visible = false;
                  } else {
                    const sgn = Math.sign(p.spinRate);
                    const vLen = 0.42 + vAbs * 0.22;
                    fwdDir.set(sgn, 0, 0);
                    fwdArrow.setVector(fwdOrigin, fwdDir, vLen);
                    vBadge.visible = true;
                    vBadge.position.set(sgn * (vLen + 0.14), 0.22, 0);
                  }

                  const arr = trailGeo.attributes.position.array as Float32Array;
                  for (let i = 0; i < s.trail.length; i++) {
                    arr[i * 3] = s.trail[i].x;
                    arr[i * 3 + 1] = 0.015;
                    arr[i * 3 + 2] = -s.trail[i].y;
                  }
                  trailGeo.setDrawRange(0, s.trail.length);
                  trailGeo.attributes.position.needsUpdate = true;

                  frameCounter++;
                  if (p.playing && frameCounter % 2 === 0) {
                    setT3Tick((n) => (n + 1) % 10000);
                  }
                },
              };
            }}
          />

          <Canvas2D
            height={285}
            title="俯视位形空间：速度锁死于切向，位置全域可达"
            deps={[diskStateRef.current.phi, diskStateRef.current.theta, spinRate, steerRate]}
            draw={(ctx, w, h) => {
              const isoBounds = computeIsotropicBounds(
                { xMin: -2.6, xMax: 2.6, yMin: -2.4, yMax: 2.4 },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'x', yLabel: 'y' });
              const d = diskStateRef.current;

              // 轨迹
              if (d.trail.length > 1) {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.blue;
                ctx.lineWidth = 2;
                ctx.beginPath();
                d.trail.forEach((pt, i) => {
                  const px = tf.toX(pt.x);
                  const py = tf.toY(pt.y);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              }

              const cx = tf.toX(d.x);
              const cy = tf.toY(d.y);
              const dirX = Math.cos(d.theta);
              const dirY = Math.sin(d.theta);

              // 圆盘投影线段（等比例画布下严格沿轨迹切线）
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.ink;
              ctx.lineWidth = 4;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(cx - dirX * 18, cy + dirY * 18);
              ctx.lineTo(cx + dirX * 18, cy - dirY * 18);
              ctx.stroke();
              ctx.restore();

              // 允许的速度方向 v = Rφ̇ (cosθ, sinθ)（φ̇ = 0 时静止不画幽灵箭头）
              if (Math.abs(spinRate) >= 0.05) {
                const vScale = Math.sign(spinRate) * (18 + Math.abs(spinRate) * 14);
                drawVectorArrow(
                  ctx,
                  cx,
                  cy,
                  cx + dirX * vScale,
                  cy - dirY * vScale,
                  PHYS_COLORS.amber,
                  { label: 'v (滚动)', lineWidth: 2.2, labelOffset: [8, -10] }
                );
              }

              // 禁止侧滑方向（法向）
              drawVectorArrow(
                ctx,
                cx,
                cy,
                cx - dirY * 32,
                cy - dirX * 32,
                PHYS_COLORS.red,
                { label: '禁止侧滑', dashed: true, lineWidth: 1.6, labelOffset: [8, 12] }
              );

              // 位形维数说明
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.slate;
              ctx.font = w < 380 ? `600 10.5px ${YOUYUAN_FONT_FAMILY}` : `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText(
                w < 380
                  ? '位形 4 维 (x,y,θ,φ) | 速度自由度 = 2'
                  : '位形坐标数 = 4 (x, y, θ, φ)  |  瞬时速度自由度 = 2',
                tf.plotLeft + 8,
                tf.plotBottom - 10
              );
              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 4: 广义坐标与自由度 */}
      {tab === 'generalized' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="双摆物理装置：4 个笛卡尔坐标 vs 2 个广义角"
            deps={[t4Ref.current.t, th1Init, th2Init]}
            draw={(ctx, w, h) => {
              const isoBounds = computeIsotropicBounds(
                { xMin: -2.25, xMax: 2.25, yMin: -2.25, yMax: 2.15 },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'x', yLabel: 'y' });
              const wrapAngle = (a: number) => {
                let r = ((a + Math.PI) % (2 * Math.PI)) - Math.PI;
                if (r < -Math.PI) r += 2 * Math.PI;
                return r;
              };
              const [th1Raw, , th2Raw] = t4Ref.current.y;
              const th1 = wrapAngle(th1Raw);
              const th2 = wrapAngle(th2Raw);
              const x1 = Math.sin(th1Raw);
              const y1 = -Math.cos(th1Raw);
              const x2 = x1 + Math.sin(th2Raw);
              const y2 = y1 - Math.cos(th2Raw);

              const ox = tf.toX(0);
              const oy = tf.toY(0);
              const p1x = tf.toX(x1);
              const p1y = tf.toY(y1);
              const p2x = tf.toX(x2);
              const p2y = tf.toY(y2);

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 冗余笛卡尔投影虚线
              ctx.save();
              ctx.strokeStyle = '#CBD5E1';
              ctx.setLineDash([3, 3]);
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p2x, oy);
              ctx.lineTo(p2x, p2y);
              ctx.lineTo(ox, p2y);
              ctx.stroke();
              ctx.restore();

              // 竖直参考虚线与广义角弧 θ₁, θ₂（包裹至 [-π, π]，永不变成死圆圈）
              ctx.save();
              ctx.strokeStyle = '#94A3B8';
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox, oy + 46);
              ctx.moveTo(p1x, p1y);
              ctx.lineTo(p1x, p1y + 40);
              ctx.stroke();
              ctx.setLineDash([]);

              // θ1 扇弧
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(ox, oy, 22, Math.PI / 2 - Math.max(0, th1), Math.PI / 2 - Math.min(0, th1));
              ctx.stroke();

              // θ2 扇弧
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(p1x, p1y, 18, Math.PI / 2 - Math.max(0, th2), Math.PI / 2 - Math.min(0, th2));
              ctx.stroke();
              ctx.restore();

              // 双摆尾迹
              const hist = t4Ref.current.hist;
              if (hist.length > 1) {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.amberSoft;
                ctx.lineWidth = 2;
                ctx.beginPath();
                hist.slice(-110).forEach((pt, i) => {
                  const px = tf.toX(pt.x2);
                  const py = tf.toY(pt.y2);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                });
                ctx.stroke();
                ctx.restore();
              }

              // 刚性轻杆
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.ink;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(p1x, p1y);
              ctx.lineTo(p2x, p2y);
              ctx.stroke();

              // 摆锤
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.beginPath();
              ctx.arc(p1x, p1y, 6, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(p2x, p2y, 6.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.textAlign = 'center';
              ctx.fillText('θ₁', ox + (th1 >= 0 ? 16 : -16), oy + 32);
              ctx.fillText('θ₂', p1x + (th2 >= 0 ? 15 : -15), p1y + 28);
              ctx.restore();

              ctx.restore();
            }}
          />

          <Canvas2D
            height={285}
            title="降维后的二维广义位形空间 (θ₁, θ₂)"
            deps={[t4Ref.current.t, th1Init, th2Init]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: -Math.PI, xMax: Math.PI, yMin: -Math.PI, yMax: Math.PI },
                {
                  xLabel: 'θ₁',
                  yLabel: 'θ₂',
                  xTicks: [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI],
                  yTicks: [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI],
                  xTickFormat: (v) =>
                    Math.abs(v) < 0.05 ? '0' : `${Math.round((v / Math.PI) * 2) / 2}π`,
                  yTickFormat: (v) =>
                    Math.abs(v) < 0.05 ? '0' : `${Math.round((v / Math.PI) * 2) / 2}π`,
                }
              );

              const wrap = (a: number) => {
                let r = ((a + Math.PI) % (2 * Math.PI)) - Math.PI;
                if (r < -Math.PI) r += 2 * Math.PI;
                return r;
              };

              const hist = t4Ref.current.hist;
              if (hist.length > 1) {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.teal;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                let prevX = wrap(hist[0].th1);
                let prevY = wrap(hist[0].th2);
                ctx.moveTo(tf.toX(prevX), tf.toY(prevY));
                for (let i = 1; i < hist.length; i++) {
                  const cx = wrap(hist[i].th1);
                  const cy = wrap(hist[i].th2);
                  if (Math.abs(cx - prevX) > Math.PI || Math.abs(cy - prevY) > Math.PI) {
                    ctx.moveTo(tf.toX(cx), tf.toY(cy));
                  } else {
                    ctx.lineTo(tf.toX(cx), tf.toY(cy));
                  }
                  prevX = cx;
                  prevY = cy;
                }
                ctx.stroke();
                ctx.restore();
              }

              const [th1, , th2] = t4Ref.current.y;
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(wrap(th1)), tf.toY(wrap(th2)), 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();

              // 右下角自由度对照小注释
              ctx.fillStyle = PHYS_COLORS.slate;
              ctx.font = w < 380 ? `600 10.5px ${YOUYUAN_FONT_FAMILY}` : `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText(
                w < 380
                  ? '笛卡尔 4 维 → 广义 (θ₁,θ₂) 2 维'
                  : '笛卡尔 (x₁,y₁,x₂,y₂) 4 维 → 广义 (θ₁,θ₂) 2 维',
                tf.plotLeft + 8,
                tf.plotBottom - 10
              );
              ctx.restore();
            }}
          />
        </div>
      )}
    </InteractiveCard>
  );
};
