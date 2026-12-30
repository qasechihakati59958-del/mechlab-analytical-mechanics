import React, { useEffect, useRef, useState } from 'react';

/** 全局统一幼圆（YouYuan）字体栈（Windows 原生幼圆，macOS/iOS/Linux 自动回退至圆体） */
export const UI_FONT_FAMILY =
  '"YouYuan", "幼圆", "Yuanti SC", "STYuanti", "Hiragino Maru Gothic ProN", "SF Pro Rounded", ui-rounded, "PingFang SC", "Microsoft YaHei", sans-serif';

/** 兼容旧引用别名 */
export const YOUYUAN_FONT_FAMILY = UI_FONT_FAMILY;

/** 经典学术衬线字体（用于 Canvas / SVG 上的斜体数学变量与符号 x, y, q, p, t, θ, ω） */
export const MATH_SERIF_FONT_FAMILY = 'Georgia, "Times New Roman", "STIX Two Math", serif';

/** 统一学术物理配色常量 */
export const PHYS_COLORS = {
  blue: '#4F6D9A',
  blueSoft: 'rgba(79, 109, 154, 0.16)',
  amber: '#D99B26',
  amberSoft: 'rgba(217, 155, 38, 0.18)',
  red: '#E11D48',
  redSoft: 'rgba(225, 29, 72, 0.14)',
  teal: '#0D9488',
  tealSoft: 'rgba(13, 148, 136, 0.15)',
  ink: '#0F172A',
  slate: '#475569',
  muted: '#94A3B8',
  grid: '#E2E8F0',
  axis: '#94A3B8',
  bg: '#FAFBFD',
} as const;

interface Canvas2DProps {
  height?: number;
  className?: string;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  deps?: readonly unknown[];
  onPointerDown?: (normX: number, normY: number, px: number, py: number, width: number, height: number) => void;
  onPointerMove?: (normX: number, normY: number, px: number, py: number, width: number, height: number) => void;
  onPointerUp?: () => void;
  /** 仅当画布支持真实拖拽交互时设为 true，避免触控屏垂直滚屏被锁死 */
  interactiveDrag?: boolean;
  title?: string;
  cursor?: string;
}

/**
 * 高 DPI（devicePixelRatio）响应式 HTML5 Canvas 容器
 * 自动响应容器宽度变化与手机窄屏高度缩放，确保矢量线、网格与文字在 Retina 屏下锐利清晰
 */
export const Canvas2D: React.FC<Canvas2DProps> = ({
  height = 290,
  className = '',
  draw,
  deps = [],
  onPointerDown,
  onPointerMove,
  onPointerUp,
  interactiveDrag = false,
  title,
  cursor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const widthRef = useRef(0);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const prevDepsRef = useRef<readonly unknown[] | null>(null);
  const depsVersionRef = useRef(0);

  const prevDeps = prevDepsRef.current;
  let depsChanged = !prevDeps || prevDeps.length !== deps.length;
  if (!depsChanged && prevDeps) {
    for (let i = 0; i < deps.length; i++) {
      if (!Object.is(prevDeps[i], deps[i])) {
        depsChanged = true;
        break;
      }
    }
  }
  if (depsChanged) {
    prevDepsRef.current = deps.slice();
    depsVersionRef.current += 1;
  }
  const depsVersion = depsVersionRef.current;

  const [isNarrow, setIsNarrow] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const effectiveHeight = isNarrow && height >= 260 ? Math.round(height * 0.84) : height;

  const renderCanvas = () => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const width = Math.max(120, widthRef.current || container.clientWidth);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(effectiveHeight * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(targetW / width, 0, 0, targetH / effectiveHeight, 0, 0);
    ctx.clearRect(0, 0, width, effectiveHeight);
    drawRef.current(ctx, width, effectiveHeight);
    ctx.restore();
  };

  useEffect(() => {
    renderCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveHeight, depsVersion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    widthRef.current = container.clientWidth;
    const observer = new ResizeObserver((entries) => {
      const entryW = entries[0]?.contentRect.width;
      widthRef.current = entryW && entryW > 0 ? entryW : container.clientWidth;
      renderCanvas();
    });
    observer.observe(container);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveHeight]);

  const handlePointer = (
    e: React.PointerEvent<HTMLCanvasElement>,
    cb?: (nx: number, ny: number, px: number, py: number, w: number, h: number) => void
  ) => {
    if (!cb || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    cb(px / rect.width, py / rect.height, px, py, rect.width, rect.height);
  };

  const allowCapture = Boolean(onPointerMove && interactiveDrag);

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/70 bg-[#FAFBFD] ${className}`}
    >
      {title && (
        <div className="border-b border-[#E2E8F0]/60 bg-[#F8FAFC]/80 px-2.5 sm:px-3 py-1.5 text-[11.5px] font-medium tracking-wide text-[#475569]">
          {title}
        </div>
      )}
      <div ref={containerRef} className="relative w-full" style={{ height: effectiveHeight }}>
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          style={{
            cursor: cursor || (onPointerDown ? 'crosshair' : 'default'),
            touchAction: allowCapture ? 'none' : onPointerDown ? 'manipulation' : 'pan-y',
          }}
          onPointerDown={(e) => {
            if (allowCapture) {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore synthetic pointer events without active pointerId
              }
            }
            handlePointer(e, onPointerDown);
          }}
          onPointerMove={(e) => handlePointer(e, onPointerMove)}
          onPointerUp={(e) => {
            if (allowCapture) {
              try {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              } catch {
                // ignore
              }
            }
            onPointerUp?.();
          }}
          onPointerCancel={() => onPointerUp?.()}
          onLostPointerCapture={() => onPointerUp?.()}
        />
      </div>
    </div>
  );
};

export interface PlotBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  padLeft?: number;
  padRight?: number;
  padTop?: number;
  padBottom?: number;
}

