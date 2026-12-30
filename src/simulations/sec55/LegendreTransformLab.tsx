import React, { useEffect, useMemo, useState } from 'react';
import {
  InteractiveCard,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  drawAcademicAxes,
} from '../../components/interactive/Canvas2D';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type LegendreTab = 'free' | 'relativistic';

export const LegendreTransformLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<LegendreTab>('free');
  const [qdot, setQdot] = useState(1.1);
  const [mass, setMass] = useState(1.2);
  const [vOffset, setVOffset] = useState(0.5);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-5-1') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as LegendreTab);
    if (typeof params.qdot === 'number') setQdot(params.qdot);
    if (typeof params.mass === 'number') setMass(params.mass);
    if (typeof params.vOffset === 'number') setVOffset(params.vOffset);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
  }, [activePreset]);

  // 切换到相对论时将 qdot 限制在滑块范围 [-0.9, 0.9]
  const effectiveQdot = useMemo(() => {
    if (tab === 'relativistic') return Math.max(-0.9, Math.min(0.9, qdot));
    return qdot;
  }, [tab, qdot]);

  const evalL = (v: number) => {
    if (tab === 'free') return 0.5 * mass * v * v - vOffset;
    return -Math.sqrt(Math.max(1e-4, 1 - v * v));
  };

  const evalP = (v: number) => {
    if (tab === 'free') return mass * v;
    return v / Math.sqrt(Math.max(1e-4, 1 - v * v));
  };

  const evalH = (p: number) => {
    if (tab === 'free') return (p * p) / (2 * mass) + vOffset;
    return Math.sqrt(1 + p * p);
  };

  const curL = evalL(effectiveQdot);
  const curP = evalP(effectiveQdot);
  const curH = curP * effectiveQdot - curL; // 精确等于 evalH(curP)

  const formulaLatex =
    tab === 'free'
      ? `\\dot{q} = \\textcolor{#4F6D9A}{${fmt(effectiveQdot, 2)}}, \\quad p = \\frac{\\partial L}{\\partial \\dot{q}} = \\textcolor{#0D9488}{${fmt(curP, 2)}}, \\quad H(p) = p\\dot{q} - L(\\dot{q}) = \\textcolor{#D99B26}{${fmt(curH, 2)}} \\;\\;(\\text{纵轴截距 } -H = \\textcolor{#D99B26}{${fmt(-curH, 2)}})`
      : `L(\\dot{q}) = -\\sqrt{1-\\dot{q}^2} = \\textcolor{#4F6D9A}{${fmt(curL, 2)}}, \\quad p = \\frac{\\dot{q}}{\\sqrt{1-\\dot{q}^2}} = \\textcolor{#0D9488}{${fmt(curP, 2)}}, \\quad H(p) = \\sqrt{1+p^2} = \\textcolor{#D99B26}{${fmt(curH, 2)}} \\;\\;(m=c=1)`;

  return (
    <InteractiveCard
      id="model-5-5-1"
      figureCode="交互 5.5.1"
      title="勒让德变换的几何对偶：切线斜率 p 与纵轴截距 −H(p)"
      highlighted={highlighted}
      tabs={[
        { id: 'free', label: '自由粒子抛物线 L = ½mq̇² − V₀' },
        { id: 'relativistic', label: '相对论粒子 L = −√(1 − q̇²)（m = c = 1）' },
      ]}
      activeTab={tab}
      onTabChange={(id) => {
        const next = id as LegendreTab;
        setTab(next);
        if (next === 'relativistic' && Math.abs(qdot) > 0.9) setQdot(0.68);
      }}
      controls={
        <>
          <SliderControl
            label="广义速度 q̇"
            latexLabel="\dot{q}"
            value={effectiveQdot}
            min={tab === 'free' ? -2.2 : -0.9}
            max={tab === 'free' ? 2.2 : 0.9}
            step={0.02}
            digits={2}
            accentColor={PHYS_COLORS.blue}
            onChange={setQdot}
          />
          {tab === 'free' && (
            <>
              <SliderControl
                label="质量 m"
                latexLabel="m"
                value={mass}
                min={0.5}
                max={2.4}
                step={0.1}
                digits={1}
                accentColor={PHYS_COLORS.teal}
                onChange={setMass}
              />
              <SliderControl
                label="势能偏置 V₀"
                latexLabel="V_0"
                value={vOffset}
                min={-1.0}
                max={1.5}
                step={0.1}
                digits={1}
                accentColor={PHYS_COLORS.amber}
                onChange={setVOffset}
              />
            </>
          )}
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左图：速度空间 (q̇, L) */}
        <Canvas2D
          height={290}
          title="速度空间 L(q̇)：切线斜率 = p，纵轴截距 = −H(p)"
          deps={[tab, effectiveQdot, mass, vOffset]}
          draw={(ctx, w, h) => {
            const xLim = tab === 'free' ? 2.5 : 1.15;
            const yMin = tab === 'free' ? Math.min(-4.2, -curH - 0.8) : -2.8;
            const yMax = tab === 'free' ? Math.max(4.2, curL + 1.0) : 1.0;

            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: -xLim, xMax: xLim, yMin, yMax },
              { xLabel: 'q̇', yLabel: 'L(q̇)' }
            );

            ctx.save();
            ctx.beginPath();
            ctx.rect(tf.plotLeft, tf.plotTop - 4, tf.plotRight - tf.plotLeft + 4, tf.plotBottom - tf.plotTop + 8);
            ctx.clip();

            // L(q̇) 凸曲线
            ctx.strokeStyle = PHYS_COLORS.blue;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            const vMax = tab === 'free' ? xLim : 0.995;
            const steps = 160;
            for (let i = 0; i <= steps; i++) {
              const v = -vMax + (2 * vMax * i) / steps;
              const val = evalL(v);
              const px = tf.toX(v);
              const py = tf.toY(val);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // 切线：y(v) = p * v - H(p)
            ctx.strokeStyle = PHYS_COLORS.ink;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            ctx.moveTo(tf.toX(-xLim), tf.toY(curP * -xLim - curH));
            ctx.lineTo(tf.toX(xLim), tf.toY(curP * xLim - curH));
            ctx.stroke();
            ctx.setLineDash([]);

            // 过原点的平行斜线 y = p*v 与竖直落差段 p*q̇ - L(q̇) = H(p)
            ctx.strokeStyle = 'rgba(13, 148, 136, 0.38)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(tf.toX(0), tf.toY(0));
            ctx.lineTo(tf.toX(effectiveQdot), tf.toY(curP * effectiveQdot));
            ctx.stroke();

            if (Math.abs(effectiveQdot) > 0.04) {
              ctx.strokeStyle = 'rgba(217, 155, 38, 0.72)';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(tf.toX(effectiveQdot), tf.toY(curL));
              ctx.lineTo(tf.toX(effectiveQdot), tf.toY(curP * effectiveQdot));
              ctx.stroke();
              ctx.setLineDash([]);
            }

            // 金色高亮纵轴截距线段 [0 -> -H(p)]
            const xZero = tf.toX(0);
            const yZero = tf.toY(0);
            const yInt = tf.toY(-curH);
            ctx.strokeStyle = PHYS_COLORS.amber;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(xZero, yZero);
            ctx.lineTo(xZero, yInt);
            ctx.stroke();

            // 截距点圆点与标注（当 q̇ 为小负值时改放纵轴左侧，避免与切点标签重叠）
            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.beginPath();
            ctx.arc(xZero, yInt, 5, 0, Math.PI * 2);
            ctx.fill();
            const hLabel = `−H(p) = ${fmt(-curH, 2)}`;
            ctx.font = `600 11.5px ${YOUYUAN_FONT_FAMILY}`;
            const htw = ctx.measureText(hLabel).width;
            const preferLeftAxis = effectiveQdot < 0 && effectiveQdot > -0.45;
            const rawHlx = preferLeftAxis ? xZero - htw - 8 : xZero + 8;
            const hlx = Math.max(tf.plotLeft + 6, Math.min(tf.plotRight - htw - 6, rawHlx));
            const hly = Math.max(tf.plotTop + 14, Math.min(tf.plotBottom - 8, yInt + 4));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(hlx - 2, hly - 11, htw + 4, 15);
            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.fillText(hLabel, hlx, hly);

            // 切点 (q̇, L)
            const tx = tf.toX(effectiveQdot);
            const ty = tf.toY(curL);
            ctx.fillStyle = PHYS_COLORS.blue;
            ctx.beginPath();
            ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            const pLabel = `斜率 p = ${fmt(curP, 2)}`;
            const ptw = ctx.measureText(pLabel).width;
            const plx = Math.max(
              tf.plotLeft + 6,
              Math.min(tf.plotRight - ptw - 6, curP >= 0 ? tx - ptw - 10 : tx + 10)
            );
            const ply = Math.max(tf.plotTop + 14, Math.min(tf.plotBottom - 8, ty - 10));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(plx - 2, ply - 11, ptw + 4, 15);
            ctx.fillStyle = PHYS_COLORS.teal;
            ctx.fillText(pLabel, plx, ply);
            ctx.restore();
          }}
        />

        {/* 右图：动量空间 (p, H) 对偶曲线 */}
        <Canvas2D
          height={290}
          title="动量空间 H(p)：对偶曲线切线斜率 ∂H/∂p = q̇（可逆对偶）"
          deps={[tab, effectiveQdot, mass, vOffset]}
          draw={(ctx, w, h) => {
            const pLim = tab === 'free' ? Math.max(3.8, Math.abs(curP) * 1.18) : 2.6;
            const yMin = tab === 'free' ? Math.min(-2.2, -curL - 0.6) : -0.6;
            const yMax = tab === 'free' ? Math.max(5.2, curH + 1.0) : 3.2;

            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: -pLim, xMax: pLim, yMin, yMax },
              { xLabel: 'p', yLabel: 'H(p)' }
            );

            ctx.save();
            ctx.beginPath();
            ctx.rect(tf.plotLeft, tf.plotTop - 4, tf.plotRight - tf.plotLeft + 4, tf.plotBottom - tf.plotTop + 8);
            ctx.clip();

            // H(p) 对偶凸曲线
            ctx.strokeStyle = PHYS_COLORS.teal;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            const steps = 160;
            for (let i = 0; i <= steps; i++) {
              const p = -pLim + (2 * pLim * i) / steps;
              const val = evalH(p);
              const px = tf.toX(p);
              const py = tf.toY(val);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // 对偶切线：y(p) = q̇ * p - L(q̇)
            ctx.strokeStyle = PHYS_COLORS.ink;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            ctx.moveTo(tf.toX(-pLim), tf.toY(effectiveQdot * -pLim - curL));
            ctx.lineTo(tf.toX(pLim), tf.toY(effectiveQdot * pLim - curL));
            ctx.stroke();
            ctx.setLineDash([]);

            // 纵轴截距 -L(q̇)（板岩蓝高亮，证明二次勒让德变换还原 L）
            const xZero = tf.toX(0);
            const yZero = tf.toY(0);
            const yInt = tf.toY(-curL);
            ctx.strokeStyle = PHYS_COLORS.blue;
            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.moveTo(xZero, yZero);
            ctx.lineTo(xZero, yInt);
            ctx.stroke();

            ctx.fillStyle = PHYS_COLORS.blue;
            ctx.beginPath();
            ctx.arc(xZero, yInt, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
            const lLabel = `−L = ${fmt(-curL, 2)}`;
            const ltw = ctx.measureText(lLabel).width;
            const preferLeftAxis = effectiveQdot < 0 && effectiveQdot > -0.45;
            const rawLlx = preferLeftAxis ? xZero - ltw - 8 : xZero + 8;
            const llx = Math.max(tf.plotLeft + 6, Math.min(tf.plotRight - ltw - 6, rawLlx));
            const lly = Math.max(tf.plotTop + 14, Math.min(tf.plotBottom - 8, yInt + 4));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(llx - 2, lly - 11, ltw + 4, 15);
            ctx.fillStyle = PHYS_COLORS.blue;
            ctx.fillText(lLabel, llx, lly);

            // 当前对偶点 (p, H(p))
            const px = tf.toX(curP);
            const py = tf.toY(curH);
            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            const qdLabel = `∂H/∂p = q̇ = ${fmt(effectiveQdot, 2)}`;
            const qdtw = ctx.measureText(qdLabel).width;
            const qdlx = Math.max(
              tf.plotLeft + 6,
              Math.min(tf.plotRight - qdtw - 6, effectiveQdot >= 0 ? px - qdtw - 10 : px + 10)
            );
            const qdly = Math.max(tf.plotTop + 14, Math.min(tf.plotBottom - 8, py - 10));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(qdlx - 2, qdly - 11, qdtw + 4, 15);
            ctx.fillStyle = PHYS_COLORS.ink;
            ctx.fillText(qdLabel, qdlx, qdly);
            ctx.restore();
          }}
        />
      </div>
    </InteractiveCard>
  );
};
