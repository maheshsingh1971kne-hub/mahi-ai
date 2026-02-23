import React, { Suspense, useMemo, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { AvatarModel } from './AvatarModel';

interface AIAvatarProps {
  isSpeaking: boolean;
  expression?: 'neutral' | 'happy' | 'romantic' | 'sad';
}

class ErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Avatar loading error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * AIAvatar Component
 * Renders a full-screen 3D scene with the holographic AI assistant.
 */
export const AIAvatar: React.FC<AIAvatarProps> = ({ isSpeaking, expression = 'neutral' }) => {
  const fallbackOrb = (
    <mesh position={[0, 1, 0]}>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial 
        color="#0088ff" 
        emissive="#0088ff" 
        emissiveIntensity={2} 
        transparent 
        opacity={0.5} 
      />
    </mesh>
  );

  return (
    <div className="fixed inset-0 z-0 bg-black">
      <Canvas shadows dpr={[1, 2]}>
        {/* Cinematic Camera Setup */}
        <PerspectiveCamera makeDefault position={[0, 1.5, 2.5]} fov={35} />
        
        {/* Lighting for Hologram Aesthetic */}
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} />
        <spotLight 
          position={[0, 5, 5]} 
          angle={0.15} 
          penumbra={1} 
          intensity={1} 
          castShadow 
        />
        
        {/* Blue Rim Light for that futuristic glow */}
        <pointLight position={[0, 1, -2]} intensity={2} color="#0088ff" />
        
        {/* Volumetric Light Beam Effect */}
        <mesh position={[0, 2, -1]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.5, 2, 6, 32]} />
          <meshBasicMaterial 
            color="#0088ff" 
            transparent 
            opacity={0.05} 
            side={THREE.DoubleSide}
          />
        </mesh>
        
        {/* Environment for reflections */}
        <Environment preset="night" />

        <ErrorBoundary fallback={fallbackOrb}>
          <Suspense fallback={fallbackOrb}>
            <group position={[0, -0.5, 0]}>
              <AvatarModel isSpeaking={isSpeaking} expression={expression} />
              
              {/* Soft floor shadow */}
              <ContactShadows 
                opacity={0.4} 
                scale={10} 
                blur={2} 
                far={4} 
                resolution={256} 
                color="#000000" 
              />
            </group>
          </Suspense>
        </ErrorBoundary>

        {/* Post-processing effects could be added here if needed, 
            but standard Three.js materials with emissive properties 
            work well for holograms. */}
      </Canvas>
      
      {/* Overlay Glow Effect */}
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-blue-500/5 to-transparent opacity-50" />
    </div>
  );
};