export interface PlotTransform {
  toX: (x: number) => number;
  toY: (y: number) => number;
  fromX: (px: number) => number;
  fromY: (py: number) => number;
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  plotBottom: number;
}

/**
 * 计算等比例（1:1 像素比例）坐标范围，对称扩宽较窄一轴，
 * 确保圆、球面、刚杆、切向与法向箭头在物理空间画布上绝不拉伸畸变。
 */
export function computeIsotropicBounds(
  bounds: PlotBounds,
  width: number,
  height: number
): PlotBounds {
  const padLeft = bounds.padLeft ?? 42;
  const padRight = bounds.padRight ?? 20;
  const padTop = bounds.padTop ?? 28;
  const padBottom = bounds.padBottom ?? 32;
  const plotW = Math.max(10, width - padLeft - padRight);
  const plotH = Math.max(10, height - padTop - padBottom);
  const spanX = bounds.xMax - bounds.xMin || 1;
  const spanY = bounds.yMax - bounds.yMin || 1;
  const scaleX = plotW / spanX;
  const scaleY = plotH / spanY;

  if (scaleX > scaleY) {
    const targetSpanX = plotW / scaleY;
    const midX = 0.5 * (bounds.xMin + bounds.xMax);
    return {
      ...bounds,
      xMin: midX - 0.5 * targetSpanX,
      xMax: midX + 0.5 * targetSpanX,
    };
  }
  const targetSpanY = plotH / scaleX;
  const midY = 0.5 * (bounds.yMin + bounds.yMax);
  return {
    ...bounds,
    yMin: midY - 0.5 * targetSpanY,
    yMax: midY + 0.5 * targetSpanY,
  };
}

export function createPlotTransform(
  width: number,
  height: number,
  bounds: PlotBounds
): PlotTransform {
  const padLeft = bounds.padLeft ?? 42;
  const padRight = bounds.padRight ?? 20;
  const padTop = bounds.padTop ?? 28;
  const padBottom = bounds.padBottom ?? 32;

  const plotLeft = padLeft;
  const plotRight = width - padRight;
  const plotTop = padTop;
  const plotBottom = height - padBottom;
  const spanX = bounds.xMax - bounds.xMin || 1;
  const spanY = bounds.yMax - bounds.yMin || 1;

  return {
    toX: (x) => plotLeft + ((x - bounds.xMin) / spanX) * (plotRight - plotLeft),
    toY: (y) => plotBottom - ((y - bounds.yMin) / spanY) * (plotBottom - plotTop),
    fromX: (px) => bounds.xMin + ((px - plotLeft) / (plotRight - plotLeft)) * spanX,
    fromY: (py) => bounds.yMin + ((plotBottom - py) / (plotBottom - plotTop)) * spanY,
    plotLeft,
    plotRight,
    plotTop,
    plotBottom,
  };
}

