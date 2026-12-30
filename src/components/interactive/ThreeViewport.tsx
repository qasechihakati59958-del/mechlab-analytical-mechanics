import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Lock, Move3d } from 'lucide-react';
import { MATH_SERIF_FONT_FAMILY, UI_FONT_FAMILY } from './Canvas2D';

const X_AXIS = new THREE.Vector3(1, 0, 0);

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
}

export interface ThreeLegendItem {
  color: string;
  label: string;
}

interface ThreeViewportProps {
  height?: number;
  className?: string;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  fov?: number;
  title?: string;
  hint?: string;
  /** 底部极简图例条（说明受力箭头/颜色含义，不遮挡 3D 画面） */
  legend?: ThreeLegendItem[];
  /** 初始化 3D 场景并返回每帧更新回调与清理函数 */
  setup: (ctx: ThreeSceneContext) => {
    onFrame?: (dt: number, elapsed: number) => void;
    dispose?: () => void;
  } | void;
}

function getViewportProfile(baseHeight: number) {
  if (typeof window === 'undefined') {
    return { isTouchLayout: false, height: baseHeight };
  }
  const w = window.innerWidth;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const isTouchLayout = coarse;
  const responsiveHeight =
    w < 640 ? Math.min(baseHeight, 250) : w < 1024 ? Math.min(baseHeight, 275) : baseHeight;
  return { isTouchLayout, height: responsiveHeight };
}

