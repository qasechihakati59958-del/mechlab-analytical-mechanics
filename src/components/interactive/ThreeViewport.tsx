import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Lock, Move3d } from 'lucide-react';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
}

interface ThreeViewportProps {
  height?: number;
  className?: string;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  fov?: number;
  title?: string;
  hint?: string;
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
  const isTouchLayout = coarse || w < 1024;
  const responsiveHeight =
    w < 640 ? Math.min(baseHeight, 235) : w < 1024 ? Math.min(baseHeight, 265) : baseHeight;
  return { isTouchLayout, height: responsiveHeight };
}

/** 创建极简学术风 3D 文字标签精灵 */
export function createAxisLabelSprite(text: string, color = '#475569', scale = 0.34): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.font = 'italic 54px Georgia, serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

/** 向 Three.js 场景添加极简学术三轴（细灰线条 + 斜体标签；invertZ=true 时将第三轴正方向画向 -Z 以匹配右手物理系 (x,y,z)→(x,z,-y)） */
export function addAcademicAxes3D(
  scene: THREE.Scene,
  length = 2.2,
  labels: [string, string, string] = ['x', 'y', 'z'],
  options?: { invertZ?: boolean }
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.72 });
  const zSign = options?.invertZ ? -1 : 1;

  const makeLine = (from: THREE.Vector3, to: THREE.Vector3) => {
    const geom = new THREE.BufferGeometry().setFromPoints([from, to]);
    return new THREE.Line(geom, mat);
  };

  group.add(makeLine(new THREE.Vector3(-length * 0.2, 0, 0), new THREE.Vector3(length, 0, 0)));
  group.add(makeLine(new THREE.Vector3(0, -length * 0.2, 0), new THREE.Vector3(0, length, 0)));
  group.add(makeLine(new THREE.Vector3(0, 0, -zSign * length * 0.2), new THREE.Vector3(0, 0, zSign * length)));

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
 * 低畸变学术风 Three.js 3D 视口封装
 * 桌面端支持鼠标拖拽旋转与滚轮缩放；手机/平板端默认防误触滚屏锁，可一键切换 3D 触摸旋转
 */
export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  height = 290,
  className = '',
  cameraPosition = [3.6, 2.7, 3.8],
  cameraTarget = [0, 0, 0],
  fov = 34,
  title,
  hint = '拖拽旋转 · 滚轮缩放',
  setup,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const domElementRef = useRef<HTMLCanvasElement | null>(null);
  const setupRef = useRef(setup);
  setupRef.current = setup;

  const [profile, setProfile] = useState(() => getViewportProfile(height));
  const [touchInteractive, setTouchInteractive] = useState(false);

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
    scene.background = new THREE.Color(0xfafbfd);

    const camera = new THREE.PerspectiveCamera(fov, initW / initH, 0.1, 100);
    camera.position.set(...cameraPosition);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = interactiveRef.current ? 'none' : 'pan-y';
    domElementRef.current = renderer.domElement;
    container.appendChild(renderer.domElement);

    // 柔和学术照明
    const ambient = new THREE.AmbientLight(0xffffff, 0.82);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.72);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.35);
    fillLight.position.set(-6, -3, -4);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.enabled = interactiveRef.current;
    controls.target.set(...cameraTarget);
    controls.update();
    controlsRef.current = controls;

    const hooks = setupRef.current({ scene, camera, renderer, controls }) || {};

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (hooks.onFrame) {
        hooks.onFrame(dt, (now - startTime) / 1000);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const observer = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(160, container.clientWidth);
      const h = Math.max(180, container.clientHeight || height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    observer.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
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
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach(disposeMaterial);
        } else if (mat) {
          disposeMaterial(mat);
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/70 bg-[#FAFBFD] ${className}`}
    >
      {(title || profile.isTouchLayout) && (
        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0]/60 bg-[#F8FAFC]/80 px-2.5 sm:px-3 py-1.5 text-[11.5px] font-medium tracking-wide text-[#475569]">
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
        className="relative w-full bg-[#FAFBFD]"
        style={{ height: profile.height }}
      >
        {profile.isTouchLayout && !touchInteractive && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center px-2">
            <span className="rounded-full border border-[#E2E8F0]/90 bg-white/85 px-2.5 py-0.5 text-[10.5px] text-[#64748B] backdrop-blur-xs">
              防误触已开（上下滑动页面流畅）· 点右上角可 3D 旋转
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
