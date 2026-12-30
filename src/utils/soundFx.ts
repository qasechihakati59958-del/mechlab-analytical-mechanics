/**
 * 零外部文件、纯 Web Audio API 轻量学习音效合成器（100% 离线可用）
 * 安全处理 iOS Safari suspended/closed AudioContext 与自动播放拦截
 */

let sharedCtx: AudioContext | null = null;
let resumeInFlight = false;
let pendingCue: { fn: (ctx: AudioContext) => void; at: number } | null = null;

function withAudioCtx(fn: (ctx: AudioContext) => void) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    const ctx = sharedCtx;
    if (ctx.state === 'suspended') {
      // 仅保留最近一次交互提示音，防止自动播放解冻瞬间堆叠爆音
      pendingCue = { fn, at: performance.now() };
      if (!resumeInFlight) {
        resumeInFlight = true;
        ctx
          .resume()
          .then(() => {
            resumeInFlight = false;
            const cue = pendingCue;
            pendingCue = null;
            if (ctx.state === 'running' && cue && performance.now() - cue.at < 350) {
              cue.fn(ctx);
            }
          })
          .catch(() => {
            resumeInFlight = false;
            pendingCue = null;
          });
      }
      return;
    }
    if (ctx.state === 'running') {
      fn(ctx);
    }
  } catch {
    // ignore unsupported audio environments
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  gain.gain.linearRampToValueAtTime(0, now + duration + 0.015);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    try {
      osc.disconnect();
      gain.disconnect();
    } catch {
      // ignore already disconnected nodes
    }
  };
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 答对 / 猜中：随连击数温和升调的五声音阶清脆提示 */
export function playCorrectSound(enabled: boolean, combo = 1) {
  if (!enabled) return;
  withAudioCtx((ctx) => {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = pentatonic[Math.min(Math.max(combo - 1, 0), pentatonic.length - 1)];
    playTone(ctx, base, 0, 0.14, 0.08, 'triangle');
    playTone(ctx, base * 1.25, 0.075, 0.18, 0.07, 'sine');
  });
}

/** 答错 / 反转惊喜：轻柔低沉提醒，不刺耳 */
export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  withAudioCtx((ctx) => {
    playTone(ctx, 240, 0, 0.12, 0.06, 'triangle');
    playTone(ctx, 196, 0.09, 0.16, 0.05, 'sine');
  });
}

/** 完成整套练兵 / 闪电配对通关 / 记忆保鲜过关：清朗三和弦琶音 */
export function playMilestoneSound(enabled: boolean) {
  if (!enabled) return;
  withAudioCtx((ctx) => {
    playTone(ctx, 523.25, 0, 0.18, 0.075, 'triangle');
    playTone(ctx, 659.25, 0.08, 0.2, 0.075, 'triangle');
    playTone(ctx, 783.99, 0.16, 0.24, 0.08, 'sine');
    playTone(ctx, 1046.5, 0.25, 0.36, 0.07, 'sine');
  });
}
