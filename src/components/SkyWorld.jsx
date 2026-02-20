import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Cloud, Environment, Sphere } from '@react-three/drei';
import * as THREE from 'three';

const RainParticles = ({ count = 500, speedFactor = 1, opacity = 0.4, size = [0.01, 0.2, 0.01] }) => {
    const mesh = useRef();

    // Generate particles with random positions and individual speeds
    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 20;
            const y = Math.random() * 20;
            const z = (Math.random() - 0.5) * 20;
            // Random speed base
            const speed = (0.1 + Math.random() * 0.1) * speedFactor;
            temp.push({ x, y, z, speed });
        }
        return temp;
    }, [count, speedFactor]);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame(() => {
        if (!mesh.current) return;

        particles.forEach((particle, i) => {
            particle.y -= particle.speed;
            if (particle.y < -5) {
                particle.y = 20;
            }

            dummy.position.set(particle.x, particle.y, particle.z);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            mesh.current.setMatrixAt(i, dummy.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={mesh} args={[null, null, count]}>
            <boxGeometry args={size} />
            <meshBasicMaterial color="#A0C4FF" transparent opacity={opacity} />
        </instancedMesh>
    );
};

const SkyWorld = ({ weather = 'cloudy' }) => {
    // Config based on weather
    const config = useMemo(() => {
        switch (weather) {
            case 'sunny':
                return {
                    // Brighter Blue Sky: Increased rayleigh (0.1 -> 0.5) to make it lighter blue
                    // Low turbidity keeps it clear but rayleigh gives the color "body"
                    sky: { turbidity: 0.08, rayleigh: 0.6, mieCoefficient: 0.005, mieDirectionalG: 0.8, inclination: 0.49, azimuth: 0.25 },
                    // Bright, sunny light
                    light: { ambient: 1.0, directional: 2.5, color: '#ffffeb', position: [30, 20, 10] },
                    clouds: false,
                    rain: false,
                    showSun: true,
                    env: 'park'
                };
            case 'rainy':
                return {
                    // Brighter rainy day (requested: closer to cloudy but with rain)
                    sky: { turbidity: 10, rayleigh: 1, mieCoefficient: 0.1, mieDirectionalG: 0.1, inclination: 0.48, azimuth: 0.25 },
                    // Light increased: Ambient 0.3->0.6, Directional 0.2->0.5
                    light: { ambient: 0.6, directional: 0.5, color: '#d0d0ee', position: [10, 10, 5] },
                    clouds: true,
                    // Clouds lighter: color #555 -> #999, opacity 0.8 -> 0.7
                    cloudConfig: { opacity: 0.7, color: '#999999' },
                    rain: true,
                    // Drizzle settings: Fewer drops, slower, smaller, more transparent
                    rainConfig: { count: 400, speedFactor: 1, size: [0.01, 0.2, 0.01], opacity: 0.4 },
                    showSun: false,
                    env: 'city' // Reverted to city for balanced reflection
                };
            case 'cloudy':
            default:
                return {
                    sky: { turbidity: 8, rayleigh: 1, mieCoefficient: 0.01, mieDirectionalG: 0.9, inclination: 0, azimuth: 0.25 },
                    light: { ambient: 0.6, directional: 0.8, color: '#eeefff', position: [10, 10, 5] },
                    clouds: true,
                    cloudConfig: { opacity: 0.6, color: '#ffffff' },
                    rain: false,
                    showSun: false,
                    env: 'city'
                };
        }
    }, [weather]);

    return (
        <group>
            {/* The Sky */}
            <Sky
                distance={450000}
                sunPosition={config.showSun ? config.light.position : [0, 1, 0]}
                {...config.sky}
            />

            {/* Explicit Sun Mesh for Sunny Day */}
            {config.showSun && (
                <Sphere args={[2, 32, 32]} position={config.light.position}>
                    <meshBasicMaterial color="#FFFFAA" toneMapped={false} />
                </Sphere>
            )}

            {/* Clouds */}
            {config.clouds && (
                <group>
                    <Cloud position={[4, 5, -10]} speed={0.1} opacity={config.cloudConfig?.opacity} color={config.cloudConfig?.color} args={[3, 2]} />
                    <Cloud position={[-4, 7, -6]} speed={0.1} opacity={config.cloudConfig?.opacity} color={config.cloudConfig?.color} args={[3, 2]} />
                    <Cloud position={[0, 9, -15]} speed={0.15} opacity={config.cloudConfig?.opacity * 0.8} color={config.cloudConfig?.color} args={[4, 2]} />
                </group>
            )}

            {/* Rain: Now passes config props */}
            {config.rain && <RainParticles {...config.rainConfig} />}

            {/* Lighting */}
            <ambientLight intensity={config.light.ambient} />
            <directionalLight
                position={config.light.position}
                intensity={config.light.directional}
                color={config.light.color}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
            />
            <Environment preset={config.env} />
        </group>
    );
};

export default SkyWorld;
