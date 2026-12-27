import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathFormula } from '../math/MathFormula';

export interface TabOption {
  id: string;
  label: string;
}

interface InteractiveCardProps {
  id?: string;
  figureCode: string; // e.g. "交互 5.1"
  title: string;
  subtitle?: string;
  tabs?: TabOption[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  controls?: React.ReactNode;
  secondaryControls?: React.ReactNode;
  formulaLatex?: string;
  legend?: { color: string; label: string; dashed?: boolean }[];
  highlighted?: boolean;
  children: React.ReactNode;
}

/**
 * 统一学术出版物风交互卡片组件（严格对齐 Unimathity / Distill 视觉语言）
 * 结构：顶栏下划线 Tab + 极简滑块/播放控件 → 中部多视图联动画布 → 实时彩色公式条 → 居中图注
 */
export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  id,
  figureCode,
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  controls,
  secondaryControls,
  formulaLatex,
  legend,
  highlighted = false,
  children,
}) => {
  return (
    <figure
      id={id}
      className={`my-9 scroll-mt-20 transition-colors ${highlighted ? 'preset-flash rounded-lg' : ''}`}
    >
      <div className="border-y border-[#E2E8F0] bg-white py-4 sm:py-5">
        {/* 顶栏居中控件区 */}
        {(tabs && tabs.length > 0) || controls ? (
          <div className="mb-4 flex flex-col items-center gap-3 px-1 sm:px-2">
            {tabs && tabs.length > 0 && onTabChange && (
              <div className="no-scrollbar flex w-full justify-start overflow-x-auto sm:justify-center">
                <div
                  className="inline-flex min-w-max items-center gap-x-4 px-1 sm:gap-x-5"
                  role="tablist"
                >
                  {tabs.map((tab) => {
                    const isActive = tab.id === activeTab;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onTabChange(tab.id)}
                        className={`relative shrink-0 whitespace-nowrap py-1.5 text-[13px] sm:text-[13.5px] transition-colors cursor-pointer ${
                          isActive
                            ? 'font-semibold text-[#0F172A]'
                            : 'font-normal text-[#64748B] hover:text-[#334155]'
                        }`}
                      >
                        {tab.label}
                        {isActive && (
                          <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0F172A]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {controls && (
              <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-[13px] text-[#334155] sm:w-auto sm:gap-x-5">
                {controls}
              </div>
            )}

            {secondaryControls && (
              <div className="flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[12.5px] sm:w-auto sm:gap-x-3">
                {secondaryControls}
              </div>
            )}
          </div>
        ) : null}

        {/* 中部多视图联动画布 */}
        <div className="w-full">{children}</div>

        {/* 语义图例（可选，精炼单行） */}
        {legend && legend.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-1 text-[11.5px] text-[#64748B] sm:gap-x-5 sm:text-[12px]">
            {legend.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                {item.dashed ? (
                  <span
                    className="inline-block w-4 border-t-2 border-dashed"
                    style={{ borderColor: item.color }}
                  />
                ) : (
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                )}
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* 底部实时动态 KaTeX 公式条 */}
        {formulaLatex && (
          <div className="formula-bar mt-4 flex justify-center px-2 text-center text-[14px] text-[#0F172A] sm:px-3 sm:text-[15px]">
            <MathFormula latex={formulaLatex} display />
          </div>
        )}
      </div>

      {/* 居中图注：交互 5.x.x 标题 */}
      <figcaption className="mt-3 px-1 text-center text-[12.5px] text-[#475569] sm:text-[13px]">
        <span className="font-semibold text-[#0F172A]">{figureCode}</span>
        <span className="mx-1.5 text-[#CBD5E1]">·</span>
        <span>{title}</span>
        {subtitle && <span className="ml-1.5 text-[#94A3B8]">({subtitle})</span>}
      </figcaption>
    </figure>
  );
};

interface SliderControlProps {
  label: string;
  latexLabel?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  digits?: number;
  widthClass?: string;
  accentColor?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}

/** 极简发丝级学术参数滑块（手机端自动撑满行宽方便触控精调） */
export const SliderControl: React.FC<SliderControlProps> = ({
  label,
  latexLabel,
  value,
  min,
  max,
  step,
  unit = '',
  digits = 2,
  widthClass = 'sm:w-32',
  accentColor = '#334155',
  disabled = false,
  onChange,
}) => {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <label
      className={`inline-flex w-full max-w-[340px] items-center justify-between gap-2.5 py-0.5 select-none sm:w-auto sm:max-w-none sm:justify-start sm:gap-2 sm:py-0 ${
        disabled ? 'opacity-45' : ''
      }`}
    >
      <span className="text-[13px] text-[#475569] whitespace-nowrap">
        {latexLabel ? <MathFormula latex={latexLabel} /> : label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`mech-slider min-w-[112px] flex-1 sm:flex-none ${widthClass}`}
        style={{
          background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${pct}%, #CBD5E1 ${pct}%, #CBD5E1 100%)`,
        }}
      />
      <span className="min-w-[3.4rem] text-right font-mono text-[12.5px] font-medium text-[#0F172A] tabular-nums">
        {value.toFixed(digits)}
        {unit ? <span className="ml-0.5 text-[11px] font-normal text-[#64748B]">{unit}</span> : null}
      </span>
    </label>
  );
};

interface PlayControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  playLabel?: string;
  pauseLabel?: string;
  resetLabel?: string;
  speed?: number;
  onSpeedChange?: (speed: number) => void;
  speedOptions?: number[];
}

/** 极简播放/暂停、倍速调节与重置按钮组（适配手机/平板触控点击高度） */
export const PlayControls: React.FC<PlayControlsProps> = ({
  playing,
  onTogglePlay,
  onReset,
  playLabel = '播放',
  pauseLabel = '暂停',
  resetLabel = '重置',
  speed,
  onSpeedChange,
  speedOptions = [0.2, 0.5, 1, 2],
}) => {
  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={onTogglePlay}
        className="inline-flex min-h-[36px] sm:min-h-[30px] items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 sm:px-2.5 py-1 text-[12.5px] font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F1F5F9] cursor-pointer"
      >
        {playing ? <Pause className="h-3.5 w-3.5 text-[#4F6D9A]" /> : <Play className="h-3.5 w-3.5 text-[#0F172A]" />}
        <span>{playing ? pauseLabel : playLabel}</span>
      </button>

      {typeof speed === 'number' && onSpeedChange && (
        <div
          className="inline-flex min-h-[36px] sm:min-h-[30px] items-center rounded-md border border-[#E2E8F0] bg-white p-0.5"
          role="group"
          aria-label="动画速度"
        >
          <span className="px-1.5 text-[11px] text-[#94A3B8] select-none">倍速</span>
          {speedOptions.map((opt) => {
            const active = Math.abs(speed - opt) < 0.01;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onSpeedChange(opt)}
                className={`min-h-[28px] sm:min-h-0 rounded px-2 sm:px-1.5 py-0.5 font-mono text-[11.5px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F172A] font-semibold text-white'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                {opt}×
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onReset}
        title={resetLabel}
        className="inline-flex min-h-[36px] sm:min-h-[30px] items-center gap-1 rounded-md border border-transparent px-2.5 sm:px-2 py-1 text-[12.5px] text-[#64748B] transition-colors hover:border-[#E2E8F0] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{resetLabel}</span>
      </button>
    </div>
  );
};

interface ToggleChipProps {
  active: boolean;
  label: string;
  onClick: () => void;
  accent?: 'blue' | 'amber' | 'red' | 'teal';
}

export const ToggleChip: React.FC<ToggleChipProps> = ({
  active,
  label,
  onClick,
  accent = 'blue',
}) => {
  const accentMap = {
    blue: active
      ? 'border-[#4F6D9A] bg-[#4F6D9A]/10 text-[#2E486E]'
      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#334155]',
    amber: active
      ? 'border-[#D99B26] bg-[#D99B26]/12 text-[#9A6B0E]'
      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#334155]',
    red: active
      ? 'border-[#E11D48] bg-[#E11D48]/10 text-[#BE123C]'
      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#334155]',
    teal: active
      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0F766E]'
      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#334155]',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[34px] sm:min-h-[28px] rounded-full border px-3 py-1 sm:py-0.5 text-[12px] font-medium transition-colors cursor-pointer ${accentMap[accent]}`}
    >
      {label}
    </button>
  );
};
