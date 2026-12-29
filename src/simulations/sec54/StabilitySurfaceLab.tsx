import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  InteractiveCard,
  PlayControls,
  SliderControl,
} from '../../components/interactive/InteractiveCard';
import {
  Canvas2D,
  PHYS_COLORS,
  drawAcademicAxes,
} from '../../components/interactive/Canvas2D';
import {
  ThreeViewport,
  addAcademicAxes3D,
  addStudioFloor,
  createBadgeSprite,
  createVectorArrow3D,
} from '../../components/interactive/ThreeViewport';
import { rk4Substep } from '../../physics/rk4';
import { fmt } from '../../physics/analytical';
import { SimulationPresetProp } from '../index';

type SurfaceKind = 'elliptic' | 'peak' | 'saddle';

export const StabilitySurfaceLab: React.FC<{ activePreset?: SimulationPresetProp | null }> = ({
  activePreset,
}) => {
  const [kind, setKind] = useState<SurfaceKind>('elliptic');
  const [sliceC, setSliceC] = useState(0.55);
  const [playing, setPlaying] = useState(true);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [highlighted, setHighlighted] = useState(false);

  const paramsRef = useRef({ kind: 'elliptic' as SurfaceKind, sliceC: 0.55, playing: true, speed: 1 });
  paramsRef.current = { kind, sliceC, playing, speed: animSpeed };

  // 测试质点状态 [q1, q2, dq1, dq2]
  const particleRef = useRef({
    t: 0,
    y: [0.45, 0.35, 0.0, 0.0],
    trail: [] as { q1: number; q2: number }[],
  });
  const [, setTick] = useState(0);

  // 势能函数与海森矩阵系数
  const coeffs = useMemo(() => {
    if (kind === 'elliptic') return { v11: 1.4, v12: 0.25, v22: 0.9 }; // 正定
    if (kind === 'peak') return { v11: -1.2, v12: -0.2, v22: -0.9 }; // 负定
    return { v11: 1.2, v12: 0.0, v22: -1.0 }; // 鞍点（不定）
  }, [kind]);

  const evalV = (q1: number, q2: number, k: SurfaceKind) => {
    if (k === 'elliptic') return 0.5 * (1.4 * q1 * q1 + 0.5 * q1 * q2 + 0.9 * q2 * q2);
    if (k === 'peak') return -0.5 * (1.2 * q1 * q1 + 0.4 * q1 * q2 + 0.9 * q2 * q2);
    return 0.5 * (1.2 * q1 * q1 - 1.0 * q2 * q2);
  };

  const resetParticle = (k = kind) => {
    const start =
      k === 'elliptic'
        ? [0.68, 0.52, -0.35, 0.2]
        : k === 'peak'
          ? [0.18, 0.14, 0.05, 0.02]
          : [0.52, 0.14, 0.0, 0.04];
    particleRef.current = { t: 0, y: start, trail: [{ q1: start[0], q2: start[1] }] };
    setTick((n) => n + 1);
  };

  const defaultSliceFor = (k: SurfaceKind) => (k === 'elliptic' ? 0.55 : k === 'peak' ? -0.45 : 0.25);

  const handleKindChange = (nextKind: SurfaceKind) => {
    setKind(nextKind);
    setSliceC(defaultSliceFor(nextKind));
    resetParticle(nextKind);
  };

  useEffect(() => {
    if (!activePreset || activePreset.payload.modelId !== 'model-5-4-1') return;
    const { tab: targetTab, params } = activePreset.payload;
    const nextKind = (targetTab as SurfaceKind) || kind;
    setKind(nextKind);
    setSliceC(typeof params.sliceC === 'number' ? params.sliceC : defaultSliceFor(nextKind));
    resetParticle(nextKind);
    setPlaying(true);
    setHighlighted(true);
    const id = window.setTimeout(() => setHighlighted(false), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

  const detH = coeffs.v11 * coeffs.v22 - coeffs.v12 * coeffs.v12;
  const stabilityTag =
    kind === 'elliptic'
      ? '\\textcolor{#0D9488}{V_{11}>0,\\; \\det(V_{\\alpha\\beta})>0 \\;(\\text{正定·稳定平衡})}'
      : kind === 'peak'
        ? '\\textcolor{#E11D48}{V_{11}<0,\\; \\det(V_{\\alpha\\beta})>0 \\;(\\text{负定·不稳定})}'
        : '\\textcolor{#E11D48}{\\det(V_{\\alpha\\beta})<0 \\;(\\text{不定·鞍点不稳定})}';

  const formulaLatex = `V(q_1,q_2) = \\frac{1}{2}\\big(${fmt(coeffs.v11, 1)}q_1^2 ${
    coeffs.v12 !== 0 ? `${coeffs.v12 > 0 ? '+' : ''}${fmt(2 * coeffs.v12, 1)}q_1 q_2` : ''
  } ${coeffs.v22 > 0 ? '+' : ''}${fmt(coeffs.v22, 1)}q_2^2\\big), \\quad \\textcolor{#D99B26}{z = ${fmt(sliceC, 2)}}, \\quad \\det(V) = ${fmt(detH, 2)}\\;\\Rightarrow\\;${stabilityTag}`;

  return (
    <InteractiveCard
      id="model-5-4-1"
      figureCode="交互 5.4.1"
      title="势能曲面、等势能截痕与平衡稳定性海森判据（3D 线框截面）"
      highlighted={highlighted}
      tabs={[
        { id: 'elliptic', label: '稳定极小值（椭圆盆）' },
        { id: 'peak', label: '不稳定极大值（山峰）' },
        { id: 'saddle', label: '鞍点（马鞍面）' },
      ]}
      activeTab={kind}
      onTabChange={(id) => handleKindChange(id as SurfaceKind)}
      controls={
        <>
          <SliderControl
            label="水平截面高度 c"
            latexLabel="c"
            value={sliceC}
            min={-1.1}
            max={1.1}
            step={0.05}
            digits={2}
            accentColor={PHYS_COLORS.amber}
            onChange={setSliceC}
          />
          <PlayControls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            onReset={() => resetParticle(kind)}
            resetLabel="重新投放"
            speed={animSpeed}
            onSpeedChange={setAnimSpeed}
          />
        </>
      }
      formulaLatex={formulaLatex}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 左侧 3D 势能曲面（严格呼应参考截图 1 的学术半透明蓝网格 + 金色截痕风格） */}
        <ThreeViewport
          key={kind}
          height={295}
          title="3D 势能曲面 V(q₁, q₂) 与截平面 z = c"
          cameraPosition={[3.6, 2.55, 3.6]}
          cameraTarget={[0, -0.05, 0]}
          legend={[
            { color: '#E11D48', label: '红箭 广义力 F = −∇V' },
            { color: '#D99B26', label: '金线 等势截痕 V = c' },
            { color: kind === 'elliptic' ? '#0D9488' : '#E11D48', label: kind === 'elliptic' ? '绿点 稳定平衡谷底' : '红点 不稳定平衡点' },
          ]}
          setup={({ scene }) => {
            addAcademicAxes3D(scene, 2.0, ['q₁', 'V', 'q₂'], { invertZ: true });
            addStudioFloor(scene, -1.68, 2.15);

            const N = 36;
            const range = 1.5;
            const geom = new THREE.PlaneGeometry(range * 2, range * 2, N, N);
            geom.rotateX(-Math.PI / 2);

            const pos = geom.attributes.position;
            const colors = new Float32Array(pos.count * 3);
            const lowCol = new THREE.Color(0x0d9488);
            const midCol = new THREE.Color(0x4f6d9a);
            const highCol = new THREE.Color(0x94a3b8);
            const tmpCol = new THREE.Color();
            for (let i = 0; i < pos.count; i++) {
              const q1 = pos.getX(i);
              const q2 = -pos.getZ(i);
              const v = Math.max(-1.6, Math.min(1.6, evalV(q1, q2, kind)));
              pos.setY(i, v);
              const t = (v + 1.6) / 3.2;
              if (t < 0.5) tmpCol.copy(lowCol).lerp(midCol, t * 2);
              else tmpCol.copy(midCol).lerp(highCol, (t - 0.5) * 2);
              colors[i * 3] = tmpCol.r;
              colors[i * 3 + 1] = tmpCol.g;
              colors[i * 3 + 2] = tmpCol.b;
            }
            geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            geom.computeVertexNormals();

            // 高度渐变着色半透明学术曲面（立体起伏层次分明）
            const surfaceMesh = new THREE.Mesh(
              geom,
              new THREE.MeshStandardMaterial({
                vertexColors: true,
                transparent: true,
                opacity: 0.58,
                roughness: 0.42,
                metalness: 0.08,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: 1,
                polygonOffsetUnits: 1,
                side: THREE.DoubleSide,
              })
            );
            surfaceMesh.renderOrder = 1;
            scene.add(surfaceMesh);

            // 纤细网格线框
            const wire = new THREE.Mesh(
              geom,
              new THREE.MeshBasicMaterial({
                color: 0x334155,
                wireframe: true,
                transparent: true,
                opacity: 0.24,
                depthWrite: false,
              })
            );
            wire.renderOrder = 2;
            scene.add(wire);

            // 截平面 z = c
            const slicePlane = new THREE.Mesh(
              new THREE.PlaneGeometry(range * 2.15, range * 2.15),
              new THREE.MeshBasicMaterial({
                color: 0xcbd5e1,
                transparent: true,
                opacity: 0.22,
                depthWrite: false,
                side: THREE.DoubleSide,
              })
            );
            slicePlane.rotation.x = -Math.PI / 2;
            slicePlane.position.y = sliceC;
            slicePlane.renderOrder = 0;
            scene.add(slicePlane);

            // 截痕金色高亮线（动态更新）
            const contourPts = new Float32Array(260 * 3);
            const contourGeo = new THREE.BufferGeometry();
            contourGeo.setAttribute('position', new THREE.BufferAttribute(contourPts, 3));
            contourGeo.setDrawRange(0, 0);
            const contourLines = new THREE.LineSegments(
              contourGeo,
              new THREE.LineBasicMaterial({ color: 0xd99b26, linewidth: 2 })
            );
            scene.add(contourLines);

            // 原点平衡点标记与测试质点
            const eqMarker = new THREE.Mesh(
              new THREE.SphereGeometry(0.072, 20, 20),
              new THREE.MeshStandardMaterial({ color: kind === 'elliptic' ? 0x0d9488 : 0xe11d48, roughness: 0.3 })
            );
            scene.add(eqMarker);

            const ball = new THREE.Mesh(
              new THREE.SphereGeometry(0.095, 24, 24),
              new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.22, metalness: 0.3 })
            );
            ball.castShadow = true;
            scene.add(ball);

            // 广义力矢量箭头 F = -∇V（直观看出谷底往里拉、马鞍沿沟往外推）
            const forceArrow = createVectorArrow3D(0xe11d48, { shaftRadius: 0.017, headRadius: 0.048, headLength: 0.13 });
            const forceLabel = createBadgeSprite('F=-∇V', '#BE123C', '#FB7185', 0.23);
            scene.add(forceArrow.group, forceLabel);

            // 质点曲面轨迹
            const maxTr = 200;
            const trPos = new Float32Array(maxTr * 3);
            const trGeo = new THREE.BufferGeometry();
            trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3));
            trGeo.setDrawRange(0, 0);
            const trLine = new THREE.Line(trGeo, new THREE.LineBasicMaterial({ color: 0xe11d48 }));
            scene.add(trLine);

            // 使用 Marching Squares 计算 3D 截面等值线段
            const updateContour = (level: number) => {
              const gridN = 24;
              const segs: number[] = [];
              const step = (2 * range) / gridN;
              for (let ix = 0; ix < gridN; ix++) {
                for (let iz = 0; iz < gridN; iz++) {
                  const x0 = -range + ix * step;
                  const x1 = x0 + step;
                  const y0 = -range + iz * step;
                  const y1 = y0 + step;
                  const corners = [
                    [x0, y0, evalV(x0, y0, kind) - level],
                    [x1, y0, evalV(x1, y0, kind) - level],
                    [x1, y1, evalV(x1, y1, kind) - level],
                    [x0, y1, evalV(x0, y1, kind) - level],
                  ];
                  const edges: [number, number][] = [];
                  for (let e = 0; e < 4; e++) {
                    const a = corners[e];
                    const b = corners[(e + 1) % 4];
                    if ((a[2] <= 0 && b[2] > 0) || (a[2] > 0 && b[2] <= 0)) {
                      const t = a[2] / (a[2] - b[2]);
                      edges.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
                    }
                  }
                  if (edges.length >= 2 && segs.length < 258 * 3) {
                    segs.push(edges[0][0], level + 0.015, -edges[0][1]);
                    segs.push(edges[1][0], level + 0.015, -edges[1][1]);
                  }
                }
              }
              const arr = contourGeo.attributes.position.array as Float32Array;
              const count = Math.min(segs.length / 3, 260);
              for (let i = 0; i < count * 3; i++) arr[i] = segs[i];
              contourGeo.setDrawRange(0, count);
              contourGeo.attributes.position.needsUpdate = true;
            };

            const gradV = (q1: number, q2: number) => {
              if (kind === 'elliptic') return [1.4 * q1 + 0.25 * q2, 0.25 * q1 + 0.9 * q2];
              if (kind === 'peak') return [-(1.2 * q1 + 0.2 * q2), -(0.2 * q1 + 0.9 * q2)];
              return [1.2 * q1, -1.0 * q2];
            };

            const fDir = new THREE.Vector3();
            let lastC = NaN;
            let fCnt = 0;
            return {
              onFrame: (rawDt) => {
                const p = paramsRef.current;
                const dt = rawDt * p.speed;
                slicePlane.position.y = p.sliceC;
                if (Math.abs(p.sliceC - lastC) > 1e-4) {
                  lastC = p.sliceC;
                  updateContour(p.sliceC);
                }

                const s = particleRef.current;
                if (p.playing) {
                  const ode = (_t: number, y: readonly number[]) => {
                    const [q1, q2, dq1, dq2] = y;
                    const [g1, g2] = gradV(q1, q2);
                    const damp = kind === 'elliptic' ? 0.14 : 0.05;
                    return [dq1, dq2, -g1 - damp * dq1, -g2 - damp * dq2];
                  };
                  const res = rk4Substep(ode, s.t, s.y, dt, 6);
                  s.t = res.t;
                  s.y = res.y;
                  const [q1, q2] = s.y;
                  if (Math.abs(q1) > 1.48 || Math.abs(q2) > 1.48) {
                    resetParticle(kind);
                  } else {
                    s.trail.push({ q1, q2 });
                    if (s.trail.length > maxTr) s.trail.shift();
                  }
                }

                const [q1, q2] = s.y;
                const vBall = Math.max(-1.6, Math.min(1.6, evalV(q1, q2, kind)));
                ball.position.set(q1, vBall + 0.09, -q2);

                // 更新 F = -∇V 水平广义力箭头
                const [g1, g2] = gradV(q1, q2);
                fDir.set(-g1, 0, g2); // 物理 (q1, q2) -> Three (q1, y, -q2)
                const fMag = fDir.length();
                const fLen = Math.min(0.88, fMag * 0.45);
                forceArrow.setVector(ball.position, fDir, fLen);
                forceLabel.visible = fLen > 0.14;
                if (forceLabel.visible) {
                  const u = fDir.clone().normalize();
                  forceLabel.position.set(
                    ball.position.x + u.x * (fLen + 0.18),
                    ball.position.y + 0.18,
                    ball.position.z + u.z * (fLen + 0.18)
                  );
                }

                const arr = trGeo.attributes.position.array as Float32Array;
                for (let i = 0; i < s.trail.length; i++) {
                  const pt = s.trail[i];
                  arr[i * 3] = pt.q1;
                  arr[i * 3 + 1] = Math.max(-1.6, Math.min(1.6, evalV(pt.q1, pt.q2, kind))) + 0.03;
                  arr[i * 3 + 2] = -pt.q2;
                }
                trGeo.setDrawRange(0, s.trail.length);
                trGeo.attributes.position.needsUpdate = true;

                fCnt++;
                if (fCnt % 2 === 0) setTick((n) => (n + 1) % 10000);
              },
            };
          }}
        />

        {/* 右侧 2D 等势截痕图 + 测试质点扰动轨迹 */}
        <Canvas2D
          height={295}
          title="2D 等势截痕 V(q₁, q₂) = c 与微小扰动轨迹"
          deps={[kind, sliceC, particleRef.current.t]}
          draw={(ctx, w, h) => {
            const tf = drawAcademicAxes(
              ctx,
              w,
              h,
              { xMin: -1.6, xMax: 1.6, yMin: -1.6, yMax: 1.6 },
              { xLabel: 'q₁', yLabel: 'q₂', xTicks: [-1.5, -0.75, 0, 0.75, 1.5], yTicks: [-1.5, -0.75, 0, 0.75, 1.5] }
            );

            // 辅助函数：绘制 2D 等值线
            const drawLevel = (level: number, color: string, lw: number, fillSoft = false) => {
              const gridN = 40;
              const range = 1.6;
              const step = (2 * range) / gridN;
              ctx.save();
              ctx.strokeStyle = color;
              ctx.lineWidth = lw;
              ctx.beginPath();
              for (let ix = 0; ix < gridN; ix++) {
                for (let iy = 0; iy < gridN; iy++) {
                  const x0 = -range + ix * step;
                  const x1 = x0 + step;
                  const y0 = -range + iy * step;
                  const y1 = y0 + step;
                  const v00 = evalV(x0, y0, kind) - level;
                  const v10 = evalV(x1, y0, kind) - level;
                  const v11 = evalV(x1, y1, kind) - level;
                  const v01 = evalV(x0, y1, kind) - level;
                  if (fillSoft && v00 < 0 && v11 < 0 && kind === 'elliptic') {
                    ctx.fillStyle = 'rgba(217, 155, 38, 0.13)';
                    ctx.fillRect(tf.toX(x0), tf.toY(y1), tf.toX(x1) - tf.toX(x0), tf.toY(y0) - tf.toY(y1));
                  }
                  const corners = [
                    [x0, y0, v00],
                    [x1, y0, v10],
                    [x1, y1, v11],
                    [x0, y1, v01],
                  ];
                  const pts: [number, number][] = [];
                  for (let e = 0; e < 4; e++) {
                    const a = corners[e];
                    const b = corners[(e + 1) % 4];
                    if ((a[2] <= 0 && b[2] > 0) || (a[2] > 0 && b[2] <= 0)) {
                      const t = a[2] / (a[2] - b[2]);
                      pts.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
                    }
                  }
                  if (pts.length >= 2) {
                    ctx.moveTo(tf.toX(pts[0][0]), tf.toY(pts[0][1]));
                    ctx.lineTo(tf.toX(pts[1][0]), tf.toY(pts[1][1]));
                  }
                }
              }
              ctx.stroke();
              ctx.restore();
            };

            // 背景等值线族
            for (const lv of [-0.9, -0.4, 0, 0.4, 0.9]) {
              drawLevel(lv, '#CBD5E1', 1);
            }
            // 当前截高金色截痕
            drawLevel(sliceC, PHYS_COLORS.amber, 2.5, true);

            // 质点轨迹
            const tr = particleRef.current.trail;
            if (tr.length > 1) {
              ctx.save();
              ctx.strokeStyle = PHYS_COLORS.red;
              ctx.lineWidth = 1.9;
              ctx.beginPath();
              tr.forEach((pt, i) => {
                const px = tf.toX(pt.q1);
                const py = tf.toY(pt.q2);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              });
              ctx.stroke();
              ctx.restore();
            }

            // 原点平衡点与当前质点
            const [q1, q2] = particleRef.current.y;
            ctx.save();
            ctx.fillStyle = kind === 'elliptic' ? PHYS_COLORS.teal : PHYS_COLORS.red;
            ctx.beginPath();
            ctx.arc(tf.toX(0), tf.toY(0), 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = PHYS_COLORS.amber;
            ctx.beginPath();
            ctx.arc(tf.toX(q1), tf.toY(q2), 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
          }}
        />
      </div>
    </InteractiveCard>
  );
};
