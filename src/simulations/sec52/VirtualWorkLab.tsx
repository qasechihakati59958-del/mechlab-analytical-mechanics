import React, { useEffect, useMemo, useState } from 'react';
import {
  InteractiveCard,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  MATH_SERIF_FONT_FAMILY,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  computeIsotropicBounds,
  drawAcademicAxes,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type TabKey = 'rhombus' | 'doubleWedge' | 'multiplier';

const G = 9.8;

function fmtSignedColorTerm(val: number, color: string, isFirst = false): string {
  const cleaned = Math.abs(val) < 0.005 ? 0 : val;
  const absStr = Math.abs(cleaned).toFixed(2);
  if (isFirst) {
    return `\\textcolor{${color}}{${cleaned < 0 ? '-' : ''}${absStr}}`;
  }
  return cleaned < 0 ? `- \\textcolor{${color}}{${absStr}}` : `+ \\textcolor{${color}}{${absStr}}`;
}

export const VirtualWorkLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<TabKey>('rhombus');
  const [highlighted, setHighlighted] = useState(false);

  // Tab 1: 铰接菱形剪式机构（4 杆每杆质量 m=1 kg, 长 l=1 m）
  const [thetaDeg, setThetaDeg] = useState(35);
  const [loadP, setLoadP] = useState(15);
  const [pullF, setPullF] = useState(24);
  const [deltaQ, setDeltaQ] = useState(0.08);

  // Tab 2: 双斜面滑块系统
  const [m1, setM1] = useState(2.0);
  const [m2, setM2] = useState(2.8);
  const [a1Deg, setA1Deg] = useState(45);
  const [a2Deg, setA2Deg] = useState(30);
  const [deltaS2, setDeltaS2] = useState(0.35);

  // Tab 3: 未定乘数 λ 求光滑球面支持力
  const [sphThetaDeg, setSphThetaDeg] = useState(32);
  const [sphV0, setSphV0] = useState(0.0);
  const [deltaR, setDeltaR] = useState(0.22);

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-2-2') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as TabKey);
    if (typeof params.thetaDeg === 'number') setThetaDeg(params.thetaDeg);
    if (typeof params.loadP === 'number') {
      setLoadP(params.loadP);
      if (typeof params.pullF === 'number') {
        setPullF(params.pullF);
      } else {
        const thRad = ((typeof params.thetaDeg === 'number' ? params.thetaDeg : thetaDeg) * Math.PI) / 180;
        const eqF = (2 * G + params.loadP) * Math.tan(thRad);
        setPullF(Number(eqF.toFixed(1)));
      }
    } else if (typeof params.pullF === 'number') {
      setPullF(params.pullF);
    }
    if (typeof params.deltaQ === 'number') setDeltaQ(params.deltaQ);
    if (typeof params.sphThetaDeg === 'number') setSphThetaDeg(params.sphThetaDeg);
    if (typeof params.sphV0 === 'number') setSphV0(params.sphV0);
    if (typeof params.deltaR === 'number') setDeltaR(params.deltaR);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // Tab 1 物理计算：四杆重力总虚功 + 重物 P 虚功 + 水平向外拉力 F 虚功 (m=1 kg, l=1 m)
  // δW_4mg = -4mg l sinθ δθ, δW_P = -2P l sinθ δθ, δW_F = +2F l cosθ δθ
  // 平衡条件：F_eq = (2mg + P) tanθ
  const rhombusCalc = useMemo(() => {
    const th = (thetaDeg * Math.PI) / 180;
    const wRods = -4 * G * Math.sin(th) * deltaQ;
    const wLoad = -2 * loadP * Math.sin(th) * deltaQ;
    const wForce = 2 * pullF * Math.cos(th) * deltaQ;
    const wTotal = wRods + wLoad + wForce;
    const thetaEqDeg = (Math.atan(pullF / (2 * G + loadP)) * 180) / Math.PI;
    const fEq = (2 * G + loadP) * Math.tan(th);
    return { wRods, wLoad, wForce, wTotal, thetaEqDeg, fEq };
  }, [thetaDeg, loadP, pullF, deltaQ]);

  const doubleWedgeCalc = useMemo(() => {
    const a1 = (a1Deg * Math.PI) / 180;
    const a2 = (a2Deg * Math.PI) / 180;
    // 虚位移 δs > 0：m2 沿右侧斜面向下滑、m1 沿左侧斜面向上滑
    const w1 = -m1 * G * Math.sin(a1) * deltaS2;
    const w2 = m2 * G * Math.sin(a2) * deltaS2;
    const wTotal = w1 + w2;
    const m2Eq = (m1 * Math.sin(a1)) / Math.max(0.05, Math.sin(a2));
    return { w1, w2, wTotal, m2Eq };
  }, [m1, m2, a1Deg, a2Deg, deltaS2]);

  const multCalc = useMemo(() => {
    const R = 1.5;
    const th = (sphThetaDeg * Math.PI) / 180;
    const lambdaVal = G * (3 * Math.cos(th) - 2) - (sphV0 * sphV0) / R;
    const cosTc = Math.min(1, 2 / 3 + (sphV0 * sphV0) / (3 * G * R));
    const tcDeg = (Math.acos(cosTc) * 180) / Math.PI;
    return { R, th, lambdaVal, tcDeg };
  }, [sphThetaDeg, sphV0]);

  const formulaLatex = useMemo(() => {
    if (tab === 'rhombus') {
      const balanced = Math.abs(rhombusCalc.wTotal) < 0.08;
      return `\\delta W = ${fmtSignedColorTerm(rhombusCalc.wRods, '#4F6D9A', true)} ${fmtSignedColorTerm(
        rhombusCalc.wLoad,
        '#E11D48'
      )} ${fmtSignedColorTerm(rhombusCalc.wForce, '#0D9488')} = \\textcolor{${
        balanced ? '#0D9488' : '#D99B26'
      }}{${fmt(rhombusCalc.wTotal, 2)}\\,\\text{J}}, \\quad \\theta_{\\text{eq}} = \\arctan\\!\\frac{F}{2mg+P} = \\textcolor{#D99B26}{${fmt(rhombusCalc.thetaEqDeg, 1)}^\\circ}\\;\\;(m=1\\,\\text{kg},\\,l=1\\,\\text{m})`;
    }
    if (tab === 'doubleWedge') {
      const balanced = Math.abs(doubleWedgeCalc.wTotal) < 0.08;
      return `\\delta W = (\\textcolor{#0D9488}{m_2 g\\sin\\alpha_2} - \\textcolor{#4F6D9A}{m_1 g\\sin\\alpha_1})\\,\\delta s = \\textcolor{${
        balanced ? '#0D9488' : '#D99B26'
      }}{${fmt(doubleWedgeCalc.wTotal, 2)}\\,\\text{J}}, \\quad \\text{平衡解 } m_2^* = \\textcolor{#D99B26}{${fmt(doubleWedgeCalc.m2Eq, 2)}\\,\\text{kg}}`;
    }
    return `f(r) = r - R = 0 \\implies N(\\theta) = \\lambda = mg(3\\cos\\theta - 2) - \\frac{mv_0^2}{R} = \\textcolor{${
      multCalc.lambdaVal <= 0 ? '#E11D48' : '#4F6D9A'
    }}{${fmt(multCalc.lambdaVal, 2)}\\,\\text{N}}\\quad (m=1\\,\\text{kg},\\,R=1.5\\,\\text{m})`;
  }, [tab, rhombusCalc, doubleWedgeCalc, multCalc]);

  return (
    <InteractiveCard
      id="model-5-2-2"
      figureCode="交互 5.2.2"
      title="虚功原理平衡探测 & 拉格朗日未定乘数 λ 求约束反力"
      highlighted={highlighted}
      tabs={[
        { id: 'rhombus', label: '铰接菱形剪式机构（静平衡）' },
        { id: 'doubleWedge', label: '双斜面滑块系统' },
        { id: 'multiplier', label: '球面滑落（未定乘数 λ 求支持力）' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as TabKey)}
      controls={
        tab === 'rhombus' ? (
          <>
            <SliderControl
              label="构型角 θ"
              latexLabel="\theta"
              value={thetaDeg}
              min={5}
              max={76}
              step={0.1}
              digits={1}
              unit="°"
              accentColor={PHYS_COLORS.blue}
              onChange={setThetaDeg}
            />
            <SliderControl
              label="水平外拉力 F"
              latexLabel="F"
              value={pullF}
              min={5}
              max={70}
              step={0.1}
              digits={1}
              unit="N"
              accentColor={PHYS_COLORS.teal}
              onChange={setPullF}
            />
            <SliderControl
              label="底载 P"
              latexLabel="P"
              value={loadP}
              min={0}
              max={35}
              step={1}
              digits={0}
              unit="N"
              accentColor={PHYS_COLORS.red}
              onChange={setLoadP}
            />
            <SliderControl
              label="虚位移 δθ"
              latexLabel="\delta\theta"
              value={deltaQ}
              min={-0.16}
              max={0.16}
              step={0.01}
              digits={2}
              unit="rad"
              accentColor={PHYS_COLORS.amber}
              onChange={setDeltaQ}
            />
            <button
              type="button"
              onClick={() => setThetaDeg(Number(Math.min(76, Math.max(5, rhombusCalc.thetaEqDeg)).toFixed(1)))}
              className="rounded-md border border-[#D99B26]/50 bg-[#FEF9EC] px-2.5 py-1 text-[12px] font-medium text-[#9A6B0E] transition-colors hover:bg-[#FDE68A]/50 cursor-pointer"
            >
              定位至平衡角 ({fmt(rhombusCalc.thetaEqDeg, 1)}°)
            </button>
          </>
        ) : tab === 'doubleWedge' ? (
          <>
            <SliderControl
              label="质量 m₁"
              latexLabel="m_1"
              value={m1}
              min={0.5}
              max={5}
              step={0.1}
              digits={1}
              unit="kg"
              accentColor={PHYS_COLORS.blue}
              onChange={setM1}
            />
            <SliderControl
              label="质量 m₂"
              latexLabel="m_2"
              value={m2}
              min={0.5}
              max={5}
              step={0.05}
              digits={2}
              unit="kg"
              accentColor={PHYS_COLORS.teal}
              onChange={setM2}
            />
            <SliderControl
              label="倾角 α₁"
              latexLabel="\alpha_1"
              value={a1Deg}
              min={20}
              max={65}
              step={1}
              digits={0}
              unit="°"
              onChange={setA1Deg}
            />
            <SliderControl
              label="倾角 α₂"
              latexLabel="\alpha_2"
              value={a2Deg}
              min={20}
              max={65}
              step={1}
              digits={0}
              unit="°"
              onChange={setA2Deg}
            />
            <SliderControl
              label="虚位移 δs"
              latexLabel="\delta s"
              value={deltaS2}
              min={-0.6}
              max={0.6}
              step={0.02}
              digits={2}
              accentColor={PHYS_COLORS.amber}
              onChange={setDeltaS2}
            />
            <button
              type="button"
              onClick={() => setM2(Number(Math.min(5, Math.max(0.5, doubleWedgeCalc.m2Eq)).toFixed(2)))}
              className="rounded-md border border-[#D99B26]/50 bg-[#FEF9EC] px-2.5 py-1 text-[12px] font-medium text-[#9A6B0E] hover:bg-[#FDE68A]/50 cursor-pointer"
            >
              调至静平衡 (δW = 0)
            </button>
          </>
        ) : (
          <>
            <SliderControl
              label="当前极角 θ"
              latexLabel="\theta"
              value={sphThetaDeg}
              min={0}
              max={75}
              step={1}
              digits={0}
              unit="°"
              accentColor={PHYS_COLORS.blue}
              onChange={setSphThetaDeg}
            />
            <SliderControl
              label="顶部初速 v₀"
              latexLabel="v_0"
              value={sphV0}
              min={0}
              max={2.0}
              step={0.1}
              digits={1}
              unit="m/s"
              accentColor={PHYS_COLORS.teal}
              onChange={setSphV0}
            />
            <SliderControl
              label="解除约束虚位移 δr"
              latexLabel="\delta r"
              value={deltaR}
              min={0}
              max={0.45}
              step={0.02}
              digits={2}
              accentColor={PHYS_COLORS.amber}
              onChange={setDeltaR}
            />
          </>
        )
      }
      formulaLatex={formulaLatex}
    >
      {/* TAB 1: 铰接菱形 */}
      {tab === 'rhombus' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="铰接菱形机构：实线构型 θ vs 虚线虚位移 θ + δθ"
            deps={[thetaDeg, loadP, pullF, deltaQ]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              const ax = w * 0.5;
              const ay = h < 255 ? 30 : 42;
              const L = Math.min(92, (h - ay - 56) / 2);

              const drawRhombus = (thRad: number, dashed: boolean, stroke: string, lw: number) => {
                const bx = ax - L * Math.sin(thRad);
                const by = ay + L * Math.cos(thRad);
                const dx = ax + L * Math.sin(thRad);
                const dy = by;
                const cx = ax;
                const cy = ay + 2 * L * Math.cos(thRad);

                ctx.save();
                ctx.strokeStyle = stroke;
                ctx.lineWidth = lw;
                if (dashed) ctx.setLineDash([4, 3]);
                ctx.beginPath();
                ctx.moveTo(ax, ay);
                ctx.lineTo(bx, by);
                ctx.lineTo(cx, cy);
                ctx.lineTo(dx, dy);
                ctx.closePath();
                ctx.stroke();
                ctx.restore();
                return { bx, by, dx, dy, cx, cy };
              };

              // 顶部固定铰支座与竖直对称虚线
              ctx.save();
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(ax - 28, ay - 6);
              ctx.lineTo(ax + 28, ay - 6);
              ctx.stroke();
              ctx.setLineDash([3, 3]);
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(ax, ay + L * 1.15);
              ctx.stroke();
              ctx.restore();

              const th = (thetaDeg * Math.PI) / 180;
              // 虚位移构型（琥珀金虚线）
              const virt = drawRhombus(th + deltaQ, true, PHYS_COLORS.amber, 1.8);
              // 当前构型（板岩蓝实线）
              const cur = drawRhombus(th, false, PHYS_COLORS.blue, 2.5);

              // 顶角 θ 扇弧与标注
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(ax, ay, 24, Math.PI / 2 - th, Math.PI / 2);
              ctx.stroke();
              ctx.fillStyle = PHYS_COLORS.blue;
              ctx.font = `italic 700 12px ${MATH_SERIF_FONT_FAMILY}`;
              ctx.textAlign = 'center';
              ctx.fillText('θ', ax + 32 * Math.sin(th * 0.5), ay + 34 * Math.cos(th * 0.5));
              ctx.restore();

              // 主动力箭头：向外水平力 F、底部重物 P
              drawVectorArrow(ctx, cur.bx, cur.by, cur.bx - 42, cur.by, PHYS_COLORS.teal, {
                label: 'F',
                labelOffset: [-18, -10],
              });
              drawVectorArrow(ctx, cur.dx, cur.dy, cur.dx + 42, cur.dy, PHYS_COLORS.teal, {
                label: 'F',
                labelOffset: [6, -10],
              });
              drawVectorArrow(ctx, cur.cx, cur.cy, cur.cx, cur.cy + 42, PHYS_COLORS.red, {
                label: 'P',
                labelOffset: [8, 0],
              });

              // 虚位移箭头 δy_C
              if (Math.abs(deltaQ) > 0.01) {
                drawVectorArrow(ctx, cur.cx - 14, cur.cy, cur.cx - 14, virt.cy, PHYS_COLORS.amber, {
                  label: 'δyC',
                  labelOffset: [-34, 0],
                  lineWidth: 1.8,
                });
              }

              // 铰链圆点及顶点字母 A, B, C, D
              const vertices: [number, number, string, number, number][] = [
                [ax, ay, 'A', 12, -10],
                [cur.bx, cur.by, 'B', -12, -14],
                [cur.dx, cur.dy, 'D', 12, -14],
                [cur.cx, cur.cy, 'C', 14, 4],
              ];
              vertices.forEach(([px, py, name, ox, oy]) => {
                ctx.save();
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(px, py, 4.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = PHYS_COLORS.ink;
                ctx.font = `700 11px ${MATH_SERIF_FONT_FAMILY}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(name, px + ox, py + oy);
                ctx.restore();
              });
            }}
          />

          <Canvas2D
            height={285}
            title="各主动力虚功正负抵消过程（平衡时总虚功 δW = 0）"
            deps={[rhombusCalc]}
            draw={(ctx, w, h) => {
              drawSignedWorkBars(ctx, w, h, [
                { label: '四杆重力', sub: 'δW(4mg)', value: rhombusCalc.wRods, color: PHYS_COLORS.blue },
                { label: '底部载荷', sub: 'δW(P)', value: rhombusCalc.wLoad, color: PHYS_COLORS.red },
                { label: '水平拉力', sub: 'δW(F)', value: rhombusCalc.wForce, color: PHYS_COLORS.teal },
                {
                  label: '总虚功',
                  sub: 'δW 总和',
                  value: rhombusCalc.wTotal,
                  color: Math.abs(rhombusCalc.wTotal) < 0.08 ? PHYS_COLORS.teal : PHYS_COLORS.amber,
                  highlight: true,
                },
              ]);
            }}
          />
        </div>
      )}

      {/* TAB 2: 双斜面滑块系统 */}
      {tab === 'doubleWedge' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="双斜面轻绳系统（绕开绳张力 T，直接用主动力虚功）"
            deps={[m1, m2, a1Deg, a2Deg, deltaS2]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              const peakX = w * 0.5;
              const peakY = 66;
              const baseY = h - 42;
              const rawH = baseY - peakY;
              const a1 = (a1Deg * Math.PI) / 180;
              const a2 = (a2Deg * Math.PI) / 180;
              const leftSpan = rawH / Math.tan(a1);
              const rightSpan = rawH / Math.tan(a2);
              const fitScale = Math.min(1, (peakX - 24) / Math.max(1, leftSpan), (w - 24 - peakX) / Math.max(1, rightSpan));
              const H = rawH * fitScale;
              const triPeakY = baseY - H;
              const leftBaseX = peakX - leftSpan * fitScale;
              const rightBaseX = peakX + rightSpan * fitScale;

              // 三角形双斜面
              ctx.save();
              ctx.fillStyle = 'rgba(79, 109, 154, 0.1)';
              ctx.strokeStyle = '#64748B';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(leftBaseX, baseY);
              ctx.lineTo(peakX, triPeakY);
              ctx.lineTo(rightBaseX, baseY);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();

              // 计算斜面单位方向（沿斜面向下）
              const len1 = Math.hypot(peakX - leftBaseX, H);
              const u1x = (leftBaseX - peakX) / len1;
              const u1y = H / len1;

              const len2 = Math.hypot(rightBaseX - peakX, H);
              const u2x = (rightBaseX - peakX) / len2;
              const u2y = H / len2;

              const d1 = len1 * 0.52;
              const d2 = len2 * 0.52;
              // 按最短斜面长度按比例夹紧，保证虚影滑块绝不冲破顶部滑轮
              const maxDsPx = Math.min(len1, len2) * 0.34;
              const dsPx = Math.max(-maxDsPx, Math.min(maxDsPx, deltaS2 * 45));

              const b1x = peakX + u1x * d1;
              const b1y = triPeakY + u1y * d1;
              const b2x = peakX + u2x * d2;
              const b2y = triPeakY + u2y * d2;

              // 轻绳
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.ink;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(b1x, b1y - 6);
              ctx.lineTo(peakX, triPeakY - 8);
              ctx.lineTo(b2x, b2y - 6);
              ctx.stroke();

              // 滑轮
              ctx.fillStyle = '#FFFFFF';
              ctx.strokeStyle = PHYS_COLORS.ink;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(peakX, triPeakY - 8, 8, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();

              // 虚位移后残影位置（δs > 0 => m1 向上移动 dsPx, m2 向下移动 dsPx）
              const drawBlock = (x: number, y: number, ang: number, color: string, dashed: boolean, label?: string) => {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(ang);
                ctx.fillStyle = dashed ? 'rgba(217, 155, 38, 0.14)' : '#FFFFFF';
                ctx.strokeStyle = color;
                ctx.lineWidth = dashed ? 1.5 : 2;
                if (dashed) ctx.setLineDash([3, 3]);
                ctx.fillRect(-14, -20, 28, 20);
                ctx.strokeRect(-14, -20, 28, 20);
                if (label) {
                  ctx.fillStyle = color;
                  ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                  ctx.textAlign = 'center';
                  ctx.fillText(label, 0, -6);
                }
                ctx.restore();
              };

              drawBlock(b1x - u1x * dsPx, b1y - u1y * dsPx, -a1, PHYS_COLORS.amber, true);
              drawBlock(b2x + u2x * dsPx, b2y + u2y * dsPx, a2, PHYS_COLORS.amber, true);

              drawBlock(b1x, b1y, -a1, PHYS_COLORS.blue, false, 'm₁');
              drawBlock(b2x, b2y, a2, PHYS_COLORS.teal, false, 'm₂');

              // 重力矢量（长度随质量 m₁, m₂ 同步缩放）
              const gLen1 = Math.min(52, 20 + m1 * 6.5);
              const gLen2 = Math.min(52, 20 + m2 * 6.5);
              drawVectorArrow(ctx, b1x, b1y, b1x, b1y + gLen1, PHYS_COLORS.blue, { label: 'm₁g' });
              drawVectorArrow(ctx, b2x, b2y, b2x, b2y + gLen2, PHYS_COLORS.teal, { label: 'm₂g' });
            }}
          />

          <Canvas2D
            height={285}
            title="双斜面重力虚功抵消柱状图"
            deps={[doubleWedgeCalc]}
            draw={(ctx, w, h) => {
              drawSignedWorkBars(ctx, w, h, [
                { label: '左滑块重力', sub: 'δW₁', value: doubleWedgeCalc.w1, color: PHYS_COLORS.blue },
                { label: '右滑块重力', sub: 'δW₂', value: doubleWedgeCalc.w2, color: PHYS_COLORS.teal },
                {
                  label: '总虚功',
                  sub: 'δW = δW₁+δW₂',
                  value: doubleWedgeCalc.wTotal,
                  color: Math.abs(doubleWedgeCalc.wTotal) < 0.08 ? PHYS_COLORS.teal : PHYS_COLORS.amber,
                  highlight: true,
                },
              ]);
            }}
          />
        </div>
      )}

      {/* TAB 3: 球面滑落未定乘数 λ 求约束反力 */}
      {tab === 'multiplier' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Canvas2D
            height={285}
            title="解除径向约束 r = R：引入虚位移 δr 与未定乘数 λ"
            deps={[sphThetaDeg, sphV0, deltaR, multCalc]}
            draw={(ctx, w, h) => {
              const isoBounds = computeIsotropicBounds(
                { xMin: -0.35, xMax: 2.25, yMin: -0.25, yMax: 2.15 },
                w,
                h
              );
              const tf = drawAcademicAxes(ctx, w, h, isoBounds, { xLabel: 'x', yLabel: 'y' });
              const { R, th, lambdaVal } = multCalc;
              const cx = tf.toX(0);
              const cy = tf.toY(0);
              const rx = Math.abs(tf.toX(R) - cx);
              const ry = Math.abs(cy - tf.toY(R));

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // 球面（等比例正圆弧）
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

              // 解除约束后的虚拟半径弧 (R + δr)
              if (deltaR > 0.01) {
                const rx2 = Math.abs(tf.toX(R + deltaR) - cx);
                const ry2 = Math.abs(cy - tf.toY(R + deltaR));
                ctx.strokeStyle = PHYS_COLORS.amber;
                ctx.setLineDash([4, 3]);
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(cx, cy, rx2, ry2, 0, -Math.PI / 2, 0);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.restore();

              // 当前质点
              const px = tf.toX(R * Math.sin(th));
              const py = tf.toY(R * Math.cos(th));
              const pxVirt = tf.toX((R + deltaR) * Math.sin(th));
              const pyVirt = tf.toY((R + deltaR) * Math.cos(th));

              // 虚位移 δr（沿径向脱离）
              if (deltaR > 0.01) {
                drawVectorArrow(ctx, px, py, pxVirt, pyVirt, PHYS_COLORS.amber, {
                  label: 'δr',
                  lineWidth: 2.2,
                });
              }

              // 广义约束力 R_r = λ (∂f/∂r) = λ（等比例画布下严格垂直于球面弧）
              const nWorld = Math.max(-0.62, Math.min(0.68, (lambdaVal / G) * 0.58));
              const lxEnd = tf.toX((R + nWorld) * Math.sin(th));
              const lyEnd = tf.toY((R + nWorld) * Math.cos(th));
              drawVectorArrow(
                ctx,
                px,
                py,
                lxEnd,
                lyEnd,
                lambdaVal >= 0 ? PHYS_COLORS.red : PHYS_COLORS.teal,
                {
                  label: `λ = ${fmt(lambdaVal, 1)} N`,
                  lineWidth: 2.4,
                  labelOffset: [8, -10],
                }
              );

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
            title="未定乘数曲线 λ(θ) = N(θ) 随角度变化"
            deps={[sphThetaDeg, sphV0, multCalc]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: 0, xMax: 75, yMin: -16, yMax: 12 },
                {
                  xLabel: 'θ (°)',
                  yLabel: 'λ (N)',
                  xTicks: [0, 25, 48.2, 60, 75],
                  yTicks: [-15, -10, -5, 0, 5, 10],
                }
              );

              ctx.save();
              ctx.beginPath();
              ctx.rect(tf.plotLeft, tf.plotTop, tf.plotRight - tf.plotLeft, tf.plotBottom - tf.plotTop);
              ctx.clip();

              // λ < 0 区域淡红阴影
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.redSoft;
              ctx.fillRect(tf.plotLeft, tf.toY(0), tf.plotRight - tf.plotLeft, tf.plotBottom - tf.toY(0));
              ctx.restore();

              // 曲线 λ(θ)
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let d = 0; d <= 75; d += 1) {
                const rad = (d * Math.PI) / 180;
                const val = G * (3 * Math.cos(rad) - 2) - (sphV0 * sphV0) / multCalc.R;
                const px = tf.toX(d);
                const py = tf.toY(val);
                if (d === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();

              // 临界零点
              const cx = tf.toX(multCalc.tcDeg);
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
              ctx.arc(cx, tf.toY(0), 4.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();

              // 当前状态点
              ctx.save();
              ctx.fillStyle = PHYS_COLORS.amber;
              ctx.beginPath();
              ctx.arc(tf.toX(sphThetaDeg), tf.toY(multCalc.lambdaVal), 5.5, 0, Math.PI * 2);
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
    </InteractiveCard>
  );
};

/** 通用正负双向虚功柱状图绘制辅助 */
function drawSignedWorkBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  items: { label: string; sub: string; value: number; color: string; highlight?: boolean }[]
) {
  ctx.fillStyle = PHYS_COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  const padL = 44;
  const padR = 18;
  const padT = 38;
  const padB = 48;
  const zeroY = padT + (h - padT - padB) * 0.5;
  const maxAbs = Math.max(1.5, ...items.map((it) => Math.abs(it.value))) * 1.25;
  const halfH = (h - padT - padB) * 0.45;

  // 水平网格与零轴
  ctx.save();
  ctx.strokeStyle = '#E8EEF5';
  ctx.setLineDash([3, 3]);
  for (const frac of [-1, -0.5, 0.5, 1]) {
    const y = zeroY - frac * halfH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = `10px ${YOUYUAN_FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmt(frac * maxAbs, 1), padL - 6, y);
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padL, zeroY);
  ctx.lineTo(w - padR, zeroY);
  ctx.stroke();
  ctx.restore();

  const spanW = w - padL - padR;
  const slotW = spanW / items.length;
  const barW = Math.min(44, slotW * 0.54);

  items.forEach((it, idx) => {
    const cx = padL + slotW * (idx + 0.5);
    const bh = (it.value / maxAbs) * halfH;
    const topY = bh >= 0 ? zeroY - bh : zeroY;
    const rectH = Math.max(2, Math.abs(bh));

    ctx.save();
    ctx.fillStyle = `${it.color}28`;
    ctx.strokeStyle = it.color;
    ctx.lineWidth = it.highlight ? 2.4 : 1.8;
    ctx.fillRect(cx - barW / 2, topY, barW, rectH);
    ctx.strokeRect(cx - barW / 2, topY, barW, rectH);

    // 数值
    ctx.fillStyle = it.color;
    ctx.font = `700 11.5px ${YOUYUAN_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    const valY = bh >= 0 ? topY - 10 : topY + rectH + 12;
    ctx.fillText(fmt(it.value, 2), cx, valY);

    // 底部标签
    ctx.fillStyle = PHYS_COLORS.ink;
    ctx.font = `${it.highlight ? '600' : '500'} 11.5px ${YOUYUAN_FONT_FAMILY}`;
    ctx.fillText(it.label, cx, h - 26);
    ctx.fillStyle = '#64748B';
    ctx.font = `10.5px ${YOUYUAN_FONT_FAMILY}`;
    ctx.fillText(it.sub, cx, h - 11);
    ctx.restore();
  });
}
