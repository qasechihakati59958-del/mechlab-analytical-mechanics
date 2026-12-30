import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  YOUYUAN_FONT_FAMILY,
  createPlotTransform,
  drawAcademicAxes,
  drawVectorArrow,
} from '../../components/interactive/Canvas2D';
import { yoshida4Step1D } from '../../physics/symplectic';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type PhaseTab = 'pendulum' | 'harmonic' | 'duffing';

interface TrackedParticle {
  q: number;
  p: number;
  E0: number;
  color: string;
  trail: { q: number; p: number }[];
}

const PARTICLE_PALETTE = [PHYS_COLORS.amber, PHYS_COLORS.teal, PHYS_COLORS.red, PHYS_COLORS.blue];

const getPhaseSystem = (t: PhaseTab) => {
  if (t === 'pendulum') {
    return {
      V: (q: number) => 1 - Math.cos(q),
      dVdq: (q: number) => Math.sin(q),
      dTdp: (p: number) => p,
      H: (q: number, p: number) => 0.5 * p * p + (1 - Math.cos(q)),
      qMin: -Math.PI * 2,
      qMax: Math.PI * 2,
      pMin: -3.2,
      pMax: 3.2,
      vMin: -0.2,
      vMax: 3.8,
      sepE: 2.0,
      defaultQ0: 1.65,
      defaultP0: 0.5,
    };
  }
  if (t === 'harmonic') {
    return {
      V: (q: number) => 0.5 * q * q,
      dVdq: (q: number) => q,
      dTdp: (p: number) => p,
      H: (q: number, p: number) => 0.5 * p * p + 0.5 * q * q,
      qMin: -3.0,
      qMax: 3.0,
      pMin: -3.0,
      pMax: 3.0,
      vMin: -0.2,
      vMax: 4.2,
      sepE: null as number | null,
      defaultQ0: 1.5,
      defaultP0: 0.8,
    };
  }
  return {
    V: (q: number) => -0.5 * q * q + 0.25 * q * q * q * q,
    dVdq: (q: number) => -q + q * q * q,
    dTdp: (p: number) => p,
    H: (q: number, p: number) => 0.5 * p * p - 0.5 * q * q + 0.25 * q * q * q * q,
    qMin: -2.2,
    qMax: 2.2,
    pMin: -2.0,
    pMax: 2.0,
    vMin: -0.45,
    vMax: 1.5,
    sepE: 0.0,
    defaultQ0: 1.15,
    defaultP0: 0.45,
  };
};

