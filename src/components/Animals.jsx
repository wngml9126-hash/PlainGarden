import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const DetailedSheep = ({ maxRadius = 3.5, speed = 0.02, scale = 1, initialPos = [0, 0] }) => {
    const groupRef = useRef();
    const headRef = useRef();

    // Wandering State
    // We use refs for logic variables to avoid re-renders, visual updates happen in useFrame
    const state = useRef({
        mode: 'idle', // 'idle' or 'walking'
        pos: new THREE.Vector3(initialPos[0], 0.5, initialPos[1]),
        target: new THREE.Vector3(initialPos[0], 0.5, initialPos[1]),
        nextActionTime: 0,
        rotation: 0
    });

    useFrame((rootState) => {
        const time = rootState.clock.getElapsedTime();
        const s = state.current;
        const group = groupRef.current;
        const head = headRef.current;

        if (!group) return;

        // --- BEHAVIOR LOGIC ---
        if (time > s.nextActionTime) {
            if (s.mode === 'walking') {
                // Arrived or tired, switch to idle
                s.mode = 'idle';
                s.nextActionTime = time + 2 + Math.random() * 3; // Rest for 2-5 seconds
            } else {
                // Pick new target
                s.mode = 'walking';
                s.nextActionTime = time + 5 + Math.random() * 5; // Walk duration limit (safety)

                // Random point within radius
                const angle = Math.random() * Math.PI * 2;
                const r = Math.random() * maxRadius;
                s.target.set(Math.cos(angle) * r, 0.5, Math.sin(angle) * r);
            }
        }

        // --- MOVEMENT ---
        if (s.mode === 'walking') {
            const direction = new THREE.Vector3().subVectors(s.target, s.pos);
            const dist = direction.length();

            if (dist < 0.1) {
                // Arrived early
                s.mode = 'idle';
                s.nextActionTime = time + 1; // Short rest
            } else {
                direction.normalize();
                // Move current pos
                s.pos.add(direction.multiplyScalar(speed));

                // Calculate target rotation (face direction)
                // Math.atan2(x, z) gives angle from Z axis, need to adjust for Model orientation
                const targetRotation = Math.atan2(direction.x, direction.z);

                // Smooth rotation
                // Simple lerp for angle is tricky due to wrap-around, but for small steps it's ok-ish
                // or just snap for now to test
                let rotDiff = targetRotation - s.rotation;
                // Normalize angle to -PI ~ PI
                while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
                while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;

                s.rotation += rotDiff * 0.1;
            }
        }

        // --- ANIMATION UPDATE ---
        group.position.copy(s.pos);
        group.rotation.y = s.rotation;

        // Bounce (Walking only)
        if (s.mode === 'walking') {
            const bounce = Math.abs(Math.sin(time * 10)) * 0.05;
            group.position.y = 0.5 + bounce;
        } else {
            group.position.y = 0.5;
        }

        // Head Bob (Always a little bit)
        if (head) {
            head.rotation.x = Math.sin(time * 3) * 0.05 + 0.2;
            // Look around slightly when idle
            if (s.mode === 'idle') {
                head.rotation.y = Math.sin(time * 1) * 0.2;
            } else {
                head.rotation.y = 0;
            }
        }
    });

    const woolColor = "#F0F0F0";
    const skinColor = "#333333";

    return (
        <group ref={groupRef} scale={scale}>

            {/* --- BODY (Wool) --- */}
            <mesh position={[0, 0.45, 0]} castShadow>
                <dodecahedronGeometry args={[0.45, 0]} />
                <meshStandardMaterial color={woolColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.45, -0.2]} castShadow>
                <dodecahedronGeometry args={[0.4, 0]} />
                <meshStandardMaterial color={woolColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.45, 0.2]} castShadow>
                <dodecahedronGeometry args={[0.42, 0]} />
                <meshStandardMaterial color={woolColor} roughness={0.9} />
            </mesh>


            {/* --- HEAD GROUP --- */}
            <group ref={headRef} position={[0, 0.7, 0.45]}>
                <mesh castShadow>
                    <boxGeometry args={[0.3, 0.35, 0.35]} />
                    <meshStandardMaterial color={skinColor} />
                </mesh>
                <mesh position={[0, 0.2, -0.05]}>
                    <dodecahedronGeometry args={[0.15, 0]} />
                    <meshStandardMaterial color={woolColor} />
                </mesh>
                {/* Eyes */}
                <mesh position={[0.08, 0.05, 0.18]}>
                    <sphereGeometry args={[0.03, 8, 8]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                <mesh position={[0.08, 0.05, 0.205]}>
                    <sphereGeometry args={[0.01, 8, 8]} />
                    <meshStandardMaterial color="black" />
                </mesh>
                <mesh position={[-0.08, 0.05, 0.18]}>
                    <sphereGeometry args={[0.03, 8, 8]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                <mesh position={[-0.08, 0.05, 0.205]}>
                    <sphereGeometry args={[0.01, 8, 8]} />
                    <meshStandardMaterial color="black" />
                </mesh>
                {/* Ears */}
                <mesh position={[0.18, 0.1, -0.05]} rotation={[0, 0, -0.5]}>
                    <boxGeometry args={[0.05, 0.15, 0.1]} />
                    <meshStandardMaterial color={skinColor} />
                </mesh>
                <mesh position={[-0.18, 0.1, -0.05]} rotation={[0, 0, 0.5]}>
                    <boxGeometry args={[0.05, 0.15, 0.1]} />
                    <meshStandardMaterial color={skinColor} />
                </mesh>
            </group>


            {/* --- LEGS --- */}
            <mesh position={[-0.2, 0.2, -0.25]} castShadow>
                <cylinderGeometry args={[0.04, 0.03, 0.45, 8]} />
                <meshStandardMaterial color={skinColor} />
            </mesh>
            <mesh position={[0.2, 0.2, -0.25]} castShadow>
                <cylinderGeometry args={[0.04, 0.03, 0.45, 8]} />
                <meshStandardMaterial color={skinColor} />
            </mesh>
            <mesh position={[-0.2, 0.2, 0.25]} castShadow>
                <cylinderGeometry args={[0.04, 0.03, 0.45, 8]} />
                <meshStandardMaterial color={skinColor} />
            </mesh>
            <mesh position={[0.2, 0.2, 0.25]} castShadow>
                <cylinderGeometry args={[0.04, 0.03, 0.45, 8]} />
                <meshStandardMaterial color={skinColor} />
            </mesh>

        </group>
    );
};

const Animals = () => {
    return (
        <group>
            {/* Sheep 1 - Random wandering */}
            <DetailedSheep initialPos={[2, 0]} maxRadius={3.8} speed={0.015} scale={0.7} />

            {/* Sheep 2 - Random wandering */}
            <DetailedSheep initialPos={[-2, 1]} maxRadius={3.8} speed={0.02} scale={0.5} />
        </group>
    );
};

export default Animals;