/** 绘制极简学术风格坐标系（纤细坐标轴、浅灰虚线网格与刻度） */
export function drawAcademicAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bounds: PlotBounds,
  options?: {
    xLabel?: string;
    yLabel?: string;
    xTicks?: number[];
    yTicks?: number[];
    xTickFormat?: (v: number) => string;
    yTickFormat?: (v: number) => string;
    showZeroAxes?: boolean;
  }
): PlotTransform {
  const tf = createPlotTransform(width, height, bounds);
  const { plotLeft, plotRight, plotTop, plotBottom, toX, toY } = tf;

  // 背景
  ctx.fillStyle = PHYS_COLORS.bg;
  ctx.fillRect(0, 0, width, height);

  const autoTicks = (min: number, max: number, count = 4): number[] => {
    const step = (max - min) / count;
    const arr: number[] = [];
    for (let i = 0; i <= count; i++) arr.push(min + i * step);
    return arr;
  };

  const xTicks = options?.xTicks ?? autoTicks(bounds.xMin, bounds.xMax, 4);
  const yTicks = options?.yTicks ?? autoTicks(bounds.yMin, bounds.yMax, 4);

  // 浅灰虚线网格
  ctx.save();
  ctx.strokeStyle = '#E8EEF5';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);

  for (const xt of xTicks) {
    const px = toX(xt);
    ctx.beginPath();
    ctx.moveTo(px, plotTop);
    ctx.lineTo(px, plotBottom);
    ctx.stroke();
  }
  for (const yt of yTicks) {
    const py = toY(yt);
    ctx.beginPath();
    ctx.moveTo(plotLeft, py);
    ctx.lineTo(plotRight, py);
    ctx.stroke();
  }
  ctx.restore();

  // 主坐标轴（穿过0或边线）
  ctx.save();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.1;

  const yAxisX =
    options?.showZeroAxes !== false && bounds.xMin <= 0 && bounds.xMax >= 0
      ? toX(0)
      : plotLeft;
  const xAxisY =
    options?.showZeroAxes !== false && bounds.yMin <= 0 && bounds.yMax >= 0
      ? toY(0)
      : plotBottom;

  ctx.beginPath();
  ctx.moveTo(plotLeft, xAxisY);
  ctx.lineTo(plotRight + 4, xAxisY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(yAxisX, plotBottom);
  ctx.lineTo(yAxisX, plotTop - 4);
  ctx.stroke();
  ctx.restore();

  // 刻度值
  ctx.save();
  ctx.fillStyle = '#64748B';
  ctx.font = `10.5px ${YOUYUAN_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const xt of xTicks) {
    const px = toX(xt);
    const label = options?.xTickFormat ? options.xTickFormat(xt) : Number(xt.toFixed(2)).toString();
    ctx.fillText(label, px, plotBottom + 5);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const yt of yTicks) {
    const py = toY(yt);
    const label = options?.yTickFormat ? options.yTickFormat(yt) : Number(yt.toFixed(2)).toString();
    ctx.fillText(label, plotLeft - 6, py);
  }

  // 轴名称
  ctx.fillStyle = '#334155';
  const hasXLabelCjk = options?.xLabel ? /[\u4e00-\u9fff]/.test(options.xLabel) : false;
  const hasYLabelCjk = options?.yLabel ? /[\u4e00-\u9fff]/.test(options.yLabel) : false;
  if (options?.xLabel) {
    ctx.font = hasXLabelCjk
      ? `600 11.5px ${UI_FONT_FAMILY}`
      : `italic 600 12.5px ${MATH_SERIF_FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(options.xLabel, plotRight + 2, xAxisY - 4);
  }
  if (options?.yLabel) {
    ctx.font = hasYLabelCjk
      ? `600 11.5px ${UI_FONT_FAMILY}`
      : `italic 600 12.5px ${MATH_SERIF_FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(options.yLabel, yAxisX + 6, Math.max(4, plotTop - 18));
  }
  ctx.restore();

  return tf;
}

/** 绘制学术清晰矢量箭头 */
export function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  options?: {
    lineWidth?: number;
    headLength?: number;
    dashed?: boolean;
    label?: string;
    labelOffset?: [number, number];
  }
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1.5) return;

  const lw = options?.lineWidth ?? 2;
  const head = Math.min(options?.headLength ?? 8, len * 0.45);
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (options?.dashed) ctx.setLineDash([4, 3]);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(angle) * (head * 0.65), y2 - Math.sin(angle) * (head * 0.65));
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - head * Math.cos(angle - Math.PI / 6.5),
    y2 - head * Math.sin(angle - Math.PI / 6.5)
  );
  ctx.lineTo(
    x2 - head * Math.cos(angle + Math.PI / 6.5),
    y2 - head * Math.sin(angle + Math.PI / 6.5)
  );
  ctx.closePath();
  ctx.fill();

  if (options?.label) {
    const [ox, oy] = options.labelOffset ?? [8, -8];
    const hasCjk = /[\u4e00-\u9fff]/.test(options.label);
    ctx.font = hasCjk
      ? `600 11.5px ${UI_FONT_FAMILY}`
      : `italic 700 12px ${MATH_SERIF_FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tf = ctx.getTransform();
    const cssW = tf.a > 0 ? ctx.canvas.width / tf.a : ctx.canvas.width;
    const cssH = tf.d > 0 ? ctx.canvas.height / tf.d : ctx.canvas.height;
    const tw = ctx.measureText(options.label).width;
    // 平滑连续夹紧，彻底消除靠近画布边缘时的左右瞬移跳变
    const lx = Math.max(6, Math.min(cssW - tw - 6, x2 + ox));
    const ly = Math.max(10, Math.min(cssH - 10, y2 + oy));
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(250, 251, 253, 0.92)';
    ctx.strokeText(options.label, lx, ly);
    ctx.fillStyle = color;
    ctx.fillText(options.label, lx, ly);
  }

  ctx.restore();
}
