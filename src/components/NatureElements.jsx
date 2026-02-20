import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Tree = ({ position, scale = 1, onClick, isAxeMode }) => {
    const groupRef = useRef();
    const [hover, setHover] = useState(false);

    // Sway animation
    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (groupRef.current) {
            // Sway
            groupRef.current.rotation.z = Math.sin(time * 0.5 + position[0]) * 0.05;

            // Scale up on hover
            const targetScale = hover ? scale * 1.2 : scale;
            groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        }
    });

    // Color Logic
    // Normal: #4CAF50 -> #66BB6A (Hover)
    // Axe Mode: #4CAF50 -> #FF5252 (Red Hover)
    const baseColor = "#4CAF50";
    const lighterColor = "#66BB6A";
    const dangerColor = "#FF5252";
    const dangerLighterColor = "#FF8A80";

    const getLeafColor1 = () => {
        if (isAxeMode && hover) return dangerColor;
        if (hover) return lighterColor;
        return baseColor;
    };

    const getLeafColor2 = () => {
        if (isAxeMode && hover) return dangerLighterColor;
        if (hover) return "#81C784";
        return lighterColor;
    };

    return (
        <group
            ref={groupRef}
            position={position}
            scale={scale}
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            onPointerOver={() => {
                // Change cursor based on mode
                document.body.style.cursor = isAxeMode ? 'crosshair' : 'pointer';
                setHover(true);
            }}
            onPointerOut={() => {
                document.body.style.cursor = 'auto';
                setHover(false);
            }}
        >
            {/* Trunk */}
            <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.15, 1, 8]} />
                <meshStandardMaterial color="#8B4513" />
            </mesh>
            {/* Leaves 1 */}
            <mesh position={[0, 1.2, 0]} castShadow>
                <coneGeometry args={[0.6, 1.5, 8]} />
                <meshStandardMaterial color={getLeafColor1()} />
            </mesh>
            {/* Leaves 2 */}
            <mesh position={[0, 1.8, 0]} castShadow>
                <coneGeometry args={[0.4, 1.2, 8]} />
                <meshStandardMaterial color={getLeafColor2()} />
            </mesh>
        </group>
    );
};

const NatureElements = ({ trees = [], onTreeClick, isAxeMode }) => {
    return (
        <group>
            {trees.map((tree) => {
                return (
                    <Tree
                        key={tree.id}
                        position={[tree.x, 0.5, tree.z]}
                        scale={0.5 + (tree.id % 5) * 0.1}
                        onClick={() => onTreeClick(tree)}
                        isAxeMode={isAxeMode}
                    />
                );
            })}
        </group>
    );
};

export default NatureElements;
