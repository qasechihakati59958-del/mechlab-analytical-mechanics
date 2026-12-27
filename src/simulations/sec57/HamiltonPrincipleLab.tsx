import React, { useEffect, useMemo, useState } from 'react';
import {
  InteractiveCard,
  SliderControl,
  ToggleChip,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  drawAcademicAxes,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { simpsonIntegrate } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type ActionTab = 'gravity' | 'harmonic';

const G = 9.8;

export const HamiltonPrincipleLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<ActionTab>('gravity');
  const [epsilon, setEpsilon] = useState(1.25);
  const [harmonicN, setHarmonicN] = useState(1);
  const [superpose, setSuperpose] = useState(false);
  const [showTVArea, setShowTVArea] = useState(true);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-7') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as ActionTab);
    if (typeof params.epsilon === 'number') setEpsilon(params.epsilon);
    if (typeof params.harmonicN === 'number') setHarmonicN(params.harmonicN);
    if (typeof params.showTVArea === 'boolean') setShowTVArea(params.showTVArea);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
  }, [activePreset]);

  // 体系参数与真实路径 / 等时变分试探路径
  const model = useMemo(() => {
    const T = 2.0; // 时间区间 [0, T]
    const m = 1.0;
    const omega = 1.05; // 对简谐振子保证 ωT = 2.1 < π（共轭点之内，作用量严格取极小！）

    const qTrue = (t: number) => {
      if (tab === 'gravity') return 0.5 * G * t * (T - t);
      return Math.sin(omega * t) / Math.sin(omega * T);
    };

    const qdotTrue = (t: number) => {
      if (tab === 'gravity') return 0.5 * G * (T - 2 * t);
      return (omega * Math.cos(omega * t)) / Math.sin(omega * T);
    };

    const deltaQ = (t: number, eps: number) => {
      const base = Math.sin((harmonicN * Math.PI * t) / T);
      const extra = superpose ? 0.4 * Math.sin(((harmonicN + 1) * Math.PI * t) / T) : 0;
      return eps * (base + extra);
    };

    const deltaQdot = (t: number, eps: number) => {
      const base = ((harmonicN * Math.PI) / T) * Math.cos((harmonicN * Math.PI * t) / T);
      const extra = superpose
        ? 0.4 * (((harmonicN + 1) * Math.PI) / T) * Math.cos(((harmonicN + 1) * Math.PI * t) / T)
        : 0;
      return eps * (base + extra);
    };

    const evalK = (t: number, eps: number) => {
      const v = qdotTrue(t) + deltaQdot(t, eps);
      return 0.5 * m * v * v;
    };

    const evalV = (t: number, eps: number) => {
      const q = qTrue(t) + deltaQ(t, eps);
      return tab === 'gravity' ? m * G * q : 0.5 * m * omega * omega * q * q;
    };

    const computeAction = (eps: number) => {
      const intT = simpsonIntegrate((t) => evalK(t, eps), 0, T, 140);
      const intV = simpsonIntegrate((t) => evalV(t, eps), 0, T, 140);
      return { intT, intV, S: intT - intV };
    };

    const trueAction = computeAction(0);
    const curAction = computeAction(epsilon);

    // 预采样 S(ε) 曲线
    const epsMin = -2.2;
    const epsMax = 2.2;
    const curve: { eps: number; S: number }[] = [];
    for (let i = 0; i <= 88; i++) {
      const e = epsMin + ((epsMax - epsMin) * i) / 88;
      curve.push({ eps: e, S: computeAction(e).S });
    }

    return {
      T,
      qTrue,
      deltaQ,
      trueAction,
      curAction,
      curve,
      epsMin,
      epsMax,
    };
  }, [tab, epsilon, harmonicN, superpose]);

  const deltaS = model.curAction.S - model.trueAction.S;

  const formulaLatex = `\\varepsilon = \\textcolor{#4F6D9A}{${fmt(epsilon, 2)}}, \\quad S[\\varepsilon] = \\int_0^2 (T - V)\\,dt = \\textcolor{#4F6D9A}{${fmt(model.curAction.S, 2)}}, \\quad S_0 = \\textcolor{#D99B26}{${fmt(model.trueAction.S, 2)}}, \\quad \\Delta S = S[\\varepsilon]-S_0 = \\textcolor{${
    Math.abs(deltaS) < 0.02 ? '#0D9488' : '#E11D48'
  }}{+${fmt(Math.max(0, deltaS), 3)}} \\ge 0`;

  return (
    <InteractiveCard
      id="model-5-7"
      figureCode="交互 5.7"
      title="等时变分 δq(t) 与哈密顿最小作用量泛函极值 S(ε)"
      highlighted={highlighted}
      tabs={[
        { id: 'gravity', label: '重力场抛体 / 自由落体' },
        { id: 'harmonic', label: '一维简谐振子' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as ActionTab)}
      controls={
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
                className={`h-6 w-6 rounded border text-[12px] font-mono font-medium transition-colors cursor-pointer ${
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
            className="rounded-md border border-[#D99B26]/50 bg-[#FEF9EC] px-2.5 py-1 text-[12px] font-medium text-[#9A6B0E] hover:bg-[#FDE68A]/50 cursor-pointer"
          >
            归零至真实路径 (ε = 0)
          </button>
        </>
      }
      secondaryControls={
        <>
          <ToggleChip
            active={superpose}
            label="高阶叠加 δq(t₁)=δq(t₂)=0"
            accent="blue"
            onClick={() => setSuperpose((v) => !v)}
          />
          <ToggleChip
            active={showTVArea}
            label="显示动能 T 与势能 V 竞争积分对比"
            accent="amber"
            onClick={() => setShowTVArea((v) => !v)}
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左图：时空图 t - q */}
        <Canvas2D
          height={300}
          title="时空图 (t, q)：金色真实路径 vs 蓝色等时变分试探路径"
          deps={[tab, epsilon, harmonicN, superpose, showTVArea]}
          draw={(ctx, w, h) => {
            const yMin = tab === 'gravity' ? -3.0 : -3.0;
            const yMax = tab === 'gravity' ? 8.2 : 3.6;

            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: 0, xMax: model.T, yMin, yMax },
              { xLabel: 't (s)', yLabel: 'q(t)', xTicks: [0, 0.5, 1.0, 1.5, 2.0] }
            );

            // 若开启 T-V 竞争展示，填充真实路径与试探路径之间的变分包络带
            if (showTVArea && Math.abs(epsilon) > 0.02) {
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
                const py = tf.toY(model.qTrue(t) + model.deltaQ(t, epsilon));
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
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
              const t = (model.T * i) / 120;
              const px = tf.toX(t);
              const py = tf.toY(model.qTrue(t) + model.deltaQ(t, epsilon));
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // 竖直等时变分微箭 δq(t)（严格垂直于时间轴，体现 δt = 0）
            if (Math.abs(epsilon) > 0.08) {
              for (const frac of [0.22, 0.42, 0.62, 0.8]) {
                const t = model.T * frac;
                const y0 = tf.toY(model.qTrue(t));
                const y1 = tf.toY(model.qTrue(t) + model.deltaQ(t, epsilon));
                if (Math.abs(y1 - y0) > 6) {
                  drawVectorArrow(ctx, tf.toX(t), y0, tf.toX(t), y1, PHYS_COLORS.red, {
                    lineWidth: 1.5,
                    headLength: 6,
                  });
                  if (frac === 0.42) {
                    const lx = tf.toX(t) + 7;
                    const ly = (y0 + y1) * 0.5;
                    ctx.save();
                    ctx.fillStyle = 'rgba(250, 251, 253, 0.88)';
                    ctx.fillRect(lx - 2, ly - 8, 36, 16);
                    ctx.fillStyle = PHYS_COLORS.red;
                    ctx.font = '600 11.5px "Inter", sans-serif';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('δq(t)', lx, ly);
                    ctx.restore();
                  }
                }
              }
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
              ctx.font = '600 10.5px "Inter", sans-serif';
              ctx.fillText(idx === 0 ? '(t₁, q₁)' : '(t₂, q₂)', idx === 0 ? px + 6 : px - 42, py + 15);
              ctx.restore();
            });

            // 动能/势能积分竞争条形标注
            if (showTVArea) {
              ctx.save();
              ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
              ctx.strokeStyle = '#E2E8F0';
              ctx.lineWidth = 1;
              ctx.fillRect(tf.plotLeft + 8, tf.plotBottom - 36, 224, 28);
              ctx.strokeRect(tf.plotLeft + 8, tf.plotBottom - 36, 224, 28);
              ctx.font = '600 11px "Inter", monospace';
              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.fillText(`∫T dt = ${fmt(model.curAction.intT, 1)}`, tf.plotLeft + 16, tf.plotBottom - 18);
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.fillText(`∫V dt = ${fmt(model.curAction.intV, 1)}`, tf.plotLeft + 118, tf.plotBottom - 18);
              ctx.restore();
            }
          }}
        />

        {/* 右图：作用量泛函曲线 S(ε) */}
        <Canvas2D
          height={300}
          title="作用量泛函曲线 S(ε) = ∫(T − V)dt（真实路径 ε=0 处 δS=0）"
          deps={[model, epsilon]}
          draw={(ctx, w, h) => {
            const sVals = model.curve.map((c) => c.S);
            const sMin = Math.min(...sVals);
            const sMax = Math.max(...sVals);
            const pad = Math.max(1.0, (sMax - sMin) * 0.16);

            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: model.epsMin, xMax: model.epsMax, yMin: sMin - pad, yMax: sMax + pad },
              { xLabel: 'ε', yLabel: 'S[ε]' }
            );

            // S(ε) 抛物线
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

            // 极小值点 ε = 0 处水平切线（直观呈现 δS = 0）
            const minX = tf.toX(0);
            const minY = tf.toY(model.trueAction.S);
            ctx.strokeStyle = PHYS_COLORS.amber;
            ctx.setLineDash([4, 3]);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(minX - 48, minY);
            ctx.lineTo(minX + 48, minY);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.beginPath();
            ctx.arc(minX, minY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = '600 11px "Inter", "Noto Sans SC", sans-serif';
            ctx.fillText(`真实路径极小值 S₀=${fmt(model.trueAction.S, 2)}`, minX - 68, minY + 18);

            // 当前试探路径状态点
            const curX = tf.toX(epsilon);
            const curY = tf.toY(model.curAction.S);
            if (Math.abs(epsilon) > 0.04) {
              ctx.strokeStyle = PHYS_COLORS.red;
              ctx.setLineDash([2, 2]);
              ctx.beginPath();
              ctx.moveTo(curX, minY);
              ctx.lineTo(curX, curY);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            ctx.fillStyle = Math.abs(epsilon) < 0.04 ? PHYS_COLORS.teal : PHYS_COLORS.red;
            ctx.beginPath();
            ctx.arc(curX, curY, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            if (Math.abs(epsilon) >= 0.04) {
              ctx.fillStyle = PHYS_COLORS.red;
              ctx.font = '600 11px "Inter", monospace';
              ctx.fillText(`ΔS = +${fmt(deltaS, 2)}`, curX + (epsilon > 0 ? -74 : 10), curY - 10);
            }
            ctx.restore();
          }}
        />
      </div>
    </InteractiveCard>
  );
};
