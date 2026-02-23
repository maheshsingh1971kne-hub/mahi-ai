import { useGLTF } from '@react-three/drei'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface AvatarModelProps {
  isSpeaking: boolean
  expression: 'neutral' | 'happy' | 'romantic' | 'sad'
}

export const AvatarModel: React.FC<AvatarModelProps> = ({
  isSpeaking,
  expression
}) => {
  const group = useRef<THREE.Group>(null!)

  const { scene } = useGLTF('/avatar.glb')

  useFrame((state) => {
    const t = state.clock.getElapsedTime()

    if (group.current) {
      group.current.position.y = Math.sin(t * 2) * 0.05

      if (isSpeaking) {
        group.current.rotation.y = Math.sin(t * 5) * 0.05
      }
    }
  })

  return (
    <primitive
      ref={group}
      object={scene}
      scale={1.3}
      position={[0, 0, 0]}
    />
  )
}