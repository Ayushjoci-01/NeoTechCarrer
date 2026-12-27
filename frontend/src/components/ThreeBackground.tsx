import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Points, Mesh } from "three";

function ParticleField() {
  const ref = useRef<Points>(null);

  const positions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.035;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.06;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#a78bfa" transparent opacity={0.62} sizeAttenuation />
    </points>
  );
}

function FloatingRing() {
  const ref = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * 0.08;
    ref.current.rotation.y += delta * 0.12;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.35;
  });

  return (
    <mesh ref={ref} position={[3.2, 0.2, -3.5]}>
      <torusGeometry args={[2.1, 0.035, 16, 90]} />
      <meshBasicMaterial color="#22D3EE" transparent opacity={0.22} />
    </mesh>
  );
}

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function ThreeBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Rich radial ambient gradients */}
      <div className="absolute inset-0 bg-[#080B16]" />
      <div className="absolute inset-0 bg-grid opacity-70 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_42%,#000_20%,transparent_82%)]" />
      <div className="absolute -top-32 left-[-8%] h-[520px] w-[520px] rounded-full bg-[#8B5CF6]/20 blur-[120px]" />
      <div className="absolute top-[18%] right-[-10%] h-[540px] w-[540px] rounded-full bg-[#22D3EE]/16 blur-[130px]" />
      <div className="absolute bottom-[-18%] left-[32%] h-[480px] w-[580px] rounded-full bg-[#EC4899]/16 blur-[130px]" />

      {/* Lightweight R3F 3D particle & ring canvas */}
      <WebGLErrorBoundary>
        <div className="absolute inset-0 opacity-80">
          <Canvas camera={{ position: [0, 0, 7], fov: 50 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: false }}>
            <ParticleField />
            <FloatingRing />
          </Canvas>
        </div>
      </WebGLErrorBoundary>

      <div className="absolute inset-0 bg-gradient-to-b from-[#080B16]/40 via-transparent to-[#080B16]/85" />
    </div>
  );
}