export const PhaseSpaceFlowLab: React.FC<{ activePreset: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [tab, setTab] = useState<PhaseTab>('pendulum');
  const [q0, setQ0] = useState(1.65);
  const [p0, setP0] = useState(0.5);
  const [playing, setPlaying] = useState(true);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [highlighted, setHighlighted] = useState(false);

  const system = useMemo(() => getPhaseSystem(tab), [tab]);

  const initialSys = getPhaseSystem('pendulum');
  const systemRef = useRef(initialSys);
  const tabRef = useRef<PhaseTab>('pendulum');
  const particlesRef = useRef<TrackedParticle[]>([
    {
      q: 1.65,
      p: 0.5,
      E0: initialSys.H(1.65, 0.5),
      color: PHYS_COLORS.amber,
      trail: [{ q: 1.65, p: 0.5 }],
    },
  ]);
  const colorIdxRef = useRef(1);
  const [tick, setTick] = useState(0);

  const resetParticles = (nq = q0, np = p0, sys = systemRef.current) => {
    const E0 = sys.H(nq, np);
    particlesRef.current = [
      { q: nq, p: np, E0, color: PHYS_COLORS.amber, trail: [{ q: nq, p: np }] },
    ];
    colorIdxRef.current = 1;
    setTick((n) => (n + 1) % 10000);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-5-2') return;
    const { tab: targetTab, params } = activePreset.payload;
    const resolvedTab = (targetTab as PhaseTab) || tabRef.current;
    const nextSys = getPhaseSystem(resolvedTab);
    tabRef.current = resolvedTab;
    systemRef.current = nextSys;
    if (targetTab) setTab(resolvedTab);
    const nq = typeof params.q0 === 'number' ? params.q0 : nextSys.defaultQ0;
    const np = typeof params.p0 === 'number' ? params.p0 : nextSys.defaultP0;
    setQ0(nq);
    setP0(np);
    resetParticles(nq, np, nextSys);
    setPlaying(true);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  // 四阶 Yoshida 辛积分动画循环（长期严格保能量）
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.035) * animSpeed;
      last = now;
      const sub = 6;
      const h = dt / sub;
      const sys = systemRef.current;
      const curTab = tabRef.current;

      for (const pt of particlesRef.current) {
        for (let s = 0; s < sub; s++) {
          const next = yoshida4Step1D(sys.dVdq, sys.dTdp, pt.q, pt.p, h);
          pt.q = next.q;
          pt.p = next.p;
        }
        if (curTab === 'pendulum') {
          if (pt.q > Math.PI * 2) {
            pt.q -= 4 * Math.PI;
          } else if (pt.q < -Math.PI * 2) {
            pt.q += 4 * Math.PI;
          }
        }
        pt.trail.push({ q: pt.q, p: pt.p });
        if (pt.trail.length > 340) pt.trail.shift();
      }
      setTick((n) => (n + 1) % 10000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, animSpeed]);

  const primary = particlesRef.current[0] ?? { q: q0, p: p0, E0: system.H(q0, p0), color: PHYS_COLORS.amber };
  const curE = system.H(primary.q, primary.p);
  const energyDrift = Math.abs(curE - primary.E0);

  const handlePhaseClick = (
    _nx: number,
    _ny: number,
    px: number,
    py: number,
    w: number,
    h: number
  ) => {
    const tf = createPlotTransform(w, h, {
      xMin: system.qMin,
      xMax: system.qMax,
      yMin: system.pMin,
      yMax: system.pMax,
    });
    const clickQ = tf.fromX(px);
    const clickP = tf.fromY(py);
    if (clickQ < system.qMin || clickQ > system.qMax || clickP < system.pMin || clickP > system.pMax) {
      return;
    }
    const E0 = system.H(clickQ, clickP);
    const color = PARTICLE_PALETTE[colorIdxRef.current % PARTICLE_PALETTE.length];
    colorIdxRef.current += 1;
    const newPt: TrackedParticle = { q: clickQ, p: clickP, E0, color, trail: [{ q: clickQ, p: clickP }] };
    // 新点击投放的相点提升为主相点，实时联动左侧物理空间、V(q) 能量线与顶部公式栏
    particlesRef.current = [newPt, ...particlesRef.current.slice(0, 5)];
    setTick((n) => (n + 1) % 10000);
  };

  const formulaLatex = `\\dot{q} = \\frac{\\partial H}{\\partial p} = \\textcolor{#4F6D9A}{${fmt(system.dTdp(primary.p), 2)}}, \\quad \\dot{p} = -\\frac{\\partial H}{\\partial q} = \\textcolor{#0D9488}{${fmt(-system.dVdq(primary.q), 2)}}, \\quad H = \\textcolor{#D99B26}{${fmt(curE, 4)}}, \\quad |\\Delta H|_{\\text{Yoshida}} = \\textcolor{#0D9488}{${energyDrift.toExponential(1)}}`;

  return (
    <InteractiveCard
      id="model-5-5-2"
      figureCode="交互 5.5.2"
      title="哈密顿正则方程与相空间流场（四阶 Yoshida 辛积分，点击相图投放新相点）"
      highlighted={highlighted}
      tabs={[
        { id: 'pendulum', label: '单摆相空间（振动 / 分界线 / 转动）' },
        { id: 'harmonic', label: '简谐振子' },
        { id: 'duffing', label: '双势阱（Duffing 同宿分界线）' },
      ]}
      activeTab={tab}
      onTabChange={(id) => {
        const next = id as PhaseTab;
        const nextSys = getPhaseSystem(next);
        tabRef.current = next;
        systemRef.current = nextSys;
        setTab(next);
        setQ0(nextSys.defaultQ0);
        setP0(nextSys.defaultP0);
        resetParticles(nextSys.defaultQ0, nextSys.defaultP0, nextSys);
      }}
      controls={
        <>
          <SliderControl
            label="初位 q₀"
            latexLabel="q_0"
            value={q0}
            min={Number((system.qMin * 0.7).toFixed(1))}
            max={Number((system.qMax * 0.7).toFixed(1))}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.blue}
            onChange={(v) => {
              setQ0(v);
              resetParticles(v, p0);
            }}
          />
          <SliderControl
            label="初动量 p₀"
            latexLabel="p_0"
            value={p0}
            min={Number((system.pMin * 0.85).toFixed(1))}
            max={Number((system.pMax * 0.85).toFixed(1))}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.amber}
            onChange={(v) => {
              setP0(v);
              resetParticles(q0, v);
            }}
          />
          <PlayControls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            onReset={() => resetParticles(q0, p0)}
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* 左栏：物理实景 + 势能曲线 V(q) 与总能水平线 E */}
        <div className="space-y-3 md:col-span-5">
          <Canvas2D
            height={135}
            title="物理空间实时状态（追踪当前选中相点）"
            deps={[tab, tick]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = PHYS_COLORS.bg;
              ctx.fillRect(0, 0, w, h);

              if (tab === 'pendulum') {
                const ox = w * 0.5;
                const oy = 56;
                const L = 48;
                const bx = ox + L * Math.sin(primary.q);
                const by = oy + L * Math.cos(primary.q);

                ctx.save();
                ctx.strokeStyle = '#E2E8F0';
                ctx.setLineDash([3, 3]);
                ctx.beginPath();
                ctx.arc(ox, oy, L, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.strokeStyle = PHYS_COLORS.ink;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(bx, by);
                ctx.stroke();

                ctx.fillStyle = primary.color;
                ctx.beginPath();
                ctx.arc(bx, by, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                ctx.restore();
              } else {
                const cy = h * 0.56;
                const xScale = Math.min(w * 0.14, (w * 0.5 - 30) / Math.max(2.2, system.qMax));
                const px = Math.max(24, Math.min(w - 24, w * 0.5 + primary.q * xScale));
                ctx.save();
                ctx.strokeStyle = '#CBD5E1';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(24, cy);
                ctx.lineTo(w - 24, cy);
                ctx.stroke();

                // 平衡点标线
                const eqs = tab === 'duffing' ? [-1, 0, 1] : [0];
                eqs.forEach((eq) => {
                  const ex = w * 0.5 + eq * xScale;
                  ctx.fillStyle = tab === 'duffing' && eq === 0 ? PHYS_COLORS.red : PHYS_COLORS.teal;
                  ctx.beginPath();
                  ctx.arc(ex, cy, 3.5, 0, Math.PI * 2);
                  ctx.fill();
                });

                ctx.fillStyle = primary.color;
                ctx.beginPath();
                ctx.arc(px, cy, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.restore();
              }
            }}
          />

          <Canvas2D
            height={175}
            title="势能曲线 V(q) 与当前总能水平线 E"
            deps={[tab, tick]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: system.qMin, xMax: system.qMax, yMin: system.vMin, yMax: system.vMax },
                { xLabel: 'q', yLabel: 'V(q)' }
              );

              // V(q) 曲线（裁剪到绘图区，避免截平失真）
              ctx.save();
              ctx.beginPath();
              ctx.rect(
                tf.plotLeft,
                tf.plotTop,
                tf.plotRight - tf.plotLeft,
                tf.plotBottom - tf.plotTop
              );
              ctx.clip();

              ctx.strokeStyle = PHYS_COLORS.blue;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              for (let i = 0; i <= 160; i++) {
                const q = system.qMin + ((system.qMax - system.qMin) * i) / 160;
                const val = system.V(q);
                const px = tf.toX(q);
                const py = tf.toY(val);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();

              // 当前总能线 E（若超出上界则标注越界提示而非误导贴顶）
              if (curE <= system.vMax && curE >= system.vMin) {
                ctx.strokeStyle = primary.color;
                ctx.setLineDash([4, 3]);
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(tf.plotLeft, tf.toY(curE));
                ctx.lineTo(tf.plotRight, tf.toY(curE));
                ctx.stroke();
                ctx.setLineDash([]);
              } else {
                const label = `E = ${fmt(curE, 2)} ${curE > system.vMax ? '↑' : '↓'}`;
                ctx.font = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
                const tw = ctx.measureText(label).width;
                const bx = tf.plotRight - tw - 12;
                const by = curE > system.vMax ? tf.plotTop + 13 : tf.plotBottom - 7;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                ctx.fillRect(bx - 3, by - 10, tw + 6, 14);
                ctx.fillStyle = primary.color;
                ctx.fillText(label, bx, by);
              }
              ctx.restore();

              // 粒子当前点
              ctx.save();
              const qVis = Math.max(system.qMin, Math.min(system.qMax, primary.q));
              const vVis = Math.max(system.vMin, Math.min(system.vMax, system.V(qVis)));
              ctx.fillStyle = primary.color;
              ctx.beginPath();
              ctx.arc(tf.toX(qVis), tf.toY(vVis), 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.restore();
            }}
          />
        </div>

        {/* 右栏：可点击投放相点的 2D 相空间流场 (q, p) */}
        <div className="md:col-span-7">
          <Canvas2D
            height={322}
            title="2D 相空间 (q, p) 流场与金色分界线（点击任意处投放相点）"
            cursor="crosshair"
            onPointerDown={handlePhaseClick}
            deps={[tab, tick]}
            draw={(ctx, w, h) => {
              const tf = drawAcademicAxes(
                ctx,
                w,
                h,
                { xMin: system.qMin, xMax: system.qMax, yMin: system.pMin, yMax: system.pMax },
                { xLabel: 'q', yLabel: 'p' }
              );

              // 裁剪矢量场、等能线和演化轨迹到绘图区
              ctx.save();
              ctx.beginPath();
              ctx.rect(
                tf.plotLeft,
                tf.plotTop,
                tf.plotRight - tf.plotLeft,
                tf.plotBottom - tf.plotTop
              );
              ctx.clip();

              // 1. 浅灰相空间矢量场 (q̇, ṗ)：经 tf 线性投影到像素空间，保证在任意纵横比下严格与等能线相切
              const nx = 13;
              const ny = 9;
              const eps = 0.01;
              for (let ix = 0; ix < nx; ix++) {
                for (let iy = 0; iy < ny; iy++) {
                  const q = system.qMin + ((system.qMax - system.qMin) * (ix + 0.5)) / nx;
                  const p = system.pMin + ((system.pMax - system.pMin) * (iy + 0.5)) / ny;
                  const dq = system.dTdp(p);
                  const dp = -system.dVdq(q);
                  const mag = Math.hypot(dq, dp);
                  if (mag < 1e-4) continue;
                  const px = tf.toX(q);
                  const py = tf.toY(p);
                  const vx = tf.toX(q + dq * eps) - px;
                  const vy = tf.toY(p + dp * eps) - py;
                  const vMag = Math.hypot(vx, vy) || 1;
                  const ux = vx / vMag;
                  const uy = vy / vMag;
                  const len = Math.min(13, 5 + mag * 2.5);
                  drawVectorArrow(
                    ctx,
                    px - ux * len * 0.4,
                    py - uy * len * 0.4,
                    px + ux * len * 0.6,
                    py + uy * len * 0.6,
                    '#CBD5E1',
                    { lineWidth: 1.1, headLength: 4 }
                  );
                }
              }

              // 2. 背景等能轨线族（Marching Squares + 鞍点消歧）
              const levels =
                tab === 'pendulum'
                  ? [0.4, 1.1, 1.75, 2.6, 3.5]
                  : tab === 'harmonic'
                    ? [0.35, 1.0, 2.0, 3.3]
                    : [-0.2, -0.1, 0.35, 0.9];

              const gridN = 48;
              const dqStep = (system.qMax - system.qMin) / gridN;
              const dpStep = (system.pMax - system.pMin) / gridN;

              for (const lv of levels) {
                ctx.save();
                ctx.strokeStyle = 'rgba(79, 109, 154, 0.32)';
                ctx.lineWidth = 1.1;
                ctx.beginPath();

                for (let ix = 0; ix < gridN; ix++) {
                  for (let iy = 0; iy < gridN; iy++) {
                    const x0 = system.qMin + ix * dqStep;
                    const x1 = x0 + dqStep;
                    const y0 = system.pMin + iy * dpStep;
                    const y1 = y0 + dpStep;
                    const corners = [
                      [x0, y0, system.H(x0, y0) - lv],
                      [x1, y0, system.H(x1, y0) - lv],
                      [x1, y1, system.H(x1, y1) - lv],
                      [x0, y1, system.H(x0, y1) - lv],
                    ];
                    const pts: [number, number][] = [];
                    for (let e = 0; e < 4; e++) {
                      const a = corners[e];
                      const b = corners[(e + 1) % 4];
                      if ((a[2] <= 0 && b[2] > 0) || (a[2] > 0 && b[2] <= 0)) {
                        const t = a[2] / (a[2] - b[2]);
                        pts.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
                      }
                    }
                    if (pts.length === 2) {
                      ctx.moveTo(tf.toX(pts[0][0]), tf.toY(pts[0][1]));
                      ctx.lineTo(tf.toX(pts[1][0]), tf.toY(pts[1][1]));
                    } else if (pts.length === 4) {
                      const centerVal = system.H(0.5 * (x0 + x1), 0.5 * (y0 + y1)) - lv;
                      const pair03 = (corners[0][2] > 0) !== (centerVal > 0);
                      const [a0, b0, a1, b1] = pair03
                        ? [pts[0], pts[3], pts[1], pts[2]]
                        : [pts[0], pts[1], pts[2], pts[3]];
                      ctx.moveTo(tf.toX(a0[0]), tf.toY(a0[1]));
                      ctx.lineTo(tf.toX(b0[0]), tf.toY(b0[1]));
                      ctx.moveTo(tf.toX(a1[0]), tf.toY(a1[1]));
                      ctx.lineTo(tf.toX(b1[0]), tf.toY(b1[1]));
                    }
                  }
                }
                ctx.stroke();
                ctx.restore();
              }

              // 2b. 精确解析金色分界线（单摆 p = ±2cos(q/2)；Duffing 8 字同宿轨 q=√2 sinθ, p=(√2/2) sin2θ）
              if (tab === 'pendulum' || tab === 'duffing') {
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.amber;
                ctx.lineWidth = 2.4;
                ctx.setLineDash([5, 3]);
                if (tab === 'pendulum') {
                  for (const sgn of [1, -1]) {
                    ctx.beginPath();
                    const steps = 200;
                    for (let i = 0; i <= steps; i++) {
                      const q = system.qMin + ((system.qMax - system.qMin) * i) / steps;
                      const p = sgn * 2 * Math.cos(q / 2);
                      const px = tf.toX(q);
                      const py = tf.toY(p);
                      if (i === 0) ctx.moveTo(px, py);
                      else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                  }
                } else {
                  ctx.beginPath();
                  const steps = 220;
                  for (let i = 0; i <= steps; i++) {
                    const th = (2 * Math.PI * i) / steps;
                    const q = Math.SQRT2 * Math.sin(th);
                    const p = (Math.SQRT2 / 2) * Math.sin(2 * th);
                    const px = tf.toX(q);
                    const py = tf.toY(p);
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                  ctx.closePath();
                  ctx.stroke();
                }
                ctx.setLineDash([]);
                ctx.restore();
              }

              // 3. 不动点标记（中心绿点 / 鞍点红叉）
              const centers = tab === 'duffing' ? [-1, 1] : [0];
              const saddles = tab === 'pendulum' ? [-Math.PI, Math.PI] : tab === 'duffing' ? [0] : [];

              centers.forEach((cq) => {
                ctx.save();
                ctx.fillStyle = PHYS_COLORS.teal;
                ctx.beginPath();
                ctx.arc(tf.toX(cq), tf.toY(0), 4.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              });
              saddles.forEach((sq) => {
                const sx = tf.toX(sq);
                const sy = tf.toY(0);
                ctx.save();
                ctx.strokeStyle = PHYS_COLORS.red;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(sx - 4.5, sy - 4.5);
                ctx.lineTo(sx + 4.5, sy + 4.5);
                ctx.moveTo(sx + 4.5, sy - 4.5);
                ctx.lineTo(sx - 4.5, sy + 4.5);
                ctx.stroke();
                ctx.restore();
              });

              // 4. 全部实时演化相点与辛轨线（先绘历史相点，最后绘主相点使其位于顶层）
              const ordered = [...particlesRef.current].reverse();
              for (const pt of ordered) {
                if (pt.trail.length > 1) {
                  ctx.save();
                  ctx.strokeStyle = pt.color;
                  ctx.lineWidth = pt === primary ? 2.3 : 1.8;
                  ctx.beginPath();
                  pt.trail.forEach((p, idx) => {
                    const px = tf.toX(p.q);
                    const py = tf.toY(p.p);
                    if (
                      idx === 0 ||
                      (tab === 'pendulum' && Math.abs(p.q - pt.trail[idx - 1].q) > Math.PI)
                    ) {
                      ctx.moveTo(px, py);
                    } else {
                      ctx.lineTo(px, py);
                    }
                  });
                  ctx.stroke();
                  ctx.restore();
                }

                ctx.save();
                ctx.fillStyle = pt.color;
                ctx.beginPath();
                ctx.arc(tf.toX(pt.q), tf.toY(pt.p), pt === primary ? 6 : 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                ctx.restore();
              }
              ctx.restore();
            }}
          />
        </div>
      </div>
    </InteractiveCard>
  );
};
