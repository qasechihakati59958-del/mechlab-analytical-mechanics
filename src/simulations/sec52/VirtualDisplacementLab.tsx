import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Snowflake, Play } from 'lucide-react';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type TabKey = 'wedge' | 'rod';

const G = 9.8;

export const VirtualDisplacementLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<TabKey>('wedge');
  const [highlighted, setHighlighted] = useState(false);

  // 共享冻结时间控制（δt = 0）、虚位移滑块 δs 与演化倍速
  const [frozen, setFrozen] = useState(true);
  const [deltaS, setDeltaS] = useState(0.75);
  const [animSpeed, setAnimSpeed] = useState(1);

  // Tab 1: 平动光滑斜面
  const [alphaDeg, setAlphaDeg] = useState(35);
  const [uVel, setUVel] = useState(1.5);
  const stateRef = useRef({ t: 0.45, s: 0.85, rBead: 1.15, rodAngle: 0.55 });
  const [, setTick] = useState(0);

  // Tab 2: 匀速转动光滑直杆
  const [omega, setOmega] = useState(1.4);

  const reset = () => {
    stateRef.current = { t: 0.45, s: 0.85, rBead: 1.15, rodAngle: 0.55 };
    setDeltaS(0.75);
    setTick((n) => n + 1);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-2-1') return;
    const { tab: targetTab, params } = activePreset.payload;
    if (targetTab) setTab(targetTab as TabKey);
    if (typeof params.alphaDeg === 'number') setAlphaDeg(params.alphaDeg);
    if (typeof params.uVel === 'number') setUVel(params.uVel);
    if (typeof params.omega === 'number') setOmega(params.omega);
    if (typeof params.deltaS === 'number') setDeltaS(params.deltaS);
    if (typeof params.frozen === 'boolean') setFrozen(params.frozen);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
  }, [activePreset]);

  useEffect(() => {
    if (frozen) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * animSpeed;
      last = now;
      const st = stateRef.current;
      st.t += dt;
      if (tab === 'wedge') {
        const aRad = (alphaDeg * Math.PI) / 180;
        st.s += (0.85 + 0.55 * G * Math.sin(aRad) * (st.t % 1.6)) * dt * 0.65;
        if (st.s > 2.2) {
          st.s = 0.35;
          st.t = 0;
        }
      } else {
        st.rodAngle += omega * dt;
        // 光滑旋转直杆上小珠 r(t) 离心滑出：r̈ = ω² r
        st.rBead += 0.55 * omega * st.rBead * dt;
        if (st.rBead > 2.05) {
          st.rBead = 0.65;
        }
      }
      setTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [frozen, tab, alphaDeg, uVel, omega, animSpeed]);

  // 计算当前实位移 dr、虚位移 δr、约束反力 N 及其所做实功与虚功
  const physics = useMemo(() => {
    const dtSample = 0.25;
    if (tab === 'wedge') {
      const a = (alphaDeg * Math.PI) / 180;
      const tx = Math.cos(a);
      const ty = -Math.sin(a); // 沿斜面向下切向量
      const nx = Math.sin(a);
      const ny = Math.cos(a); // 斜面外法向（支持力方向）
      const Nmag = G * Math.cos(a); // 质量 m=1，匀速平移斜面支持力 N = mg cosα

      const dsReal = 0.85 * dtSample + 0.5 * G * Math.sin(a) * dtSample * dtSample * 0.5;
      const drx = uVel * dtSample + dsReal * tx;
      const dry = dsReal * ty;

      const dRxVirt = deltaS * tx;
      const dRyVirt = deltaS * ty;

      const realWork = Nmag * (nx * drx + ny * dry); // = N * u * sinα * dt ≠ 0
      const virtWork = Nmag * (nx * dRxVirt + ny * dRyVirt); // ≡ 0

      return { Nmag, nx, ny, drx, dry, dRxVirt, dRyVirt, realWork, virtWork };
    } else {
      const th = stateRef.current.rodAngle;
      const r = stateRef.current.rBead;
      const erx = Math.cos(th);
      const ery = Math.sin(th);
      const ethx = -Math.sin(th);
      const ethy = Math.cos(th);
      const vRad = 0.65 * Math.max(0.4, Math.abs(omega)) * r;
      // 科里奥利法向约束反力 N = 2 m ω ṙ（沿 e_θ 方向）
      const Nmag = 2 * omega * vRad;

      const drx = (vRad * erx + r * omega * ethx) * dtSample;
      const dry = (vRad * ery + r * omega * ethy) * dtSample;

      const dRxVirt = deltaS * erx;
      const dRyVirt = deltaS * ery;

      const realWork = Nmag * (ethx * drx + ethy * dry); // = N * r * ω * dt ≠ 0
      const virtWork = Nmag * (ethx * dRxVirt + ethy * dRyVirt); // ≡ 0

      return { Nmag, nx: ethx, ny: ethy, drx, dry, dRxVirt, dRyVirt, realWork, virtWork };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, alphaDeg, uVel, omega, deltaS, stateRef.current.t, stateRef.current.rodAngle]);

  const formulaLatex = useMemo(() => {
    return `\\textcolor{#E11D48}{\\mathbf{N}\\cdot d\\mathbf{r} = ${fmt(physics.realWork, 2)}\\,\\text{J}} ${
      Math.abs(physics.realWork) > 0.01 ? '\\neq 0' : '= 0'
    }, \\qquad \\textcolor{#D99B26}{\\mathbf{N}\\cdot \\delta\\mathbf{r} \\equiv 0.00\\,\\text{J}} \\quad (\\delta t = 0,\\; \\mathbf{N}\\perp\\delta\\mathbf{r})`;
  }, [physics.realWork]);

  return (
    <InteractiveCard
      id="model-5-2-1"
      figureCode="交互 5.2.1"
      title="实位移 dr 与虚位移 δr 的本质区分（理想约束实功 ≠ 0，虚功 ≡ 0）"
      highlighted={highlighted}
      tabs={[
        { id: 'wedge', label: '平动光滑斜面' },
        { id: 'rod', label: '匀速转动光滑直杆' },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as TabKey)}
      controls={
        <>
          <button
            type="button"
            onClick={() => setFrozen((f) => !f)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
              frozen
                ? 'border-[#4F6D9A] bg-[#4F6D9A]/10 text-[#2E486E]'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]'
            }`}
          >
            {frozen ? <Play className="h-3.5 w-3.5" /> : <Snowflake className="h-3.5 w-3.5 text-[#4F6D9A]" />}
            <span>{frozen ? '恢复真实运动' : '冻结当前时刻 (δt = 0)'}</span>
          </button>

          <SliderControl
            label="虚位移 δs"
            latexLabel="\delta s"
            value={deltaS}
            min={-1.0}
            max={1.0}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.amber}
            onChange={setDeltaS}
          />

          {tab === 'wedge' ? (
            <>
              <SliderControl
                label="斜面平动速 u"
                latexLabel="u"
                value={uVel}
                min={0}
                max={2.6}
                step={0.1}
                digits={1}
                unit="m/s"
                accentColor={PHYS_COLORS.blue}
                onChange={setUVel}
              />
              <SliderControl
                label="倾角 α"
                latexLabel="\alpha"
                value={alphaDeg}
                min={20}
                max={55}
                step={1}
                digits={0}
                unit="°"
                onChange={setAlphaDeg}
              />
            </>
          ) : (
            <SliderControl
              label="直杆角速度 ω"
              latexLabel="\omega"
              value={omega}
              min={0}
              max={2.5}
              step={0.1}
              digits={1}
              unit="rad/s"
              accentColor={PHYS_COLORS.blue}
              onChange={setOmega}
            />
          )}

          <PlayControls
            playing={!frozen}
            onTogglePlay={() => setFrozen((f) => !f)}
            onReset={reset}
            playLabel="演化"
            pauseLabel="冻结"
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      }
      legend={[
        { color: PHYS_COLORS.blue, label: '实位移 dr（含约束牵连运动）' },
        { color: PHYS_COLORS.amber, label: '虚位移 δr（冻结时间 δt=0，沿瞬时切向）' },
        { color: PHYS_COLORS.red, label: '理想约束反力 N（严格垂直于 δr）' },
      ]}
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* 左图：物理装置 + 三色箭头叠加 */}
        <div className="md:col-span-7">
          <Canvas2D
            height={295}
            title={
              frozen
                ? '已冻结时刻 t（δt = 0）：拖动 δs 观察虚位移与约束反力正交'
                : '真实运动中（可随时点击“冻结时刻”进行虚位移检验）'
            }
            deps={[tab, frozen, deltaS, alphaDeg, uVel, omega, stateRef.current.t, stateRef.current.rodAngle]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              if (tab === 'wedge') {
                const a = (alphaDeg * Math.PI) / 180;
                const groundY = h - 42;
                const wedgeW = Math.min(w * 0.44, 195);
                const wedgeH = wedgeW * Math.tan(a);
                const baseShift = ((stateRef.current.t * uVel * 28) % 60) - 18;
                const wx0 = w * 0.24 + baseShift;
                const dtShiftPx = uVel * 26; // t + dt 时刻斜面虚影位移

                // 地面基线
                ctx.save();
                ctx.strokeStyle = '#CBD5E1';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(20, groundY);
                ctx.lineTo(w - 20, groundY);
                ctx.stroke();
                ctx.restore();

                // t + dt 时刻的斜面虚影（揭示实位移为何离开当前斜面！）
                if (uVel > 0.05) {
                  ctx.save();
                  ctx.strokeStyle = '#94A3B8';
                  ctx.setLineDash([4, 4]);
                  ctx.lineWidth = 1.2;
                  ctx.beginPath();
                  ctx.moveTo(wx0 + dtShiftPx, groundY);
                  ctx.lineTo(wx0 + dtShiftPx, groundY - wedgeH);
                  ctx.lineTo(wx0 + dtShiftPx + wedgeW, groundY);
                  ctx.closePath();
                  ctx.stroke();
                  ctx.fillStyle = '#94A3B8';
                  ctx.font = '10.5px "Inter", "Noto Sans SC", sans-serif';
                  ctx.fillText('t + dt 时刻斜面位置', wx0 + dtShiftPx + wedgeW - 92, groundY + 16);
                  ctx.restore();
                }

                // 当前时刻 t 的斜面实体
                ctx.save();
                ctx.fillStyle = 'rgba(79, 109, 154, 0.12)';
                ctx.strokeStyle = PHYS_COLORS.blue;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(wx0, groundY);
                ctx.lineTo(wx0, groundY - wedgeH);
                ctx.lineTo(wx0 + wedgeW, groundY);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();

                // 滑块位置
                const frac = Math.min(0.75, Math.max(0.22, stateRef.current.s / 2.6));
                const bx = wx0 + frac * wedgeW;
                const by = groundY - wedgeH + frac * wedgeH;

                // 绘制滑块矩形（沿斜面旋转）
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(a);
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 1.8;
                ctx.fillRect(-11, -15, 22, 15);
                ctx.strokeRect(-11, -15, 22, 15);
                ctx.restore();

                // 滑块质心近似参考点（置于斜面接触中心偏上）
                const cx = bx + Math.sin(a) * 7;
                const cy = by - Math.cos(a) * 7;

                // 1. 理想约束反力 N（珊瑚红，严格垂直于斜面）
                const nPx = 74;
                drawVectorArrow(
                  ctx,
                  cx,
                  cy,
                  cx + Math.sin(a) * nPx,
                  cy - Math.cos(a) * nPx,
                  PHYS_COLORS.red,
                  { label: 'N (约束反力)', lineWidth: 2.4, labelOffset: [6, -4] }
                );

                // 2. 虚位移 δr（琥珀金，严格沿冻结斜面切向）
                const vScale = 82;
                drawVectorArrow(
                  ctx,
                  cx,
                  cy,
                  cx + physics.dRxVirt * vScale,
                  cy - physics.dRyVirt * vScale,
                  PHYS_COLORS.amber,
                  { label: 'δr (虚位移)', lineWidth: 2.6, labelOffset: [8, 12] }
                );

                // 3. 实位移 dr（板岩蓝，斜向指向 t+dt 斜面！）
                const rScale = 95;
                drawVectorArrow(
                  ctx,
                  cx,
                  cy,
                  cx + physics.drx * rScale,
                  cy - physics.dry * rScale,
                  PHYS_COLORS.blue,
                  { label: 'dr (实位移)', lineWidth: 2.4, labelOffset: [8, -6] }
                );

                // 直角符号标出 N ⊥ δr
                const sign = deltaS >= 0 ? 1 : -1;
                const sz = 10;
                const tx = Math.cos(a) * sign;
                const ty = Math.sin(a) * sign;
                const nx = Math.sin(a);
                const ny = -Math.cos(a);
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.amber;
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(cx + tx * sz, cy + ty * sz);
                ctx.lineTo(cx + (tx + nx) * sz, cy + (ty + ny) * sz);
                ctx.lineTo(cx + nx * sz, cy + ny * sz);
                ctx.stroke();
                ctx.restore();
              } else {
                // Tab 2: 匀速转动光滑直杆上的小珠
                const ox = w * 0.42;
                const oy = h * 0.56;
                const scale = 68;
                const th = stateRef.current.rodAngle;
                const r = stateRef.current.rBead;
                const thNext = th + omega * 0.25;

                // t + dt 时刻直杆虚影
                if (omega > 0.02) {
                  ctx.save();
                  ctx.strokeStyle = '#94A3B8';
                  ctx.setLineDash([4, 4]);
                  ctx.lineWidth = 1.4;
                  ctx.beginPath();
                  ctx.moveTo(ox, oy);
                  ctx.lineTo(ox + Math.cos(thNext) * 2.35 * scale, oy - Math.sin(thNext) * 2.35 * scale);
                  ctx.stroke();
                  ctx.restore();
                }

                // 当前时刻 t 的直杆
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(ox + Math.cos(th) * 2.35 * scale, oy - Math.sin(th) * 2.35 * scale);
                ctx.stroke();

                ctx.fillStyle = PHYS_COLORS.blue;
                ctx.beginPath();
                ctx.arc(ox, oy, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                const bx = ox + Math.cos(th) * r * scale;
                const by = oy - Math.sin(th) * r * scale;

                // 约束反力 N（垂直于杆，沿 e_θ 方向）
                const nScale = Math.min(82, Math.max(28, Math.abs(physics.Nmag) * 22));
                drawVectorArrow(
                  ctx,
                  bx,
                  by,
                  bx + physics.nx * nScale,
                  by - physics.ny * nScale,
                  PHYS_COLORS.red,
                  { label: 'N', lineWidth: 2.4 }
                );

                // 虚位移 δr（严格沿冻结直杆径向）
                drawVectorArrow(
                  ctx,
                  bx,
                  by,
                  bx + physics.dRxVirt * 74,
                  by - physics.dRyVirt * 74,
                  PHYS_COLORS.amber,
                  { label: 'δr', lineWidth: 2.5 }
                );

                // 实位移 dr（含旋转牵连位移，斜离冻结直杆）
                drawVectorArrow(
                  ctx,
                  bx,
                  by,
                  bx + physics.drx * 86,
                  by - physics.dry * 86,
                  PHYS_COLORS.blue,
                  { label: 'dr', lineWidth: 2.4 }
                );

                ctx.save();
                ctx.fillStyle = PHYS_COLORS.ink;
                ctx.beginPath();
                ctx.arc(bx, by, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.restore();
              }
            }}
          />
        </div>

        {/* 右图：实功 vs 虚功实时对比柱状图 */}
        <div className="md:col-span-5">
          <Canvas2D
            height={295}
            title="约束反力做功实时对比：实功 vs 虚功"
            deps={[physics.realWork, physics.virtWork, uVel, omega, deltaS]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              const padL = 48;
              const padR = 24;
              const padT = 46;
              const padB = 52;
              const plotH = h - padT - padB;
              const zeroY = padT + plotH * 0.72;
              const maxVal = Math.max(4.5, Math.abs(physics.realWork) * 1.25);
              const pxPerUnit = (zeroY - padT - 12) / maxVal;

              // 虚线水平参考网格
              ctx.save();
              ctx.strokeStyle = '#E8EEF5';
              ctx.setLineDash([3, 3]);
              for (const v of [0, 1, 2, 3, 4]) {
                if (v > maxVal) continue;
                const y = zeroY - v * pxPerUnit;
                ctx.beginPath();
                ctx.moveTo(padL, y);
                ctx.lineTo(w - padR, y);
                ctx.stroke();
                ctx.fillStyle = '#94A3B8';
                ctx.font = '10.5px "Inter", sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText(v.toFixed(0), padL - 8, y);
              }
              ctx.restore();

              // 零轴
              ctx.save();
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(padL, zeroY);
              ctx.lineTo(w - padR, zeroY);
              ctx.stroke();
              ctx.restore();

              const col1X = padL + (w - padL - padR) * 0.27;
              const col2X = padL + (w - padL - padR) * 0.73;
              const barW = 54;

              // 柱 1：实功 N · dr
              const realH = Math.min(zeroY - padT, Math.abs(physics.realWork) * pxPerUnit);
              ctx.save();
              ctx.fillStyle = Math.abs(physics.realWork) > 0.01 ? 'rgba(225, 29, 72, 0.22)' : 'rgba(13, 148, 136, 0.2)';
              ctx.strokeStyle = Math.abs(physics.realWork) > 0.01 ? PHYS_COLORS.red : PHYS_COLORS.teal;
              ctx.lineWidth = 2;
              ctx.fillRect(col1X - barW / 2, zeroY - realH, barW, Math.max(realH, 2));
              ctx.strokeRect(col1X - barW / 2, zeroY - realH, barW, Math.max(realH, 2));

              ctx.fillStyle = Math.abs(physics.realWork) > 0.01 ? PHYS_COLORS.red : PHYS_COLORS.teal;
              ctx.font = '600 12.5px "Inter", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`${fmt(physics.realWork, 2)} J`, col1X, zeroY - realH - 12);

              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.font = '600 12px "Inter", "Noto Sans SC", sans-serif';
              ctx.fillText('约束力实功', col1X, zeroY + 18);
              ctx.fillStyle = '#64748B';
              ctx.font = 'italic 11.5px Georgia, serif';
              ctx.fillText('N · dr', col1X, zeroY + 34);
              ctx.restore();

              // 柱 2：虚功 N · δr ≡ 0
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.amber;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(col2X - barW / 2, zeroY);
              ctx.lineTo(col2X + barW / 2, zeroY);
              ctx.stroke();

              ctx.fillStyle = PHYS_COLORS.teal;
              ctx.font = '600 12.5px "Inter", monospace';
              ctx.textAlign = 'center';
              ctx.fillText('0.000 J (恒为零)', col2X, zeroY - 14);

              ctx.fillStyle = PHYS_COLORS.ink;
              ctx.font = '600 12px "Inter", "Noto Sans SC", sans-serif';
              ctx.fillText('约束力虚功', col2X, zeroY + 18);
              ctx.fillStyle = '#64748B';
              ctx.font = 'italic 11.5px Georgia, serif';
              ctx.fillText('N · δr ≡ 0', col2X, zeroY + 34);
              ctx.restore();
            }}
          />
        </div>
      </div>
    </InteractiveCard>
  );
};
