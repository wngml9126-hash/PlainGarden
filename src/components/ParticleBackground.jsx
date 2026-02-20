import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';

const ParticleBackground = () => {
    const sparklesRef = useRef();

    useFrame((state) => {
        // Slowly rotate the particle system
        if (sparklesRef.current) {
            sparklesRef.current.rotation.y -= 0.002;
        }
    });

    return (
        <Sparkles
            ref={sparklesRef}
            count={500}
            scale={10}
            size={2}
            speed={0.4}
            opacity={0.6}
            color="#ffffff"
        />
    );
};

export default ParticleBackground;
