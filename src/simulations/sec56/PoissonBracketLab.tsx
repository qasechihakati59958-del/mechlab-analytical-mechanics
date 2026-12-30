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
  addStudioFloor,
  createBadgeSprite,
  createVectorArrow3D,
} from '../../components/interactive/ThreeViewport';
import { rk4Substep } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type PoissonTab = 'geometry' | 'theorem';
type ObservableId = 'q' | 'p' | 'H' | 'circle' | 'qp';

export const PoissonBracketLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<PoissonTab>('geometry');
  const [highlighted, setHighlighted] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1);

  // Tab 1: 2D 相空间泊松括号几何 {f, H}
  const [obs, setObs] = useState<ObservableId>('q');
  const [omega, setOmega] = useState(1.0);
  const [phaseAngle, setPhaseAngle] = useState(0.65);
  const [gPlaying, setGPlaying] = useState(true);
  const gTimeRef = useRef(0.65);

  // Tab 2: 3D 中心力场角动量泊松定理 {L_x, L_y} = L_z
  const [ecc, setEcc] = useState(0.42);
  const [tiltDeg, setTiltDeg] = useState(32);
  const [showLx, setShowLx] = useState(true);
  const [showLy, setShowLy] = useState(true);
  const [kPlaying, setKPlaying] = useState(true);
  const kParamsRef = useRef({ ecc: 0.42, tiltDeg: 32, showLx: true, showLy: true, playing: true, speed: 1 });
  kParamsRef.current = { ecc, tiltDeg, showLx, showLy, playing: kPlaying, speed: animSpeed };

  const makeInitialKepler = (e: number, tilt: number) => {
    const r0 = 1.6 * (1 - e);
    const mu = 4.5;
    const v0 = Math.sqrt((mu / 1.6) * ((1 + e) / (1 - e)));
    const rad = (tilt * Math.PI) / 180;
    const yaw = 0.45;
    const rx = r0 * Math.cos(yaw);
    const ry = r0 * Math.sin(yaw);
    const rz = 0;
    const vx0 = -v0 * Math.cos(rad) * Math.sin(yaw);
    const vy0 = v0 * Math.cos(rad) * Math.cos(yaw);
    const vz0 = v0 * Math.sin(rad);
    return [rx, ry, rz, vx0, vy0, vz0];
  };

  const keplerRef = useRef({
    t: 0,
    y: makeInitialKepler(0.42, 32),
    trail: [] as { x: number; y: number; z: number }[],
    Lhist: [] as { t: number; Lx: number; Ly: number; Lz: number; rMag: number }[],
  });
  const [kTick, setKTick] = useState(0);

  const resetKepler = (e = ecc, tilt = tiltDeg) => {
    keplerRef.current = {
      t: 0,
      y: makeInitialKepler(e, tilt),
      trail: [],
      Lhist: [],
    };
    setKTick((n) => (n + 1) % 10000);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-6') return;
    const { tab: targetTab, params } = activePreset.payload;
    const resolvedTab = (targetTab as PoissonTab) || tab;
    if (targetTab) setTab(resolvedTab);
    if (typeof params.obs === 'string') setObs(params.obs as ObservableId);
    if (typeof params.omega === 'number') setOmega(params.omega);
    if (typeof params.showLx === 'boolean') setShowLx(params.showLx);
    if (typeof params.showLy === 'boolean') setShowLy(params.showLy);
    const nextEcc = typeof params.eccentricity === 'number' ? params.eccentricity : ecc;
    const nextTilt = typeof params.tiltDeg === 'number' ? params.tiltDeg : tiltDeg;
    if (typeof params.eccentricity === 'number') setEcc(nextEcc);
    if (typeof params.tiltDeg === 'number') setTiltDeg(nextTilt);
    if (resolvedTab === 'theorem') {
      resetKepler(nextEcc, nextTilt);
      setKPlaying(true);
    } else {
      setGPlaying(true);
    }
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // Tab 1 沿哈密顿等能面 H = 1.45 流动
  useEffect(() => {
    if (tab !== 'geometry' || !gPlaying) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * animSpeed;
      last = now;
      gTimeRef.current = (gTimeRef.current + dt * omega) % (2 * Math.PI);
      setPhaseAngle(gTimeRef.current);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab, gPlaying, omega, animSpeed]);

  // Tab 1 力学量 f(q,p) 及其梯度与泊松括号 {f, H}
  const geo = useMemo(() => {
    const E0 = 1.45;
    const A = Math.sqrt((2 * E0) / (omega * omega));
    const q = A * Math.cos(phaseAngle);
    const p = -Math.sqrt(2 * E0) * Math.sin(phaseAngle);

    const dHdq = omega * omega * q;
    const dHdp = p;
    // 相流矢量 v_H = (∂H/∂p, -∂H/∂q)
    const vHq = dHdp;
    const vHp = -dHdq;

    const evalF = (qq: number, pp: number) => {
      if (obs === 'q') return qq;
      if (obs === 'p') return pp;
      if (obs === 'H') return 0.5 * (pp * pp + omega * omega * qq * qq);
      if (obs === 'circle') return 0.5 * (qq * qq + pp * pp);
      return qq * pp;
    };

    let dfdq = 0;
    let dfdp = 0;
    if (obs === 'q') {
      dfdq = 1;
      dfdp = 0;
    } else if (obs === 'p') {
      dfdq = 0;
      dfdp = 1;
    } else if (obs === 'H') {
      dfdq = omega * omega * q;
      dfdp = p;
    } else if (obs === 'circle') {
      dfdq = q;
      dfdp = p;
    } else {
      dfdq = p;
      dfdp = q;
    }

    const bracket = dfdq * dHdp - dfdp * dHdq;
    const fVal = evalF(q, p);

    return { E0, q, p, dHdq, dHdp, vHq, vHp, dfdq, dfdp, bracket, fVal, evalF };
  }, [obs, omega, phaseAngle]);

  // Tab 2 当前角动量 L = r × p
  const curL = useMemo(() => {
    const [x, y, z, vx, vy, vz] = keplerRef.current.y;
    const Lx = y * vz - z * vy;
    const Ly = z * vx - x * vz;
    const Lz = x * vy - y * vx;
    return { Lx, Ly, Lz, mag: Math.hypot(Lx, Ly, Lz) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kTick, ecc, tiltDeg]);

  const formulaLatex = useMemo(() => {
    if (tab === 'geometry') {
      const fSym =
        obs === 'q'
          ? 'q'
          : obs === 'p'
            ? 'p'
            : obs === 'H'
              ? 'H'
              : obs === 'circle'
                ? '\\tfrac{1}{2}(q^2+p^2)'
                : 'qp';
      const conserved =
        obs === 'H' || (obs === 'circle' && Math.abs(omega - 1) < 0.02);
      const instantZero = !conserved && Math.abs(geo.bracket) < 1e-3;
      const statusText = conserved
        ? '\\equiv 0 \\;(\\text{等值线相切 · 运动积分!})'
        : instantZero
          ? '= 0 \\;(\\text{瞬时为零，非恒为零})'
          : '\\neq 0 \\;(\\text{沿相流变化})';
      return `\\{${fSym}, H\\} = \\frac{\\partial f}{\\partial q}\\frac{\\partial H}{\\partial p} - \\frac{\\partial f}{\\partial p}\\frac{\\partial H}{\\partial q} = \\textcolor{${
        conserved ? '#0D9488' : instantZero ? '#64748B' : geo.bracket >= 0 ? '#D99B26' : '#E11D48'
      }}{${fmt(geo.bracket, 3)}} ${statusText}`;
    }
    return `\\textcolor{#4F6D9A}{L_x = ${fmt(curL.Lx, 3)}}, \\quad \\textcolor{#0D9488}{L_y = ${fmt(curL.Ly, 3)}} \\;\\xRightarrow{\\text{泊松定理}}\\; \\textcolor{#D99B26}{\\{L_x, L_y\\} = L_z = ${fmt(curL.Lz, 3)}} \\equiv \\text{const}`;
  }, [tab, obs, geo.bracket, omega, curL]);

  return (
    <InteractiveCard
      id="model-5-6"
      figureCode="交互 5.6"
      title="泊松括号的相空间几何意义（有向面积）与泊松定理（3D 角动量代数）"
      highlighted={highlighted}
      tabs={[
        { id: 'geometry', label: '泊松括号与守恒律（2D 相空间几何）' },
        { id: 'theorem', label: '泊松定理：角动量代数（3D 中心力场）' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as PoissonTab)}
      controls={
        tab === 'geometry' ? (
          <>
            <SliderControl
              label="振子频率 ω"
              latexLabel="\omega"
              value={omega}
              min={0.6}
              max={1.8}
              step={0.05}
              digits={2}
              accentColor={PHYS_COLORS.blue}
              onChange={setOmega}
            />
            <SliderControl
              label="轨道相位"
              latexLabel="\varphi"
              value={phaseAngle}
              min={0}
              max={6.28}
              step={0.05}
              digits={2}
              accentColor={PHYS_COLORS.amber}
              onChange={(v) => {
                setGPlaying(false);
                gTimeRef.current = v;
                setPhaseAngle(v);
              }}
            />
            <PlayControls
              playing={gPlaying}
              onTogglePlay={() => setGPlaying((p) => !p)}
              onReset={() => {
                gTimeRef.current = 0.65;
                setPhaseAngle(0.65);
              }}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        ) : (
          <>
            <SliderControl
              label="轨道离心率 e"
              latexLabel="e"
              value={ecc}
              min={0.0}
              max={0.65}
              step={0.02}
              digits={2}
              accentColor={PHYS_COLORS.blue}
              onChange={(v) => {
                setEcc(v);
                resetKepler(v, tiltDeg);
              }}
            />
            <SliderControl
              label="轨道倾角"
              latexLabel="i"
              value={tiltDeg}
              min={10}
              max={65}
              step={1}
              digits={0}
              unit="°"
              accentColor={PHYS_COLORS.teal}
              onChange={(v) => {
                setTiltDeg(v);
                resetKepler(ecc, v);
              }}
            />
            <ToggleChip active={showLx} label="Lₓ 守恒分量" accent="blue" onClick={() => setShowLx((v) => !v)} />
            <ToggleChip active={showLy} label="Lᵧ 守恒分量" accent="teal" onClick={() => setShowLy((v) => !v)} />
            <PlayControls
              playing={kPlaying}
              onTogglePlay={() => setKPlaying((p) => !p)}
              onReset={() => resetKepler(ecc, tiltDeg)}
              speed={animSpeed}
              onSpeedChange={setAnimSpeed}
            />
          </>
        )
      }
      secondaryControls={
        tab === 'geometry' ? (
          <>
            <span className="text-[#94A3B8]">选择力学量 f(q,p)：</span>
            {(
              [
                ['q', 'f = q'],
                ['p', 'f = p'],
                ['H', 'f = H（严格守恒）'],
                ['circle', 'f = ½(q²+p²)（ω=1 守恒）'],
                ['qp', 'f = qp'],
              ] as [ObservableId, string][]
            ).map(([id, label]) => (
              <ToggleChip
                key={id}
                active={obs === id}
                label={label}
                accent={id === 'H' ? 'teal' : 'amber'}
                onClick={() => setObs(id)}
              />
            ))}
          </>
        ) : undefined
      }
      formulaLatex={formulaLatex}
    >
      {/* TAB 1: 2D 泊松括号几何 */}
      {tab === 'geometry' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={295}
            title="相空间 (q, p)：∇f 与 ∇H 张成的有向平行四边形面积 = {f, H}"
            deps={[obs, omega, phaseAngle]}
            draw={(ctx, w, h) => {
              const lim = Math.max(3.1, Math.sqrt((2 * geo.E0) / (omega * omega)) * 1.16);
              // 等比例各向同性坐标系：严格保证 ∇H ⊥ (H=E)、∇H ⊥ v_H、∇f ⊥ (f=C)
              const isoBounds = computeIsotropicBounds(
                { xMin: -lim, xMax: lim, yMin: -lim, yMax: lim },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'q', yLabel: 'p' });
              const xBound = Math.max(Math.abs(isoBounds.xMin), Math.abs(isoBounds.xMax));
              const yBound = Math.max(Math.abs(isoBounds.yMin), Math.abs(isoBounds.yMax));

              // 裁剪曲线族到绘图区
              ctx.save();
              ctx.beginPath();
              ctx.rect(
                tf.plotLeft,
                tf.plotTop,
                tf.plotRight - tf.plotLeft,
                tf.plotBottom - tf.plotTop
              );
              ctx.clip();

              // 绘制 H(q,p)=C 椭圆轨线族（板岩蓝）
              for (const E of [0.5, geo.E0, 2.7]) {
                ctx.save();
                ctx.strokeStyle = Math.abs(E - geo.E0) < 0.01 ? PHYS_COLORS.blue : 'rgba(79, 109, 154, 0.25)';
                ctx.lineWidth = Math.abs(E - geo.E0) < 0.01 ? 2.1 : 1;
                ctx.beginPath();
                const rx = Math.sqrt((2 * E) / (omega * omega));
                const ry = Math.sqrt(2 * E);
                for (let i = 0; i <= 100; i++) {
                  const a = (2 * Math.PI * i) / 100;
                  const px = tf.toX(rx * Math.cos(a));
                  const py = tf.toY(ry * Math.sin(a));
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.stroke();
                ctx.restore();
              }

              // 绘制 f(q,p)=C 等值线族（青绿色虚线，并高亮过当前相点的实时等值线）
              ctx.save();
              ctx.strokeStyle = 'rgba(13, 148, 136, 0.42)';
              ctx.setLineDash([4, 3]);
              ctx.lineWidth = 1.25;
              if (obs === 'q') {
                for (const val of [-2, -1, 1, 2]) {
                  ctx.beginPath();
                  ctx.moveTo(tf.toX(val), tf.plotTop);
                  ctx.lineTo(tf.toX(val), tf.plotBottom);
                  ctx.stroke();
                }
                ctx.strokeStyle = PHYS_COLORS.teal;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(tf.toX(geo.q), tf.plotTop);
                ctx.lineTo(tf.toX(geo.q), tf.plotBottom);
                ctx.stroke();
              } else if (obs === 'p') {
                for (const val of [-2, -1, 1, 2]) {
                  ctx.beginPath();
                  ctx.moveTo(tf.plotLeft, tf.toY(val));
                  ctx.lineTo(tf.plotRight, tf.toY(val));
                  ctx.stroke();
                }
                ctx.strokeStyle = PHYS_COLORS.teal;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(tf.plotLeft, tf.toY(geo.p));
                ctx.lineTo(tf.plotRight, tf.toY(geo.p));
                ctx.stroke();
              } else if (obs === 'circle' || obs === 'H') {
                const isH = obs === 'H';
                const levels = [0.6, 2.4, geo.fVal];
                levels.forEach((lv, idx) => {
                  const isCur = idx === 2;
                  ctx.strokeStyle = isCur ? PHYS_COLORS.teal : 'rgba(13, 148, 136, 0.35)';
                  ctx.lineWidth = isCur ? 1.8 : 1.15;
                  ctx.beginPath();
                  const rx = isH ? Math.sqrt((2 * lv) / (omega * omega)) : Math.sqrt(2 * lv);
                  const ry = Math.sqrt(2 * lv);
                  for (let i = 0; i <= 90; i++) {
                    const a = (2 * Math.PI * i) / 90;
                    const px = tf.toX(rx * Math.cos(a));
                    const py = tf.toY(ry * Math.sin(a));
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                  ctx.closePath();
                  ctx.stroke();
                });
              } else {
                // f = q p 双曲线族 + 过当前相点的实时等值双曲线（或退化坐标轴）
                const drawHyperbola = (lv: number, stroke: string, lw: number) => {
                  ctx.strokeStyle = stroke;
                  ctx.lineWidth = lw;
                  if (Math.abs(lv) <= 0.03) {
                    ctx.beginPath();
                    ctx.moveTo(tf.toX(0), tf.plotTop);
                    ctx.lineTo(tf.toX(0), tf.plotBottom);
                    ctx.moveTo(tf.plotLeft, tf.toY(0));
                    ctx.lineTo(tf.plotRight, tf.toY(0));
                    ctx.stroke();
                    return;
                  }
                  for (const sgn of [-1, 1]) {
                    ctx.beginPath();
                    let started = false;
                    for (let i = 1; i <= 90; i++) {
                      const qq = sgn * (0.08 + (xBound * i) / 90);
                      const pp = lv / qq;
                      if (Math.abs(pp) > yBound * 1.05) continue;
                      if (!started) {
                        ctx.moveTo(tf.toX(qq), tf.toY(pp));
                        started = true;
                      } else {
                        ctx.lineTo(tf.toX(qq), tf.toY(pp));
                      }
                    }
                    ctx.stroke();
                  }
                };
                for (const lv of [-1.4, -0.5, 0.5, 1.4]) {
                  drawHyperbola(lv, 'rgba(13, 148, 136, 0.34)', 1.15);
                }
                drawHyperbola(geo.fVal, PHYS_COLORS.teal, 1.85);
              }
              ctx.restore();
              ctx.restore();

              // 当前相点处通过等比例坐标变换一致映射 ∇f, ∇H, v_H，严格保垂直与面积比例
              const ox = tf.toX(geo.q);
              const oy = tf.toY(geo.p);
              const pxPerUnit = Math.abs(tf.toX(1) - tf.toX(0)) || 30;
              const hNorm = Math.hypot(geo.dHdq, geo.dHdp) || 1;
              const fNorm = Math.hypot(geo.dfdq, geo.dfdp) || 1;
              const maxVec = Math.max(1.5, hNorm, fNorm);
              const vecScale = Math.min(0.68, 56 / (pxPerUnit * maxVec));

              const fTipX = tf.toX(geo.q + geo.dfdq * vecScale);
              const fTipY = tf.toY(geo.p + geo.dfdp * vecScale);
              const hTipX = tf.toX(geo.q + geo.dHdq * vecScale);
              const hTipY = tf.toY(geo.p + geo.dHdp * vecScale);
              const fdx = fTipX - ox;
              const fdy = fTipY - oy;
              const hdx = hTipX - ox;
              const hdy = hTipY - oy;

              ctx.save();
              ctx.fillStyle =
                Math.abs(geo.bracket) < 1e-3
                  ? 'rgba(13, 148, 136, 0.12)'
                  : geo.bracket > 0
                    ? 'rgba(217, 155, 38, 0.25)'
                    : 'rgba(225, 29, 72, 0.20)';
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              ctx.lineTo(ox + fdx, oy + fdy);
              ctx.lineTo(ox + fdx + hdx, oy + fdy + hdy);
              ctx.lineTo(ox + hdx, oy + hdy);
              ctx.closePath();
              ctx.fill();
              ctx.restore();

              // 矢量箭头：∇H、∇f、相流速度 v_H（三者共用等比例标尺，严格满足 ∇H ⊥ v_H）
              const nearCollinear = (geo.dHdq * geo.dfdq + geo.dHdp * geo.dfdp) / (hNorm * fNorm) > 0.96;

              drawVectorArrow(ctx, ox, oy, hTipX, hTipY, PHYS_COLORS.blue, {
                label: '∇H',
                labelOffset: nearCollinear ? [8, -14] : [8, -8],
                lineWidth: 2,
              });
              drawVectorArrow(ctx, ox, oy, fTipX, fTipY, PHYS_COLORS.teal, {
                label: '∇f',
                labelOffset: nearCollinear ? [8, 12] : [8, -8],
                lineWidth: 2,
              });
              drawVectorArrow(
                ctx,
                ox,
                oy,
                tf.toX(geo.q + geo.vHq * vecScale),
                tf.toY(geo.p + geo.vHp * vecScale),
                PHYS_COLORS.amber,
                { label: 'v_H', lineWidth: 2.3 }
              );

              ctx.save();
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.beginPath();
              ctx.arc(ox, oy, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.restore();
            }}
          />

          <Canvas2D
            height={295}
            title="力学量 f(t) 与泊松变化率 df/dt = {f, H} 随相位演化"
            deps={[obs, omega, phaseAngle]}
            draw={(ctx, w, h) => {
              const sampleAt = (phi: number) => {
                const A = Math.sqrt((2 * geo.E0) / (omega * omega));
                const qq = A * Math.cos(phi);
                const pp = -Math.sqrt(2 * geo.E0) * Math.sin(phi);
                const f = geo.evalF(qq, pp);
                let br = 0;
                if (obs === 'q') br = pp;
                else if (obs === 'p') br = -omega * omega * qq;
                else if (obs === 'H') br = 0;
                else if (obs === 'circle') br = qq * pp * (1 - omega * omega);
                else br = pp * pp - omega * omega * qq * qq;
                return { f, br };
              };

              let maxSample = 0;
              for (let i = 0; i <= 140; i++) {
                const s = sampleAt((2 * Math.PI * i) / 140);
                maxSample = Math.max(maxSample, Math.abs(s.f), Math.abs(s.br));
              }
              const yLim = Math.max(3.2, maxSample * 1.16);

              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: 2 * Math.PI, yMin: -yLim, yMax: yLim },
                {
                  xLabel: 'φ = ωt',
                  yLabel: 'f, {f,H}',
                  xTicks: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI],
                  xTickFormat: (v) =>
                    v < 0.05 ? '0' : `${Math.round((v / Math.PI) * 2) / 2}π`,
                }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(
                tf.plotLeft,
                tf.plotTop,
                tf.plotRight - tf.plotLeft,
                tf.plotBottom - tf.plotTop
              );
              ctx.clip();

              // f(φ) 曲线（青绿）
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.teal;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const phi = (2 * Math.PI * i) / 140;
                const { f } = sampleAt(phi);
                const px = tf.toX(phi);
                const py = tf.toY(f);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();

              // {f, H}(φ) 曲线（琥珀金虚线）
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.setLineDash([4, 3]);
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let i = 0; i <= 140; i++) {
                const phi = (2 * Math.PI * i) / 140;
                const { br } = sampleAt(phi);
                const px = tf.toX(phi);
                const py = tf.toY(br);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.setLineDash([]);

              // 当前相位指示竖线与圆点
              const cx = tf.toX(phaseAngle);
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(cx, tf.plotTop);
              ctx.lineTo(cx, tf.plotBottom);
              ctx.stroke();

              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.beginPath();
              ctx.arc(cx, tf.toY(geo.fVal), 5, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(cx, tf.toY(geo.bracket), 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              ctx.restore();

              ctx.save();
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              const fLeg = '— 力学量 f(t)';
              const brLeg = '-- 泊松变化率 {f, H}';
              const fLegW = ctx.measureText(fLeg).width;
              const brLegW = ctx.measureText(brLeg).width;
              const x0 = tf.plotLeft + 8;
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText(fLeg, x0, tf.plotTop + 15);
              ctx.fillStyle = PHYS_COLORS.amber;
              if (x0 + fLegW + 14 + brLegW <= tf.plotRight - 4) {
                ctx.fillText(brLeg, x0 + fLegW + 14, tf.plotTop + 15);
              } else {
                ctx.fillText(brLeg, x0, tf.plotTop + 31);
              }
              ctx.restore();
            }}
          />
        </div>
      )}

      {/* TAB 2: 3D 中心力场角动量泊松定理 */}
      {tab === 'theorem' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ThreeViewport
            height={295}
            title="3D 中心力场：恒定角动量 L 锁死三维轨道平面"
            cameraPosition={[3.7, 2.75, 3.9]}
            cameraTarget={[0, -0.05, 0]}
            legend={[
              { color: '#D99B26', label: '金箭 总角动量 L' },
              { color: '#4F6D9A', label: '蓝箭 Lₓ 与锁定轨道面' },
              { color: '#0D9488', label: '青箭 Lᵧ 分量' },
              { color: '#E11D48', label: '红箭 中心引力 F' },
            ]}
            setup={({ scene }) => {
              addAcademicAxes3D(scene, 2.2, ['x', 'z', 'y'], { invertZ: true });
              addStudioFloor(scene, -1.68, 2.2);

              // 力心（原点太阳）
              const centerStar = new THREE.Mesh(
                new THREE.SphereGeometry(0.16, 28, 28),
                new THREE.MeshStandardMaterial({
                  color: 0xd99b26,
                  emissive: 0xd99b26,
                  emissiveIntensity: 0.25,
                  roughness: 0.25,
                })
              );
              centerStar.castShadow = true;
              scene.add(centerStar);

              // 质点（卫星）
              const planet = new THREE.Mesh(
                new THREE.SphereGeometry(0.098, 24, 24),
                new THREE.MeshStandardMaterial({ color: 0x3b5984, roughness: 0.22, metalness: 0.3 })
              );
              planet.castShadow = true;
              scene.add(planet);

              // 轨道平面半透明圆盘 + 细收边环（动态朝向角动量矢量 L）
              const planeGroup = new THREE.Group();
              const planeDisc = new THREE.Mesh(
                new THREE.CircleGeometry(2.85, 56),
                new THREE.MeshStandardMaterial({
                  color: 0x4f6d9a,
                  transparent: true,
                  opacity: 0.11,
                  roughness: 0.7,
                  side: THREE.DoubleSide,
                  depthWrite: false,
                })
              );
              const planeRim = new THREE.Mesh(
                new THREE.TorusGeometry(2.85, 0.012, 10, 64),
                new THREE.MeshBasicMaterial({ color: 0x4f6d9a, transparent: true, opacity: 0.35 })
              );
              planeGroup.add(planeDisc, planeRim);
              scene.add(planeGroup);

              // 实体 3D 箭头：L（琥珀金）、Lx（板岩蓝）、Ly（青绿）及行星所受中心引力 F（珊瑚红）
              const arrowL = createVectorArrow3D(0xd99b26, { shaftRadius: 0.024, headRadius: 0.062, headLength: 0.17 });
              const arrowLx = createVectorArrow3D(0x4f6d9a, { shaftRadius: 0.016, headRadius: 0.044, headLength: 0.12 });
              const arrowLy = createVectorArrow3D(0x0d9488, { shaftRadius: 0.016, headRadius: 0.044, headLength: 0.12 });
              const arrowF = createVectorArrow3D(0xe11d48, { shaftRadius: 0.018, headRadius: 0.048, headLength: 0.13 });
              scene.add(arrowL.group, arrowLx.group, arrowLy.group, arrowF.group);

              const labelL = createBadgeSprite('L', '#B45309', '#F59E0B', 0.25);
              const labelF = createBadgeSprite('F', '#BE123C', '#FB7185', 0.23);
              scene.add(labelL, labelF);

              // 3D 开普勒轨迹
              const maxPts = 360;
              const tPos = new Float32Array(maxPts * 3);
              const tGeo = new THREE.BufferGeometry();
              tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
              tGeo.setDrawRange(0, 0);
              const tLine = new THREE.Line(
                tGeo,
                new THREE.LineBasicMaterial({ color: 0x3b5984 })
              );
              scene.add(tLine);

              // 物理 (x,y,z) -> Three.js (x, z, -y) 映射（使物理 z 轴竖直向上）
              const toThree = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);
              const originZero = new THREE.Vector3(0, 0, 0);
              let fCnt = 0;

              return {
                onFrame: (rawDt) => {
                  const p = kParamsRef.current;
                  const dt = rawDt * p.speed;
                  const s = keplerRef.current;
                  const mu = 4.5;

                  if (p.playing) {
                    const ode = (_t: number, y: readonly number[]) => {
                      const [rx, ry, rz, vx, vy, vz] = y;
                      const r3 = Math.pow(rx * rx + ry * ry + rz * rz + 1e-6, 1.5);
                      return [vx, vy, vz, (-mu * rx) / r3, (-mu * ry) / r3, (-mu * rz) / r3];
                    };
                    const res = rk4Substep(ode, s.t, s.y, dt, 8);
                    s.t = res.t;
                    s.y = res.y;

                    const [rx, ry, rz, vx, vy, vz] = s.y;
                    const Lx = ry * vz - rz * vy;
                    const Ly = rz * vx - rx * vz;
                    const Lz = rx * vy - ry * vx;
                    s.trail.push({ x: rx, y: ry, z: rz });
                    if (s.trail.length > maxPts) s.trail.shift();
                    s.Lhist.push({ t: s.t, Lx, Ly, Lz, rMag: Math.hypot(rx, ry, rz) });
                    if (s.Lhist.length > 220) s.Lhist.shift();
                  }

                  const [rx, ry, rz, vx, vy, vz] = s.y;
                  const Lx = ry * vz - rz * vy;
                  const Ly = rz * vx - rx * vz;
                  const Lz = rx * vy - ry * vx;

                  const planetPos = toThree(rx, ry, rz);
                  planet.position.copy(planetPos);

                  // 中心引力箭头 F（指向力心，长度随 1/r² 缩放）
                  const rLen = planetPos.length();
                  const fLen = Math.min(0.85, Math.max(0.28, 1.1 / Math.max(0.7, rLen * rLen)));
                  const toCenter = planetPos.clone().negate().normalize();
                  arrowF.setVector(planetPos, toCenter, Math.min(fLen, Math.max(0.2, rLen - 0.24)));
                  labelF.position.copy(planetPos).addScaledVector(toCenter, Math.min(fLen, rLen * 0.5) * 0.65).add(new THREE.Vector3(0, 0.16, 0));

                  // 更新角动量箭头与锁定平面法向
                  const vecL = toThree(Lx, Ly, Lz);
                  const magL = vecL.length() || 1;
                  const lenL = Math.min(2.0, magL * 0.6);
                  const unitL = vecL.clone().normalize();
                  arrowL.setVector(originZero, unitL, lenL);
                  labelL.position.copy(unitL).multiplyScalar(lenL + 0.22);

                  planeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), unitL);

                  const showX = p.showLx && Math.abs(Lx) > 0.05;
                  arrowLx.setVisible(showX);
                  if (showX) {
                    const vLx = toThree(Lx, 0, 0);
                    arrowLx.setVector(originZero, vLx, Math.abs(Lx) * 0.6);
                  }

                  const showY = p.showLy && Math.abs(Ly) > 0.05;
                  arrowLy.setVisible(showY);
                  if (showY) {
                    const vLy = toThree(0, Ly, 0);
                    arrowLy.setVector(originZero, vLy, Math.abs(Ly) * 0.6);
                  }

                  // 更新轨迹缓冲
                  const arr = tGeo.attributes.position.array as Float32Array;
                  for (let i = 0; i < s.trail.length; i++) {
                    const pt = toThree(s.trail[i].x, s.trail[i].y, s.trail[i].z);
                    arr[i * 3] = pt.x;
                    arr[i * 3 + 1] = pt.y;
                    arr[i * 3 + 2] = pt.z;
                  }
                  tGeo.setDrawRange(0, s.trail.length);
                  tGeo.attributes.position.needsUpdate = true;

                  if (p.playing) {
                    fCnt++;
                    if (fCnt % 2 === 0) setKTick((n) => (n + 1) % 10000);
                  }
                },
              };
            }}
          />

          <Canvas2D
            height={295}
            title="泊松定理数值校验：Lₓ, Lᵧ 守恒 ⇒ {Lₓ, Lᵧ} = L_z 亦严格守恒"
            deps={[kTick, showLx, showLy, ecc, tiltDeg]}
            draw={(ctx, w, h) => {
              const hist = keplerRef.current.Lhist;
              const t0 = hist[0]?.t ?? 0;
              const t1 = Math.max(t0 + 2, hist[hist.length - 1]?.t ?? 2);
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: t0, xMax: t1, yMin: -2.2, yMax: 4.2 },
                { xLabel: 't (s)', yLabel: 'L_i, r' }
              );

              const drawLine = (
                get: (d: (typeof hist)[0]) => number,
                color: string,
                lw: number,
                dashed = false
              ) => {
                if (hist.length < 2) return;
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = lw;
                if (dashed) ctx.setLineDash([4, 3]);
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

              ctx.save();
              ctx.beginPath();
              ctx.rect(
                tf.plotLeft,
                tf.plotTop,
                tf.plotRight - tf.plotLeft,
                tf.plotBottom - tf.plotTop
              );
              ctx.clip();

              // 径向距离 r(t) 周期振荡（作非守恒对照）
              drawLine((d) => d.rMag, '#CBD5E1', 1.4, true);
              if (showLx) drawLine((d) => d.Lx, PHYS_COLORS.blue, 2.2);
              if (showLy) drawLine((d) => d.Ly, PHYS_COLORS.teal, 2.2);
              drawLine((d) => d.Lz, PHYS_COLORS.amber, 2.8);
              ctx.restore();

              ctx.save();
              const compact = w < 400;
              ctx.font = compact
                ? `600 10.5px ${YOUYUAN_FONT_FAMILY}`
                : `600 11px ${YOUYUAN_FONT_FAMILY}`;
              const x0 = tf.plotLeft + 8;
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.fillText(
                compact
                  ? `— Lz = {Lx,Ly} = ${fmt(curL.Lz, 2)}（守恒）`
                  : `— L_z = {Lₓ, Lᵧ} = ${fmt(curL.Lz, 3)}（守恒）`,
                x0,
                tf.plotTop + 15
              );

              const lxText = `— Lₓ = ${fmt(curL.Lx, 2)}`;
              const lyText = `— Lᵧ = ${fmt(curL.Ly, 2)}`;
              const rText = compact ? '-- r(t) 非守恒' : '-- 径距 r(t)（非守恒）';
              const lxW = ctx.measureText(lxText).width;
              const lyW = ctx.measureText(lyText).width;
              const rW = ctx.measureText(rText).width;
              const gap = compact ? 10 : 14;

              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.fillText(lxText, x0, tf.plotTop + 31);
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText(lyText, x0 + lxW + gap, tf.plotTop + 31);
              ctx.fillStyle = '#94A3B8';
              if (x0 + lxW + gap + lyW + gap + rW <= tf.plotRight - 4) {
                ctx.fillText(rText, x0 + lxW + gap + lyW + gap, tf.plotTop + 31);
              } else {
                ctx.fillText(rText, x0, tf.plotTop + 47);
              }
              ctx.restore();
            }}
          />
        </div>
      )}
    </InteractiveCard>
  );
};
