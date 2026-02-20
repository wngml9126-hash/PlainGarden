import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import NatureElements from './NatureElements';
import Animals from './Animals';

const FloatingIsland = ({ trees, onTreeClick, isAxeMode }) => {
    const islandRef = useRef();

    useFrame((state) => {
        // Gentle floating
        const t = state.clock.getElapsedTime();
        islandRef.current.position.y = Math.sin(t * 0.5) * 0.1;
        islandRef.current.rotation.y = Math.sin(t * 0.1) * 0.05;
    });

    return (
        <group ref={islandRef} position={[0, -1, 0]}>
            {/* Main Landmass */}
            <mesh receiveShadow position={[0, -0.5, 0]}>
                {/* Flattened sphere or cylinder for the island base */}
                <cylinderGeometry args={[5, 3, 2, 8]} />
                <meshStandardMaterial color="#8BC34A" flatShading />
            </mesh>

            {/* Dirt underneath */}
            <mesh position={[0, -2, 0]}>
                <coneGeometry args={[3, 2, 8]} />
                <meshStandardMaterial color="#5D4037" flatShading />
            </mesh>

            {/* Pass trees to NatureElements */}
            <NatureElements trees={trees} onTreeClick={onTreeClick} isAxeMode={isAxeMode} />
            <Animals />
        </group>
    );
};

export default FloatingIsland;
