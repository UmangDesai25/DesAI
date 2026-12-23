'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
    Float, 
    Text, 
    Sphere, 
    MeshDistortMaterial, 
    Html, 
    Stars, 
    Line,
    Environment,
    OrbitControls
} from '@react-three/drei';
import * as THREE from 'three';

interface AgentNode {
  model: string;
  divergence: number; // 0 (agree) to 1 (conflict)
}

function NeuralAgent({ model, divergence, index, total }: { model: string; divergence: number; index: number; total: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Distribute nodes in a circle
  const angle = (index / total) * Math.PI * 2;
  const radius = 6 + (divergence * 4); // Further if conflicting
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  useFrame((state) => {
    if (meshRef.current) {
        // Pulse scale based on time
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.05;
        meshRef.current.scale.set(pulse, pulse, pulse);
        
        // Jitter if divergence is high
        if (divergence > 0.5) {
            meshRef.current.position.x = x + Math.random() * 0.1 * divergence;
            meshRef.current.position.y = Math.random() * 0.1 * divergence;
            meshRef.current.position.z = z + Math.random() * 0.1 * divergence;
        }
    }
  });

  return (
    <group position={[x, 0, z]}>
        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
            <Sphere ref={meshRef} args={[1, 32, 32]}>
                <MeshDistortMaterial 
                    color={divergence > 0.6 ? "#ef4444" : "#3b82f6"} 
                    speed={2} 
                    distort={divergence * 0.5} 
                    radius={1}
                />
            </Sphere>
            <Html distanceFactor={15} position={[0, 1.5, 0]}>
                <div className="flex flex-col items-center gap-1 pointer-events-none whitespace-nowrap">
                    <span className="px-2 py-1 bg-black/60 border border-white/10 rounded-full text-[10px] font-black uppercase text-white shadow-xl">
                        {model}
                    </span>
                    {divergence > 0.5 && (
                        <span className="text-[8px] font-bold text-red-500 uppercase tracking-widest animate-pulse">Conflicts Detected</span>
                    )}
                </div>
            </Html>
        </Float>
        {/* Connection to Core */}
        <Line 
            points={[[0, 0, 0], [-x, 0, -z]]} 
            color={divergence > 0.6 ? "#ef4444" : "white"} 
            opacity={0.2} 
            transparent 
            lineWidth={0.5} 
        />
    </group>
  );
}

function SynthesisCore() {
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (coreRef.current) {
        coreRef.current.rotation.y += 0.01;
        coreRef.current.rotation.z += 0.005;
        const scale = 2.5 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
        coreRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group>
        <Sphere ref={coreRef} args={[1, 64, 64]}>
            <MeshDistortMaterial 
                color="#8b5cf6" 
                speed={1} 
                distort={0.4} 
                radius={1} 
                roughness={0} 
                metalness={1}
            />
        </Sphere>
        <pointLight intensity={10} color="#8b5cf6" />
    </group>
  );
}

interface WarRoom3DProps {
  debate: { model: string; argument: string }[];
}

export default function WarRoom3D({ debate }: WarRoom3DProps) {
  // Simulate divergence for visualization based on string length variance or presence of negative keywords
  const agents = useMemo(() => {
    return debate.map(d => ({
        model: d.model,
        // Mock conflict detection logic
        divergence: d.argument.toLowerCase().includes('disagree') || d.argument.toLowerCase().includes('however') || d.argument.length < 50 ? 0.8 : 0.2
    }));
  }, [debate]);

  return (
    <div className="w-full h-[600px] relative rounded-[3rem] overflow-hidden border border-white/5 bg-zinc-950">
        <Canvas camera={{ position: [0, 15, 20], fov: 45 }}>
            <color attach="background" args={['#09090b']} />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            
            <SynthesisCore />
            
            {agents.map((agent, i) => (
                <NeuralAgent 
                    key={agent.model} 
                    model={agent.model} 
                    divergence={agent.divergence} 
                    index={i} 
                    total={agents.length} 
                />
            ))}

            <OrbitControls 
                enablePan={false} 
                enableZoom={true} 
                minDistance={10} 
                maxDistance={50} 
                autoRotate 
                autoRotateSpeed={0.5}
            />
            <Environment preset="city" />
        </Canvas>

        {/* Overlay HUD */}
        <div className="absolute top-8 left-8 pointer-events-none space-y-2">
            <h2 className="text-sm font-black uppercase tracking-[0.4em] text-primary">Neural Conflict Space</h2>
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    <span className="text-[8px] font-bold text-muted-foreground uppercase">Consensus</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                    <span className="text-[8px] font-bold text-muted-foreground uppercase">Divergence</span>
                </div>
            </div>
        </div>

        <div className="absolute bottom-8 right-8 text-right pointer-events-none">
            <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 leading-none">DesAI Immersive Engine</p>
            <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">v4.0.0-Stable · Real-time Conflict Drift</p>
        </div>
    </div>
  );
}
