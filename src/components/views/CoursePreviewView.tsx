import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  Layers,
  Sparkles,
} from 'lucide-react';
import { PHYSICS_COURSES } from '../../data/coursesCatalog';
import { SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
  ToggleChip,
} from '../interactive/InteractiveCard';
import { YOUYUAN_FONT_FAMILY } from '../interactive/Canvas2D';

interface CoursePreviewViewProps {
  courseId: 'quantum' | 'thermo';
  onBackToShelf: () => void;
  onJumpToMechanicsSection: (sectionId: SectionId) => void;
}

/** 量子力学先导交互实验：一维无限深势阱定态 ψ_n(x) 与叠加态实时演化 */
const QuantumWellMiniLab: React.FC = () => {
  const [n, setN] = useState(2);
  const [superposition, setSuperposition] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);
  const paramsRef = useRef({ n, superposition, playing, speed });
  paramsRef.current = { n, superposition, playing, speed };

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;
      if (p.playing) {
        tRef.current += dt * p.speed;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(260, rect.width);
        const h = Math.max(230, rect.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const targetW = Math.round(w * dpr);
        const targetH = Math.round(h * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(targetW / w, 0, 0, targetH / h, 0, 0);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);

          const padL = 44;
          const padR = 26;
          const padT = 34;
          const padB = 34;
          const plotW = w - padL - padR;
          const plotH = h - padT - padB;
          const midY = padT + plotH * 0.54;

          // Infinite potential walls
          ctx.fillStyle = '#F1F5F9';
          ctx.fillRect(0, padT, padL, plotH);
          ctx.fillRect(w - padR, padT, padR, plotH);
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(padL, padT);
          ctx.lineTo(padL, padT + plotH);
          ctx.lineTo(padL + plotW, padT + plotH);
          ctx.lineTo(padL + plotW, padT);
          ctx.stroke();

          // Zero baseline
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(padL, midY);
          ctx.lineTo(padL + plotW, midY);
          ctx.stroke();
          ctx.setLineDash([]);

          const t = tRef.current;
          const samples = 180;
          const amp = plotH * 0.28;
          const probScale = plotH * 0.42;

          // Shaded probability density |Psi(x, t)|^2
          ctx.beginPath();
          ctx.moveTo(padL, padT + plotH);
          for (let i = 0; i <= samples; i++) {
            const u = i / samples; // x / L
            let re = 0;
            let im = 0;
            if (!p.superposition) {
              const s = Math.sin(p.n * Math.PI * u);
              const phase = -0.7 * p.n * p.n * t;
              re = s * Math.cos(phase);
              im = s * Math.sin(phase);
            } else {
              const s1 = Math.sin(Math.PI * u) * Math.SQRT1_2;
              const s2 = Math.sin(p.n * Math.PI * u) * Math.SQRT1_2;
              const ph1 = -0.7 * t;
              const ph2 = -0.7 * p.n * p.n * t;
              re = s1 * Math.cos(ph1) + s2 * Math.cos(ph2);
              im = s1 * Math.sin(ph1) + s2 * Math.sin(ph2);
            }
            const prob = re * re + im * im;
            const px = padL + u * plotW;
            const py = padT + plotH - prob * probScale;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(padL + plotW, padT + plotH);
          ctx.closePath();
          ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
          ctx.fill();

          // Probability density outline
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            let re = 0;
            let im = 0;
            if (!p.superposition) {
              const s = Math.sin(p.n * Math.PI * u);
              const phase = -0.7 * p.n * p.n * t;
              re = s * Math.cos(phase);
              im = s * Math.sin(phase);
            } else {
              const s1 = Math.sin(Math.PI * u) * Math.SQRT1_2;
              const s2 = Math.sin(p.n * Math.PI * u) * Math.SQRT1_2;
              const ph1 = -0.7 * t;
              const ph2 = -0.7 * p.n * p.n * t;
              re = s1 * Math.cos(ph1) + s2 * Math.cos(ph2);
              im = s1 * Math.sin(ph1) + s2 * Math.sin(ph2);
            }
            const prob = re * re + im * im;
            const px = padL + u * plotW;
            const py = padT + plotH - prob * probScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#2563EB';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Real part Re Psi(x,t)
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            let re = 0;
            if (!p.superposition) {
              re = Math.sin(p.n * Math.PI * u) * Math.cos(-0.7 * p.n * p.n * t);
            } else {
              re =
                Math.sin(Math.PI * u) * Math.SQRT1_2 * Math.cos(-0.7 * t) +
                Math.sin(p.n * Math.PI * u) * Math.SQRT1_2 * Math.cos(-0.7 * p.n * p.n * t);
            }
            const px = padL + u * plotW;
            const py = midY - re * amp;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#0D9488';
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // Labels
          ctx.fillStyle = '#0F172A';
          ctx.font = `600 12px ${YOUYUAN_FONT_FAMILY}`;
          ctx.fillText(
            p.superposition
              ? `叠加态 (ψ₁ + ψ${p.n})/√2：|Ψ(x,t)|² 随拍频 (E${p.n}−E₁)/ℏ ${
                  p.n % 2 === 0 ? '左右来回晃动！' : '对称呼吸起伏！'
                }`
              : `纯定态 ψ${p.n}(x)：实部振荡但概率密度 |Ψ|² 纹丝不动（驻波）`,
            12,
            20,
            w - 24
          );
          ctx.font = `600 11px ${YOUYUAN_FONT_FAMILY}`;
          const densityLabel = '— |Ψ(x,t)|² 概率密度';
          const densityW = ctx.measureText(densityLabel).width;
          ctx.fillStyle = '#2563EB';
          ctx.fillText(densityLabel, padL + 6, h - 10);
          ctx.fillStyle = '#0D9488';
          const reLabel = '— Re Ψ(x,t)';
          const reW = ctx.measureText(reLabel).width;
          ctx.fillText(reLabel, Math.min(w - reW - 8, padL + 6 + densityW + 18), h - 10);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const formulaLatex = superposition
    ? `\\Psi(x,t) = \\frac{1}{\\sqrt{2}}\\left(\\psi_1 e^{-iE_1 t/\\hbar} + \\psi_${n} e^{-iE_${n} t/\\hbar}\\right),\\qquad E_${n} = ${n * n}E_1`
    : `\\psi_${n}(x) = \\sqrt{\\frac{2}{L}}\\sin\\!\\left(\\frac{${n}\\pi x}{L}\\right),\\qquad E_${n} = \\frac{${n * n}\\pi^2\\hbar^2}{2mL^2}`;

  return (
    <InteractiveCard
      id="preview-quantum-well"
      figureCode="量子先导实验"
      title="一维无限深势阱：定态驻波 vs 量子态叠加振荡"
      controls={
        <>
          <PlayControls
            playing={playing}
            onTogglePlay={() => setPlaying((v) => !v)}
            onReset={() => {
              tRef.current = 0;
            }}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <SliderControl
            label="量子数"
            latexLabel={'n'}
            value={n}
            min={superposition ? 2 : 1}
            max={6}
            step={1}
            digits={0}
            onChange={setN}
          />
        </>
      }
      secondaryControls={
        <>
          <ToggleChip
            active={!superposition}
            label="纯定态 ψₙ（概率密度静止）"
            onClick={() => setSuperposition(false)}
            accent="blue"
          />
          <ToggleChip
            active={superposition}
            label="叠加态 (ψ₁ + ψₙ)/√2（概率包晃动）"
            onClick={() => {
              setSuperposition(true);
              if (n < 2) setN(2);
            }}
            accent="teal"
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <canvas
        ref={canvasRef}
        className="h-[250px] w-full rounded-md border border-[#E2E8F0] bg-white sm:h-[280px]"
      />
    </InteractiveCard>
  );
};

/** 热力学与统计物理先导交互实验：麦克斯韦-玻尔兹曼速率分布与气体热运动箱 */
const MaxwellSpeedMiniLab: React.FC = () => {
  const [tempK, setTempK] = useState(300);
  const [gas, setGas] = useState<'He' | 'N2' | 'CO2'>('N2');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  const molarMassG = gas === 'He' ? 4 : gas === 'N2' ? 28 : 44;
  const R = 8.314462618;
  const M = molarMassG * 1e-3;
  const vp = Math.sqrt((2 * R * tempK) / M);
  const vMean = Math.sqrt((8 * R * tempK) / (Math.PI * M));
  const vRms = Math.sqrt((3 * R * tempK) / M);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef(
    Array.from({ length: 34 }, (_, i) => {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 0.45 + ((i * 37) % 100) / 110;
      return {
        x: ((i * 29 + 11) % 90) / 100 + 0.05,
        y: ((i * 53 + 17) % 86) / 100 + 0.07,
        vx: Math.cos(a) * r,
        vy: Math.sin(a) * r,
      };
    })
  );
  const paramsRef = useRef({ tempK, molarMassG, playing, speed, vp, vMean, vRms });
  paramsRef.current = { tempK, molarMassG, playing, speed, vp, vMean, vRms };

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;

      // Update thermal gas box particles (speed scales with sqrt(T / M))
      if (p.playing) {
        const thermalScale = Math.sqrt((p.tempK / 300) * (28 / p.molarMassG)) * 0.48 * p.speed;
        for (const pt of particlesRef.current) {
          pt.x += pt.vx * thermalScale * dt;
          pt.y += pt.vy * thermalScale * dt;
          if (pt.x < 0.04) {
            pt.x = 0.04;
            pt.vx = Math.abs(pt.vx);
          } else if (pt.x > 0.96) {
            pt.x = 0.96;
            pt.vx = -Math.abs(pt.vx);
          }
          if (pt.y < 0.05) {
            pt.y = 0.05;
            pt.vy = Math.abs(pt.vy);
          } else if (pt.y > 0.95) {
            pt.y = 0.95;
            pt.vy = -Math.abs(pt.vy);
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(260, rect.width);
        const h = Math.max(230, rect.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const targetW = Math.round(w * dpr);
        const targetH = Math.round(h * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(targetW / w, 0, 0, targetH / h, 0, 0);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);

          const splitX = w >= 520 ? w * 0.65 : w;
          // Left: Maxwell-Boltzmann f(v) curve
          const padL = 38;
          const padR = 16;
          const padT = 36;
          const padB = 34;
          const pw = splitX - padL - padR;
          const ph = h - padT - padB;
          const vMax = 3400;
          const fMax = 0.0038;
          const aCoeff = (p.molarMassG * 1e-3) / (2 * 8.314462618 * p.tempK);
          const fOfV = (v: number) =>
            4 * Math.PI * Math.pow(aCoeff / Math.PI, 1.5) * v * v * Math.exp(-aCoeff * v * v);

          // Axes
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(padL, padT);
          ctx.lineTo(padL, padT + ph);
          ctx.lineTo(padL + pw, padT + ph);
          ctx.stroke();

          // Filled distribution curve
          ctx.beginPath();
          ctx.moveTo(padL, padT + ph);
          for (let i = 0; i <= 140; i++) {
            const v = (i / 140) * vMax;
            const fv = Math.min(fMax, fOfV(v));
            const px = padL + (v / vMax) * pw;
            const py = padT + ph - (fv / fMax) * ph;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(padL + pw, padT + ph);
          ctx.closePath();
          ctx.fillStyle = 'rgba(194, 65, 12, 0.14)';
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const v = (i / 140) * vMax;
            const fv = Math.min(fMax, fOfV(v));
            const px = padL + (v / vMax) * pw;
            const py = padT + ph - (fv / fMax) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#C2410C';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Vertical markers for vp, vMean, vRms（窄峰时右侧纵向错排，杜绝重叠）
          const markers = [
            { v: p.vp, label: 'vp', col: '#0D9488' },
            { v: p.vMean, label: 'v̄', col: '#4F6D9A' },
            { v: p.vRms, label: 'vrms', col: '#B45309' },
          ];
          const tightMarkers = ((p.vRms - p.vp) / vMax) * pw < 46;
          const anchorX = padL + (p.vRms / vMax) * pw + 6;
          markers.forEach((mk, idx) => {
            if (mk.v > vMax) return;
            const mx = padL + (mk.v / vMax) * pw;
            const my = padT + ph - (Math.min(fMax, fOfV(mk.v)) / fMax) * ph;
            ctx.strokeStyle = mk.col;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(mx, padT + ph);
            ctx.lineTo(mx, my);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = mk.col;
            ctx.font = `600 10px ${YOUYUAN_FONT_FAMILY}`;
            if (tightMarkers) {
              const lx = Math.min(padL + pw - 34, anchorX);
              const ly = padT + 12 + idx * 13;
              ctx.fillText(mk.label, lx, ly);
            } else {
              const lx = Math.min(padL + pw - 32, Math.max(padL + 2, mx - 6));
              const ly = Math.max(padT + 12 + idx * 12, my - 5 - idx * 11);
              ctx.fillText(mk.label, lx, ly);
            }
          });

          ctx.fillStyle = '#0F172A';
          ctx.font = `600 12px ${YOUYUAN_FONT_FAMILY}`;
          ctx.fillText('麦克斯韦-玻尔兹曼速率分布 f(v)（面积恒为 1）', 12, 20, splitX - 24);
          ctx.fillStyle = '#64748B';
          ctx.font = `10.5px ${YOUYUAN_FONT_FAMILY}`;
          ctx.fillText(
            `vp=${Math.round(p.vp)}  v̄=${Math.round(p.vMean)}  vrms=${Math.round(p.vRms)} m/s`,
            padL,
            h - 10,
            pw
          );

          // Right: Live gas micro-box on wide viewports
          if (w >= 520) {
            const bx = splitX + 12;
            const by = padT;
            const bw = w - bx - 14;
            const bh = ph;
            ctx.fillStyle = '#FAFBFD';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx, by, bw, bh);

            ctx.fillStyle = '#0F172A';
            ctx.font = `600 11.5px ${YOUYUAN_FONT_FAMILY}`;
            ctx.fillText(`热平衡微粒箱 (T=${p.tempK} K)`, bx, 20, bw);

            const physScale = Math.sqrt((p.tempK / 300) * (28 / p.molarMassG));
            for (const pt of particlesRef.current) {
              const spd = Math.hypot(pt.vx, pt.vy) * physScale;
              ctx.fillStyle = spd > 1.05 ? '#C2410C' : spd > 0.72 ? '#D99B26' : '#4F6D9A';
              ctx.beginPath();
              ctx.arc(bx + pt.x * bw, by + pt.y * bh, 3.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const formulaLatex = `v_p = \\sqrt{\\frac{2RT}{M}} = ${Math.round(vp)}\\,\\text{m/s},\\qquad \\bar{v} = ${Math.round(vMean)}\\,\\text{m/s},\\qquad v_{\\text{rms}} = ${Math.round(vRms)}\\,\\text{m/s}`;

  return (
    <InteractiveCard
      id="preview-maxwell-speed"
      figureCode="热统先导实验"
      title="麦克斯韦-玻尔兹曼速率分布与气体热运动（升温右移变扁）"
      controls={
        <>
          <PlayControls
            playing={playing}
            onTogglePlay={() => setPlaying((v) => !v)}
            onReset={() => {
              setTempK(300);
              setGas('N2');
            }}
            speed={speed}
            onSpeedChange={setSpeed}
          />
          <SliderControl
            label="温度"
            latexLabel={'T'}
            value={tempK}
            min={150}
            max={1200}
            step={25}
            unit=" K"
            digits={0}
            onChange={setTempK}
          />
        </>
      }
      secondaryControls={
        <>
          <ToggleChip active={gas === 'He'} label="氦气 He (M=4)" onClick={() => setGas('He')} accent="teal" />
          <ToggleChip active={gas === 'N2'} label="氮气 N₂ (M=28)" onClick={() => setGas('N2')} accent="blue" />
          <ToggleChip active={gas === 'CO2'} label="二氧化碳 CO₂ (M=44)" onClick={() => setGas('CO2')} accent="amber" />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <canvas
        ref={canvasRef}
        className="h-[250px] w-full rounded-md border border-[#E2E8F0] bg-white sm:h-[280px]"
      />
    </InteractiveCard>
  );
};

/**
 * 量子力学 / 热力学与统计物理 课程先导预览页
 */
export const CoursePreviewView: React.FC<CoursePreviewViewProps> = ({
  courseId,
  onBackToShelf,
  onJumpToMechanicsSection,
}) => {
  const course = PHYSICS_COURSES.find((c) => c.id === courseId) ?? PHYSICS_COURSES[1];

  return (
    <div className="mx-auto max-w-[980px] px-4 py-7 sm:px-8 sm:py-9">
      {/* 返回书架面包屑 */}
      <button
        type="button"
        onClick={onBackToShelf}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#475569] hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>返回 PhysicsLab 书架</span>
      </button>

      {/* 课程头卡 */}
      <header className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#4F6D9A]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{course.enTitle}</span>
          <span className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A5F]">
            {course.statusLabel}
          </span>
        </div>
        <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold tracking-tight text-[#0F172A]">
          《{course.title}》
        </h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">{course.description}</p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#DBEAFE] bg-white px-3.5 py-2.5 text-[12.5px] text-[#334155]">
          <Sparkles className="h-4 w-4 shrink-0 text-[#D99B26]" />
          <span>
            <strong>课程扩展就绪：</strong>随时发送你的《{course.title}》讲义或期末作业题，就能按照《理论力学》同等标准直接充实完整费曼讲义、互动实验与期末原题库！
          </span>
        </div>
      </header>

      {/* 先导互动微实验 */}
      <section className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            一、先导交互实验（现在就能拖滑块亲手玩！）
          </h2>
        </div>
        {courseId === 'quantum' ? <QuantumWellMiniLab /> : <MaxwellSpeedMiniLab />}
      </section>

      {/* 与《理论力学》的数学桥梁 */}
      <section className="mt-7 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2E486E]">
              <Compass className="h-4 w-4 shrink-0 text-[#4F6D9A]" />
              <span>{course.bridgeTitle}</span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-[#334155]">
              <MathText text={course.bridgeText} />
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToMechanicsSection(course.bridgeSectionId)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
          >
            <span>先去《理论力学》§{course.bridgeSectionId} 打基础</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* 完整本科核心大纲 */}
      <section className="mt-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#4F6D9A]" />
            <h2 className="text-[16px] font-bold text-[#0F172A]">
              二、本科核心章节架构规划（共 {course.chapters.length} 章）
            </h2>
          </div>
          <span className="text-[12px] text-[#64748B]">{course.textbookRef}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {course.chapters.map((ch) => (
            <div
              key={ch.code}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4F6D9A]">
                    {ch.code}
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">待扩充讲义与题集</span>
                </div>
                <h3 className="mt-2 text-[15px] font-semibold text-[#0F172A]">{ch.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569]">
                  <MathText text={ch.summary} />
                </p>
              </div>
              <div className="overflow-x-auto overflow-y-hidden rounded-md border border-[#F1F5F9] bg-[#FAFBFD] px-3 py-2 text-center">
                <MathFormula latex={ch.keyFormula} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CoursePreviewView;
