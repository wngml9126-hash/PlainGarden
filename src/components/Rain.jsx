import React from 'react';
import { motion } from 'framer-motion';

const Rain = () => {
    // Create an array of drops
    const drops = Array.from({ length: 50 });

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 5, // Behind seed (10) but above background
                overflow: 'hidden',
            }}
        >
            {drops.map((_, index) => {
                // Randomize starting position and delay
                const randomLeft = Math.random() * 100;
                const randomDelay = Math.random() * 2;
                const randomDuration = 0.5 + Math.random() * 0.5;

                return (
                    <motion.div
                        key={index}
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: '110vh', opacity: [0, 1, 0] }}
                        transition={{
                            duration: randomDuration,
                            repeat: Infinity,
                            delay: randomDelay,
                            ease: "linear"
                        }}
                        style={{
                            position: 'absolute',
                            left: `${randomLeft}%`,
                            width: '1px',
                            height: '20px',
                            backgroundColor: '#A0C4FF', // Very light blue
                            opacity: 0.6,
                        }}
                    />
                );
            })}
        </div>
    );
};

export default Rain;
