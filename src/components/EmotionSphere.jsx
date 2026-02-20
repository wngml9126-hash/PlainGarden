import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

const EmotionSphere = ({ emotionState }) => {
    const meshRef = useRef();

    // Default values
    const { color = '#ffffff', distort = 0.3, speed = 1.5 } = emotionState;

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (meshRef.current) {
            // Gentle rotation
            meshRef.current.rotation.x = time * 0.1;
            meshRef.current.rotation.y = time * 0.15;

            // Interpolate current values to target values for smooth transition
            // (Simplified linear interpolation for now, could use spring later)
            meshRef.current.material.distort = THREE.MathUtils.lerp(meshRef.current.material.distort, distort, 0.05);
            meshRef.current.material.speed = THREE.MathUtils.lerp(meshRef.current.material.speed, speed, 0.05);
            meshRef.current.material.color.lerp(new THREE.Color(color), 0.05);
        }
    });

    return (
        <mesh ref={meshRef} position={[0, 0, 0]}>
            <sphereGeometry args={[1.5, 64, 64]} />
            <MeshDistortMaterial
                color={color}
                envMapIntensity={0.4}
                clearcoat={0.8}
                clearcoatRoughness={0}
                metalness={0.1}
                roughness={0.2}
                distort={distort}
                speed={speed}
            />
        </mesh>
    );
};

export default EmotionSphere;
