import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/** 同步 KaTeX 公式渲染组件，支持 \textcolor{#...}{} 语义高亮 */
export const MathFormula: React.FC<MathFormulaProps> = ({
  latex,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        output: 'htmlAndMathml',
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-0.5 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/** 解析包含行内 $...$、块级 $$...$$ 公式以及 **加粗** 标记的学术文本 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const renderMathSegments = (segment: string, keyPrefix: string) => {
    const parts: { type: 'text' | 'inline' | 'block'; value: string }[] = [];
    const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(segment)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: segment.slice(lastIndex, match.index) });
      }
      const raw = match[0];
      if (raw.startsWith('$$') && raw.endsWith('$$')) {
        parts.push({ type: 'block', value: raw.slice(2, -2).trim() });
      } else {
        parts.push({ type: 'inline', value: raw.slice(1, -1).trim() });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < segment.length) {
      parts.push({ type: 'text', value: segment.slice(lastIndex) });
    }

    return parts.map((tok, idx) => {
      const k = `${keyPrefix}-${idx}`;
      if (tok.type === 'block') return <MathFormula key={k} latex={tok.value} display />;
      if (tok.type === 'inline') return <MathFormula key={k} latex={tok.value} />;
      return <React.Fragment key={k}>{tok.value}</React.Fragment>;
    });
  };

  const boldSegments = useMemo(() => text.split(/(\*\*[^*]+\*\*)/g), [text]);

  return (
    <span className={className}>
      {boldSegments.map((seg, idx) => {
        if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-[#0F172A]">
              {renderMathSegments(seg.slice(2, -2), `b-${idx}`)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{renderMathSegments(seg, `t-${idx}`)}</React.Fragment>;
      })}
    </span>
  );
};
