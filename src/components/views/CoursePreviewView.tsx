import React, { useEffect, useRef, useState } from 'react';
import {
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
  onBackToShelf?: () => void;
  onJumpToMechanicsSection: (sectionId: SectionId) => void;
}

/** 量子力学先导交互实验：一维无限深势阱定态 ψ_n(x) 与叠加态实时演化 */
const QuantumWellMiniLab: React.FC = () => {
  const [n, setN] = useState(2);
  const [superposition, setSuperposition] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const tRef = useRef(0);
  const resetSeqRef = useRef(0);
  const paramsRef = useRef({ n, superposition, playing, speed });
  paramsRef.current = { n, superposition, playing, speed };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    sizeRef.current = { width: el.clientWidth, height: el.clientHeight };
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r && r.width > 0 && r.height > 0) sizeRef.current = { width: r.width, height: r.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastDrawKey = '';

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;
      if (p.playing) {
        tRef.current += dt * p.speed;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const w = Math.max(260, sizeRef.current.width || canvas.clientWidth || 320);
        const h = Math.max(230, sizeRef.current.height || canvas.clientHeight || 250);
        const drawKey = `${p.n}|${p.superposition}|${w}x${h}|${resetSeqRef.current}`;
        if (!p.playing && drawKey === lastDrawKey) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        lastDrawKey = drawKey;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
          const padB = 38;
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

          // Wall annotations: V = ∞, x = 0, x = L
          ctx.save();
          ctx.fillStyle = '#64748B';
          ctx.font = `italic 600 10.5px Georgia, "Times New Roman", serif`;
          ctx.textAlign = 'center';
          ctx.fillText('V = ∞', padL * 0.5, padT + plotH * 0.5);
          ctx.fillText('x = 0', padL, padT + plotH + 13);
          ctx.fillText('x = L', padL + plotW, padT + plotH + 13);
          ctx.restore();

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

          const evalPsi = (u: number) => {
            if (!p.superposition) {
              const s = Math.sin(p.n * Math.PI * u);
              const phase = -0.7 * p.n * p.n * t;
              return { re: s * Math.cos(phase), im: s * Math.sin(phase) };
            }
            const s1 = Math.sin(Math.PI * u) * Math.SQRT1_2;
            const s2 = Math.sin(p.n * Math.PI * u) * Math.SQRT1_2;
            const ph1 = -0.7 * t;
            const ph2 = -0.7 * p.n * p.n * t;
            return {
              re: s1 * Math.cos(ph1) + s2 * Math.cos(ph2),
              im: s1 * Math.sin(ph1) + s2 * Math.sin(ph2),
            };
          };

          // Shaded probability density |Psi(x, t)|^2
          ctx.beginPath();
          ctx.moveTo(padL, padT + plotH);
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const { re, im } = evalPsi(u);
            const prob = re * re + im * im;
            ctx.lineTo(padL + u * plotW, padT + plotH - prob * probScale);
          }
          ctx.lineTo(padL + plotW, padT + plotH);
          ctx.closePath();
          ctx.fillStyle = 'rgba(37, 99, 235, 0.13)';
          ctx.fill();

          // Probability density outline
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const { re, im } = evalPsi(u);
            const prob = re * re + im * im;
            const px = padL + u * plotW;
            const py = padT + plotH - prob * probScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#2563EB';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Imaginary part Im Psi(x, t)（虚线，直观解释为何 Re²+Im² 驻波恒定）
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const { im } = evalPsi(u);
            const px = padL + u * plotW;
            const py = midY - im * amp;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = 'rgba(217, 155, 38, 0.72)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.restore();

          // Real part Re Psi(x, t)
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const u = i / samples;
            const { re } = evalPsi(u);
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
              : `纯定态 ψ${p.n}(x)：实部与虚部正交振荡，概率密度 |Ψ|² 纹丝不动`,
            12,
            20,
            w - 24
          );
          ctx.font = `600 10.5px ${YOUYUAN_FONT_FAMILY}`;
          const densityLabel = '— |Ψ|²';
          const reLabel = '— Re Ψ';
          const imLabel = '-- Im Ψ';
          const dW = ctx.measureText(densityLabel).width;
          const rW = ctx.measureText(reLabel).width;
          let lx = padL + 4;
          ctx.fillStyle = '#2563EB';
          ctx.fillText(densityLabel, lx, h - 8);
          lx += dW + 14;
          ctx.fillStyle = '#0D9488';
          ctx.fillText(reLabel, lx, h - 8);
          lx += rW + 14;
          ctx.fillStyle = '#B45309';
          ctx.fillText(imLabel, lx, h - 8);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const formulaLatex = superposition
    ? `\\Psi(x,t) = \\frac{1}{\\sqrt{2}}\\left(\\psi_1 e^{-iE_1 t/\\hbar} + \\psi_${n} e^{-iE_${n} t/\\hbar}\\right),\\quad E_${n} = ${n * n}E_1`
    : `\\psi_${n}(x) = \\sqrt{\\frac{2}{L}}\\sin\\!\\left(\\frac{${n}\\pi x}{L}\\right),\\quad E_${n} = \\frac{${n * n}\\pi^2\\hbar^2}{2mL^2}`;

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
              resetSeqRef.current += 1;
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