/** 创建极简学术风 3D 坐标轴字母精灵（经典衬线斜体，高分清晰） */
export function createAxisLabelSprite(text: string, color = '#475569', scale = 0.34): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 160, 160);
    ctx.font = `italic 700 72px ${MATH_SERIF_FONT_FAMILY}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 80, 80);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale, scale, 1);
  sprite.renderOrder = 18;
  return sprite;
}

/** 创建高分学术胶囊文字精灵（纯数学字母用衬线斜体，含中文则用 UI 字体） */
export function createBadgeSprite(
  text: string,
  color = '#0F172A',
  borderColor = '#CBD5E1',
  heightScale = 0.25
): THREE.Sprite {
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const hasCjk = /[\u4e00-\u9fff]/.test(text);
  const font = hasCjk
    ? `700 44px ${UI_FONT_FAMILY}`
    : `italic 700 48px ${MATH_SERIF_FONT_FAMILY}`;
  let textW = 64;
  if (mctx) {
    mctx.font = font;
    textW = Math.ceil(mctx.measureText(text).width);
  }
  const padX = 28;
  const bh = 74;
  const bw = Math.max(76, textW + padX * 2);
  const cw = bw + 16;
  const ch = bh + 16;

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, cw, ch);
    const bx = 8;
    const by = 8;
    const r = bh * 0.5;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cw * 0.5, ch * 0.52);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(heightScale * (cw / ch), heightScale, 1);
  sprite.renderOrder = 24;
  return sprite;
}

/** 创建实体圆柱+圆锥 3D 矢量箭头（比 1px 线箭头更有体积感，支持实时更新方向与长度） */
export interface VectorArrow3D {
  group: THREE.Group;
  setVector: (origin: THREE.Vector3, dir: THREE.Vector3, length: number) => void;
  setVisible: (visible: boolean) => void;
}

export function createVectorArrow3D(
  color: number,
  options?: { shaftRadius?: number; headRadius?: number; headLength?: number }
): VectorArrow3D {
  const shaftRadius = options?.shaftRadius ?? 0.019;
  const headRadius = options?.headRadius ?? 0.052;
  const headLength = options?.headLength ?? 0.145;

  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.34,
    metalness: 0.12,
  });

  // 单位高度沿 +Y 轴
  const shaftGeo = new THREE.CylinderGeometry(shaftRadius, shaftRadius, 1, 14);
  shaftGeo.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.castShadow = true;

  const headGeo = new THREE.ConeGeometry(headRadius, 1, 16);
  headGeo.translate(0, 0.5, 0);
  const head = new THREE.Mesh(headGeo, mat);
  head.castShadow = true;

  group.add(shaft, head);
  const up = new THREE.Vector3(0, 1, 0);
  const unitDir = new THREE.Vector3();

  const setVector = (origin: THREE.Vector3, dir: THREE.Vector3, length: number) => {
    const dirLenSq = dir.lengthSq();
    if (
      !Number.isFinite(length) ||
      length < 0.04 ||
      !Number.isFinite(dirLenSq) ||
      dirLenSq < 1e-8 ||
      !Number.isFinite(origin.lengthSq())
    ) {
      group.visible = false;
      return;
    }
    const safeLen = length;
    group.visible = true;
    group.position.copy(origin);
    unitDir.copy(dir).normalize();
    if (unitDir.y < -0.9999) {
      group.quaternion.setFromAxisAngle(X_AXIS, Math.PI);
    } else {
      group.quaternion.setFromUnitVectors(up, unitDir);
    }
    const hLen = Math.min(headLength, safeLen * 0.42);
    const sLen = Math.max(0.01, safeLen - hLen);
    shaft.scale.set(1, sLen, 1);
    head.position.set(0, sLen, 0);
    head.scale.set(1, hLen, 1);
  };

  return {
    group,
    setVector,
    setVisible: (v: boolean) => {
      group.visible = v;
    },
  };
}

/** 创建绕竖直 +Y 轴右手逆时针旋转的 3D 弧形方向箭头（匹配 rotation.y += ω·dt） */
export function createCurvedSpinArrow(radius = 0.34, color = 0xd99b26): THREE.Group {
  const group = new THREE.Group();
  const arcSpan = Math.PI * 1.45;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.18 });

  const arcGeo = new THREE.TorusGeometry(radius, 0.015, 12, 36, arcSpan);
  arcGeo.rotateX(-Math.PI / 2);
  const arcMesh = new THREE.Mesh(arcGeo, mat);
  group.add(arcMesh);

  // 末端圆锥箭头（俯视逆时针，(cos a, 0, -sin a) 切向为 (-sin a, 0, -cos a)）
  const coneGeo = new THREE.ConeGeometry(0.048, 0.12, 14);
  const cone = new THREE.Mesh(coneGeo, mat);
  const endX = radius * Math.cos(arcSpan);
  const endZ = -radius * Math.sin(arcSpan);
  cone.position.set(endX, 0, endZ);
  const tanDir = new THREE.Vector3(-Math.sin(arcSpan), 0, -Math.cos(arcSpan)).normalize();
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tanDir);
  group.add(cone);

  return group;
}

/** 添加极简学术浅色圆盘底座（接收柔和投影 + 同心透视参考环，瞬间建立空间纵深感） */
export function addStudioFloor(scene: THREE.Scene, y = -1.45, radius = 1.95): THREE.Group {
  const group = new THREE.Group();
  group.position.y = y;

  // 哑光台面（接收阴影）
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 64),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.receiveShadow = true;
  group.add(disc);

  // 极细外圈收边环
  const rimGeo = new THREE.TorusGeometry(radius, 0.012, 10, 64);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(
    rimGeo,
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 })
  );
  rim.position.y = 0.002;
  group.add(rim);

  // 内同心参考环 + 十字参考线（极淡，强化透视感且不抢眼）
  const ringMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.55,
  });
  for (const frac of [0.5, 0.82]) {
    const pts: THREE.Vector3[] = [];
    const r = radius * frac;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(r * Math.cos(a), 0.004, r * Math.sin(a)));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
  }

  const crossMat = new THREE.LineBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.75,
  });
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-radius * 0.96, 0.004, 0),
        new THREE.Vector3(radius * 0.96, 0.004, 0),
      ]),
      crossMat
    )
  );
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.004, -radius * 0.96),
        new THREE.Vector3(0, 0.004, radius * 0.96),
      ]),
      crossMat
    )
  );

  scene.add(group);
  return group;
}

/** 向 Three.js 场景添加极简学术三轴（细灰线条 + 斜体标签；invertZ=true 时将第三轴正方向画向 -Z 以匹配右手物理系 (x,y,z)→(x,z,-y)） */
export function addAcademicAxes3D(
  scene: THREE.Scene,
  length = 2.2,
  labels: [string, string, string] = ['x', 'y', 'z'],
  options?: { invertZ?: boolean }
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.65 });
  const zSign = options?.invertZ ? -1 : 1;

  const makeLine = (from: THREE.Vector3, to: THREE.Vector3) => {
    const geom = new THREE.BufferGeometry().setFromPoints([from, to]);
    return new THREE.Line(geom, mat);
  };

  group.add(makeLine(new THREE.Vector3(-length * 0.18, 0, 0), new THREE.Vector3(length, 0, 0)));
  group.add(makeLine(new THREE.Vector3(0, -length * 0.18, 0), new THREE.Vector3(0, length, 0)));
  group.add(makeLine(new THREE.Vector3(0, 0, -zSign * length * 0.18), new THREE.Vector3(0, 0, zSign * length)));

  const lx = createAxisLabelSprite(labels[0]);
  lx.position.set(length + 0.18, 0, 0);
  const ly = createAxisLabelSprite(labels[1]);
  ly.position.set(0, length + 0.18, 0);
  const lz = createAxisLabelSprite(labels[2]);
  lz.position.set(0, 0, zSign * (length + 0.18));

  group.add(lx, ly, lz);
  scene.add(group);
  return group;
}

/**
 * 学术级立体光影 Three.js 3D 视口封装
 * - 3 点柔光摄影棚照明 + PCF 柔和投影 + 3x Retina 锐利渲染
 * - 桌面端支持鼠标拖拽旋转与滚轮缩放；手机/平板端默认防误触滚屏锁，可一键切换 3D 触摸旋转
 */
export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  height = 290,
  className = '',
  cameraPosition = [3.6, 2.7, 3.8],
  cameraTarget = [0, 0, 0],
  fov = 34,
  title,
  hint = '拖拽旋转 · 滚轮缩放',
  legend,
  setup,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const domElementRef = useRef<HTMLCanvasElement | null>(null);
  const setupRef = useRef(setup);
  setupRef.current = setup;

  const [profile, setProfile] = useState(() => getViewportProfile(height));
  const [touchInteractive, setTouchInteractive] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const effectiveInteractive = !profile.isTouchLayout || touchInteractive;
  const interactiveRef = useRef(effectiveInteractive);
  interactiveRef.current = effectiveInteractive;

  useEffect(() => {
    const onResize = () => setProfile(getViewportProfile(height));
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [height]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = effectiveInteractive;
    }
    if (domElementRef.current) {
      domElementRef.current.style.touchAction = effectiveInteractive ? 'none' : 'pan-y';
    }
  }, [effectiveInteractive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initW = Math.max(160, container.clientWidth);
    const initH = Math.max(180, container.clientHeight || height);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f7fb);
    scene.fog = new THREE.Fog(0xf4f7fb, 11.5, 25);

    const camera = new THREE.PerspectiveCamera(fov, initW / initH, 0.1, 100);
    camera.position.set(...cameraPosition);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setWebglFailed(true);
      return;
    }
    setWebglFailed(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.domElement.style.display = 'block';
    domElementRef.current = renderer.domElement;
    container.appendChild(renderer.domElement);

    // 学术摄影棚三点立体布光（天光漫反射 + 柔和主投影光 + 冷色轮廓光）
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.72);
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 3.2;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    rimLight.position.set(-5.5, 3.2, -4.5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.enabled = interactiveRef.current;
    // OrbitControls 构造函数会无条件将 touchAction 设为 'none'，必须在其后覆写才能确保移动端初始上下滑动不卡死
    renderer.domElement.style.touchAction = interactiveRef.current ? 'none' : 'pan-y';
    controls.target.set(...cameraTarget);
    controls.update();
    controlsRef.current = controls;

    const hooks = setupRef.current({ scene, camera, renderer, controls }) || {};

    let rafId = 0;
    let isVisible = true;
    let isDisposed = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = (now: number) => {
      if (isDisposed || !isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (hooks.onFrame) {
        hooks.onFrame(dt, (now - startTime) / 1000);
      }
      controls.update();
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && !isDisposed && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    // 首次立即渲染一帧，避免离屏或首帧空白
    if (hooks.onFrame) {
      hooks.onFrame(0, 0);
    }
    controls.update();
    renderer.render(scene, camera);
    startLoop();

    const visObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isVisible = entry ? entry.isIntersecting : true;
              if (isVisible) {
                startLoop();
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    visObserver?.observe(container);

    const observer = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(160, container.clientWidth);
      const h = Math.max(180, container.clientHeight || height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      if (!isVisible) renderer.render(scene, camera);
    });
    observer.observe(container);

    return () => {
      isDisposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      visObserver?.disconnect();
      observer.disconnect();
      controlsRef.current = null;
      domElementRef.current = null;
      if (hooks.dispose) hooks.dispose();
      controls.dispose();
      const disposeMaterial = (m: THREE.Material) => {
        if ('map' in m && (m as THREE.SpriteMaterial).map) {
          (m as THREE.SpriteMaterial).map?.dispose();
        }
        m.dispose();
      };
      scene.traverse((obj) => {
        // 避免销毁 THREE.Sprite 共享的全局单例几何体
        if (!(obj instanceof THREE.Sprite) && (obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach(disposeMaterial);
        } else if (mat) {
          disposeMaterial(mat);
        }
        if (obj instanceof THREE.Light && typeof obj.dispose === 'function') {
          obj.dispose();
        }
      });
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/80 bg-[#F4F7FB] ${className}`}
    >
      {(title || profile.isTouchLayout) && (
        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/70 bg-[#F8FAFC]/90 px-2.5 sm:px-3 py-1.5 text-[11.5px] font-medium tracking-wide text-[#475569]">
          <span className="truncate">{title ?? '3D 视口'}</span>
          {profile.isTouchLayout ? (
            <button
              type="button"
              onClick={() => setTouchInteractive((v) => !v)}
              aria-pressed={touchInteractive}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                touchInteractive
                  ? 'border-[#4F6D9A] bg-[#4F6D9A] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155]'
              }`}
            >
              {touchInteractive ? (
                <>
                  <Lock className="h-3 w-3" />
                  <span>锁定滚屏</span>
                </>
              ) : (
                <>
                  <Move3d className="h-3 w-3 text-[#4F6D9A]" />
                  <span>开启 3D 旋转</span>
                </>
              )}
            </button>
          ) : (
            hint && <span className="ml-2 shrink-0 text-[10.5px] font-normal text-[#94A3B8]">{hint}</span>
          )}
        </div>
      )}
      <div
        ref={containerRef}
        className="relative w-full bg-[#F4F7FB]"
        style={{ height: profile.height }}
      >
        {webglFailed ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-[12px] text-[#475569]">
            <span className="font-semibold text-[#0F172A]">当前浏览器环境未启用 WebGL 3D 加速</span>
            <span className="text-[11px] text-[#64748B]">
              请开启浏览器硬件加速或切换至现代浏览器查看 3D 模型，右侧 2D 分析图仍可正常交互。
            </span>
          </div>
        ) : (
          profile.isTouchLayout && (
            <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center px-2">
              <span className="rounded-full border border-[#E2E8F0] bg-white/90 px-2.5 py-0.5 text-[10.5px] text-[#475569] shadow-2xs backdrop-blur">
                {touchInteractive
                  ? '3D 旋转已开启（单指旋转 · 双指缩放）'
                  : '防误触已开（上下滑动流畅）· 点右上角可 3D 旋转'}
              </span>
            </div>
          )
        )}
      </div>
      {legend && legend.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2E8F0]/70 bg-white px-3 py-1.5 text-[11px] text-[#475569]">
          {legend.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
