import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  InteractiveCard,
  SliderControl,
  ToggleChip,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  createPlotTransform,
  drawAcademicAxes,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { simpsonIntegrate } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type ActionTab = 'free' | 'gravity' | 'harmonic';
type VariationMode = 'drag' | 'blip' | 'harmonic';

const G = 9.8;
const T_SPAN = 2.0;
const KNOT_TIMES = [0.5, 1.0, 1.5] as const;

/** 将 3 个内部控制点偏移量 (d1, d2, d3) 精确拟合成端点恒为零的 C∞ 光滑正弦组合 */
function knotsToSineCoeffs(knots: readonly [number, number, number]): [number, number, number] {
  const [d1, d2, d3] = knots;
  const invSqrt2 = Math.SQRT1_2;
  const sum = (d1 + d3) * invSqrt2;
  const c1 = 0.5 * (sum + d2);
  const c2 = 0.5 * (d1 - d3);
  const c3 = 0.5 * (sum - d2);
  return [c1, c2, c3];
}

export const HamiltonPrincipleLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<ActionTab>('gravity');
  const [mode, setMode] = useState<VariationMode>('drag');

  // 模式 1：手拖路径控制点偏移（相对真实路径 q0(t)）
  const [knots, setKnots] = useState<[number, number, number]>([-1.2, -2.4, -1.2]);
  const draggingIdxRef = useRef<number | null>(null);

  // 模式 2 & 3：变分幅度 ε、费曼局部小凸起时刻 t0、谐波阶数 n
  const [epsilon, setEpsilon] = useState(1.25);
  const [blipT0, setBlipT0] = useState(1.0);
  const [harmonicN, setHarmonicN] = useState(1);
  const [superpose, setSuperpose] = useState(false);

  // 辅助图层开关
  const [showTVArea, setShowTVArea] = useState(true);
  const [showQuantum, setShowQuantum] = useState(false);
  const [highlighted, setHighlighted] = useState(false);

  const yBounds = useMemo(() => {
    if (tab === 'free') return { yMin: -1.6, yMax: 6.2 };
    if (tab === 'gravity') return { yMin: -2.6, yMax: 8.6 };
    return { yMin: -2.8, yMax: 3.8 };
  }, [tab]);

  const applyDragPresetShape = (shape: 'flat' | 'high' | 'arch' | 'zero', targetTab: ActionTab = tab) => {
    if (shape === 'zero') {
      setKnots([0, 0, 0]);
      return;
    }
    if (targetTab === 'free') {
      if (shape === 'arch') setKnots([1.35, 1.55, 0.75]);
      else if (shape === 'flat') setKnots([-0.85, -1.25, -0.85]);
      else setKnots([1.6, -1.1, 1.2]);
    } else if (targetTab === 'gravity') {
      if (shape === 'flat') setKnots([-2.4, -3.5, -2.4]); // 贴地偷懒
      else if (shape === 'high') setKnots([1.5, 2.2, 1.5]); // 冲高试探
      else setKnots([1.4, 2.0, 1.4]);
    } else {
      if (shape === 'flat') setKnots([-0.9, -1.2, -0.7]);
      else setKnots([1.1, 1.3, 0.9]);
    }
  };

  useEffect(() => {
    if (mode !== 'drag') draggingIdxRef.current = null;
  }, [mode]);

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-7') return;
    const { tab: targetTab, params } = activePreset.payload;
    const resolvedTab = (targetTab as ActionTab) || tab;
    if (targetTab) setTab(resolvedTab);
    if (typeof params.mode === 'string') {
      setMode(params.mode as VariationMode);
    } else if (typeof params.epsilon === 'number') {
      setMode('harmonic');
    }
    if (typeof params.epsilon === 'number') setEpsilon(params.epsilon);
    if (typeof params.harmonicN === 'number') setHarmonicN(params.harmonicN);
    if (typeof params.blipT0 === 'number') setBlipT0(params.blipT0);
    if (typeof params.showTVArea === 'boolean') setShowTVArea(params.showTVArea);
    setShowQuantum(Boolean(params.showQuantum ?? false));
    setSuperpose(Boolean(params.superpose ?? false));
    draggingIdxRef.current = null;
    if (typeof params.presetShape === 'string') {
      applyDragPresetShape(params.presetShape as 'flat' | 'high' | 'arch' | 'zero', resolvedTab);
    }
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // 体系真实路径 + 三种变分形态的精确解析函数与辛普森积分
  const model = useMemo(() => {
    const T = T_SPAN;
    const m = 1.0;
    const omega = 1.05; // 保证 ωT = 2.1 < π（共轭点之内，作用量严格取极小）

    const qTrue = (t: number) => {
      if (tab === 'free') return 2.0 * t; // 0 → 4 匀速直线（费曼开车上学）
      if (tab === 'gravity') return 0.5 * G * t * (T - t); // 抛物线
      return Math.sin(omega * t) / Math.sin(omega * T);
    };

    const qdotTrue = (t: number) => {
      if (tab === 'free') return 2.0;
      if (tab === 'gravity') return 0.5 * G * (T - 2 * t);
      return (omega * Math.cos(omega * t)) / Math.sin(omega * T);
    };

    const [c1, c2, c3] = knotsToSineCoeffs(knots);
    const dragMag = Math.hypot(knots[0], knots[1], knots[2]);

    // 单位形状函数 η_unit(t) 及其解析导数 η̇_unit(t)
    const sigma = 0.14;
    const unitEta = (t: number) => {
      if (mode === 'drag') {
        if (dragMag < 1e-4) return Math.sin((Math.PI * t) / T);
        return (
          c1 * Math.sin((Math.PI * t) / T) +
          c2 * Math.sin((2 * Math.PI * t) / T) +
          c3 * Math.sin((3 * Math.PI * t) / T)
        );
      }
      if (mode === 'blip') {
        const u = (t - blipT0) / sigma;
        const env = Math.sin((Math.PI * t) / T);
        return Math.exp(-0.5 * u * u) * env * env;
      }
      const base = Math.sin((harmonicN * Math.PI * t) / T);
      const extra = superpose ? 0.4 * Math.sin(((harmonicN + 1) * Math.PI * t) / T) : 0;
      return base + extra;
    };

    const unitEtadot = (t: number) => {
      if (mode === 'drag') {
        if (dragMag < 1e-4) return (Math.PI / T) * Math.cos((Math.PI * t) / T);
        return (
          c1 * (Math.PI / T) * Math.cos((Math.PI * t) / T) +
          c2 * ((2 * Math.PI) / T) * Math.cos((2 * Math.PI * t) / T) +
          c3 * ((3 * Math.PI) / T) * Math.cos((3 * Math.PI * t) / T)
        );
      }
      if (mode === 'blip') {
        const u = (t - blipT0) / sigma;
        const gauss = Math.exp(-0.5 * u * u);
        const gaussDot = gauss * (-u / sigma);
        const s = Math.sin((Math.PI * t) / T);
        const c = Math.cos((Math.PI * t) / T);
        const env = s * s;
        const envDot = ((2 * Math.PI) / T) * s * c;
        return gaussDot * env + gauss * envDot;
      }
      const base = ((harmonicN * Math.PI) / T) * Math.cos((harmonicN * Math.PI * t) / T);
      const extra = superpose
        ? 0.4 * (((harmonicN + 1) * Math.PI) / T) * Math.cos(((harmonicN + 1) * Math.PI * t) / T)
        : 0;
      return base + extra;
    };

    // 在 drag 模式下，当前路径对应 α = (dragMag < 1e-4 ? 0 : 1)；其余模式对应 α = epsilon
    const curAlpha = mode === 'drag' ? (dragMag < 1e-4 ? 0 : 1.0) : epsilon;

    const deltaQ = (t: number, alpha: number) => alpha * unitEta(t);
    const deltaQdot = (t: number, alpha: number) => alpha * unitEtadot(t);

    const evalK = (t: number, alpha: number) => {
      const v = qdotTrue(t) + deltaQdot(t, alpha);
      return 0.5 * m * v * v;
    };

    const evalV = (t: number, alpha: number) => {
      const q = qTrue(t) + deltaQ(t, alpha);
      if (tab === 'free') return 0;
      if (tab === 'gravity') return m * G * q;
      return 0.5 * m * omega * omega * q * q;
    };

    const computeAction = (alpha: number) => {
      const intT = simpsonIntegrate((t) => evalK(t, alpha), 0, T, 140);
      const intV = simpsonIntegrate((t) => evalV(t, alpha), 0, T, 140);
      return { intT, intV, S: intT - intV };
    };

    const trueAction = computeAction(0);
    const curAction = computeAction(curAlpha);
    const quadCoeff = Math.max(
      1e-6,
      0.5 * (computeAction(1).S + computeAction(-1).S) - trueAction.S
    );

    const epsMin = mode === 'drag' ? -1.4 : -2.2;
    const epsMax = mode === 'drag' ? 1.6 : 2.2;
    const curve: { eps: number; S: number }[] = [];
    for (let i = 0; i <= 88; i++) {
      const a = epsMin + ((epsMax - epsMin) * i) / 88;
      curve.push({ eps: a, S: computeAction(a).S });
    }

    return {
      T,
      qTrue,
      deltaQ,
      trueAction,
      curAction,
      curAlpha,
      quadCoeff,
      curve,
      epsMin,
      epsMax,
    };
  }, [tab, mode, knots, epsilon, blipT0, harmonicN, superpose]);

  const deltaS = model.curAction.S - model.trueAction.S;

  const updateKnotFromPointer = (px: number, py: number, w: number, h: number, isStart: boolean) => {
    if (mode !== 'drag') return;
    const tf = createPlotTransform(w, h, {
      xMin: 0,
      xMax: model.T,
      yMin: yBounds.yMin,
      yMax: yBounds.yMax,
    });

    if (isStart) {
      let bestIdx = -1;
      let bestDist = 34; // 手机手指触控友好拾取半径
      KNOT_TIMES.forEach((kt, idx) => {
        const kx = tf.toX(kt);
        const ky = tf.toY(model.qTrue(kt) + knots[idx]);
        const d = Math.hypot(px - kx, py - ky);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      // 若点击不在圆点上，但靠近某控制点的水平时间列，也顺手吸附最近控制点方便直接拉弯路径
      if (bestIdx === -1 && px >= tf.plotLeft && px <= tf.plotRight) {
        const tClick = tf.fromX(px);
        let minDt = Infinity;
        KNOT_TIMES.forEach((kt, idx) => {
          const dt = Math.abs(tClick - kt);
          if (dt < minDt) {
            minDt = dt;
            bestIdx = idx;
          }
        });
      }
      draggingIdxRef.current = bestIdx;
    }

    const idx = draggingIdxRef.current;
    if (idx === null || idx < 0) return;
    const clampedY = Math.max(yBounds.yMin + 0.25, Math.min(yBounds.yMax - 0.25, tf.fromY(py)));
    const newOffset = clampedY - model.qTrue(KNOT_TIMES[idx]);
    setKnots((prev) => {
      const next: [number, number, number] = [...prev];
      next[idx] = Math.max(-5.5, Math.min(5.5, newOffset));
      return next;
    });
  };

  const formulaLatex = `S[\\text{试探}] = \\int_0^2 (T - V)\\,dt = \\textcolor{#4F6D9A}{${fmt(model.curAction.S, 2)}}, \\quad S_0[\\text{真实}] = \\textcolor{#D99B26}{${fmt(model.trueAction.S, 2)}}, \\quad \\Delta S = \\textcolor{${
    Math.abs(deltaS) < 0.03 ? '#0D9488' : '#E11D48'
  }}{+${fmt(Math.max(0, deltaS), 3)}} ${Math.abs(deltaS) < 0.03 ? '(\\text{命中真实轨道!})' : '> 0'}`;

  return (
    <InteractiveCard
      id="model-5-7"
      figureCode="交互 5.7"
      title="费曼最小作用量实验室：手拖路径挑战大自然、局部小凸起与量子相位箭头"
      highlighted={highlighted}
      tabs={[
        { id: 'free', label: '自由粒子（费曼开车上学）' },
        { id: 'gravity', label: '重力场竖直上抛' },
        { id: 'harmonic', label: '一维简谐振子' },
      ]}
      activeTab={tab}
      onTabChange={(id) => {
        const nextTab = id as ActionTab;
        setTab(nextTab);
        if (mode === 'drag') {
          applyDragPresetShape(nextTab === 'free' ? 'arch' : 'flat', nextTab);
        }
      }}
      controls={
        <>
          {/* 三种变分玩法切换 */}
          <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px]">
            {(
              [
                { id: 'drag', label: '手拖路径挑战大自然' },
                { id: 'blip', label: '费曼局部小凸起 (Blip)' },
                { id: 'harmonic', label: '谐波变分' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`min-h-[30px] sm:min-h-[26px] rounded px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                  mode === opt.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {mode === 'drag' && (
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => applyDragPresetShape('flat')}
                className="min-h-[32px] sm:min-h-[28px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[12px] text-[#334155] hover:border-[#4F6D9A] cursor-pointer"
              >
                {tab === 'free' ? '先慢后快' : '贴地偷懒'}
              </button>
              <button
                type="button"
                onClick={() => applyDragPresetShape(tab === 'free' ? 'arch' : 'high')}
                className="min-h-[32px] sm:min-h-[28px] rounded-md border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[12px] text-[#334155] hover:border-[#4F6D9A] cursor-pointer"
              >
                {tab === 'free' ? '先飙车后刹车' : '冲高赚势能'}
              </button>
              <button
                type="button"
                onClick={() => applyDragPresetShape('zero')}
                className="min-h-[32px] sm:min-h-[28px] rounded-md border border-[#D99B26]/50 bg-[#FEF9EC] px-2.5 py-0.5 text-[12px] font-medium text-[#9A6B0E] hover:bg-[#FDE68A]/50 cursor-pointer"
              >
                还原真实路径
              </button>
            </div>
          )}

          {mode === 'blip' && (
            <>
              <SliderControl
                label="凸起时刻 t₀"
                latexLabel="t_0"
                value={blipT0}
                min={0.25}
                max={1.75}
                step={0.05}
                unit="s"
                digits={2}
                accentColor={PHYS_COLORS.red}
                onChange={setBlipT0}
              />
              <SliderControl
                label="凸起幅度 ε"
                latexLabel="\varepsilon"
                value={epsilon}
                min={-2.0}
                max={2.0}
                step={0.05}
                digits={2}
                accentColor={PHYS_COLORS.blue}
                onChange={setEpsilon}
              />
            </>
          )}

          {mode === 'harmonic' && (
            <>
              <SliderControl
                label="变分幅度 ε"
                latexLabel="\varepsilon"
                value={epsilon}
                min={-2.2}
                max={2.2}
                step={0.05}
                digits={2}
                accentColor={PHYS_COLORS.blue}
                onChange={setEpsilon}
              />
              <div className="inline-flex items-center gap-1">
                <span className="text-[12.5px] text-[#64748B]">试探阶数 n：</span>
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setHarmonicN(n)}
                    className={`h-7 w-7 sm:h-6 sm:w-6 rounded border text-[12px] font-mono font-medium transition-colors cursor-pointer ${
                      harmonicN === n
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEpsilon(0)}
                className="min-h-[32px] sm:min-h-[28px] rounded-md border border-[#D99B26]/50 bg-[#FEF9EC] px-2.5 py-0.5 text-[12px] font-medium text-[#9A6B0E] hover:bg-[#FDE68A]/50 cursor-pointer"
              >
                归零 (ε = 0)
              </button>
            </>
          )}
        </>
      }
      secondaryControls={
        <>
          <ToggleChip
            active={showQuantum}
            label="费曼量子相位箭头 e^(iS/ℏ)"
            accent="teal"
            onClick={() => setShowQuantum((v) => !v)}
          />
          <ToggleChip
            active={showTVArea}
            label="动能账单 ∫T dt vs 势能优惠 ∫V dt"
            accent="amber"
            onClick={() => setShowTVArea((v) => !v)}
          />
          {mode === 'harmonic' && (
            <ToggleChip
              active={superpose}
              label="高阶叠加"
              accent="blue"
              onClick={() => setSuperpose((v) => !v)}
            />
          )}
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左图：时空图 (t, q)，支持在 drag 模式下直接鼠标/手指拖动蓝色控制点 */}
        <Canvas2D
          height={305}
          title={
            mode === 'drag'
              ? '时空图 (t, q)：上下拖动蓝色圆点，试试能不能赢过大自然（金线）！'
              : mode === 'blip'
                ? '费曼局部小凸起 η(t)：只拨动 t₀ 一瞬间，迫使欧拉-拉格朗日余项 M(t₀) = ∂L/∂q − d/dt(∂L/∂q̇) = 0'
                : '时空图 (t, q)：金色真实路径 vs 蓝色等时变分试探路径'
          }
          cursor={mode === 'drag' ? 'ns-resize' : 'default'}
          interactiveDrag={mode === 'drag'}
          onPointerDown={
            mode === 'drag'
              ? (_nx, _ny, px, py, w, h) => updateKnotFromPointer(px, py, w, h, true)
              : undefined
          }
          onPointerMove={
            mode === 'drag'
              ? (_nx, _ny, px, py, w, h) => {
                  if (draggingIdxRef.current !== null) {
                    updateKnotFromPointer(px, py, w, h, false);
                  }
                }
              : undefined
          }
          onPointerUp={() => {
            draggingIdxRef.current = null;
          }}
          deps={[tab, mode, knots, epsilon, blipT0, harmonicN, superpose, showTVArea]}
          draw={(ctx, w, h) => {
            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: 0, xMax: model.T, yMin: yBounds.yMin, yMax: yBounds.yMax },
              { xLabel: 't (s)', yLabel: 'q(t)', xTicks: [0, 0.5, 1.0, 1.5, 2.0] }
            );

            // 裁剪到绘图区防止大变分、红箭头或拖拽手柄曲线越界
            ctx.save();
            ctx.beginPath();
            ctx.rect(
              tf.plotLeft,
              tf.plotTop,
              tf.plotRight - tf.plotLeft,
              tf.plotBottom - tf.plotTop
            );
            ctx.clip();

            // 变分包络带
            if (showTVArea && Math.abs(model.curAlpha) > 0.02) {
              ctx.save();
              ctx.fillStyle = 'rgba(79, 109, 154, 0.11)';
              ctx.beginPath();
              for (let i = 0; i <= 100; i++) {
                const t = (model.T * i) / 100;
                const px = tf.toX(t);
                const py = tf.toY(model.qTrue(t));
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              for (let i = 100; i >= 0; i--) {
                const t = (model.T * i) / 100;
                const px = tf.toX(t);
                const py = tf.toY(model.qTrue(t) + model.deltaQ(t, model.curAlpha));
                ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }

            // 真实物理路径 q0(t)（琥珀金实线）
            ctx.save();
            ctx.strokeStyle = PHYS_COLORS.amber;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const t = (model.T * i) / 120;
              const px = tf.toX(t);
              const py = tf.toY(model.qTrue(t));
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // 试探路径 q(t) = q0(t) + δq(t)（板岩蓝虚线）
            ctx.strokeStyle = PHYS_COLORS.blue;
            ctx.setLineDash([5, 3]);
            ctx.lineWidth = 2.3;
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const t = (model.T * i) / 120;
              const px = tf.toX(t);
              const py = tf.toY(model.qTrue(t) + model.deltaQ(t, model.curAlpha));
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // 竖直等时变分微箭 δq(t)（在裁剪区内绘制，绝不溢出坐标系边框）
            const arrowTimes =
              mode === 'blip' ? [blipT0] : mode === 'drag' ? [...KNOT_TIMES] : [0.44, 0.84, 1.24, 1.6];
            if (Math.abs(model.curAlpha) > 0.04) {
              arrowTimes.forEach((t, aIdx) => {
                const y0 = tf.toY(model.qTrue(t));
                const y1 = tf.toY(model.qTrue(t) + model.deltaQ(t, model.curAlpha));
                if (Math.abs(y1 - y0) > 7) {
                  drawVectorArrow(ctx, tf.toX(t), y0, tf.toX(t), y1, PHYS_COLORS.red, {
                    lineWidth: 1.5,
                    headLength: 6,
                  });
                  if (aIdx === (mode === 'blip' ? 0 : 1)) {
                    const lx = tf.toX(t) + 8;
                    const ly = Math.max(tf.plotTop + 12, Math.min(tf.plotBottom - 12, (y0 + y1) * 0.5));
                    const lbl = mode === 'blip' ? 'η(t₀)' : 'δq(t)';
                    ctx.save();
                    ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                    const lw = ctx.measureText(lbl).width;
                    ctx.fillStyle = 'rgba(250, 251, 253, 0.92)';
                    ctx.fillRect(lx - 2, ly - 8, lw + 6, 16);
                    ctx.fillStyle = PHYS_COLORS.red;
                    ctx.textBaseline = 'middle';
                    ctx.fillText(lbl, lx, ly);
                    ctx.restore();
                  }
                }
              });
            }
            ctx.restore();

            // 手拖模式下的 3 个可拖拽蓝色圆手柄
            if (mode === 'drag') {
              KNOT_TIMES.forEach((kt, idx) => {
                const px = tf.toX(kt);
                const py = tf.toY(model.qTrue(kt) + knots[idx]);
                ctx.save();
                ctx.fillStyle = 'rgba(79, 109, 154, 0.16)';
                ctx.beginPath();
                ctx.arc(px, py, 12, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = PHYS_COLORS.blue;
                ctx.beginPath();
                ctx.arc(px, py, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
              });
            }

            // 固定起止时空端点 (t1, q1) 与 (t2, q2)
            [0, model.T].forEach((te, idx) => {
              const px = tf.toX(te);
              const py = tf.toY(model.qTrue(te));
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.beginPath();
              ctx.arc(px, py, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.6;
              ctx.stroke();
              ctx.font = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
              const label = idx === 0 ? '(t₁, q₁)' : '(t₂, q₂)';
              const lw = ctx.measureText(label).width;
              const lx = idx === 0 ? px + 8 : px - lw - 10;
              const ly =
                idx === 1 && tab === 'gravity'
                  ? py - 24
                  : idx === 0 && tab === 'free'
                    ? py - 14
                    : idx === 1 && tab === 'free'
                      ? py - 12
                      : tab === 'gravity'
                        ? py - 16
                        : py + 16;
              ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
              ctx.fillRect(lx - 2, ly - 10, lw + 4, 13);
              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.fillText(label, lx, ly);
              ctx.restore();
            });

            // 动能账单 vs 势能优惠实时对照条（按实测文字宽度自适应）
            if (showTVArea) {
              const compact = w < 360;
              const tText = `+∫T dt = ${fmt(model.curAction.intT, 1)}`;
              const vText = `−∫V dt = ${fmt(-model.curAction.intV, 1)}`;
              ctx.save();
              ctx.font = compact
                ? `600 10.5px ${YOUYUAN_FONT_FAMILY}`
                : `600 11px ${YOUYUAN_FONT_FAMILY}`;
              const tW = ctx.measureText(tText).width;
              const vW = ctx.measureText(vText).width;
              const gap = compact ? 10 : 14;
              const boxW = Math.min(tf.plotRight - tf.plotLeft - 12, tW + vW + gap + 14);
              const bx = tf.plotLeft + 8;
              const by = tf.plotBottom - 34;
              ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              ctx.strokeStyle = '#E2E8F0';
              ctx.lineWidth = 1;
              ctx.fillRect(bx, by, boxW, 26);
              ctx.strokeRect(bx, by, boxW, 26);
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText(tText, bx + 7, by + 17);
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.fillText(vText, bx + 7 + tW + gap, by + 17);
              ctx.restore();
            }
          }}
        />

        {/* 右图：作用量泛函曲线 S(α) + 可选费曼量子相位箭头 e^(iS/ℏ) 干涉图 */}
        <Canvas2D
          height={305}
          title={
            showQuantum
              ? '费曼量子路径积分：谷底相位箭头同向相长，陡坡狂转抵消！'
              : '作用量泛函曲线 S(α) = ∫(T − V)dt（真实路径 α=0 处 δS=0）'
          }
          deps={[model, showQuantum]}
          draw={(ctx, w, h) => {
            const sVals = model.curve.map((c) => c.S);
            const sMin = Math.min(...sVals);
            const sMax = Math.max(...sVals);
            const span = Math.max(2.0, sMax - sMin);
            const padTop = span * (showQuantum ? 0.34 : 0.16);
            const padBot = span * 0.2;

            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: model.epsMin, xMax: model.epsMax, yMin: sMin - padBot, yMax: sMax + padTop },
              { xLabel: mode === 'drag' ? '缩放 α' : 'ε', yLabel: 'S' }
            );

            // S(α) 抛物线
            ctx.save();
            ctx.strokeStyle = PHYS_COLORS.blue;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            model.curve.forEach((pt, i) => {
              const px = tf.toX(pt.eps);
              const py = tf.toY(pt.S);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            });
            ctx.stroke();

            // 极小值点 α = 0 处水平切线（δS = 0）
            const minX = tf.toX(0);
            const minY = tf.toY(model.trueAction.S);
            ctx.strokeStyle = PHYS_COLORS.amber;
            ctx.setLineDash([4, 3]);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(minX - 44, minY);
            ctx.lineTo(minX + 44, minY);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.beginPath();
            ctx.arc(minX, minY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
            ctx.textAlign = 'center';
            ctx.fillText(`真实极小 S₀ = ${fmt(model.trueAction.S, 2)}`, minX, minY + 16);
            ctx.textAlign = 'left';

            // 费曼量子相位箭头叠加可视化（e^{i(S-S0)/ħ}）
            if (showQuantum) {
              // 顶部一排沿路径均匀采样的量子相位钟表箭头（按物理菲涅尔相干区 ΔS/ħ < 1 着色）
              const maxAlpha = Math.max(Math.abs(model.epsMin), Math.abs(model.epsMax));
              const maxDeltaS = model.quadCoeff * maxAlpha * maxAlpha;
              // 校准有效 ħ 使边界累积相位约 18 rad（~3 圈清晰 Cornu 螺线且零奈奎斯特混叠）
              const hbarEff = Math.max(0.08, maxDeltaS / 18.0);
              const sampleCount = 13;
              const arrowRowY = tf.plotTop + 16;
              const arrowLen = 11;

              for (let i = 0; i < sampleCount; i++) {
                const a = model.epsMin + ((model.epsMax - model.epsMin) * i) / (sampleCount - 1);
                const px = tf.toX(a);
                const phase = (model.quadCoeff * a * a) / hbarEff;
                const nearValley = phase < 1.0;
                const color = nearValley ? PHYS_COLORS.teal : '#94A3B8';

                drawVectorArrow(
                  ctx,
                  px - Math.cos(phase) * (arrowLen * 0.45),
                  arrowRowY + Math.sin(phase) * (arrowLen * 0.45),
                  px + Math.cos(phase) * (arrowLen * 0.55),
                  arrowRowY - Math.sin(phase) * (arrowLen * 0.55),
                  color,
                  { lineWidth: nearValley ? 2.1 : 1.3, headLength: 4.5 }
                );
              }

              // 居中置于抛物线碗内部空旷区：对称均匀细网格（N = 161）精确绘制 Cornu 螺线
              const boxW = w < 360 ? 118 : 136;
              const boxH = 68;
              const bx = Math.max(tf.plotLeft + 8, Math.min(tf.plotRight - boxW - 6, minX - boxW * 0.5));
              const by = tf.plotTop + 34;

              ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
              ctx.strokeStyle = '#CBD5E1';
              ctx.lineWidth = 1;
              ctx.fillRect(bx, by, boxW, boxH);
              ctx.strokeRect(bx, by, boxW, boxH);

              const steps = 161;
              const pts: { x: number; y: number; near: boolean }[] = [{ x: 0, y: 0, near: false }];
              let sx = 0;
              let sy = 0;
              for (let i = 0; i < steps; i++) {
                const a = -maxAlpha + (2 * maxAlpha * i) / (steps - 1);
                const phase = (model.quadCoeff * a * a) / hbarEff;
                sx += Math.cos(phase);
                sy -= Math.sin(phase);
                pts.push({ x: sx, y: sy, near: phase < 1.0 });
              }
              const xs = pts.map((p) => p.x);
              const ys = pts.map((p) => p.y);
              const minPx = Math.min(...xs);
              const maxPx = Math.max(...xs);
              const minPy = Math.min(...ys);
              const maxPy = Math.max(...ys);
              const scale = Math.min(
                (boxW - 18) / Math.max(1e-3, maxPx - minPx),
                (boxH - 22) / Math.max(1e-3, maxPy - minPy)
              );
              const ox = bx + boxW * 0.5 - ((minPx + maxPx) * 0.5) * scale;
              const oy = by + boxH * 0.57 - ((minPy + maxPy) * 0.5) * scale;

              for (let i = 1; i < pts.length; i++) {
                ctx.strokeStyle = pts[i].near ? PHYS_COLORS.teal : '#94A3B8';
                ctx.lineWidth = pts[i].near ? 2.2 : 1.1;
                ctx.beginPath();
                ctx.moveTo(ox + pts[i - 1].x * scale, oy + pts[i - 1].y * scale);
                ctx.lineTo(ox + pts[i].x * scale, oy + pts[i].y * scale);
                ctx.stroke();
              }

              // 总合振幅箭头（琥珀金）
              drawVectorArrow(
                ctx,
                ox + pts[0].x * scale,
                oy + pts[0].y * scale,
                ox + pts[pts.length - 1].x * scale,
                oy + pts[pts.length - 1].y * scale,
                PHYS_COLORS.amber,
                { lineWidth: 1.9, headLength: 5.5 }
              );

              ctx.fillStyle = PHYS_COLORS.slate;
              ctx.font = `600 9.5px ${YOUYUAN_FONT_FAMILY}`;
              ctx.fillText('Σ e^(iS/ℏ) 干涉和', bx + 6, by + 11);
            }

            // 当前试探路径状态点
            const curX = tf.toX(model.curAlpha);
            const curY = tf.toY(model.curAction.S);
            if (Math.abs(model.curAlpha) > 0.04) {
              ctx.strokeStyle = PHYS_COLORS.red;
              ctx.setLineDash([2, 2]);
              ctx.beginPath();
              ctx.moveTo(curX, minY);
              ctx.lineTo(curX, curY);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            ctx.fillStyle = Math.abs(deltaS) < 0.03 ? PHYS_COLORS.teal : PHYS_COLORS.red;
            ctx.beginPath();
            ctx.arc(curX, curY, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            if (Math.abs(deltaS) >= 0.03) {
              ctx.fillStyle = PHYS_COLORS.red;
              ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
              const labelX = Math.max(
                tf.plotLeft + 8,
                Math.min(tf.plotRight - 84, model.curAlpha > 0 ? curX - 78 : curX + 10)
              );
              const labelY = Math.max(
                tf.plotTop + (showQuantum ? 34 : 14),
                Math.min(tf.plotBottom - 10, curY - 10)
              );
              ctx.fillText(`ΔS = +${fmt(deltaS, 2)}`, labelX, labelY);
            }
            ctx.restore();
          }}
        />
      </div>
    </InteractiveCard>
  );
};
