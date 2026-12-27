import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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

/** 向 Three.js 场景添加极简学术三轴（细灰线条 + x, y, z 斜体标签） */
export function addAcademicAxes3D(
  scene: THREE.Scene,
  length = 2.2,
  labels: [string, string, string] = ['x', 'y', 'z']
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.72 });

  const makeLine = (from: THREE.Vector3, to: THREE.Vector3) => {
    const geom = new THREE.BufferGeometry().setFromPoints([from, to]);
    return new THREE.Line(geom, mat);
  };

  group.add(makeLine(new THREE.Vector3(-length * 0.2, 0, 0), new THREE.Vector3(length, 0, 0)));
  group.add(makeLine(new THREE.Vector3(0, -length * 0.2, 0), new THREE.Vector3(0, length, 0)));
  group.add(makeLine(new THREE.Vector3(0, 0, -length * 0.2), new THREE.Vector3(0, 0, length)));

  const lx = createAxisLabelSprite(labels[0]);
  lx.position.set(length + 0.18, 0, 0);
  const ly = createAxisLabelSprite(labels[1]);
  ly.position.set(0, length + 0.18, 0);
  const lz = createAxisLabelSprite(labels[2]);
  lz.position.set(0, 0, length + 0.18);

  group.add(lx, ly, lz);
  scene.add(group);
  return group;
}

/**
 * 低畸变学术风 Three.js 3D 视口封装
 * 支持鼠标拖拽旋转与滚轮缩放，柔和白底照明，自动回收 WebGL 资源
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
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(160, container.clientWidth);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfafbfd);

    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
    camera.position.set(...cameraPosition);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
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
    controls.target.set(...cameraTarget);
    controls.update();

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
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    });
    observer.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      if (hooks.dispose) hooks.dispose();
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height]);

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md border border-[#E2E8F0]/70 bg-[#FAFBFD] ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between border-b border-[#E2E8F0]/60 bg-[#F8FAFC]/80 px-3 py-1.5 text-[11.5px] font-medium tracking-wide text-[#475569]">
          <span className="truncate">{title}</span>
          {hint && <span className="ml-2 shrink-0 text-[10.5px] font-normal text-[#94A3B8]">{hint}</span>}
        </div>
      )}
      <div ref={containerRef} className="relative w-full bg-[#FAFBFD]" style={{ height }} />
    </div>
  );
};
