import { useEffect, useRef, useState } from 'react';
import { usePalette } from './theme';
import { Canvas } from '@react-three/fiber';
import { Vector3 } from 'three';
import { OrbitControls, Html, Line } from '@react-three/drei';
import type { Step, Algorithm } from './core/trace';
const point = (i: number, n: number, algorithm: Algorithm): [number, number, number] => {
  if (algorithm === 'stack') return [0, (i - (n - 1) / 2) * 1.05, 0];
  if (algorithm === 'tree') {
    const level = Math.floor(Math.log2(i + 1)),
      first = 2 ** level - 1,
      count = 2 ** level;
    return [((i - first - (count - 1) / 2) * 8) / count, 2 - level * 1.5, 0];
  }
  if (algorithm === 'bfs') {
    const angle = (2 * Math.PI * i) / n;
    return [Math.cos(angle) * 3, Math.sin(angle) * 2.2, 0];
  }
  return [(i - (n - 1) / 2) * 1.3, 0, 0];
};
export default function Scene({
  step,
  algorithm,
  reset,
}: {
  step: Step;
  algorithm: Algorithm;
  reset: number;
}) {
  const colors = usePalette(),
    host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '30px',
    });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  const display = algorithm === 'stack' ? (step.stack ?? []) : step.values;
  const n = display.length;
  return (
    <div className="three-host" ref={host}>
      <Canvas
        frameloop={visible ? 'demand' : 'never'}
        key={reset}
        camera={{ position: [1, 4, Math.max(10, n * 1.2)], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
        style={{ height: 330 }}
      >
        <color attach="background" args={[colors.surface]} />
        <ambientLight intensity={1.8} />
        <directionalLight position={[4, 8, 5]} intensity={3} />
        {step.edges?.map(([a, b], i) => {
          const from = new Vector3(...point(a, n, algorithm)),
            to = new Vector3(...point(b, n, algorithm));
          return algorithm === 'linked' ? (
            <arrowHelper
              key={i}
              args={[
                to.clone().sub(from).normalize(),
                from,
                Math.max(0.1, to.distanceTo(from) - 0.55),
                colors.border,
                0.22,
                0.13,
              ]}
            />
          ) : (
            <Line
              key={i}
              points={[point(a, n, algorithm), point(b, n, algorithm)]}
              color={colors.border}
              lineWidth={2}
            />
          );
        })}
        {display.map((v, i) => {
          const p = point(i, n, algorithm),
            active = step.active.includes(i),
            done = step.done.includes(i) || step.visited?.includes(i);
          return (
            <group key={i} position={p}>
              <mesh>
                <boxGeometry args={[1, 0.8, 0.8]} />
                <meshStandardMaterial
                  color={active ? colors.primary : done ? colors.success : colors.elevated}
                  roughness={0.45}
                />
              </mesh>
              <Html
                center
                position={[0, 0.48, 0.1]}
                style={{
                  color: active ? colors.primaryInk : colors.text,
                  fontSize: 15,
                  pointerEvents: 'none',
                  fontFamily: 'monospace',
                }}
              >
                {v}
              </Html>
              <Html
                center
                position={[0, -0.6, 0]}
                style={{ color: colors.secondary, fontSize: 12, pointerEvents: 'none' }}
              >
                {i}
              </Html>
              {Object.entries(step.pointers)
                .filter(([, v]) => v === i)
                .map(([name], j) => (
                  <Html
                    center
                    key={name}
                    position={[0, 1.1 + j * 0.35, 0]}
                    style={{ color: colors.primary, fontSize: 12, pointerEvents: 'none' }}
                  >
                    {name}
                  </Html>
                ))}
            </group>
          );
        })}
        <OrbitControls makeDefault enablePan enableZoom minDistance={4} maxDistance={35} />
      </Canvas>
    </div>
  );
}
