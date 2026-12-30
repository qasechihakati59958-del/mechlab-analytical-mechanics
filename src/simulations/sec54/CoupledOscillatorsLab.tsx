import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  drawAcademicAxes,
} from '../../components/interactive/Canvas2D';
import { fmt, solve2DNormalModes } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type OscTab = 'pendulums' | 'co2' | 'threeSprings';

export const CoupledOscillatorsLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<OscTab>('pendulums');
  const [kPrime, setKPrime] = useState(0.45);
  const [x1Init, setX1Init] = useState(1.0);
  const [x2Init, setX2Init] = useState(0.0);
  const [playing, setPlaying] = useState(true);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [highlighted, setHighlighted] = useState(false);

  const timeRef = useRef(0);
  const [, setTick] = useState(0);

  // 精确计算本征频率与简正坐标分解系数
  const modal = useMemo(() => {
    if (tab === 'pendulums') {
      // 耦合双摆：ω0² = 4.0, k11 = k22 = 4 + k', k12 = -k', m1=m2=1
      const w0Sq = 4.0;
      const nm = solve2DNormalModes(w0Sq + kPrime, -kPrime, w0Sq + kPrime, 1, 1);
      // 投影初值到 M-正交简正基：Q_i(0) = v_i^T M x(0)
      const A1 = nm.v1[0] * x1Init + nm.v1[1] * x2Init;
      const A2 = nm.v2[0] * x1Init + nm.v2[1] * x2Init;
      return {
        omega1: nm.omega1,
        omega2: nm.omega2,
        v1: nm.v1,
        v2: nm.v2,
        A1,
        A2,
        hasZeroMode: false,
      };
    }
    if (tab === 'co2') {
      const mO = 1.0;
      const mC = 0.75;
      const kBond = 1.8 + kPrime * 2.2;
      const omega1 = Math.sqrt(kBond / mO);
      const omega2 = Math.sqrt((kBond * (1 + (2 * mO) / mC)) / mO);
      // 严格 M-正交归一简正基，使 T = 1/2 (Q̇₁² + Q̇₂²), V = 1/2 (ω₁²Q₁² + ω₂²Q₂²)
      const scale1 = Math.sqrt(mO);
      const scale2 = Math.sqrt(mO * (1 + (2 * mO) / mC));
      const A1 = ((x1Init - x2Init) / Math.SQRT2) * scale1;
      const A2 = ((x1Init + x2Init) / Math.SQRT2) * scale2;
      return {
        omega1,
        omega2,
        v1: [1 / (Math.SQRT2 * scale1), -1 / (Math.SQRT2 * scale1)] as [number, number],
        v2: [1 / (Math.SQRT2 * scale2), 1 / (Math.SQRT2 * scale2)] as [number, number],
        A1,
        A2,
        hasZeroMode: true,
        massRatio2mOverM: (2 * mO) / mC,
      };
    }
    // 等质量三弹簧双质点链（m1 = m2 = 1.0）：严格支持对称同相、反对称反相与弱耦合拍频
    const kWall = 2.5;
    const nm = solve2DNormalModes(kWall + kPrime * 2.2, -kPrime * 2.2, kWall + kPrime * 2.2, 1.0, 1.0);
    const A1 = nm.v1[0] * x1Init + nm.v1[1] * x2Init;
    const A2 = nm.v2[0] * x1Init + nm.v2[1] * x2Init;
    return {
      omega1: nm.omega1,
      omega2: nm.omega2,
      v1: nm.v1,
      v2: nm.v2,
      A1,
      A2,
      hasZeroMode: false,
    };
  }, [tab, kPrime, x1Init, x2Init]);

  const applyQuickMode = (
    mode: 'sym' | 'antisym' | 'beat',
    targetTab = tab,
    overrideKPrime?: number
  ) => {
    if (mode === 'sym') {
      if (targetTab === 'co2') {
        setX1Init(1.0);
        setX2Init(-1.0);
      } else {
        setX1Init(1.0);
        setX2Init(1.0);
      }
    } else if (mode === 'antisym') {
      if (targetTab === 'co2') {
        setX1Init(1.0);
        setX2Init(1.0);
      } else {
        setX1Init(1.0);
        setX2Init(-1.0);
      }
    } else {
      if (typeof overrideKPrime !== 'number' && targetTab !== 'co2') setKPrime(0.32);
      setX1Init(1.0);
      setX2Init(0.0);
    }
    timeRef.current = 0;
    setPlaying(true);
    setTick((n) => (n + 1) % 10000);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-4-2') return;
    const { tab: targetTab, params } = activePreset.payload;
    const nextTab = (targetTab as OscTab) || tab;
    if (targetTab) setTab(nextTab);
    const kp = typeof params.kPrime === 'number' ? params.kPrime : undefined;
    if (typeof kp === 'number') setKPrime(kp);
    if (params.mode === 'beat' || params.mode === 'sym' || params.mode === 'antisym') {
      applyQuickMode(params.mode, nextTab, kp);
    }
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * animSpeed;
      last = now;
      timeRef.current += dt;
      setTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, animSpeed]);

  const evalAt = (t: number) => {
    const Q1 = modal.A1 * Math.cos(modal.omega1 * t);
    const Q2 = modal.A2 * Math.cos(modal.omega2 * t);
    const x1 = modal.v1[0] * Q1 + modal.v2[0] * Q2;
    const x2 = modal.v1[1] * Q1 + modal.v2[1] * Q2;
    return { Q1, Q2, x1, x2 };
  };

  const nowState = evalAt(timeRef.current);

  const formulaLatex = `\\textcolor{#D99B26}{\\omega_1 = ${fmt(modal.omega1, 2)}\\,\\text{rad/s}},\\; |A_1|=${fmt(Math.abs(modal.A1), 2)}, \\qquad \\textcolor{#E11D48}{\\omega_2 = ${fmt(modal.omega2, 2)}\\,\\text{rad/s}},\\; |A_2|=${fmt(Math.abs(modal.A2), 2)}, \\qquad Q_1(t)=\\textcolor{#D99B26}{${fmt(nowState.Q1, 2)}},\\; Q_2(t)=\\textcolor{#E11D48}{${fmt(nowState.Q2, 2)}}`;

  return (
    <InteractiveCard
      id="model-5-4-2"
      figureCode="交互 5.4.2"
      title="耦合振子、简正坐标解耦波形与本征频率谱联动"
      highlighted={highlighted}
      tabs={[
        { id: 'pendulums', label: '弹簧耦合双摆' },
        { id: 'co2', label: '对称线性三原子分子（CO₂ 模型）' },
        { id: 'threeSprings', label: '三弹簧双质点' },
      ]}
      activeTab={tab}
      onTabChange={(id) => {
        setTab(id as OscTab);
        timeRef.current = 0;
      }}
      controls={
        <>
          <SliderControl
            label="耦合刚度 k'"
            latexLabel="k'"
            value={kPrime}
            min={0.15}
            max={2.4}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.blue}
            onChange={setKPrime}
          />
          <SliderControl
            label="初位移 x₁(0)"
            latexLabel="x_1(0)"
            value={x1Init}
            min={-1.0}
            max={1.0}
            step={0.1}
            digits={1}
            accentColor={PHYS_COLORS.blue}
            onChange={(v) => {
              setX1Init(v);
              timeRef.current = 0;
            }}
          />
          <SliderControl
            label="初位移 x₂(0)"
            latexLabel="x_2(0)"
            value={x2Init}
            min={-1.0}
            max={1.0}
            step={0.1}
            digits={1}
            accentColor={PHYS_COLORS.teal}
            onChange={(v) => {
              setX2Init(v);
              timeRef.current = 0;
            }}
          />
          <PlayControls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            onReset={() => {
              timeRef.current = 0;
              setTick((n) => (n + 1) % 10000);
            }}
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      }
      secondaryControls={
        <>
          <span className="text-[#94A3B8]">快捷激发：</span>
          <ToggleChip
            active={Math.abs(modal.A2) < 0.05 && Math.abs(modal.A1) > 0.1}
            label="纯对称简正模式 Q₁"
            accent="amber"
            onClick={() => applyQuickMode('sym')}
          />
          <ToggleChip
            active={Math.abs(modal.A1) < 0.05 && Math.abs(modal.A2) > 0.1}
            label="纯反对称简正模式 Q₂"
            accent="red"
            onClick={() => applyQuickMode('antisym')}
          />
          <ToggleChip
            active={
              tab === 'co2'
                ? Math.abs(modal.A1) > 0.1 && Math.abs(modal.A2) > 0.1
                : Math.abs(Math.abs(modal.A1) - Math.abs(modal.A2)) < 0.12 && kPrime <= 0.45
            }
            label={tab === 'co2' ? '双模混合激发' : '弱耦合拍频（能量交替传递）'}
            accent="blue"
            onClick={() => applyQuickMode('beat')}
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左栏：上方物理装置动画 + 下方耦合原始坐标波形 x₁(t), x₂(t) */}
        <div className="space-y-3">
          <Canvas2D
            height={165}
            title={
              tab === 'pendulums'
                ? '物理装置：弹簧耦合双摆'
                : tab === 'co2'
                  ? '物理装置：O — C — O 线性三原子分子'
                  : '物理装置：三弹簧双质点链（m₁ = m₂ = 1）'
            }
            deps={[tab, kPrime, x1Init, x2Init, timeRef.current]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              const { x1, x2 } = nowState;

              const drawSpring = (sx1: number, sy1: number, sx2: number, sy2: number, coils = 9) => {
                const dx = sx2 - sx1;
                const dy = sy2 - sy1;
                const len = Math.hypot(dx, dy) || 1;
                const ux = dx / len;
                const uy = dy / len;
                const nx = -uy;
                const ny = ux;
                ctx.save();
                ctx.strokeStyle = '#64748B';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(sx1, sy1);
                const lead = 0.12;
                ctx.lineTo(sx1 + dx * lead, sy1 + dy * lead);
                for (let i = 0; i < coils; i++) {
                  const frac = lead + ((1 - 2 * lead) * (i + 0.5)) / coils;
                  const side = i % 2 === 0 ? 6 : -6;
                  ctx.lineTo(sx1 + dx * frac + nx * side, sy1 + dy * frac + ny * side);
                }
                ctx.lineTo(sx1 + dx * (1 - lead), sy1 + dy * (1 - lead));
                ctx.lineTo(sx2, sy2);
                ctx.stroke();
                ctx.restore();
              };

              if (tab === 'pendulums') {
                const p1x = w * 0.34;
                const p2x = w * 0.66;
                const topY = 30;
                const L = 96;
                const maxSwing = Math.max(0.14, Math.min(0.34, ((p2x - p1x) * 0.34) / L));
                const th1 = x1 * maxSwing;
                const th2 = x2 * maxSwing;
                const b1x = p1x + L * Math.sin(th1);
                const b1y = topY + L * Math.cos(th1);
                const b2x = p2x + L * Math.sin(th2);
                const b2y = topY + L * Math.cos(th2);

                // 天花板横梁
                ctx.save();
                ctx.strokeStyle = '#94A3B8';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(Math.max(18, p1x - 45), topY);
                ctx.lineTo(Math.min(w - 18, p2x + 45), topY);
                ctx.stroke();

                // 摆杆
                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p1x, topY);
                ctx.lineTo(b1x, b1y);
                ctx.moveTo(p2x, topY);
                ctx.lineTo(b2x, b2y);
                ctx.stroke();
                ctx.restore();

                // 耦合弹簧
                drawSpring(b1x, b1y, b2x, b2y, 10);

                // 摆锤
                [
                  { x: b1x, y: b1y, c: PHYS_COLORS.blue, t: '1' },
                  { x: b2x, y: b2y, c: PHYS_COLORS.teal, t: '2' },
                ].forEach((b) => {
                  ctx.save();
                  ctx.fillStyle = b.c;
                  ctx.beginPath();
                  ctx.arc(b.x, b.y, 11, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = '#FFFFFF';
                  ctx.font = `700 11px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(b.t, b.x, b.y);
                  ctx.restore();
                });
              } else if (tab === 'co2') {
                const cy = h * 0.56;
                const rO = 14;
                const rC = 17;
                const restHalf = w * 0.28;
                // 按屏宽动态限制位移缩放，确保窄屏反相模态下 O-C 原子绝不重叠穿模
                const safeAmp = Math.max(4, Math.min(18, (restHalf - rO - rC - 12) / 3.7));
                const xO1 = w * 0.5 - restHalf + x1 * safeAmp;
                const xO2 = w * 0.5 + restHalf + x2 * safeAmp;
                // 碳原子严格保持质心静止：m_C u_C + m_O (u_O1 + u_O2) = 0 => u_C = -(m_O / m_C)(x1 + x2)
                const uC = -(1.0 / 0.75) * (x1 + x2);
                const xC = w * 0.5 + uC * safeAmp;

                drawSpring(xO1, cy, xC, cy, 8);
                drawSpring(xC, cy, xO2, cy, 8);

                [
                  { x: xO1, r: rO, c: PHYS_COLORS.blue, label: 'O' },
                  { x: xC, r: rC, c: PHYS_COLORS.ink, label: 'C' },
                  { x: xO2, r: rO, c: PHYS_COLORS.teal, label: 'O' },
                ].forEach((a) => {
                  ctx.save();
                  ctx.fillStyle = a.c;
                  ctx.beginPath();
                  ctx.arc(a.x, cy, a.r, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = '#FFFFFF';
                  ctx.font = `700 12px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(a.label, a.x, cy);
                  ctx.restore();
                });
              } else {
                const cy = h * 0.56;
                const leftWall = 26;
                const rightWall = w - 26;
                const span = rightWall - leftWall;
                const rest1 = leftWall + span * 0.34;
                const rest2 = leftWall + span * 0.66;
                const safeAmp = Math.max(8, Math.min(24, (rest2 - rest1 - 44) * 0.36));
                const m1x = rest1 + x1 * safeAmp;
                const m2x = rest2 + x2 * safeAmp;

                ctx.save();
                ctx.strokeStyle = '#64748B';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(leftWall, cy - 28);
                ctx.lineTo(leftWall, cy + 28);
                ctx.moveTo(rightWall, cy - 28);
                ctx.lineTo(rightWall, cy + 28);
                ctx.stroke();
                ctx.restore();

                drawSpring(leftWall, cy, m1x - 14, cy, 7);
                drawSpring(m1x + 14, cy, m2x - 14, cy, 8);
                drawSpring(m2x + 14, cy, rightWall, cy, 7);

                [
                  { x: m1x, c: PHYS_COLORS.blue, label: 'm₁' },
                  { x: m2x, c: PHYS_COLORS.teal, label: 'm₂' },
                ].forEach((m) => {
                  ctx.save();
                  ctx.fillStyle = m.c;
                  ctx.fillRect(m.x - 14, cy - 14, 28, 28);
                  ctx.fillStyle = '#FFFFFF';
                  ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(m.label, m.x, cy);
                  ctx.restore();
                });
              }
            }}
          />

          <Canvas2D
            height={175}
            title="原始耦合坐标时域波形 x₁(t)、x₂(t)（能量拍频耦合）"
            deps={[tab, kPrime, x1Init, x2Init, timeRef.current]}
            draw={(ctx, w, h) => {
              const tNow = timeRef.current;
              const win = 14;
              const tStart = Math.max(0, tNow - win);
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: tStart, xMax: tStart + win, yMin: -1.45, yMax: 1.45 },
                { xLabel: 't', yLabel: 'x', yTicks: [-1, 0, 1] }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              const drawWave = (pick: (r: ReturnType<typeof evalAt>) => number, color: string) => {
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = 1.9;
                ctx.beginPath();
                const steps = 200;
                for (let i = 0; i <= steps; i++) {
                  const t = tStart + (win * i) / steps;
                  const val = pick(evalAt(t));
                  const px = tf.toX(t);
                  const py = tf.toY(val);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.stroke();
                ctx.restore();
              };

              drawWave((r) => r.x1, PHYS_COLORS.blue);
              drawWave((r) => r.x2, PHYS_COLORS.teal);

              // 当前时刻高亮标点
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.beginPath();
              ctx.arc(tf.toX(tNow), tf.toY(nowState.x1), 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.beginPath();
              ctx.arc(tf.toX(tNow), tf.toY(nowState.x2), 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              ctx.restore();
            }}
          />
        </div>

        {/* 右栏：上方简正坐标纯正弦波形 Q₁(t), Q₂(t) + 下方本征频谱柱状图 */}
        <div className="space-y-3">
          <Canvas2D
            height={165}
            title="解耦后的简正坐标 Q₁(t), Q₂(t)（严格纯正弦简谐运动）"
            deps={[tab, kPrime, x1Init, x2Init, timeRef.current]}
            draw={(ctx, w, h) => {
              const tNow = timeRef.current;
              const win = 14;
              const tStart = Math.max(0, tNow - win);
              const qLim = Math.max(1.65, Math.abs(modal.A1), Math.abs(modal.A2)) * 1.15;
              const tickStep = qLim > 2.4 ? 2 : 1;
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: tStart, xMax: tStart + win, yMin: -qLim, yMax: qLim },
                { xLabel: 't', yLabel: 'Q', yTicks: [-tickStep, 0, tickStep] }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              const drawQ = (pick: (r: ReturnType<typeof evalAt>) => number, color: string) => {
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                const steps = 200;
                for (let i = 0; i <= steps; i++) {
                  const t = tStart + (win * i) / steps;
                  const val = pick(evalAt(t));
                  const px = tf.toX(t);
                  const py = tf.toY(val);
                  if (i === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.stroke();
                ctx.restore();
              };

              drawQ((r) => r.Q1, PHYS_COLORS.amber);
              drawQ((r) => r.Q2, PHYS_COLORS.red);

              // 当前时刻高亮标点
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(tNow), tf.toY(nowState.Q1), 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = PHYS_COLORS.red;
              ctx.beginPath();
              ctx.arc(tf.toX(tNow), tf.toY(nowState.Q2), 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              ctx.restore();

              ctx.save();
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.fillText('— Q₁(t)', tf.plotRight - 108, tf.plotTop + 14);
              ctx.fillStyle = PHYS_COLORS.red;
              ctx.fillText('— Q₂(t)', tf.plotRight - 52, tf.plotTop + 14);
              ctx.restore();
            }}
          />

          <Canvas2D
            height={175}
            title="本征频率谱 |A(ω)|（离散简正谱峰）"
            deps={[modal]}
            draw={(ctx, w, h) => {
              const wMax = Math.max(5.5, modal.omega2 * 1.28);
              const aMax = Math.max(1.6, Math.abs(modal.A1), Math.abs(modal.A2)) * 1.32;
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: wMax, yMin: 0, yMax: aMax },
                { xLabel: 'ω (rad/s)', yLabel: '|A_k|', showZeroAxes: false }
              );

              const drawStem = (
                omegaVal: number,
                amp: number,
                color: string,
                label: string,
                align: CanvasTextAlign = 'center',
                dx = 0,
                customText?: string,
                dy = -10
              ) => {
                const px = tf.toX(omegaVal);
                const py0 = tf.toY(0);
                const py1 = tf.toY(amp);
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(px, py0);
                ctx.lineTo(px, py1);
                ctx.stroke();

                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(px, py1, 4.5, 0, Math.PI * 2);
                ctx.fill();

                ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                ctx.textAlign = align;
                ctx.fillText(customText ?? `${label}=${fmt(omegaVal, 2)}`, px + dx, Math.max(tf.plotTop + 12, py1 + dy));
                ctx.restore();
              };

              if (modal.hasZeroMode) {
                // 零频整体平动模式在质心系下振幅严格为 0，用空心圆标记于 ω=0, |A₀|=0
                const px0 = tf.toX(0);
                const py0 = tf.toY(0);
                ctx.save();
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = '#64748B';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(px0 + 4, py0, 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#64748B';
                ctx.font = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
                ctx.textAlign = 'left';
                ctx.fillText('ω₀=0 (平动, A₀=0)', px0 + 12, py0 - 8);
                ctx.restore();
              }
              const stemGap = tf.toX(modal.omega2) - tf.toX(modal.omega1);
              const closeStems = stemGap < 82;
              drawStem(
                modal.omega1,
                Math.abs(modal.A1),
                PHYS_COLORS.amber,
                'ω₁',
                closeStems ? 'right' : 'center',
                closeStems ? -6 : 0,
                undefined,
                modal.hasZeroMode && Math.abs(modal.A1) < 0.35 ? -28 : -10
              );
              drawStem(
                modal.omega2,
                Math.abs(modal.A2),
                PHYS_COLORS.red,
                'ω₂',
                closeStems ? 'left' : 'center',
                closeStems ? 6 : 0
              );
            }}
          />
        </div>
      </div>
    </InteractiveCard>
  );
};