const GAS_AXIS_SCALES = {
  He: { vMax: 5600, fMax: 0.00125, xStep: 1400 },
  N2: { vMax: 2400, fMax: 0.00315, xStep: 600 },
  CO2: { vMax: 2000, fMax: 0.0039, xStep: 500 },
} as const;

/** 用确定性 Box-Muller 变换生成 3D 高斯速度分量（单位：v_p），使 3D 速率严格服从麦克斯韦-玻尔兹曼分布 */
function createMaxwellGasEnsemble(count = 40) {
  let seed = 133791;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return Math.max(1e-6, (seed & 0x7fffffff) / 0x80000000);
  };
  const randNormal = () => {
    const u1 = rand();
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  // 标准差 σ = 1/√2（以最概然速率 v_p = √(2kT/m) 为单位，则 v_3D = √(vx²+vy²+vz²) 恰服从 3D Maxwell 分布）
  const sigma = Math.SQRT1_2;
  const cols = 8;
  const rows = Math.ceil(count / cols);
  return Array.from({ length: count }, (_, i) => {
    const gx = (i % cols + 0.5) / cols;
    const gy = (Math.floor(i / cols) + 0.5) / rows;
    return {
      x: Math.max(0.06, Math.min(0.94, gx + (rand() - 0.5) * 0.06)),
      y: Math.max(0.07, Math.min(0.93, gy + (rand() - 0.5) * 0.06)),
      vx: randNormal() * sigma,
      vy: randNormal() * sigma,
      vz: randNormal() * sigma,
    };
  });
}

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
  const sizeRef = useRef({ width: 0, height: 0 });
  const particlesRef = useRef(createMaxwellGasEnsemble(40));
  const resetSeqRef = useRef(0);
  const paramsRef = useRef({ gas, tempK, molarMassG, playing, speed, vp, vMean, vRms });
  paramsRef.current = { gas, tempK, molarMassG, playing, speed, vp, vMean, vRms };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    sizeRef.current = { width: el.clientWidth, height: el.clientHeight };
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r && r.width > 0 && r.height > 0) sizeRef.current = { width: r.width, height: r.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastDrawKey = '';

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - lastTs) / 1000, 0.04));
      lastTs = now;
      const p = paramsRef.current;

      const canvas = canvasRef.current;
      if (canvas) {
        const w = Math.max(260, sizeRef.current.width || canvas.clientWidth || 320);
        const h = Math.max(230, sizeRef.current.height || canvas.clientHeight || 250);
        const splitX = w >= 520 ? w * 0.65 : w;
        const padT = 36;
        const padB = 38;
        const ph = h - padT - padB;
        const boxW = Math.max(120, w - (splitX + 12) - 14);
        const boxH = Math.max(120, ph);
        const aspect = boxW / boxH;

        // 热平衡弹性碰撞更新（位移速率正比于 √(T/M)，并按箱体纵横比修正 2D 弹性硬球碰撞）
        if (p.playing) {
          const thermalScale = Math.sqrt((p.tempK / 300) * (28 / p.molarMassG)) * 0.36 * p.speed;
          const pts = particlesRef.current;
          const rNorm = 3.8 / boxH;
          for (const pt of pts) {
            pt.x += (pt.vx * thermalScale * dt) / aspect;
            pt.y += pt.vy * thermalScale * dt;
            const xPad = rNorm / aspect + 0.01;
            const yPad = rNorm + 0.01;
            if (pt.x < xPad) {
              pt.x = xPad;
              pt.vx = Math.abs(pt.vx);
            } else if (pt.x > 1 - xPad) {
              pt.x = 1 - xPad;
              pt.vx = -Math.abs(pt.vx);
            }
            if (pt.y < yPad) {
              pt.y = yPad;
              pt.vy = Math.abs(pt.vy);
            } else if (pt.y > 1 - yPad) {
              pt.y = 1 - yPad;
              pt.vy = -Math.abs(pt.vy);
            }
          }
          // 弹性硬球两两碰撞（保持动能守恒，展现真实气体碰撞热化）
          const minDist = 2 * rNorm;
          const minDistSq = minDist * minDist;
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const a = pts[i];
              const b = pts[j];
              const dx = (b.x - a.x) * aspect;
              const dy = b.y - a.y;
              const distSq = dx * dx + dy * dy;
              if (distSq > 1e-8 && distSq < minDistSq) {
                const dist = Math.sqrt(distSq);
                const nx = dx / dist;
                const ny = dy / dist;
                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  a.vx += vn * nx;
                  a.vy += vn * ny;
                  b.vx -= vn * nx;
                  b.vy -= vn * ny;
                }
                const overlap = 0.5 * (minDist - dist);
                a.x -= (overlap * nx) / aspect;
                a.y -= overlap * ny;
                b.x += (overlap * nx) / aspect;
                b.y += overlap * ny;
              }
            }
          }
        }

        const drawKey = `${p.gas}|${p.tempK}|${w}x${h}|${resetSeqRef.current}`;
        if (!p.playing && drawKey === lastDrawKey) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        lastDrawKey = drawKey;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

          // Left: Maxwell-Boltzmann f(v) curve（按气体类型采用固定校准量程，既绝不截顶/出界，又能直观比较温度变化）
          const padL = 40;
          const padR = 16;
          const pw = splitX - padL - padR;
          const { vMax, fMax, xStep } = GAS_AXIS_SCALES[p.gas];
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

          // X-axis numeric ticks & labels
          ctx.save();
          ctx.fillStyle = '#64748B';
          ctx.font = `10px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = 'center';
          for (let tv = 0; tv <= vMax; tv += xStep) {
            const tx = padL + (tv / vMax) * pw;
            ctx.strokeStyle = '#CBD5E1';
            ctx.beginPath();
            ctx.moveTo(tx, padT + ph);
            ctx.lineTo(tx, padT + ph + 4);
            ctx.stroke();
            ctx.fillText(String(tv), tx, padT + ph + 14);
          }
          ctx.font = `italic 600 10.5px Georgia, "Times New Roman", serif`;
          ctx.textAlign = 'right';
          ctx.fillText('v (m/s)', padL + pw, padT + ph + 26);
          ctx.textAlign = 'left';
          ctx.fillText('f(v)', padL - 28, padT + 8);
          ctx.restore();

          // Filled distribution curve（240 采样点高精度渲染）
          ctx.save();
          ctx.beginPath();
          ctx.rect(padL, padT, pw, ph);
          ctx.clip();

          ctx.beginPath();
          ctx.moveTo(padL, padT + ph);
          const N = 240;
          for (let i = 0; i <= N; i++) {
            const v = (i / N) * vMax;
            const fv = fOfV(v);
            const px = padL + (v / vMax) * pw;
            const py = padT + ph - (fv / fMax) * ph;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(padL + pw, padT + ph);
          ctx.closePath();
          ctx.fillStyle = 'rgba(194, 65, 12, 0.14)';
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i <= N; i++) {
            const v = (i / N) * vMax;
            const fv = fOfV(v);
            const px = padL + (v / vMax) * pw;
            const py = padT + ph - (fv / fMax) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#C2410C';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Vertical markers for vp, vMean, vRms
          const markers = [
            { v: p.vp, label: 'vp', col: '#0D9488' },
            { v: p.vMean, label: '⟨v⟩', col: '#4F6D9A' },
            { v: p.vRms, label: 'vrms', col: '#B45309' },
          ];
          const tightMarkers = ((p.vRms - p.vp) / vMax) * pw < 48;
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
          ctx.restore();

          ctx.fillStyle = '#0F172A';
          ctx.font = `600 12px ${YOUYUAN_FONT_FAMILY}`;
          ctx.fillText('麦克斯韦-玻尔兹曼速率分布 f(v)（积分面积恒为 1）', 12, 20, splitX - 24);
          ctx.fillStyle = '#64748B';
          ctx.font = `10.5px ${YOUYUAN_FONT_FAMILY}`;
          ctx.fillText(
            `vp=${Math.round(p.vp)}  ⟨v⟩=${Math.round(p.vMean)}  vrms=${Math.round(p.vRms)} m/s`,
            padL,
            h - 6,
            pw - 46
          );

          // Right: Live 3D-speed thermal gas cross-section box on wide viewports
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
            ctx.fillText(`3D 气体截面热运动 (T=${p.tempK} K)`, bx, 20, bw);

            // 按相对于当前最概然速率 v_p 的 3D 速率着色（慢蓝 / 中金 / 快红），避免轻气体全红失真
            for (const pt of particlesRef.current) {
              const v3DRatio = Math.hypot(pt.vx, pt.vy, pt.vz);
              ctx.fillStyle = v3DRatio > 1.35 ? '#C2410C' : v3DRatio >= 0.75 ? '#D99B26' : '#4F6D9A';
              ctx.beginPath();
              ctx.arc(bx + pt.x * bw, by + pt.y * bh, 3.8, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = '#64748B';
            ctx.font = `10px ${YOUYUAN_FONT_FAMILY}`;
            ctx.fillText('蓝 <0.75vp · 金 居中 · 红 >1.35vp', bx + 2, h - 6, bw);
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
              particlesRef.current = createMaxwellGasEnsemble(40);
              resetSeqRef.current += 1;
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
  onJumpToMechanicsSection,
}) => {
  const course = PHYSICS_COURSES.find((c) => c.id === courseId) ?? PHYSICS_COURSES[1];

  return (
    <div className="mx-auto max-w-[980px] px-4 py-7 sm:px-8 sm:py-9">
      {/* 课程头卡 */}
      <header className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-5 sm:p-6">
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
