import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const KATEX_CACHE_LIMIT = 2000;
const katexHtmlCache = new Map<string, string>();

function renderKatexCached(latex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}:${latex}`;
  const cached = katexHtmlCache.get(key);
  if (cached !== undefined) return cached;

  let html: string;
  try {
    html = katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      output: 'htmlAndMathml',
    });
  } catch {
    html = escapeHtml(latex);
  }
  if (katexHtmlCache.size >= KATEX_CACHE_LIMIT) {
    katexHtmlCache.clear();
  }
  katexHtmlCache.set(key, html);
  return html;
}

/** 同步 KaTeX 公式渲染组件（带内存缓存），支持 \textcolor{#...}{} 语义高亮 */
export const MathFormula: React.FC<MathFormulaProps> = React.memo(({
  latex,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => renderKatexCached(latex, display), [latex, display]);

  if (display) {
    return (
      <span
        className={`block w-full max-w-full overflow-x-auto overflow-y-hidden px-1 py-0.5 ${className}`}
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
});

interface MathTextProps {
  text: string;
  className?: string;
}

/** 解析包含行内 $...$、块级 $$...$$ 公式以及 **加粗** 标记的学术文本 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const tokens = useMemo(() => {
    // 先切分 $$...$$ 与 $...$，避免公式内的 * 或 ** 破坏加粗匹配；支持 \$ 字面美元符转义
    const parts: { type: 'text' | 'inline' | 'block'; value: string }[] = [];
    const mathRegex = /\\\$|\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\\n])+?\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = mathRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
      }
      const raw = match[0];
      if (raw === '\\$') {
        parts.push({ type: 'text', value: '$' });
      } else if (raw.startsWith('$$') && raw.endsWith('$$')) {
        parts.push({ type: 'block', value: raw.slice(2, -2).trim() });
      } else {
        parts.push({ type: 'inline', value: raw.slice(1, -1).trim() });
      }
      lastIndex = mathRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', value: text.slice(lastIndex) });
    }

    // 统计非公式文本中的 ** 出现总次数，若为奇数则把最后一个孤立 ** 视为普通文本
    let totalMarkers = 0;
    for (const part of parts) {
      if (part.type === 'text') {
        let idx = 0;
        while ((idx = part.value.indexOf('**', idx)) !== -1) {
          totalMarkers += 1;
          idx += 2;
        }
      }
    }
    const maxValidMarkers = totalMarkers % 2 === 0 ? totalMarkers : totalMarkers - 1;

    // 保留跨公式的 **加粗** 状态机（支持 **广义冲量 $Q_\alpha^*$** 等混合写法）
    const rendered: { bold: boolean; items: { type: 'text' | 'inline' | 'block'; value: string }[] }[] = [];
    let boldOpen = false;
    let seenMarkers = 0;
    const pushItem = (item: { type: 'text' | 'inline' | 'block'; value: string }) => {
      const last = rendered[rendered.length - 1];
      if (last && last.bold === boldOpen && item.type !== 'block') {
        last.items.push(item);
      } else {
        rendered.push({ bold: item.type === 'block' ? false : boldOpen, items: [item] });
      }
    };

    for (const part of parts) {
      if (part.type !== 'text') {
        pushItem(part);
        continue;
      }
      const chunks = part.value.split('**');
      chunks.forEach((chunk, idx) => {
        if (chunk.length > 0) pushItem({ type: 'text', value: chunk });
        if (idx < chunks.length - 1) {
          if (seenMarkers < maxValidMarkers) {
            boldOpen = !boldOpen;
            seenMarkers += 1;
          } else {
            pushItem({ type: 'text', value: '**' });
          }
        }
      });
    }
    return rendered;
  }, [text]);

  return (
    <span className={className}>
      {tokens.map((group, gIdx) => {
        const inner = group.items.map((tok, iIdx) => {
          const k = `${gIdx}-${iIdx}`;
          if (tok.type === 'block') {
            return (
              <span key={k} className="my-1.5 block">
                <MathFormula latex={tok.value} display />
              </span>
            );
          }
          if (tok.type === 'inline') return <MathFormula key={k} latex={tok.value} />;
          return <React.Fragment key={k}>{tok.value}</React.Fragment>;
        });

        if (group.bold) {
          return (
            <strong key={gIdx} className="font-semibold text-current">
              {inner}
            </strong>
          );
        }
        return <React.Fragment key={gIdx}>{inner}</React.Fragment>;
      })}
    </span>
  );
};
