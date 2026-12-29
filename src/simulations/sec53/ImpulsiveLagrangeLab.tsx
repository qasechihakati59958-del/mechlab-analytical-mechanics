import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { fmt, solveLinearSystem } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

export const ImpulsiveLagrangeLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [alphaDeg, setAlphaDeg] = useState(90);
  const [impulseAngleDeg, setImpulseAngleDeg] = useState(90);
  const [impulseMag, setImpulseMag] = useState(3.0);
  const [impacted, setImpacted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(0.5);
  const [highlighted, setHighlighted] = useState(false);

  const animRef = useRef({
    t: 0,
    xB: 0,
    yB: 0,
    phi1: Math.PI,
    phi2: Math.PI / 2,
  });
  const [, setTick] = useState(0);

  // 初始几何角度：杆 BA 沿左上方，杆 BC 沿右上方，夹角为 alphaDeg
  const initAngles = useMemo(() => {
    const aRad = (alphaDeg * Math.PI) / 180;
    const phi1 = Math.PI / 2 + aRad / 2; // 从 B 指向 A
    const phi2 = Math.PI / 2 - aRad / 2; // 从 B 指向 C
    return { phi1, phi2 };
  }, [alphaDeg]);

  // 求解精确的 4×4 冲击运动拉格朗日方程 M Δq̇ = Q*
  const solution = useMemo(() => {
    const m = 1.0;
    const l = 1.0;
    const { phi1, phi2 } = initAngles;
    // 冲量方向角相对于杆 BA 的法线或全局坐标：令 0° 沿 +x，90° 沿 +y（当 alpha=90° 时 90° 恰垂直/斜切）
    const iRad = (impulseAngleDeg * Math.PI) / 180;
    const Ix = impulseMag * Math.cos(iRad);
    const Iy = impulseMag * Math.sin(iRad);

    const M = [
      [2 * m, 0, -0.5 * m * l * Math.sin(phi1), -0.5 * m * l * Math.sin(phi2)],
      [0, 2 * m, 0.5 * m * l * Math.cos(phi1), 0.5 * m * l * Math.cos(phi2)],
      [-0.5 * m * l * Math.sin(phi1), 0.5 * m * l * Math.cos(phi1), (m * l * l) / 3, 0],
      [-0.5 * m * l * Math.sin(phi2), 0.5 * m * l * Math.cos(phi2), 0, (m * l * l) / 3],
    ];

    const Qstar = [Ix, Iy, l * (-Ix * Math.sin(phi1) + Iy * Math.cos(phi1)), 0];
    const dqDot = solveLinearSystem(M, Qstar);
    const [vxB, vyB, w1, w2] = dqDot;

    // 各特征点瞬时跃变速度
    const vxA = vxB - l * Math.sin(phi1) * w1;
    const vyA = vyB + l * Math.cos(phi1) * w1;
    const vxC = vxB - l * Math.sin(phi2) * w2;
    const vyC = vyB + l * Math.cos(phi2) * w2;

    return { Ix, Iy, Qstar, vxB, vyB, w1, w2, vxA, vyA, vxC, vyC };
  }, [initAngles, impulseAngleDeg, impulseMag]);

  const computeInitAngles = (deg: number) => {
    const aRad = (deg * Math.PI) / 180;
    return { phi1: Math.PI / 2 + aRad / 2, phi2: Math.PI / 2 - aRad / 2 };
  };

  const resetPose = (deg = alphaDeg, autoPlay = false) => {
    const ang = computeInitAngles(deg);
    animRef.current = {
      t: 0,
      xB: 0,
      yB: 0,
      phi1: ang.phi1,
      phi2: ang.phi2,
    };
    setPlaying(autoPlay);
    setTick((n) => n + 1);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-3-2') return;
    const { params } = activePreset.payload;
    const nextAlpha = typeof params.alphaDeg === 'number' ? params.alphaDeg : alphaDeg;
    if (typeof params.alphaDeg === 'number') setAlphaDeg(nextAlpha);
    if (typeof params.impulseAngleDeg === 'number') setImpulseAngleDeg(params.impulseAngleDeg);
    if (typeof params.impulseMag === 'number') setImpulseMag(params.impulseMag);
    setImpacted(true);
    resetPose(nextAlpha, Boolean(params.trigger ?? true));
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // 冲击后可调倍速短时切向慢动作展示（限于 t <= 0.24 s 保持一阶瞬时跃变物理忠实）
  useEffect(() => {
    if (!playing || !impacted) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * 0.26 * animSpeed;
      last = now;
      const st = animRef.current;
      st.t += dt;
      st.xB += solution.vxB * dt;
      st.yB += solution.vyB * dt;
      st.phi1 += solution.w1 * dt;
      st.phi2 += solution.w2 * dt;
      if (st.t > 0.24) {
        st.t = 0;
        st.xB = 0;
        st.yB = 0;
        st.phi1 = initAngles.phi1;
        st.phi2 = initAngles.phi2;
      }
      setTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, impacted, solution, initAngles, animSpeed]);

  const formulaLatex = useMemo(() => {
    return `\\Delta p_\\alpha = \\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right)_+ - 0 = Q_\\alpha^* \\implies \\dot{x}_B^+ = \\textcolor{#4F6D9A}{${fmt(solution.vxB, 2)}},\\; \\dot{y}_B^+ = \\textcolor{#4F6D9A}{${fmt(solution.vyB, 2)}},\\; \\dot{\\phi}_1^+ = \\textcolor{#D99B26}{${fmt(solution.w1, 2)}},\\; \\dot{\\phi}_2^+ = \\textcolor{#0D9488}{${fmt(solution.w2, 2)}}`;
  }, [solution]);

  return (
    <InteractiveCard
      id="model-5-3-2"
      figureCode="交互 5.3.2"
      title="冲击运动的拉格朗日方程（双铰接细杆广义冲量与瞬时速度跃变）"
      highlighted={highlighted}
      controls={
        <>
          <SliderControl
            label="杆间夹角 α"
            latexLabel="\alpha"
            value={alphaDeg}
            min={35}
            max={160}
            step={5}
            digits={0}
            unit="°"
            accentColor={PHYS_COLORS.blue}
            onChange={(v) => {
              setAlphaDeg(v);
              resetPose(v, false);
            }}
          />
          <SliderControl
            label="冲量方向角"
            latexLabel="\beta"
            value={impulseAngleDeg}
            min={0}
            max={360}
            step={5}
            digits={0}
            unit="°"
            accentColor={PHYS_COLORS.red}
            onChange={(v) => {
              setImpulseAngleDeg(v);
              resetPose(alphaDeg, false);
            }}
          />
          <SliderControl
            label="冲量大小 I"
            latexLabel="I"
            value={impulseMag}
            min={0.5}
            max={5.0}
            step={0.1}
            digits={1}
            unit="N·s"
            accentColor={PHYS_COLORS.amber}
            onChange={(v) => {
              setImpulseMag(v);
              resetPose(alphaDeg, false);
            }}
          />
          <button
            type="button"
            onClick={() => {
              setImpacted(true);
              resetPose(alphaDeg, true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E11D48]/50 bg-[#FFF1F2] px-2.5 py-1 text-[12px] font-medium text-[#BE123C] transition-colors hover:bg-[#FFE4E6] cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>施加瞬时冲击</span>
          </button>
          <PlayControls
            playing={playing}
            onTogglePlay={() => {
              setImpacted(true);
              setPlaying((p) => !p);
            }}
            onReset={() => resetPose(alphaDeg, false)}
            playLabel="慢动作"
            pauseLabel="定格 t=0⁺"
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
            speedOptions={[0.1, 0.25, 0.5, 1]}
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* 左图：双铰接细杆 + 瞬时速度矢量场 */}
        <div className="md:col-span-7">
          <Canvas2D
            height={285}
            title="光滑水平面双铰接细杆 AB–BC 冲击前后瞬时速度场分布"
            deps={[alphaDeg, impulseAngleDeg, impulseMag, impacted, animRef.current.t]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              // 极浅网格背景
              ctx.save();
              ctx.strokeStyle = '#EEF2F7';
              ctx.lineWidth = 1;
              for (let x = 24; x < w; x += 32) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
              }
              for (let y = 24; y < h; y += 32) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
              }
              ctx.restore();

              const scale = 82;
              const cx = w * 0.5;
              const cy = h * 0.64;
              const toPx = (x: number, y: number): [number, number] => [cx + x * scale, cy - y * scale];

              // 初始静止残影（t = 0⁻）
              const [b0x, b0y] = toPx(0, 0);
              const [a0x, a0y] = toPx(Math.cos(initAngles.phi1), Math.sin(initAngles.phi1));
              const [c0x, c0y] = toPx(Math.cos(initAngles.phi2), Math.sin(initAngles.phi2));

              ctx.save();
              ctx.strokeStyle = '#CBD5E1';
              ctx.setLineDash([4, 4]);
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(a0x, a0y);
              ctx.lineTo(b0x, b0y);
              ctx.lineTo(c0x, c0y);
              ctx.stroke();
              ctx.restore();

              // 当前时刻双杆构型
              const st = animRef.current;
              const [bx, by] = toPx(st.xB, st.yB);
              const [ax, ay] = toPx(st.xB + Math.cos(st.phi1), st.yB + Math.sin(st.phi1));
              const [cx2, cy2] = toPx(st.xB + Math.cos(st.phi2), st.yB + Math.sin(st.phi2));

              ctx.save();
              ctx.lineCap = 'round';
              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();

              ctx.strokeStyle = PHYS_COLORS.teal;
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(cx2, cy2);
              ctx.stroke();
              ctx.restore();

              // 端点 A 处的外加瞬时冲量箭头 I（仅在冲击瞬间 t < 0.04 s 展示，体现瞬时性）
              if (st.t < 0.04) {
                const iLenRaw = Math.hypot(solution.Ix, solution.Iy) * 14;
                const iScale = iLenRaw > 68 ? 68 / Math.max(1e-6, Math.hypot(solution.Ix, solution.Iy)) : 14;
                drawVectorArrow(
                  ctx,
                  ax - solution.Ix * iScale,
                  ay + solution.Iy * iScale,
                  ax,
                  ay,
                  PHYS_COLORS.red,
                  { label: '冲量 I', lineWidth: 2.6, labelOffset: [-42, -12] }
                );
              }

              // 沿两杆分布的瞬时速度矢量场（金色细箭头，统一按最大速度自适应缩放避免越界裁切）
              if (impacted) {
                const maxSpeed = Math.max(
                  1,
                  Math.hypot(solution.vxA, solution.vyA),
                  Math.hypot(solution.vxC, solution.vyC),
                  Math.hypot(solution.vxB, solution.vyB)
                );
                const vScale = Math.min(14, 72 / maxSpeed);
                for (const frac of [0.25, 0.5, 0.75, 1.0]) {
                  // 杆 AB
                  const px1 = st.xB + frac * Math.cos(st.phi1);
                  const py1 = st.yB + frac * Math.sin(st.phi1);
                  const vx1 = solution.vxB - frac * Math.sin(st.phi1) * solution.w1;
                  const vy1 = solution.vyB + frac * Math.cos(st.phi1) * solution.w1;
                  const [sx1, sy1] = toPx(px1, py1);
                  drawVectorArrow(ctx, sx1, sy1, sx1 + vx1 * vScale, sy1 - vy1 * vScale, PHYS_COLORS.amber, {
                    lineWidth: frac === 1 ? 2.1 : 1.4,
                    headLength: frac === 1 ? 7 : 5,
                    label: frac === 1 ? 'v_A⁺' : undefined,
                  });

                  // 杆 BC
                  const px2 = st.xB + frac * Math.cos(st.phi2);
                  const py2 = st.yB + frac * Math.sin(st.phi2);
                  const vx2 = solution.vxB - frac * Math.sin(st.phi2) * solution.w2;
                  const vy2 = solution.vyB + frac * Math.cos(st.phi2) * solution.w2;
                  const [sx2, sy2] = toPx(px2, py2);
                  drawVectorArrow(ctx, sx2, sy2, sx2 + vx2 * vScale, sy2 - vy2 * vScale, PHYS_COLORS.amber, {
                    lineWidth: frac === 1 ? 2.1 : 1.4,
                    headLength: frac === 1 ? 7 : 5,
                    label: frac === 1 ? 'v_C⁺' : undefined,
                  });
                }

                // 铰链 B 速度
                drawVectorArrow(
                  ctx,
                  bx,
                  by,
                  bx + solution.vxB * vScale,
                  by - solution.vyB * vScale,
                  PHYS_COLORS.ink,
                  { lineWidth: 2, label: 'v_B⁺', labelOffset: [8, 12] }
                );
              }

              // 标注 A, B, C 节点（错开杆身与速度箭头）
              [
                { p: [ax, ay], name: 'A', dx: -16, dy: -6 },
                { p: [bx, by], name: 'B', dx: -16, dy: 14 },
                { p: [cx2, cy2], name: 'C', dx: 12, dy: -6 },
              ].forEach(({ p, name, dx, dy }) => {
                ctx.save();
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.font = `700 11.5px ${YOUYUAN_FONT_FAMILY}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.lineJoin = 'round';
                ctx.lineWidth = 3.2;
                ctx.strokeStyle = 'rgba(250, 251, 253, 0.92)';
                ctx.strokeText(name, p[0] + dx, p[1] + dy);
                ctx.fillStyle = PHYS_COLORS.ink;
                ctx.fillText(name, p[0] + dx, p[1] + dy);
                ctx.restore();
              });
            }}
          />
        </div>

        {/* 右图：广义冲量 Q* 与广义速度跃变对比 */}
        <div className="md:col-span-5">
          <Canvas2D
            height={285}
            title="广义速度瞬时跃变（杆 BC 无外冲量却因铰链耦合转动）"
            deps={[solution]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              const items = [
                { label: 'v_Bx⁺', val: solution.vxB, color: PHYS_COLORS.blue },
                { label: 'v_By⁺', val: solution.vyB, color: PHYS_COLORS.blue },
                { label: 'ω₁⁺ (AB)', val: solution.w1, color: PHYS_COLORS.amber },
                { label: 'ω₂⁺ (BC)', val: solution.w2, color: PHYS_COLORS.teal },
              ];

              const padL = 40;
              const padR = 16;
              const padT = 40;
              const padB = 46;
              const zeroY = padT + (h - padT - padB) * 0.5;
              const maxAbs = Math.max(2.5, ...items.map((i) => Math.abs(i.val))) * 1.25;
              const halfH = (h - padT - padB) * 0.44;

              ctx.save();
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(padL, zeroY);
              ctx.lineTo(w - padR, zeroY);
              ctx.stroke();
              ctx.restore();

              const slotW = (w - padL - padR) / items.length;
              const barW = Math.min(40, slotW * 0.56);

              items.forEach((it, idx) => {
                const cx = padL + slotW * (idx + 0.5);
                const bh = (it.val / maxAbs) * halfH;
                const yTop = bh >= 0 ? zeroY - bh : zeroY;
                const rectH = Math.max(2, Math.abs(bh));

                ctx.save();
                ctx.fillStyle = `${it.color}28`;
                ctx.strokeStyle = it.color;
                ctx.lineWidth = 2;
                ctx.fillRect(cx - barW / 2, yTop, barW, rectH);
                ctx.strokeRect(cx - barW / 2, yTop, barW, rectH);

                ctx.fillStyle = it.color;
                ctx.font = `700 11px ${YOUYUAN_FONT_FAMILY}`;
                ctx.textAlign = 'center';
                ctx.fillText(fmt(it.val, 2), cx, bh >= 0 ? yTop - 8 : yTop + rectH + 12);

                ctx.fillStyle = PHYS_COLORS.ink;
                ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
                ctx.fillText(it.label, cx, h - 18);
                ctx.restore();
              });
            }}
          />
        </div>
      </div>
    </InteractiveCard>
  );
};
